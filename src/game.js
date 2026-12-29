import {localResidence} from './residences.js'
import {headroom,bodyRadius,cameraEye,aimHeight,followDistance,entryDistance} from './avatar-size.js'
import {desktop,performanceMode,sendHost} from './desktop.js'
import {streetHeight} from './roads.js'
import {lens} from './camera.js'
import {views} from './views.js'
import {ready} from './surfaces.js'
import {initPeople,updatePeople} from './campuslife.js'
import {initLakes,updateLakes} from './lakes.js'
import * as T from 'three'
import {scene,clamp,pi,tau,initWorld,updateWorld,updateVisibility,daylight,setDay,mapArt,inside,lake,walls,streetClear} from './world.js'
import {stops,zones,water} from './plan.js'
import {model,tang,pose,ambient,items,setSkin} from './actor.js'
const $=s=>document.getElementById(s),on=(id,fn)=>$(id).onclick=fn
const gl=$('game'),cam=new T.PerspectiveCamera(54,1,.08,3100)
const renderer=new T.WebGLRenderer({canvas:gl,antialias:!desktop,powerPreference:'high-performance',preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const expose=lens(renderer,scene,cam)
const client=performanceMode(renderer,scene,cam)
const key='txt.game.4'
let state={}
try{state=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
const seen=new Set(state.seen||[0]),taken=new Set(state.taken||[]),moves=new Set(state.moves||[])
let sound=state.sound??true,quality=state.quality??(client?.software?0:1),skin=state.skin||0
let races=state.races||{},hat=!!state.hat
function save(){
 try{localStorage.setItem(key,JSON.stringify({seen:[...seen],taken:[...taken],moves:[...moves],races,sound,quality,skin,hat}))}catch{}
}
let ctx
function fx(name){
 if(!sound)return
 try{
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 function tone(f,g,l,v,k='sine',t=0){
 const osc=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+t
 osc.type=k;osc.frequency.setValueAtTime(f,start);osc.frequency.exponentialRampToValueAtTime(g,start+l)
 gain.gain.setValueAtTime(.00001,start);gain.gain.linearRampToValueAtTime(v,start+.01);gain.gain.exponentialRampToValueAtTime(.00001,start+l)
 osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+l+.01)
 }
 if(name==='jump')tone(220,790,.28,.114)
 if(name==='pick'){tone(680,1450,.14,.115);tone(1250,2280,.19,.084,'sine',.076)}
 if(name==='jet'){tone(78,510,.55,.081,'triangle');tone(115,1100,.81,.073)}
 if(name==='yes'){tone(400,810,.21,.145);tone(993,1280,.33,.09,'sine',.12)}
 if(name==='dance')for(let i=0;i<5;i++)tone(i%2?385:660,127,.104,.119,'triangle',i*.092)
 if(name==='tap')tone(363,548,.11,.11)
 }catch{}
}
function resize(){
 const w=innerWidth,h=innerHeight
 if(client)client.configure(quality,touring||isPhoto)
 else renderer.setPixelRatio(Math.min(devicePixelRatio,quality?[1,1.46,2][quality]:.85))
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=cam.aspect<1?69:54;cam.updateProjectionMatrix()
 renderer.shadowMap.enabled=quality!==0
 if(panel==='map')drawMap();if(touring)viewMode(viewIndex)
}
let p=new T.Vector3(1639,.082,1220),v=new T.Vector3(),timer=0,yaw=-pi/2,pitch=.242,dist=followDistance,fly=false,dance=false,autoRise=0,face=pi*.5+.129,speed=0,selected=stops[0],waypoint=null,panel='',isPhoto=false,closest=stops[0],groundY=0,freeSince=0,walkDist=0
let touring=false,viewIndex=0,firstPerson=false,cameraLift=0,miniTime=0,noticeTime=0,race=null,lastMove=0,lastDance=0,fast=false
const keys=new Set(),stick={x:0,y:0}
const flat=(s,b=p)=>Math.hypot(s.x-b.x,s.z-b.z)
const meters=s=>Math.round(flat(s)*.68)+' m'
function pop(t,sec=2.3){$('pop').textContent=t;noticeTime=timer+sec}
function counter(){
 $('count').textContent=taken.size;$('total').textContent='/ '+items.length
 $('audio').innerHTML='<svg><use href="#'+(sound?'sound':'mute')+'"/></svg>'
 $('goalname').textContent=race?race.n:waypoint?'导航中':'长安足迹'
 $('progress').textContent=race?(race.idx+' / '+race.route.length+' 环   ·   '+(timer-race.start).toFixed(1)+' 秒'):waypoint?waypoint.n+'  ·  '+meters(waypoint):'已探索 '+seen.size+' / '+stops.length+' 个地标'
 $('groove').classList.toggle('active',dance);$('jet').classList.toggle('active',fly)
 $('hop').innerHTML='<kbd>空格</kbd> '+(fly?'上升':'跳跃')
 $('downHint').style.display=fly?'flex':'none'
 $('jump').textContent=fly?'升':'跳跃';$('descend').style.display=fly?'block':'none'
 $('flying').textContent=fly?'降落':'起飞'
}
function setFly(enable){
 fly=enable;autoRise=fly?Math.min(245,p.y+13):0;v.y=0
 if(enable){dance=false;fx('jet');pop('喷气背包启动  ·  '+(touch?'按升降按钮调整高度':'空格上升，C 下降'),2.25)}
 counter()
}
const touch=matchMedia('(pointer:coarse)').matches||innerWidth<=650
function jump(){if(!fly&&p.y-groundY<.18){dance=false;v.y=19;fx('jump');counter()}}
function groove(){
 if(firstPerson){firstPerson=false;pitch=.24}
 if(fly){pop('先降落，再来一段鬼畜舞');return}
 dance=!dance;counter()
 if(dance){fx('dance');lastDance=timer;let tag=closest.id
 const jokes=['早八可以迟到，起飞必须准点！','瓜大瓜大，重力放假！','我的绩点正在垂直起飞！','再来一遍，再来一遍！','这段舞也算体育打卡吗？']
 if(flat(closest)<29&&!moves.has(tag)){moves.add(tag);save();pop(closest.n+'  ·  鬼畜打卡成功！')}
 else pop(jokes[Math.floor(Math.random()*jokes.length)])
 }}
const routes=[
 {n:'飞越启真湖',info:'从何尊广场起飞，依次穿过金环，绕湖飞向图书馆。',fly:true,route:[[1472,16,1217],[1398,19,1217],[1310,23,1210],[1251,28,1152],[1207,39,1082],[1110,41,1033],[1040,37,1090],[982,32,1170],[999,30,1285],[1110,25,1357],[1196,13,1319],[1200,10,1218]]},
 {n:'星天苑冲刺',info:'沿田径场逆时针跑一圈。按住加速挑战最快用时。',fly:false,route:[[525,2,996],[539,2,1043],[577,2,1065],[619,2,1044],[635,2,1005],[636,2,930],[627,2,878],[582,2,847],[538,2,872],[526,2,927]]},
 {n:'长安南北穿越',info:'从北门高空出发，飞过教学区、启翔湖，抵达南门。',fly:true,route:[[976,48,268],[999,49,456],[1031,51,641],[1092,44,816],[1131,62,994],[1179,86,1154],[1260,58,1318],[1187,53,1490],[1202,51,1700],[1193,49,1911],[1036,48,2057],[942,39,2136],[946,30,2312],[1060,42,2426],[1244,40,2555]]}]
const hoops=Array.from({length:3},(_,i)=>{
 const r=new T.Mesh(new T.TorusGeometry(1,.055,9,56),new T.MeshBasicMaterial({color:i?'#fff3ac':'#ffb918',transparent:true,opacity:i?.5:1}));r.visible=false;scene.add(r);return r})
function startRace(idx){
 const a=routes[idx],[x,y,z]=a.route[0],dx=a.route[1][0]-x,dz=a.route[1][2]-z,L=Math.hypot(dx,dz)
 warp({x:x-18*dx/L,z:z-18*dz/L,yaw:Math.atan2(dx,-dz),n:a.n},false)
 fly=a.fly;p.y=a.fly?y:0;pitch=a.fly?.178:.23;face=pi-yaw;race={...a,id:idx,start:timer,idx:0};waypoint=null
 counter();pop('出发！顺次穿过所有光环',1.4)
}
function raceStep(){
 if(race){
 let [x,y,z]=race.route[race.idx]
 if(Math.hypot(p.x-x,p.y+aimHeight-y,p.z-z)<(race.fly?12:7)){
 race.idx++;fx('yes')
 if(race.idx===race.route.length){
 let n=timer-race.start
 races[race.id]=Math.min(races[race.id]||1e5,n);save();pop('挑战完成！  '+n.toFixed(1)+' 秒  ·  最佳 '+races[race.id].toFixed(1)+' 秒',4);race=null;counter()
 }
 }}
 hoops.forEach((o,i)=>{
 if(!race||race.idx+i>=race.route.length){o.visible=false;return}
 const j=race.idx+i,a=race.route[j],b=race.route[j+1]||race.route[j-1]
 o.visible=true;o.position.set(...a);o.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2]);o.scale.setScalar(race.fly?10.5:5.48)
 })
}
// Third-person camera collision used to scan the entire map for each step of a ray.
const nearbyWalls=new Map()
function indexWalls(){
 for(const w of walls){
   for(let i=Math.floor((w.a-.6)/32);i<=Math.floor((w.b+.6)/32);i++)
   for(let j=Math.floor((w.l-.6)/32);j<=Math.floor((w.r+.6)/32);j++){
     const k=i+j*2048
     if(!nearbyWalls.has(k))nearbyWalls.set(k,[])
     nearbyWalls.get(k).push(w)
   }
 }
}
const empty=[]
function localWalls(x,z){
 return nearbyWalls.size?(nearbyWalls.get(Math.floor(x/32)+Math.floor(z/32)*2048)||empty):walls
}
function supportY(w,x,z){
 if(!w.slope)return w.h
 const [a,b,lo,hi,cz,half,bank]=w.slope
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return lo+(hi-lo)*t*t*(3-2*t)*Math.max(0,Math.min(1,1-(Math.abs(z-cz)-half)/bank))
}
function height(x,z,limit=255){
 let h=streetHeight(x,z)
 for(let w of localWalls(x,z))if(x>w.a-bodyRadius&&x<w.b+bodyRadius&&z>w.l-bodyRadius&&z<w.r+bodyRadius&&limit>w.lo)h=Math.max(h,supportY(w,x,z))
 return h
}
const rooms=views.map(([name],i)=>name.endsWith('D100 · 礼堂舞台')?{i,x:1002,z:984,code:'西教 D100'}:name.endsWith('D102 · 阶梯教室讲台')?{i,x:1335,z:876,code:'东教 D102'}:null).filter(Boolean)
const indoor=i=>rooms.find(r=>r.i===i)
let hallEntry=null,returnPoint=null
function hallVisit(){
 if(!hallEntry||isPhoto||touring||panel)return
 returnPoint={i:hallEntry.i,n:hallEntry.code+' · 楼外',x:p.x,z:p.z,yaw}
 viewMode(hallEntry.i)
}
function isOutdoorPool(x,z){return x>=536.4&&x<=560.4&&z>=1132&&z<=1182}
function move(dt){
 yaw+=((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*dt*2.27
 let fw=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))-stick.y,rt=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+stick.x
 let len=Math.max(1,Math.hypot(fw,rt)),accel=keys.has('ShiftLeft')||keys.has('ShiftRight')||fast
 let swimming=!fly&&p.y<.7&&(lake(p.x,p.z)||isOutdoorPool(p.x,p.z))
 let maxV=(fly?(accel?87:43):swimming?9:(accel?28:14))
 const dx=(Math.sin(yaw)*fw+Math.cos(yaw)*rt)/len,dz=(-Math.cos(yaw)*fw+Math.sin(yaw)*rt)/len
 let smooth=1-Math.exp(-dt*(fly?7:14))
 v.x+=(dx*maxV-v.x)*smooth;v.z+=(dz*maxV-v.z)*smooth
 speed=clamp(Math.hypot(v.x,v.z)/(fly?52:25),0,1)
 if(Math.hypot(fw,rt)>.06){
 if(dance){dance=false;counter()}
 let a=Math.atan2(dx,dz)-face;face+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*17));lastMove=timer
 }else if(dance){let a=-yaw-face;face+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*16))}
 if(fly){
 let vertical=Number(keys.has('Space'))-Number(keys.has('KeyC')||keys.has('ControlLeft'))
 if(vertical)autoRise=0
 v.y+=((vertical?(accel?44:25)*vertical:clamp((autoRise-p.y)*4,0,18))-v.y)*(1-Math.exp(-9*dt))
 if(p.y>=autoRise-.28)autoRise=0
 }else v.y=Math.max(v.y-dt*44,-51)
 const steps=Math.ceil(Math.max(.001,dt*Math.max(Math.abs(v.x),Math.abs(v.z),Math.abs(v.y)))/(fly||p.y>groundY+.34?.8:.279))
 for(let i=0;i<steps;i++){
 let nx=p.x+v.x*dt/steps,nz=p.z+v.z*dt/steps
 if(inside(nx,p.z)&&streetClear(nx,p.z,p.y,p)&&height(nx,p.z,p.y+headroom)<p.y+.25)p.x=nx
 if(inside(p.x,nz)&&streetClear(p.x,nz,p.y,p)&&height(p.x,nz,p.y+headroom)<p.y+.25)p.z=nz
 groundY=height(p.x,p.z,p.y+headroom)
 let y=p.y+v.y*dt/steps
 if(y>p.y)for(let w of localWalls(p.x,p.z)){
 if(!w.lo||p.x<w.a-bodyRadius||p.x>w.b+bodyRadius||p.z<w.l-bodyRadius||p.z>w.r+bodyRadius)continue
 if(p.y+headroom<=w.lo+.0001&&y+headroom>w.lo){y=w.lo-headroom-.005;v.y=0;autoRise=0}
 }
 if(y<=groundY){y=groundY;v.y=0}
 p.y=Math.min(245,y)
 }
 if(!fly&&p.x>1607&&p.x<1622&&Math.abs(p.z-1220)<15&&timer>noticeTime&&fw>0)pop('空格跳过石墙，或按 F 起飞',2.65)
 if(dance&&timer-lastDance>1.7){fx('dance');lastDance=timer}
 raceStep()
 let nearby=stops[0],best=Infinity
 stops.forEach(s=>{let d=(s.x-p.x)**2+(s.z-p.z)**2
 if(d<best){best=d;nearby=s}
 if(d<26**2&&p.y<55&&!seen.has(s.id)){
 seen.add(s.id);save();counter();pop(seen.size===stops.length?'已走遍长安校区！':'新地标  ·  '+s.n);fx('yes')
 }})
 closest=nearby
 for(let i=0;i<items.length;i++){
 let item=items[i]
 if(taken.has(i))continue
 if(Math.abs(p.y+aimHeight-item.y)<4.22&&flat(item)<4.09){
 taken.add(i);save();counter();fx('pick')
 if(taken.size===items.length)pop('三航收藏家！纪念章已集齐')
 else if(taken.size===1||taken.size%10===0)pop('三航纪念章 +1   ·   '+taken.size+' / '+items.length)
 }}
 if(waypoint&&flat(waypoint)<14){pop('已到达  ·  '+waypoint.n);waypoint=null;counter();fx('yes')}
 const nextRoom=!fly&&!race&&p.y<1?rooms.find(o=>Math.hypot(p.x-o.x,p.z-o.z)<21):null
 if(nextRoom!==hallEntry){
   hallEntry=nextRoom
   $('visitRoom').hidden=!hallEntry
   if(hallEntry)$('visitRoom').textContent='参观 '+hallEntry.code+'  ·  R'
 }
 const currentPlace=localResidence(p.x,p.z)||(isOutdoorPool(p.x,p.z)?'室外游泳池':best<127**2?closest.n:lake(p.x,p.z)?(p.z<1800?'启真湖':'启翔湖'):p.z<660?'北区':p.z<1460?'教学区':p.z<1940?'海天苑':'南区')
 if($('where').textContent!==currentPlace)$('where').textContent=currentPlace
 pose(p,timer,speed,fly,dance,face,groundY,swimming);ambient(p,timer,dt,taken)
}
const target3=new T.Vector3(),ray=new T.Vector3()
function camera(dt){
 if(firstPerson){model.visible=false;cam.position.set(p.x,p.y+cameraEye+.028*speed*Math.sin(timer*13.4),p.z);cam.rotation.set(-pitch,-yaw,0,'YXZ');cam.updateMatrixWorld();return}
 cameraLift+=(Number(fly)-cameraLift)*(1-Math.exp(-dt*5))
 let e=clamp(pitch+cameraLift*.28,-.16,1.54),d=dist*(1+.46*cameraLift)
 if(cam.aspect<1)d*=1.05
 let cx=-Math.sin(yaw)*Math.cos(e),cz=Math.cos(yaw)*Math.cos(e),cy=Math.sin(e)
 const center=p.y+aimHeight
 for(let i=.43;i<d;i+=.37){
 let y=center+i*cy
 if(y<.46||height(p.x+cx*i,p.z+cz*i,y)>y){d=Math.max(.46,i-.4);break}
 }
 model.visible=d>.97
 cam.position.set(p.x+cx*d,center+cy*d,p.z+cz*d)
 cam.rotation.order='YXZ';cam.rotation.set(-e+(isPhoto?.046:.157)*clamp(d/8,0,1),-yaw,0,'YXZ')
 cam.updateMatrixWorld()
}
function guide(){
 let dest=waypoint
 if(race){let [x,y,z]=race.route[race.idx];dest={x,y,z,n:'下一环'}}
 if(!dest){if($('navigate').textContent)$('navigate').textContent='';return}
 let a=Math.atan2(dest.x-p.x,p.z-dest.z)-yaw;a=Math.atan2(Math.sin(a),Math.cos(a))
 let h=Math.abs(a)>2.6?'↶':a<-.36?'◀':a>.36?'▶':'◆'
 let dif=dest.y-(p.y+2)
 $('navigate').textContent=h+'  '+dest.n+'   '+meters(dest)+(dif>8?'  ↑':dif<-8?'  ↓':'')
}
function warp(s,notify=true){
 noticeTime=0;$('pop').textContent=''
 race=null;waypoint=null;fly=false;dance=false;v.set(0,0,0);autoRise=0
 p.set(s.x,height(s.x,s.z,headroom),s.z);groundY=p.y
 yaw=s.yaw??-pi/2;pitch=firstPerson?([1,3,15,20,25,52,58].includes(s.id)?-.212:-.046):s.id===58?.146:[1,3,15,52].includes(s.id)?.108:.242;dist=followDistance;face=-yaw+.122;cameraLift=0;close();counter()
 if(notify){fx('jet');pop('已抵达  ·  '+s.n)}
}
function pointer(a,x,z,rot,r,c='#168aff'){
 a.save();a.translate(x,z);a.rotate(rot)
 a.fillStyle=c;a.lineWidth=r*.185;a.strokeStyle='#fff';a.lineJoin='round'
 a.beginPath();a.moveTo(0,-r);a.lineTo(r*.66,r*.8);a.lineTo(0,r*.52);a.lineTo(-r*.66,r*.8);a.closePath();a.fill();a.stroke();a.restore()
}
function dot(a,x,y,r,c){
 a.fillStyle=c;a.strokeStyle='white';a.lineWidth=r*.33;a.beginPath();a.arc(x,y,r,0,tau);a.fill();a.stroke()
}
function mini(){
 const a=$('mini').getContext('2d'),k=fly?.587:1.08
 a.fillStyle='#94bd9e';a.fillRect(0,0,360,360);a.save();a.translate(180,180);a.rotate(-yaw);a.scale(k,k)
 a.drawImage(mapArt,240-p.x,-p.z)
 for(let s of stops)if(flat(s)<178/k)dot(a,s.x-p.x,s.z-p.z,8/k,seen.has(s.id)?'#29a47d':'#ed8831')
 for(let i=0;i<items.length;i++)if(!taken.has(i)&&flat(items[i])<159/k){
 let s=items[i];dot(a,s.x-p.x,s.z-p.z,5.1/k,'#fc5354')
 }
 if(waypoint){let d=clamp(149/(flat(waypoint)*k),0,1);dot(a,(waypoint.x-p.x)*d,(waypoint.z-p.z)*d,11/k,'#5c53f5')}
 a.restore()
 a.save();a.translate(180,180)
 let g=a.createRadialGradient(0,0,0,0,0,135);g.addColorStop(0,'#1876ff8a');g.addColorStop(1,'#0094ff00');a.fillStyle=g
 a.beginPath();a.moveTo(0,0);a.arc(0,0,135,-2.28,-.86);a.fill();a.restore()
 pointer(a,180,180,0,25)
 let x=180-Math.sin(yaw)*148,y=180-Math.cos(yaw)*148
 dot(a,x,y,21,'#273c5c');a.fillStyle='white';a.font='900 27px Arial';a.textAlign='center';a.fillText('N',x,y+10)
}
let mm
function drawMap(){
 const b=$('big'),a=b.getContext('2d'),W=b.clientWidth,H=b.clientHeight
 if(!W||!H)return
 b.width=W*2;b.height=H*2;a.scale(2,2)
 let k=Math.min((W-20)/1536,(H-32)/2990),ox=W/2-1008*k,oy=H/2-1600*k-11
 mm={ox,oy,k}
 a.drawImage(mapArt,ox+240*k,oy,1536*k,3072*k)
 for(let s of stops)dot(a,ox+s.x*k,oy+s.z*k,3.8,seen.has(s.id)?'#0ba887':'#f48228')
 a.font='bold 12px Microsoft YaHei';a.textBaseline='middle'
 if(W>260&&H>420)for(let i of [0,3,8,9,10,16,20,25,37,41,46,49,53,55]){
 let s=stops[i],x=ox+k*s.x,z=oy+k*s.z,d=x<W/2?1:-1
 a.textAlign=d===1?'left':'right';a.strokeStyle='white';a.lineWidth=3;a.strokeText(s.n,x+7*d,z);a.fillStyle='#2f5273';a.fillText(s.n,x+7*d,z)
 }
 if(selected)dot(a,ox+k*selected.x,oy+k*selected.z,8.1,'#6b4ced')
 pointer(a,ox+k*p.x,oy+k*p.z,yaw,12)
 a.fillStyle='#235272';a.textAlign='center';a.fillText('北',W-20,17);pointer(a,W-20,40,0,10,'#294e77')
}
function mapList(){
 let term=$('find').value.trim().toLowerCase()
 $('list').innerHTML=zones.map((z,i)=>{
 let group=stops.filter(s=>s.zone===i&&(s.n+z+(s.id===58?'运20胖妞y20y-20':'' )).toLowerCase().includes(term))
 return group.length?'<p>'+z+'</p>'+group.map(s=>'<button data-i="'+s.id+'" class="'+(selected===s?'sel':'')+'">'+(seen.has(s.id)?'✓ ':'')+s.n+'<small>'+meters(s)+'</small></button>').join(''):''
 }).join('')||'<p>没有匹配的地点</p>'
 $('selected').textContent=selected.n+' · '+meters(selected);drawMap()
}
function spot(e){
 const b=$('big').getBoundingClientRect(),{ox,oy,k}=mm
 let x=(e.clientX-b.left-ox)/k,z=(e.clientY-b.top-oy)/k
 let obj={x,z},s=stops.slice().sort((a,b)=>flat(a,obj)-flat(b,obj))[0]
 return flat(s,obj)*k<11?s:inside(x,z)?{x,z,n:'自选位置'}:null
}
$('big').onclick=e=>{let s=spot(e);if(s){selected=s;mapList();$('list').querySelector('.sel')?.scrollIntoView({block:'nearest'})}}
$('big').ondblclick=e=>{let s=spot(e);if(s)warp(s)}
$('list').onclick=e=>{let b=e.target.closest('button');if(b){selected=stops[Number(b.dataset.i)];mapList()}}
$('find').oninput=mapList
on('target',()=>{waypoint=selected;race=null;close();counter()})
on('warp',()=>warp(selected))

