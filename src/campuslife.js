import {streetHeight} from './roads.js'
import * as T from 'three'
import {roads,blocks,water} from './plan.js'

const TAU=2*Math.PI,V=(...v)=>new T.Vector3(...v),up=V(0,1,0)
const walkers=[],racks=[],last=V(-9999,0,0)
let seed=98574
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function pick(a){return a[Math.floor(random()*a.length)]}
const forms={
 ball:new T.SphereGeometry(1,10,8),
 box:new T.BoxGeometry(),
 tube:new T.CylinderGeometry(1,1,1,9),
 taper:new T.CylinderGeometry(1,.77,1,9),
 tire:new T.TorusGeometry(1,.062,7,28).rotateY(Math.PI/2),
 rim:new T.TorusGeometry(1,.027,4,28).rotateY(Math.PI/2),
 spoke:new T.CylinderGeometry(1,1,1,4),
 shadow:new T.PlaneGeometry().rotateX(-Math.PI/2)
}
// One alternate primitive per batch keeps the draw count flat. If even a
// single pedestrian or bike is near the lens, use that whole batch at full
// resolution. At a distance the wheel spokes are sub-pixel.
const distant=globalThis.__DESKTOP__?{
 ball:new T.SphereGeometry(1,6,5),
 tube:new T.CylinderGeometry(1,1,1,6),
 taper:new T.CylinderGeometry(1,.77,1,6),
 tire:new T.TorusGeometry(1,.062,4,16).rotateY(Math.PI/2),
 rim:new T.TorusGeometry(1,.027,3,16).rotateY(Math.PI/2)
}:null
const buckets={},colors=new Map(),crowd=[],cycles=[]
let lastLevel=-1
function color(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
const mat=new T.MeshLambertMaterial()
function shade(){
 const c=document.createElement('canvas');c.width=c.height=64
 const a=c.getContext('2d'),g=a.createRadialGradient(32,32,1,32,32,32)
 g.addColorStop(0,'#ffffffa0');g.addColorStop(.45,'#ffffff65');g.addColorStop(1,'#ffffff00')
 a.fillStyle=g;a.fillRect(0,0,64,64)
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
}
function pool(scene,key,shape,size){
 const m=new T.InstancedMesh(forms[shape],shape==='shadow'?shade():mat,size)
 if(key==='pshadow')m.name='学生脚下阴影'
 buckets[key]=m;m.count=0;m.visible=false;m.frustumCulled=false
 const pool=key[0]==='p'?crowd:cycles
 pool.push({mesh:m,full:forms[shape],low:distant?.[shape]||forms[shape]})
 m.castShadow=m.receiveShadow=shape!=='shadow'&&shape!=='spoke'
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m)
}
function add(g,shape,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
 const o=new T.Object3D();g.add(o);o.position.set(x,y,z);o.scale.set(w,h,d)
 o.rotation.set(rx,ry,rz);o.kind=shape;o.tint=color(c)
 return o
}
function group(g,x,y,z){
 const o=new T.Object3D();g.add(o);o.position.set(x,y,z);return o
}
function rod(g,c,a,b,r,shape='tube'){
 const end=V(...b),start=V(...a),point=end.clone().lerp(start,.5),axis=end.sub(start)
 const o=add(g,shape,c,...point,r,axis.length(),r)
 o.quaternion.setFromUnitVectors(up,axis.normalize());return o
}
function submit(root,type,far=false){
 root.updateMatrixWorld(true)
 root.traverse(o=>{
   if(!o.kind||far&&o.kind==='spoke')return
   const bucket=buckets[type+o.kind]
   if(bucket.count>=bucket.instanceMatrix.count)return
   const j=bucket.count++
   bucket.setMatrixAt(j,o.matrixWorld);bucket.setColorAt(j,o.tint)
 })
}
function upload(pool,far){
 for(const {mesh,full,low} of pool){
   mesh.visible=mesh.count>0
   if(!mesh.visible)continue
   mesh.geometry=far?low:full
   for(const a of [mesh.instanceMatrix,mesh.instanceColor]){
     a.clearUpdateRanges();a.addUpdateRange(0,mesh.count*a.itemSize);a.needsUpdate=true
   }
 }
}
function student(k){
 const body=new T.Object3D(),legs=[],arms=[],knees=[],feet=[]
 const hoodie=pick(['#9dafc1','#854237','#e8e1ce','#2b4c70','#eee9dc','#476554','#c59649','#818599','#578d9c','#41455c'])
 const trousers=pick(['#2b3752','#3d4c65','#293137','#435375','#656b72','#403e47','#857965'])
 const shoes=pick(['#e4e1d8','#2c3943','#9d503b','#faf0df','#c2bdad']),white='#f7f2e8'
 const skin=pick(['#ebc3a3','#f6cdaa','#efb992','#e1b397']),hair=pick(['#292221','#221d21','#452f2b','#201f24'])
 const pack=pick(['#303245','#524e48','#673936','#31505f','#798472'])
 const long=k%3===1,tee=k%4===2,cap=k%6===0
 const waist=group(body,0,1.281,0)
 add(body,'shadow','#2f394d',0,.049,.04,1.74,1,1.2)
 add(waist,'ball',trousers,0,-.074,0,.273,.202,.204)
 add(waist,'taper',hoodie,0,.36,0,.347,.744,.229)
 add(waist,'ball',hoodie,0,.669,0,.349,.131,.234)
 add(waist,'tube',hoodie,0,.036,0,.283,.118,.204)
 add(waist,'tube',skin,0,.845,0,.105,.25,.112)
 add(waist,'tube',white,0,.787,0,.14,.035,.137)
 if(!tee){
   add(waist,'ball',hoodie,0,.75,-.169,.291,.157,.159)
   rod(waist,white,[-.061,.771,.169],[-.084,.514,.228],.008)
   rod(waist,white,[.061,.771,.169],[.089,.565,.228],.008)
   add(waist,'ball',pack,0,.329,-.259,.256,.373,.156)
   add(waist,'box',pack,0,.255,-.298,.396,.468,.156)
   add(waist,'box','#bfc0bc',0,.29,-.385,.335,.013,.011)
   add(waist,'box',white,0,.139,-.386,.089,.044,.009)
   for(const side of [-1,1]){
     const x=side*.217
     rod(waist,pack,[x,.745,-.175],[x,.725,.18],.042)
     rod(waist,pack,[x,.724,.173],[x,.23,.146],.039)
   }
 }else add(waist,'box','#eceade',.122,.541,.218,.082,.052,.01)
 const head=group(waist,0,1.061,.025)
 add(head,'ball',skin,0,0,0,.176,.225,.197)
 add(head,'ball',skin,0,-.071,.056,.154,.15,.156)
 add(head,'ball',hair,0,.101,-.029,.2,.173,.215)
 add(head,'ball',hair,0,.022,-.106,.185,.193,.139)
 add(head,'ball',hair,-.064,.13,.131,.132,.081,.076,.12,.16,.194)
 add(head,'ball',skin,0,-.048,.207,.025,.038,.03)
 add(head,'ball','#ad6251',0,-.123,.199,.039,.007,.008)
 for(const side of [-1,1]){
   add(head,'ball',skin,side*.174,-.027,-.017,.034,.058,.031)
   add(head,'ball',hair,side*.072,-.006,.195,.016,.016,.009)
   add(head,'ball',hair,side*.071,.032,.189,.039,.008,.011)
   add(head,'ball',hair,side*.16,.064,.04,.034,.09,.087)
 }
 if(long){
   add(head,'ball',hair,0,.052,-.221,.112,.12,.119)
   add(head,'ball',hair,.018,-.135,-.281,.087,.211,.099,.21)
 }
 if(cap){
   add(head,'ball',pack,0,.187,-.024,.221,.133,.243)
   add(head,'ball',pack,0,.143,.209,.209,.022,.154)
 }
 for(let s of [-1,1]){
   const a=group(waist,.333*s,.649,0);arms.push(a);a.rotation.z=.085*s
   add(a,'ball',hoodie,0,-.031,0,.121,.139,.135)
   add(a,'taper',hoodie,0,tee?-.1:-.197,0,.114,tee?.234:.416,.132)
   if(tee)add(a,'tube',skin,0,-.305,0,.075,.188,.079)
   const e=group(a,0,-.37,0);e.rotation.x=-.266
   add(e,'ball',tee?skin:hoodie,0,0,0,.089,.086,.096)
   add(e,'taper',tee?skin:hoodie,0,-.169,0,tee?.077:.095,.354,tee?.079:.101)
   add(e,'ball',skin,0,-.403,.009,.061,.105,.074)
   const l=group(waist,.134*s,-.017,0);legs.push(l)
   add(l,'taper',trousers,0,-.29,0,.144,.613,.168)
   const b=group(l,0,-.585,0);knees.push(b)
   add(b,'ball',trousers,0,0,0,.115,.125,.138)
   add(b,'taper',trousers,0,-.253,0,.114,.518,.13)
   const f=group(b,0,-.528,0);feet.push(f)
   add(f,'tube',white,0,.043,0,.089,.125,.095)
   add(f,'ball',shoes,0,-.025,.072,.115,.109,.217)
   add(f,'ball',white,0,-.097,.076,.12,.044,.223)
 }
 body.scale.setScalar(.9+random()*.13)
 return {body,waist,legs,arms,knees,feet,head}
}

