// Editable 2.2 detail layers. The original shells retain their collision
// and façade materials. Quantised meshes are in local space per block.
import * as T from 'three'
import {addStudioModel} from './studio.js'
import south from './round22-south-mesh.json'

export function southStudio(scene,ids){
 for(const {id,origin,parts} of south.sections){
   if(!ids.includes(id))continue
   const group=new T.Group()
   group.name='南区构件 · #'+id
   addStudioModel(group,parts,south.unit,origin)
   scene.add(group)
 }
}
