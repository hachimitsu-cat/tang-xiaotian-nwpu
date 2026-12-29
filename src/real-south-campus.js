import {southFrame} from './real-south-parts.js'
export function campusDetail(kit,site,trees){
 const make=southFrame(kit),pi=Math.PI,E=pi/2,ash='#a4acaf',light='#c1c9ca',steel='#52626d',alum='#81919c',ink='#303d48',glass='#3d6071',brick='#5e6064'

 // Secondary elements shared by the four academic precincts.
 function screen(f,x,y,v,w,h,n=10,deep=.15){
   f.block(ink,x,y,v,w,h,.164)
   for(let j=0;j<n;j++)f.block(alum,x,y+h*((j+.5)/n-.5),v+deep*.5+.087,w-.083,h/n*.405,deep,'metal',0,-.349)
 }
 function drip(f,x,v,h){
   f.block(steel,x,h/2,v,.158,h,.159,'metal')
   for(let j=1;j<h;j+=4.23)f.block('#a2a7a5',x,j,v,.265,.143,.26,'metal')
   f.bar(steel,x,.379,v,x,.219,v+.456,.211)
 }
 function grid(f,u,y,v,w,h,n,m){
   for(let j=1;j<n;j++)f.block(steel,u+w*(j/n-.5),y,v,.098,h,.128,'metal')
   for(let j=1;j<m;j++)f.block(ink,u,y+h*(j/m-.5),v,w,.109,.147,'metal')
 }
 function handrail(f,u,v,h,d,drop){
   f.bar(light,u,h,v,u,h-drop,v+d,.091)
   for(let j=0;j<=3;j++)f.block(ash,u,h-.677-drop*j/3,v+d*j/3,.067,1.356,.067,'metal')
   f.bar(steel,u,h-.687,v,u,h-drop-.687,v+d,.072)
 }
 function portico(f,u,v,w,h,d,count){
   f.block('#a19f96',u,h,v+d/2,w+.431,.457,d+.557)
   f.block(steel,u,h-.263,v+d/2,w+.159,.135,d+.241,'metal')
   for(let j=0;j<=count;j++){
     let x=u+w*(j/count-.5)
     f.block(light,x,h/2,v+d-.561,.432,h,.49)
     f.hit(x,v+d-.561,.483,.522,h-.231)
     f.block(steel,x,.416,v+d-.561,.574,.832,.617)
     f.block('#586874',x,h-.447,v+d/2,.134,.259,d-.191,'metal')
     if(j<count)f.block('#eae4cf',x+w*.5/count,h-.349,v+d/2,1.417,.126,.583)
   }
 }
 // 150–153. The lake photo shows pale outriggers on a slate facade, indoor
 // condenser brackets between the glazing, ventilated stair ends and aerials.
 for(let [x,z,q,w] of [[1426,1552.5,pi,99],[1426,1641.5,0,99]]){
   const f=make(x,z,q),B=f.block
   for(let j=-4;j<=4;j++){
     const u=j*9.9
     if(q===0&&Math.abs(j)<2)continue
     B('#405565',u,31.055,.398,9.849,1.998,1.126)
     for(let k=0;k<6;k++){
       const y=k*5.23
       B('#546475',u,y+.879,.243,8.953,.761,.317)
       B('#53636b',u,y+1.331,.388,9.03,.126,.603,'metal')
       if(k%2===0&&k>0||((j*7+k*11)%4===1)){
         const a=u+3.205
         f.win(a,y+1.625,.549,1.423,1.071,'#d4d6d5','cooler')
         B(steel,a,y+1.017,.717,1.551,.129,.76,'metal')
         B('#a9b0b0',a+.749,y+1.719,.626,.075,1.336,.081,'metal')
       }
     }
     const a=u-4.926
     B('#92a4b1',a,15.61,.82,.936,31.224,.449,'metal')
     B('#415163',a+.492,15.611,.799,.164,31.214,.508)
     for(let k=1;k<7;k++)B('#2d4760',a,k*5.179,.994,.978,.197,.214,'metal')
     if(j%2===0)drip(f,a+.784,.719,30.925)
   }
   for(let j=0;j<9;j++)B('#798791',-42+j*10.38,32.562,-2.178,1.352,.586,1.37,'metal')
 }
 {
   const f=make(1376.5,1597,-E),B=f.block
   // Recessed glazing, low solid parapet, copper-coloured guard panels.
   // Leave the short outside bays free of the opaque grilles.
   const cut=[-23.602,-18.613,-6.224,6.224,18.613,23.602]
   for(let i=0;i<5;i++){
     const a=cut[i],b=cut[i+1],w=b-a-1.02,m=(a+b)/2
     for(let j=0;j<(i===0||i===4?6:3);j++){
       const top=28.774-j*5.079,n=(i===0||i===4)?1:3
       if(j===2&&n===3&&i===2)continue
       for(let q=0;q<n;q++)f.win(m+w*((q+.5)/n-.5),top-1.498,.035,w/n-.153,2.827,(q+i+j)%4?'#c1c3bd':'#939995')
       B(steel,m,top-2.278,1.209,w,.131,.232,'metal')
       for(let q=0;q<=n;q++)B(ash,m+w*(q/n-.5),top-3.011,1.172,.079,1.484,.11,'metal')
       B('#908368',m,top-3.067,1.145,w*.71,1.264,.085,'metal')
       for(let q=-n;q<=n;q++)B('#c8b996',m+w*.32*q/n,top-3.059,1.22,.073,1.267,.076,'metal')
       if((i+j)%3===1)f.win(m+w*.319,top-2.861,.509,1.465,1.197,'#c6c6c2','cooler')
     }
   }
   // Paired, shadowed returns on the end tower.
   for(let u of [-35.317,35.317])B('#42515c',u,15.568,1.113,.131,30.987,.11)
   B('#4b5c6b',0,31.983,.593,68.551,.166,1.23,'metal')
   const e=make(1475.5,1597,E)
   e.block('#4d6271',0,25.83,.741,49.728,2.118,1.267)
   for(let i=-2;i<=2;i++){
     e.block(ash,i*9.743,14.61,.845,.614,21.476,.69,'metal')
     e.block(ink,i*9.743+.337,14.61,.834,.069,21.472,.724)
   }
 }
 for(const s of [-1,1]){
   const side=make(1426,1597+24.5*s,s===1?pi:0)
   for(let j of [-1,1])drip(side,j*25.95,.468,30.823)
   if(s===1)portico(side,0,1,38.18,5.064,5.068,6)
   else{
     for(let j=-2;j<=2;j++)screen(side,j*8.12,2.568,.623,4.381,2.79)
     portico(side,0,.764,15.66,4.887,3.284,3)
   }
 }
 const phy=make(1426,1641.5)
 grid(phy,0,5.121,4.278,31.789,8.772,18,4)
 // Metal egg-crate soffit, recessed door lights and the narrow side vents.
 phy.block(ink,0,9.272,5.72,35.652,.113,3.484,'metal')
 for(let i=-29;i<=29;i++)phy.block('#757977',i*.594,9.187,5.816,.053,.13,3.351,'metal')
 for(let i=0;i<=5;i++)phy.block('#8d938e',0,9.188,4.46+.553*i,35.578,.131,.06,'metal')
 for(let i of [-1,1]){
   handrail(phy,i*14.956,5.593,2.438,3.298,1.092)
   phy.win(i*12.88,7.864,4.507,3.738,1.437,'#babcb9','louver')
   phy.block('#d5d7cc',i*6.995,9.069,5.327,.588,.174,.636)
   for(let k=0;k<6;k++)phy.block('#5b666d',i*(11.736+k*.458),4.019,4.471,.084,5.917,.119,'metal')
   phy.block(ink,i*12.94,6.908,4.583,4.121,.199,.801,'metal')
 }
 // 154. Recessed chemistry entry. The return grilles and the perforated
 // soffit are visible above the handrail in the plaque unveiling photo.
 {
   const f=make(1521,1624),B=f.block
   B('#28363c',0,8.207,3.674,26.229,.276,4.087,'metal')
   for(let k=-21;k<=21;k++)B('#4e5a60',k*.599,8.031,3.676,.059,.084,3.963,'metal')
   for(let k=0;k<7;k++)B('#6c7275',0,8.02,1.819+k*.595,25.69,.067,.058,'metal')
   for(const s of [-1,1]){
     B('#dedac3',s*6.82,7.979,3.81,.58,.14,.58)
     screen(f,s*10.817,7.313,2.291,2.99,1.077,6)
     handrail(f,s*12.093,5.631,2.368,3.354,1.14)
     drip(f,s*31.687,.597,25.914)
   }
   for(let k=0;k<18;k++)B('#707977',-11.883+k*.496,4.115,2.125,.046,6.638,.114,'metal')
   for(let y of [1.37,4.12,6.853])B(steel,-7.664,y,2.159,8.762,.118,.153,'metal')
   // A service balcony at the rear opens toward the laboratory yard.
   const p=make(1521,1584,pi)
   portico(p,0,.629,25.52,5.32,4.836,5)
   for(let j of [-1,1]){
     screen(p,j*21.08,3.27,.687,8.13,4.017,17)
     const t=make(1521+j*35.5,1604,j*E)
     for(let k=0;k<4;k++){
       screen(t,-14.122,k*5.23+7.37,.721,4.213,2.475,7)
       t.win(12.711,k*5.23+6.386,.539,1.827,1.023,'#e0ded7','cooler')
     }
     t.block('#abb0ae',-17.17,13.745,.853,.338,27.49,1.064)
   }
 }
 // 155–158. Shadowed fifth-storey clerestories under broad hipped roofs.
 // The narrow gold band, granite returns and low grille distinguish the
 // public lobby from the guest-room wings.
 {
   for(let z of [1743.5,1880.5])for(let s of [-1,1]){
     const f=make(1492,z+s*10,s<0?pi:0)
     for(let j=-14;j<=14;j++)f.block(ink,j*4.038,19.817,.527,.158,3.406,.319,'metal')
     for(let j of [18.234,21.349])f.block(ink,0,j,.675,116.496,.207,.697,'metal')
     f.block('#343943',0,21.371,1.155,119.243,.269,2.081,'metal')
     if((z<1800&&s===1)||(z>1800&&s===-1)){
       portico(f,0,.382,71.182,4.704,3.757,10)
       for(let j=0;j<8;j++)site(1492,z+s*10,s<0?pi:0).bed(-32.712+j*9.281,7.438,6.641,2.568,3)
     }
   }
   const east=make(1550,1812,E)
   for(let s of [-1,1]){
     drip(east,s*48.673,.552,19.48)
     screen(east,s*45.038,2.744,.51,4.323,2.74)
     east.block('#414e54',s*20.43,9.181,.67,5.348,17.946,.921,'glass')
     grid(east,s*20.43,9.181,1.17,5.29,17.942,3,8)
   }
   const lobby=make(1434,1812,-E),B=lobby.block
   grid(lobby,.055,5.619,.148,69.65,8.57,29,3)
   // Flanking masonry walls and the small hotel inscription, visible in
   // the 2025 university forum photograph. The lettering is understated.
   for(let s of [-1,1]){
     for(let k=0;k<=6;k++)B('#a9a99f',-6.36+s*13.991,1.05+k*1.378,5.424,5.792,.042,.079)
     B('#a0a19a',-6.36+s*12.189,5.073,5.419,.052,9.939,.081)
     handrail(lobby,-6.36+s*10.111,7.984,2.007,5.938,.531)
   }
   lobby.label('南山苑',7.589,5.338,5.518,3.158,.644,'#7d5b42')
   lobby.label('西北工业大学国际学术交流中心',7.569,4.749,5.487,5.332,.317,'#745843')
   for(let s of [-1,1])B('#896d55',7.569+s*.463,6.027,5.534,1.261,.131,.089,'metal',0,0,-s*.255)
   B('#886746',7.559,5.857,5.552,3.293,.097,.087,'metal')
   for(let i=-3;i<=3;i++)B('#6a5f51',-6.36+i*1.527,9.42,12.776,.149,.204,1.232,'metal')
   for(let u of [-28.01,24.55])for(let j=0;j<=4;j++)B('#474c4a',u+j*1.851,5.011,.314,.076,8.381,.111,'metal')
   // The west ends are pierced by paired four-hole vents. Subdivide the
   // central stair strips and the shadow lines below the projecting cap.
   for(let z of [1743.5,1880.5]){
     const end=make(1434,z,-E)
     grid(end,0,10.091,1.021,4.737,13.851,3,7)
     grid(end,0,19.642,.699,19.988,3.359,9,1)
     end.block('#383e43',0,18.043,.693,20.933,.176,.849)
     for(let j=-4;j<=4;j++){
       end.block('#49463e',j*2.189,21.342,1.132,.187,.214,2.368)
       end.block(steel,j*2.189,18.078,.771,.132,.336,.473,'metal')
     }
     for(let i of [-1,1]){
       drip(end,i*9.291,.862,17.98)
       for(let k=0;k<3;k++)for(let h of [6.28,7.31])for(let u of [6.83,7.93]){
         end.block('#495660',i*u,h+k*4.36,.952,.639,.646,.116,'glass')
         end.block('#b7b6b0',i*u,h-.361+k*4.36,1.059,.712,.109,.312)
       }
     }
   }
   for(let z of [1765,1859]){
     const f=make(1436,z,-E)
     f.block('#334656',0,5.338,.818,22.911,8.13,.51,'glass')
     grid(f,0,5.331,1.156,22.927,8.166,11,3)
     f.block('#625c53',0,10.147,1.137,23.141,.597,2.966)
     f.block('#a9aaa1',0,10.503,1.028,23.119,.145,3.274)
     for(let s of [-1,1])f.block('#cbc9bf',s*11.279,5.087,.726,.709,10.132,1.396)
   }
   for(let s of [-1,1]){
     B('#796955',4.641+s*9.118,1.831,18.973,.201,3.266,.248,'metal')
     B('#c7c5bd',4.65+s*10.13,.55,18.081,2.214,.756,3.095)
   }
   const back=make(1455.91,1812,E)
   back.block('#2a4451',0,5.336,.172,64.751,9.121,.627,'glass')
   grid(back,0,5.311,.616,64.566,9.07,23,4)
   portico(back,0,.761,65.071,4.738,3.897,9)
   for(let i=0;i<4;i++)site(1455.91,1812,E).bed(-25.652+17.305*i,9.243,11.29,3.41,5)
   for(let z of [1779,1843])for(let x of [1474,1514])trees.push({x,z,h:7.83+(z%3),style:1})
 }
 // 159–166. The north compound is based on the published design and roof
 // outline. Only the southern L-shaped return has a matched construction view.
 for(const [x,z,q,w] of [[819,1582.5,pi,28],[736,1650,-E,20],[815,1885.5,0,24]]){
   const f=make(x,z,q),B=f.block
   for(let k=-6;k<=6;k++){
     const a=k*w/13.3
     B(steel,a,6.913,5.219,.102,.094,7.049,'metal')
     B('#c5d3d4',a,15.581,2.263,.096,17.238,.159,'metal')
   }
   for(let side of [-1,1]){
     B('#687e88',side*w*.469,13.941,3.186,.217,26.331,1.713,'metal')
     B(steel,side*w*.489,4.051,6.36,.179,5.015,.265,'metal')
     handrail(f,side*w*.246,3.533,2.13,2.389,.793)
   }
   for(let j=0;j<7;j++)B('#aab1b5',0,25.161+j*.257,4.919,w+.117,.064,.085,'metal')
 }
 // 160. A long louvered return on the western street, behind the projecting
 // stair bay. These are above the pedestrian route, clear of the road line.
 {
   const f=make(736,1669,-E)
   for(let i=-4;i<=4;i++)f.block('#aab2b4',i*2.1,14.342,1.089,.307,22.408,1.461,'metal',-.257)
   f.block(ash,0,25.617,.928,18.558,.593,2.204)
   f.block(steel,0,3.713,1.27,18.577,.274,1.57)
   drip(f,10.317,.768,25.994)
   const nw=make(747.39,1593.71,-3*pi/4)
   for(let i=-3;i<=3;i++)for(let k=0;k<4;k++){
     const u=i*3.36+1.68
     nw.block(ink,u,9.148+4.79*k,.221,2.881,.084,.166,'metal')
     if((i+2*k)%3===0)nw.block('#64818a',u,9.622+4.79*k,.327,2.829,.796,.093,'glass',0,-.246)
   }
 }
 // 161. Recessed north service hatches, truss supports and vent towers.
 {
   const f=make(888,1675,E)
   for(let j=-2;j<=2;j++){
     const x=j*14.394
     screen(f,x,22.843,.973,10.523,3.037,12)
     f.block('#859295',x,20.879,1.27,11.128,.39,2.293,'metal')
     for(let s of [-1,1])f.bar(steel,x+s*4.392,22.623,.714,x+s*4.392,20.967,2.217,.146)
   }
   for(const x of [-36.997,36.997])drip(f,x,1.15,27.912)
   for(let j=0;j<4;j++){
     const z=1644+j*18.328,p=make(864,z)
     for(let s of [-1,1]){
       p.block(ash,s*18.756,29.197,0,3.102,2.984,4.81,'metal')
       screen(p,s*18.756,29.328,2.512,2.619,1.494,5)
       p.block(light,s*18.756,30.854,0,3.431,.354,5.01,'metal')
     }
   }
 }
 // 162–163. Separate sheltered landing and return glazing above the court.
 {
   const f=make(749,1692,-E)
   f.block(ink,0,15.157,.431,10.306,19.257,.822,'glass')
   grid(f,0,15.157,.942,10.301,19.249,5,7)
   for(let j of [-1,1])f.block(ash,j*5.262,13.219,.994,.468,26.143,1.295)
   const g=make(767,1740)
   g.block('#5a6b72',0,6.43,.278,33.112,.592,1.132,'metal')
   for(let j=-1;j<=1;j++){
     screen(g,j*11.423,3.481,.542,9.632,3.687,10)
     g.block(ash,j*11.423,5.71,1.177,10.271,.253,2.162)
   }
   for(let x of [-16.693,16.693])drip(g,x,.668,21.438)
 }
 // South range: parapeted corner roof, large-span hall, high clerestories
 // and the two north-facing returns visible behind the forecourt.
 {
   const f=make(827.9,1873)
   for(let u of [-56.713,28.675,56.04]){
     f.block('#919799',u,27.521,1.742,6.211,2.293,6.876,'metal')
     f.block('#bfc3c2',u,28.819,1.742,6.428,.348,7.198,'metal')
     screen(f,u,27.564,5.223,4.697,1.452,6)
   }
   const west=make(770,1756.5,pi)
   for(let s of [-1,1]){
     west.block('#586a74',s*10.03,13.373,.363,3.586,24.391,.782,'glass')
     grid(west,s*10.03,13.37,.852,3.584,24.282,2,9)
   }
   const hall=make(831.5,1802.5,-E)
   for(let c of [-26.779,27.632]){
     hall.block('#959ea0',c,7.343,.585,26.693,14.689,1.291)
     for(let j=-1;j<=1;j++){
       const u=c+j*7.749
       for(let y of [4.233,10.011]){
         hall.block(ink,u,y,1.293,6.868,2.693,.277)
         hall.block('#546470',u,y,1.479,6.576,2.352,.203,'glass')
         grid(hall,u,y,1.652,6.518,2.351,4,1)
         hall.block(steel,u,y-1.371,1.574,6.98,.139,.792,'metal')
       }
       hall.block('#737e85',u-3.595,6.668,1.624,.643,13.336,1.377)
     }
     for(let j of [-1,1]){
       hall.block('#455261',c+j*12.024,8.024,1.295,1.624,11.38,.25,'glass')
       hall.block('#3e464c',c+j*12.024,8.028,1.542,.175,11.484,.272)
     }
   }
   const roof=make(864,1802.5)
   for(let s of [-1,1]){
     roof.block(steel,-1.73+6.051*s,18.961,-1.56,.212,.573,60.586,'metal')
     roof.block('#7a8584',-1.73+6.371*s,17.854,-1.56,.109,.677,59.812,'glass')
     for(let k=0;k<5;k++){
       roof.block('#b8b9b2',-1.73+12.13*s,16.981,-28.998+k*14.433,10.411,.139,.576,'metal')
       roof.block(ash,-1.73+6.354*s,17.672,-28.998+k*14.433,.356,1.043,.516,'metal')
     }
   }
 }
 // 167–175. Inspection by roof: the west and short central blocks have
 // planted decks with a pale maintenance circuit. The rear has regular
 // narrow windows, with curtain walls only at the circulation joints.
 for(const [x,z,w,d,turf] of [[1042.25,1600,158.5,20,0],[1000,1880,74,20,0],[973,1662.5,20,105,0],[973,1817.5,20,105,0],[1140.5,1659.67,21,84.66,0],[1043,1654,28,60,1],[1016.5,1804,67,21,1],[982,1740,46,50,0],[1114,1703.54,74,29.08,0],[1114,1776.46,74,29.08,0]]){
   const f=make(x,z,w>d?0:E),W=Math.max(w,d)-3,D=Math.min(w,d)-3,y=27.598
   for(let s of [-1,1]){
     f.block(ash,0,y,s*(D/2-1.67),W-3,.168,turf?.687:.28,'metal')
     f.block(ash,s*(W/2-1.61),y,0,turf?.687:.28,.168,D-3,'metal')
   }
   if(!turf){
     const n=Math.ceil((W-3)/10.246)
     for(let j=1;j<n;j++)f.block('#bec4c3',(j/n-.5)*(W-3),y+.017,0,.163,.112,D-3,'metal')
     for(let j=-1;j<=1;j++)f.block('#c7cdcb',0,y+.014,j*D*.25,W-3,.127,.159,'metal')
   }
 }
 // The planted north satellite directly connects to the north teaching wing
 // by a glazed high-level bridge, with an open pedestrian pass below.
 {
   const f=make(1043,1617)
   f.block('#405965',0,10.164,0,5.817,6.188,14.26,'glass')
   f.hit(0,0,5.86,14.26,13.707,6.786)
   for(let y of [6.916,13.381])f.block('#848e95',0,y,0,6.47,.495,14.34,'metal')
   for(let s of [-1,1]){
     const p=f.off(2.987*s,0,E*s)
     grid(p,0,10.152,0,14,6.33,8,2)
     const wing=make(1043+s*14,1654,E*s)
     wing.block('#404f56',4.053,14.238,.253,7.704,24.791,.669)
     wing.block('#496475',4.053,14.166,.671,6.955,23.917,.188,'glass')
     grid(wing,4.053,14.166,.811,6.97,23.934,3,8)
   }
 }
 // Paths and planting beds trace the recessed corners shown in the
 // construction photographs. Keep the central east-west sight line clear.
 for(const s of [-1,1]){
   const z=1740+s*102.142
   for(const [x,d] of [[995,49.94],[1071.752,70.543],[1118.734,71.487]]){
     const f=site(x,z)
     f.B(0xbab7ab,0,.056,0,4.43,.117,d,'paving')
     for(let k of [-1,1])f.B(0x9f9f96,2.217*k,.119,0,.147,.092,d)
   }
   const q=site(1054,z)
   q.B(0xbdb9ae,0,.061,s<0?47.562:-20.831,135.934,.129,4.83,'paving')
   q.B(0xbdb9ae,0,.062,20.432*s,133.412,.133,4.56,'paving')
   for(let j of [-1,1]){
     q.bed(28.24+j*6.447,15.621*s,10.09,2.918,4)
     q.bed(-38.735+j*6.742,s<0?42.759:-16.115,9.822,2.575,4)
   }
   for(let x of [1003,1018,1065,1097,1111])trees.push({x,z:z-24.5*s,h:4.763+1.47*Math.sin(x),style:1})
 }
 // The courtyard-facing rear elevations are visible from the north approach.
 for(const [x,z,q]of [[1064,1610,0],[983,1619,E],[1032,1814.5,0],[1129.983,1643,-E],[962.999,1813,-E],[963,1653,-E]]){
   const f=make(x,z,q)
   f.block(brick,0,13.32,.43,12.864,26.64,1.124)
   f.block('#385264',0,14.163,1.056,9.658,22.156,.258,'glass')
   grid(f,0,14.156,1.259,9.69,22.152,5,9)
   for(let s of [-1,1])f.block(steel,s*5.076,14.2,1.432,.211,22.49,.657,'metal')
   f.block(ink,0,3.02,1.301,10.412,.419,1.107)
 }
 {
   // Mathematics: paired stone piers framed by glass, roof lettering on a
   // narrow metal frame, and three sheltered doors at grade.
   const m=make(1005,1740,E)
   grid(m,0,15.612,5.041,55.826,19.172,29,5)
   for(let x=-14;x<=14;x++){
     const u=x*1.916
     m.block('#26353c',u,5.316,5.754,.071,.438,1.006,'metal')
     if(x%3!==0)continue
     m.block(steel,u+.89,24.997,7.067,.172,.287,4.346,'metal')
     m.block('#dbd8bf',u+.887,24.799,6.937,.58,.098,.553)
   }
   m.block('#2a3c44',0,21.954,5.099,55.799,.081,.159,'metal')
   for(let h of [7.611,11.381,19.096]){
     for(let s of [-1,1])m.block(steel,s*26.448,h,5.061,2.351,.143,.343,'metal')
   }
   for(let i=-3;i<=3;i++)m.block(steel,i*5.607,28.704,9.192,.102,3.192,.132,'metal')
   m.block(ink,0,27.416,9.233,36.539,.196,.383,'metal')
   for(let k=-8;k<=8;k++){
     m.block('#676c6c',k*2.131,27.387,8.801,.123,.132,1.703,'metal')
     m.block('#c7c5b8',k*2.131,27.629,9.116,.279,.263,.489)
   }
   for(let s of [-1,1])for(let i=0;i<6;i++){
     const u=s*13.329
     m.block(steel,u,.523,19.902+5.371*i,.331,1.023,.396,'metal')
     m.block('#dfd6b8',u,.911,19.902+5.371*i,.376,.169,.42)
   }
   const v=make(1151,1740,E)
   // The metal grid is doubled along the long sides. Glass-lined gallery
   // faces and recessed windows are set back from the large outside frames.
   for(let s of [-1,1]){
     v.block(ink,s*20.127,27.056,-17.102,.284,.738,39.229,'metal')
     v.block(steel,s*20.703,26.352,-17.102,.226,.549,39.17,'metal')
     for(let j=0;j<5;j++)v.block(ash,s*20.137,26.144,1.53-j*9.953,.799,.177,.814,'metal')
     const u=s*71.71
     grid(v,u,14.777,6.596,26.47,10.648,11,5)
     for(let i of [-1,1]){
       const p=v.off(u+i*13.755,3.111,E*i)
       p.block('#304f5f',0,14.782,.09,5.457,10.816,.214,'glass')
       grid(p,0,14.764,.288,5.454,10.761,3,5)
     }
     for(let j=-3;j<=3;j++){
       v.block(steel,u+j*4.209,8.594,3.411,.149,.477,6.363,'metal')
       v.block(ash,u+j*4.209,20.74,3.272,.157,.174,5.865,'metal')
     }
     const c=make(1114,1740+s*21.92,s===-1?0:pi)
     grid(c,0,4.539,1.076,72.714,7.817,34,3)
     for(let j=-4;j<=4;j++){
       c.block('#4a5557',j*8.543,9.001,2.087,.418,.467,4.816,'metal')
       c.block('#e4ded0',j*8.543+1.927,8.858,2.239,1.163,.109,.47)
     }
   }
   // East-side spine, terrace planting and the shadow gap beneath the grille.
   for(let s of [-1,1]){
     site(1151,1740,E).bed(33.114*s,11.72,8.339,4.617,4)
     for(let j=0;j<4;j++)trees.push({x:1161.22+j*5.4,z:1740+s*(24.761+j*.801),h:5.214+j%2,style:1})
   }
 }
 {
   // Aerospace C: recessed window heads, diagonal limestone arrises, shadow
   // joints in the portal and a steel frame independent of the lettering.
   const f=make(1136,1603,3*pi/4)
   const rear=f.off(0,-19.264,pi)
   rear.block(brick,0,13.717,.111,26.818,27.33,.563)
   rear.block('#365466',0,14.595,.427,21.954,22.719,.281,'glass')
   grid(rear,0,14.584,.669,21.944,22.713,11,10)
   portico(rear,0,.688,13.87,4.159,3.062,3)
   grid(f,0,5.947,.151,17.883,10.093,8,6)
   for(let j=-6;j<=6;j++){
     const u=j*1.674
     f.block(ink,u,14.456,.13,1.056,.083,.148,'metal')
     f.block('#958979',u,12.873,.168,1.168,.115,.334)
   }
   for(let s of [-1,1]){
     for(let j=0;j<3;j++)for(let k=0;k<2;k++){
       let u=s*(7.31+j*1.64),y=19.458+k*4.87
       f.block(ink,u,y+.413,.146,.859,.071,.182,'metal')
       f.block(ash,u,y-1.48,.184,.965,.097,.314)
     }
     for(let i=0;i<12;i++)f.block('#ac9d89',s*12.644,1.23+i*2.236,-.087,1.493,.039,.109)
     handrail(f,s*9.334,1.812,2.465,3.137,1.162)
     const face=f.off(s*17.877,-2.401)
     for(let j=0;j<5;j++)for(let k=-1;k<=1;k++)face.win(k*2.331,2.921+j*5.253,.087,1.292,2.977,'#b5c3c8')
   }
 }
}