const bikePaint=['#198d9f','#eaa624','#2980bc','#d65742','#56606a','#3089bf']
function bicycle(i){
 const root=new T.Object3D(),paint=bikePaint[i%bikePaint.length],iron='#536371',rubber='#222934',alloy='#d1d6cd'
 add(root,'shadow','#334253',0,.045,0,1.31,1,3.51)
 for(const z of [-.86,.86]){
   add(root,'tire',rubber,0,.499,z,.49)
   add(root,'rim',alloy,0,.499,z,.447)
   add(root,'tube',iron,0,.499,z,.069,.18,.069,0,0,Math.PI/2)
   for(let k=0;k<8;k++){
     const a=k*Math.PI/8,y=.439*Math.sin(a),q=.439*Math.cos(a)
     rod(root,'#adbcc5',[0,.499-y,z-q],[0,.499+y,z+q],.006,'spoke')
   }
 }
 const rear=[0,.5,-.86],crank=[0,.474,-.079],post=[0,1.152,-.29],front=[0,.5,.86],fork=[0,1.18,.612]
 for(const [a,b] of [[rear,crank],[rear,post],[crank,post],[crank,fork],[front,fork],[post,fork]])rod(root,paint,a,b,.033)
 rod(root,iron,post,[0,1.343,-.353],.027)
 rod(root,iron,fork,[0,1.521,.525],.03)
 rod(root,iron,[-.446,1.531,.525],[.446,1.531,.525],.027)
 add(root,'ball',rubber,0,1.361,-.339,.132,.061,.216)
 add(root,'tube',iron,0,.474,-.079,.148,.104,.148,0,0,Math.PI/2)
 for(let s of [-1,1]){
   rod(root,rubber,[s*.298,1.531,.525],[s*.463,1.531,.525],.036)
   add(root,'box',rubber,s*.159,.474+.19*s,-.079,.17,.034,.102)
   rod(root,iron,[s*.104,.474,-.079],[s*.104,.474+.19*s,-.079],.019)
 }
 rod(root,iron,[-.052,.51,-.34],[-.275,.005,-.383],.018)
 if(i%3!==1){
   add(root,'box',iron,0,1.14,.906,.436,.025,.357)
   for(let s of [-1,1]){
     rod(root,iron,[s*.22,1.424,.73],[s*.22,1.424,1.08],.016)
     rod(root,iron,[-.22,1.424,.906+s*.174],[.22,1.424,.906+s*.174],.016)
     for(let j=0;j<4;j++){
       rod(root,iron,[s*.22,1.14,.732+j*.115],[s*.22,1.424,.732+j*.115],.009,'spoke')
       rod(root,iron,[-.21+j*.14,1.14,.906+s*.174],[-.21+j*.14,1.424,.906+s*.174],.009,'spoke')
     }
   }
 }
 return root
}

