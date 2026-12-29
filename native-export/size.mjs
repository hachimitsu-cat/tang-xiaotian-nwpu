import * as a from '../src/avatar-size.js'
import {writeFileSync} from 'node:fs'
const lines=['# Generated from src/avatar-size.js by native-export/size.mjs.','extends RefCounted','']
for(const [k,v] of Object.entries(a)){
 const name=k.replace(/[A-Z]/g,l=>'_'+l).toUpperCase()
 lines.push('const '+name+' := '+v.toFixed(9))
}
writeFileSync('native/play/body_size.gd',lines.join('\n')+'\n')

