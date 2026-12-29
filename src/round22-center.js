import parts from './round22-center-mesh.json'
import {addStudioModel} from './studio.js'

// Local +Z points to campus east. The .blend studio origin is 85.6 units back
// to keep all signed int16 measurements within 3.6 mm of the design grid.
export function lab22(group,obstacle){
 addStudioModel(group,parts,.0036,[0,0,-85.6])
 // The side corridor reveals project 0.5 m from the existing shell.
 for(const s of [-1,1]){
    obstacle(s*61.382,-40.774,.817,81.547,23.978)
    obstacle(s*15.286,-12.113,.996,24.191,23.552)
    for(const t of [-1,1])obstacle(s*47.647,-85.314+3.356*t,23.069,.745,5.232)
 }
 // Front court sculpture is a design-study element, inferred from NWPU's
 // perspective. Keep a clear landing route between stop 30 and the portico.
 obstacle(8.5,23.52,6.962,3.812,.474)
 obstacle(8.5,23.52,2.502,1.667,4.116)
 obstacle(8.5,23.52,6.722,2.096,4.522,2.633)
}