function clear(x,z,m){
 if(Math.hypot(x-1157.7,z-1895.48)<11+m||x>1481-m&&x<1563+m&&Math.abs(z-1220)<30+m)return false
 if(x>519&&x<558&&z>1578&&z<1637||x>453&&x<466&&z>1744&&z<1797)return false
 if(blocks.some(s=>Math.abs(x-s.x)<s.w/2+m&&Math.abs(z-s.z)<s.d/2+m))return false
 for(const ps of water){
   let wet=false
   for(let i=0,j=ps.length-2;i<ps.length;j=i,i+=2)if((ps[i+1]>z)!=(ps[j+1]>z)&&x<(ps[j]-ps[i])*(z-ps[i+1])/(ps[j+1]-ps[i+1])+ps[i])wet=!wet
   if(wet)return false
 }
 return true
}
function route(x,z,angle,length,k){
 const dx=Math.sin(angle),dz=Math.cos(angle)
 for(let step=-length;step<=length;step+=2)if(!clear(x+dx*step,z+dz*step,1))return
 walkers.push({x,z,dx,dz,length,angle,phase:random()*TAU,pace:1.84+.62*random(),...student(k)})
}
export function initPeople(scene,stops){
 for(const [key,n] of Object.entries({ball:1360,box:280,tube:530,taper:430,shadow:42}))pool(scene,'p'+key,key,n)
 for(const [key,n] of Object.entries({ball:72,box:172,tire:140,rim:140,tube:1360,spoke:2320,shadow:72}))pool(scene,'b'+key,key,n)
 for(let i=2;i<stops.length;i++){
   const {x,z}=stops[i]
   for(let j=0;j<3;j++){
     const q=j*Math.PI/2+random()*.23
     route(x+Math.cos(q)*(4+j*3),z-Math.sin(q)*(4+j*3),q,7+random()*11,i+j)
   }
 }
 for(let i=0;i<roads.length;i++){
   const {ps,w}=roads[i];if(w<12||roads[i].custom)continue
   for(let j=2;j<ps.length;j+=2){
     const dx=ps[j]-ps[j-2],dz=ps[j+1]-ps[j-1],L=Math.hypot(dx,dz)
     if(L<83)continue
     const q=Math.atan2(dx,dz)
     for(let u=45;u<L-25;u+=117){
       const edge=(w/2+2.1)*(random()>.5?-1:1),x=ps[j-2]+dx*u/L+Math.cos(q)*edge,z=ps[j-1]+dz*u/L-Math.sin(q)*edge
       if(x>1450&&Math.abs(z-1220)<103)continue
       route(x,z,q,26,i+j)
     }
   }
 }
 for(let i=0;i<7;i++)route(1573-39*i,1220+(i%2?-1:1)*(12+random()*7),Math.PI/2,14,i)
 const bikes=Array.from({length:6},(_,i)=>bicycle(i))
 for(const [x,z,angle] of [[1572,1239,0],[1464,1200,0],[1370,1239,0],[1162,1418,0],[1075,1207,0],[887,1021,0],[1292,898,0],[1002,689,0],[1080,631,0],[788,650,0],[1343,652,0],[1588,645,0],[518,811,0],[1180,1531,Math.PI/2],[827,1905,0],[652,1862,Math.PI/2],[482,1853,0],[1158,2214,Math.PI/2],[1096,2123,0],[577,2408,Math.PI/2],[572,2842,Math.PI/2],[1415,1325,Math.PI/2],[701,242,0],[1252,422,0],[796,839,0],[625,1128,0],[911,936,0],[918,937,0],[924,937,0],[946,937,0],[954,938,0],[962,938,0],[971,938,0],[479,1772,1.57],[481,1789,1.57]]){
   const total=3+Math.floor(random()*5)
   for(let j=0;j<total;j++){
     const u=(j-total/2)*1.38,v=random()*.58,X=x+Math.cos(angle)*u+Math.sin(angle)*v,Z=z-Math.sin(angle)*u+Math.cos(angle)*v
     if(x>900&&x<976&&z>935&&z<939||clear(X,Z,2))racks.push({x:X,z:Z,angle:angle+random()*.31-.15,bike:pick(bikes)})
   }
 }
 updatePeople(V(1663,0,1220),0)
}

