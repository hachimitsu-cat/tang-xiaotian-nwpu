// Verify both exported GLBs, including a real joint move and geometric agreement.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
const expected=JSON.parse(readFileSync(new URL('../qa/real-hero/source.json',import.meta.url),'utf8'))
const report={}
function bounds(obj){return new T.Box3().setFromObject(obj,true)}
function position(m,i){return m.getVertexPosition(i,new T.Vector3()).applyMatrix4(m.matrixWorld)}
async function inspect(name,rigged){
  const a=readFileSync(new URL('../美术工程/'+name,import.meta.url))
  assert.equal(a.toString('ascii',0,4),'glTF')
  assert.equal(a.readUInt32LE(4),2)
  assert.equal(a.readUInt32LE(8),a.length)
  const data=JSON.parse(a.toString('utf8',20,20+a.readUInt32LE(12)))
  for(const r of [...data.buffers,...data.images??[]])assert(!r.uri)
  assert(!data.cameras&&!data.animations&&!data.lights)
  assert.equal(data.meshes.length,127)
  assert.equal(data.skins?.length??0,rigged?1:0)
  const g=await new GLTFLoader().parseAsync(a.buffer.slice(a.byteOffset,a.length+a.byteOffset),'')
  g.scene.updateMatrixWorld(true)
  let tris=0,total=0,normals=0
  const meshes=new Map()
  g.scene.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite))
    if(!o.isMesh)return
    assert.equal(Boolean(o.isSkinnedMesh),rigged)
    const geom=o.geometry,p=geom.attributes.position,n=geom.attributes.normal
    assert(p.array.every(Number.isFinite)&&n.array.every(Number.isFinite))
    assert(geom.index.array.every(i=>i<p.count))
    total+=p.count;tris+=geom.index.count/3
    for(let i=0;i<n.count;i++){
      let len=Math.hypot(n.getX(i),n.getY(i),n.getZ(i))
      assert(len>.995&&len<1.005)
      normals++
    }
    const src=expected.meshes.find(m=>m.name===o.userData.name)
    assert(src)
    assert.equal(expected.materials[src.mat].color,o.material.color.getHexString())
    assert.equal(o.userData.game_group,src.group)
    assert.equal(o.userData.bone,src.bone)
    assert(!meshes.has(src.name))
    meshes.set(src.name,o)
    if(rigged){
      const weights=geom.attributes.skinWeight,joints=geom.attributes.skinIndex
      for(let i=0;i<p.count;i++){
        assert(weights.getX(i)>.9999)
        assert.equal(o.skeleton.bones[joints.getX(i)].userData.name,src.bone)
      }
    }
  })
  const b=bounds(g.scene)
  assert(b.max.y>4.33&&b.max.y<4.36&&Math.abs(b.min.y)<.013)
  assert(bounds(meshes.get('鼻桥')).max.z>.87,'Front must be glTF +Z')
  assert.equal(meshes.size,127)
  report[name]={bytes:a.length,meshes:meshes.size,materials:data.materials.length,vertices:total,triangles:tris,normals,joints:data.skins?.[0].joints.length??0,min:b.min.toArray(),max:b.max.toArray()}
  return {meshes,scene:g.scene}
}
const statue=await inspect('唐小天雕像.glb',false)
const character=await inspect('唐小天角色.glb',true)
let maxError=0
for(const [n,m]of statue.meshes){
  const r=character.meshes.get(n)
  // Blender may split identical positions differently at a bevel when
  // normals are transformed to armature space. Compare the complete point
  // clouds in both directions and require an identical triangle count.
  assert.equal(m.geometry.index.count,r.geometry.index.count,n)
  function points(o){return Array.from({length:o.geometry.attributes.position.count},(_,i)=>position(o,i))}
  function nearest(src,target){
    const bins=new Map()
    for(const p of target){
      const k=Math.floor(p.x*10000)
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(p)
    }
    for(const p of src){
      const k=Math.floor(p.x*10000)
      let best=Infinity
      for(let j=k-1;j<=k+1;j++)for(const q of bins.get(j)||[])best=Math.min(best,p.distanceToSquared(q))
      assert(Number.isFinite(best),n)
      maxError=Math.max(maxError,Math.sqrt(best))
    }
  }
  const P=points(m),Q=points(r)
  nearest(P,Q);nearest(Q,P)
}
assert(maxError<.00005,'Position mismatch '+maxError)
report.maxBindError=maxError
const thumb=character.meshes.get('拇指.R'),face=character.meshes.get('脸部')
const joint=thumb.skeleton.bones.find(b=>b.userData.name==='Thumb.R')
const before=position(thumb,0),faceBefore=position(face,24)
joint.rotateX(.43)
character.scene.updateMatrixWorld(true)
const motion=before.distanceTo(position(thumb,0))
assert(motion>.012)
assert(faceBefore.distanceTo(position(face,24))<1e-6)
report.thumbMotion=motion
writeFileSync(new URL('../qa/real-hero/glb-check.json',import.meta.url),JSON.stringify(report,null,2))
console.log(report)

