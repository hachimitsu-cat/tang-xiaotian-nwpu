// A stand-alone, metre-based copy of the animated player. The native file
// keeps its rig in bind-pose units so importing this never double-scales it.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {modelScale,metersPerUnit,standingMeters,soleOffset} from '../src/avatar-size.js'
const src=readFileSync('native/play/tang.glb')
assert.equal(src.subarray(0,4).toString(),'glTF')
assert.equal(src.readUInt32LE(4),2)
assert.equal(src.readUInt32LE(8),src.length)
assert.equal(src.subarray(16,20).toString(),'JSON')
const split=20+src.readUInt32LE(12)
const doc=JSON.parse(src.subarray(20,split))
assert.equal(doc.scenes.length,1)
const scene=doc.scenes[0], root=doc.nodes.length, s=modelScale*metersPerUnit
doc.nodes.push({name:'TangXiaoTian_175cm',children:scene.nodes,translation:[0,soleOffset*metersPerUnit,0],scale:[s,s,s]})
scene.nodes=[root]
scene.name='唐小天 · 1.75 米'
doc.asset.extras={units:'metres',standingHeight:standingMeters,measurement:'Idle, no holiday hat, 21 equally spaced samples, animated sole to top of hair'}
const buf=Buffer.from(JSON.stringify(doc),'utf8')
const payload=Buffer.concat([buf,Buffer.alloc((-buf.length)&3,0x20)])
const bytes=Buffer.concat([src.subarray(0,20),payload,src.subarray(split)])
bytes.writeUInt32LE(bytes.length,8)
bytes.writeUInt32LE(payload.length,12)
mkdirSync('美术工程',{recursive:true})
writeFileSync('美术工程/唐小天漫游动画-175cm.glb',bytes)
console.log({metresPerRigUnit:s,clips:doc.animations.map(a=>a.name),bytes:bytes.length})

