// Cross-check gallery subjects against the final Godot instance transforms.
// --sync updates a camera-only change. It never re-bakes scene geometry.
import {readFileSync,writeFileSync} from 'node:fs'
import {zstdDecompressSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {views} from '../../src/views.js'
const path='native/data/info.json'
const world=JSON.parse(readFileSync(path,'utf8'))
assert.equal(views.length,world.views.length)
const bytes=readFileSync('native/castings/hardware.bin')
const p=zstdDecompressSync(bytes.subarray(4))
assert.equal(p.length,bytes.readUInt32LE(0))
let pos=0
const int=()=>p.readInt32LE((pos+=4)-4), float=()=>p.readFloatLE((pos+=4)-4)
for (const [index,tolerance] of [[166,.4],[165,.12],[167,.4]]) {
  const vertices=int(),indices=int()
  pos+=40*vertices+4*indices
  const [, , , ,x,y,z]=views[index-1]
  let nearest=Infinity, keypoint
  for (let n=int();n>0;n--) {
    int()
    for (let m=int();m>0;m--) {
      const a=float(),b=float(),c=float()
      float();float()
      const d=Math.hypot(x-a,y-b,z-c)
      if (d<nearest) {nearest=d;keypoint=[a,b,c]}
    }
  }
  console.log(index,views[index-1][0],keypoint.map(x=>+x.toFixed(3)),nearest.toFixed(3))
  assert.ok(nearest<tolerance,'road detail camera no longer aims at the model')
}
if(process.argv.includes('--sync')){
  for (const [i,view] of views.entries()) {
    assert.equal(world.views[i][0],view[0])
    assert.equal(world.views[i][7],view[7])
  }
  world.views=views
  writeFileSync(path,JSON.stringify(world))
}
assert.equal(JSON.stringify(world.views),JSON.stringify(views),'camera records do not match')

