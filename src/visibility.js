import * as T from 'three'

// The campus uses metre-scale meshes for both the building shell and tiny
// parts like handrails. Place larger parts first in each instance buffer so a
// change of detail costs a draw count only. Buffers stay on the GPU, even
// during fast flight. The most distant tier keeps the main massing intact.
const ranges=[Infinity,1290,710,355,177,92]
function tier(m,i,size){
 const x=(m[i]**2+m[i+1]**2+m[i+2]**2)*size.x**2
 const y=(m[i+4]**2+m[i+5]**2+m[i+6]**2)*size.y**2
 const z=(m[i+8]**2+m[i+9]**2+m[i+10]**2)*size.z**2
 // Two longest dimensions. Keep thin, long bands and rooflines further out.
 const area=Math.max(Math.sqrt(Math.max(x*y,x*z,y*z)),.014*Math.max(x,y,z))
 return area>32?0:area>10?1:area>2.52?2:area>.71?3:area>.142?4:5
}

function staticInstances(o,register,proxy){
 const g=o.geometry,material=o.material,key=material.customProgramCacheKey()
 const shrub=/ornamental-foliage|hedge|leaves/.test(key)&&
    (g.type==='SphereGeometry'||g.type==='IcosahedronGeometry')
 if(!g.boundingBox)g.computeBoundingBox()
 const size=g.boundingBox.getSize(new T.Vector3()),grid=new Map()
 // Each horizontal fin on the library's curved facade spans many short
 // segments. Treat them as part of the whole band, not as individual trim.
 if(key.startsWith('campus-curtain-frames'))size.multiplyScalar(2.1)
 const count=g.index?.count??g.attributes.position.count
 const tile=shrub?81:o.count*count>90000?126:0
 const transforms=o.instanceMatrix.array
 for(let i=0;i<o.count;i++){
    const k=i*16,id=tile?Math.floor(transforms[k+12]/tile)+4096*Math.floor(transforms[k+14]/tile):0
    let cell=grid.get(id)
    if(!cell){cell={buckets:ranges.map(()=>[]),total:0};grid.set(id,cell)}
    cell.buckets[tier(transforms,k,size)].push(i)
    cell.total++
 }
 const mat=new T.Matrix4(),tint=new T.Color()
 for(const {buckets,total} of grid.values()){
    const part=new T.InstancedMesh(g,material,total),limits=[]
    part.position.copy(o.position);part.quaternion.copy(o.quaternion);part.scale.copy(o.scale)
    part.name=o.name;part.userData=o.userData;part.renderOrder=o.renderOrder
    part.receiveShadow=o.receiveShadow;part.castShadow=o.castShadow
    let j=0
    for(const bucket of buckets){
      for(const i of bucket){
         o.getMatrixAt(i,mat);part.setMatrixAt(j,mat)
         if(o.instanceColor){o.getColorAt(i,tint);part.setColorAt(j,tint)}
         ++j
      }
      limits.push(j)
    }
    o.parent.add(part)
    part.computeBoundingBox()
    // The cheap shrub hull is slightly inflated to retain the original volume.
    part.boundingBox.expandByScalar(shrub?1.3:.01)
    part.boundingSphere=part.boundingBox.getBoundingSphere(new T.Sphere())
    register(part,part.boundingBox,limits,shrub?proxy(g.parameters.radius):null)
 }
 o.parent.remove(o)
}

