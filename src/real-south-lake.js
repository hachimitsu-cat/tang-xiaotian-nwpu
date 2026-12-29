// 西南片区局部建筑构件。与 lakeside 主体共享盒体、材质、墙体碰撞和地面坐标。
import {southFrame} from './real-south-parts.js'
export function lakeDetail(kit,context){
 const {box,wall,add,cube,green,rod}=kit
 const {plane,piece,curtain,trees,hedge,shell,pad,doors,rail,hip,drum}=context
 const make=southFrame(kit),pi=Math.PI,E=pi/2,N=pi,S=0,W=-E
 const ivory='#d3d2ca',light='#e0e1d9',ash='#a9aead',steel='#5a6870',ink='#283b4a',metal='#828f96',glass='#476778'
 function spandrel(f,u,y,v,w,h,n,m=2){
   const B=f.block
   B(ink,u,y,v,w+.208,h+.23,.267)
   B(glass,u,y,v+.135,w,h,.122,'glass')
   for(let j=1;j<n;j++)B(metal,u+w*(j/n-.5),y,v+.231,.097,h,.109,'metal')
   for(let j=1;j<m;j++)B(ink,u,y+h*(j/m-.5),v+.234,w,.115,.174,'metal')
   B(ash,u,y-h/2,v+.314,w+.491,.129,.463,'metal')
 }
 function pipe(f,u,h,v){
   f.block(metal,u,h/2,v,.171,h,.166,'metal')
   for(let y=.98;y<h;y+=3.917)f.block('#707a7f',u,y,v,.235,.133,.288,'metal')
   f.bar(steel,u,.69,v,u,.331,v+.437,.188)
 }
 function grate(f,u,y,v,w,h,n){
   f.block(ink,u,y,v,w,h,.166)
   for(let i=0;i<n;i++)f.block(metal,u,y+h*((i+.5)/n-.5),v+.169,w-.117,h/n*.446,.212,'metal',0,-.319)
 }
 function canopy(f,u,y,v,w,d,n=6){
   f.block(steel,u,y,v+d*.5,w,.312,d,'metal')
   f.block('#324550',u,y+.192,v+d*.5,w-.266,.164,d-.264,'glass')
   f.block('#b1bcc2',u,y+.09,v+d,w+.174,.44,.146,'metal')
   for(let j=0;j<=n;j++){
     const x=u+w*(j/n-.5)
     f.block(ash,x,y-.181,v+d*.5,.127,.231,d+.115,'metal')
     if(j===1||j===n-1)f.bar(ash,x,y+2.187,v,x,y+.161,v+d-.382,.089)
   }
 }
 function edgeRail(f,u,v,d,drop=0,h=1.36){
   const n=Math.ceil(d/2.746)
   for(let i=0;i<=n;i++)f.block(steel,u,h-.623-drop*i/n,v+d*i/n,.076,1.287,.082,'metal')
   for(let y of [h,h-.631])f.bar(ash,u,y,v,u,y-drop,v+d,.088)
 }
 function vents(f,u,y,v,n){
   for(let i=0;i<n;i++){
     const x=u+(i-(n-1)/2)*2.567
     f.block('#c5c8c6',x,y+.859,v,2.281,1.762,2.957,'metal')
     f.block('#8c969b',x,y+.103,v,2.422,.211,3.038,'metal')
     f.block('#586366',x,y+1.771,v,1.831,.077,2.467,'metal')
     for(let j=-2;j<=2;j++)f.block('#909b9e',x,y+1.828,v+.459*j,1.821,.113,.13,'metal')
   }
 }
 // 178. South hall: recessed service doors below the drum, folded eaves,
 // stepped access and an upper bridge between the hall and dining room.
 {
   const f=make(592,1863.25,N)
   for(let u of [-29.47,28.537]){
     spandrel(f,u,2.42,.626,6.391,4.286,4)
     canopy(f,u,4.736,.748,7.286,2.718,4)
   }
   for(let s of [-1,1]){
     const p=make(595.2+s*4.05,1852.875,s*E)
     p.block(ash,0,9.503,.35,21.082,.337,.683,'metal')
     p.block(steel,0,5.316,.077,20.71,.374,.69,'metal')
     for(let j=-2;j<=2;j++)p.block('#67777e',j*4.126,7.406,.265,.137,3.824,.42,'metal')
     p.bar(ash,-9.751,5.246,.197,-6.477,6.978,.197,.174)
   }
   const east=make(631.4,1886.75,E)
   spandrel(east,1.46,4.417,.686,5.318,7.641,3,5)
   canopy(east,2.049,4.273,1.026,8.269,2.431,4)
   const base=make(571.62,1902.58)
   for(let k=0;k<4;k++)base.block('#a07748',(k-1.5)*1.091,1.873,.738,.057,.917,.086,'metal')
   for(let u of [4.533,8.946,13.363])base.block('#d5c4aa',u,.262,2.19,3.962,.476,.763)
   for(let j=-13;j<=13;j++){
     const p=make(571.62,1884.82,j*.07361)
     p.block('#bdc6c8',0,9.584,18.166,1.371,.179,.334,'metal')
     p.block('#704321',0,.563,18.116,1.457,.179,.184,'metal')
   }
   vents(make(605.2,1870.6),0,9.657,0,4)
   for(let k=-3;k<=3;k++)box('#b6bec0',614.32+k*2.929,18.318,1875.335,.117,.188,15.86)
 }
 // 179. The arts photographs show both gabled and round-backed timber
 // practice rooms. A half-barrel silhouette replaces the fourth identical A.
 {
   const f=make(764,1977.76,2.33),B=f.block
   B('#60432e',0,.299,0,7.231,.531,8.667)
   f.hit(0,0,7.081,8.478,6.891)
   for(let s of [-1,1]){
     B('#784626',s*3.353,1.738,0,.286,2.987,8.386)
     for(let k=0;k<11;k++)B('#563622',s*3.531,1.726,k*.798-3.99,.117,2.942,.108)
     const end=f.off(0,s*4.236,s<0?pi:0)
     end.block('#a9713d',0,1.819,0,6.861,3.095,.186)
     for(let j=0;j<13;j++){
       const a=(j+.5)/13
       end.block(j%2?'#aa713d':'#966338',0,3.198+3.424*a,0,6.86*Math.sqrt(1-a*a),.269,.188)
     }
     spandrel(end,0,2.159,.148,2.103,3.449,2,2)
     end.block('#b2a28b',.136,1.863,.419,.049,.689,.098,'metal')
     for(let k=0;k<3;k++)end.block('#9b6941',0,.14+.145*k,1.117-.365*k,4.58-.338*k,.194,.387)
   }
   for(let j=0;j<24;j++){
     const a=(j+.5)/24*pi-pi/2
     B(j%3?'#64462e':'#775332',Math.sin(a)*3.535,3.214+Math.cos(a)*3.535,0,.486,.211,8.895,'',0,0,-a)
     for(const v of [-4.391,4.391])B('#473323',Math.sin(a)*3.586,3.214+Math.cos(a)*3.586,v,.491,.279,.318,'',0,0,-a)
   }
   for(let [x,z,a] of [[793,1979.75,2.44],[812,1977.76,2.47],[845.73,1971.14,2.37]]){
     const p=make(x,z,a)
     for(let s of [-1,1]){
       const front=p.off(0,s*4.299,s<0?pi:0)
       front.block('#3d3121',0,2.079,.034,.099,3.084,.115)
       front.block('#9b885c',.419,1.793,.132,.051,.647,.093,'metal')
       front.block('#613f29',0,4.659,.088,1.477,.068,.11)
       front.block('#382c21',0,5.744,.055,1.902,.121,.343)
     }
     p.block('#422f20',0,7.946,0,.323,.227,9.063)
     p.block('#87755c',-1.116,.52,4.694,.514,.087,.881,'metal')
   }
 }
 // 180–185. Lake-facing room spans the lower promenade on slim piers.
 // Retain a generous open pass behind it and a continuous rim to the water.
 {
   shell(1014.275,2220.697,16.414,22.919,6.995,ivory,5.265)
   for(let x of [1008.633,1017.686])for(let z of [2211.663,2229.617]){
     box('#535a58',x,2.679,z,.739,5.359,.767)
     wall(x,z,.739,.767,5.377)
   }
   const ext=make(1006.068,2220.697,W)
   spandrel(ext,0,8.773,.237,19.743,4.832,9,2)
   ext.block('#dddcd2',0,11.57,.471,23.437,1.259,1.08)
   for(let s of [-1,1]){
     const side=make(1014.275,2220.697+s*11.482,s>0?0:pi)
     spandrel(side,0,8.825,.263,14.051,4.73,6,2)
     side.block('#cccfc7',0,11.649,.37,16.814,1.193,.914)
   }
   for(let j=0;j<8;j++)box('#a0a5a4',1014.4,12.693,2212.282+2.364*j,14,.174,.097)
   for(let s of [-1,1]){
     const p=make(1031.62+s*3.588,2200.11,s*E)
     p.block('#565956',0,5.337,.133,68.011,.33,.534,'metal')
     p.block('#e6e2d8',0,6.486,.164,68.618,.303,.596)
     for(let j=0;j<11;j++)p.block('#817f78',-30.94+j*6.187,5.391,.296,.645,.642,.64)
   }
   for(let [x,z,w,d,stories]of [[1057,2155,64,25,5],[1120.8,2154,63.45,22.91,4],[1088.6,2243.92,98.28,21.76,4]]){
     for(let s of [-1,1]){
       const p=make(x,z+s*d/2,s<0?N:S),h=5.34*stories
       p.block('#565654',0,h-.6,1.267,w+3.251,.223,1.873,'metal')
       p.block('#403f3e',0,h-5.317,.412,w+.728,.194,.914,'metal')
       for(let j=-6;j<=6;j++)p.block('#696861',j*w/13,h-.784,1.224,.175,.422,1.828,'metal')
       for(let k of [-1,1])pipe(p,k*(w/2-1.083),h-1.147,.636)
     }
   }
   const north=make(1057,2142.5,N)
   canopy(north,-18.479,4.854,.81,17.477,3.657)
   for(let s of [-1,1])edgeRail(north,-18.48+7.29*s,2.161,3.21,.571,1.956)
   const south=make(1088.6,2254.8,S)
   canopy(south,2,4.816,.776,19.7,4.437)
   for(let s of [-1,1])edgeRail(south,2+s*9.054,2.016,3.272,.672,2.212)
   // 2017 school report, east portico and the three separate rooflights.
   // Their footprint and relative positions are from the plans. Depths
   // and the choice of stone / bronze are inferred from the other wings.
   const east=make(1150.655,2191.213,E)
   const arcade=east.off(0,.768)
   arcade.block('#423d36',0,7.52,3.971,33.21,.674,9.221)
   arcade.block('#7b7367',0,7.917,4.041,33.713,.132,9.521)
   arcade.block('#3d3733',0,7.193,4.153,33.12,.245,9.348)
   hip(1155.324,2191.213,8.192,30.77,8.031,1.461,'#544e45',E)
   for(let k=-6;k<=6;k++){
     const u=2.571*k
     arcade.block('#61574c',u,6.998,4.282,.261,.476,8.828)
     arcade.block('#a49c8d',u,7.89,8.631,.364,.343,.387)
   }
   for(let i=-4;i<=4;i++)drum('#e7dfc3',1156.45,7.013,2191.213-i*3.316,.497,.132,2)
   for(let k of [-1,1]){
     const t=make(1144.353,2191.213+k*8.478)
     t.block('#787368',0,15.272,0,2.926,.18,8.476)
     for(let i=-4;i<=4;i++)t.block(ash,0,15.52,i*.927,3.449,.241,.112,'metal')
     for(let s of [-1,1])for(let j of [-1,1])t.block(steel,s*1.304,14.691,j*3.851,.128,1.673,.128,'metal')
   }
   for(const s of [-1,1]){
     for(let u of [6.145,13.491]){
       const a=arcade.off(s*u,5.667)
       a.block(ivory,0,3.988,0,1.109,6.532,1.153)
       a.block('#757873',0,.924,0,1.263,.586,1.334)
       a.block('#4e4b45',0,6.833,0,1.283,.542,1.374)
       a.hit(0,0,1.14,1.192,7.233)
     }
     arcade.bar('#716f69',s*13.455,1.528,4.859,s*15.804,1.107,7.866,.087)
     for(let i=0;i<3;i++)arcade.block(steel,s*(13.455+i*1.175),1.037-i*.217,4.859+1.503*i,.082,1.022,.082,'metal')
     pipe(east,s*17.739,14.146,.854)
   }
   // A shallow arc of separate stone treads flares out toward the approach.
   arcade.block('#b7b4ad',0,.418,3.28,29.181,.705,6.926)
   for(let i=-6;i<=6;i++){
     const a=i*.077,p=arcade.off(Math.sin(a)*25.818,6.428+Math.cos(a)*25.818-25.424,a)
     for(let j=0;j<5;j++){
       const top=.75-j*.137
       p.block(j%2?'#c9c5bc':'#bbb9b0',0,top/2+.021,-.585+j*.471,2.134+j*.044,top,.495)
       p.block('#938f86',0,top-.014,-.363+j*.471,2.134+j*.044,.048,.063)
     }
   }
   // Glazed ridge strips on the hipped north and south roofs.
   for(const [x,z,y,w,n]of [[1057,2155,29.893,31.933,11],[1119.664,2154,24.257,35.528,12],[1070.624,2243.92,24.71,24.36,8],[1101.774,2243.92,24.71,26.166,9]]){
     const p=make(x,z)
     p.block('#544e46',0,y-.2,0,w+.637,.97,4.748)
     for(let s of [-1,1]){
       p.block('#6b858f',0,y+.292,s*1.119,w,.108,2.391,'glass',0,s*.199)
       for(let k=0;k<=n;k++)p.block('#747870',w*(k/n-.5),y+.437,s*1.143,.121,.217,2.473,'metal',0,s*.199)
     }
     p.block(steel,0,y+.778,0,w+.342,.192,.246,'metal')
   }
   // Timber-lined overhangs of the sheltered court.
   for(let [x,z,q,w]of [[1084,2167.498,S,84.38],[1086,2233.041,N,79.8],[1131.848,2200,W,63.93]]){
     const p=make(x,z,q)
     p.block('#737673',0,4.973,2.414,w,.411,4.43)
     p.block('#684c38',0,4.697,2.313,w,.144,4.217)
     const n=Math.round(w/6.273)
     for(let j=0;j<=n;j++){
       const u=(j/n-.5)*w
       p.block(ivory,u,2.43,4.039,.396,4.86,.421)
       p.hit(u,4.039,.423,.456,4.739)
       p.block('#464841',u,.318,4.041,.551,.639,.527)
       p.block('#916545',u,4.446,2.473,.196,.35,4.278)
     }
     p.block('#b4ac9e',0,.086,2.481,w,.159,4.891)
   }
   // Ground-floor plan shows a circular court with a narrow west path.
   // Keep the walk open from the covered west arcade to the east entrance.
   const cx=1112.73,cz=2199.826
   drum('#9a9286',cx,.076,cz,16.157,.149)
   drum('#c5c3b9',cx,.125,cz,15.013,.094)
   drum('#afaa9c',cx,.168,cz,4.398,.063)
   pad(1071.834,cz,71.601,4.674,'#c0b9ac',.141)
   pad(1084.5,cz,1.674,57.918,'#a7a597',.127)
   pad(1124.112,2191.213,10.513,3.752,'#b2b0a5',.145)
   pad(1120.171,2194.916,3.212,10.736,'#b2b0a5',.137)
   for(let i=-4;i<=4;i++)pad(1070.528+6.998*i,cz,.103,4.679,'#8d8c83',.153)
   for(let s of [-1,1]){
     hedge(1061.356,cz+s*4.129,26.277,1.78)
     hedge(1094.857,cz+s*4.129,12.799,1.67)
     for(let x of [1059.112,1095.89]){
       const p=make(x,cz+s*2.914,s<0?S:N)
       for(let u of [-1.314,1.314])p.block(steel,u,.385,0,.208,.782,.933)
       for(let i=-2;i<=2;i++)p.block('#8c6543',0,.835,i*.19,3.482,.153,.144)
     }
   }
 }

 // 186–190. The construction-office aerial resolves a ring, a half-round
 // room and a covered bridge, not the solid rectangular roof on the old map.
 {
   const p=make(422.36,2425)
   p.block('#838e90',0,10.431,0,45.62,9.806,18.726)
   p.hit(0,0,45.62,18.726,15.497,5.419)
   for(let y of [5.424,10.281,15.338])p.block(ash,0,y,0,45.911,.543,19.018)
   for(let s of [-1,1]){
     const a=p.off(0,s*9.384,s<0?pi:0)
     for(let i=0;i<2;i++)spandrel(a,0,8.05+4.83*i,.102,44.262,3.272,19)
     for(let i=-3;i<=3;i++){
       a.block(ivory,i*6.366,10.33,.531,.411,10.492,.812)
       if(i===-2||i===2){
         a.block(ash,i*6.366,2.772,-.414,.616,5.538,.679)
         a.hit(i*6.366,-.414,.616,.679,5.51)
       }
     }
   }
   // Ten-metre-deep curved bay protrudes into the court. Segment collisions
   // leave the crescent around it accessible to the character.
   drum('#a9afad',458.131,7.835,2425,19.036,15.645)
   drum('#6f7b80',458.131,15.841,2425,19.867,.437,2)
   for(let j=-8;j<=8;j++){
     const f=make(458.131,2425,E+j*pi/17)
     for(let k=0;k<3;k++){
       f.block(k%2?'#3c5565':'#486274',0,3.06+k*5.115,9.531,1.738,3.376,.228,'glass')
       f.block(light,0,.751+k*5.115,9.548,1.817,1.383,.396)
     }
     f.block(steel,-.821,7.843,9.671,.116,15.323,.226,'metal')
     f.hit(0,7.746,1.751,3.794,15.96)
   }
   wall(460.19,2425,10.46,12.01,15.96)
   for(let [x,z,q,len] of [[478.194,2408.71,S,40.612],[478.194,2441.29,N,40.612],[498.47,2425,W,32.438],[457.971,2425,E,32.438]]){
     const f=make(x,z,q),n=Math.round(len/3.653)
     for(let j=0;j<n;j++)for(let k=0;k<3;k++){
       f.win(len*((j+.5)/n-.5),3.472+k*5.17,.114,2.148,3.527)
     }
     for(let j=0;j<4;j++)f.block('#bfc1be',0,1.061+j*5.149,.264,len+.11,.312,.677)
   }
   pad(482.524,2425,30.96,31.916,'#b9b9ad')
   for(let j of [-1,1]){
     hedge(482.764,2425+j*10.691,16.941,1.566)
     trees.push({x:482.73,z:2425+j*10.815,h:7.07,style:1})
   }
   const face=make(526.154,2425,E)
   for(let s of [-1,1]){
     edgeRail(face,s*17.593,3.563,5.842,.861,2.198)
     const t=make(526.66,2425+s*53.18,s<0?pi:0)
     const side=t.off(-s*41.277,0,-s*E)
     for(let i=0;i<3;i++)for(let j=-1;j<=1;j++)side.win(j*4.36,2.844+i*4.942,0,2.343,2.623)
     const edge=make(534.85,2425+s*53.18,E)
     canopy(edge,1.851*s,4.654,.839,8.864,2.218,5)
     spandrel(edge,1.851*s,2.188,.576,6.758,4.184,4,2)
     for(let i of [-1,1])pipe(edge,7.184*i,14.914,.582)
     const z=s<0?2355.7:2495.7
     const g=make(462.03,z)
     for(let i of [-1,1]){
       vents(g,34.691*i,15.454,1.361,5)
       const n=g.off(0,i*9.043,i<0?N:S)
       for(let j of [-67.612,67.612])pipe(n,j,15.503,.78)
       for(let j=-6;j<=6;j+=3)n.block('#a5aaa8',j*9.273,15.717,.322,.739,.959,1.027)
     }
     for(let j=0;j<14;j++)g.block('#adb1b0',-67.071+j*10.338,15.681,0,.172,.129,17.776,'metal')
     // The two wings have a tall, deeply shadowed opening on the inner face.
     const inner=make(465.84,z-s*8.99,s<0?S:N)
     spandrel(inner,0,8.063,.812,17.71,12.912,8,6)
     canopy(inner,0,4.891,1.211,12.603,4.295)
   }
   const west=make(390,2427,W)
   for(let j=-2;j<=2;j++)vents(west,j*23.456,16.817,.743,3)
   for(let j=-5;j<=5;j++)west.block('#aaaead',j*11.642,16.879,0,.135,.167,17.632,'metal')
 }
 // 191–193. Roof valley, joints, vents and localized machinery access.
 {
   const high=make(570.5,2568.75)
   for(let s of [-1,1]){
     high.block('#748187',64.917,20.883,s*9.984,207.743,.348,.686,'metal')
     const f=high.off(0,s*10.773,s<0?pi:0)
     for(let j=-8;j<=8;j++){
       if(s>0)continue
       const x=18.081*j+4.392
       const h=x>39.5?26.921:20.217
       f.block('#9caaaf',x,h/2,.889,.294,h,.302,'metal')
       for(let k of [1.037,7.372,13.717,h-.213])f.block('#697579',x,k,.951,.396,.123,.317,'metal')
     }
   }
   const rear=make(466,2623.715,0)
   for(let s of [-1]){
     grate(rear,s*53.669,22.818,.728,10.653,3.038,11)
     pipe(rear,s*61.115,26.226,.932)
     rear.block('#576067',s*33.481,5.121,.829,13.912,10.242,.493,'metal')
     for(let j=0;j<16;j++)rear.block('#889395',s*33.481,.599+j*.584,1.218,13.494,.527,.311,'metal')
     rear.block('#b4b7b5',s*33.481,10.346,2.521,14.784,.456,4.621,'metal')
     for(let a of [-1,1])rear.bar(steel,s*33.481+a*6.19,13.59,.321,s*33.481+a*6.19,10.621,4.409,.133)
   }
 }
 // 194. Grey tiled lintel; the school team portrait shows a suspended black
 // egg-crate grille beneath it, discrete letters and a yellow nosing strip.
 {
   const f=make(526,2705.345,N),b=make(526,2726.655,S)
   for(let s of [-1,1]){
     for(let k=0;k<3;k++){
       const u=s*(15.013+6.94*k)
       f.block('#818c94',u,19.047,.391,.173,1.596,.469)
       f.block('#adb1b3',u,20.521,.393,5.182,.469,.64)
       f.win(u,3.288,.518,1.273,.919,'#f2f4f5','cooler')
     }
     pipe(f,s*33.411,20.367,.887)
     grate(b,s*28.491,17.321,1.342,3.848,2.184,8)
   }
   const roof=make(526,2716)
   vents(roof,15.478,20.618,1.166,4)
   roof.block(ash,-17.563,21.627,1.741,7.952,2.055,6.453)
   roof.block(light,-17.563,22.772,1.741,8.284,.244,6.731)
   grate(roof,-17.563,21.593,5.031,4.294,1.364,5)
 }
 // 195 and 196–199. Recessed lobby and the separate two-storey complex
 // with a small service wing inside the quadrangle, seen in the aerial.
 {
   const f=make(455,2775.78)
   for(let s of [-1,1]){
     for(let i=0;i<9;i++){
       const u=s*(14.096+i*7.066)
       f.block('#263f50',u,4.379,1.087,5.031,.496,.214,'glass')
       f.block('#71828d',u,4.729,1.348,5.479,.137,.679,'metal')
     }
     f.block('#a7a9a4',s*8.228,12.993,3.016,.386,18.281,1.313)
     f.block(steel,s*6.586,13.761,3.126,.107,14.477,1.319,'metal')
     pipe(f,s*77.954,23.21,1.086)
     const p=make(455+s*81.285,2765,s*E)
     p.block(ash,0,23.685,.679,21.77,.741,1.637)
     for(let j=0;j<5;j++)grate(p,-6.179,2.697+j*4.606,.869,2.072,2.407,6)
   }
   for(let z of [2821.64,2943.5]){
     const roof=make(466,z)
     for(let j=-8;j<=8;j++)roof.block('#adb3b4',j*9.241,12.543,0,.194,.171,20.033,'metal')
     for(let x of [-61,-23,20,65])vents(roof,x,12.616,-.916,3)
     const g=make(466,z+(z<2880?10.911:-11.361),z<2880?S:N)
     canopy(g,0,5.047,.848,10.271,3.495,5)
     for(let j of [-1,1]){
       spandrel(g,j*46.351,6.651,.586,5.917,8.714,3,4)
       pipe(g,j*34.867,12.11,.498)
     }
   }
   // Satellite outline in the courtyard. Its function is not identifiable.
   shell(478.16,2889.72,18.41,20.138,6.758,'#a2a8a9',0,2)
   for(let q of [0,E,pi,-E]){
     const p=make(478.16,2889.72,q),d=Math.abs(Math.cos(q))>.5?10.069:9.205
     for(let k=-2;k<=2;k++)p.win(k*3.227,4.794,d+.086,2.158,1.683)
     if(q===E)spandrel(p,0,1.92,d+.316,6.11,3.59,4)
     p.block(steel,0,6.878,d+.227,18.834,.342,.659,'metal')
   }
   const lobby=make(546.97,2882.3,E)
   for(let j of [-1,1]){
     lobby.block('#333c46',j*3.585,3.904,3.273,.125,6.463,.245,'metal')
     lobby.bar(steel,j*7.614,10.677,2.932,j*7.614,8.986,7.128,.094)
     edgeRail(lobby,j*9.495,3.213,3.169,.77,2.089)
     const west=make(385.015,2882.26,W)
     grate(west,32.642*j,9.414,.851,6.411,3.136,9)
     canopy(west,23.316*j,4.593,.896,7.738,3.544,5)
   }
   for(let x of [396.26,535.42]){
     const f=make(x+(x<460?11.245:-11.55),2882.26,x<460?E:W)
     for(let j of [-1,1]){
       grate(f,j*34.913,8.413,.773,7.477,3.748,9)
       pipe(f,j*41.065,12.127,.81)
     }
     canopy(f,0,5.193,.748,9.727,3.482,5)
   }
 }

 // 200. Painted lintel with visible service trunking beside the projecting
 // glass doorway. The five existing white/blue boards are kept separate.
 {
   const f=make(650,2673.595,N)
   f.block('#d1d1c5',8.228,3.173,2.302,.169,6.347,.212)
   f.block('#b8bcb6',4.637,6.277,2.382,7.511,.193,.19)
   for(let s of [-1,1]){
     f.block('#b7bebc',s*7.716,7.799,2.573,.138,2.413,.155)
     for(let i=0;i<5;i++)f.block('#7f8889',s*7.716,7.007+i*.384,2.668,.211,.067,.181,'metal')
     const side=make(669+s*41.2,2684.33,s*E)
     grate(side,4.968,12.585,.833,5.123,2.847,11)
     pipe(side,-8.673,16.016,.581)
   }
   const p=make(669,2695.065)
   for(let s of [-1,1])spandrel(p,23.467*s,9.545,.671,10.702,5.623,5,3)
   vents(make(669,2684.33),14.929,16.783,-1.763,5)
 }
 // 201. Long industrial return, paired high lights and dark cap flashing
 // follow the outside view labelled 实验室外部整体环境 in the school brochure.
 {
   const side=make(596.5,2742,W)
   for(let j=-2;j<=1;j++){
     const u=-4.174+j*12.106
     if(j===-2)continue
     side.block('#a7afb5',u,13.126,1.629,10.98,7.834,.725,'metal')
     for(let i of [-1,1])spandrel(side,u+i*2.23,13.691,2.041,3.998,2.114,3)
     side.block('#8d999c',u,9.449,1.945,11.13,.416,.658,'metal')
   }
   for(let j of [-1,1]){
     const s=make(619,2742+j*40.275,j<0?N:S)
     grate(s,j*15.656,16.541,1.477,7.641,2.097,8)
     s.block('#647379',0,19.96,.741,45.993,.312,1.342,'metal')
   }
   const roof=make(619,2742)
   for(let s of [-1,1]){
     roof.block(steel,s*18.726,19.994,0,.517,.454,78.716,'metal')
     roof.block('#a4b0b3',s*19.267,20.217,0,.263,.208,78.634,'metal')
   }
   for(let j=-5;j<=5;j++)roof.block('#a2abae',0,19.887,6.938*j,44.291,.166,.284,'metal')
 }
 // 202. Utility wing inferred from the jogged outline. No entrance photo
 // establishes its colour or signage. Keep the extra details utilitarian.
 {
   const west=make(584.8,2911.7,W)
   for(let j of [-1,1]){
     const u=j*18.45
     grate(west,u,11.826,.911,7.116,3.487,9)
     west.block(ash,u,14.084,1.311,7.667,.293,2.714,'metal')
     pipe(west,j*28.718,17.483,.731)
   }
   const f=make(610.932,2901.61,E)
   f.block('#8b9696',0,12.956,0,19.817,.327,1.17,'metal')
   for(let j=-3;j<=3;j++)f.block(steel,j*2.873,13.377,-3.754,.131,.239,7.441,'metal')
   const g=make(599.62,2862.0225,N)
   for(let s of [-1,1])edgeRail(g,s*4.111,1.179,2.811,.448,1.876)
 }
 // 203. The orthophoto continues well past the old east gable. Distinguish
 // the lower connector, regular high-level openings and light end bay.
 {
   shell(909.43,2694.265,20.836,19.882,11.53,'#a8b0b1',0,2)
   shell(939.417,2695.362,39.387,23.734,15.452,'#a9aeb1',0,2)
   shell(966.238,2696.46,14.389,24.742,13.681,'#c1c2be',0,2)
   for(let s of [-1,1]){
     const q=s<0?N:S
     for(let [x,z,w,d,h,n] of [[909.43,2694.265,20.836,19.882,11.53,5],[939.417,2695.362,39.387,23.734,15.452,9],[966.238,2696.46,14.389,24.742,13.681,3]]){
       const f=make(x,z+s*d/2,q)
       for(let k=0;k<n;k++){
         const u=w*((k+.5)/n-.5)
         f.win(u,h-3.877,.104,2.644,2.327,k%2?'#c6d0d4':'#adbaca')
         f.win(u,3.838,.127,2.481,1.348)
         f.block(ash,u-w/n*.46,h/2,.431,.187,h,.604,'metal')
       }
       f.block('#65767c',0,h-.229,.713,w+.531,.433,1.382,'metal')
       f.block(steel,0,1.46,.286,w,.159,.514,'metal')
       pipe(f,w*.5-.891,h-.132,.693)
     }
   }
   const end=make(973.432,2696.46,E)
   grate(end,0,10.789,.587,15.026,2.481,8)
   end.block(ink,0,3.314,.112,9.711,6.61,.237)
   for(let i=0;i<11;i++)end.block('#848f96',0,.372+i*.585,.323,9.474,.529,.267,'metal')
   canopy(end,0,7.133,.797,10.912,3.237,5)
   pad(980.934,2696.46,13.327,17.883)
   const air=make(939.417,2695.362)
   vents(air,-9.247,15.859,3.196,4)
   for(let i=-2;i<=2;i++)air.block('#c0c5c4',7.026*i,15.879,0,.25,.224,22.473,'metal')
   const entrance=make(824,2676.065,N)
   for(let s of [-1,1]){
     entrance.block('#939c9f',s*8.692,10.323,7.271,.135,10.741,.367,'metal')
     edgeRail(entrance,s*10.288,5.363,2.932,.568,1.938)
   }
 }
}
