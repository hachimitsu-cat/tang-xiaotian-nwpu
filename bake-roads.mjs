// Convert the campus centrelines to joined, rounded, non-overlapping street meshes.
// Clipper is only needed for rebuilding the plan, the game loads these contours offline.
import C from 'clipper-lib'
import {roads} from './src/plan.js'
import {apronEdge} from './src/airfield.js'
import {writeFileSync} from 'node:fs'
const unit=100,ints=(p)=>Math.round(unit*p),point=(x,y)=>({X:ints(x),Y:ints(y)})
const flat=pts=>pts.flatMap(({X,Y})=>[X/unit,Y/unit])
const path=ps=>Array.from({length:ps.length/2},(_,i)=>point(ps[i*2],ps[i*2+1]))
const rectangle=(x,z,w,d)=>path([x,z,x+w,z,x+w,z+d,x,z+d])
const combine=(A,B,diff=false,tree=false)=>{
 const cp=new C.Clipper()
 cp.StrictlySimple=true
 cp.AddPaths(A,C.PolyType.ptSubject,true);cp.AddPaths(B,C.PolyType.ptClip,true)
 const out=tree?new C.PolyTree():new C.Paths()
 cp.Execute(diff?C.ClipType.ctDifference:C.ClipType.ctUnion,out,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero)
 return out
}
function widen(A,s,open=false){
 const o=new C.ClipperOffset(2,.044*unit),out=new C.Paths()
 o.AddPaths(A,C.JoinType.jtRound,open?C.EndType.etOpenRound:C.EndType.etClosedPolygon)
 o.Execute(out,ints(s));return out
}
const segments=[]
const cut=[rectangle(1299,1161,314,119),path(apronEdge.flat()),rectangle(820,2497,213,118)]
function area(padding){
 let outlines=[]
 for(const [id,{ps,w}] of roads.entries()){
   if(w<9||roads[id].custom)continue
   const extra=padding?(w>=20?4.8:3.55):0
   if(!padding)for(let j=2;j<ps.length;j+=2){
    let x=ps[j-2],z=ps[j-1],dx=ps[j]-x,dz=ps[j+1]-z,L=Math.hypot(dx,dz)
    segments.push({x,z,dx:dx/L,dz:dz/L,L,w,id})
   }
   outlines.push(...widen([path(ps)],w*.5+extra+3.75,true))
 }
 const rounded=widen(combine(outlines,[]),-3.75)
 return combine(rounded,cut,true)
}
let asphalt=area(false),outside=area(true)
// Walking paths join the sidewalks as one surface including at T junctions.
// Where they leave the street, retain their measured path width, no added
// vehicular gutter. Make the lake crossings continuous through both banks.
const footpaths=roads.filter(r=>r.w<9&&!r.custom)
const widening=footpaths.flatMap(r=>widen([path(r.ps)],r.w/2+.65,true))
const joined=combine(widen(combine(widening,[]),-.65),[rectangle(1574.1,465.2,20.5,115.6),rectangle(1594.6,487.9,31.4,70.2)],true)
outside=combine(combine(outside,joined),cut,true)
console.log('footways',footpaths.length,'special surfaces',roads.filter(r=>r.custom).length)
function shapes(tree){
 let result=[]
 for(let e of C.JS.PolyTreeToExPolygons(tree)){
   if(Math.abs(C.Clipper.Area(e.outer))<unit*unit*.15)continue
   result.push([flat(e.outer),...e.holes.map(flat)])
 }
 return result
}
const drive=shapes(combine(asphalt,[],false,true))
const walk=shapes(combine(outside,widen(asphalt,1.16),true,true))
const data={drive,walk,outer:outside.map(flat)}
writeFileSync('src/streets.json',JSON.stringify(data))
console.log('street shape groups',drive.length,walk.length,segments.length)
