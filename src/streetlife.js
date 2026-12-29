import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {roads,blocks,grounds,water,stops} from './plan.js'
import {streetHeight} from './roads.js'
import {textures} from './surfaces.js'

// Photo references in qa/street. Local +Z on roadside equipment faces the
// carriageway. +X faces approaching right-hand traffic.
const PI=Math.PI,HALF=PI/2,steel=0x949da2,alloy=0xc3c9cb,dark=0x323b43,black=0x181d21
const blue=0x14599a,cream=0xe5e6e3,yellow=0xf5bc34,red=0xbb352d
const cube=new T.BoxGeometry(),sheet=new T.PlaneGeometry(),oval=new T.SphereGeometry(.5,12,8)
const up=new T.Vector3(0,1,0)
const arrowLabels=[
 ['翱翔学生中心','Student Center'],['校车候车厅','Shuttle Waiting Hall'],['星天苑','Xingtianyuan'],
 ['云天苑','Yuntianyuan'],['海天苑','Haitianyuan'],['翱翔体育馆','Gymnasium'],['图书馆','Library'],
 ['翱翔游泳馆','Swimming Pool'],['启翔湖','Qixiang Lake'],['启真湖','Qizhen Lake'],
 ['教学西楼','West Teaching Building'],['教学东楼','East Teaching Building'],['海天苑大厦','Haitianyuan Building'],
 ['军工素质教育实践中心','Aerospace Gallery'],['东大门','East Gate'],['北门','North Gate'],
 ['数字化大楼','Digital Building'],['南门','South Gate'],['东北门','Northeast Gate']
]
function graphics(){
 const c=document.createElement('canvas');c.width=c.height=2048
 const a=c.getContext('2d')
 a.fillStyle='white';a.fillRect(0,0,c.width,c.height)
 function tile(id,w,h,paint){
  a.save();a.translate(512*(id%4)+5,256*Math.floor(id/4)+5);a.scale(502/w,246/h)
  a.beginPath();a.rect(0,0,w,h);a.clip()
  paint(w,h);a.restore()
 }
 function text(t,x,y,size,ink='#fff',bold=600,width=488){
   a.fillStyle=ink;a.font=bold+' '+size+'px "Microsoft YaHei",Arial,sans-serif'
   a.textAlign='center';a.textBaseline='middle';a.fillText(t,x,y,width)
 }
 const fill=(x,y,w,d,color)=>{a.fillStyle=color;a.fillRect(x,y,w,d)}
 const circle=(x,y,r,color)=>{a.beginPath();a.arc(x,y,r,0,2*PI);a.fillStyle=color;a.fill()}
 const blueInk='#163e80'
 tile(0,256,256,()=>{
   circle(128,128,128,'#c82b25');circle(128,128,105,'#fafbf6');text('30',128,136,136,'#131619',800)
 })
 tile(1,256,256,()=>{
   circle(128,128,128,'#cd302c');circle(128,128,107,'#1059a8')
   a.translate(128,128);a.rotate(PI/4);fill(-118,-9,236,18,'#cd302c')
 })
 tile(2,152,512,()=>{
   const grad=a.createLinearGradient(0,0,0,512)
   grad.addColorStop(0,'#164f99');grad.addColorStop(1,'#388ecf');fill(0,0,152,512,grad)
   for(let i=0;i<7;i++){a.strokeStyle='#98d5eb7f';a.lineWidth=1.5;a.beginPath();a.moveTo(-2,408+i*12);a.quadraticCurveTo(80,444+i*10,162,322+i*13);a.stroke()}
   text('NPU',76,43,33,'#fff',800)
   Array.from('公诚勇毅').forEach((s,i)=>text(s,76,106+i*70,44))
   text('西北工业大学',76,471,17)
 })
 for(const [id,label,english,color]of [[3,'可回收物','RECYCLABLES','#175eb0'],[4,'其他垃圾','RESIDUAL WASTE','#515759'],[5,'厨余垃圾','FOOD WASTE','#287954']]){
   tile(id,300,228,()=>{
     fill(0,0,300,228,color);text(id===3?'♻':id===5?'♧':'▥',150,68,85)
     text(label,150,147,40);text(english,150,193,17)
   })
 }
 tile(6,1152,144,()=>{
   fill(0,0,1152,144,'#e5e9eb')
   Array.from('校车候车厅').forEach((s,i)=>text(s,118+i*228,77,94,blueInk,750))
 })
 tile(7,828,153,()=>{
   fill(0,0,828,153,'#e9e9e7')
   Array.from('西北工业大学').forEach((s,i)=>{
     a.font='bold 89px KaiTi,STKaiti,serif';a.textAlign='center';a.fillStyle=blueInk;a.fillText(s,69+i*139,103)
   })
 })
 tile(8,640,106,()=>{
   fill(0,0,640,106,'#17191d');text('长安校区   ▶   友谊校区',320,55,47,'#ffc357',600,600)
   for(let i=1;i<106;i+=6)fill(0,i,640,1.6,'#221b12')
 })
 tile(9,256,256,()=>{
   fill(0,0,256,256,'#175b9c');text('P',128,86,162)
   text('非机动车',128,206,42)
 })
 tile(10,720,200,()=>{
   fill(0,0,720,200,'#194681');text('长 安 校 区',360,73,72)
   text("CHANG'AN  CAMPUS",360,153,32)
 })
 tile(11,500,224,()=>{
   fill(0,0,500,224,'#eff1e9');text('校 内 道 路',250,60,68,'#252a30',700)
   text('礼 让 行 人',250,161,68,'#252a30',700)
 })
 arrowLabels.forEach(([n,en],i)=>tile(12+i,620,124,()=>{
   fill(0,0,620,124,'#164571');fill(1,1,618,2,'#5684a4')
   text(n,303,42,54,'white',600,550);text(en,303,96,27,'#e2f0f8',400,540)
 }))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=6
 return t
}

