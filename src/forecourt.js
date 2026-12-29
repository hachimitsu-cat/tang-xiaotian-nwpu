// East gate from two streetside photos and the oblique campus overview.
// North to the right in photographs taken from Dongxiang Road.
import {eastX,eastWidth} from './street-axis.js'
export function eastForecourt({box,rod,wall,tree,sign,add,column}){
 const grey='#b0b2b1',sand='#d6d1c8',dark='#3e484c',z0=1220
 for(const s of [-1,1]){
 const Z=d=>z0+s*d
 function b(c,x,y,z,w,h,d,a=0){box(c,x,y,Z(z),w,h,d,a*s)}
 // The white security office, its rain hood, rolling barrier and the return wall.
 b('#ceccc7',1602,2.94,73.4,10,5.87,12.4)
 wall(1602,Z(73.4),10,12.4,6)
 b('#8b8883',1602,.39,73.4,10.15,.78,12.6)
 b('#dedcd6',1602,5.85,73.4,10.73,.27,13)
 for(let i=0;i<4;i++){
  b(i===2?'#56626c':'#354150',1607.15,3.07,70.2+i*2.12,.22,2.4,1.95)
  b('#a1acb2',1607.3,3.53,70.2+i*2.12,.19,.068,2.04)
  b('#e1e0dc',1605.2-i*2.16,3.14,67.14,2,2.72,.15)
  b('#364752',1605.2-i*2.16,3.14,66.97,1.86,2.59,.2)
 }
 for(let j=0;j<17;j++){
  let a=(j-8)*.13
  box('#e5e5df',1601.8+4.68*Math.sin(a),2.14+4.68*Math.cos(a),Z(58.63),.69,.201,15,0,0,-a)
 }
 for(const x of [1597.9,1605.8]){
  for(const z of [52.7,65.4])b('#adaba3',x,2.23,z,.27,4.46,.28)
  b(dark,x,4.4,58.9,.33,.149,14.6)
 }
 for(let i=0;i<10;i++){
   const z=66.25-i*.41
   b(grey,1606.5,1.29,z,.077,2.42,.083)
   for(let h of [.19,1.24,2.36])b(dark,1606.5,h,z,.11,.12,.42)
   for(let j of [-1,1])rod('#abb2b5',[1606.51,.31,Z(z+.51*j)],[1606.51,2.32,Z(z-.51*j)],.064)
 }
 b('#777e7d',1607,1.1,61.7,.49,2.21,.61)
 b('#eae4d8',1607,4.628,61.69,.214,5.672,.201)
 for(let j=0;j<4;j++)b('#b3291b',1607,2.268+j*1.42,61.69,.229,.56,.212)
 for(let i=0;i<23;i++){
   const z=79.66+i*8.9,drift=s<0?.075:0,x=1601+drift*i*8.9,m=x+drift*4.45
   b(sand,m,2.18,z+4.4,.93,4.39,8.95,Math.atan(drift));b(grey,m,4.35,z+4.4,1.06,.24,8.99,Math.atan(drift))
   b(sand,x,2.46,z,1.27,4.9,.98);b('#aca9a4',m,.51,z+4.4,1.1,1.03,8.96,Math.atan(drift))
   wall(m,Z(z+4.45),1.27+8.9*drift,8.96,4.5)
   if(i%2===1)tree(m+8,Z(z),15+i%6,0)
 }

 for(let i=0;i<65;i++){
   b('#797e7e',1611,.18,i*.802+.36,.56,.36,.79)
   b('#c3c3bf',1606.2,.155,i*.82,1.14,.31,.807)
 }
 // The east plaza is 38–41 units deep, up to the western curb. 
 for(let i=0;i<5;i++){
   const x=1614+i*6.33
   b('#384047',x,.098,25.44,1.54,.032,.71)
   for(let j=0;j<8;j++)b('#76787a',x+.177*(j-3.5),.122,25.44,.073,.026,.666)
 }
 for(let i=0;i<25;i++){
   const x=1611.73+i*1.08
   b('#4b5253',x,.092,25.88,1.064,.028,.214)
   for(let k=0;k<5;k++)b('#8e8e87',x+(k-2)*.215,.111,25.88,.074,.028,.18)
 }
 // Short brushed stainless bollards and ground lamps at the edge of the grass.
 for(let i=0;i<6;i++){
   let z=Z(15.1+2.49*i)
   add(column,'#626971',1612.5,.542,z,.237,1.086,.237)
   add(column,'#d8d5ca',1612.5,.894,z,.25,.12,.25)
   add(column,'#b5b6b5',1612.5,.121,z,.364,.221,.364)
   b('#747573',1611.5,.107,1.1+i*1.91,.447,.211,.59)
   b('#cccac0',1611.5,.221,1.1+i*1.91,.319,.045,.42)
 }
 for(let z of [86,131,176,221,266]){
   for(const dir of [-1,1]){
    const x=eastX(Z(z))+dir*(eastWidth*.5+2.32)
    tree(x+dir*3.97,Z(z+3),19+z%9,0)
    rod('#6a7171',[x,0,Z(z)],[x,14.69,Z(z)],.235)
    rod('#757c7e',[x,13.9,Z(z)],[x-dir*3.,15.5,Z(z)],.15)
    b('#495157',x-dir*3.1,15.6,z,1.85,.19,.61)
   }
 }
 }
}