export function updatePeople(p,t,cam){
 const q=distant&&cam&&!cam.userData.detailed?(cam.userData.quality??1):2
 const lens=q===2?p:cam.position,limit=q===0?38**2:56**2
 let farPeople=q<2
 for(const {mesh} of crowd)mesh.count=0
 if(lastLevel!==q||last.distanceToSquared(lens)>196){
   last.copy(lens);lastLevel=q
   let farBikes=q<2
   for(const {mesh} of cycles)mesh.count=0
   for(const {x,z,angle,bike} of racks){
     const d=(x-lens.x)**2+(z-lens.z)**2+lens.y*lens.y
     if(d>160**2)continue
     const far=q<2&&d>limit
     if(!far)farBikes=false
     bike.position.set(x,streetHeight(x,z),z);bike.rotation.y=angle;submit(bike,'b',far)
   }
   upload(cycles,farBikes)
 }
 for(const w of walkers){
   const {x,z,dx,dz,phase,angle,pace,length,body,waist,legs,arms,knees,feet,head}=w
   if((x-p.x)**2+(z-p.z)**2+p.y**2>161**2)continue
   const cycle=(t*pace+phase*8)%(4*length),dist=Math.min(cycle,4*length-cycle)-length
   const X=x+dx*dist,Z=z+dz*dist,remaining=length-Math.abs(dist)
   if((p.x-X)**2+(p.z-Z)**2<17&&p.y<4)continue
   if(farPeople&&(lens.x-X)**2+(lens.z-Z)**2+lens.y**2<limit)farPeople=false
   let rise=X>1089&&Z>1171&&Z<1299&&X<1095+141*Math.sqrt(Math.max(0,1-((Z-1174)/131)**2))?.087+1.415*Math.sin(Math.PI*(Z-1170)/134)**.845:0
   body.position.set(X,Math.max(rise,streetHeight(X,Z)),Z)
   const turn=Math.min(1,remaining/.68)
   body.rotation.y=angle+(cycle>2*length?Math.PI:0)+Math.sign(cycle>2*length?-dist:dist)*(1-turn)*Math.PI*.5
   const a=t*pace*2.47+phase,swing=Math.sin(a)
   waist.position.y=1.28+.062*Math.abs(Math.cos(a))
   waist.rotation.y=.071*swing;waist.rotation.x=.057
   head.rotation.y=.164*Math.sin(.83*t+phase)-.072*swing
   for(let j=0;j<2;j++){
     const u=j===1?1:-1,bend=Math.max(0,u*Math.cos(a))
     legs[j].rotation.x=u*swing*.393-.158*bend
     knees[j].rotation.x=.085+.501*bend
     feet[j].rotation.x=-.053-legs[j].rotation.x-knees[j].rotation.x+.429*bend
     arms[j].rotation.x=-u*swing*.336
   }
   submit(body,'p')
 }
 upload(crowd,farPeople)
}