// Bake each repeatable model once. The UV atlas keeps lettering, aluminium,
// painted steel and the rubber trims in the same instanced draw.
function model(make,simple=false){
 const pos=[],uv=[],norm=[],tint=[],idx=[]
 const p=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),n=new T.Matrix3(),s=new T.Vector3(),c=new T.Color()
 function add(g,col,x,y,z,w,h,d,angle=0,pitch=0,roll=0,tile=-1){
   if(angle?.isQuaternion)q.copy(angle)
   else q.setFromEuler(new T.Euler(pitch,angle,roll,'YXZ'))
   m.compose(p.set(x,y,z),q,s.set(w,h,d));n.getNormalMatrix(m)
   const base=pos.length/3,A=g.attributes
   c.set(col)
   for(let i=0;i<A.position.count;i++){
     p.fromBufferAttribute(A.position,i).applyMatrix4(m);pos.push(p.x,p.y,p.z)
     p.fromBufferAttribute(A.normal,i).applyNormalMatrix(n);norm.push(p.x,p.y,p.z)
     tint.push(c.r,c.g,c.b)
     if(tile===-1)uv.push(.94,.0625)
     else uv.push(((tile%4)*512+5+502*A.uv.getX(i))/2048,1-(Math.floor(tile/4)*256+251-246*A.uv.getY(i))/2048)
   }
   for(let i=0;i<(g.index?.count??A.position.count);i++)idx.push(base+(g.index?g.index.getX(i):i))
 }
 const b=(...args)=>add(cube,...args)
 const ell=(...args)=>add(oval,...args)
 const sticker=(id,x,y,z,w,h,rot=0,pitch=0)=>add(sheet,0xffffff,x,y,z,w,h,1,rot,pitch,0,id)
 function tub(col,x,y,z,r,h,top=r,angle=0,pitch=0,roll=0,N=12){
   add(new T.CylinderGeometry(top,r,h,simple?6:N),col,x,y,z,1,1,1,angle,pitch,roll)
 }
 function rod(col,X,Y,Z,x,y,z,r,N=8){
   const axis=new T.Vector3(X-x,Y-y,Z-z),len=axis.length()
   tub(col,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,len,r,new T.Quaternion().setFromUnitVectors(up,axis.normalize()),0,0,N)
 }
 const bevel=(col,x,y,z,w,h,d,r,rot=0)=>{
   if(simple)b(col,x,y,z,w,h,d,rot)
   else add(new RoundedBoxGeometry(w,h,d,1,r),col,x,y,z,1,1,1,rot)
 }
 make({add,b,ell,bevel,sticker,rod,tub,simple})
 const geo=new T.BufferGeometry()
 for(const [key,data,count] of [['position',pos,3],['normal',norm,3],['color',tint,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(data,count))
 geo.setIndex(idx);geo.computeBoundingSphere()
 return geo
}

// Narrow side-road lights have a straight arm and a short diagonal brace.
// The boulevard luminaire has a gently rising neck (references 12 and 33).
function lamp(main,banner){
 return ({b,tub,rod,ell,sticker,bevel,simple})=>{
   const H=main?13.95:11.62,R=main?3.55:2.74
   const metal=main?0x525d63:0x384243
   tub(metal,0,H/2,0,.158,H,.087)
   if(main){
     rod(metal,0,H-.86,0,0,H+.12,.42,.098)
     rod(metal,0,H+.12,.42,0,H+.96,1.24,.091)
     rod(metal,0,H+.96,1.24,0,H+1.68,R,.075)
   }else{
     rod(metal,0,H-.58,-.37,0,H-.32,R,.08)
     rod(metal,0,H-1.71,0,0,H-.43,R*.55,.049)
   }
   const y=main?H+1.73:H-.29
   if(simple)b(dark,0,y,R,.68,.24,1.4)
   else{
     bevel(metal,0,y+.079,R,.652,.215,1.44,.098)
     ell(0x4a545b,0,y+.15,R-.09,.6,.21,1.14)
     b(black,0,y-.035,R+.11,.61,.06,1.03)
     for(let j=-2;j<=2;j++)b(steel,j*.086,y+.234,R-.12,.042,.061,.52)
     tub(metal,0,.57,0,.29,1.14,.265)
     tub(steel,0,1.2,0,.289,.19,.17)
     tub(0x626b6a,0,.12,0,.36,.24,.323)
     b(0x737875,0,.058,0,.82,.116,.82)
     for(const i of [-.306,.306])for(const j of [-.306,.306])tub(dark,i,.166,j,.047,.108,.047,0,0,0,6)
     b(0x212828,0,.63,.269,.243,.604,.044)
     b(metal,0,.63,.299,.212,.571,.025)
     for(const l of [.397,.875])ell(steel,0,l,.317,.039,.039,.031)
     for(const l of [1.44,1.59])tub(0xc8ccbf,0,l,0,.169,.075)
     tub(alloy,0,H+.035,0,.101,.077)
   }
   if(banner){
     for(const h of [5.21,10.1]){
       rod(steel,0,h,-.24,0,h,1.97,.055)
       if(!simple)tub(steel,0,h,0,.177,.2)
     }
     b(blue,0,7.655,1.093,.052,4.78,1.53)
     for(const i of [-1,1])sticker(2,i*.031,7.655,1.093,1.53,4.775,i*HALF)
   }
 }
}
function traffic(speed){
 return ({tub,b,add,sticker,simple})=>{
   tub(steel,0,2.111,0,.071,4.222)
   tub(dark,0,.086,0,.202,.168)
   tub(alloy,.079,3.7,0,.613,.127,.613,0,0,HALF,44)
   add(new T.CircleGeometry(.601,48),0xffffff,.145,3.7,0,1,1,1,HALF,0,0,speed?0:1)
   if(speed){b(alloy,.082,2.75,0,.105,.51,1.16);sticker(11,.14,2.75,0,1.132,.493,HALF)}
   if(!simple)for(const y of [3.47,3.94]){
     b(0x838b8f,-.013,y,0,.089,.081,.947)
     tub(steel,0,y,0,.104,.11)
   }
 }
}
function bins({b,bevel,rod,tub,sticker,simple}){
 // Paired wheeled bins in a shared galvanised enclosure.
 b(0x85877d,0,.079,0,2.22,.158,1.098)
 for(const s of [-1,1]){
   const x=s*.491,t=s<0?0x24639e:0x4e5858
   bevel(t,x,.775,0,.89,1.222,.886,.052)
   bevel(t,x,1.397,0,.974,.126,.965,.046)
   sticker(s<0?3:4,x,.853,.451,.684,.518)
   if(simple)continue
   b(black,x,1.212,.449,.67,.136,.018)
   b(0x27323a,x,1.447,-.397,.655,.097,.189)
   b(0x2f3a40,x,1.463,.427,.34,.034,.165)
   for(const j of [-1,1]){
     tub(black,x+j*.342,.239,-.354,.151,.173,.151,0,0,HALF)
     rod(t,x+j*.337,.33,.45,x+j*.337,1.12,.45,.019)
   }
 }
 for(const i of [-1,1])b(steel,i*1.026,1.034,-.33,.071,1.869,.076)
 b(0x445257,0,1.977,0,2.24,.107,1.21,0,.047)
 b(steel,0,1.99,.598,2.224,.115,.056)
}
function hydrant({tub,ell,rod,simple}){
 const enamel=0xb02925
 tub(0x47484a,0,.077,0,.323,.154)
 tub(enamel,0,.607,0,.204,1.061,.193)
 tub(enamel,0,1.143,0,.267,.115)
 ell(red,0,1.217,0,.439,.286,.439)
 tub(0x792c25,0,1.39,0,.098,.116,.098,0,0,0,6)
 for(const x of [-1,1]){
   tub(red,x*.252,.854,0,.126,.258,.126,0,0,HALF)
   tub(alloy,x*.381,.854,0,.148,.078,.148,0,0,HALF)
   if(!simple)tub(steel,x*.43,.854,0,.062,.04,.062,0,0,HALF,6)
 }
 tub(0xa92c26,0,.615,.191,.135,.261,.135,0,HALF)
 tub(dark,0,.615,.342,.161,.092,.161,0,HALF)
 tub(alloy,0,.615,.392,.071,.047,.071,0,HALF,0,6)
 if(!simple)for(let i=0;i<6;i++){
   const a=i*PI/3
   tub(steel,.263*Math.cos(a),.176,.263*Math.sin(a),.035,.068,.035,0,0,0,6)
   rod(dark,.234+i*.037,.825-i*(5-i)*.043,.086,.234+(i+1)*.037,.825-(i+1)*(4-i)*.043,.086,.012)
 }
}
function rack({b,tub,rod,sticker,simple}){
 b(0x777d80,0,.05,0,7.04,.1,.63)
 for(const s of [-1,1])b(steel,0,.19,s*.322,7.04,.128,.087)
 for(let j=0;j<7;j++)for(const i of [-1,1]){
   const x=j-3+i*.174
   if(simple)rod(steel,x,.18,-.32,x,.691,.1,.042)
   else{
     rod(steel,x,.18,-.32,x,.66,-.21,.032)
     rod(steel,x,.66,-.21,x,.69,.059,.032)
     rod(steel,x,.69,.059,x,.19,.32,.032)
   }
 }
 tub(steel,3.55,1.465,0,.052,2.93)
 b(blue,3.55,2.635,0,.81,.81,.063)
 sticker(9,3.55,2.635,.038,.78,.78)
}

// White steel and glass shuttle waiting hall on the north-western side of
// the student centre. The approach lane runs entirely outside the through road.
function waitingHall({b,tub,rod,sticker}){
 const trim=0xa1a8a7
 b(0x939693,0,-.092,5.5,52,.17,17.73)
 for(let i=-5;i<=5;i++)b(0x666868,i*4.15,.001,8.5,.038,.008,11.4)
 b(0x666868,0,.001,8.8,52,.008,.031)
 for(let i=-5;i<=5;i++)b(yellow,i*4.3,.011,8.1,2.54,.012,.122)
 b(0x777d7e,0,.112,0,38.75,.247,6.48)
 b(0xadb2af,0,.261,0,38.78,.081,6.42)
 b(0xb1b6b7,0,2.595,-2.96,38.15,4.78,.206)
 b(cream,0,5.133,0,38.83,.371,6.89)
 b(0xb9c4c7,0,5.371,0,38.96,.146,7.02)
 b(cream,0,4.825,3.32,38.936,1.133,.254)
 b(trim,0,4.24,3.33,38.935,.075,.245)
 for(let i=-8;i<=8;i++){
   let x=i*2.365
   b(alloy,x,2.622,-2.741,.139,4.62,.189)
   b(trim,x,2.32,3.04,.108,4.036,.142)
   b(dark,x,2.342,3.118,.072,4.03,.021)
   b(0xb9c4c3,x,4.731,0,.155,.314,6.325)
   if(i%3===0)b(cream,x,2.34,2.92,.335,4.069,.39)
   if(i!==8){
     b(0x475e63,x+1.182,2.718,-2.833,2.132,1.963,.089)
     b(alloy,x+1.182,1.7,-2.693,2.258,.084,.21)
     b(0x6c807f,x+1.174,3.632,-2.769,2.103,.167,.031)
     b(0xc8d3d3,x+1.182,4.789,.23,1.351,.08,.36)
   }
 }
 for(let side of [-1,1]){
   b(cream,side*19.03,2.486,0,.261,4.51,6.38)
   b(cream,side*17.71,2.266,3.036,2.498,4.011,.244)
   b(dark,side*17.71,1.921,3.171,1.44,3.273,.066)
   b(0x4e6264,side*17.71,2.067,3.208,1.251,2.605,.058)
   b(cream,side*17.71,1.92,3.25,.045,3.267,.035)
   b(cream,side*17.71,1.72,3.251,1.301,.044,.032)
 }
 // Rows of perforated stainless waiting seats, rails and queue tapes.
 for(let j=-18;j<=18;j++){
   const x=.875*j
   if(j%5===0)continue
   b(0x798688,x,.874,-1.99,.82,.08,.705)
   b(0x818f90,x,1.259,-2.375,.82,.791,.085,0,-.182)
   for(let i=0;i<3;i++)b(0x616e6e,x,1.16+i*.17,-2.303-i*.031,.59,.039,.016)
   rod(steel,x,.344,-2.18,x,.865,-2.18,.057)
   b(0x4f5b5d,x,.33,-2.18,.131,.079,.691)
 }
 for(let j=-6;j<=6;j++){
   tub(steel,j*2.36,.364,.351,.23,.132)
   tub(alloy,j*2.36,.969,.351,.049,1.261)
   if(j<6&&j!==0)b(0xc32f2b,j*2.36+1.18,1.526,.351,2.36,.071,.027)
 }
 sticker(6,0,4.826,3.452,15.2,1.092)
 sticker(10,14.23,2.697,-2.58,3.85,1.052)
}
function shuttle({bevel,b,tub,ell,rod,sticker,add}){
 const paint=0xeaeaeb,trim=0x203139,glass=0x294051
 bevel(paint,0,2.655,0,16.668,4.278,3.646,.338)
 bevel(0x20333d,.433,3.31,0,15.964,2.342,3.707,.262)
 bevel(0x37475a,8.106,3.119,0,.636,2.921,3.514,.211)
 bevel(paint,8.193,1.183,0,.493,1.286,3.562,.169)
 bevel(0xcfd3d2,-.834,4.858,0,5.281,.321,2.668,.148)
 for(let i=0;i<9;i++)b(0x7c8282,-2.421+i*.37,5.014,0,.094,.044,1.876)
 for(const side of [-1,1]){
   const z=side*1.855
   for(let j=0;j<9;j++){
     const x=-6.662+j*1.617
     b(j===8?glass:0x223644,x,3.48,z,1.544,1.648,.043)
     b(0x446273,x,4.118,z+side*.023,1.54,.321,.019)
     b(0x344958,x,2.816,z+side*.026,1.352,.297,.012)
     b(0x51636c,x-.696,3.511,z+side*.03,.078,1.49,.026)
   }
   for(let j=0;j<4;j++){
     const x=-2.877+j*1.671
     b(0xa6abad,x,1.318,side*1.835,.026,1.392,.038)
     b(0x5e6165,x+.714,1.637,side*1.853,.231,.063,.051)
   }
   b(0x204981,0,.815,side*1.828,16.07,.338,.028)
   b(0x3593b2,-.15,1.041,side*1.836,15.8,.061,.019)
   b(0x2f568b,-6.36,1.513,side*1.842,3.13,1.326,.037)
   for(let k=0;k<5;k++)b(0x273438,-6.601,1.255+k*.145,side*1.871,2.062,.082,.021)
   b(0xd7dadc,-.811,1.615,side*1.831,6.48,1.007,.041)
   sticker(7,-.811,1.614,side*1.856,6.42,.971,side<0?PI:0)
   if(side===-1){
     b(trim,6.99,2.415,z,1.419,3.701,.065)
     for(let i=0;i<2;i++)b(glass,6.685+i*.621,2.712,z-.062,.537,2.763,.079)
     b(0x626a6e,6.99,1.072,z-.048,1.267,.077,.069)
   }
   for(const x of [-4.16,4.891])tub(0x212528,x,1.006,z,.964,.161,.964,0,HALF,0,36)
   rod(trim,7.746,4.284,z,8.9,4.191,z*1.2,.068)
   rod(trim,8.9,4.191,z*1.2,8.901,3.75,z*1.2,.068)
   bevel(0x1b2735,8.93,3.614,z*1.2,.22,.75,.316,.092)
   bevel(0x46494a,8.455,1.313,side*1.12,.144,.496,.944,.1)
   for(let k=0;k<2;k++)ell(0xe9e7d8,8.534,1.331,side*(.971+.33*k),.113,.265,.256)
   b(yellow,8.54,1.314,side*1.499,.097,.265,.126)
   b(red,-8.317,1.499,side*1.442,.092,.825,.26)
   for(let i=0;i<4;i++)b(0xa2a6a1,-8.066+i*3.45,.859,side*1.848,.894,.077,.022)
   b(0x616f75,8.438,1.68,side*.928,.034,.038,1.731)
   b(0x1b1f23,8.451,.748,side*1.043,.058,.071,.863)
   b(0x919497,8.461,.706,side*.978,.052,.042,.988)
   for(const i of [-1,1])b(0x2e3437,8.49,.931+i*.088,side*.954,.035,.023,.648)
   rod(black,8.452,1.919,.711*side,8.452,2.383,side*1.455,.036)
   rod(black,8.454,2.335,side*.855,8.454,2.352,side*1.512,.036)
 }
 for(let i=0;i<4;i++)b(0x203038,8.459,1.227+.091*i,0,.066,.059,1.216)
 b(blue,8.458,.96,0,.063,.261,.616)
 b(yellow,-8.362,1.413,0,.059,.269,.613)
 sticker(8,8.43,4.126,0,2.811,.437,HALF)
}
function axle({tub}){
 for(const side of [-1,1]){
   const z=side*1.855
   tub(0x171b1f,0,0,z+.079*side,.891,.266,.891,0,HALF,0,36)
   tub(0x7b8287,0,0,z+.201*side,.558,.074,.558,0,HALF,0,32)
   tub(alloy,0,0,z+.246*side,.482,.086,.482,0,HALF,0,32)
   tub(steel,0,0,z+.293*side,.209,.089,.209,0,HALF,0,20)
   for(let i=0;i<10;i++){
     const a=i*PI/5
     tub(0x252f36,.363*Math.cos(a),.363*Math.sin(a),z+.292*side,.061,.032,.061,0,HALF,0,9)
     tub(steel,.239*Math.cos(a),.239*Math.sin(a),z+.303*side,.032,.032,.032,0,HALF,0,6)
   }
 }
}

// Combine nearby locations into one readable board, and point each row
// along the appropriate axis of the street. Names come from the campus plan.
function destination(location){
 const keys=arrowLabels.map(([name],i)=>{
  const target=i===1?{x:1041,z:456}:stops.find(v=>v.n===name)
  if(!target)return null
  const dx=target.x-location.x,dz=target.z-location.z
  const right=dx*Math.cos(location.a)-dz*Math.sin(location.a)
  const front=dx*Math.sin(location.a)+dz*Math.cos(location.a)
  const direction=Math.abs(right)>Math.abs(front)*.74?Math.sign(right):front>0?2:-2
  return {id:i+12,direction,dist:Math.hypot(dx,dz)}
 }).filter(v=>v&&v.dist>25).sort((a,b)=>a.dist-b.dist)
 return keys.slice(0,3)
}
function wayfinding({b,tub}){
 for(let s of [-1,1]){
   tub(0x4c5358,s*2.1,2.237,0,.085,4.475)
   tub(0x606668,s*2.1,.126,0,.199,.253)
 }
 for(let j=0;j<3;j++){
   b(steel,0,4.033-.824*j,.052,4.5,.817,.147)
   b(0x164571,0,4.033-.824*j,.132,4.429,.774,.052)
 }
}
function labels(entry){
 const lines=destination(entry)
 return model(({sticker,b})=>{
  for(let j=0;j<lines.length;j++){
    const {id,direction}=lines[j],y=4.033-.824*j
    sticker(id,-.33,y,.169,3.673,.738)
    const a=direction===1?0:direction===-1?PI:direction===2?-HALF:HALF
    const c=Math.cos(a),s=Math.sin(a)
    b(cream,1.81,y,.176,.449,.071,.018,0,0,a)
    for(const sign of [-1,1])b(cream,1.81+.121*c-sign*.088*s,y+.121*s+sign*.088*c,.177,.263,.074,.019,0,0,a-sign*.78)
  }
 })
}

function inWater(x,z){
 for(const ps of water){
   let inside=false
   for(let i=0,j=ps.length-2;i<ps.length;j=i,i+=2){
     if((ps[i+1]>z)!==(ps[j+1]>z)&&x<(ps[j]-ps[i])*(z-ps[i+1])/(ps[j+1]-ps[i+1])+ps[i])inside=!inside
   }
   if(inside)return true
 }
 return false
}
const special=[
 [945,1473,11,6], // Leave the approach to Laboratory 2 clear, including the curb.
 [1535,1220,174,84],[1327,1220,47,61],[1123,1201,124,120],
 [638,1155,62,50],[947,925,61,55],[1513,1473,67,53],
 [1520,908,98,66],[1537,539,75,107],[1136,1883,36,39],
 [1036,2550,225,103],[1041,452,29,11],[1018,151,35,14],[1255,2559,32,28]
]
let tickBus
// The shuttle uses the uninterrupted four-lane road along the south edge
// of Xingtianyuan. Pull towards the inner lane before each turning circle.
function installRoute(scene,bus){
 bus.name='校园通勤校车'
 const {ps,w}=roads[2],legs=[],crossings=[]
 let length=0
 for(let i=2;i<ps.length;i+=2){
   const x=ps[i-2],z=ps[i-1],L=Math.hypot(ps[i]-x,ps[i+1]-z)
   const u=(ps[i]-x)/L,v=(ps[i+1]-z)/L
   legs.push({x,z,u,v,L,s:length})
   for(const route of roads){
     if(route===roads[2]||route.custom)continue
     const p=route.ps
     for(let j=2;j<p.length;j+=2){
       const dx=p[j]-p[j-2],dz=p[j+1]-p[j-1],det=u*dz-v*dx
       if(Math.abs(det)<.001)continue
       const X=p[j-2]-x,Z=p[j-1]-z
       const along=(X*dz-Z*dx)/det,other=(X*v-Z*u)/det
       if(along>0&&along<L&&other>-.05&&other<1.05)crossings.push(length+along)
     }
   }
   length+=L
 }
 const start=52,end=length-63,run=end-start,R=6.41,bend=PI*R,half=run+bend
 function line(s){
   const e=legs.find(l=>s<=l.s+l.L)??legs.at(-1)
   return [e.x+e.u*(s-e.s),e.z+e.v*(s-e.s)]
 }
 function point(travel){
   const path=travel%(2*half),sign=path<half?1:-1,u=path%half
   const s=sign>0?start+Math.min(run,u):end-Math.min(run,u)
   let [x,z]=line(s)
   const [a,b]=line(s-5),[c,d]=line(s+5),L=Math.hypot(c-a,d-b)
   const dx=sign*(c-a)/L,dz=sign*(d-b)/L
   const t=Math.max(0,u-run)/R,lane=R+(w*.368-R)*T.MathUtils.smoothstep(Math.min(run-u,u),5,67)
   const offset=Math.cos(t)*lane,ahead=R*Math.sin(t)
   x+=dx*ahead-dz*offset;z+=dz*ahead+dx*offset
   return {x,z,s,u}
 }
 let progress=507,speed=0,last=-1,pedestrians
 tickBus=(player,time)=>{
   const dt=last<0?0:Math.min(.1,Math.max(0,time-last));last=time
   const here=point(progress),aim=point(progress+1.6)
   const angle=Math.atan2(here.z-aim.z,aim.x-here.x)
   const dx=Math.cos(angle),dz=-Math.sin(angle)
   const turn=Math.min(run-here.u,here.u)
   let goal=2.97+6.87*T.MathUtils.smoothstep(turn,4,36)
   for(const s of crossings)goal=Math.min(goal,4.43+5.41*T.MathUtils.smoothstep(Math.abs(s-here.s),18,44))
   // Combine stopping distance with clearance for the nose and wing mirrors.
   function yieldTo(x,y,z){
     if(y>5.5)return
     const u=x-here.x,v=z-here.z,d=u*dx+v*dz
     if(d<-.8||d>31||Math.abs(u*dz-v*dx)>3.8)return
     goal=Math.min(goal,Math.sqrt(9.2*Math.max(0,d-11.8)))
   }
   if(player)yieldTo(player.x,player.y,player.z)
   pedestrians??=scene.getObjectByName('学生脚下阴影')
   if(pedestrians){
     const array=pedestrians.instanceMatrix.array
     for(let i=0;i<pedestrians.count;i++)yieldTo(array[16*i+12],array[16*i+13],array[16*i+14])
   }
   speed=Math.min(goal,speed+dt*2.43)
   progress+=speed*dt
   bus.position.set(here.x,.034,here.z);bus.rotation.y=angle
   for(const wheel of bus.userData.axles)wheel.rotation.z=-progress/.891
 }
 const loc=point(progress)
 bus.position.set(loc.x,.034,loc.z)
}
export function updateStreetLife(p,t){
 if(tickBus)tickBus(p,t)
}
function locations(trees){
 const edges=[],all=[],groups={}
 for(let i=0;i<roads.length;i++){
   if(roads[i].custom)continue
   const {w,ps}=roads[i]
   for(let k=2;k<ps.length;k+=2){
     const x=ps[k-2],z=ps[k-1],dx=ps[k]-x,dz=ps[k+1]-z,L=Math.hypot(dx,dz)
     if(L>.5)edges.push({i,x,z,L,w,dx:dx/L,dz:dz/L})
   }
 }
 const noGo=special.concat(blocks.concat(grounds).map(({x,z,w,d})=>[x,z,w*.5+1,d*.5+1]))
 function vacant(x,z,r,edge){
   if(x<314||z<126||z>3013||x>1722||inWater(x,z)||streetHeight(x,z)<.15)return false
   if(noGo.some(([u,v,w,d])=>Math.abs(x-u)<w+r&&Math.abs(z-v)<d+r))return false
   if(all.some(o=>(o.x-x)**2+(o.z-z)**2<(r+o.r+1.36)**2))return false
   if(stops.some(o=>(o.x-x)**2+(o.z-z)**2<(r+3.8)**2))return false
   for(const e of edges){
     if(edge===e)continue
     const u=x-e.x,v=z-e.z,t=Math.max(0,Math.min(e.L,e.dx*u+e.dz*v))
     const D=e.w/2+(e.w>=9?6:3.3)+r
     if((u-t*e.dx)**2+(v-t*e.dz)**2<D*D)return false
   }
   return !trees.some(tree=>(tree.x-x)**2+(tree.z-z)**2<(r+1.72)**2)
 }
 function place(type,e,s,t,r,offset=1){
   const a=Math.atan2(-e.dz*s,e.dx*s),dist=e.w/2+offset
   for(const shift of [0,3.7,-4.1,7.6,-8.1]){
     const d=t+shift
     if(d<8+r||d>e.L-8-r)continue
     const x=e.x+e.dx*d+e.dz*dist*s,z=e.z+e.dz*d-e.dx*dist*s
     if(!vacant(x,z,r,e))continue
     // Test both approaches, not just the centre of the post. Sloped curb
     // cuts can extend farther along the path than the crossing paint.
     const clearance=r+1.61
     if(streetHeight(x+e.dx*clearance,z+e.dz*clearance)<.17||
        streetHeight(x-e.dx*clearance,z-e.dz*clearance)<.17)continue
     if((type==='speed'||type==='noParking'||type==='way')&&trees.some(t=>
        (t.style===3||t.h<10)&&(t.x-x)**2+(t.z-z)**2<4.6**2))continue
     const m=new T.Matrix4().makeRotationY(a).setPosition(x,.184,z)
     const entry={x,z,a,r,m}
     all.push(entry);(groups[type]??=[]).push(entry)
     return true
   }
 }
 for(const e of edges){
   if(e.w<9||e.L<26)continue
   const main=e.w>=20
   // Dual arms on the major axes. Alternate the sides on secondary roads.
   const n=Math.max(1,Math.round(e.L/(main?47:41)))
   for(let j=0;j<n;j++){
     const d=(j+.5)*e.L/n
     if(main){
       for(const s of [-1,1])place(e.i===0||j%3!==1?'lamp':'banner',e,s,d,.65)
     }else place('local',e,(j+e.i)%2===0?1:-1,d,.55)
   }
 }
 for(const e of edges){
   if(e.w<9||e.L<56)continue
   const wide=e.w>=20
   if(e.w>=12&&e.L>113){
     place('way',e,(e.i%2?1:-1),e.L-31,2.36,1.08)
     if(e.L>442)place('way',e,(e.i%2?-1:1),e.L*.47,2.36,1.08)
   }
   for(let j=0; j<e.L-37;j+=wide?242:315){
     const s=(j+e.i)%2===0?1:-1
     place(wide||e.i%3===0?'speed':'noParking',e,s,j+26,.71,.89)
   }
   const step=wide?109:149
   for(let j=0; j<e.L-30; j+=step){
     const s=(j+e.i)%2===0?1:-1
     place('bins',e,-s,Math.min(j+58,e.L-17),1.24,1.04)
     if(e.w>=11&&e.L-j>91)place('hydrant',e,s,j+79,.61,.8)
   }
   if(e.L>146&&e.i!==0&&e.i%2===0)place('rack',e,e.i%4?-1:1,Math.min(118,e.L*.33),3.66,.88)
 }
 return groups
}

function glowMap(){
 const c=document.createElement('canvas')
 c.width=c.height=96;const a=c.getContext('2d')
 const g=a.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'#fff5cf');g.addColorStop(.34,'#ffe9b795');g.addColorStop(.77,'#ffd68b25');g.addColorStop(1,'#ffc97200')
 a.fillStyle=g;a.fillRect(0,0,96,96);return new T.CanvasTexture(c)
}

