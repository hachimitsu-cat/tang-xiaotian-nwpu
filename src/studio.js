import * as T from 'three'
import {venueFinish} from './stadium.js'
// Evaluated Blender objects. The editor file and exporter are in 美术工程/ and
// modeling/. World origin is the centre of the southern glazing line.
export function addStudioModel(group,list,unit,offset,sculpture=false){
 const material=venueFinish()
 const lut=Float32Array.from({length:256},(_,v)=>v<=10?v/3294.6:((v+14.025)/269.025)**2.4)
 const decode=s=>Uint8Array.from(atob(s),d=>d.charCodeAt(0)).buffer
 for(const part of list){
    const n=part.count
    const raw=new DataView(decode(part.vertices)),p=new Float32Array(n*3),normal=new Float32Array(n*3)
    const color=new Float32Array(n*3),finish=new Float32Array(n)
    for(let i=0;i<n;i++){
       const o=i*13
       for(let j=0;j<3;j++){
          p[i*3+j]=raw.getInt16(o+j*2,true)*unit+offset[j]
          normal[i*3+j]=raw.getInt8(o+6+j)/127
          color[i*3+j]=lut[raw.getUint8(o+9+j)]
       }
       const id=raw.getUint8(o+12)
       finish[i]=sculpture?(id===15?13:16):id
    }
    const g=new T.BufferGeometry()
    for(const [name,attr]of Object.entries({position:p,normal,color,finish}))g.setAttribute(name,new T.BufferAttribute(attr,name==='finish'?1:3))
    g.setIndex(new T.BufferAttribute(new (n<65536?Uint16Array:Uint32Array)(decode(part.indices)),1))
    const ob=new T.Mesh(g,material)
    ob.name='Blender · '+part.name
    ob.userData.maxRange=sculpture?206:part.limit
    ob.castShadow=ob.receiveShadow=true
    group.add(ob)
 }
}
