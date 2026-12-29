// Outdoor static exhibit. Geometry is hand-lofted in gallery coordinates.
// North-east lawn beside the lake. One shared frame for the mesh and collision.
import {plane,planePoint} from './airfield.js'
import * as T from 'three'
export function kunpeng({local,add,box,post,ball,barrel,slab,fin,tube,label,contact,tire,wall,set,trees}){
 const pi=Math.PI,twopi=2*pi,{x:X,z:Z,yaw}=plane
 const charcoal='#323c48',livery='#4a5561',metal='#84909c',rim='#bfc5c9',dark='#202834',rubber='#1e2227'
 local(X,0,Z,yaw)
 const solid=(x,z,w,d,h,lo=0)=>{
    const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw))
    // Split long boxes into sections so the oblique hull can be walked around.
    const n=Math.max(1,Math.ceil(d/1.7))
    for(let i=0;i<n;i++)wall(...planePoint(x,z+d*((i+.5)/n-.5)),c*w+s*d/n,s*w+c*d/n,h,lo)
 }
 // A panel grid also serves the rolled edges of the wing and the inset glazing.
 function surface(c,n,m,fn){
   const points=[],indices=[],g=new T.BufferGeometry()
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
     points.push(...fn(i/n,j/m))
     const a=i*(m+1)+j,b=a+m+1
     if(i<n&&j<m)indices.push(a,b,a+1,b,b+1,a+1)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setIndex(indices);g.computeVertexNormals();add(g,c,0,0,0)
 }
 const interp=(a,b,i)=>a+(b-a)*i
 const shell=[
   [-33.2,9.98,.02,.03],[-32.71,9.93,.47,.51],[-30,9.74,1.34,1.04],
   [-26,9.05,2.33,1.81],[-20,8.15,3.52,2.84],[-14.5,7.33,4.25,4.01],[-10,7.05,4.51,4.62],
   [-5,7.03,4.57,4.69],[13.6,7.03,4.57,4.69],[20,7.03,4.56,4.68],[23.8,6.98,4.43,4.61],
   [26.7,6.82,4.06,4.33],[28.8,6.54,3.55,3.91],[30.9,6.07,2.71,3.06],
   [32.1,5.83,1.95,2.22],[33.03,5.73,1.06,1.22],[33.4,5.74,.02,.02]
 ]
 // Cubic interpolation with chord lengths preserves the upswept belly.
 function sample(z){
   let i=0
   while(i<shell.length-2&&shell[i+1][0]<z)i++
   const p=shell[Math.max(i-1,0)],a=shell[i],b=shell[i+1],q=shell[Math.min(i+2,shell.length-1)]
   const d=b[0]-a[0],t=(z-a[0])/d
   return [1,2,3].map(k=>interp(a[k],b[k],t*t*(3-2*t))+d*t*(1-t)*((1-t)*(b[k]-p[k])/(b[0]-p[0])-t*(q[k]-a[k])/(q[0]-a[0])))
 }
 const circ=(z,a,offset=0)=>{
    const [y,w,h]=sample(z)
    const x=Math.sin(a),v=Math.cos(a),pow=k=>Math.sign(k)*Math.pow(Math.abs(k),.92)
    return [(w+offset)*pow(x),y+(h+offset)*pow(v),z]
 }
 const trim=(x,y,z,r,c)=>ball(c,x,y,z,r,r,r)
 set(16)
 surface(livery,144,72,(u,v)=>circ(66.6*u-33.2,v*twopi))
 // A distinct matt nose cap, joint lines and arched windshield frames.
 surface('#424e5c',18,42,(u,v)=>circ(30.961+u*2.433,v*twopi,.023))
 const ring=(z,c,r)=>tube(c,Array.from({length:57},(_,i)=>circ(z,i*twopi/56,.012)),r)
 for(let z of [-29,-24.1,-19,-15.16,-10.7,-6,-1,3.8,9.1,14.5,19.9,23.8,26.71,30.96])ring(z,'#424e5a',z>30?.041:.019)
 for(let s of [-1,1]){
   const aft=Array.from({length:20},(_,i)=>circ(-29+i*3.08,2.01*s,.013))
   tube(charcoal,aft,.025)
   const pts=[[.09,30.14,9.46,.09,31.29,8.38],[1.56,29.61,9.44,1.85,30.66,8.43],[2.48,28.38,9.44,2.91,29.28,8.44],[2.98,27.02,9.53,3.56,27.35,8.37],[3.26,25.45,9.52,3.875,25.43,8.38]]
   // Project the windshield panels onto the curved upper nose.
   function glass(u,v,i,bias){
     const p=pts[i],q=pts[i+1]
     const x=interp(interp(p[0],q[0],u),interp(p[3],q[3],u),v)
     const z=.277*(v-.19)+interp(interp(p[1],q[1],u),interp(p[4],q[4],u),v)
     const [,w]=sample(z)
     const a=Math.asin(Math.pow(Math.min(.999,x/w),1/.92))
     return circ(z,s*a,bias)
   }
   for(let i=0;i<4;i++){
      set(16);surface('#283340',6,6,(u,v)=>glass(u,v,i,.07))
      set(8);surface(i%2?'#345572':'#416381',6,5,(u,v)=>glass(.047+u*.9,.056+v*.89,i,.098))
      set(2)
      for(let k of [0,1])tube(metal,Array.from({length:9},(_,j)=>glass(k,j/8,i,.092)),.035)
   }
   const wiper=glass(.76,.91,0,.14)
   tube(dark,[[s*.63,8.67,31.36],wiper,glass(.26,.82,0,.14)],.042)
   for(let z of [-11.35,18.5]){
     const d=z<0?4.49:4.59
     set(16)
     box(charcoal,s*d,6.74,z,.104,2.78,1.68)
     box(livery,s*(d+.038),6.74,z,.113,2.69,1.593)
     set(2)
     for(let j=0;j<3;j++)box(metal,s*(d+.125),5.64+j*.955,z+.704,.077,.168,.217)
     box(metal,s*(d+.142),6.391,z-.4,.035,.066,.322)
     ball(dark,s*(d+.069),7.38,z,.129,.232,.232)
   }
   // Swollen gear fairings with inset wheel bays.
   set(16)
   surface('#505c68',48,28,(u,v)=>{
     const f=Math.pow(Math.sin(u*pi),.5),a=v*twopi
     return [s*(4.214+1.608*f*Math.cos(a)),4.19+1.982*f*Math.sin(a),-14.7+24.36*u]
   })
   box(dark,s*4.192,2.353,-3.19,2.98,.058,7.65)
   for(let i=0;i<3;i++)tire(s*4.184,-5.3+i*2.126,3.98,1.147)
   solid(s*4.184,-3.153,2.338,6.69,5.38)
   for(let i=0;i<11;i++)box(charcoal,s*5.805,4.56,-1.76-i*.184,.054,.445,.102,.21)
   // Rear roundels and the red band on the vertical tail.
   set(7)
   const stripe=(x,y,z,w,h,d,c)=>box(c,s*x,y,z,w,h,d)
   stripe(4.469,7.33,-14.3,.069,.685,5.88,'#c8442c')
   stripe(4.488,7.33,-14.3,.052,.485,5.93,'#cf3028')
   const star=new T.Shape()
   for(let j=0;j<=10;j++){
     let a=j*pi/5,r=j%2?.417:1.03
     let x=r*Math.sin(a),y=r*Math.cos(a)
     if(j)star.lineTo(x,y);else star.moveTo(x,y)
   }
   for(let k=0;k<2;k++)add(new T.ShapeGeometry(star),k?'#bf3523':'#e9ab41',4.496*s+.018*k*s,7.33,-13.94,k?.88:1,k?.88:1,1,0,s*pi/2)
 }
 tire(0,23.7,4.38,1.037)
 solid(0,23.7,1.94,2.166,3.89)
 for(let i=0;i<11;i++){
    const z=-29.6+i*5.85,[h,w,r]=sample(z)
    solid(0,z,1.72*w,5.89,h+r,Math.max(2.34,h-r))
 }
 set(16)
 ball(livery,0,11.41,-.91,4.29,1.18,12.36)
 // Align the visible silhouette to the installation and visitor photos.
 // The front and 3/4 photos have different perspective, so use both.
 const cap=y=>10.11+(y-10.11)*.851
 // Swept, drooping high wing, slim tips, and a separate T-tail.
 for(let s of [-1,1])for(let tail of [false,true]){
   const point=(u,v,h=0)=>{
     const x=(tail?.23:2.93)+u*(tail?10.41:33.45)
     const trailing=(tail?-29.13:-6.97)-(tail?5.39:9.57)*u
     const chord=tail?8.64-5.31*u:15.96-12.053*u
     const y=tail?cap(22.19-.88*u):11.333-3.543*u
     return [x*s,y+h*(tail?.54:1.14)*(1-.735*u),trailing+v*chord]
   }
   function part(u,a){
      const v=(1-Math.cos(a))*.5
      return point(u,v,Math.sin(a)*(.57+.74*v)+.087)
   }
   set(16)
   surface('#596876',15,28,(u,v)=>part(u,v*twopi))
   for(let k of [0,1])surface('#454f5a',1,28,(u,v)=>part(k,(pi/2+Math.PI*v)*(u*2-1)))
   const line=(c,fn,r)=>tube(c,Array.from({length:13},(_,j)=>fn(j/12)),r)
   for(let a of [.643,1.031,2.329,3.194,3.795,5.45])line(a>3&&a<3.21?metal:charcoal,t=>part(t,a),.027)
   for(let u of [.085,.206,.344,.489,.619,.739,.832,.918,.976]){
     line('#45505c',t=>part(u,t*twopi),.018)
   }
   if(!tail)for(let u of [.38,.58,.79]){
      const [x,y,z]=point(u,.043,-1.16)
      ball('#485465',x,y,z,.278,.31,2.63,0,s*.049)
   }
   const [x,y,z]=point(1,.84)
   trim(x,y,z,.117,s===1?'#b23125':'#3c9c81')
 }
 set(16)
 fin(livery,[[-12.3,10.65],[-17.43,cap(12.26)],[-25.1,cap(22.34)],[-32.89,cap(22.3)],[-30.88,10.11]],0,1.22)
 for(let s of [-1,1]){
    fin('#495462',[[-30.56,10.64],[-32.53,cap(21.13)],[-30.05,cap(21.17)],[-27.423,10.79]],s*.629,.026)
    fin('#b83434',[[-21.62,cap(17.115)],[-23.42,cap(19.37)],[-32.52,cap(19.37)],[-32.15,cap(17.115)]],s*.668,.037)
    tube(charcoal,[[s*.658,10.63,-27.53],[s*.658,cap(16.13),-28.97],[s*.658,cap(21.398),-30.13]],.032)
 }
 ball('#4a5866',0,cap(22.428),-28.73,.839,.622,5.41)
 trim(0,cap(23.052),-27.112,.116,'#af3029')
 // Four cowlings, rolled rims, black exhausts and scarlet exhibit covers.
 for(let side of [-1,1])for(let outer of [false,true]){
    const x=side*(outer?20.61:11.82),z=outer?-.17:5.51,y=outer?6.844:7.445
    fin(livery,[[z-5,y+1],[z-3.58,y+3.38],[z+1.51,y+3.37],[z+2.66,y+1.11]],x,.67)
    ball(charcoal,x,y+1.56,z-.15,.64,.52,3.37)
    set(16)
    const profile=[[-5.23,.91],[-4.49,1.23],[-3.39,1.334],[-2.89,1.654],[-1.37,1.709],[1.87,1.68],[3.12,1.606],[3.33,1.522],[3.345,1.427]]
    const shell=new T.LatheGeometry(profile.map(([z,r])=>new T.Vector2(r,z)),52)
    add(shell,charcoal,x,y,z,1,1,1,pi/2)
    set(2)
    const ring=(d,r,c,t=.038)=>add(new T.TorusGeometry(r,t,7,46),c,x,y,z+d)
    ring(3.267,1.51,rim,.101)
    for(const [d,r]of [[-4.6,1.184],[-3.18,1.526],[-2.33,1.679],[.63,1.717],[2.83,1.652]])ring(d,r,'#7d848a',.022)
    barrel(dark,x,y,z-5.16,.91,.139);ring(-5.22,.93,'#83837f',.047)
    set(16)
    barrel('#6b221b',x,y,z+3,1.495,.39)
    surface('#9f3023',73,13,(u,v)=>{
      const a=u*twopi,r=v*1.43
      return [x+Math.cos(a)*r,y+Math.sin(a)*r,z+3.212+v*(.034*Math.cos(16*a+v*6.71)+.041*Math.sin(11*a+v))+.107*v*v]
    })
    ring(3.271,1.353,'#982e26',.044)
    for(let j=0;j<18;j++){
        const a=j*twopi/18,c=Math.cos(a),s=Math.sin(a)
        trim(x+1.35*c,y+1.35*s,z+3.291,.044,'#b08c7c')
        if(j%3===0)tube('#742c23',[[x+.21*c,y+.21*s,z+3.234],[x+.74*c,y+.74*s,z+3.255],[x+1.33*c,y+1.33*s,z+3.344]],.027)
    }
    for(let n of [-.53,.53])box('#84201c',x+n,y+.016,z+3.287,.068,.413,.046)
    for(let s of [-1,1])for(let j=0;j<3;j++){
       box('#586673',x+s*1.674,y-.123,z-1.21+j*.716,.04,.458,.571)
       box(dark,x+s*1.7,y-.061,z-1.21+j*.716,.022,.106,.3)
    }
    contact(x,z,8.2,15.1,.387)
    solid(x,z,3.1,8.36,y+1.168,y-1.6)
 }
 contact(0,2,25,83,.56);contact(0,-1,84,22,.316)
 // Bent information plaque on the visitor's right, like the school photo.
 const [px,pz]=planePoint(10.26,34.48)
 local(px,0,pz,yaw-.14)
 set(2)
 box('#242e38',0,.152,0,2.38,.098,.99)
 box('#35404a',0,1,-.156,1.72,1.72,.55,.206)
 box('#465662',0,2.277,.57,3.61,1.99,.148,-.798)
 box('#687781',0,2.983,-.144,3.637,.081,.145)
 box('#243948',0,2.335,.63,3.56,1.932,.057,-.798)
 label('运-20   鲲鹏',0,2.571,.507,3.25,.638,0,'#fffdf2','',false,-.798)
 label('Y-20    物理样机',0,2.174,.914,3.11,.356,0,'#d4e1e6','',false,-.798)
 wall(...planePoint(10.26,34.48),1.85,2.07,2.38)
 local();set(6)
}
