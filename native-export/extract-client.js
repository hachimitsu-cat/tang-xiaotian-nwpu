window.exportNative=async()=>{
 await ready
 const count=scene.children.length
 initWorld()
 console.log('Built',count,scene.children.length,trees.length,walls.length)
 const binary=async(f,b)=>{
   const blob=new Blob([b])
   for(let i=0;i<blob.size;i+=2**21){
     const data=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(blob.slice(i,i+2**21))})
     await storeBinary(f,data,i!==0)
   }
 }
 const art=(f,c,mime='image/png',q=.93)=>new Promise(ok=>c.toBlob(ok,mime,q)).then(b=>binary(f,b))
 await binary('info.json',JSON.stringify({placeAreas,stops,water,roads,blocks,grounds,zones,views,walls,trees,fixtures,routes,items:items.map(({x,y,z})=>({x,y,z}))}))
 await art('map.png',mapArt)
 await art('road-mask.png',scene.userData.roadMask)
 await art('floor.jpg',ground,'image/jpeg',.95)
 const elev=new Uint8Array(3072*6144)
 for(let i=0;i<elev.length;i++)elev[i]=Math.round(streetHeight(240+(i%3072)*.5,Math.floor(i/3072)*.5)*1000)
 await binary('elevation.bin',elev)
 updateJoinery({position:new T.Vector3(0,0,0)})
 const lightmap=document.createElement('canvas')
 lightmap.width=1536;lightmap.height=3072
 const lit=lightmap.getContext('2d');lit.fillStyle='#000';lit.fillRect(0,0,1536,3072)
 function glow(x,z,r,color){
   x-=240
   const f=lit.createRadialGradient(x,z,0,x,z,r)
   f.addColorStop(0,color);f.addColorStop(.48,'#535353');f.addColorStop(1,'black')
   lit.fillStyle=f;lit.fillRect(x-r,z-r,2*r,2*r)
 }
 lit.globalCompositeOperation='lighter'
 const poles=scene.children.find(o=>o.name?.endsWith('lamp lens'))
 if(poles)for(let i=0;i<poles.count;i++){
    const x=poles.instanceMatrix.array.subarray(i*16,i*16+16)
    glow(x[12],x[14],x[13]*1.24,'#e0e0e0')
 }
 for(let a of [-1,1])for(let x=1317;x<1652;x+=32)glow(x,1220+a*35,20,'#e0e0e0')
 for(const stop of stops)glow(stop.x,stop.z,19,'#929292')
 console.log('lamp sources',poles?.count)
 await art('streetlight.jpg',lightmap,'image/jpeg',.93)
 scene.updateMatrixWorld(true)
 const geos={},mats={},list=[],pics=new Map(),buffers=[]
 let length=0
 const array=(d,n=1)=>{
   const a=d?.array||d
   if(!a)return null
   const offset=length;buffers.push(a);length+=a.byteLength
   const pad=(4-length%4)%4
   if(pad){buffers.push(new Uint8Array(pad));length+=pad}
   return [offset,a.length,d.itemSize||n,a.constructor.name]
 }
 const matrix=new T.Matrix4(),c=new T.Color()
 function visit(obj,lod=0){
    if(obj.isLOD){
       for(const lv of obj.levels)visit(lv.object,lv.distance)
       return
    }
    if(obj.isMesh){
       const g=obj.geometry,m=obj.material
       if(!g.attributes.position||m.isShaderMaterial||Array.isArray(m)||m.map?.image===ground||!obj.count&&obj.isInstancedMesh)return
       if(!geos[g.id]){
          const geo=geos[g.id]={kind:g.type,idx:array(g.index),attrs:{}}
          for(const [k,v] of Object.entries(g.attributes)){
             if(v.isInterleavedBufferAttribute){const d=new Float32Array(v.count*v.itemSize);for(let i=0;i<v.count;i++)for(let j=0;j<v.itemSize;j++)d[i*v.itemSize+j]=v.data.array[i*v.data.stride+v.offset+j];geo.attrs[k]=array(d,v.itemSize)}
             else geo.attrs[k]=array(v)
          }
       }
       if(!mats[m.id]){
         const key=m.customProgramCacheKey(),pic=m.map?.image
         if(pic&&!pics.has(pic))pics.set(pic,pics.size)
         mats[m.id]={key:key.length<135?key:m.type,color:m.color?.toArray(),tex:pics.get(pic),repeat:m.map?.repeat?.toArray(),cut:m.alphaTest,transparent:m.transparent,opacity:m.opacity,side:m.side,type:m.type,rough:m.roughness,metal:m.metalness}
       }
       const rec={g:g.id,m:m.id,lod,name:obj.name,maxRange:obj.userData.maxRange,road:obj.userData.road,mt:obj.matrixWorld.toArray(),visible:obj.visible,shadow:obj.castShadow}
       if(obj.isInstancedMesh){rec.instances=array(obj.instanceMatrix.array.subarray(0,obj.count*16),16);rec.tints=array(obj.instanceColor?.array.subarray(0,obj.count*3),3)}
       list.push(rec)
    }
    for(const child of obj.children)visit(child,lod)
 }
 for(const o of scene.children.slice(count))visit(o)
 console.log('geometry bytes',length,'objects',list.length,'pics',pics.size)
 await binary('info-raw.json',JSON.stringify({geos,mats,list}))
 await binary('raw.bin',new Blob(buffers))
 for(const [pic,i] of pics){
   if(!(pic.width&&pic.height))continue
   const el=document.createElement('canvas')
   const k=Math.min(1,2048/pic.width,2048/pic.height)
   el.width=Math.round(pic.width*k);el.height=Math.round(pic.height*k)
   if(pic.data){
     if(pic.data.length!==pic.width*pic.height*4)continue
     const tmp=document.createElement('canvas');tmp.width=pic.width;tmp.height=pic.height
     tmp.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pic.data),pic.width,pic.height),0,0)
     el.getContext('2d').drawImage(tmp,0,0,el.width,el.height)
   }else el.getContext('2d').drawImage(pic,0,0,el.width,el.height)
   await art('tex'+i+'.png',el)
 }
}
