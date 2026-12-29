// Geometry from modeling/r22-north.py. The unverified halls share a
// detail study of the C/D portals. Never infer a separate photograph
// from a repeated entrance. See qa/r22-north/rows.json for its scope.
import * as T from 'three'
import {addStudioModel} from './studio.js'
import pieces from './round22-north-mesh.json'

const courts=[
 // block, name, x, z, actual width, depth, street side, template width/depth
 [20,'星天苑 B',599,599,113,58,-1,111,57],
 [23,'星天苑 A',906,610,111,57,1,111,57],
 [26,'云天苑 F',1226,289,109,57,-1,111,57],
 [29,'云天苑 E',1379,257,110,58,1,111,57],
 [32,'云天苑 D',1236,396,86,57,-1,88,58],
 [35,'云天苑 C',1383,374,88,57,1,88,58],
 [38,'云天苑 B',1236,499,85,57,-1,88,58],
 [41,'云天苑 A',1382,481,86,56,1,88,58]
]
export function north22(parent){
 const templates=new Map(),root=new T.Group()
 root.name='北区 · 连楼及场地构件'
 parent.add(root)
 // Decode once, clone the transforms. Geometry and materials remain
 // shared even when the orientation of adjoining wings is reversed.
 const place=(family,name,x,z,angle=0,sx=1,sy=1,sz=1)=>{
   let master=templates.get(family)
   if(!master){
      master=new T.Group()
      const list=pieces.filter(o=>family.split('/').includes(o.name.split(' · ')[0]))
      if(!list.length)throw Error('北区构件缺失 '+family)
      addStudioModel(master,list,.0025,[0,0,0])
      templates.set(family,master)
   }
   const node=master.clone()
   node.name=name;node.position.set(x,0,z)
   node.rotation.y=angle;node.scale.set(sx,sy,sz);root.add(node)
 }
 for(const [id,name,x,z,w,d,s,w0,d0] of courts){
   const dx=w/w0,dz=d/d0
   // Matches the local half-turn in living.linkFace before the
   // companion transform. +Z points to the street on both sides.
   place('门厅/坡廊/台阶',name+' 座 · 连楼门户',x-s*(w*.4+6.09*dx),z,-s*Math.PI*.5,dz,1,dx)
   if(id===29) place('套北/套南',name+' 座 · 套间翼',x,z,0,dx,1,dz)
   if(id===35) place('廊北/廊南',name+' 座 · 错层翼',x,z,0,dx,1,dz)
 }
 for(const [title,x,z,w,h,dir] of [
    ['北',730,344.17,65.24,4.98,Math.PI],['中',736,413.14,69.27,4.41,Math.PI],
    ['南',747,500.87,71.11,5.26,0]
 ]){
    place('工架','星天苑施工区 · '+title+'侧脚手',x,z,dir,w/65.24,h/4.98)
 }
 place('工棚','星天苑施工区 · 散热柜及消防架',721,511)
 place('工炮','星天苑施工区 · 抑尘设备',715.07,512.11,-.379)
 for(const [index,z] of [-8.19,7.53].entries()){
    place('实验','体育实验中心 · 西侧门'+(index+1),515-7.91,1155.4+z,-Math.PI*.5)
 }
 place('门檐','体育实验中心 · 北侧门檐',515,1155.4-35.65,Math.PI)
}
