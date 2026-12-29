import * as T from 'three'
import gate from './gate-mesh.json'
import {addStudioModel} from './studio.js'
// Chamfered stone courses, machined fan ribs, iron grille and raised letters
// are evaluated Blender parts. The editable art is in 美术工程/长安校区东门.blend.
export function buildGate(scene,x,z,wall){
 const model=new T.Group()
 model.name='东门 | 迎宾广场'
 addStudioModel(model,gate,.002,[x,0,z])
 scene.add(model)
 for(const end of [-1,1]){
    for(const [pos,h]of [[13.8,14.73],[31,15.39],[49,16.12]])wall(x,z+pos*end,5.94,5.73,h)
    wall(x,z+end*31.4,.374,35.2,3.344)
    wall(x,z+end*31.4,3.36,35.2,12.77,10.976)
    wall(x+6.24,z+end*32.35,.414,40.7,.378)
 }
 wall(x+9.11,z,2.4,24.14,2.712)
 return model
}