// Perforated fencing around the ball courts. A filtered diamond weave keeps
// the faint silhouettes readable without moiré when looking along the mesh.
function courts(trees,wall,batch){
 const poles=[],net=[],lights=[],pits=[]
 function place(list,x,z,angle=0,w=1){
   list.push({x,z,m:new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(w,1,1)).setPosition(x,0,z)})
 }
 const fw=0x203c3a
 const post=model(({tub,b})=>{
   tub(fw,0,2.859,0,.072,5.718)
   tub(0x415752,0,5.762,0,.083,.09,.068)
   b(0x787d76,0,.114,0,.349,.228,.349)
   tub(0x24403b,0,.379,0,.084,.336)
   for(const y of [.41,2.964,5.612])tub(0x2f504a,0,y,0,.094,.108)
 })
 const bar=model(({b})=>{
   for(const y of [.409,2.964,5.612])b(fw,0,y,0,1,.065,.068)
   b(0x656c65,0,.089,0,1,.178,.15)
 })
 const mesh=new T.PlaneGeometry(1,5.24).translate(0,3.005,0)
 const weave=new T.MeshLambertMaterial({side:T.DoubleSide,color:0x182f2b,transparent:true,depthWrite:false})
 weave.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 fabric;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     fabric=vec2(uv.x*length(instanceMatrix[0].xyz),uv.y*5.24);
   `)
   s.fragmentShader='varying vec2 fabric;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 g=vec2(fabric.x+fabric.y*.72,fabric.x-fabric.y*.72)*6.8;
     vec2 aa=clamp(fwidth(g),.01,1.);
     vec2 d=abs(fract(g+.5)-.5);
     vec2 thread=(1.-smoothstep(vec2(.033)-aa*.5,vec2(.033)+aa*.5,d))*min(vec2(1.),vec2(.15)/aa);
     float amount=mix(max(thread.x,thread.y),.127,smoothstep(.13,.94,max(aa.x,aa.y)));
     diffuseColor.a*=amount;
     #include <opaque_fragment>
   `)
 }
 const flood=model(({tub,b,rod})=>{
   tub(0x69736f,0,8.74,0,.178,17.48,.097)
   tub(steel,0,.43,0,.364,.86,.25)
   b(0x4b5558,0,17.32,0,2.81,.132,.139)
   for(const s of [-1,1]){
     rod(dark,0,16.48,0,s*.847,17.284,0,.041)
     b(0x303c44,s*.769,17.839,0,1.171,.829,.287,0,.47)
     b(0xbac6c2,s*.769,17.759,.149,1.052,.708,.049,0,.47)
     for(let j=-2;j<=2;j++)b(0xd9ded3,s*.769+j*.191,17.757,.18,.139,.609,.021,0,.47)
   }
 })
 for(const {k,x,z,w,d} of grounds){
   if(!k)continue
   for(const side of [-1,1])for(const horizontal of [true,false]){
     const span=(horizontal?w:d)-1.58
     const count=Math.ceil(span/5.23),step=span/count
     const x0=x+(horizontal?-span*.5:side*(w*.5-.79))
     const z0=z+(horizontal?side*(d*.5-.79):-span*.5)
     let run=-1
     for(let i=0;i<=count;i++){
       const u=x0+(horizontal?step*i:0),v=z0+(horizontal?0:step*i)
       const nextX=u+(horizontal?step:0),nextZ=v+(horizontal?0:step)
       const centerX=(u+nextX)*.5,centerZ=(v+nextZ)*.5
       const entrance=i===Math.floor(count*.5)||count>38&&(i===7||i===count-8)
       const clear=i<count&&!entrance&&streetHeight(u,v)===0&&streetHeight(nextX,nextZ)===0&&streetHeight(centerX,centerZ)===0
       if(clear){
         if(run<0){run=i;place(poles,u,v)}
         place(poles,nextX,nextZ)
         place(net,centerX,centerZ,horizontal?0:HALF,step)
       }else if(run>=0){
         const length=(i-run)*step
         wall(u-(horizontal?length*.5:0),v-(horizontal?0:length*.5),horizontal?length:.17,horizontal?.17:length,5.72)
         run=-1
       }
     }
   }
   for(const s of [-1,1])for(const q of [-1,1]){
     const u=x+s*(w*.5-1.48),v=z+q*(d*.5-2.1)
     if(!streetHeight(u,v))place(lights,u,v,Math.atan2(x-u,z-v))
   }
 }
 // Photo 12, looking south: a single row of deciduous street trees on the
 // court side, and pine clusters behind the opposite footway.
 function verge(road,start,end,side){
   const {ps,w}=roads[road]
   const dx=ps[2]-ps[0],dz=ps[3]-ps[1],L=Math.hypot(dx,dz),a=Math.atan2(dx,dz)
   for(let t=start,j=0;t<end;t+=12.15,j++){
     const x=ps[0]+(dx*t+side*dz*(w*.5+1.18))/L,z=ps[1]+(dz*t-side*dx*(w*.5+1.18))/L
     if(streetHeight(x,z)<.17||streetHeight(x+dx*3/L,z+dz*3/L)<.17||streetHeight(x-dx*3/L,z-dz*3/L)<.17)continue
     if(trees.some(o=>(o.x-x)**2+(o.z-z)**2<12.25))continue
     place(pits,x,z,a)
     trees.push({x,z,h:14.9+Math.sin(j*21.39)*1.77,style:0})
   }
 }
 verge(32,230,459,-1)
 verge(19,31,146,1)
 for(let j=0;j<11;j++){
   const x=668+5*Math.sin(j*2.343),z=2227+9.61*j
   if(streetHeight(x,z)===0&&!trees.some(o=>(o.x-x)**2+(o.z-z)**2<16))trees.push({x,z,h:14+3*Math.sin(j*3.4),style:3})
 }
 const soil=model(({b})=>{
   b(0x524338,0,.206,0,1.584,.051,1.851)
   for(const s of [-1,1]){
     b(0xb0b0a5,s*.858,.219,0,.142,.093,2.142)
     b(0x94948d,0,.219,s*.997,1.578,.093,.143)
   }
 })
 batch('运动场围网立柱',post,poles,0,278)
 batch('运动场围网上下弦',bar,net,0,278)
 batch('运动场围网',mesh,net,0,278,weave)
 batch('运动场高杆灯',flood,lights,0,434)
 batch('运动场树池',soil,pits,0,162)
}

