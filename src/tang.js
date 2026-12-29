import * as T from 'three'
const pi=Math.PI,tau=pi*2,cos=Math.cos,sin=Math.sin,abs=Math.abs
const navy='#242f46',blue='#2a3e63',white='#e5e3dc',silver='#c6d3e1',hair='#302b2c',dark='#1c1520',skin='#e0bfac',gold='#ffb836',iris='#d2a959',red='#e9362b',ink='#172647'
const level=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const materials=new Map()
function material(c){
 if(typeof c!=='string')return c
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,metalness:c===ink?.39:c===gold?.48:.035,roughness:[ink,iris,navy,blue].includes(c)?.28:c===hair?.49:.59}))
 return materials.get(c)
}
function group(g,x,y,z,name){let o=new T.Group();o.position.set(x,y,z);o.name=name;g.add(o);return o}
function part(g,geo,c,x=0,y=0,z=0){
 const m=new T.Mesh(geo,material(c));m.position.set(x,y,z);g.add(m);m.castShadow=true;m.receiveShadow=true;return m
}
const sphere=new T.SphereGeometry(1,32,22),cube=new T.BoxGeometry()
function oval(g,c,x,y,z,w,h=w,d=h){let o=part(g,sphere,c,x,y,z);o.scale.set(w,h,d);return o}
function box(g,c,x,y,z,w,h,d){let o=part(g,cube,c,x,y,z);o.scale.set(w,h,d);return o}
function path(g,c,points,r,closed=false,n=24){
 const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)),closed)
 return part(g,new T.TubeGeometry(curve,n,r,9,closed),c)
}
function surface(g,c,n,m,sample){
 let pos=[],ind=[]
 for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
 const a=j*n+i,b=j*n+(i+1)%n
 pos.push(...sample(i/n*tau,j/m))
 if(j<m)ind.push(a,b,a+n,b,b+n,a+n)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ind);geo.computeVertexNormals()
 return part(g,geo,c)
}
function sp(x,p){return Math.sign(x)*abs(x)**p}
// Each profile is defined at horizontal sections [height, half width, half depth, depth offset].
function suit(g,c,rows,k=1,n=36){
 return surface(g,c,n,rows.length-1,(a,v)=>{
 const [y,rx,rz=rx,z=0]=rows[Math.round(v*(rows.length-1))]
 return [rx*sp(sin(a),k),y,z+rz*sp(cos(a),k)]
 })
}
function band(g,c,y,w,d,h,z=0){
 return suit(g,c,[[y-h/2,w*.96,d*.96,z],[y-h*.42,w,d,z],[y+h*.42,w,d,z],[y+h/2,w*.96,d*.96,z]])
}
function emblem(g,c,x,y,z,r){
 let s=new T.Shape()
 for(let i=0;i<10;i++){
 let a=i*pi/5,b=i%2?.45*r:r
 s[i?'lineTo':'moveTo'](sin(a)*b,cos(a)*b)
 }
 s.closePath();return part(g,new T.ExtrudeGeometry(s,{depth:.004,bevelEnabled:false}),c,x,y,z)
}
// Sweep a variable cross-section through a Catmull-Rom centerline.
function sweep(g,c,pts,widths,depth=1,axis=[0,0,1]){
 let curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),ref=new T.Vector3(...axis)
 return surface(g,c,18,34,(a,t)=>{
 let i=Math.min(widths.length-2,Math.floor(t*(widths.length-1))),u=t*(widths.length-1)-i,r=widths[i]*(1-u)+widths[i+1]*u
 const y=curve.getTangent(t),x=new T.Vector3().crossVectors(y,ref).normalize(),z=new T.Vector3().crossVectors(x,y)
 return curve.getPoint(t).addScaledVector(x,r*sin(a)).addScaledVector(z,r*depth*cos(a)).toArray()
 })
}
function sculptHead(head,eyes){
 const profile=[[-.817,.005,.012,.11],[-.792,.216,.242,.09],[-.73,.389,.418,.075],[-.65,.519,.536,.059],[-.552,.627,.632,.04],[-.425,.711,.692,.023],[-.283,.765,.741,.017],[-.075,.807,.761,.01],[.124,.815,.752],[.34,.775,.698],[.53,.68,.625],[.73,.472,.481],[.85,.25,.27],[.89,.005,.01]]
 suit(head,skin,profile,.928,64)
 // Swept bowl cut with exposed ears, tapered sideburns and a high forehead.
 surface(head,hair,88,26,(a,v)=>{
 let angle=Math.atan2(sin(a),cos(a))
 let f=level((cos(a)-.1)*1.63);f=f*f*(3-2*f)
 let edge=-.232+.545*f-.303*level(-cos(a))+.029*sin(5*a)-.146*Math.exp(-((abs(angle)-1.225)**2)/.008)
 let b=Math.asin((edge-.185)/.835)
 let u=b+v*(pi/2-b)
 let r=1+.015*sin(a*4)*cos(u)
 return [.874*r*sin(a)*cos(u),.185+.835*sin(u),-.042+.835*r*cos(a)*cos(u)]
 })
 oval(head,hair,0,.545,.019,.763,.453,.71)
 const locks=[
 [[-.08,.94,.23],[-.31,.748,.51],[-.57,.434,.572],[-.722,.083,.385]],
 [[.182,.919,.25],[.017,.71,.589],[-.308,.477,.706],[-.647,.21,.491]],
 [[.379,.871,.252],[.239,.69,.581],[-.027,.455,.76],[-.394,.23,.663]],
 [[.52,.783,.28],[.453,.609,.543],[.324,.435,.682],[-.029,.265,.724]],
 [[.607,.733,.223],[.613,.522,.476],[.694,.324,.424],[.777,.013,.31]]
 ]
 locks.forEach((ps,i)=>sweep(head,['#281d28','#2e202d','#30222f','#2a1e2a','#261c28'][i],ps,[.025,.165,.137,.003],.48))
 sweep(head,hair,[[-.06,.94,.023],[-.032,1.063,-.021],[-.094,1.119,-.057],[-.18,1.112,-.072]],[.067,.069,.037,.003])
 for(let s of [-1,1]){
 let e=group(head,s*.817,-.154,.008,'Ear'+s);e.rotation.y=s*.46
 oval(e,skin,0,0,0,.216,.282,.136);oval(e,'#e89f86',s*.028,.02,.095,.127,.188,.043)
 oval(e,skin,-s*.027,-.06,.109,.088,.113,.047)
 const eye=group(head,s*.334,-.04,.715,'Eye'+s);eye.rotation.y=s*.365;eyes.push(eye)
 oval(eye,'#fff6e1',0,0,.008,.177,.15,.045)
 oval(eye,'#643519',0,.01,.044,.139,.146,.021)
 oval(eye,iris,0,.009,.05,.126,.132,.022)
 oval(eye,'#ac601a',0,.042,.059,.114,.096,.019)
 oval(eye,'#211826',0,.038,.064,.08,.099,.024)
 oval(eye,'#ffffff',-.031,.074,.09,.024,.024,.009);oval(eye,white,.039,.029,.089,.011)
 sweep(eye,dark,[[-.201,.044,.058],[-.121,.081,.075],[.008,.091,.079],[.125,.068,.073],[.206,.047,.05]],[.003,.018,.024,.017,.002])
 sweep(head,dark,[[s*.132,.216,.744],[s*.277,.267,.719],[s*.42,.284,.642],[s*.544,.258,.571]],[.008,.03,.025,.003])
 oval(eye,skin,0,.156,.031,.191,.061,.057)
 const frame=group(head,s*.346,-.015,.83,'Glasses'+s);frame.rotation.y=s*.262;frame.rotation.z=-s*.042
 let ps=Array.from({length:32},(_,i)=>{let angle=i*pi/16
 return [sp(sin(angle),.47)*.289*(1+cos(angle)*.072),sp(cos(angle),.53)*.222,0]})
 path(frame,ink,ps,.029,true,48)
 path(head,ink,[[s*.62,.065,.767],[s*.718,.087,.504],[s*.791,.126,.238],[s*.846,.065,-.074]],.031)
 oval(head,blue,s*.639,.063,.761,.041,.038,.03)
 }
 path(head,ink,[[-.073,.027,.903],[0,.042,.916],[.073,.027,.903]],.028)
 oval(head,skin,0,-.165,.75,.068,.059,.073)
 sweep(head,'#6a302a',[[-.228,-.369,.706],[-.133,-.406,.714],[.007,-.42,.721],[.146,-.394,.724],[.233,-.334,.717]],[.002,.012,.014,.012,.001])
}
function santa(head){
 const g=group(head,0,0,0,'SantaHat')
 sweep(g,'#de1e2b',[[0,.615,-.022],[-.034,.986,-.048],[-.341,1.234,-.116],[-.732,1.185,-.12],[-1.014,.747,-.153],[-1.123,.031,-.17]],[.83,.668,.384,.247,.163,.038],.989)
 band(g,'#fcfaf3',.607,.872,.853,.279,-.016)
 for(let j=0;j<32;j++){let a=tau*j/32;oval(g,white,.811*sin(a),.61,.787*cos(a),.129,.159,.127)}
 oval(g,white,-1.123,.006,-.164,.179)
 return g
}
export function makeTang(){
 const model=new T.Group();model.name='TangXiaotian'
 const body=group(model,0,1.36,0,'Spine'),head=group(body,0,1.83,.031,'Head')
 const eyes=[],arms=[],elbows=[],legs=[],knees=[],fins=[],fires=[]
 const trim=new T.MeshStandardMaterial({color:blue,roughness:.41})
 sculptHead(head,eyes)
 const hat=santa(head);hat.visible=false
 suit(body,white,[[-.449,0],[-.417,.355,.27],[-.34,.454,.326],[-.179,.523,.359],[.064,.533,.351],[.323,.544,.363],[.578,.607,.401],[.692,.601,.376],[.797,.542,.348],[.889,.356,.285],[.923,.254,.237]])
 band(body,white,.966,.278,.247,.259)
 band(body,navy,.897,.408,.37,.118)
 band(body,trim,.897,.412,.373,.061)
 box(body,'#ffc258',0,.896,.378,.095,.078,.034)
 band(body,navy,.018,.552,.377,.183)
 band(body,white,.018,.554,.38,.121)
 box(body,navy,0,.022,.377,.304,.174,.065)
 box(body,white,0,.022,.417,.24,.124,.023)
 path(body,blue,[[0,-.049,.366],[0,-.229,.352],[0,-.388,.297]],.043)
 oval(body,navy,0,.59,.404,.128,.128,.037)
 oval(body,trim,0,.59,.429,.104,.104,.031)
 oval(body,'#acf3ff',0,.59,.455,.039,.039,.012)
 for(let s of [-1,1]){
 path(body,trim,[[s*.539,.623,.193],[s*.395,.485,.305],[s*.245,.364,.34],[s*.116,.26,.359],[s*.109,.101,.346]],.023)
 path(body,silver,[[s*.419,.764,.259],[s*.26,.57,.386],[0,.377,.366]],.01)
 let key=s===-1?'R':'L'
 const arm=group(body,.568*s,.673,0,'Shoulder_'+key);arms.push(arm)
 oval(arm,white,0,-.151,0,.219,.349,.229)
 band(arm,trim,-.292,.212,.212,.057)
 band(arm,navy,-.361,.194,.194,.024)
 const patch=group(arm,s*.039,.006,.081,'Patch_'+key);patch.rotation.z=-s*.38
 oval(patch,navy,0,0,0,.218,.147,.171)
 oval(patch,white,0,.013,.006,.215,.15,.176)
 oval(patch,s===1?red:'#f49c29',0,.034,.026,.172,.118,.168)
 emblem(patch,'#ffef6a',-.047,.059,.196,.052)
 if(s===1)for(let j=0;j<4;j++)emblem(patch,gold,.025+.029*sin(j),.116-j*.035,.188,.013)
 let elbow=group(arm,0,-.452,0,'Elbow_'+key);elbows.push(elbow)
 oval(elbow,white,0,-.154,0,.198,.339,.208)
 band(elbow,trim,-.054,.202,.207,.05);band(elbow,navy,-.326,.178,.182,.041)
 band(elbow,navy,-.374,.169,.168,.021)
 oval(elbow,white,0,-.531,0,.176,.204,.177)
 for(let i=0;i<4;i++)oval(elbow,white,-s*.036,-.431-i*.073,.091,.161,.056,.115)
 oval(elbow,white,-s*.045,-.474,.235,.077,.082,.231).rotation.x=-.19
 if(s<0)for(let i=0;i<4;i++)oval(elbow,white,.018,-.657,(i-1.5)*.078,.146,.082,.051)
 let leg=group(body,s*.275,-.257,0,'Hip_'+key);legs.push(leg)
 suit(leg,white,[[-.471,.224,.224],[-.357,.247,.249],[-.186,.259,.285],[.006,.249,.289],[.132,.163,.193]])
 let knee=group(leg,0,-.431,0,'Knee_'+key);knees.push(knee)
 suit(knee,white,[[-.55,.171,.192],[-.352,.184,.207],[-.191,.219,.219],[-.04,.231,.235],[.087,.205,.205]])
 for(let i=0;i<3;i++)band(knee,i===1?trim:navy,.027-i*.087,.243-i*.009,.249-i*.011,i===1?.07:.022)
 box(knee,gold,s*.191,-.056,.128,.062,.072,.074)
 oval(knee,white,0,-.499,.103,.252,.177,.364)
 suit(knee,navy,[[-.671,.201,.297,.094],[-.661,.247,.361,.096],[-.625,.245,.36,.098]],.819)
 suit(knee,white,[[-.627,.246,.359,.097],[-.536,.249,.365,.091],[-.466,.205,.294,.068]],.837)
 }
 const helmet=group(body,.69,-.108,.352,'Helmet');helmet.rotation.z=.678
 oval(helmet,white,0,0,0,.453,.477,.435)
 oval(helmet,navy,0,.06,.114,.451,.383,.373)
 oval(helmet,new T.MeshStandardMaterial({color:'#283d57',roughness:.24,metalness:.32}),0,.069,.133,.442,.37,.369)
 oval(helmet,'#6589a5',-.137,.283,.384,.091,.022,.019).rotation.z=.337
 band(helmet,navy,-.298,.364,.372,.107);band(helmet,gold,-.301,.367,.374,.034)
 const pack=group(body,0,.37,-.349,'Jetpack')
 box(pack,trim,0,0,-.124,.662,.707,.281);box(pack,white,0,0,-.269,.561,.581,.063)
 box(pack,navy,0,0,-.31,.384,.209,.051);box(pack,'#6de2ff',0,0,-.34,.248,.046,.023)
 for(let s of [-1,1]){
 let j=group(pack,.384*s,0,-.125,'Thruster'+s)
 oval(j,white,0,.062,0,.14,.418,.147)
 band(j,navy,-.173,.144,.147,.146);band(j,gold,-.245,.134,.14,.056)
 fires.push(oval(j,new T.MeshBasicMaterial({color:0x7bfdff}),0,-.507,0,.09,.287,.092))
 let f=group(j,s*.08,0,0,'Wing'+s);fins.push(f)
 box(f,trim,s*.919,0,0,1.859,.139,.518).rotation.y=-s*.226
 box(f,white,s*1.476,.029,.134,.623,.12,.509).rotation.y=-s*.226
 box(f,red,s*1.811,.142,.193,.184,.28,.38).rotation.z=s*.59
 }
 const parts={model,body,head,hat,eyes,arms,elbows,legs,knees,helmet,pack,fires,fins,trim}
 animateTang(parts,0,0,false,false,false);return parts
}
export function animateTang(o,t,speed,fly,dance,air){
 const {body,head,eyes,arms,elbows,legs,knees,helmet,pack,fires,fins}=o
 const step=t*(speed>.72?16:10),sway=sin(step)*speed,beat=sin(t*20),bounce=dance?abs(beat)*.44:abs(sway)*.131,idle=!dance&&!fly&&speed<.075&&!air
 body.position.y=1.36+bounce+sin(t*3.63)*(fly?.092:.013)
 body.rotation.set(fly?.12+.72*speed:speed*.129,dance?beat*.288:0,dance?cos(t*11)*.326:sway*.045)
 head.rotation.y=dance?-sin(t*10)*.969:sin(t*1.6)*.098;head.rotation.z=dance?-beat*.46:cos(t*2.1)*.055;head.rotation.x=dance?sin(t*24)*.312:fly?-.32:-.045+sin(t*2)*.036
 helmet.visible=idle;pack.visible=!idle
 for(let i=0;i<2;i++){
 let s=i*2-1
 eyes[i].scale.y=(t%4.4>.45&&t%4.4<.56)?.068:dance?.51:.847
 arms[i].rotation.z=s*(dance?1.46+.996*sin(t*15+i):fly?1.28:idle?(i===1?1.03:.31):.212+cos(t*3.63)*.063)
 arms[i].rotation.x=idle?i===0?-.36:-.41:fly?.371:dance?sin(t*16)*1.167:sway*s*1.07
 elbows[i].rotation.x=idle?i===0?-1.531:-.463:fly?0:dance?-.867:-.58*speed
 elbows[i].rotation.z=idle?i===0?.412:-.592:0
 legs[i].rotation.x=fly?.367+cos(t*5)*.142*s:dance?s*beat:-(air?.64:sway*.957)*s
 legs[i].rotation.z=s*(idle?.068:.034)
 knees[i].rotation.x=fly?.153:Math.max(0,sway*s)*.79
 fins[i].visible=fires[i].visible=fly;fires[i].scale.y=.327+sin(t*38+i)*.097+speed*.231
 }
}
