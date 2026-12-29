// The south facade was previously inferred. Evidence used here is kept in
// qa/real-south. The images identify three distinct parts of the same complex:
// a long shed, a higher west hall with a link, and a low rounded east wing.
import * as T from 'three'
import {southFrame} from './real-south-parts.js'

export function aoxiang(kit,context){
 const {box,wall,add}=kit,{pad,trees}=context
 const make=southFrame(kit),pi=Math.PI,E=pi/2,S=0,N=pi
 const dark='#333f49',rim='#869094',glass='#3f576a',slate='#697582'
 const tube=new T.CylinderGeometry(.5,.5,1,24),outer=make(0,0)
 function disk(x,y,z,w,d,c){add(tube,c,x,y,z,w,d,w,0,E)}
 function through(x,y,z,w,h,depth){
   // Radiused end lights are not square glazing with a line through it.
   for(let s of [-1,1]){
     const a=x+s*(w-h)*.5
     disk(a,y,z,h,depth,'#808786')
     disk(a,y,z+.047,h-.18,depth+.026,dark)
     disk(a,y,z+.071,h-.317,depth+.046,glass)
   }
   box('#848a87',x,y,z,w-h,h,depth)
   box(dark,x,y,z+.053,w-h+.064,h-.151,depth+.044)
   outer.block(glass,x,y,z+.11,w-h+.094,h-.314,depth+.031,'glass')
   const n=Math.round((w-h)/1.574)
   for(let k=0;k<=n;k++)box(dark,x+(w-h)*(k/n-.5),y,z+depth/2+.207,.086,h-.16,.123)
 }
 // 191. Upper portholes and separate protruding half-barrel covers over
 // horizontal slits, photographed from the gap between the two buildings.
 const yard=make(635.375,2579.47,S),front=yard.block
 front('#c5c3bc',0,10.141,.065,208.197,20.254,.456)
 front('#787975',0,2.489,.247,208.217,5.014,.599)
 front('#918f88',0,4.953,.446,208.309,.223,.842)
 front('#a09f9b',0,18.429,.416,208.208,.131,.192)
 for(let j=-8;j<=8;j++){
   const u=11.646*j+2.416,x=635.375+u
   disk(x,15.828,2580.011,2.584,.593,'#8f9490')
   disk(x,15.828,2580.143,2.337,.592,dark)
   disk(x,15.828,2580.267,1.969,.59,'#2e4151')
   front('#9c9d98',u-5.796,10.07,.364,.085,19.916,.226,'metal')
   for(let s of [-1,1]){
     const k=u+2.843*s
     if((j+8)%4===0&&s===1) {
       front(dark,k,1.716,.726,2.147,3.422,.416)
       front('#858786',k,1.691,.975,1.993,3.259,.193,'metal')
       front(rim,k,3.6,1.054,2.687,.245,1.117)
       front('#363c3e',k+.854,1.727,1.14,.126,.824,.154)
     }else{
       front('#314459',k,2.257,.702,2.179,1.861,.257,'glass')
       front('#46545d',k,2.26,.894,.128,1.941,.174,'metal')
       front('#b8b5ad',k,1.291,.706,2.499,.16,.74)
     }
   }
 }
 // A half-round shell, with filled ends, is shared by the four awnings.
 const canopy=new T.CylinderGeometry(1,1,1,16,1,false,0,pi)
 for(let j=0;j<4;j++){
   const x=555.816+47.31*j,L=36.493
   add(canopy,'#b2b4b4',x,8.954,2579.862,3.735,L,3.216,0,0,E)
   for(let s of [-1,1])add(canopy,'#888e8d',x+s*(L/2-.151),8.954,2579.823,3.762,.397,3.292,0,0,E)
   box('#b2b4b4',x,7.072,2581.465,L,3.776,3.196)
   for(let s of [-1,1])box('#898f8a',x+s*(L/2-.162),7.052,2581.481,.31,3.805,3.243)
   for(let n=-1;n<=1;n++)through(x+n*11.639,8.018,2583.074,6.644,1.301,.147)
   box(slate,x,5.197,2581.274,L+.067,.225,3.654)
 }
 for(let x of [535.14,578.78,626.081,673.382,719.27,735.672]){
   box('#8b8f8c',x,10.075,2580.003,.246,20.15,.232)
   for(let y of [1.153,7.331,14.119,19.87])box('#6e7373',x,y,2580.105,.362,.158,.279)
 }
 through(731.253,8.538,2579.816,6.651,1.306,.111)
 const end=make(739.5,2568.75,E)
 end.block('#b5b9b8',0,10.277,.213,21.421,20.408,.644)
 for(let j=0;j<4;j++){
   const a=(j-1.5)*3.85
   end.block('#49555e',a,9.93,.567,1.486,14.342,.273)
   end.block('#354459',a,9.922,.756,1.167,14.079,.121,'glass')
   end.block('#898f93',a-.786,9.941,.913,.248,14.491,.754)
   for(let k=1;k<=4;k++)end.block('#667177',a,2.821+k*2.837,.878,1.292,.146,.214,'metal')
 }
 for(let j=0;j<6;j++){
   const t=(j+.5)*pi/12
   end.block('#bfc2bd',0,19.181+1.934*Math.sin(t),-.946+1.938*Math.cos(t),21.693,.56,.19,'metal',0,-t)
 }
 pad(636.714,2582.946,205.504,5.21,'#acaaa1',.122)
 // 192. The two published visits show this door before and after the
 // second-floor link was glazed. Keep the clear pedestrian underpass.
 const f=make(531.25,2623.715),B=f.block
 B('#bfbbb4',-18.736,13.414,.427,37.454,26.865,.992)
 B('#87857d',-18.721,3.758,.689,37.486,7.521,.901)
 for(let k=0;k<3;k++)B(k===1?'#817f77':'#b5b2ac',-18.633,7.337+k*.178,.938,37.614,.159,1.044+k*.284)
 for(let j=0;j<6;j++)B('#a19d96',-4.517-j*6.072,17.379,.942,.056,19.176,.071)
 for(let y of [13.937,20.047])B('#a5a199',-18.731,y,.946,37.414,.064,.072)
 B('#434648',-20.645,3.324,1.161,10.249,6.623,.475)
 for(let i=0;i<21;i++)B(i%2?'#84898c':'#929599',-20.647,.355+i*.293,1.474,9.737,.271,.189,'metal')
 B('#c9c6ba',-20.643,7.204,1.809,12.182,1.145,2.389)
 B('#74766f',-20.642,6.557,1.822,12.293,.184,2.511,'metal')
 through(510.594,10.249,2624.679,7.477,1.827,.391)
 for(let j=0;j<2;j++){
   const u=-6.519+2.273*j
   B('#262e34',u,2.572,1.251,1.712,2.874,.279)
   B('#39444e',u,2.601,1.412,1.457,2.728,.132,'glass')
   B(dark,u,3.146,1.536,1.497,.14,.122)
 }
 disk(524.576,5.287,2625.052,1.693,.539,'#c4c3b7')
 disk(524.576,5.287,2625.162,1.502,.532,'#6b6d6c')
 for(let j=-3;j<=3;j++)box('#cbc9ba',524.576,5.287+j*.187,2625.464,1.462*Math.sqrt(1-(j*.229)**2),.123,.109)
 // Reduce the apparent painted granularity of the pale cladding with
 // small returns, stone seams and a narrow cast shadow at the base.
 for(let i=1;i<5;i++)B('#77786f',-18.705,1.391*i,1.184,37.296,.034,.068)
 for(let i=0;i<6;i++)B('#827f78',-2.822-5.941*i,3.616,1.174,.046,7.211,.063)
 const name='翱翔重点实验室'
 for(let i=0;i<name.length;i++)f.label(name[i],-4.069,24.379-i*1.913,1.078,1.611,1.842,'#2e5274')
 B('#445366',-14.995,3.475,1.303,.527,3.638,.273)
 B('#ccd1cc',-14.994,3.445,1.497,.243,2.962,.063)
 f.hit(-18.727,.591,37.411,1.171,26.718)
 // The east stair and the base of the adjacent wing are linked above
 // ground. Cables, fittings and unphotographed rear details are inferred.
 const link=make(539.448,2616.713)
 link.block('#43484b',0,6.851,0,16.583,4.327,4.289)
 link.hit(0,0,16.599,4.544,9.181,4.472)
 for(let s of [-1,1]){
   const face=link.off(0,s*2.131,s===1?0:N)
   face.block('#455d78',0,6.836,.064,16.34,3.703,.179,'glass')
   for(let k=-3;k<=3;k++)face.block('#303e46',k*2.062,6.829,.187,.119,3.868,.178,'metal')
   face.block('#48535b',0,6.78,.221,16.416,.153,.116,'metal')
   for(let i of [-1,1])face.block('#b1aa94',0,6.833+i*2.146,.136,16.624,.696,.651)
   for(let u of [-7.971,-2.747,4.71,8.063]){
     face.block('#b2ab99',u,4.49,.24,.589,8.971,.676)
     face.hit(u,.24,.588,.677,8.941)
   }
 }
 pad(539.314,2616.852,16.808,31.113,'#b0afa7',.144)
 // Low ground lights on the stone inscription face south over the verge.
 const plinth=make(524.532,2630.162)
 plinth.block('#9e907f',0,1.383,0,13.891,2.615,1.121)
 plinth.block('#b1a293',0,2.718,0,13.962,.112,1.142)
 plinth.label(name,0,1.433,.587,12.889,1.913,'#ac2523',null,'KaiTi')
 plinth.hit(0,0,13.914,1.151,2.794)
 for(let j=-2;j<=2;j++){
   plinth.block('#565856',j*3.267,.284,1.423,.345,.371,.379,'metal',0,-.432)
   plinth.block('#b2b09d',j*3.267,.469,1.388,.317,.058,.314,'metal',0,-.432)
 }
 // The elevated, rounded east volume sits visibly above the long shed
 // in the college panorama. Its office floors use a different top datum.
 const rise=1.164
 const officeKit={...kit,
   box:(c,x,y,z,w,h,d,...v)=>box(c,x,y*rise,z,w,h*rise,d,...v),
   add:(g,c,x,y,z,w,h,d,...v)=>add(g,c,x,y*rise,z,w,h*rise,d,...v),
   wall:(x,z,w,d,h,lo=0)=>wall(x,z,w,d,h*rise,lo*rise)}
 officeWing(officeKit,{pad,trees})
}
function officeWing(kit,{pad,trees}){
 const {add,box,wall}=kit,make=southFrame(kit),pi=Math.PI,E=pi/2,S=0,N=pi,W=-E,outer=make(0,0)
 const slate='#697582'
 // 193. The same official photograph shows a curved, stepped office wing
 // in front of the long laboratory. Use one indexed shell for its nose,
 // including return panels, glazing, coping and the slanted central strip.
 const radius=9.27,z=2616,back=547.599,cut=662.5
 const ring=(x,y,r,depth=r)=>({x,y,r,depth})
 const p=[],col=[],finish=[],indices=[]
 function vertex(c,id,v){p.push(...v);col.push(c.r,c.g,c.b);finish.push(id)}
 function quad(c,id,a,b,d,e){
   const k=p.length/3,rgb=new T.Color(c)
   for(let v of [a,b,d,e])vertex(rgb,id,v)
   indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 function pt(k,t,edge=0,up=0){
   return [k.x-cut+(k.r+edge)*Math.sin(t),k.y+up,(k.depth+edge)*Math.cos(t)]
 }
 function curve(a,b,tint,id,divisions=30,joints=false){
   for(let i=0;i<divisions;i++){
     const l=pi*i/divisions,h=pi*(i+1)/divisions
     quad(tint,id,pt(a,l),pt(a,h),pt(b,h),pt(b,l))
     if(joints)quad(id===1?'#2e3e46':'#7e8a8d',6,pt(a,l,.023),pt(a,l+.011,.023),pt(b,l+.011,.023),pt(b,l,.023))
   }
   for(let s of [0,pi]){
     const A=pt(a,s),B=pt(b,s),C=[0,A[1],A[2]],D=[0,B[1],B[2]]
     if(s===0)quad(tint,id,C,A,B,D)
     else quad(tint,id,A,C,D,B)
   }
 }
 function cap(k,c){
   const rgb=new T.Color(c)
   for(let i=0;i<30;i++){
     const n=p.length/3
     vertex(rgb,6,[k.x-cut,k.y,0]);vertex(rgb,6,pt(k,(i+1)*pi/30));vertex(rgb,6,pt(k,i*pi/30))
     indices.push(n,n+1,n+2)
   }
   quad(c,6,[0,k.y,k.depth],[k.x-cut,k.y,k.depth],[k.x-cut,k.y,-k.depth],[0,k.y,-k.depth])
 }
 const rows=[
   [674.347,0,674.347,2.27,9.267,9.267,'#67717a',6],
   [674.347,2.27,674.21,4.64,9.267,9.236,'#828a8d',6],
   [674.21,4.64,673.91,6.921,9.228,9.149,'#344552',1],
   [673.91,6.921,673.776,8.019,9.149,9.121,'#868e92',6],
   [673.776,8.019,673.54,8.693,9.121,9.122,'#bfc1bd',6],
   [673.54,8.693,672.189,8.843,9.122,8.923,'#656d74',6],
   [672.189,8.843,671.918,11.048,8.923,8.923,'#384c5a',1],
   [671.918,11.048,671.847,12.625,8.923,8.923,'#d7d5ca',6],
   [671.847,12.625,670.063,12.809,8.923,8.733,'#6c757a',6],
   [670.063,12.809,669.909,14.985,8.733,8.733,'#384854',1],
   [669.909,14.985,669.838,16.248,8.733,8.733,'#d7d5ca',6],
   [669.838,16.248,668.111,16.423,8.733,8.427,'#637077',6],
   [668.111,16.423,667.974,18.713,8.427,8.427,'#364854',1],
   [667.974,18.713,667.974,19.31,8.427,8.427,'#d1d2c9',6]
 ]
 for(const [xa,y,xb,H,ra,rb,c,id] of rows){
   const a=ring(xa,y,ra),b=ring(xb,H,rb)
   curve(a,b,c,id,24,H-y>.56)
   if(H-y>1.237&&id===6){
     const mid=ring((xa+xb)/2,(y+H)/2,(ra+rb)/2+.011)
     curve(mid,ring(mid.x,mid.y+.054,mid.r+.008),'#727e86',6,24)
   }
 }
 cap(ring(667.974,19.31,8.427),'#a2a6a1')
 curve(ring(666.177,19.316,7.276),ring(665.631,23.313,6.919),'#b6b8b6',6,26,true)
 cap(ring(665.631,23.313,6.919),'#c1c3be')
 // The seat of the sloping glass strip follows each recessed tier.
 for(let j=0;j<3;j++){
   const top=19.06-j*3.773,x=676.563+j*2.311
   for(let k=-1;k<=1;k++){
     const a=k*1.63-.777,b=k*1.63+.777
     quad(k===0?'#435766':'#506476',1,[x-cut+2.618,top-3.691,b],[x-cut+2.618,top-3.691,a],[x-cut,top,a],[x-cut,top,b])
     quad('#67727a',6,[x-cut+2.741,top-3.691,b],[x-cut+2.741,top-3.691,b-.104],[x-cut+.151,top,b-.104],[x-cut+.151,top,b])
   }
 }
 const geom=new T.BufferGeometry()
 for(const [key,data,n] of [['position',p,3],['color',col,3],['finish',finish,1]])geom.setAttribute(key,new T.Float32BufferAttribute(data,n))
 geom.setIndex(indices);geom.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 add(geom,'#ffffff',cut,0,z,1,1,1,0,0,0,mat)
 // Collision sections follow the rounded ground footprint.
 wall((cut+674.35)/2,z,674.35-cut,18.532,19.35)
 for(let j=0;j<9;j++){
   const dx=(j+.5)*1.029
   wall(674.35+dx,z,1.033,2*Math.sqrt(radius**2-dx**2),19.311-.572*dx)
 }
 const head=make(672.73,z,E)
 head.block('#243540',0,21.301,.186,5.257,1.615,.526)
 for(let j=-2;j<=2;j++)head.block('#41545e',j,21.31,.482,.937,1.493,.117,'glass')
 // Long side strips with individual sash frames, stepped service cores,
 // two inset doors and a screened roof. Keep the access path underneath.
 const mid=(cut+back)/2,L=cut-back
 box('#bfbfba',mid,9.503,z,L,19.006,17.37)
 box('#9d9d95',mid,19.17,z,L+.091,.315,18.427)
 wall(mid,z,L,18.089,19.101)
 const yWindow=[[5.771,2.284],[9.96,2.206],[13.899,2.211],[17.574,2.283]]
 for(let s of [-1,1]){
   const face=make(mid,z+s*8.619,s===1?0:N),F=face.block
   F('#737878',0,2.253,.138,L,4.479,.545)
   F('#828887',0,.461,.409,L,.922,.179,'metal')
   for(const [k,[y,h]]of yWindow.entries()){
     F('#2a3b48',0,y,.204,L,h+.238,.311)
     const count=38,pitch=L/count
     for(let i=0;i<count;i++){
       const u=(i+.5-count/2)*pitch
       face.win(u,y,.398,pitch-.138,h-.031,(i+3*k)%9===0?'#aac1cc':'#91a5ae')
       if(i%2===0)F(k===0?slate:'#c9c8be',u+pitch/2,y,.438,.206,h+.207,.368)
     }
     F('#c5c5be',0,y+h/2+.398,.398,L,.694,.761)
     F('#68757c',0,y-h/2-.12,.412,L,.126,.599,'metal')
   }
   for(let i=-16;i<=16;i++){
     const u=i*3.365
     F('#566573',u,2.692,.429,2.19,1.883,.157,'glass')
     F('#333f45',u,2.715,.552,.119,1.902,.126)
   }
   for(let x of [565.321,602.911,649.033]){
     const u=(x-mid)*s
     F('#737f87',u,9.672,.642,4.338,19.35,.873,'metal')
     F('#405666',u,10.276,1.192,2.951,17.835,.218,'glass')
     for(let k=0;k<4;k++){
       F('#b9bbb6',u,3.977+k*3.903,1.437,4.23,.315,.61)
       F('#778087',u,4.267+k*3.901,1.936,4.423,.106,1.371,'metal')
     }
     F('#647078',u,4.371,1.38,6.841,.43,3.192,'metal')
     F('#384b55',u,2.116,1.303,4.621,4.113,.341,'glass')
     for(let a of [-1,0,1])F('#a4aaa3',u+a*2.122,2.131,1.564,.112,4.218,.143)
     F('#c2c4be',u,2.662,1.551,4.475,.132,.141)
     F('#cac8c2',u,.227,2.229,5.117,.351,2.518)
   }
   F('#c0bfb9',0,19.161,.359,L,.723,.682)
   F('#8a918e',0,19.624,.421,L,.155,.619,'metal')
   for(let x of [554.74,616.91,643.832]){
     const u=(x-mid)*s
     F('#717774',u,9.639,.991,.178,19.246,.187,'metal')
     for(let y of [2.347,7.417,12.914,17.676])F('#8b918d',u,y,.977,.273,.158,.294,'metal')
   }
 }
 for(let x of [565.32,602.911,649.033]){
   box('#a0a59f',x,20.372,z,5.46,2.216,8.849)
   box('#797d7d',x,21.589,z,5.796,.338,9.282)
   outer.win(x,20.388,z+4.441,3.526,1.439,'#b6b8b5','louver')
 }
 const west=make(back,z,W)
 west.block('#bab8ae',0,9.683,.114,18.198,19.338,.448)
 for(let k=0;k<4;k++)for(let i=-2;i<=2;i++)west.win(i*3.162,5.768+3.923*k,.461,1.934,2.318)
 west.block('#40515f',0,2.179,.549,5.026,4.34,.277,'glass')
 west.block('#9b9e99',0,4.235,1.276,6.493,.375,2.492)
 // The eastern forecourt is lawn with a light strip at the base of the
 // metal skin. Keep the planted part open for looking back up the site.
 pad(605.287,2627.391,116.311,3.167,'#aba99f',.127)
 pad(607.545,2604.128,126.324,2.571,'#aeafa2',.121)
 for(let i=trees.length-1;i>=0;i--){
   const t=trees[i]
   if((t.x>=493.75&&t.x<=551.45&&t.z>2612.321&&t.z<2634.214)||(t.x>=645.71&&t.x<=709.72&&t.z>2577.944&&t.z<2633.387))trees.splice(i,1)
 }
}

