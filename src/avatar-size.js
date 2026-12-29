// Shared across the web build and the native exporter. One map unit is .68 m.
// meshHeight is the mean un-hatted sole-to-hair extent across 21 Idle samples.
// The independent sculpture uses an exhibition scale and must not inherit this.
export const metersPerUnit=.68, standingMeters=1.75, meshHeight=4.35006
export const modelScale=standingMeters/metersPerUnit/meshHeight
export const bodyHeight=standingMeters/metersPerUnit, headroom=bodyHeight+.052
export const bodyRadius=.465, cameraEye=1.62/metersPerUnit
export const aimHeight=bodyHeight*.538, followDistance=13.42, entryDistance=8.74
export const soleOffset=.00851*modelScale

