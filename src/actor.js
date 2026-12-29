import * as T from 'three'
import {modelScale,soleOffset} from './avatar-size.js'
import {scene,canvas,pi,tau,rand,clamp} from './world.js'
import {stops,water} from './plan.js'
const sphere=new T.SphereGeometry(1,26,17),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,22)
const mats=new Map()
export function group(root,x=0,y=0,z=0){
 const g=new T.Group();root.add(g);g.position.set(x,y,z);return g
}
function mat(c){if(typeof c!=='string')return c
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.55}))
 return mats.get(c)}
function mesh(g,geo,c,x,y,z,w,h,d){
 let m=new T.Mesh(geo,mat(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;return m
}
const oval=(g,c,x,y,z,w,h=w,d=h)=>mesh(g,sphere,c,x,y,z,w,h,d)
const box=(g,c,...p)=>mesh(g,cube,c,...p)
const ring=(g,c,x,y,z,r,d)=>mesh(g,new T.TorusGeometry(r,d,10,36),c,x,y,z,1,1,1)
const cyl=(g,c,x,y,z,w,h,d=w)=>mesh(g,tube,c,x,y,z,w,h,d)
const white='#fff9e4',navy='#142449',metal='#465573',cyan='#24c6e8',blue='#2074d1',red='#ff452b',gold='#ffb21a',black='#231d32'
import {makeTang,animateTang} from './tang.js'
import {batchTang} from './actor-lod.js'
export const tang=makeTang(),model=tang.model
if(globalThis.__DESKTOP__)batchTang(tang)
model.scale.setScalar(modelScale)
scene.add(model)
const dances=[]
export function setSkin(k){tang.trim.color.set(['#294789','#1a94b0','#dc3067','#ea832c'][k])}
const shadeCanvas=canvas(128,128),a=shadeCanvas.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,63)
g.addColorStop(0,'#1b264b9c');g.addColorStop(.48,'#28314872');g.addColorStop(1,'#31237300');a.fillStyle=g;a.fillRect(0,0,128,128)
const shadow=mesh(scene,new T.PlaneGeometry(),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shadeCanvas),depthWrite:false}),0,.07,0,3.41*modelScale,2.12*modelScale,1)
shadow.rotation.x=-pi*.5;shadow.castShadow=false
for(let i=0;i<11;i++){
 const o=group(scene)
 const m=new T.MeshBasicMaterial({color:pickColor(i)})
 oval(o,m,0,0,0,.169,.12,.129)
 box(o,m,.13,.185,0,.063,.364,.06)
 box(o,m,.211,.372,0,.221,.077,.082)
 dances.push(o)
}
function pickColor(i){return ['#ff4b52','#ffc122','#52dbe8','#ae72ff'][i%4]}
export function pose(p,t,speed,fly,dance,facing,hit,swim){
 model.position.set(p.x,p.y+soleOffset-(swim?.86*modelScale:0),p.z);model.rotation.y=facing+(dance?Math.sin(t*10)*.869:0)
 animateTang(tang,t,speed,fly,dance,p.y>hit+.32)
 shadow.visible=!swim;shadow.position.set(p.x,hit+.046,p.z);shadow.material.opacity=clamp(1-(p.y-hit)*.058,.025,1)
 dances.forEach((d,i)=>{d.visible=dance;if(!dance)return
 let angle=t*3+i*tau/11
 d.position.set(p.x+Math.cos(angle)*1.52,p.y+(.63+(t*2+i*.71)%4.2)*modelScale,p.z+Math.sin(angle)*1.52);d.rotation.set(.2,t*1.3,.4*Math.cos(angle))})
}
// Bronze medal with a swept-wing emblem, only visible at walking distance.
export const items=[]
const seal=new T.MeshStandardMaterial({color:'#c4a36a',roughness:.37,metalness:.35})
function fruit(x,z,y=1.45){
 if(x>1090&&x<1235&&z>1171&&z<1299)y+=.087+1.415*Math.sin(Math.PI*(z-1170)/134)**.845
 const o=group(scene,x,y,z)
 cyl(o,seal,0,0,0,.58,.115).rotation.x=pi/2
 for(let s of [-1,1]){
 ring(o,'#fff1c1',0,0,.06*s,.49,.019)
 for(let j of [-1,1])box(o,'#edcf86',.146*j,-.003,.067*s,.082,.637,.025).rotation.z=j*.435
 }
 items.push({x,z,y,o})
}
// Keep legacy save indices stable. New stops follow the original 72 medals.
 stops.slice(1,58).forEach(({x,z})=>fruit(x,z))
;[[1581,1220],[1480,1216],[1425,1216],[1342,1216],[1191,1943],[652,1975],[400,1412],[540,165],[931,1555],[891,665],[1144,695],[1222,2556],[663,1919],[975,2649],[722,835]].forEach(p=>fruit(...p))
 stops.slice(58).forEach(({x,z})=>fruit(x,z))
const ducks=[]
function duck(x,z,i){
 let g=group(scene,x,.14,z);g.scale.setScalar(.67)
 oval(g,white,0,.5,0,.78,.579,1.226);oval(g,white,0,1.2,.728,.553,.566,.56)
 oval(g,'#ff922d',0,1.05,1.3,.35,.145,.38)
 for(let s of [-1,1]){oval(g,navy,s*.326,1.342,1.138,.067);oval(g,'#f5dfc0',s*.635,.636,-.094,.33,.326,.908)}
 ring(g,new T.MeshBasicMaterial({color:0x99ac9e,transparent:true,opacity:.7}),0,.012,0,1.62,.041).rotation.x=-pi/2
 ducks.push({x,z,g,i})
}
;[[1261,1159],[1268,1168],[1169,1334],[879,2145],[883,2152],[957,2236],[1249,1261],[1146,1027],[870,2066]].forEach(([x,z],i)=>duck(x,z,i))
export function ambient(p,t,dt,taken){
 for(let [i,{x,z,y,o}] of items.entries()){
 o.visible=!taken.has(i)&&(x-p.x)**2+(z-p.z)**2<45**2
 if(o.visible){o.position.y=y+.264*Math.sin(t*3.5+i);o.rotation.y=t*.82+i}
 }
 for(let {g,x,z,i} of ducks){
 g.visible=(x-p.x)**2+(z-p.z)**2<138**2
 if(g.visible){let a=i+t*.36;g.position.set(x+Math.sin(a)*3.7,.1+.079*Math.sin(6*t+i),z+Math.cos(a)*3.7);g.rotation.y=a+pi*.5}
 }
}
