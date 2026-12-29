// NWPU graduate admissions gallery, photograph captioned 长安校区学院楼.
// The historical fascia is modelled with the current public name.
// Stand-off windows, core, canopies, brise-soleil and perforated corner tower.
import * as T from 'three'
import {textures} from './surfaces.js'
export function policySchool(scene,trees,{box,wall,sign,add,cube,rod,green}){
 const front=797.5,left=1465,X=1547
 const ash='#b8bbbc',bright='#e4e5e2',dark='#535960',mortar='#737675',frame='#44515d'
 const stone=new T.MeshLambertMaterial()
 stone.customProgramCacheKey=()=> 'policy-porcelain'
 stone.onBeforeCompile=s=>{
   s.uniforms.clay={value:textures.masonry}
   s.vertexShader='varying vec3 P;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    P=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
   s.fragmentShader='uniform sampler2D clay; varying vec3 P;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 N=inverseTransformDirection(normal,viewMatrix);
    vec2 u=abs(N.y)>.55 ? P.xz : vec2(abs(N.x)>.6?P.z:P.x,P.y);
    vec2 tile=u/vec2(1.262,.842);
    float near=1.-smoothstep(94.,245.,length(P-cameraPosition));
    vec2 gr=abs(fract(tile)-.5);
    vec2 w=fwidth(tile)*.47+.003;
    vec2 f=smoothstep(.488-w,.488+w,gr);
    float grain=texture2D(clay,u/3.8).r;
    float stains=texture2D(clay,u*vec2(.33,.082)).g;
    float noise=fract(53.66*fract(dot(floor(tile),vec2(.1271,.4182))));
    outgoingLight*=.81+grain*.21+stains*.237+near*(.06*noise-.13*max(f.x,f.y));
    outgoingLight*=.76+.24*smoothstep(.12,2.7,P.y);
    #include <opaque_fragment>`)
 }
 function b(c,x,y,z,w,h,d){add(cube,c,x,y,z,w,h,d,0,0,0,stone)}
 const glazing=['#364756','#3c515f','#30404b','#455a69','#2e404c']
 // The plan reads as an L and a lower east block around a rectangular
 // open well, not a single deep slab. Keep the west portico on the same grid.
 const clear=new T.MeshLambertMaterial()
 clear.customProgramCacheKey=()=> 'policy-glass'
 function body(x,z,w,d,h,c=ash){
   b(c,x,h/2,z,w,h,d)
   wall(x,z,w,d,h+.644)
   b('#9e9d96',x,h+.039,z,w-.263,.123,d-.252)
   for(let s of [-1,1]){
      b(ash,x+s*(w/2-.129),h+.321,z,.275,.635,d)
      b(ash,x,h+.319,z+s*(d/2-.129),w,.635,.275)
      b('#c6c5b9',x+s*(w/2-.132),h+.664,z,.346,.094,d+.071)
      b('#c6c5b9',x,h+.663,z+s*(d/2-.132),w-.29,.094,.346)
   }
 }
 body(1505.752,808.813,79.424,20.607,28.55)
 body(1472.575,828.61,13.071,19.165,28.55)
 body(1568.085,810.519,45.239,7.337,24.89,'#9d9d9a')
 body(1568.085,833.88,45.223,7.735,24.89,'#9d9d9a')
 for(let s of [-1,1])body(1568.081+s*18.397,822.123,8.438,15.915,24.89,'#9d9d9a')
 // Paving and the lower enclosed service bay behind the west lecture wing.
 body(1509.116,838.147,26.118,22.429,11.516,'#8d8c83')
 for(let s of [-1,1]){
    for(let i=0;i<5;i++){
       const z=830.023+i*4.103
       add(cube,'#314655',1509.116+s*13.147,5.887,z,.115,8.147,2.687,0,0,0,clear)
       b('#a4a39d',1509.116+s*13.337,6.248,z+1.64,.641,10.719,.595)
    }
 }
 for(let j=0;j<7;j++){
    const x=1498.106+3.664*j
    add(cube,'#425567',x,5.596,849.418,2.822,8.522,.178,0,0,0,clear)
    b('#b0afa6',x-1.607,5.732,849.753,.459,11.464,1.149)
 }
 for(let x of [1497.317,1519.604]){
    b(ash,x,8.359,822.875,.883,16.732,8.919)
    wall(x,822.875,.883,8.919,16.732)
 }
 b('#adaca2',1508.412,15.924,823.128,22.922,1.14,8.449)
 wall(1508.412,823.128,22.922,8.449,16.49,15.356)
 for(let j=0;j<3;j++){
   let x=1491+j*17.86
   b(ash,x,29.957,814.512,10.385,2.668,6.684)
   b('#b8bab9',x,31.399,814.512,10.899,.337,7.215)
   for(let r=0;r<8;r++)box('#626768',x,29.173+r*.205,810.991,9.44,.087,.18)
 }
 // Short, glazed recesses on the courtyard side.
 for(let k=0;k<4;k++){
   for(let s of [-1,1]){
     const y=3.125+k*5.166
     add(cube,'#425565',1568.081,y,822.135+s*7.749,27.834,3.15,.174,0,0,0,clear)
     for(let i=0;i<8;i++)b('#9b9d9b',1554.482+i*3.706,y,822.131+s*7.579,.154,3.395,.291)
   }
 }
 b('#a7a498',1568.082,.041,822.137,28.611,.096,15.847)
 for(let s of [-1,1]){
   b('#767968',1568.081+s*8.775,.263,822.132,5,.532,8.565)
   b('#697150',1568.081+s*8.775,.597,822.132,4.806,.156,8.346)
   trees.push({x:1568.081+s*8.775,z:822.132,h:6.823,style:2})
 }
 function windows(x,z,w,a,n,h,type){
   const dx=Math.cos(a),dz=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a)
   const part=(c,u,v,t,l,b,d,porcelain=false)=>add(cube,c,x+dx*u+nx*t,v,z+dz*u+nz*t,l,b,d,a,0,0,porcelain?stone:glazing.includes(c)?clear:undefined)
   const pitch=w/n
   part(dark,0,h/2,-.74,w,h,.46)
   part(ash,0,h-1.62,.09,w,3.24,1.87,true)
   part(bright,0,h+.027,.046,w+.17,.174,1.97,true)
   for(let k=0;k<=n;k++)part(ash,(k-n/2)*pitch,h*.449,.13,type?.92:.61,h*.89,1.04,true)
   const dy=(h-3.07)/5
   for(let j=0;j<5;j++){
     let y=j*dy
     part(ash,0,y+.63,.02,w,1.26,1.16,true)
     part('#d2d3cf',0,y+1.225,.156,w,.166,1.426,true)
     part('#767b7c',0,y+.061,.22,w,.132,1.39)
     for(let k=0;k<n;k++){
       let q=(k-(n-1)*.5)*pitch
       part(glazing[(5*k+3*j+k*k)%5],q,y+dy*.58,-.28,pitch-.36,dy*.79,.46)
       part(frame,q,y+dy-.786,.019,pitch-.29,.086,.18)
       for(let s of [-1,1])part('#748595',q+s*pitch*.168,y+dy*.555,-.013,.089,dy*.792,.154)
       if(type===0){
         part(ash,q,y+dy*.58,.051,pitch*.124,dy*.902,.812,true)
         if(j>0){
           part('#354654',q,y+1.31,.761,pitch-.56,.174,.09)
           for(let t=-2;t<=2;t++)part('#48545b',q+t*pitch*.154,y+1.73,.813,.043,.94,.056)
           part('#55636c',q,y+2.18,.811,pitch-.39,.069,.062)
         }
       }else if(type===1){
         part('#b7b9b9',q,y+.77,.41,pitch-.45,1.47,1.45,true)
         if(j>0){
           part('#606c71',q,y+2.158,.755,pitch-.458,.121,.132)
           for(let t of [-1,1])part('#727d80',q+t*pitch*.254,y+1.756,.749,.067,.832,.086)
         }
         if(k%2===j%2){
           part(bright,q-1.54,y+1.747,.312,1.32,.759,.771)
           for(let t=0;t<3;t++)part('#677379',q-1.54,y+1.54+.185*t,.71,1.17,.066,.048)
         }
       }
     }
   }
 }
 windows(1506,front,82,Math.PI,15,28.55,0)
 windows(1568.3,806.3,45.2,Math.PI,8,24.9,0)
 windows(1512.31,819.578,65.958,0,13,28.514,1)
 windows(1568.085,838.412,45.107,0,9,24.92,2)
 windows(1472.469,838.721,13.047,0,3,28.55,1)
 windows(1479.647,828.62,18.945,Math.PI/2,4,28.55,2)
 windows(1544.891,828.548,18.942,-Math.PI/2,4,24.92,2)
 windows(1591,822.22,32,Math.PI/2,5,24.92,2)
 windows(left,818,41.13,-Math.PI/2,6,28.55,1)
 // West portico. Deep frame with an open ground floor and a vertical service tower.
 for(let s of [-1,1]){
   b('#a7a7a3',1464.97,14.11,818+s*19.77,2.95,28.23,2.17)
   b(bright,1465.28,26.97,818+s*10.1,3.76,3.23,20.23)
   b('#9e9e9b',1506+s*39.75,14.24,797.27,3.16,28.5,1.75)
 }
 b(ash,1467.66,14.11,798.64,5.24,28.62,3.94)
 wall(1465.551,798.64,3.884,3.944,28.457)
 for(let k=0;k<4;k++)for(let j=0;j<5;j++){
   box('#304154',1463.48,2.88+j*4.98,798.61+1.59*k,.122,3.93,.771)
   box('#263338',1463.41,4.01+j*4.98,798.61+1.59*k,.09,.12,.784)
 }
 b(bright,1463.05,14.479,816.8,4.84,19.35,8.4)
 for(let j=0;j<4;j++){
   box(dark,1460.53,7.45+j*4.96,820.06,.29,2.99,2.52)
   for(let k=0;k<3;k++)for(let p=0;p<3;p++)
    box('#747779',1460.59,6.05+j*4.94+p*1.16,813.63+k*1.38,.11,.159,.159)
 }
 wall(1463.18,816.8,4.84,8.42,24.17,4.74)
 add(cube,'#485863',1464.61,2.32,816.8,1.41,4.62,15.7,0,0,0,clear)
 wall(1464.61,816.8,1.41,15.7,4.62)
 for(let i=-3;i<=3;i++)box('#939da4',1463.78,2.46,816.8+i*2.12,.224,4.52,.13)
 b('#7a8183',1461.69,4.685,816.8,6.15,.36,17.35)
 for(let k of [-1,1]){
   b('#aeb0ad',1459.33,2.31,816.8+k*7.7,.55,4.68,.53)
   wall(1459.33,816.8+k*7.7,.55,.53,4.68)
   b('#c7b399',1463.51,1.583,816.8+k*.146,.121,1.393,.079)
   b('#555c5d',1462.948,4.213,816.8+k*3.582,1.717,.301,.874)
 }
 b('#722b27',1460.747,4.464,816.8,.273,.342,9.242)
 for(let i=0;i<4;i++)b('#b4b5b0',1458.97+i*.51,.061+i*.122,816.8,5.4-i*.37,.135,19.2)
 for(let j=0;j<5;j++){
  b('#777a79',1474,2.58+j*4.9,796.41,6.2,4.57,.31)
  b(bright,1474,4.67+j*4.9,796.16,6.51,1.06,2.4)
 }
 for(let s of [-1,1])b(ash,1474+3.61*s,13.52,796.59,.94,27.51,2.7)
 for(let [x,z,a,w] of [[1533,796.34,Math.PI,23.28],[1463.05,808.42,-Math.PI/2,20.2]]){
   sign('公共政策与管理学院',x,26.77,z,w,2.44,a,'#844d16',null)
   sign('公共政策与管理学院',x+Math.sin(a)*.076,26.858,z+Math.cos(a)*.076,w,2.44,a,'#edac36',null)
 }
 for(let i=0;i<8;i++){
  let x=1471.66+i*13.67
  trees.push({x,z:784.75,h:10.4+Math.cos(i*5.42)*3.1,style:0})
  for(let a of [-1,1])rod('#76533b',[x+a*1.42,0,784.69],[x,3.95,784.74],.086)
  for(let s of [-1,1]){
    b('#b2b2aa',x,.14,784.75+s*1.62,3.71,.287,.36)
    b('#b2b2aa',x+s*1.718,.14,784.75,.33,.287,3.49)
  }
 }

 // Court with staggered beds, edged in polished stone. Site dimensions estimated.
 const slab=(x,z,w,d,shade='#b6b6b2')=>{
   b(shade,x,.025,z,w,.11,d)
   for(let v=1.46;v<d;v+=1.46)box('#939592',x,.081,z-d*.5+v,w,.008,.037)
   for(let u=1.46;u<w;u+=1.46)box('#969691',x-w*.5+u,.082,z,.04,.006,d)
 }
 slab(1426.7,727.416,15.544,49.713)
 slab(1399.125,764,9.681,9.773)
 slab(1452.99,793,5.83,37.61)
 slab(1453.8,816.83,8.58,15.87)
 slab(1519.7,786.15,128.07,18.8)
 for(let z of [710.12,721.8,733.48,745.16]){
   const x=1425.48
   box('#534237',x,.26,z,7.48,.464,9.26)
   for(let s of [-1,1]){
     b('#6e7479',x+s*3.87,.258,z,.354,.55,9.89)
     b('#75787a',x,.258,z+s*4.77,7.59,.55,.364)
   }
   for(let k=-3;k<=3;k++){
    let q=k*1.025
    for(let j=-4;j<=4;j++){
       const tone=j<-2||j>2?'#562a41':j<0?'#597535':'#a0ac3a'
       green.shrub(x+q,.75+.08*Math.cos(j*k),z+j*1.014,1.58,.94,1.31,tone,j*.34)
    }
   }
   trees.push({x,z,h:8.4+Math.sin(z)*1.42,style:0})
   for(let k of [-1,1])rod('#7e644d',[x+1.48*k,.53,z],[x,3.52,z],.074)
 }
 for(let [x,z] of [[1433.18,739],[1400.22,756.17],[1427.22,768],[1456.13,809.3],[1456.13,825.13]]){
   rod('#484e55',[x,0,z],[x,5.93,z],.14)
   rod('#35393b',[x,0,z],[x,1.18,z],.249)
   b('#34393c',x,5.44,z,.89,.17,.77)
   b('#e3e1ca',x,5.99,z,.661,1.06,.542)
   b('#454849',x,6.58,z,.914,.158,.813)
   b('#363c42',x,6.71,z,.54,.116,.416)
 }
 for(let k=0;k<6;k++){
   for(let z of [748.49,774.97]){
    let x=1381.14+k*3.64
    for(let i=0;i<4;i++)green.shrub(x+i*.91,.58,z,1.39,1.02,1.46,k%2?'#81992b':'#869d2d')
   }
 }
 for(let [x,z] of [[1396,741],[1390,748],[1402,750],[1432,749],[1455,785],[1454,799],[1441,780],[1430,792],[1422,781],[1403,780]]){
   if(x===1441)continue
   trees.push({x,z,h:11.4+Math.cos(x)*2.49,style:0})
   for(let j=0;j<3;j++)rod('#8c7663',[x+Math.cos(j*2.094)*1.84,0,z+Math.sin(j*2.094)*1.84],[x,4.01,z],.081)
 }
}