export function streetLife(scene,trees,wall){
 // Clear only the footprint of the waiting hall and its pull-in lane.
 for(let i=trees.length-1;i>=0;i--){
   const {x,z}=trees[i]
   if(x>1012&&x<1070&&z>442&&z<465)trees.splice(i,1)
 }
 const atlas=graphics(),material=new T.MeshPhongMaterial({
   vertexColors:true,map:atlas,specular:0x292b2d,shininess:39
 })
 material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 paintPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaintPoint=position;')
   s.uniforms.vergeTile={value:textures.masonry}
   s.uniforms.vergeTree={value:textures.grass}
   s.fragmentShader='varying vec3 paintPoint;uniform sampler2D vergeTile,vergeTree;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 grainP=floor(paintPoint*83.);
     float grain=fract(74.67*fract(dot(grainP,vec3(.08113,.1613,.2772))));
     float worn=(.103*(grain-.5))*(1.-smoothstep(.011,.165,length(fwidth(paintPoint))));
     diffuseColor.rgb*=.74+.26*smoothstep(-.06,.43,paintPoint.y)+worn;
     if(paintPoint.y<.005&&paintPoint.z>3.1){
       float v=texture2D(vergeTile,paintPoint.xz*.12).g;
       diffuseColor.rgb*=.65+.81*v;
     }
   `).replace('#include <opaque_fragment>',`
     if(paintPoint.y>1.88&&paintPoint.y<4.5&&abs(paintPoint.z)<2.13&&diffuseColor.b>1.42*diffuseColor.r&&diffuseColor.b<.124&&diffuseColor.r<.052){
       vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       vec2 angle=vec2(atan(ray.z,ray.x),ray.y);
       float branches=texture2D(vergeTree,angle*vec2(.189,.45)).g;
       float sky=smoothstep(.03,.13,ray.y+branches*.385-.215);
       float reflection=smoothstep(-.22,.42,ray.y);
       vec3 outdoors=mix(vec3(.070,.101,.064)*(.49+branches),vec3(.29,.419,.54),sky);
       float blind=.5+.5*cos(34.*paintPoint.x+4.*paintPoint.y);
       float veil=smoothstep(.34,.45,abs(fract((paintPoint.x+.194)/1.617)-.5));
       float drape=step(.16,abs(normal.x))*veil*blind;
       outgoingLight+=outdoors*(.125+.207*reflection)+.041*drape;
     }
     #include <opaque_fragment>
   `)
 }
 function fixed(g,x,z,a=0){
   const o=new T.Mesh(g,material)
   o.position.set(x,.18,z);o.rotation.y=a
   o.castShadow=o.receiveShadow=true;scene.add(o)
   return o
 }
 fixed(model(waitingHall),1041,457.83,PI).name='校车候车厅'
 const body=model(shuttle),wheels=model(axle),shadowMap=glowMap()
 function coach(x,z,a){
   const bus=fixed(body,x,z,a),axles=[]
   for(const axleX of [-4.16,4.891]){
     const tire=new T.Mesh(wheels,material)
     tire.position.set(axleX,.892,0);tire.receiveShadow=tire.castShadow=true
     bus.add(tire);axles.push(tire)
   }
   const shadow=new T.Mesh(new T.PlaneGeometry(23,7.73),new T.MeshBasicMaterial({
     color:0x0a1018,map:shadowMap,transparent:true,opacity:.78,depthWrite:false
   }))
   shadow.rotation.x=-HALF;shadow.position.y=.024;bus.add(shadow)
   bus.userData.axles=axles
   return bus
 }
 coach(1058.05,447.81,PI).name='校车'
 const moving=coach(0,0,0)
 installRoute(scene,moving)
 const running=new T.Group()
 const diodes=model(({ell,b})=>{
   for(const s of [-1,1]){
     for(let k=0;k<2;k++)ell(0xfff9e2,8.555,1.331,s*(.971+.33*k),.124,.246,.244)
     b(0xff3020,-8.376,1.485,s*1.435,.046,.714,.226)
   }
 })
 running.add(new T.Mesh(diodes,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.6,2.34,1.95)})))
 const beam=new T.Mesh(new T.PlaneGeometry(16.6,6.2),new T.MeshBasicMaterial({
   map:shadowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.226
 }))
 beam.rotation.x=-HALF;beam.position.set(13.42,.031,0);running.add(beam);moving.add(running)
 wall(1041,460.78,38.2,.27,5.5);wall(1058.05,447.81,16.83,3.8,5.21)
 for(const x of [1021.94,1060.06])wall(x,457.83,.28,6.37,5.56)
 wall(1041,457.83,39,6.38,5.55,4.75)
 // Tinted glazing catches the sky, leaving the seat backs visible.
 const glass=new T.InstancedMesh(cube,new T.MeshPhongMaterial({color:0x142729,transparent:true,opacity:.68,depthWrite:false,shininess:93}),14)
 glass.material.onBeforeCompile=s=>{
   s.uniforms.veil={value:textures.grass}
   s.fragmentShader='uniform sampler2D veil;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     vec2 angles=vec2(atan(ray.z,ray.x),ray.y);
     float leaves=texture2D(veil,angles*.261).g;
     float light=smoothstep(.1,.19,ray.y+leaves*.395-.267);
     outgoingLight+=mix(vec3(.032,.055,.023)*(.21+leaves),vec3(.17,.21,.27),light);
     #include <opaque_fragment>
   `)
 }
 for(let i=0;i<14;i++){
   const x=1041+(i-6.5)*2.365
   glass.setMatrixAt(i,new T.Matrix4().makeScale(2.257,3.94,.039).setPosition(x,2.467,454.79))
 }
 scene.add(glass);wall(1041,454.79,33.18,.156,4.55)
 // Leave open gaps at both ends of the glazed waiting room.
 const batches=[]
 function batch(name,geometry,list,near,far,mat=material){
   if(!list.length)return
   const o=new T.InstancedMesh(geometry,mat,list.length)
   o.name='路侧 · '+name
   o.castShadow=near===0&&mat===material;o.receiveShadow=mat===material
   o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(o);batches.push({o,list,start:near*near,end:far*far})
 }
 courts(trees,wall,batch)
 const groups=locations(trees)
 const specs={
   local:[lamp(false,false),112,485],lamp:[lamp(true,false),130,570],banner:[lamp(true,true),133,560],
   speed:[traffic(true),114,218],noParking:[traffic(false),114,218],
   bins:[bins,95,194],hydrant:[hydrant,85,140],rack:[rack,84,179],way:[wayfinding,285,285]
 }
 for(const [name,list] of Object.entries(groups)){
   const [make,near,far]=specs[name]
   batch(name,model(make),list,0,near)
   if(near<far)batch(name,model(make,true),list,near,far)
 }
 // The text is unique to each sign. Bake it into a single small atlas mesh.
 const boards=groups.way??[]
 if(boards.length){
   const data={position:[],normal:[],color:[],uv:[]},indices=[]
   for(const board of boards){
     const geo=labels(board).applyMatrix4(board.m)
     const offset=data.position.length/3
     for(const name in data)data[name].push(...geo.attributes[name].array)
     for(const i of geo.index.array)indices.push(i+offset)
   }
   const boardGeo=new T.BufferGeometry()
   for(const name in data)boardGeo.setAttribute(name,new T.Float32BufferAttribute(data[name],name==='uv'?2:3))
   boardGeo.setIndex(indices)
   const o=new T.Mesh(boardGeo,material);o.receiveShadow=true
   // Fade with the board supports at the same distance.
   const faces=material.clone()
   faces.onBeforeCompile=s=>{
     s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(distance(position,cameraPosition)>282.)transformed.y=-2.;
     `)
   }
   o.material=faces;scene.add(o)
 }
 const LEDs=[],spill=[]
 for(const name of ['local','lamp','banner']){
   for(const {x,z,m} of groups[name]??[]){
     const small=name==='local'
     const base=m.clone().multiply(new T.Matrix4().makeTranslation(0,small?11.25:15.58,small?2.85:3.66))
     LEDs.push({x,z,m:base.multiply(new T.Matrix4().makeScale(.529,.08,.919))})
     const pool=m.clone().multiply(new T.Matrix4().makeTranslation(0,-.122,small?5.6:6.84))
     spill.push({x,z,m:pool.multiply(new T.Matrix4().makeRotationX(-HALF)).multiply(new T.Matrix4().makeScale(15,small?8.76:11.3,1))})
   }
 }
 const lens=new T.MeshBasicMaterial({color:0xfff2dc})
 const pools=new T.MeshBasicMaterial({map:glowMap(),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 batch('lamp lens',cube,LEDs,0,435,lens)
 batch('light spill',sheet,spill,0,189,pools)
 // Scene callback runs before culling, including a separate render for lake
 // reflections. Distances use the absolute eye height to share both passes.
 const last=new T.Vector3(1e6,0,0),old=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,world,cam,...rest){
   old?.call(this,renderer,world,cam,...rest)
   const mode=world.fog?.color
   const night=mode&&mode.b<.32
   running.visible=!!night
   lens.color.set(0xfff3df).multiplyScalar(night?3.1:.84)
   pools.visible=!!night;pools.opacity=.118
   const {x,z}=cam.position,y=Math.abs(cam.position.y)
   if((last.x-x)**2+(last.z-z)**2+(last.y-y)**2<6.25)return
   last.set(x,y,z)
   for(const {o,list,start,end} of batches){
     let k=0
     for(const entry of list){
       const d=(entry.x-x)**2+(entry.z-z)**2+y*y
       if(d>=start&&d<end)o.setMatrixAt(k++,entry.m)
     }
     o.count=k;o.visible=k>0
     if(!k)continue
     o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,k*16);o.instanceMatrix.needsUpdate=true
   }
 }
 return groups
}
