import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL('../src/statue-mesh.json',import.meta.url),'utf8'))
assert.equal(data.length,1)
const [m]=data
const verts=Buffer.from(m.vertices,'base64'),idx=Buffer.from(m.indices,'base64')
assert.equal(verts.length,m.count*13);assert.equal(idx.length,m.triangles*6)
const pts=[],min=[99,99,99],max=[-99,-99,-99],finishes={},used=new Set()
for(let i=0;i<m.count;i++){
 const p=[0,1,2].map(j=>verts.readInt16LE(i*13+2*j))
 pts.push(p)
 for(let j=0;j<3;j++){min[j]=Math.min(min[j],p[j]/5000);max[j]=Math.max(max[j],p[j]/5000)}
 const n=Math.hypot(...[6,7,8].map(k=>verts.readInt8(i*13+k)))/127
 assert(n>.991&&n<1.009)
 let f=verts[i*13+12]
 assert([4,6,11,14,15].includes(f))
 finishes[f]=(finishes[f]||0)+1
}
for(let i=0;i<m.triangles;i++){
 const ids=[0,1,2].map(k=>idx.readUInt16LE(i*6+k*2))
 for(const j of ids){assert(j<m.count);used.add(j)}
 const [a,b,c]=ids.map(j=>pts[j])
 const u=a.map((v,j)=>b[j]-v),v=a.map((w,j)=>c[j]-w)
 assert(u[0]*v[1]!==u[1]*v[0]||u[1]*v[2]!==u[2]*v[1]||u[0]*v[2]!==u[2]*v[0])
}
assert.equal(used.size,m.count)
assert(min[1]>-.03&&min[1]<.02&&max[1]>4.3&&max[1]<4.37&&min[0]<-.96&&max[0]>1.28)
const report={vertices:m.count,triangles:m.triangles,min,max,finishes}
writeFileSync(new URL('../qa/real-hero/statue-check.json',import.meta.url),JSON.stringify(report,null,2))
console.log(report)

