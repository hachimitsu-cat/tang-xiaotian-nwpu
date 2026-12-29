import {outskirts} from './fringe.js'
import {bodyRadius} from './avatar-size.js'
import {siteMap} from './cartography.js'
import {refreshHardware} from './road-castings.js'
import {prepareVisibility} from './visibility.js'
import {finishCampus} from './fabric.js'
import {bindWindowLight} from './window-light.js'
import {updateBorders} from './borders.js'
import {northern,northernIds} from './northern.js'
import {academic,academicIds} from './academic.js'
import {southern,southernIds} from './southern.js'
import {lakeside,lakesideIds} from './lakeside.js'
import {rooftops} from './rooftops.js'
import {gardens} from './gardens.js'
import {streetLife,updateStreetLife} from './streetlife.js'
import {policySchool} from './policy-school.js'
import {buildStreets,streetHeight} from './roads.js'
import {teaching} from './teaching.js'
import {living} from './living.js'
import {initVerge,updateVerge} from './verge.js'
import {swim} from './swim.js'
import {registerBays,initJoinery,updateJoinery} from './joinery.js'
import {automation} from './automation.js'
import {profile} from './profiles.js'
import {residences} from './haitian.js'
import {ocean} from './ocean.js'
import {computer} from './computer.js'
import {west} from './west.js'
import {eastForecourt} from './forecourt.js'
import {court} from './plaza.js'
import {stadium} from './stadium.js'
import {terrain,exterior,finish} from './surfaces.js'
import {buildGate} from './gates.js'
import {museum} from './museum.js'
import {library} from './library.js'
import {createSky,updateSky} from './sky.js'
import {plantTrees,updateTrees} from './trees.js'
const trees=[]
import {bronze} from './architecture.js'
import * as T from 'three'
import {footbridge} from './footbridge.js'
import {qizhenBank} from './qizhen-bank.js'
import {roads,water,blocks,stops,grounds} from './plan.js'
export const scene=new T.Scene(), pi=Math.PI,tau=pi*2
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
let seed=209
export function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(rand()*a.length)]
export function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const batches=new Map(),cube=new T.BoxGeometry(),cone=new T.CylinderGeometry(.22,.5,1,8),column=new T.CylinderGeometry(.5,.5,1,10),ico=new T.IcosahedronGeometry(.5,0),stone=new T.IcosahedronGeometry(.5,1),plane=new T.PlaneGeometry(),base=finish(new T.MeshLambertMaterial()),bright=new T.MeshBasicMaterial()
const dummy=new T.Object3D(),up=new T.Vector3(0,1,0)
function add(geo,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,m=base,rot=null){
 const key=[Math.floor(x/310),Math.floor(z/310),geo.id,m.id].join('/')
 let set=batches.get(key)
 if(!set){set={geo,m,list:[]};batches.set(key,set)}
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ')
 if(rot)dummy.quaternion.copy(rot)
 dummy.updateMatrix()
 set.list.push([dummy.matrix.clone(),new T.Color(c)])
}
function commit(){
 batches.forEach(({geo,m,list})=>{
 const o=new T.InstancedMesh(geo,m,list.length)
 list.forEach(([mat,col],i)=>{o.setMatrixAt(i,mat);o.setColorAt(i,col)})
 o.castShadow=m!==bright&&geo!==plane;o.receiveShadow=true;o.computeBoundingSphere();scene.add(o)
 })
 batches.clear()
}
const box=(c,...p)=>add(cube,c,...p),ball=(c,...p)=>add(stone,c,...p)
function rod(c,a,b,r,g=column){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),h=v.length()
 add(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,h,r,0,0,0,base,new T.Quaternion().setFromUnitVectors(up,v.normalize()))}