function clearKeys(){keys.clear();stick.x=stick.y=0;$('stick').firstChild.style.transform=''}
function close(){panel='';$('screen').hidden=true;clearKeys();gl.focus()}
function menu(id){
 if(isPhoto){photo();return}
 if(panel===id){close();return}
 panel=id;clearKeys();$('screen').hidden=false;$('dialog').className=id==='map'?'map':''
 $('caption').textContent={map:'长安校区地图',journal:'唐小天的探索手册',config:'漫游设置'}[id]
 if(id==='map'){selected=waypoint||closest;$('find').value='';mapList();$('list').querySelector('.sel')?.scrollIntoView({block:'center'});return}
 showPanel()
}
function showPanel(){
 const row=(name,options,k)=>'<div class="row">'+options.map((n,i)=>'<button class="chip '+(i===k?'on':'')+'" data-action="'+name+'" data-value="'+i+'">'+n+'</button>').join('')+'</div>'
 $('content').innerHTML=panel==='journal'?
 `<div class="row"><button class="light" data-action="tour">校园取景</button><button class="primary" data-action="map">打开全校地图</button>${race||waypoint?'<button class="light" data-action="cancel">结束导航或挑战</button>':''}</div>
 <div class="entry"><b>长安足迹 <em>${seen.size} / ${stops.length}</em></b><p>走近校门、学院和校园地标就能盖章，绿点代表已到访。</p>
 <b>三航收藏家 <em>${taken.size} / ${items.length}</em></b><p>在地标和路口收集三航纪念章。小地图上的红点就是纪念章。</p>
 <b>鬼畜巡演 <em>${moves.size} / ${stops.length}</em></b><p>在不同地标前按 E 尬舞。再按一次或移动就能结束。</p></div>
 <h3>计时挑战</h3><p>点击出发会传送到起点，随时可从这里退出。</p>`+routes.map((r,i)=>`<div class="entry"><b>${r.n}<em>${races[i]?'最佳 '+races[i].toFixed(1)+' 秒':'未完成'}</em></b><p>${r.info}</p><button data-action="race" data-value="${i}" class="light">出发</button></div>`).join(''):
 `<h3>光照</h3>${row('day',['晴天','黄昏','夜晚'],daylight)}<h3>画质</h3>${row('quality',['流畅',desktop?'均衡':'标准','高清'],quality)}
 ${client?'<p>F3 显示帧率与渲染分辨率，F11 切换全屏。流畅和均衡档会根据帧率调整分辨率，取景时恢复细节。</p><p id="adapter"></p>':''}
 <h3>唐小天的装扮</h3>${row('skin',['经典蓝','湖水青','樱花粉','日落橙'],skin)}${row('hat',['原版发型','圣诞帽'],Number(hat))}
 <h3>操作指南</h3>
 <p>WASD 移动，按住 Shift 加速，空格跳跃。V 切换第一人称，拖动鼠标或按左右方向键转向，滚轮调远近。</p>
 <p>F 起飞或降落，空格上升，C 下降。E 跳鬼畜舞，M 地图，J 手册，G 校园取景，P 拍照。触屏可用摇杆和右侧按钮。</p>
 <p>本机自动保存探索记录和装扮。地图为游戏化校园模型，大部分楼宇只开放外部。</p>
 <p>地图数据 © OpenStreetMap contributors · ODbL 1.0<br>openstreetmap.org/copyright<br>远景含经处理的 2025 年 Copernicus Sentinel 数据及 USGS 高程数据。</p>
 <div class="row"><button class="primary" data-action="view">切换视角</button><button class="light" data-action="home">回东大门</button><button class="light" data-action="full">切换全屏</button></div>
 ${saveControls()}`
 if(client&&$('adapter'))$('adapter').textContent=client.software?'当前使用软件渲染。建议检查显卡驱动。':client.short
}
$('content').onclick=e=>{
 let b=e.target.closest('button');if(!b)return
 let name=b.dataset.action,k=Number(b.dataset.value)
 if(name==='map')return menu('map')
 if(name==='race')return startRace(k)
 if(name==='cancel'){race=null;waypoint=null;counter();close();return}
 if(name==='tour'){close();return viewMode(0)}
 if(name==='view')return toggleView()
 if(name==='home')return warp(stops[0])
 if(name==='exportSave')return exportSave()
 if(name==='importSave')return importSave()
 if(name==='full'){if(client)return sendHost('fullscreen');if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});return}
 if(name==='day')setDay(k)
 if(name==='skin'){skin=k;setSkin(k)}
 if(name==='hat')tang.hat.visible=hat=!!k
 if(name==='quality'){quality=k;resize()}
 save();showPanel()
}
function saveControls(){
 return '<div class="row"><button class="light" data-action="exportSave">导出存档</button><button class="light" data-action="importSave">合并存档</button></div><p id="saveNote">可将网页版存档合并到 Windows 版。保留双方探索成果和最佳成绩。</p>'
}
function exportSave(){
 save()
 const a=document.createElement('a')
 const data={format:'NPU.Tang.1',seen:[...seen],taken:[...taken],moves:[...moves],races,skin,hat}
 if(desktop&&window.chrome?.webview)return sendHost('save:'+JSON.stringify(data))
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 a.download='唐小天漫游西工大-存档.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function importSave(){
 const input=document.createElement('input');input.type='file';input.accept='.json'
 input.onchange=async()=>{
   const f=input.files[0];if(!f)return
   try{
     if(f.size>65536)throw Error()
     const d=JSON.parse(await f.text())
     const lists=[[d.seen,seen,stops.length],[d.taken,taken,items.length],[d.moves,moves,stops.length]]
     if(d.format!=='NPU.Tang.1'||lists.some(([src,,n])=>!Array.isArray(src)||src.some(x=>!Number.isInteger(x)||x<0||x>=n)))throw Error()
     for(const [src,set] of lists)for(const x of src)set.add(x)
     routes.forEach((r,i)=>{const t=d.races?.[i];if(Number.isFinite(t)&&t>0)races[i]=Math.min(races[i]??Infinity,t)})
     if(Number.isInteger(d.skin)&&d.skin>=0&&d.skin<4){skin=d.skin;setSkin(skin)}
     if(typeof d.hat==='boolean')tang.hat.visible=hat=d.hat
     counter();save();if(panel==='config')showPanel()
     if($('saveNote'))$('saveNote').textContent='合并成功，已探索 '+seen.size+' 个地标，收集 '+taken.size+' 枚纪念章。'
   }catch{if($('saveNote'))$('saveNote').textContent='无法识别此存档，请选择从本游戏导出的 JSON 文件。'}
 }
 input.click()
}
function toggleView(){firstPerson=!firstPerson;pitch=firstPerson?-.038:.242
 if(panel)close();pop(firstPerson?'第一人称视角':'第三人称视角',1.3)
}
const browse=new Set(),walkVector=new T.Vector3(),rightVector=new T.Vector3()
const travelKeys=['KeyW','KeyA','KeyS','KeyD','KeyC','Space','ShiftLeft','ShiftRight']
let cameraDirty=false,shotTime=0
const districts={0:'地标与生活区',35:'道路与校园细部',69:'启翔湖与南区',83:'北区与运动场',97:'教学与学院区',107:'海天苑与南山苑',117:'运-20 与校园新景',130:'建筑背面与内院',162:'教室与礼堂',164:'路面和材质特写',172:'北区逐栋复核',193:'教学区逐栋复核',212:'南区与启翔湖逐栋复核',226:'实景复拍与庭院'}
let district
views.forEach(([label],i)=>{
 if(districts[i]){district=document.createElement('optgroup');district.label=districts[i];$('places').append(district)}
 district.append(new Option(String(i+1).padStart(2,'0')+'　'+label,String(i)))
})
$('places').onchange=()=>{viewMode(Number($('places').value));$('places').blur()}
on('originalView',()=>viewMode(viewIndex))
function savePhoto(label){
 const url=gl.toDataURL('image/png')
 if(desktop&&window.chrome?.webview)sendHost('photo:'+label+'\n'+url.slice(url.indexOf(',')+1))
 else{
   const a=document.createElement('a');a.download=label+'.png';a.href=url;a.click()
 }
 fx('tap')
}
on('saveView',()=>savePhoto(views[viewIndex][0]))
function renderWorld(pos,t){
 cam.userData.sun=daylight
 updateWorld(pos,cam,t)
 if(client)updateVisibility(cam,quality,cam.userData.detailed)
 updatePeople(pos,t,cam)
 updateLakes(t,pos,daylight,renderer,cam,quality)
 expose(quality,daylight)
}
function freeCamera(dt){
 if(indoor(viewIndex))browse.clear()
 if(!cameraDirty&&!browse.size)return
 shotTime+=dt
 const axis=(pos,neg)=>Number(browse.has(pos))-Number(browse.has(neg))
 const speed=(browse.has('ShiftLeft')||browse.has('ShiftRight')?58:11)*dt
 cam.getWorldDirection(walkVector)
 rightVector.set(-walkVector.z,0,walkVector.x).normalize()
 cam.position.addScaledVector(walkVector,axis('KeyW','KeyS')*speed)
 cam.position.addScaledVector(rightVector,axis('KeyD','KeyA')*speed)
 cam.position.y=clamp(cam.position.y+speed*axis('Space','KeyC'),.64,352)
 cam.position.x=clamp(cam.position.x,241,1970);cam.position.z=clamp(cam.position.z,72,3050)
 cam.updateMatrixWorld()
 const tmp=cam.position.clone()
 renderWorld(tmp,timer+shotTime);cameraDirty=false
}
// Keep both ends of a lecture platform in frame on a portrait display.
// Rendering to the fitted canvas also preserves the aspect of exported stills.
function fitRoom(room){
 const ratio=innerWidth/innerHeight
 const fit=!!room&&(ratio<1.41||ratio>1.81)
 if(!fit&&!gl.classList.contains('lecture'))return
 let w=innerWidth,h=innerHeight
 if(fit){
    w=Math.min(w,Math.round(h*1.505))
    h=Math.round(w/1.505)
 }
 gl.classList.toggle('lecture',fit)
 document.body.classList.toggle('visiting',fit)
 gl.style.width=fit?w+'px':''
 gl.style.height=fit?h+'px':''
 renderer.setSize(w,h,false);cam.aspect=w/h
}
function viewMode(index){
 browse.clear();cameraDirty=false;shotTime=0;drag=null
 clearKeys();touring=index!==null
 $('hud').hidden=touring;$('tour').hidden=!touring
 cam.userData.wide=touring
 client?.configure(quality,touring||isPhoto)
 if(!touring){fitRoom(false);returnPoint=null;cam.fov=cam.aspect<1?69:54;cam.updateProjectionMatrix();model.visible=!firstPerson;move(0);return}
 viewIndex=(index+views.length)%views.length
 let [name,x,y,z,a,b,c]=views[viewIndex]
 const room=indoor(viewIndex)
 fitRoom(room)
 $('tourhelp').textContent=room?'室内定点参观　滚轮放大　回车到楼外':'拖动转向　滚轮变焦　WASD 移动　空格升高　C 降低'
 $('enterView').textContent=room?'回到楼外':streetViews.has(viewIndex)?'就地漫游':'前往探索'
 $('places').value=String(viewIndex)
 $('viewName').textContent=name;$('tourCount').textContent=String(viewIndex+1).padStart(2,'0')+' / '+views.length
 cam.fov=views[viewIndex][8]||54
 if(!room&&cam.aspect<1.31)cam.fov=2*Math.atan(Math.tan(cam.fov*pi/360)*1.31/cam.aspect)*180/pi
 cam.updateProjectionMatrix()
 cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.updateMatrixWorld()
 model.visible=false
 const tmp=new T.Vector3(x,y,z)
 pose(tmp,timer,0,false,false,0,-5,false)
 ambient(tmp,timer,0,new Set(items.keys()))
 renderWorld(tmp,timer)
}
on('previous',()=>viewMode(viewIndex-1))
on('next',()=>viewMode(viewIndex+1))
on('quitView',()=>viewMode(null))
on('tourTime',()=>{setDay((daylight+1)%3);viewMode(viewIndex)})
const streetViews=new Set([35,36,37,38,39,40,41,42,50,51,52,55,57,58,59,60,61,62,63,64,65,66,117,118,119,120,121,122,123,124,125,126,127,128,...views.map((_,i)=>i).slice(130).filter(i=>!indoor(i))])
function walkingStart(index,position,direction){
 const [n,ox,,oz,,,,id]=views[index]
 const yaw=Math.atan2(direction.x,-direction.z)
 const room=indoor(index)
 if(room&&returnPoint?.i===index)return returnPoint
 if(!room&&!streetViews.has(index))return stops[id]
 // Two high or planted vantage points drop onto the adjoining paved edge.
 const home=Math.hypot(position.x-ox,position.z-oz)<.25
 let {x,z}=room||position
 if(home&&index===169){x=1004.9;z=1077.4}
 if(home&&index===119){x=1206;z=2591}
 if(home&&index===36){x=1007;z=704}
 if(home&&index===58){x=680;z=1593}
 if(home&&index===37){x=681.3;z=1592}
 if(home&&index===59){x=1028;z=698}
 for(let radius=0;radius<=(index>=130?27.5:10);radius+=1.25){
   for(let step=0;step<(radius===0?1:16);step++){
     const angle=yaw+step*pi/8
     const X=x+Math.sin(angle)*radius,Z=z-Math.cos(angle)*radius
     if(!inside(X,Z)||lake(X,Z)||isOutdoorPool(X,Z)||!streetClear(X,Z,height(X,Z,headroom)))continue
     if(localWalls(X,Z).some(w=>!w.grade&&w.lo<headroom&&w.h>.236&&X>w.a-bodyRadius&&X<w.b+bodyRadius&&Z>w.l-bodyRadius&&Z<w.r+bodyRadius))continue
     return {n,x:X,z:Z,yaw}
   }
 }
 return stops[id]
}
on('enterView',()=>{
 const site=walkingStart(viewIndex,cam.position,cam.getWorldDirection(new T.Vector3()))
 viewMode(null);warp(site)
 if(site.id==null){dist=entryDistance;face=pi-yaw;pitch=firstPerson?0:.227}
})
on('visitRoom',hallVisit)
on('viewTour',()=>viewMode(0))
function photo(){
 isPhoto=!isPhoto;client?.configure(quality,isPhoto);$('hud').hidden=isPhoto;$('lens').style.display=isPhoto?'flex':'none'
 if(isPhoto){face=-yaw;clearKeys()}
}
on('snap',()=>savePhoto('唐小天-'+closest.n))
on('back',photo);on('camera',photo)
on('config',()=>menu('config'));on('mapButton',()=>menu('map'))
for(let id of ['objective','journal','bag'])on(id,()=>menu('journal'))
on('close',close);$('screen').onclick=e=>{if(e.target===$('screen'))close()}
on('audio',()=>{sound=!sound;counter();save();fx('tap')})
on('jet',()=>setFly(!fly));on('groove',groove)
on('fast',()=>{fast=!fast;$('fast').style.background=fast?'#ff9929':'#1e46638c'})
for(let [id,k] of [['jump','Space'],['descend','KeyC']]){
 $(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);keys.add(k);if(k==='Space')jump()}
 $(id).onlostpointercapture=()=>keys.delete(k)
}
let joy=$('stick')
function dragStick(e){
 const b=joy.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,n=Math.max(34,Math.hypot(x,y))
 stick.x=x/n;stick.y=y/n;joy.firstChild.style.transform='translate('+stick.x*31+'px,'+stick.y*31+'px)'
}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);dragStick(e)}
joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))dragStick(e)}
joy.onlostpointercapture=()=>{stick.x=0;stick.y=0;joy.firstChild.style.transform=''}
let drag=null
gl.onpointerdown=e=>{drag=[e.clientX,e.clientY];gl.setPointerCapture(e.pointerId)}
gl.onpointermove=e=>{
 if(!drag||!gl.hasPointerCapture(e.pointerId))return
 if(touring){
   if(indoor(viewIndex))return
   const eul=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ')
   const rad=cam.fov*.019/Math.max(280,innerHeight)
   cam.rotation.set(clamp(eul.x-(e.clientY-drag[1])*rad,-1.55,1.55),eul.y-(e.clientX-drag[0])*rad,0,'YXZ')
   cameraDirty=true;drag=[e.clientX,e.clientY];return
 }
 // Gameplay stores the negative of camera.rotation. The tour uses Euler angles directly.
 yaw+=(e.clientX-drag[0])*.0056;pitch=clamp(pitch+(e.clientY-drag[1])*.0044,firstPerson?-1.42:-.156,1.439);drag=[e.clientX,e.clientY]
}
gl.onlostpointercapture=()=>drag=null
gl.oncontextmenu=e=>e.preventDefault()
gl.onwheel=e=>{if(touring){e.preventDefault();cam.fov=clamp(cam.fov*Math.exp(e.deltaY*.0011),10,indoor(viewIndex)?views[viewIndex][8]:104);cam.updateProjectionMatrix();cameraDirty=true;return}dist=clamp(dist*Math.exp(e.deltaY*.001),isPhoto?2.36:4.28,fly?107:39)}
addEventListener('keydown',e=>{
 let k=e.code
 if(touring){
 if(e.target===$('places')&&k!=='Escape')return
 if(travelKeys.includes(k)){e.preventDefault();browse.add(k);return}
 if(k==='Escape'||k==='KeyG')viewMode(null)
 if(k==='ArrowLeft')viewMode(viewIndex-1)
 if(k==='ArrowRight')viewMode(viewIndex+1)
 if(k==='Enter')$('enterView').click()
 return
 }
 if(k==='Escape'){if(panel)close();else if(isPhoto)photo();else menu('config');return}
 if(e.target===$('find')){if(k==='Enter'){e.preventDefault();$('list').querySelector('button')?.click();$('find').blur()}return}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(k==='KeyM')return menu('map')
 if(k==='KeyJ')return menu('journal')
 if(panel)return
 if(k==='KeyR')return hallVisit()
 if(k==='KeyP')return photo()
 if(k==='KeyG'&&!isPhoto)return viewMode(0)
 if(k==='KeyV')toggleView()
 if(k==='KeyF')setFly(!fly)
 if(k==='KeyE')groove()
 if(k==='Space')jump()
 keys.add(k)
})
addEventListener('keyup',e=>{browse.delete(e.code);keys.delete(e.code)})
addEventListener('blur',()=>browse.clear())
addEventListener('blur',clearKeys);addEventListener('resize',resize)
let prev=0
function frame(now){
 if(client&&document.hidden){prev=0;requestAnimationFrame(frame);return}
 client?.tick(now,!panel&&!touring)
 const dt=prev?clamp((now-prev)/1000,.00001,.1):.016;prev=now
 if(!panel&&!touring){
 timer+=dt;move(dt);camera(dt);guide()
 if(timer>noticeTime&&$('pop').textContent)$('pop').textContent=''
 if(timer>miniTime){mini();miniTime=timer+.076
 if(race||waypoint)counter()
 }
 renderWorld(p,timer)
 }else if(touring)freeCamera(dt)
 else if(panel==='map'&&$('big').width!==$('big').clientWidth*2)drawMap()
 requestAnimationFrame(frame)
}
function loadingStep(text){
 $('loadingText').textContent=text
 return new Promise(ok=>requestAnimationFrame(()=>setTimeout(ok,10)))
}
async function launch(){try{
 await ready
 if(client)await loadingStep('正在构建校区和道路')
 initWorld();indexWalls()
 if(client)await loadingStep('正在载入湖面与校园人物')
 initLakes(scene);initPeople(scene,stops)
 if(client)await loadingStep('正在准备光影与着色器')
 resize();counter();setSkin(skin);tang.hat.visible=hat
 move(0);camera(.016);mini();renderWorld(p,0)
 $('loading').hidden=true
 sendHost('ready')
 const startView=Number(new URLSearchParams(location.search).get('view'))
 if(Number.isInteger(startView)&&startView>0&&startView<=views.length)viewMode(startView-1)
 requestAnimationFrame(frame)
 }catch(e){$('loadingText').textContent=(desktop?'无法载入校区，请检查显卡驱动。':'无法加载校园。请使用支持 WebGL 2 的新版 Chrome 或 Edge 打开。 ')+e.message;sendHost('error:'+e.message);console.error(e)}
}
launch()
