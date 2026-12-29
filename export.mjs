// Run with "node export.mjs". The same articulated model and poses power the game.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { makeTang, animateTang } from './src/tang.js'
import { modelScale, metersPerUnit, soleOffset, standingMeters } from './src/avatar-size.js'

globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend?.()
  }
}

const tang = makeTang()
const {model,body,head,hat,helmet,pack,eyes,arms,elbows,legs,knees,fins,fires} = tang
fires.forEach((jet,i) => jet.name = i ? 'Plume_L' : 'Plume_R')
const rotations = [body,head,...arms,...elbows,...legs,...knees]
const accessories = [helmet,pack,hat,...fins,...fires]
const channels = [[body,'position'],[helmet,'position'],
  ...rotations.map(o => [o,'quaternion']),
  ...[...eyes,...accessories].map(o => [o,'scale'])]
const poses = [
  // Name, duration in seconds, speed, jetpack, dance, Santa hat
  ['Idle',4.4,0,false,false,false],
  ['Run',Math.PI/4,1,false,false,false],
  ['Dance',2*Math.PI,0,false,true,false],
  ['JetFlight',3.5,.52,true,false,false],
  ['SantaIdle',4.4,0,false,false,true],
]

// glTF animates TRS. Tuck unused props into their parent with a tiny positive
// scale so the exported transform stays invertible in other DCC tools.
const originalScale = accessories.map(o => o.scale.clone())
const held = helmet.position.clone()
function sample(t,[,,speed,fly,dance,santa]) {
  accessories.forEach((o,i) => o.scale.copy(originalScale[i]))
  animateTang(tang,t,speed,fly,dance,false)
  hat.visible = santa
  if (helmet.visible) helmet.position.copy(held)
  else helmet.position.set(0,0,0)
  for (const prop of accessories) {
    if (!prop.visible) prop.scale.setScalar(.00001)
    prop.visible = true
  }
}

function bake(pose) {
  const [name,duration] = pose, frames = Math.ceil(duration*48)
  const times = Array.from({length:frames+1},(_,i)=>i*duration/frames)
  const first = [], tracks = channels.map(()=>[])
  for (const time of times) {
    sample(time,pose)
    const ease = T.MathUtils.smoothstep(time,duration-.15,duration)
    channels.forEach(([node,prop],i)=>{
      const value = node[prop].clone()
      if (!time) first[i] = value.clone()
      if (prop === 'quaternion') value.slerp(first[i],ease)
      else value.lerp(first[i],ease)
      tracks[i].push(...value.toArray())
    })
  }
  return new T.AnimationClip(name,duration,channels.map(([node,prop],i)=>{
    const Track = prop==='quaternion' ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack
    return new Track(node.name+'.'+prop,times,tracks[i]).optimize()
  }))
}

const animations = poses.map(bake)
sample(0,poses[0])
// This independent, unbatched GLB is for metre-based modelling tools.
// Never scale the gameplay rig here: Godot applies the map scale on load.
model.scale.setScalar(modelScale*metersPerUnit)
model.position.y = soleOffset*metersPerUnit
model.userData = {...model.userData, units:'metres', standingHeight:standingMeters}
const result = await new GLTFExporter().parseAsync(model,{binary:true,animations})
const path = new URL('./唐小天.glb',import.meta.url)
await writeFile(path,new Uint8Array(result))

// Verify the actual file on disk, including pose playback after a fresh import.
const bytes = await readFile(path)
assert.equal(bytes.toString('ascii',0,4),'glTF')
assert.equal(bytes.readUInt32LE(4),2)
assert.equal(bytes.readUInt32LE(8),bytes.length)
const json = JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
assert.ok(!json.buffers.some(b=>b.uri))
assert.equal(json.animations.length,poses.length)
const gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const root = gltf.scene
const find = name => root.getObjectByName(name)
let triangles=0, meshes=0
root.traverse(o=>{
  if (!o.isMesh) return
  const {attributes,index} = o.geometry
  assert.ok(attributes.position.array.every(Number.isFinite))
  assert.ok(attributes.normal.array.every(Number.isFinite))
  triangles += (index?.count ?? attributes.position.count)/3
  meshes++
})
assert.ok(meshes>100)
assert.equal(find('Helmet').scale.x,1)
assert.ok(find('Jetpack').scale.x<.001 && find('SantaHat').scale.x<.001)
const bounds = new T.Box3().setFromObject(root,true)
assert.ok(Math.abs(bounds.min.y)<.02 && Math.abs(bounds.max.y-standingMeters)<.02)
for (const [i,clip] of gltf.animations.entries()) {
  const pose = poses[i]
  assert.equal(clip.name,pose[0])
  assert.equal(clip.tracks.length,channels.length)
  assert.ok(clip.validate())
  const mixer = new T.AnimationMixer(root)
  mixer.clipAction(clip).play()
  if (clip.name==='Idle') {
    let sole=0, height=0
    for (let frame=0;frame<21;frame++) {
      mixer.setTime(clip.duration*frame/21)
      root.updateMatrixWorld(true)
      const b=new T.Box3().setFromObject(root,true)
      sole+=b.min.y/21
      height+=(b.max.y-b.min.y)/21
    }
    console.log({sole,height})
    assert.ok(Math.abs(sole)<.00005 && Math.abs(height-standingMeters)<.00005)
  }
  for (const t of [.02,.22,.49,.75,.99]) {
    mixer.setTime(clip.duration*t)
    root.updateMatrixWorld(true)
    root.traverse(node => assert.ok(node.matrixWorld.elements.every(Number.isFinite)))
    assert.equal(find('Helmet').scale.x>.5,!pose[2]&&!pose[4])
    assert.equal(find('Jetpack').scale.x>.5,!!pose[2]||pose[4])
    assert.equal(find('SantaHat').scale.x>.5,pose[5])
    assert.equal(find('Wing1').scale.x>.5,pose[3])
  }
  mixer.stopAllAction()
}
console.log({bytes:bytes.length,meshes,triangles,actions:gltf.animations.map(c=>c.name)})