export function sign(str,x,y,z,w,h,angle=0,ink='#fffdf3',bg='#16648a',font='Microsoft YaHei'){
 let c=canvas(Math.max(160,Math.floor(140*w/h)),140),a=c.getContext('2d')
 if(bg){a.fillStyle=bg;a.fillRect(0,0,c.width,c.height);a.strokeStyle='#ffffff99';a.lineWidth=3;a.strokeRect(6,6,c.width-12,128)}
 a.textAlign='center';a.textBaseline='middle';a.fillStyle=ink;a.font='900 '+(bg?88:116)+'px "'+font+'",sans-serif'
 a.fillText(str,c.width/2,74,c.width-21)
 const o=new T.Mesh(plane,new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}))
 o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.y=angle;o.userData.isSign=true;signs.push(o);scene.add(o);return o
}
const signs=[]
export const walls=[]
function wall(x,z,w,d,h,lo=0,grade=false){walls.push({x,z,a:x-w/2,b:x+w/2,l:z-d/2,r:z+d/2,h,lo,...(grade?{grade:true}:{}),...(Array.isArray(grade)?{slope:grade}:{})})}
function contains(x,z,p){let yes=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
 if((p[i+1]>z)!=(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])yes=!yes
}return yes}
export function lake(x,z){return water.some(ps=>contains(x,z,ps))&&!(x>1227&&x<1305&&z>1200&&z<1233)&&!roads.some(s=>near(s,x,z,0))}
function near({ps,w},x,z,m){
 for(let i=2;i<ps.length;i+=2){let dx=ps[i]-ps[i-2],dz=ps[i+1]-ps[i-1],lx=x-ps[i-2],lz=z-ps[i-1]
 const t=clamp((lx*dx+lz*dz)/(dx*dx+dz*dz),0,1)
 if((lx-dx*t)**2+(lz-dz*t)**2<(m+w/2)**2)return true
 }return false
}
export function inside(x,z){return x>320&&x<1698-(z-160)*.027&&z>127&&z<2998&&(z<2105||x<1618-(z-2105)*.646) || x>1585&&x<1697&&z>=1160&&z<=1280}
export function occupied(x,z,m=3){return !inside(x,z)||x>713-m&&x<816+m&&z>532-m&&z<644+m||x>1190-m&&x<1365+m&&z>556-m&&z<670+m||x>846-m&&x<997+m&&z>549-m&&z<653+m||x>1384-m&&x<1587+m&&z>698-m&&z<852+m||x>539-m&&x<687+m&&z>1737-m&&z<1845+m||x>1103-m&&x<1284+m&&z>697-m&&z<854+m||x>735-m&&x<918+m&&z>679-m&&z<814+m||x>653-m&&x<789+m&&z>204-m&&z<302+m||x>328&&x<395&&z>1635&&z<1688||x>430&&x<551&&z>1544&&z<1816||x>1423-m&&x<1620+m&&z>848-m&&z<955+m||x>1452-m&&x<1569+m&&z>1424-m&&z<1520+m||x>886-m&&x<996+m&&z>871-m&&z<977+m||x>1104-m&&x<1217+m&&z>1193-m&&z<1321+m||x>1159-m&&x<1226+m&&z>1321-m&&z<1424+m||x>577-m&&x<694+m&&z>1106-m&&z<1205+m||x>1471-m&&x<1610+m&&z>443-m&&z<680+m||x>811-m&&x<1261+m&&z>2452-m&&z<2663+m||((x-1128)/(105+m))**2+((z-1176)/(96+m))**2<=1&&z<1176+m||Math.abs(z-1220)<61+m&&x>1285-m||Math.abs(z-1210)<44+m&&x>972-m&&x<1305||grounds.some(s=>Math.abs(x-s.x)<s.w/2+m&&Math.abs(z-s.z)<s.d/2+m)||blocks.some(s=>Math.abs(x-s.x)<s.w/2+m&&Math.abs(z-s.z)<s.d/2+m)||water.some(p=>contains(x,z,p))||roads.some(s=>near(s,x,z,m))||stops.some(s=>(s.x-x)**2+(s.z-z)**2<(9+m)**2)}
export const mapArt=canvas(1536,3072)
const ground=canvas(3072,6144)
const ctx=ground.getContext('2d')
const stroke=(a,ps,c,w,loop=false)=>{a.strokeStyle=c;a.lineWidth=w;a.beginPath();for(let i=0;i<ps.length;i+=2)a.lineTo(ps[i],ps[i+1]);if(loop)a.closePath();a.stroke()}
function fill(a,p,c){a.beginPath();for(let i=0;i<p.length;i+=2)a.lineTo(p[i],p[i+1]);a.closePath();a.fillStyle=c;a.fill()}
function rect(a,x,z,w,d,c){a.fillStyle=c;a.fillRect(x-w/2,z-d/2,w,d)}
function disc(a,x,z,r,c){a.beginPath();a.arc(x,z,r,0,tau);a.fillStyle=c;a.fill()}
function oval(a,x,z,w,d,c){
 a.save();a.translate(x,z);a.scale(w,d);let g=a.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(.65,c);g.addColorStop(1,'transparent');disc(a,0,0,1,g);a.restore()
}
function paint(map){
 let a=map?mapArt.getContext('2d'):ctx
 if(!map)a.scale(2,2)
 a.translate(-240,0);a.lineCap='round';a.lineJoin='round'
 rect(a,1008,1536,1536,3072,map?'#96bf99':'#98cc65')
 fill(a,[314,114,1721,114,1631,2110,1043,3015,312,3015],map?'#c4e3a4':'#a5d56e')
 for(let i=0;i<11000;i++){
 let x=rand()*1780,z=rand()*3072
 if(map)disc(a,x,z,3+rand()*6,'#78b68345')
 else disc(a,x,z,1+rand()*16,pick(['#beec6425','#78b04b28','#6fba5d23']))
 }
 for(let ps of water){
 stroke(a,ps,map?'#fff7cf':'#e7d6aa',8,true);fill(a,ps,map?'#51bfe2':'#567769');stroke(a,ps,map?'#90e8fa':'#87957a',2,true)
 }
 for(let {x,z,w,d} of blocks)rect(a,x,z,w+14,d+14,map?'#f7efd5':'#dad2bd')
 for(let {x,z,w,d,k} of grounds){
 a.save();a.translate(x,z)
 if(k===0){let round=(margin,c)=>{a.beginPath();a.roundRect(-w/2+margin,-d/2+margin,w-2*margin,d-2*margin,w/2);a.fillStyle=c;a.fill()}
 round(0,'#dc7250');for(let i=2;i<16;i+=2){round(i,'#fff0cf');round(i+.38,'#d97051')}round(16,'#6abd65')
 }else rect(a,0,0,w,d,k===1?'#69ba66':'#69beb5')
 a.strokeStyle='#fff8df';a.lineWidth=.6
 if(k<=1){
 const W=w-38,D=d-w+32
 for(let i=0;i<10;i++)rect(a,0,-D/2+(i+.5)*D/10,W,D/10,i%2?'#7acc66':'#68bd60')
 a.strokeRect(-W/2,-D/2,W,D);a.strokeRect(-W/2,-D/2,W,D/2)
 for(let s of [-1,1])a.strokeRect(-W*.27,s*D/2,W*.54,-s*D*.14)
 a.beginPath();a.arc(0,0,W/7,0,tau);a.stroke()
 }else{
 let cols=Math.max(1,Math.floor(w/32)),rows=Math.max(1,Math.floor(d/55))
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
 let W=w/cols-4,D=d/rows-5,X=-w/2+w/cols*(i+.5),Z=-d/2+d/rows*(j+.5)
 rect(a,X,Z,W,D,k===2?'#da8467':'#60a6c7');a.strokeRect(X-W/2,Z-D/2,W,D);a.strokeRect(X-W/2,Z-D/2,W,D/2)
 a.beginPath();a.arc(X,Z,4,0,tau);a.stroke()
 if(!map&&k===2)for(let s of [-1,1]){
 box('#2d7286',x+X,2.6,z+Z+s*D/2,.5,5.2,.5);box('#faf8e5',x+X,6,z+Z+s*(D/2-.5),3.3,2,.25);box('#ee5d36',x+X,5.4,z+Z+s*(D/2-1.2),1.6,.17,1.5)}
 }}
 a.restore()
 }
 rect(a,1454,1217,324,106,map?'#f5ebcc':'#e3d9c7')
 rect(a,1626,1220,63,129,map?'#fff4dc':'#d8ccba')
 if(!map)rect(a,1626,1220,46,124,'#b5b2ac')
 rect(a,1266,1216.5,78,33,map?'#fff0d4':'#e5dcc7')
 rect(a,1100,594,146,86,map?'#fff0d4':'#e4d4bc')
 disc(a,822,2224,33,'#ebd4b2');disc(a,1192,1942,51,'#eee2cb')
 for(let {w,ps} of roads)stroke(a,ps,map?'#fefbf1':w<8?'#f1dfa8':'#e4dccc',w+(map?4:5))
 if(!map)for(let {w,ps} of roads)if(w>=12){stroke(a,ps,'#a2aab0',w-.9);stroke(a,ps,'#88949e',w-1.6)}
 if(!map){
   rect(a,1397,1220,168,55,'#a5d56e')
   rect(a,487,1771,47,10,'#e0d6c3')
   rect(a,514,1609,51,15,'#e0d6c3')
   rect(a,918,948,127,49,'#e0d6c3')
   rect(a,1522,1220,78,58,'#55665c')
   for(let s of [-1,1]){
    rect(a,1430,1220+s*38,242,14.2,'#88949e')
    rect(a,1430,1220+s*48.5,242,6.6,'#d8cfc3')
    for(let i=0;i<20;i++)rect(a,1314+i*12,1220+s*38,5,.43,'#e6e1cc')
   }
   for(let x of [1325,1356,1438,1463])rect(a,x,1220,5.7,60,'#e7ded1')
 }
 if(map){
 rect(a,1535,535,113,173,'#88afc1');fill(a,[905,2535,914,2480,844,2488,833,2522,856,2535],'#efa763');fill(a,[905,2573,914,2628,844,2620,833,2586,856,2573],'#efa763');rect(a,886,2554,22,39,'#efa763');rect(a,1129,1158,191,49,'#e09063');rect(a,1123,1123,131,47,'#e09063')
 rect(a,1522,1220,78,58,'#51bfe2')
 rect(a,1601,1220,9,91,'#efa763')
 for(let {x,z,w,d,kind,n} of blocks){
   if(n==='室外游泳池'){
     rect(a,548.4,1157,24,50,'#54b6d1')
     for(let i=-4;i<=4;i++)rect(a,548.4+2.4*i,1157,.57,50,'#b0e7e9')
     continue
   }
   if(n==='翱翔健身中心'){
     const arc=[]
     for(let j=-13;j<=13;j++){
       const angle=j*.0403
       arc.push(x+Math.sin(angle)*71,z-72.4+Math.cos(angle)*71)
     }
     stroke(a,arc,'#596889',9.1)
     rect(a,x,z+10.13,12.26,16.36,'#ead19a')
     rect(a,x,z+22.66,25.66,11.54,'#ead19a')
     continue
   }
   if(n==='清洁高效透平动力实验室'){
     rect(a,594.08,2911.7,18.56,64.6,'#f3be8c')
     rect(a,599.62,2870.858,10.081,17.671,'#efaa88')
     rect(a,607.04,2901.61,7.784,19.21,'#efaa88')
     continue
   }
   rect(a,x+2,z+3,w,d,'#8ba9a2');rect(a,x,z,w,d,['#f3be8c','#efaa88','#ffdb88','#96b4db','#fa9578'][kind])
 }
 }else{
 for(let {x,z,w,d,f} of blocks){
   a.save();a.shadowBlur=14;a.shadowColor='#1623317a'
   rect(a,x-1,z+1,w+4,d+4,'#1b223548');a.restore()
   rect(a,x-f*1.52,z-f*1.6,w+f*2,d+f*2,'#19182c20')
  }
 for(let i=0;i<58000;i++)rect(a,rand()*1550+235,rand()*3072,rand()*1.5+.2,.4,'#fffeb423')
 }
}
function floor(){
 const t=tex(ground),m=terrain(t)
 const l=new T.Mesh(new T.PlaneGeometry(1536,3072),m);l.rotation.x=-pi/2;l.position.set(1008,0,1536);l.receiveShadow=true;scene.add(l)
 const env=new T.Mesh(new T.PlaneGeometry(9000,9000),new T.MeshLambertMaterial({color:0x85c673}));env.rotation.x=-pi/2;env.position.y=-.25;scene.add(env)
}
const glass=new Map()
function facadeMat(kind,cols,rows,info){
 const [type,label,style,spacing,w,pattern]=info
 let id=[type,cols,rows].join(',')
 if(glass.has(id))return glass.get(id)
 let c=canvas(128,128),a=c.getContext('2d')
 rect(a,64,64,128,128,style)
 for(let k=0;k<128;k+=16){rect(a,k,64,.9,128,'#4e494347');rect(a,64,k,128,.86,'#4e49503a')}
 rect(a,64,62,w+8,83,'#3b3c417d');rect(a,64,58,w+5,80,'#d3d2cf');rect(a,64,59,w+3,78,'#46667a')
 let g=a.createLinearGradient(0,16,0,94);g.addColorStop(0,'#151f2a');g.addColorStop(.32,'#243543');g.addColorStop(1,'#688091')
 rect(a,64,59,w-5,72,g);fill(a,[64-w/2+3,83,69,23,92,23,64-w/2+3,93],'#a6c7e516')
 rect(a,64,46,w,4,'#232b36');rect(a,64,59,4,77,'#35424e');rect(a,64,101,w+16,6,'#5a5f67')
 rect(a,64,109,w+16,9,'#43203d35');for(let i of [-1,1])rect(a,64+i*w/4,59,1.65,73,'#344452');rect(a,64,2,128,5,'#f6e8d6')
 if(kind===1){rect(a,64,88,112,32,'#a0acb3');rect(a,64,71,119,5,'#f1f0df');for(let i=12;i<128;i+=14)rect(a,i,88,4,34,'#e2e6db')}
 if(pattern==='vertical'){
    for(let k=32;k<=96;k+=32)rect(a,k,58,k===64?4:10,88,style)
    rect(a,64,5,128,9,style)
 }
 if(pattern==='blue'){rect(a,64,36,88,39,'#305c804b');rect(a,64,98,122,31,'#dbddde')}
 if(pattern==='factory')for(let k=5;k<128;k+=8)rect(a,k,110,1.16,30,'#464e5466')
 if(pattern==='canopy'||pattern==='screen'){
    rect(a,64,112,128,26,'#4a5962')
    for(let j=2;j<128;j+=24)rect(a,j,64,2.3,128,'#9fabad')
 }
 let t=tex(c);t.repeat.set(cols,rows);t.wrapS=t.wrapT=T.RepeatWrapping
 let mat=exterior(kind,t);glass.set(id,mat);return mat
}
function building({x,z,w,d,f,n,kind,side},index){
 const h=f*5.25
 const dorm=kind===1,research=kind===0,entry=kind===2
 const info=profile(index),[last,title,stoneColor,spacing,win,pattern]=info
 const frame=pattern==='frame',recess=pattern==='recess',industrial=pattern==='factory'
 wall(x,z,w,d,h+.65)
 box('#b6b3ac',x,h/2,z,w-.2,h,d-.2)
 for(let j=1;j<f;j++)box(dorm?'#dfd8cf':stoneColor,x,j*5.25-.13,z,w+(dorm?1.75:.58),entry?.51:.28,d+(dorm?1.85:.58))
 box('#8b8885',x,.44,z,w+.51,.88,d+.51)
 for(let sx of [-1,1])for(let sz of [-1,1])box('#c0c1be',x+sx*(w/2-.32),h/2,z+sz*(d/2-.32),1.46,h,1.46)
 for(let i=0;i<4;i++){
 let a=i*pi/2,len=i%2?d:w,u=Math.sin(a),v=Math.cos(a),dis=(i%2?w:d)*.5
 const bays=Math.max(1,Math.round(len/spacing)),mat=facadeMat(kind,bays,f,info)
 registerBays(x+u*dis,z+v*dis,a,len,bays,f,win,stoneColor,pattern)
 add(plane,0xffffff,x+u*dis,h/2,z+v*dis,len,h,1,a,0,0,mat)
 if(len>27){
 let div=frame||recess?bays:Math.max(2,Math.round(bays*.5))
 for(let j=1;j<div;j++){
 const q=(j/div-.5)*len
 box(stoneColor,x+u*(dis+.165)+v*q,h/2,z+v*(dis+.165)-u*q,frame?1.13:recess?.95:.43,h,frame||recess?1.83:.54,a)
 }
 }
 if(len>38){
 const b=(c,q,H,vv,W,B,D)=>box(c,x+u*(dis+vv)+v*q,H,z+v*(dis+vv)-u*q,W,B,D,a)
 if(dorm){
 for(let j=1;j<f;j++){
  b('#b6b2aa',0,j*5.25+.58,.92,len,.92,.18)
  b('#585f63',0,j*5.25+1.15,.92,len,.072,.091)
 }
 for(let j=-len/2+1;j<len/2;j+=6)b('#a39b8d',j,h*.493,.56,.25,h*.99,1.06)
 }
 if(pattern==='screen'||pattern==='canopy'){
  for(let j=1;j<=f;j++){
   b('#c5c7c3',0,j*5.25-.7,.73,len,.195,1.869)
   b('#444f56',0,j*5.25-.894,.79,len,.079,1.88)
  }
 }
 if(recess||frame){
   for(let j=1;j<=f;j++){
     b(stoneColor,0,j*5.25-.762,.286,len,.93,1.02)
     b('#ddd9d1',0,j*5.25-.25,.32,len,.087,1.16)
   }
   if(frame&&len>60){
    let q=(i%2===0?1:-1)*(len*.5-6.25)
    for(let m of [-1,1])b(stoneColor,q+m*4.82,h*.5,.84,2.64,h+1.16,2.34)
    b(stoneColor,q,h-.17,.79,12.32,2.61,2.41)
    for(let k=0;k<4;k++)b('#435960',q+(k-1.5)*1.65,h*.5,.21,1.51,h-2,.47)
   }
 }
 if(industrial){
  for(let j=-len/2+1;j<len/2;j+=4.34)b('#b6b7b4',j,h*.5,.44,.22,h,.7)
  if(i===0)for(let u of [-1,1]){
   let shift=u*len*.28
   b('#646b6d',shift,4,.613,12,8,1.45)
   for(let j=0;j<16;j++)b('#afb4b5',shift,.245+j*.46,1.358,10.47,.39,.134)
   b('#8c9698',shift,8.25,1.47,12.88,.32,3.9)
  }
 }
 if((entry||research)&&!industrial&&!frame&&pattern!=='vertical'){
 let q=entry?0:Math.floor(bays*.3)*len/bays
 b('#344451',q,h*.557,.61,11,h*.89,1.24)
 for(let j=0;j<6;j++)b('#96a3a7',q+(j-2.5)*1.77,h*.55,1.29,.135,h*.91,.19)
 for(let j=1;j<=f;j++)b('#4e565e',q,j*5.25-.07,1.29,10.9,.23,.24)
 for(let j of [-1,1])b(stoneColor,q+j*5.72,h*.5,.73,.81,h+1,1.98)
 if(research){
 b(stoneColor,-q,h*.5,.39,7.8,h,.81)
 b('#838789',-q,h+.25,.42,8.1,1.35,.98)
 }
 }
 }
 if(i===side&&n){
 const X=x+u*dis,Z=z+v*dis,k=Math.min(len-1,18)
 box('#1b2d35',X+u*.4,3,Z+v*.4,k*.74,6,1,a)
 for(let j=-1;j<=1;j++)box('#d1edf8',X+u*.98+v*j*k*.22,2.6,Z+v*.98-u*j*k*.22,.26,5.2,.15,a)
 box('#c7ccd0',X+u*2.3,6.3,Z+v*2.3,k,.68,5,a)
 for(let s of [-1,1])box('#b2b2ae',X+u*4+v*s*(k/2-1),3,Z+v*4-u*s*(k/2-1),.86,6,.86)
 for(let j=0;j<4;j++)box('#868487',X+u*(4-j*.36),.058+.106*j,Z+v*(4-j*.36),k,.114,3.52-j*.34,a)
 for(let j of [-1,1]){
   let e=j*.414
   box('#b5b6b1',X+u*1.42+v*e,2.8,Z+v*1.42-u*e,.113,1.56,.128,a)
   for(let y of [2.19,3.41])box('#646865',X+u*1.255+v*e,y,Z+v*1.255-u*e,.154,.12,.356,a)
   const f=j*(k*.5-.645)
   box('#727c80',X+u*4.62+v*f,1.23,Z+v*4.62-u*f,.095,.101,3.28,a,.185)
   for(let r of [3.25,4.62,5.97])box('#6d7171',X+u*r+v*f,.643,Z+v*r-u*f,.088,1.247-(r-4.62)*.269,.103,a)
 }
 box('#757d7a',X+u*1.142,4.77,Z+v*1.142,k*.734,.135,.242,a)
 box('#c2c7c3',X+u*1.152,.568,Z+v*1.152,k*.734,.195,.286,a)
 for(let j=0;j<5;j++)box('#394348',X+u*1.19+v*(j-2)*k*.145,2.92,Z+v*1.19-u*(j-2)*k*.145,.09,5.4,.104,a)
 if(frame||industrial||pattern==='vertical'){
 const ink=industrial?'#30485a':'#f4c25f'
 box(stoneColor,X+u*1.33,h-.61,Z+v*1.33,Math.min(k+6,len),3.89,.48,a)
 sign(n,X+u*1.68,h-.61,Z+v*1.68,k,2.69,a,ink,null)
 }else sign(n,X+u*4.88,7.3,Z+v*4.88,k,2.42,a,'#e2c68f','#323c40')
 }}
 box('#cfcfcd',x,h-.2,z,w+1.5,.85,d+1.5)
 box(kind===1?'#8a7976':'#92a4ac',x,h+.28,z,w-.5,.38,d-.5)
 if(w>35&&d>15){
 box('#b9b8b4',x-4,h+1.8,z,10,3,7);box('#9b9a95',x-4,h+3.41,z,10.3,.26,7.4)
 for(let i=0;i<3;i++)box('#c7c7b9',x+i*3+4,h+1,z,2.5,1.6,3.5)
 }
 for(let i of [-1,1]){
 box('#b5b3ac',x,h+.68,z+i*(d/2-.15),w,.86,.32)
 box('#b5b3ac',x+i*(w/2-.15),h+.68,z,.32,.86,d)
 }
 if(dorm)for(let j=0;j<Math.floor(w/12);j++){
 let X=x-w/2+6+j*12
 if(w>35&&d>15&&X-x>-11.8&&X-x<14)continue
 box('#405768',X,h+1.31,z+2.45,5.15,.17,2.54,0,.39)
 box('#c2c6ca',X,h+1.85,z+1.32,5,.54,.72)
 }
 if(kind===3){
 const span=d/17
 for(let j=-8;j<=8;j++){
 const t=j/8
 box('#acb7ba',x,h+2.8*(1-t*t),z+j*span,w+3.45,.45,span+.3,0,-Math.atan2(5.6*t,8*span))
 box('#838d91',x,h+3.03*(1-t*t),z+(j+.46)*span,w+3.54,.47,.17)
 }
 }
 if(industrial||frame||recess)for(let s of [-1,1]){
  for(let k=0;k<Math.floor(w/22);k++){
    const q=x-w*.5+10+22*k
    box('#888b89',q,h+.5,z+s*d*.26,5.2,.6,2.68)
    for(let t of [-1,1])add(column,'#616867',q+t*1.21,h+.99,z+s*d*.26,1.84,.52,1.84)
  }
 }
 
}