// The street material receives one shared vertex stream. Keep every junction,
// asphalt polygon and footpath intact, and partition only the raised curb
// strips by their indices. Compute bounds from referenced vertices, since the
// ordinary BufferGeometry bounds would span the entire campus on every tile.
function roadTiles(o,register){
 const g=o.geometry,{position,finishId,uv}=g.attributes,idx=g.index.array
 const fixed=[],cells=new Map(),v=new T.Vector3()
 for(let i=0;i<idx.length;i+=3){
   const a=idx[i],b=idx[i+1],c=idx[i+2],id=finishId.getX(a)
   if(id!==2&&!(id===1&&(uv.getX(a)||uv.getX(b)||uv.getX(c)))){fixed.push(a,b,c);continue}
   const k=Math.floor(position.getX(a)/122)+4096*Math.floor(position.getZ(a)/122)
   let cell=cells.get(k)
   if(!cell){cell={indices:[],box:new T.Box3()};cells.set(k,cell)}
   cell.indices.push(a,b,c)
   cell.box.expandByPoint(v.fromBufferAttribute(position,a))
   cell.box.expandByPoint(v.fromBufferAttribute(position,b))
   cell.box.expandByPoint(v.fromBufferAttribute(position,c))
 }
 g.setIndex(fixed)
 for(const {indices,box} of cells.values()){
    const cut=new T.BufferGeometry()
    for(const name in g.attributes)cut.setAttribute(name,g.attributes[name])
    cut.setIndex(indices)
    cut.boundingBox=box;cut.boundingSphere=box.getBoundingSphere(new T.Sphere())
    const part=new T.Mesh(cut,o.material)
    part.name=o.name;part.receiveShadow=o.receiveShadow;part.userData=o.userData
    o.parent.add(part);register(part,box,null,null)
 }
}

export function prepareVisibility(scene,first){
 const tiles=[],pending=[],proxies=new Map()
 const proxy=r=>{
    if(!proxies.has(r))proxies.set(r,new T.IcosahedronGeometry(r*1.09,0))
    return proxies.get(r)
 }
 function collect(o){
    if(o.isLOD||!o.visible||!o.frustumCulled)return
    // Skip bespoke animated meshes, transparent glass and the user's character.
    if(o.isInstancedMesh&&o.count===o.instanceMatrix.count&&o.instanceMatrix.usage===T.StaticDrawUsage&&
       o.count>=50&&!o.material.transparent&&!Array.isArray(o.material)&&!o.children.length&&
       !o.morphTexture&&!o.customDepthMaterial&&!o.customDistanceMaterial&&
       !Object.values(o.geometry.attributes).some(a=>a.isInstancedBufferAttribute))pending.push(o)
    for(const c of o.children)collect(c)
 }
 function register(part,box,limits,low){
   part.updateWorldMatrix(true,false)
   part.matrixAutoUpdate=part.matrixWorldAutoUpdate=false
   tiles.push({part,bounds:box.clone().applyMatrix4(part.matrixWorld),limits,low,high:part.geometry})
 }
 for(const obj of scene.children.slice(first)){
    if(obj.userData.road&&obj.geometry.index?.count>500000)roadTiles(obj,register)
    else collect(obj)
 }
 for(const obj of pending)staticInstances(obj,register,proxy)
 const eye=new T.Vector3()
 let scale
 function choose(tile,d){
    const {part,limits,low,high}=tile
    if(!limits){part.visible=d<193;return}
    let j=ranges.length-1
    while(d>ranges[j])--j
    part.count=limits[j]
    part.visible=part.count>0
    if(low)part.geometry=d>87?low:high
 }
 // Reflection cameras can look behind the player. Never hide objects based on
 // the main camera's direction; Three.js runs a separate frustum test per pass.
 const before=scene.onBeforeRender,after=scene.onAfterRender,restore=[]
 scene.onBeforeRender=function(renderer,world,cam,...args){
    before.call(this,renderer,world,cam,...args)
    if(!cam.userData.reflection||scale===undefined)return
    for(const tile of tiles){
       const {part}=tile
       if(!part.visible)continue
       tile.fullCount=part.count;tile.fullGeometry=part.geometry
       restore.push(tile)
       choose(tile,60+tile.bounds.distanceToPoint(eye)*2.1)
    }
 }
 scene.onAfterRender=function(renderer,world,cam,...args){
    if(cam.userData.reflection){
       for(const tile of restore){
          tile.part.visible=true
          if(tile.limits){tile.part.count=tile.fullCount;tile.part.geometry=tile.fullGeometry}
       }
       restore.length=0
    }
    after.call(this,renderer,world,cam,...args)
 }
 return (camera,quality,detailed)=>{
    const factor=detailed?0:[1.32,1,.72][quality]
    if(scale===factor&&eye.distanceToSquared(camera.position)<2.25)return
    eye.copy(camera.position);scale=factor
    for(const tile of tiles)choose(tile,tile.bounds.distanceToPoint(eye)*scale)
 }
}