function gate(x,z){buildGate(scene,x,z,wall)}
function lamp(x,z,a=0,flag=true){
 const steel='#414b50',u=Math.cos(a),v=-Math.sin(a)
 add(column,steel,x,5.6,z,.29,11.2,.29);add(column,steel,x,.88,z,.78,1.76,.78)
 for(let s of [-1,1]){
 rod(steel,[x,9.8,z],[x+s*u*1.42,10.86,z+s*v*1.42],.16)
 add(stone,'#c1c7c6',x+s*u*1.45,11.4,z+s*v*1.45,1.02,1.42,1.02,0,0,0,bright)
 }
 if(flag){
 let c=rand()>.5?'#178aca':'#ff8054'
 box(steel,x+u*1.18,9.4,z+v*1.18,2.55,.18,.18,a)
 box(c,x+u*1.2,6.93,z+v*1.2,2.15,4.85,.085,a)
 box('#ffdf78',x+u*1.2,5.04,z+v*1.2,2.15,.25,.12,a)
 box('#fff6df',x+u*1.2,7.53,z+v*1.2,.97,.97,.12,a,0,.785)
 }}
function bench(x,z,a){
 for(let j=0;j<4;j++)box('#ac6841',x,.86,z+j*.33,6,.22,.28,a)
 for(let j=0;j<3;j++)box('#b77b42',x,1.34+j*.37,z-0.12,6,.3,.17,a)
 for(let s of [-1,1]){box('#425471',x+s*2,.42,z+.5,.32,.81,1.45);box('#425471',x+s*2,1.14,z-.28,.26,2.22,.2)}
}
function tree(x,z,h,style=0){
 if(x>328&&x<395&&z>1635&&z<1688||x>1090&&x<1216&&z>1175&&z<1400||x>1600&&x<1773&&Math.abs(z-1220)<78||z>2444&&z<2650&&x>820&&x<1154)return
 const r=h*(style===3?.23:.36)
 oval(ctx,x-.19*h,z-.17*h,r*1.43,r*1.1,'#17211e63')
 trees.push({x,z,h,style})
}
function groundsDetail(){
 for(let i=0;i<8400;i++){
 let x=329+rand()*1369,z=141+rand()*2843
 if(occupied(x,z,2.8))continue
 let pink=Math.abs(x-1200)<190&&Math.abs(z-1220)<350||Math.abs(x-890)<120&&z>1990
 tree(x,z,12+rand()*15,pink&&rand()<.038?1:rand()<.06?2:rand()<.23?3:0)
 }
 // Weeping willows around the inlets. Use the outward normal of each bank.
 for(const p of water)for(let i=0;i<p.length;i+=2){
  let k=(i+2)%p.length,l=Math.hypot(p[k]-p[i],p[k+1]-p[i+1])
  for(let d=12;d<l;d+=18+rand()*17){
   const dx=(p[k]-p[i])/l,dz=(p[k+1]-p[i+1])/l
   for(let e of [5,-5]){
    let x=p[i]+d*dx+dz*e,z=p[i+1]+d*dz-dx*e
    if(!occupied(x,z,1)&&!trees.some(t=>(t.x-x)**2+(t.z-z)**2<29)){tree(x,z,14+rand()*8,4);break}
   }
  }
 }
 for(let i=0;i<3700;i++){
 let x=330+rand()*1320,z=160+rand()*2810
 if(!occupied(x,z,1.5)&&rand()<.48)tree(x,z,3.3+rand()*4,0)
 }
 for(let i=0;i<400;i++){
 let x=285+rand()*1488,z=rand()*3050
 if(!inside(x,z))tree(x,z,14+rand()*19,3)
 }
 for(let z=108;z<3000;z+=57)for(let x of [297,1737])tree(x,z,25+rand()*16,3)
 footbridge({box,rod,wall,trees,stone,add})
 qizhenBank({polygon:water[0],trees,box,add,stone,near,roads,contains})
 for(let p of water.slice(1))for(let i=0;i<p.length;i+=2){
 let x=p[i],z=p[i+1];if(Math.abs(z-1217)<31||roads.some(s=>near(s,x,z,2)))continue
 for(let k=0;k<5;k++)add(stone,'#969083',x+rand()*8-4,.155,z+rand()*7-3,1.4+rand()*2.5,.44+rand()*.85,2.31)
 }
}
function landmarks(){
 gate(1601,1220);eastForecourt({box,rod,wall,tree,sign,add,column,base});// Do not clone the monumental east gate at the other two access points.
 // Only the short north opening and the paving east of the hangar can be confirmed.
 for(let k of [-1,1]){
   box('#bebbb0',1018+k*9.4,.15,155,4.4,.24,15.7)
   box('#8b8f90',1018+k*7.2,.24,155,.32,.29,16.1)
   for(let i=0;i<4;i++)box('#9a9f9c',1018+k*7.74,.71,149+i*3.72,.22,1.28,.23)
 }
 for(let i=0;i<8;i++)box('#b1b0ac',1246+i*3,.065,2557+i*.91,3.2,.108,24.6,-.29)
 for(let i=-3;i<=3;i++){tree(1312+Math.abs(i)*1.12,1220+i*9,14+rand()*7,0)}
 for(let s of [-1,1]){
 for(let x=1310;x<1684;x+=11){
 const front=x>=1600,edge=front?67:57
 tree(x+rand()*3,1220+s*(edge+rand()*6),(x>1450?11:16)+rand()*7,x%9===0?2:0)
 if(!front&&x<1565)tree(x+2,1220+s*32,13+rand()*6,0)
 if(x%2===0&&x<1600)lamp(x+2,1220+s*(front?44:39),pi/2,false)
 }
 for(let x of [1326,1352,1424,1460,1549])bench(x,1220+s*27,0)
  for(let j=0;j<6;j++){
 let x=1231+j*6,z=1217+s*19;if(s<0)continue
 box('#fef2d6',x,1.7,z,.91,3.48,.91);ball('#fff1c8',x,3.63,z,1.28,1.28,1.28)
 box('#eedcbc',x+3,2.84,z,6,.29,.44);box('#bc7353',x+3,1.14,z,6,.19,.27)
 }
 }
 // Bronze He Zun sculpture and engraved plinth
 wall(1511,1220,11.8,11.8,16)
 west({scene,wall,box,sign,tree,rod});residences({scene,box,wall,sign,rod,tree,add,cube},blocks)
 swim(scene,wall,trees);ocean(scene,wall,trees);computer(scene,wall,trees);automation(scene,wall,trees);court(scene,wall);bronze(scene);library(scene,wall);museum(scene,wall,trees);stadium(scene,wall,trees)
  for(let s of grounds)if(s.k<2)for(let q of [-1,1]){
 const D=s.d-s.w+32
 let z=s.z+q*D/2
 box('#fffdf5',s.x,5,z,13,.38,.38)
 for(let k of [-1,1])box('#fffdf5',s.x+k*6.5,2.5,z,.33,5,.33)
 }
 for(let i=0;i<5;i++)box('#bfb8a9',498+i*2.5,5-i,959,3.2,10-i*2,153)
 for(let i=0;i<150;i++){
 let s=pick(roads),x=s.ps[0]+5,z=s.ps[1]+5
 if(i%4===0&&!occupied(x,z+10))bench(x,z+10,0)
 }
}
function surroundings(){outskirts(scene,trees)}
const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight()
const solar=[[.96,1.22,1.14],[-.97,.213,.269],[-.87,.439,-.312]].map(v=>new T.Vector3(...v).normalize())
export let daylight=0
export function setDay(v){
 daylight=v
 const [top,bottom,direct,ambient,power,diff,gnd]=[
 ['#1385ec','#fffbe7','#fff2db','#d0e7ff',3.17,1.36,'#cab89d'],
 ['#7667ca','#ffce88','#ffb878','#cbcffa',3.82,1.15,'#bf9375'],
 ['#101739','#506eab','#aecafa','#a4c3ff',.69,.91,'#7879a6']
 ][v]
sun.color.set(direct);sun.intensity=power
 hemi.color.set(ambient);hemi.groundColor.set(gnd);hemi.intensity=diff
 scene.fog=new T.FogExp2([0x90a9b9,0xffc8a5,0x41577d][v],v===0?.000745:.00156)
 for(let m of glass.values()){m.userData.nightLight.value=v===2?1:0;m.emissive.set(v===2?'#281907':'#000000');m.emissiveMap=null;m.needsUpdate=true}
}
function atmosphere(){
 scene.add(hemi,sun,sun.target);createSky(scene)
 sun.castShadow=true;sun.shadow.mapSize.set(3072,3072)
 Object.assign(sun.shadow.camera,{left:-82,right:82,top:82,bottom:-82,near:5,far:1800})
 sun.shadow.bias=-.000018;sun.shadow.normalBias=.047;sun.shadow.radius=1.63
 setDay(0)
}
// Foliage and posts should stop a walker but never prop the player on top of
// a tree. A small horizontal index keeps these tests out of the wall scan.
const roadside=new Map()
export const fixtures=[]
function postCollider(x,z,r,h){
 const p={x,z,r2:r*r,h}
 for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)
 for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){
  const id=i+512*j
  if(!roadside.has(id))roadside.set(id,[])
  roadside.get(id).push(p)
 }
}
function indexStreetObjects(groups){
 for(const {x,z,h} of trees)if(h>4.5)postCollider(x,z,Math.min(1.2,bodyRadius+h*.018),h*.62)
 const register=(x,z,r,h)=>{r+=bodyRadius-.59;fixtures.push([+x.toFixed(3),+z.toFixed(3),r,h]);postCollider(x,z,r,h)}
 for(const [kind,list] of Object.entries(groups)){
   for(const {x,z,a} of list){
     if(kind==='rack'||kind==='bins'||kind==='way'){
       const isRack=kind==='rack',isBins=kind==='bins'
       const count=isRack?6:isBins?1:2
       for(let i=-count;i<=count;i++){
         const d=i*(isRack?.51:isBins?.61:.85)
         register(x+Math.cos(a)*d,z-Math.sin(a)*d,isRack?.68:.85,isRack?1.14:isBins?1.75:5)
       }
     }else register(x,z,.756,kind==='hydrant'?1.65:kind==='speed'||kind==='noParking'?5.2:11)
   }
 }
}
export function streetClear(x,z,y,prev){
 if(y>28)return true
 const near=roadside.get(Math.floor(x/8)+Math.floor(z/8)*512)
 if(near)for(const b of near){
    const d=(x-b.x)**2+(z-b.z)**2
    // Allow moving away from a post if a custom map teleport put us inside.
    if(y<b.h&&d<b.r2&&(!prev||d<(prev.x-b.x)**2+(prev.z-b.z)**2))return false
 }
 return true
}
let refreshVisibility
export function updateVisibility(camera,quality,detailed=false){
 refreshVisibility?.(camera,quality,detailed)
}
export function initWorld(){
 const first=scene.children.length
 const indices=[],replaced=new Set([...northernIds,...academicIds,...southernIds,...lakesideIds])
 initJoinery(scene);paint(false);paint(true);blocks.forEach((s,i)=>{if(replaced.has(i)||i===115||i<=41||i>=76&&i<=78||i===177||i>=89&&i<=92||i===108||i===110||i===112||s.kind===4||i===95||i===98||i===176||i>=146&&i<=149||i>=116&&i<=119||i>=42&&i<=56||i>=60&&i<=66)return
 if(i===168)s={...s,x:1000,w:74,f:5,n:''}
 if(i===170)s={...s,z:1708,d:196,f:5}
 indices.push(i);building(s,i)});rooftops(scene,blocks,indices);groundsDetail()
 const courtyards=[[1061,545,1158,642],[438,492,511,539],[364,816,444,873],[1478,199,1510,392],
   [532,1852,649,1913],[724,1945,895,2023],[991,2105,1157,2294],[359,2338,606,2517],[376,2547,749,2628],[371,2660,736,2967]]
 for(let j=trees.length-1;j>=0;j--){
   let {x,z}=trees[j]
   if(courtyards.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d))trees.splice(j,1)
 }
 landmarks();teaching(scene,wall,trees);living(scene,wall,trees)
 const green=gardens({add,rod})
 policySchool(scene,trees,{box,wall,sign,add,cube,rod,green})
 const kit={box,wall,sign,add,cube,rod,green,stone}
 for(const build of [northern,academic,southern,lakeside])build(scene,wall,trees,kit)
 buildStreets(scene,trees,{box,add,stone,green,wall,lake});const furniture=streetLife(scene,trees,wall)
 floor();commit();surroundings();
 // Keep randomly seeded trees off new courtyard paving, pond and entrance axes.
 const hardscape=[[440,606,489,627],[547,2130,586,2155],[829,480,864,500],[636,479,663,499],[488,435,508,467],[1027,439,1068,454],[820,2657,829,2671],[1123.8,899.5,1127.7,903.1],[851.5,484.9,860.4,495.8],[1586,1541,1599,1551],[535,1124,590,1184],[771,1259,901,1311],[814,1183,867,1211],[1285,866,1365,910],[1440,1236,1567,1289],[1376,1793,1440,1829],[1165,1722,1202,1758],[1145,1558,1184,1588],[1282,952,1325,999],
  // The low planted trees belong to Laboratory 2. Keep tall procedural trees out of its roof and passages.
  [701,1469,785,1477],[771,1436.4,892,1509.4]]
 for(let i=trees.length-1;i>=0;i--){const {x,z,h}=trees[i];if(hardscape.some(([a,b,c,d],j)=>x>a&&z>b&&x<c&&z<d&&(j<=11||h>9.5)))trees.splice(i,1)}
 // The management building photo shows short, open crowns between the
 // pool and the first storey. Preserve the two rows and their trunks.
 for (const tree of trees) {
    const {x,z,h}=tree
    if(x>428&&x<459&&z>470&&z<512&&h>10)tree.h=7.6+.77*Math.sin(z)
    if(x>369&&x<478&&z>1512&&z<1555&&h>6.5)tree.h=5.2+1.1*Math.cos(x*2.172)
    if(x>530&&x<650&&z>1941&&z<1952&&h>10)tree.h=8.6+1.2*Math.sin(x*2.134)
    if(x>1364&&x<1537&&z>1117&&z<1212&&h>7.2)
      tree.h=5.88+1.34*Math.sin(x*.219+z*.077)
 }
 // Tall crowns visible between the pylons in the frontal and oblique
 // photographs. Keep both driveways, the centre passage and security desks clear.
 for(const side of [-1,1])for(const [x,d,h] of [[1594,19,13.1],[1591.4,26,16.8],[1595.5,34.7,12.75],[1593.3,43.1,15.6],[1593,49.7,12.5],[1572,21,14.9],[1566,28.8,16.55],[1566.2,14,11.38],[1556.8,19.4,14.66],[1544,24,12.81],[1583,73.6,20.6],[1594.8,82,23.4]]){
    tree(x+.544*side,1220+side*d,h+side*Math.sin(x),0)
 }
 // Index only trunks that survive the final road, lawn and entrance masks.
 for(let i=trees.length-1;i>=0;i--){
   const {x,z,h}=trees[i],p=streetHeight(x,z)
   const eastApproach=x>1294&&x<1612&&z>1149&&z<1285
   const projectSite=z>326.4&&z<521.6&&x>681.4+(z-327)*27/194&&x<765.1+(z-327)*27/194||
      z>204.3&&z<430.7&&x>978.3+(z-205)*32/225&&x<(z<=293?1109.7+(z-205)*24/88:1133.7+(z-293)*23/137)
   if(projectSite||x>365&&x<482&&z>1511&&z<1528&&h>7||eastApproach&&roads.some(s=>(s.sourceId===6||s.sourceId===8)&&near(s,x,z,.08))||
      p>0&&p<.065||lake(x,z)||roads.some(s=>(s.w<9||s.custom)&&near(s,x,z,.68))||
      stops.some(s=>(s.x-x)**2+(s.z-z)**2<6.25)||h>4&&walls.some(w=>w.h>3&&w.lo<2&&x>w.a-.2&&x<w.b+.2&&z>w.l-.2&&z<w.r+.2)||
      x>1020&&x<1247&&z>2473&&z<2642&&x<1229-(z-2557)*.55)trees.splice(i,1)
 }
 indexStreetObjects(furniture)
 siteMap(mapArt,walls,trees)
 plantTrees(scene,trees);initVerge(scene,ground,trees);atmosphere();finishCampus(scene);bindWindowLight(scene)
 if(window.__DESKTOP__)refreshVisibility=prepareVisibility(scene,first)
}
export function updateWorld(p,cam,t){
 updateStreetLife(p,t);refreshHardware(cam.position)
 updateSky(cam,t,daylight);updateTrees(p,solar[daylight],cam);updateBorders(cam.position,t,cam);updateJoinery(cam);updateVerge(p,cam,t,daylight)
 const dir=cam.getWorldDirection(new T.Vector3()),dist=cam.position.distanceTo(p)
 const R=cam.userData.wide?Math.min(585,Math.max(167,cam.position.y*2.94)):Math.min(402,113+Math.max(p.y,dist))
 const x=Math.round(p.x+R*.59*dir.x),z=Math.round(p.z+R*.59*dir.z)
 const h=14+Math.max(0,p.y-180)
 const c=sun.shadow.camera
 if(c.right!==R){Object.assign(c,{left:-R,right:R,top:R,bottom:-R});c.updateProjectionMatrix()}
 sun.target.position.set(x,h,z);sun.position.set(x,h,z).addScaledVector(solar[daylight],805)
 for(let o of signs)o.visible=o.position.distanceToSquared(cam.position)<34000
}
