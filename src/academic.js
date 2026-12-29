import * as T from 'three'
import {centerDetails} from './real-center.js'
import {lab22} from './round22-center.js'

// The linked buildings are built from local bays. The front of each group faces +Z.
// Survey notes and the provenance of the photographic elevations are in qa/academic/refs.json.
export const academicIds=[99,100,101,102,103,104,105,106,107,109,111,113,114,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145]
export function academic(scene,wall,trees,kit){
 const pi=Math.PI,tau=2*pi,V=(...a)=>new T.Vector3(...a),up=V(0,1,0),o=new T.Object3D()
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,12),sphere=new T.SphereGeometry(.5,9,6)
 let seed=21373
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const grit=new T.DataTexture(Uint8Array.from({length:65536},()=>256*r()),256,256,T.RedFormat)
 grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.magFilter=T.LinearFilter
 grit.generateMipmaps=true;grit.minFilter=T.LinearMipmapLinearFilter;grit.needsUpdate=true
 function finish(type){
   const material=new T.MeshLambertMaterial()
   material.customProgramCacheKey=()=> 'school-wings-'+type
   material.onBeforeCompile=s=>{
     s.uniforms.noiseTile={value:grit}
     const io='varying vec3 facPos; varying vec2 casement;\n'
     s.vertexShader=io+s.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       casement=uv; facPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
     `)
     const common=`
       vec3 P=facPos;
       vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
       vec3 W=inverseTransformDirection(normal,viewMatrix);
       vec2 st=abs(W.y)>.83?P.xz:vec2(dot(P.xz,vec2(W.z,-W.x)),P.y);
       float lightLevel=1.;
       #ifdef USE_FOG
         lightLevel=fogColor.g<.17?.134:(fogColor.r>.91?.654:1.);
       #endif
       float gritHi=grain(st*30.),gritMed=grain(st*6.51),gritLow=grain(st*.588);
     `
     const variants={
       wall:`
         bool digital=P.z>1220.&&P.x<960.;
         
         float seams=max(groove(st.x*(digital?.976:1.231),.006),groove(st.y*(digital?1.298:1.637),.006));
         float damp=grain(st*vec2(2.931,.142))-.5;
         float run=grain(st*vec2(18.,1.33))-.5;
         float paneSeam=groove(st.y*.215,.009)*step(.0,P.y);
         float tone=.732+.167*gritHi+.183*gritLow+.181*gritMed;
         tone*=1.-(digital?.238:.089)*seams-.139*paneSeam;
         tone+=.162*damp+.071*run;
         tone*=.634+.366*smoothstep(.0,1.492+.327*damp,P.y);
         outgoingLight+=diffuseColor.rgb*lightLevel*(digital?.14:.052)*(1.-abs(W.y));
         outgoingLight*=tone;
         outgoingLight+=lightLevel*pow(1.-abs(dot(V,W)),4.)*.016;
       `,
       glazing:`
         vec3 R=reflect(-V,W);
         vec2 angle=vec2(atan(R.z,R.x),R.y);
         vec2 u=st/vec2(2.018,4.742);
         vec2 id=floor(u),uv=fract(u);
         float shade=grain(id+.5);
         float frost=step(1.-uv.y,max(0.,shade-.412)*.849);
         float behind=groove(u.x*.774+.39*dot(R.xz,vec2(.8,.6)),.061);
         float blind=groove(u.y*24.,.074);
         vec3 room=diffuseColor.rgb*(.61+.38*shade-.39*behind);
         room=mix(room,vec3(.184,.177,.154)*(.9-.45*blind),.61*frost);
         float cloud=grain(angle*22.)*.63+grain(angle*86.)*.37;
         vec3 sky=mix(vec3(.56,.725,.836),vec3(.179,.443,.692),smoothstep(.0,.482,R.y))+.16*smoothstep(.48,.76,cloud);
         float th=grain(vec2(angle.x*27.,3.2))*.159+grain(angle*195.)*.116+.028*gritHi-.06;
         vec3 grove=mix(vec3(.024,.044,.023),vec3(.102,.183,.085),cloud);
         vec3 reflection=mix(grove,sky,smoothstep(th-.031,th+.033,R.y+P.y*.006));
         float fres=1.-abs(dot(V,W));
         float intensity=.126+.27*fres+.092*shade;
         outgoingLight=(room*.594+reflection*intensity)*lightLevel+.113*outgoingLight;
         outgoingLight*=.719+.287*smoothstep(.0,8.1,P.y);
         if(lightLevel<.31&&shade>.46)outgoingLight+=vec3(.99,.65,.26)*(.64+.39*shade)*(.85-.36*behind);
         float rebated=max(groove(casement.x*2.,.026),max(groove(casement.y,.024),groove(casement.y+.24,.009)));
         outgoingLight=mix(outgoingLight,vec3(.051,.063,.073)*lightLevel,rebated*.79);
       `,
       leaves:`
         float t=gritHi*.54+gritMed*.36+gritLow*.1;
         outgoingLight*=vec3(.19,.276,.231)+t*t*vec3(2.26,2.13,1.85);
         outgoingLight*=.55+.74*smoothstep(.04,.731,P.y);
       `
     }
     s.fragmentShader=io+`
       uniform sampler2D noiseTile;
       float grain(vec2 uv){return texture2D(noiseTile,uv/256.).r;}
       float groove(float x,float width){
         float aa=.001+.49*fwidth(x);
         return 1.-smoothstep(width-aa,width+aa,abs(fract(x+.5)-.5));
       }
     `+s.fragmentShader.replace('#include <opaque_fragment>',common+variants[type]+'\n#include <opaque_fragment>')
   }
   return material
 }
 const stone=finish('wall'),glass=finish('glazing'),foliage=finish('leaves')
 const steel='#8a9193',dark='#3c4447',satin='#bcbfbf',ivory='#dfddd6',trim='#9e9e96',grey='#737571',charcoal='#555653'
 const direct=new T.MeshLambertMaterial()
 // Crossed leaf sprays soften the edges of the trimmed hedges at eye level.
 const leafSheet=document.createElement('canvas');leafSheet.width=leafSheet.height=216
 const ctx=leafSheet.getContext('2d')
 for(let j=0;j<1210;j++){
   const a=tau*r(),rad=97*Math.sqrt(r()),x=107+Math.cos(a)*rad,y=107+Math.sin(a)*rad
   const l=48+(200-y)*.661+r()*104
   ctx.fillStyle='rgb('+l+','+l+','+l+')';ctx.beginPath()
   ctx.ellipse(x,y,3.18+r()*5.765,1.77+r()*3.249,a+1.6*r(),0,tau);ctx.fill()
 }
 const leafMap=new T.CanvasTexture(leafSheet);leafMap.colorSpace=T.SRGBColorSpace
 const sprays=new T.MeshLambertMaterial({map:leafMap,alphaTest:.491,side:T.DoubleSide})
 const card=new T.PlaneGeometry()
 let group,sets,cs,sn,ox,oz,axis,reach
 function site(name,x,z,yaw,axisScale=1,depthScale=1){
   axis=axisScale;reach=depthScale
   group=new T.Group();group.name=name;group.position.set(x,0,z);group.rotation.y=yaw;group.scale.set(axis,1,reach);scene.add(group)
   sets=new Map();cs=Math.cos(yaw);sn=Math.sin(yaw);ox=x;oz=z
 }
 function obstacle(x,z,w,d,h,lo=0){
    x*=axis;w*=axis;z*=reach;d*=reach
    wall(ox+x*cs+z*sn,oz-x*sn+z*cs,Math.abs(w*cs)+Math.abs(d*sn),Math.abs(d*cs)+Math.abs(w*sn),h,lo)
 }
 function tree(x,z,h,style=0){x*=axis;z*=reach;trees.push({x:ox+x*cs+z*sn,z:oz-x*sn+z*cs,h,style})}
 function part(g,c,x,y,z,w,h,d,angle=0,m=stone){
    const id=g.id+'-'+m.id
    if(!sets.has(id))sets.set(id,{g,m,list:[]})
    o.position.set(x,y,z);o.scale.set(w,h,d)
    if(typeof angle==='number')o.rotation.set(0,angle,0)
    else o.quaternion.copy(angle)
    o.updateMatrix();sets.get(id).list.push([o.matrix.clone(),new T.Color(c)])
 }
 function commit(){
    for(const {g,m,list}of sets.values()){
       const obj=new T.InstancedMesh(g,m,list.length)
       list.forEach(([mx,c],i)=>{obj.setMatrixAt(i,mx);obj.setColorAt(i,c)})
       obj.castShadow=m!==glass&&m!==sprays;obj.receiveShadow=true;obj.computeBoundingSphere();group.add(obj)
    }
 }
 const box=(...a)=>part(cube,...a)
 const pole=(c,x,y,z,d,h)=>part(cylinder,c,x,y,z,d,h,d,0,direct)
 function rod(c,a,b,w,g=cylinder,depth=w){
   const l=V(...a),v=V(...b).sub(l),p=l.addScaledVector(v,.5)
   part(g,c,p.x,p.y,p.z,w,v.length(),depth,new T.Quaternion().setFromUnitVectors(up,v.normalize()),direct)
 }
 function plane(x,z,yaw=0){
    const C=Math.cos(yaw),S=Math.sin(yaw)
    return (c,u,y,v,w,h,d,m)=>box(c,x+C*u+S*v,y,z-S*u+C*v,w,h,d,yaw,m)
 }
 function title(label,x,y,z,w,h,tone,vertical=false,serif=false,angle=0){
   const c=document.createElement('canvas'),n=[...label].length
   c.width=vertical?180:Math.min(n*174,4096);c.height=vertical?n*174:180
   let a=c.getContext('2d')
   a.font=(serif?'900 141px "SimSun",serif':'bold 136px "Microsoft YaHei",sans-serif')
   a.textBaseline='middle';a.textAlign='center';a.lineWidth=2.2
   for(let i=0;i<n;i++){
     const u=vertical?87:87+i*174,v=vertical?88+i*174:90
     a.shadowColor='#131a22';a.shadowBlur=11;a.shadowOffsetX=6;a.shadowOffsetY=7
     a.fillStyle='#2a262377';a.fillText(label[i],u+3,v+4)
     a.shadowBlur=0;a.shadowColor='transparent'
     const fill=a.createLinearGradient(0,v-74,0,v+81)
     fill.addColorStop(0,new T.Color(tone).multiplyScalar(1.9).getStyle());fill.addColorStop(.43,tone);fill.addColorStop(1,new T.Color(tone).multiplyScalar(.62).getStyle())
     a.fillStyle=fill;a.fillText(label[i],u,v);a.strokeStyle=tone;a.strokeText(label[i],u,v)
   }
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
   const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.21,emissive:new T.Color(tone).multiplyScalar(.126)})
   const sign=new T.Mesh(new T.PlaneGeometry(w,h),mat)
   sign.position.set(x,y,z);sign.rotation.y=angle;sign.receiveShadow=true;group.add(sign)
 }
 function windows(face,x,y,w,h,tint='#384954',n=3,detail=1){
   face('#575d5f',x,y,.036,w+.225,h+.193,.114)
   face(tint,x,y,.121,w,h,.062,glass)
   face(trim,x,y-h*.5-.086,.112,w+.319,.154,.398)
   face(satin,x,y-h*.5-.054,.318,w+.289,.052,.072)
   for(let j=1;j<n;j++)face(dark,x+w*(j/n-.5),y,.169,.064,h,.092,direct)
   if(detail)face(dark,x,y+.239*h,.177,w,.059,.091,direct)
   if(detail===2){
     face(dark,x,y-.211*h,.174,w,.059,.088,direct)
     face(steel,x,y-.247*h,.18,w,.035,.091,direct)
   }
 }
 // Less visible return walls share the floor spacing and sash sizes of the
 // photographed side elevations. All windows have a physical sill and jambs.
 function bays(face,w,floors,count,step=4.61,base=0,tint='#374550'){
   const pitch=w/count
   for(let i=0;i<count;i++)for(let j=0;j<floors;j++){
     windows(face,(i+.5)*pitch-w/2,base+(j+.523)*step,Math.min(2.73,pitch*.617),step*.55,tint,2)
   }
 }
 function mass(x,z,w,d,h,c=grey,roof=true){
   box(c,x,h/2,z,w,h,d)
   obstacle(x,z,w,d,h+.17)
   if(!roof)return
   box('#71767a',x,h+.028,z,w-.162,.082,d-.162)
   for(const s of [-1,1]){
     box(c,x,h+.19,z+s*(d/2-.156),w,.382,.312)
     box(c,x+s*(w/2-.154),h+.19,z,.308,.383,d-.57)
     box(trim,x,h+.422,z+s*(d/2-.156),w+.102,.086,.383)
   }
 }
 function garden(x,z,w,d,h,c='#576c22'){
   box('#797b72',x,.114,z,w+.107,.204,d+.102)
   box(c,x,h*.41+.154,z,w,.812*h,d,0,foliage)
   const tint=new T.Color(c).multiplyScalar(2.43)
   const count=Math.ceil((w+d)*1.7)
   for(let i=0;i<count;i++){
     const ratio=(i+.5)/count-.5
     const u=x+(w-.06)*(w>d?ratio:r()-.5),v=z+(d-.06)*(d>w?ratio:r()-.5)
     const y=.111+.72*h+.12*r()
     for(let j=0;j<3;j++){
       const Q=new T.Quaternion().setFromEuler(new T.Euler(j===2?-1.38:(r()-.4)*.711,1.546*j+.589*r(),.117*r(),'YXZ'))
       part(card,tint,u,y,v,.728+r()*.278,.319+.548*h,1,Q,sprays)
     }
   }
 }
 function lawn(x,z,w,d){box('#7b922f',x,.067,z,w,.114,d,0,foliage)}
 function lantern(x,z,h=4.6){
    pole('#313436',x,.48,z,.235,.96)
    pole('#434645',x,.5*h,z,.111,h)
    pole('#272b28',x,h+.043,z,.743,.098)
    part(cylinder,'#fbf0c3',x,h-.257,z,.488,.578,.488,0,direct)
    for(let s of [-1,1])rod('#383933',[x+s*.112,h-.651,z],[x+s*.302,h,z],.041)
 }
 function antenna(x,z,y,h){
   pole(steel,x,y+h/2,z,.094,h)
   for(let i=0;i<3;i++){
     const a=tau*i/3,u=.442*Math.sin(a),v=.442*Math.cos(a)
     rod(steel,[x,y+h*.61,z],[x+u,y+h*.76,z+v],.045)
     box(satin,x+u,y+h*.835,z+v,.192,h*.258,.152,a)
   }
 }
 function stairs(x,z,w,n,rise,going){
   for(let i=0;i<n;i++){
     const h=(n-i)*rise,t=z+going*(i+.5)
     box('#90928e',x,h*.5,t,w,h,going+.016)
     box('#bac0bc',x,h-.014,t+going*.5,w+.038,.049,.08)
     obstacle(x,t,w,going+.02,h)
   }
   for(let s of [-1,1]){
     const u=x+(w/2-.151)*s
     for(let h of [.596,1.046])rod(satin,[u,n*rise+h,z],[u,h,z+n*going],.051)
     for(let i=0;i<=n;i+=2)pole(steel,u,.531+(n-i)*rise,z+i*going,.043,1.066)
   }
 }


 const q=pi/2,L='#b7b3a8',C='#a09d94',G='#838483',M='#666863',E='#c9c2af',brass='#edb456',ink='#2f3f4d',azure='#31536b'
 function sash(f,x,y,u,w,h,color=ink,sun=false){
   f(color,x,y,u,w,h,.151,glass)
   f('#90908a',x,y-h*.5-.076,u+.11,w+.223,.153,.452)
   if(sun){
     f('#747777',x,y+h*.5+.11,u+.314,w+.299,.207,.904)
     f('#b4b5ae',x,y+h*.5+.18,u+.736,w+.301,.078,.111)
   }
 }
 function grid(f,x,y,v,w,h,n,m,tint=ink,bars=true){
   const dx=w/n,dy=h/m
   for(let i=0;i<n;i++){
     const u=x-w/2+(i+.5)*dx
     f(tint,u,y,v,dx-.066,h,.162,glass)
     f('#61737a',u-dx/2,y,v+.12,.117,h,.224,direct)
   }
   f('#59636b',x+w*.5,y,v+.106,.117,h,.224,direct)
   for(let j=0;j<=m;j++){
     const a=y-h*.5+j*dy
     f('#525c61',x,a,v+.164,w,.115,.211,direct)
     if(j<m&&bars)f('#4d6775',x,a+.706*dy,v+.124,w,.054,.114,direct)
   }
 }
 function roof(x,z,w,d,h){
   const sign=r()<.5?-1:1,u=x+w*.21*sign,v=z-d*.23
   box('#8f9492',u,h+1.41,v,5.74,2.82,4.42)
   box(L,u,h+2.87,v,6.05,.19,4.76)
   box('#505961',u+.828,h+1.13,v+2.24,1.371,2.26,.12)
   for(let j=0;j<6;j++)box(G,u+.828,h+.264+.191*j,v+2.361,1.06,.061,.133)
   box('#96928a',x,h+.087,z,w-.88,.126,1.304)
   box('#aba69b',x,h+.087,z+.858,w-.62,.109,.083)
   const n=Math.max(1,Math.floor(w/32))
   for(let i=0;i<n;i++){
      let a=x-.34*w+3.05*i,b=z+d*.23
      box('#555c5e',a,h+.24,b,2.41,.356,1.737)
      box('#c2c4bf',a,h+.876,b,2.315,1.169,1.648)
      box('#626970',a,h+.856,b+.842,2.171,.839,.086)
      for(let j=0;j<4;j++)box('#a5aba9',a,h+.547+.2*j,b+.901,2.252,.049,.078)
      for(let s of [-1,1])pole('#40484e',a+s*.572,h+1.468,b,.913,.121)
   }
   rod(steel,[x-.366*w,h+.41,z+.154*d],[x+.33*w,h+.41,z+.154*d],.24)
 }
 // Side and rear walls retain deep individual windows and continuous lintels;
 // the public entrance facades below have separately dimensioned doorways and piers.
 function wing(x,z,w,d,levels,color=C,a=0,variant=0,custom=false,ends=true){
   const H=levels*4.61+.82,reverse=Math.abs(Math.sin(a))>.51
   const W=reverse?d:w,D=reverse?w:d
   mass(x,z,W,D,H,color)
   if(group.name!=='2 号实验楼'&&group.name!=='动力与能源学院'&&group.name!=='教学西楼连廊与阶梯教室'&&group.name!=='教学东楼南翼与外国语学院'&&group.name!=='力学与运载工程学院'&&group.name!=='管理学院')roof(x,z,W,D,H)
   const pitch=[4.31,3.59,5.64,3.04,4.92][variant]
   for(let j=0;j<4;j++){
     if(j===0&&custom||!ends&&(j%2===1))continue
     const t=a+j*q,l=j%2?d:w,th=j%2?w:d
     const f=plane(x+Math.sin(t)*th/2,z+Math.cos(t)*th/2,t)
     const n=Math.max(2,Math.round((l-2.5)/pitch)),sp=(l-2.5)/n
     f(steel,0,.492,.095,l,.947,.21)
     f(trim,0,H-.602,.132,l,.312,.331)
     for(let i=0;i<n;i++){
       const u=sp*(i+.5-n/2)
       if(i%4===0&&i>0)f(variant===2?ivory:trim,u-sp*.5,H/2,.133,.281,H-.75,.441)
       for(let k=0;k<levels;k++){
         const wide=variant===2?.794:variant===3?.416:variant===4?(i%3===0?.35:.68):.603
         const cy=(k+.576)*4.61
         sash(f,u,cy,.105,sp*wide,variant===3?3.23:2.676,variant===1?azure:ink,j===0&&variant===0&&k>0)
       }
     }
     if(variant===2||variant===1)for(let k=1;k<levels;k++)f('#a9a69e',0,k*4.61,.136,l,.214,.358)
   }
   return H
 }
 function porch(x,z,width,name='',accent=C){
    const f=plane(x,z)
    grid(f,0,3.96,.27,width-.45,6.77,Math.max(4,Math.round(width*.56)),2,'#213743',false)
    for(let s of [-1,1]){
      box(accent,x+s*(width/2-.36),3.65,z+1.31,.74,7.3,2.99)
      obstacle(x+s*(width/2-.36),z+1.31,.74,2.99,7.3)
      for(let j=0;j<2;j++)pole(satin,x+s*(.192+j*1.862),2.448,z+.533,.061,1.638)
    }
    box('#5f6562',x,6.53,z+2.29,width+.61,.302,4.782)
    for(let i=-2;i<=2;i++)pole('#dedaca',x+i*width*.139,6.351,z+1.709,.404,.087)
    box(accent,x,7.079,z+2.31,width+.965,1.12,4.847)
    box(satin,x,7.68,z+2.352,width+1.024,.14,4.882)
    obstacle(x,z+2.3,width+.965,4.847,7.74,6.38)
    if(name)title(name,x,7.11,z+4.794,Math.min(name.length*1.16,width-.56),1.13,brass)
    box('#97988e',x,.363,z+.931,width-.103,.726,2.08)
    obstacle(x,z+.931,width-.103,2.08,.726)
    stairs(x,z+1.965,width,6,.121,.528)
 }
 function forecourt(x,z,w,gap=9){
    box('#aea99e',x,.033,z+4.118,w,.083,8.555)
    for(let s of [-1,1]){
      const len=w/2-gap
      if(len<1)continue
      lawn(x+s*(gap+len/2),z+5.615,len,4.045)
      garden(x+s*(gap+len/2),z+7.558,len,1.04,.711)
      lantern(x+s*(gap-.721),z+6.8)
      for(let i=0;i<Math.floor(len/7);i++)tree(x+s*(gap+2.91+i*7.27),z+5.571,6+r()*3.8,i%3===0?0:2)
    }
 }


 // Three double-height lecture hall fronts and the separate circulation
 // bridges. Open bays in the links intentionally have no ground collider.
 const details=centerDetails({box,glass,direct})
 const roofGlass=(x,z,h,w,d,n)=>{
   // Local depth is along the long dimension in this group.
   const tint='#65969d'
   box('#686f72',x,h+.371,z,d+.659,.686,w+.636)
   for(const t of [-1,1]){
     const rot=new T.Quaternion().setFromAxisAngle(V(0,0,1),-.152*t)
     box(tint,x+t*d*.249,h+1.046,z,d*.513,.178,w,rot,glass)
     for(let j=0;j<=n;j++)box('#879791',x+t*d*.249,h+1.217,z+w*(j/n-.5),d*.529,.168,.142,rot,direct)
   }
   box('#b6b5ac',x,h+1.541,z,.21,.179,w+.172,0,direct)
 }

 const tan='#a19582',bone='#ded7c8',darkTan='#776e5f'
 for(let [letter,x,z,a,w,d,j] of [['B',761,1030,-q,47,64,1],['C',1038,1041,q,47,66,-1],['A',838,1185,0,65,48,1]]){
   site('教学西楼 '+letter+' 座',x,z,a)
   const H=27.55,base=plane(0,-1.132)
   mass(0,-d*.5-.566,w,d-1.132,H,tan)
   // Paired inner roof lanterns on B/C. A has a wider transverse
   // lantern over its east half and a compact stair overrun opposite.
   for(let m=0;m<5;m++)for(let t of [-1,1]){
      const W=(w-2.813)/5,D=(d-3.4)*.487
      const x=(m-2)*W,z=-d*.5+t*(D*.5+.384)
      box(['#7a8448','#8a8645','#7c7d47','#887d45','#757944'][(m+2+t)%5],x,H+.125,z,W-.239,.126,D,0,foliage)
      box('#969584',x+W*.5,H+.215,z,.178,.104,D+.082,0,direct)
      for(let k=0;k<2;k++)box('#9a9787',x,H+.213,z+(k-.5)*D/2,W-.23,.111,.123,0,direct)
   }
   box('#a3a296',0,H+.203,-d/2,w-2.712,.228,.786)
   if(letter==='A'){
      details.lantern(14.38,-24.77,H+.29,21.351,12.274,8,'#508398',.183)
      details.fanRack(-18.625,-11.761,H+.218,4)
      details.fanRack(-18.72,-35.276,H+.218,3)
   }else{
      for(const t of [-1,1])roofGlass(t*8.368,-d+17.881,H+.228,21.419,7.181,8)
      details.fanRack(-7.56,-14.932,H+.205,3)
      details.fanRack(11.187,-16.286,H+.201,2)
   }
   const shaft=letter==='C'?-14.484:letter==='A'?-11.607:15.127
   box('#aaa596',shaft,H+1.427,-6.856,6.261,2.418,5.674)
   box('#7b7f76',shaft,H+2.73,-6.855,6.604,.188,5.904)
   details.screens(plane(shaft,-4.023),0,H+1.611,4.737,1.263,.129,5)
   for(let m=0;m<4;m++)box('#bbb9af',shaft-1.051+m*.538,H+.571,-12.447,.119,.142,5.442,0,direct)
   const col=(u,y,b,h,col=tan,v=.714)=>base(col,u*j,y,v,b,h,1.269)
   col(0,H-1.787,w,3.574)
   for(let level of [8.067,16.282])col(0,level,w,.982,bone)
   col(0,.484,w,.967,darkTan)
   col(w/2-4.36,12.084,8.72,24.168)
   col(w/2-.947,19.056,.378,4.202,'#443e3b',.752)
   title('教学西楼',(w/2-4.461)*j,20.842,.243,1.829,7.584,'#f2efdc',true,true)
   title(letter+'座',(w/2-4.455)*j,14.846,.249,5.546,2.648,'#e7a33c',false,true)
   const N=letter==='A'?7:5,D=(w-9.28)/N
   for(let i=0;i<N;i++){
     const u=(-w/2+.32+(i+.5)*D)*j
     col(-w/2+.45+i*D,12.139,.938,24.278)
     for(let k=0;k<3;k++){
       const y=4.102+k*8.045
       grid(base,u,y,.126,D-.713,7.236,Math.round(D/1.912),2,azure)
       if(i===Math.floor(N/2)&&k===0)continue
       for(let t of [0,.55,1.18])base('#7c919a',u,y-3.473+t,1.137,D-.5,.071,.092,direct)
       for(let s of [-1,0,1])base('#45636d',u+s*D*.379,y-2.864,1.144,.063,1.253,.083,direct)
     }
   }
   for(let s of [-1,1]){
     const side=plane(s*w*.5,-d*.5,s*q)
     for(let k=0;k<3;k++){
        const y=4.16+8.02*k
        if(letter==='A'||s===j){
          side('#4c6370',0,y,.081,d-4.18,6.526,.261,glass)
          for(let u=-d*.5+2.2;u<d*.5-2;u+=2.279)side('#4f585a',u,y,.289,.094,6.625,.251)
          side('#6c7777',0,y+.121,.243,d-4.22,.273,.362)
        }else{
          const n=Math.floor(d/5)
          for(let i=0;i<n;i++)sash(side,(i+.5-n/2)*(d-3)/n,y,.1,2.823,5.54)
        }
        side(bone,0,y+3.72,.147,d,1.117,.424)
     }
     for(let u=-d*.5+1;u<d*.5;u+=7.213)side(tan,u,12.127,.589,1.116,24.254,1.325)
   }
   const inner=plane(0,-d,pi)
   // Recess individual blue sashes behind sill caps and transoms.
   for(let i=-4;i<=4;i++){
      const u=i*(w-4)/9
      for(let k=0;k<5;k++){
         const y=2.572+4.627*k
         sash(inner,u,y,.135,2.811,2.775)
         inner('#51646a',u,y,.255,.082,2.816,.109,direct)
         inner('#788b8f',u,y+.612,.289,2.811,.083,.095,direct)
      }
      inner('#9b8e7b',u-(w-4)/18,11.736,.312,.448,23.48,.641)
   }
   for(let k=0;k<5;k++)inner('#aa9a85',0,k*4.627+.622,.348,w-.54,.402,.627)
   for(const s of [-1,1]){
      const u=s*(w*.5-.981)
      pole('#747972',u,12.216,-d-.326,.209,24.432)
      for(let j=0;j<6;j++)pole('#a19f94',u,1.716+j*4.215,-d-.325,.311,.146)
   }
   for(let s of [-1,1])box(bone,s*(w*.5-.396),11.982,-.478,.955,23.964,1.483)

   // Court-facing returns: A has a narrow vertical stair light. B opens onto
   // a recessed common room. C is connected by a screened gallery at level 2.
   const back=(-d),entrance=plane(0,back,pi)
   if(letter==='A'){
      for(let i=0;i<8;i++)entrance('#a4927c',-28.102+i*8.023,12.177,.274,.323,24.354,.608)
      entrance('#aca28f',-11.093,12.766,1.162,10.104,25.532,2.492)
      obstacle(11.093,-d-1.162,10.104,2.492,25.532)
      grid(entrance,-11.083,13.939,2.461,7.781,19.682,4,5,'#2c5366')
      for(let i=0;i<9;i++){
         const a=2.551+i*2.334
         entrance('#a29d8e',-11.063,a,2.664,8.724,.175,.771)
         entrance('#657076',-11.063,a+.321,2.747,8.671,.056,.116)
      }
      grid(entrance,-11.069,2.243,2.624,6.358,3.81,5,1,'#29404c',false)
      entrance('#5a6162',-11.111,4.275,3.671,11.633,.324,3.306)
      entrance('#c2bcaa',-11.111,4.471,3.695,11.731,.134,3.376)
      obstacle(11.111,-d-3.661,11.731,3.376,4.542,4.114)
      for(let k=0;k<8;k++)entrance('#7a8584',-15.689+k*1.32,4.547,3.662,.117,.115,3.39)
      entrance('#a29b8f',-11.112,.011,4.675,14.571,.137,9.561)
      for(let j=0;j<5;j++){
         const x=1.417+4.132*j
         entrance('#848579',x,2.256,.561,3.795,4.515,1.129)
         grid(entrance,x,2.358,1.198,3.418,3.159,2,1,'#243c46')
         entrance('#c0baaa',x,4.251,1.518,4.172,.207,1.117)
      }
      for(let x of [-26.434,-20.674,6.448,25.663]){
         entrance('#8b9391',x,12.861,.376,.116,25.722,.115)
         for(let i=0;i<9;i++)entrance('#515a5b',x,1.652+i*2.817,.411,.194,.089,.154)
      }
   }else if(letter==='B'){
      const f=entrance,offWhite='#eeeae2',teal='#3887ac',wood='#ac7649',nightBlue='#294757'
      // Teaching guide: central aisle, paired side ledges, alternating ash
      // slats, clerestory, pale tables and red pendants. The opening to the
      // court is a playable approximation, not a surveyed floor plan.
      f('#b8b7ad',0,.045,9.062,15.55,.117,18.236)
      for(let k=0;k<19;k++)f('#938f87',0,.11,k*.995,15.421,.013,.019)
      for(let i=-7;i<=7;i++)f('#a29d97',i*.995,.11,9.047,.019,.013,18.078)
      for(let k=0;k<5;k++)f('#827363',0,.119,2.142+k*3.301,.321,.015,.321)
      f('#a5a69f',0,3.161,.55,14.512,6.322,1.116)
      grid(f,0,3.024,1.137,10.123,5.619,8,2,'#274e60')
      for(let s of [-1,1]){
         f(offWhite,s*7.291,3.128,8.318,.454,6.261,16.687)
         obstacle(-s*7.291,back-8.318,.454,16.687,6.261)
         f(teal,s*7.049,2.949,9.238,.065,.381,14.46)
         f('#858481',s*7.043,.397,8.477,.084,.48,16.081)
         for(let i=0;i<4;i++){
            const z1=3.211+3.843*i
            f('#34566a',s*7.011,3.728,z1,.118,.874,1.779,glass)
            f('#536e7a',s*6.932,3.736,z1,.059,.887,.064)
            f(offWhite,s*6.537,1.238,z1,1.032,.162,3.842)
            for(let t of [-1,1])f('#d6d4ce',s*6.541,.674,z1+1.839*t,.891,1.188,.083)
         }
         for(let k=0;k<3;k++){
            const X=s*5.117,Z=4.478+k*4.785
            pole('#6c6357',-X,.68,back-Z,.167,1.158)
            pole('#635b50',-X,.129,back-Z,.763,.086)
            pole('#d8cbb2',-X,1.27,back-Z,2.04,.122)
            obstacle(-X,back-Z,2.013,2.07,1.33)
            for(let j=0;j<3;j++){
               const a=j*tau/3+q*s,u=X+1.381*Math.cos(a),v=Z+1.381*Math.sin(a)
               pole('#dacfb3',-u,.741,back-v,.919,.131)
               for(let side of [-1,1])for(let t of [-1,1])pole('#4e4740',-u+.252*side,.402,back-v+.235*t,.061,.666)
               f('#cfc4af',u+Math.cos(a)*.369,1.034,v+Math.sin(a)*.36,.687,.517,.185)
            }
            if(k===2){
               pole('#4c4840',-X,4.956,back-Z,.046,2.499)
               part(cylinder,'#8d2c28',-X,3.762,back-Z,.596,.206,.596)
               pole('#fff1d5',-X,3.627,back-Z,.486,.069)
            }
         }
         f('#a19786',s*7.277,3.586,17.463,.995,7.172,1.351)
         obstacle(-s*7.277,back-17.463,.995,1.351,7.172)
      }
      f('#65625a',0,6.431,9.198,15.836,.331,18.901)
      obstacle(0,back-9.198,15.836,18.901,6.696,5.427)
      for(let k=0;k<4;k++){
         for(let s of [-1,1])for(let j=0;j<11;j++){
            const z1=.341+4.081*k+.327*j
            rod(wood,[0,5.791,back-z1],[s*6.884,5.799,back-z1-.912],.173,cube,.303)
         }
         f('#f8f1e6',0,5.477,2.356+4.053*k,.25,.187,4.065)
         f(offWhite,0,5.822,4.066+4.071*k,14.475,.71,.672)
      }
      for(let j=0;j<8;j++)f('#9f9f97',0,5.886,16.779+j*.27,15.317,.429,.098)
      f('#a29887',0,6.544,18.322,15.964,1.283,.876)
      f('#dad5c3',0,7.227,18.401,16.119,.154,.982)
      for(let s of [-1,1]){
         grid(f,5.568*s,2.88,17.974,2.217,5.261,2,2,'#395c72')
         obstacle(-s*5.568,back-17.974,2.217,.26,5.471)
      }
      f('#767c74',0,6.911,9.137,15.813,.686,18.19)
      for(let s of [-1,1])f('#bdbaa8',7.711*s,7.696,9.129,.247,1.213,18.481)
      for(let j=0;j<9;j++)f('#8e8579',-6.696+1.674*j,7.312,9.149,.113,.087,17.784)
      for(let s of [-1,1]){
        f('#968d7c',s*9.717,14.521,.731,2.782,24.042,1.575)
        for(let k=0;k<4;k++){
           sash(f,s*9.712,6.479+5.225*k,1.587,1.688,3.822,'#324a56')
        }
      }
   }else{
      const f=entrance
      f('#827869',0,9.682,.63,41.297,7.886,1.739)
      grid(f,0,9.54,1.583,39.718,5.647,22,2,'#356076')
      for(let i=-3;i<=3;i++){
         const u=i*6.504
         f('#aeab9f',u,7.347,2.146,.711,14.694,1.482)
         obstacle(-u,back-2.146,.711,1.482,14.694)
      }
      for(let y of [5.621,12.609])f('#c3baaa',0,y,2.239,41.862,.453,2.669)
      for(let y of [6.571,6.911,7.261])f('#839396',0,y,2.634,40.04,.063,.069)
      for(let i=-16;i<=16;i++)f('#747e81',1.244*i,6.521,2.634,.068,1.643,.089)
      for(let y of [16.352,21.162])f('#bfb6a5',0,y,.481,44.196,.219,1.085)
      for(let x of [-18.781,16.711])grid(f,x,19.033,.81,4.092,11.906,2,4,'#364d54')
      obstacle(0,back-1.192,41.316,2.663,13.591,5.361)
   }
   porch(-4.188*j,-1.097,8.748,'',tan)

   // The campus orientation guide shows side entries for A and separate northern
   // and southern entries for C. Keep those pedestrian routes clear of the bays.
   if(letter==='A'){
      for(const s of [-1,1]){
         const f=plane(s*w/2,-d/2,s*q)
         f('#6e6c64',0,3.745,1.229,14.71,7.49,.631)
         grid(f,0,3.453,1.592,12.013,6.277,7,2,'#344a55')
         for(let t of [-1,1]){
            f('#b2ab99',6.229*t,3.354,2.974,1.114,6.708,3.011)
            obstacle(s*(w*.5+2.974),-d*.5-6.229*t,3.011,1.114,6.71)
            for(let j=0;j<4;j++)f('#c4cbd0',t*(.16+1.567*j),2.051,1.819,.047,1.131,.061)
         }
         f('#676966',0,6.748,3.363,14.716,.465,4.851)
         f('#dbd9c9',0,7.269,3.299,14.894,.733,5.003)
         obstacle(s*(w*.5+3.35),-d*.5,4.951,14.894,7.636,6.515)
         f('#bcbbae',0,.047,5.56,16.13,.117,11.098)
         for(let j=0;j<5;j++)f('#4b4a46',0,6.446,2.394+j*.537,14.451,.152,.086)
      }
      // Two long stair lights flank the central roof opening.
      for(let x of [-13.736,13.736]){
         box('#737979',x,H+.267,-d*.5,5.904,.471,17.416)
         box('#506473',x,H+.538,-d*.5,5.145,.072,16.832,0,glass)
         for(let i=-4;i<=4;i++)box('#b8b8af',x,H+.62,-d*.5+i*1.989,5.651,.12,.152)
      }
   }
   if(letter==='B'){
      // Distinct four-storey circulation core in front of the basement approach.
      const f=plane(0,-.062)
      for(let s of [-1,1]){
         f('#a59a86',5.87*s,11.93,.526,1.45,23.861,1.321)
         f('#6a6457',5.87*s,11.714,1.208,.074,23.428,.051)
      }
      for(let k=1;k<4;k++){
         grid(f,0,3.154+k*5.672,.077,10.28,4.732,5,2,'#375c6b')
         f('#c0bba8',0,5.715+k*5.672,.44,10.627,.734,1.031)
      }
      box('#777668',-13.293,.14,4.11,7.79,.281,4.926)
      for(let s of [-1,1])for(let j=0;j<3;j++)pole('#757874',-13.293+3.622*s,.949,1.97+2.147*j,.081,1.898)
      for(let j=0;j<7;j++)box('#858b88',-13.293,2.141,2.026+j*.702,8.016,.069,.175)
      box('#527586',-13.293,2.228,4.18,8.074,.113,4.845,0,glass)
   }
   if(letter==='C'){
      const f=plane(-w/2,-d/2,-q)
      const darkBrick='#68655f',aluminium='#bcbebd'
      f('#66655f',0,3.78,1.444,13.585,7.56,.511)
      f('#c4b8a3',0,3.549,1.749,4.976,6.752,.274)
      f('#233841',0,3.522,1.911,3.423,6.263,.132,glass)
      for(let j=-3;j<=3;j++)f('#5684a3',j*.567,3.501,2.024,.043,6.164,.105,direct)
      for(let h of [.623,2.441,3.492,4.205,5.311,6.438])f('#5684a3',0,h,2.042,3.43,.047,.118,direct)
      for(let s of [-1,1]){
         const x=s*2.851
         f(darkBrick,x,3.897,2.51,.852,7.794,2.39)
         obstacle(-w/2-2.51,-d/2+x,2.393,.852,7.794)
         for(let i=0;i<8;i++){
            for(let k=0;k<3;k++){
               for(let m=0;m<3;m++){
                  const h=.754+i*.79+k*.263
                  if((k+i)%2===1)f('#4d4e49',x-.329+.28*m,h+.075,3.715,.262,.009,.031)
                  else f('#4d4e49',x-.297+.276*m,h,3.715,.011,.252,.034)
               }
            }
         }
         for(let h of [1.11,1.93,2.75,3.57,4.39,5.21])f('#555551',x,h,3.714,.86,.007,.016)
      }
      f('#abab9d',0,.272,2.59,13.652,.545,3.457)
      obstacle(-w/2-2.59,-d/2,3.46,13.65,.545)
      for(let i=0;i<4;i++){
         const h=(4-i)*.137,v=4.346+i*.401
         f('#7b7b73',0,h/2,v,14.091,h,.411)
         f('#aba99e',0,h-.016,v+.027,14.157,.052,.462)
         obstacle(-w/2-v,-d/2,.411,14.091,h)
      }
      f('#b3aea2',0,.036,7.81,16.824,.079,5.123)
      for(let [x,label] of [[-3.02,'教育实验学院'],[-2.654,'未来技术学院'],[2.917,'学科交叉中心']]){
         f('#3f4243',x,2.181,3.755,.332,2.18,.084)
         f(aluminium,x,2.197,3.816,.326,2.152,.063,direct)
         title(label,-w/2-3.871,2.198,-d/2+x,.246,1.792,'#252727',true,true)
         group.children.at(-1).rotation.y=-q
      }
      const north=plane(w/2,-d/2,q)
      north('#888672',0,3.586,1.161,12.721,7.173,.792)
      grid(north,0,3.02,1.676,10.798,5.329,6,2)
      north('#c8c1ad',0,5.998,2.547,12.85,.764,3.981)
      obstacle(w/2+2.547,-d/2,3.981,12.85,6.38,5.617)
   }
   // The stadium-facing classrooms, C's academy entrance and the end of
   // the A courtyard have different bay depths and window hardware.
   if(letter==='B'){
      const b=plane(0,.248)
      for(let k=0;k<4;k++){
         const h=6.127+k*5.657
         b('#58676a',0,h,.725,10.965,.146,1.177)
         for(let j=-3;j<=3;j++)b('#898e8d',1.643*j,h+.049,.778,.079,.167,1.31)
      }
      // Grill and blade sign at the basement stair landing. This is a
      // closed entrance in the game, not a portal into the basement.
      b('#767668',-13.288,.919,1.106,7.758,1.813,.725)
      for(let i=-5;i<=5;i++)b('#3d4c4f',-13.288+i*.631,.997,1.499,.515,1.357,.095)
      for(let s of [-1,1]){
         b('#70756d',-13.288+s*3.644,.879,4.052,.072,.083,4.836)
         b('#c2bfad',-13.288+s*3.644,1.411,4.052,.081,.073,4.836)
      }
      b('#274256',-13.288,2.223,6.381,8.116,.685,.124)
      title('安全教育体验馆',-13.288,2.236,6.717,4.892,.503,'#f9f5dc')
      obstacle(-13.288,4.184,7.988,4.971,2.582)
      const s=plane(w/2,-d/2,q)
      for(let i=-3;i<=3;i++){
         const x=7.174*i
         s('#93897a',x,13.736,.968,1.95,24.428,.981)
         for(let k=0;k<4;k++)for(let l=0;l<4;l++)s('#514e47',x+.371*(l%2),5.153+k*5.113+.592*Math.floor(l/2),1.479,.23,.333,.05)
      }
   } else if(letter==='A'){
      // Low-angle view at the opening of the September aircraft competition:
      // a deep rectangular end frame, brown reveals and cool metal sashes.
      const f=plane(w/2,-d/2,q)
      for(let s of [-1,1]){
         const center=s*15.82
         f('#908678',center,13.148,.934,14.714,26.296,1.018)
         for(let k=0;k<5;k++){
            const h=2.883+k*4.532
            for(let i=-1;i<=1;i++){
               const u=center+4.122*i
               grid(f,u,h,1.463,3.053,3.194,3,2,'#314d5d')
               f('#8e9190',u,h-1.628,1.803,3.251,.115,.709)
               f('#747f7d',u,h+.576,1.785,3.023,.135,.221)
            }
         }
         f('#968675',center,24.6,2.093,14.637,3.27,4.212)
         for(let t of [-1,1]){
            f('#8a7d70',center+t*6.635,11.562,2.086,1.387,23.124,4.237)
            obstacle(w/2+2.086,-d/2-center-t*6.635,4.237,1.387,23.124)
         }
         f('#655f56',center,23.009,2.876,11.813,.121,2.538)
         obstacle(w/2+2.093,-d/2-center,4.212,14.637,26.235,22.965)
         garden(38.271,-24-s*15.561,1.636,11.577,1.01)
         tree(39.738,-24-s*14.107,6.427,s===1?2:0)
      }
      for(let j=0;j<11;j++)f('#93877b',(j-5)*1.312,7.203,5.831,.023,.724,.049)
      for(let j=-3;j<=3;j++)f('#918c82',j*1.938,.117,6.549,.037,.016,8.277)
   } else {
      const f=plane(-w/2,-d/2,-q)
      for(let s of [-1,1]){
         for(let j=0;j<11;j++)f('#848079',s*5.112,.773+j*.257,1.721,3.062,.022,.078)
         f('#545552',s*3.31,2.989,2.598,.109,5.978,2.213)
         for(let j=0;j<11;j++)f('#716e69',s*3.333,.755+j*.51,2.59,.14,.031,2.263)
         f('#4e5354',s*1.844,2.421,2.107,.288,3.879,.261)
         f('#adaca0',s*1.845,3.921,2.249,.109,.378,.051)
      }
      for(let j=-6;j<=6;j++)f('#747570',1.028*j,.086,7.903,.016,.012,4.641)
      f('#8e8f89',0,6.395,3.038,6.682,.217,2.073)
      for(let i=-5;i<=5;i++)f('#a6a599',i*.594,6.545,3.035,.087,.091,2.102)
      for(let k=0;k<4;k++)f('#ada997',0,7.039+k*.31,2.111,6.381,.124,.659)
      for(let s of [-1,1])for(let i=0;i<5;i++){
         const u=s*(9.424+i*4.939)
         f('#a19785',u,22.553,.531,1.848,6.984,1.153)
         f('#425d69',u,21.679,1.171,.688,3.877,.14,glass)
         f('#72828a',u,21.641,1.259,.716,.087,.062)
      }
   }
   antenna((w*.5-3.117)*j,-4.05,H,3.592)
   forecourt(0,0,w,11)
   commit()
 }
 // West teaching courtyard, long frontal bands and a pair of sky bridges.
 site('教学西楼连廊与阶梯教室',900,1031,0)
 function bridge(x,z,w,d,height=5.51,levels=3,stoneTint=tan){
   const reverse=w<d,length=reverse?d:w,span=reverse?w:d,a=reverse?q:0
   const h=levels*4.49+.51
   box(stoneTint,x,height+h/2,z,w,h,d)
   obstacle(x,z,w,d,height+h,height)
   box('#777b7c',x,height+h+.072,z,w+.36,.194,d+.35)
   const n=Math.max(1,Math.round(length/6.184))
   for(let s of [-1,1]){
     const f=plane(x+(reverse?s*span/2:0),z+(reverse?0:s*span/2),a+(s===-1?pi:0))
     for(let k=0;k<levels;k++){
       for(let i=0;i<n;i++)sash(f,(i+.5-n/2)*length/n,height+2.299+4.49*k,.101,length/n-.73,3.132,'#415760')
       f(bone,0,height+.22+4.49*k,.152,length,.318,.441)
     }
     const nCol=Math.max(2,Math.floor(length/11))
     for(let i=0;i<nCol;i++){
       const u=(i+.5-nCol/2)*length/nCol
       const X=x+(reverse?s*(span*.5-1):u),Z=z+(reverse?u:s*(span*.5-1))
       box(L,X,height/2,Z,.928,height,.928)
       obstacle(X,Z,.928,.928,height)
       box(C,X,.286,Z,1.164,.572,1.164)
     }
   }
 }
 for(let [x,z,w,d] of [[0,-35,157,18],[-3,40,164,19]]){
    const len=(w-18)/2
    for(let s of [-1,1])wing(x+s*(len+18)/2,z,len,d,5,tan,z<0?0:pi,2)
    bridge(x,z,18,d-.447,6.48,4)
    for(let j of [-1,1]){
       box('#727c40',x+j*(len+18)/2,23.979,z,len-1.871,.088,d-1.43,0,foliage)
       for(let i=-2;i<3;i++)box('#9e9e93',x+j*(len+18)/2+i*10.661,24.052,z,.21,.099,d-1.478)
    }
    // Separate glass covers run along both transverse bars with higher
    // plinths over the central pedestrian passages.
    for(let i=-4;i<=4;i++){
       const u=x+9.871*i
       if(Math.abs(i)===1)box('#838983',u,24.536,z+(z<0?-1.356:3.052),6.956,1.242,7.858)
       details.lantern(u,z+(z<0?-1.356:3.052),Math.abs(i)<2?25.141:24.041,6.545,z<0?7.412:6.882,3,'#55828b',.205)
    }
    for(let s of [-1,1]){
       const u=x+s*(w*.5-15.071)
       details.fanRack(u,z+(z<0?5.182:-4.788),24.116,4)
       box('#7e8279',u,24.159,z,14.963,.23,.878)
       for(let i=0;i<3;i++)box('#aaa794',u,24.298,z+i*.325,14.431,.177,.162,0,direct)
    }
    // The main court has two covered crossings. The north return uses
    // horizontal shades; the opposite side has deep vertical screens.
    const toward=z<0?1:-1
    const f=plane(x,z+toward*d*.5,toward>0?0:pi)
    const g=plane(x,z-toward*d*.5,toward>0?pi:0)
    for(let t of [-1,1]){
       const end=t*(w*.5-10.463)
       for(let [a,i] of [[f,1],[g,-1]]){
          a('#a49781',end,12.048,.573,11.551,24.096,1.552)
          grid(a,end,12.141,1.397,7.116,20.423,4,5,'#2f515e')
          a('#cec6b5',end,22.816,1.524,10.871,.617,.791)
          for(let j=0;j<5;j++){
             a('#737970',end,2.629+j*4.162,1.775,8.612,.282,.932)
             a('#b0b3a7',end,2.829+j*4.162,1.854,8.604,.115,.976)
          }
          a('#c9bfa8',t*9.451,12.218,.538,1.188,24.436,1.519)
          if(i<0){
             for(let k=0;k<3;k++)a('#989484',t*(13.562+k*1.324),12.197,.513,.224,24.394,1.233)
          }
       }
       if(z<0){
          for(let j=0;j<5;j++){
             const h=3.832+j*4.572
             for(let k=0;k<3;k++)f('#b5b29f',t*35.411,h+k*.244,.728,46.453,.121,1.291)
          }
          for(let j=0;j<9;j++)f('#908b7c',t*(13.176+5.591*j),12.092,.679,.128,21.923,.158)
       }else{
          for(let j=0;j<22;j++){
             const u=t*(12.521+j*2.249)
             f(j%5===0?'#989384':'#c0b49d',u,14.438,.678,.206,18.871,1.402)
          }
       }
    }
    for(let a of [f,g]){
       a('#736b60',0,6.685,.617,20.135,.779,1.813)
       a('#b6ac99',0,7.182,.701,21.182,.278,1.974)
    }
    // Individual deep portal reveals and a narrow blue fascia on each
    // side of the two paths through the teaching court.
    for(let a of [f,g]){
       for(let t of [-1,1]){
          a('#787567',t*8.233,3.159,-.694,1.238,6.318,2.288)
          a('#aaa695',t*8.239,3.013,.521,1.489,6.026,.37)
          for(let j=0;j<6;j++)a('#817a6c',8.231*t,.654+j*.931,.722,1.444,.024,.051)
          a('#a49c8f',t*8.441,14.168,.725,.959,15.711,1.592)
          for(let j=0;j<4;j++)a('#3d5459',8.441*t,8.346+j*3.914,1.542,.419,2.134,.069,glass)
       }
       a(z<0?'#32566d':'#824837',0,5.958,.356,15.325,.655,.469)
       for(let k=-3;k<=3;k++)a('#d2d9cf',k*2.064,5.919,.598,1.641,.047,.022)
    }
    for(let t of [-1,1])obstacle(x+t*8.233,z,1.531,d+1.32,6.45)
    for(let k=0;k<8;k++)box('#c1bcae',x,6.337,z+(k-3.5)*2.264,17.664,.186,.291)
    for(let k of [-1,1])for(let p of [-1,1])pole('#efecdb',x+4.115*k,6.177,z+5.664*p,.588,.143)
    box('#b2aea1',x,.031,z,16.843,.095,d+12.86)
    for(let t of [-1,1]){
       box('#8f8e83',x+7.116*t,.098,z,.144,.029,d+12.897)
       for(let k=0;k<9;k++)box('#93958d',x+5.647*t,.094,z+(k-4)*2.941,2.918,.026,.119)
    }
 }
 bridge(47,-71.387,17,54.27,5.33,3)
 bridge(-79,77.79,16.8,56.581,5.33,3)
 // Two teaching platforms documented by the teaching departments. They sit
 // inside the existing envelopes for close inspection. Keep collision unchanged.
 // Baked falloff in local space. Restrict the lectern fill and stage spill
 // to the actual architectural surfaces; sunlight stays outside these rooms.
 function teachingLight(stage){
   const m=new T.MeshLambertMaterial()
   m.customProgramCacheKey=()=>stage?'hall-spill':'classroom-ceiling'
   m.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 roomP;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
       roomP=(instanceMatrix*vec4(transformed,1.)).xyz;
     `)
     s.fragmentShader='varying vec3 roomP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       {
         vec3 matRGB=diffuseColor.rgb;
         ${stage?`
         vec3 q=roomP-vec3(102.,0.,-74.);
         float floorWash=1.-smoothstep(1.06,1.21,q.y);
         float topWash=smoothstep(7.15,7.8,q.y);
         float bands=pow(max(0.,cos(3.54*q.x+3.14)),3.);
         float falloff=1./(1.+.054*dot(q.xz,q.xz)+.018*(6.-q.y)*(6.-q.y));
         float rim=exp(-1.12*abs(abs(q.x)-5.41))*smoothstep(.32,4.61,q.y);
         vec3 spot=vec3(.994,.43,.48)*((2.42+1.2*bands)*falloff+rim*.37);
         outgoingLight=matRGB*(vec3(.592,.463,.481)+spot+vec3(.44,.095,.146)*topWash);
         float timber=.92+.077*sin(q.x*314.+1.19*sin(q.z*2.33)+q.x*.34);
         vec3 bounced=vec3(.61,.107,.124)*exp(-.039*q.x*q.x-.065*(q.z-2.)*(q.z-2.));
         outgoingLight=mix(outgoingLight,outgoingLight*timber+bounced*(.81+.24*sin(q.x*29.)),floorWash);
         `:`
         vec3 q=roomP-vec3(65.,0.,-17.85);
         vec2 p=vec2(fract(q.x/1.926+.5)-.5,fract((q.z-1.882)/3.65+.5)-.5);
         float source=1.-smoothstep(.0,.43,length(p));
         float upward=smoothstep(.12,4.,q.y);
         outgoingLight=.19*outgoingLight+matRGB*(.367+.49*upward+.63*source*upward*upward);
         outgoingLight+=vec3(.139,.136,.102)*pow(upward,6.)*source;
         `}
       }
       #include <opaque_fragment>
     `)
   }
   return m
 }
 // Screens use locally drawn slides. No people, photographs or names
 // from commencement and lecture reports are placed into the game.
 function roomPanel(mode,x,y,z,w,h,angle=0){
   const art=document.createElement('canvas')
   art.width=mode===0?1024:mode===1?384:768
   art.height=mode===0?580:mode===1?448:512
   const W=art.width,H=art.height,ctx=art.getContext('2d')
   const ground=ctx.createLinearGradient(0,0,mode===2?0:W*.41,H)
   if(mode===2){
      ground.addColorStop(0,'#9da497');ground.addColorStop(.119,'#9c9f90')
      ground.addColorStop(.121,'#dee2cc');ground.addColorStop(.209,'#d9d8ca')
      ground.addColorStop(.211,'#728497');ground.addColorStop(.839,'#aab8c1')
      ground.addColorStop(.842,'#dedecd');ground.addColorStop(.939,'#cbc9bc')
      ground.addColorStop(.941,'#a3a093');ground.addColorStop(1,'#9c998b')
   }else{
      ground.addColorStop(0,mode?'#9f151d':'#f54547')
      ground.addColorStop(.41,mode?'#b51218':'#f73f3d')
      ground.addColorStop(1,mode?'#99151b':'#dd2d29')
   }
   ctx.fillStyle=ground;ctx.fillRect(0,0,W,H)
   const draw=(str,u,v,n,c='#fff6e6',font='SimSun',align='center')=>{
     ctx.font='bold '+n+'px '+font+', Microsoft YaHei, serif'
     ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=c
     ctx.fillText(str,u*W,v*H,W*.915)
   }
   const path=(ps,c,t=2)=>{
      ctx.beginPath();ps.forEach(([u,v],j)=>ctx[j?'lineTo':'moveTo'](u*W,v*H))
      ctx.strokeStyle=c;ctx.lineWidth=t;ctx.stroke()
   }
   if(mode===2){
      for(let i=0;i<10;i++){
         const x=.43+i*.044,y=.42+Math.abs(i-5)*.017
         path([[x,.76],[x,y],[x+.035,y-.018],[x+.036,.755]],'#e1eceb7f',2)
         for(let j=0;j<4;j++)path([[x,.547+j*.05],[x+.03,.532+j*.05]],'#d0e6e990',1.5)
      }
      for(let y of [.37,.39,.678,.698])path([[.118,y],[.88,y]],'#d2e0e3a0',2)
      path([[.194,.63],[.194,.483],[.248,.443],[.32,.54],[.32,.625]],'#f6f5e9af',3)
      draw('西北工业大学',.046,.165,21,'#586b73','SimSun','left')
      draw('三维校园场景设计',.51,.473,48,'#fffdf1')
      draw('长安校区',.515,.595,27,'#e2e6d7')
   }else{
      for(let j=0;j<4;j++){
         ctx.beginPath();ctx.moveTo(0,H*(.782+.033*j))
         ctx.bezierCurveTo(W*.244,H*1.187,W*.39,H*(.594+.085*j),W*.708,H)
         ctx.lineTo(0,H);ctx.fillStyle='rgba(255,213,192,.113)';ctx.fill()
      }
      const q=mode?.093:.106
      path([[.048,q+.007],[.104,q-.042],[.089,q+.028],[.074,q+.007],[.095,q-.032]],'#ffefe9',mode?1.5:3)
      draw('西北工业大学',.122,q,mode?16:24,'#ffece4','SimSun','left')
      draw('唐小天漫游西工大',.5,mode?.33:.416,mode?31:52)
      draw('长安校区',.5,mode?.436:.552,mode?24:39)
      if(!mode)draw('航空   航天   航海',.5,.816,19,'#ffdfda')
      if(mode){
         for(let i=0;i<4;i++){
            const u=.113+i*.22
            path([[u,.926],[u,.865],[u+.073,.833],[u+.17,.866],[u+.17,.926]],'#ebc5aa82',1.7)
            path([[u+.049,.926],[u+.049,.872],[u+.122,.872],[u+.122,.926]],'#ebc5aa82')
         }
         path([[0,.93],[1,.93]],'#ebc5aa85',2)
      }
   }
   const tex=new T.CanvasTexture(art);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const material=new T.MeshBasicMaterial({map:tex,toneMapped:false})
   const panel=new T.Mesh(new T.PlaneGeometry(w,h),material)
   panel.position.set(x,y,z);panel.rotation.y=angle;group.add(panel)
 }
 const screen=new T.MeshBasicMaterial({toneMapped:false})
 {
   const direct=teachingLight(true)
   const p=plane(102,-74)
   p('#82382b',0,3.98,0,19.4,7.67,.21,direct)
   for(let i=-20;i<=20;i++)p('#672b25',0,.42+i*.181+3.49,.116,19.23,.016,.018,direct)
   for(let s of [-1,1]){
     p('#b4aaa8',s*7.06,3.93,.132,.045,7.66,.065,direct)
     const turn=-s*.286
     const a=plane(102+6.475*s,-72.954,turn)
     a('#6a2724',0,2.717,0,3.505,3.472,.189,direct)
     roomPanel(1,102+6.475*s+.115*Math.sin(turn),2.731,-72.954+.115*Math.cos(turn),3.486,3.446,turn)
     a('#681e20',0,1.095,.104,3.578,.217,.264,direct)
     for(let k=0;k<4;k++){
        a('#933831',0,1.112+k*1.058,.076,3.514,.027,.057,direct)
        p('#673026',8.828*s,1.977+k*1.542,.332,.081,1.519,.514,direct)
     }
     p('#523437',s*8.756,6.931,.833,.926,1.831,.917,direct)
     for(let i=0;i<11;i++)p('#272328',s*8.756,6.183+i*.131,1.311,.831,.066,.109,direct)
   }
   p('#26191c',0,4.616,.215,9.545,5.535,.251,direct)
   roomPanel(0,102,4.618,-73.618,9.251,5.246)
   for(let i of [-1,1]){
      p('#40262c',i*4.731,4.619,.329,.098,5.533,.099,direct)
      p('#632c23',i*4.851,4.586,.225,.063,5.368,.297,direct)
      p('#a74b3d',i*4.872,7.483,.371,.014,.213,.033,direct)
   }
   p('#99362b',0,.729,4.23,19.61,.53,9.16,direct)
   for(let i=-26;i<=26;i++){
      const x=.359*i
      for(let j=0;j<3;j++){
         const z=1.58+j*2.742,h=.516+.361*Math.exp(-Math.abs(x)*.216)+.113*Math.cos(i*.916)
         p(new T.Color(j===0?'#dd5840':'#b34d38').multiplyScalar(h+.113),x,1.002,z,.351,.017,2.729,direct)
      }
   }
   for(let k of [-1,1]){
      p('#d49a80',.591*k,1.019,2.343,.041,.018,.747,direct)
      p('#d49a80',0,1.019,2.343+.368*k,1.214,.018,.027,direct)
   }
   p('#e1d3c7',0,7.919,6.253,19.678,.19,12.885,direct)
   for(let i=-9;i<=9;i++)p('#8c7874',.887*i,7.818,6.252,.023,.028,12.854,direct)
   for(let j=0;j<12;j++)p('#ac928b',0,7.811,.352+j*.953,19.315,.046,.026,direct)
   p('#231c21',0,7.724,2.532,17.791,.164,.223,direct)
   p('#282327',0,7.549,2.311,17.793,.085,.076,direct)
   for(let i=-7;i<=7;i++){
      const u=1.132*i,spot=i%5!==0
      pole('#312931',102+u,7.649,-71.476,.153,.337)
      p('#20181a',u,7.492,2.451,spot?.379:.512,.329,.377,direct)
      for(let s of [-1,1])p('#4d4851',u+s*.183,7.437,2.527,.046,.383,.173,direct)
      const lens=plane(102+u,-71.417)
      lens('#100f14',0,spot?7.346:7.196,0,spot?.333:.454,spot?.264:.428,.438,direct)
      if(spot){
         lens('#efc3c4',0,7.234,.158,.258,.125,.146,screen)
         for(let t of [-1,1])lens('#f7e5e1',t*.081,7.268,.256,.069,.097,.032,screen)
      }else{
         pole('#171419',102+u,6.941,-71.419,.366,.164)
         pole('#5f5353',102+u,6.851,-71.419,.241,.051)
      }
   }
 }
 // A100 and D100 have curved first-floor footprints in the teaching guide.
 // Keep the inner, straight side attached to a lower gallery. The wall
 // colours, clerestories and exact radii remain interpretations.
 for(let [x,z,s] of [[102,-67,1],[-113,78,-1]]){
    const rx=s>0?17.81:18.317,rz=14.216,n=40,H=10.93
    const drum=new T.CylinderGeometry(1,1,1,n)
    for(let [y,r,h,c] of [[H/2,0,H,'#928a79'],[.437,.16,.874,'#787367'],[H-.734,.573,.853,'#b3a995'],[H-.123,.698,.207,'#796f5e'],[H+.051,.779,.161,'#c0b9a8'],[H+.222,-.026,.21,'#848481']])
      part(drum,c,x,y,z,rx+r,h,rz+r)
    for(let j=-9;j<=9;j++){
       const u=j*rx/9.5,d=2*rz*Math.sqrt(1-u*u/(rx*rx))
       obstacle(x+u,z,rx/9.5,d,H+.37)
    }
    for(let j=0;j<n;j++){
      const t=tau*j/n,a=Math.atan2(rz*Math.sin(t),rx*Math.cos(t))
      const f=plane(x+rx*Math.sin(t),z+rz*Math.cos(t),a)
      f('#b0a48e',0,5.26,.135,.266,9.518,.375)
      if(j%2===0)sash(f,1.194,7.698,.079,1.247,2.781,'#304957')
      if(j%5===0)for(let i=0;i<7;i++)f('#656661',.986,1.220+.198*i,.166,1.14,.115,.22)
    }
    const v=z+15.113*s
    box('#9d9384',x,3.837,v,16.682,7.674,4.569)
    obstacle(x,v,16.682,4.569,7.674)
    const f=plane(x,v+2.297*s,s>0?0:pi)
    grid(f,0,2.412,.128,12.274,4.348,8,2)
    f('#564f48',0,4.977,.734,16.767,.741,2.44)
    if(s>0)title('D100',x,5.008,v+4.293,3.118,.741,'#d4ccb6')
    else {
       title('A100',x,5.008,v-4.293,3.118,.741,'#d4ccb6')
       group.children.at(-1).rotation.y=pi
    }
    // D has a raised planted oval. A100 has a much lower grey cover.
    for(let j=0;j<n;j++){
       const t=tau*j/n,a=Math.atan2(rz*Math.sin(t),rx*Math.cos(t))
       const rr=s>0?1.721:.494
       const f=plane(x+(rx-rr)*Math.sin(t),z+(rz-rr)*Math.cos(t),a)
       const w=.165*Math.hypot((rx-rr)*Math.cos(t),(rz-rr)*Math.sin(t))
       f('#948d80',0,H+(s>0?1.612:.603),0,w,.677,.398)
       f('#c0b6a3',0,H+(s>0?1.953:.945),0,w+.081,.104,.451)
       if(j%8===0)f('#686e69',0,6.103,s>0?3.253:.947,.28,10.611,.295,direct)
    }
    if(s<0){
       for(let k=-5;k<=5;k++){
         const u=2.921*k,span=2*(rz-1.08)*Math.sqrt(1-u*u/(rx*rx))
         box('#a0a194',x+u,H+.355,z,.113,.063,span,0,direct)
       }
       details.screens(plane(x,v-2.302,pi),0,6.799,11.514,.879,.207,4)
    }else{
       for(let k=-3;k<=3;k++){
         const dx=k*3.875
         box('#aaa797',x+dx,H+1.756,z,.16,.069,1.883*(rz-2.373)*Math.sqrt(1-dx*dx/((rx-2.085)**2)),0,direct)
       }
       for(let i of [-1,1])box('#aaa797',x,H+1.754,z+i*4.629,27.665,.057,.167,0,direct)
    }
    const rear=plane(x,z-rz*s,s>0?pi:0)
    rear('#726f67',0,2.746,.165,11.526,5.492,1.58)
    grid(rear,0,2.434,1.024,9.178,4.282,6,2,'#384e5d')
    for(let k=-1;k<=1;k++)rear('#c9ccc5',k*2.694,1.967,1.214,.092,1.147,.114)
    rear('#494e4c',0,5.131,2.008,13.914,.461,5.221)
    rear('#bab8a9',0,5.416,2.126,14.282,.153,5.333)
    obstacle(x,z-(rz+2.102)*s,14.282,5.333,5.493,4.891)
    rear('#b4afa3',0,.028,3.865,17.114,.117,8.856)
    for(let u of [-6.351,6.351]){
       const supportDepth=s>0?3.948:2.956
       rear('#858683',u,2.526,supportDepth,.294,5.052,.294)
       obstacle(x+u,z-(rz+supportDepth)*s,.294,.294,5.052)
    }
    for(let i=0;i<n;i++){
       const t=tau*i/n
       if(Math.abs(Math.sin(t))<.493)continue
       const a=Math.atan2(rz*Math.sin(t),rx*Math.cos(t)),f=plane(x+rx*Math.sin(t),z+rz*Math.cos(t),a)
       for(let k=0;k<3;k++)f('#68695e',0,1.044+.491*k,.091,2.67,.079,.179)
       f('#bdb5a2',-.489,5.494,.324,.101,7.471,.614)
       if(i%2===0)f('#514d44',1.13,9.241,.533,1.731,.161,.855)
    }
    // 2023 northeastern aerial: the D auditorium is finished in pale
    // warm panels and wraps in front of a set-back planted roof.
    if(s>0){
       part(drum,'#877d70',x,H+.809,z,rx-1.617,1.586,rz-1.617)
       part(drum,'#8a953b',x,H+1.639,z,rx-2.01,.166,rz-2.01,0,foliage)
       for(let j=0;j<40;j++){
          const t=tau*j/40,a=Math.atan2(rz*Math.sin(t),rx*Math.cos(t))
          if(Math.abs(Math.sin(t))<.571)continue
          const f=plane(x+rx*Math.sin(t),z+rz*Math.cos(t),a)
          const width=.161*Math.hypot(rx*Math.cos(t),rz*Math.sin(t))
          f('#cdbaa3',0,5.574,.958,width,10.673,.922)
          for(let k=0;k<2;k++){
             f('#45403d',0,3.055+k*4.018,1.445,1.419,2.753,.112)
             f('#394957',0,3.132+k*4.018,1.509,1.17,2.514,.041,glass)
             f('#777671',0,3.469+k*4.018,1.537,1.212,.053,.033)
          }
          for(let h of [1.151,5.072,9.246])f('#ac9d8d',0,h,1.448,width,.039,.041)
          f('#e0cebc',0,10.926,1.042,width,.187,1.062)
          obstacle(x+(rx+.813)*Math.sin(t),z+(rz+.813)*Math.cos(t),2.221,2.222,H)
       }
    }
    // A protective ribbed skirt follows the radius. D100 has a high
    // band of shaded openings. A100 keeps paired vertical metal battens.
    for(let i=0;i<40;i++){
       const t=tau*(i+.5)/40,a=Math.atan2(rz*Math.sin(t),rx*Math.cos(t))
       if(Math.abs(Math.sin(t))<.539)continue
       const p=plane(x+rx*Math.sin(t),z+rz*Math.cos(t),a)
       const width=.1575*Math.hypot(rx*Math.cos(t),rz*Math.sin(t))
       p('#67645c',0,.311,.165,width,.611,.468)
       p('#bfbcb1',0,.666,.199,width+.047,.127,.538)
       p('#625b50',0,9.566,.333,width+.078,.174,.821)
       if(s>0){
          for(let j=0;j<3;j++)p('#bdb299',0,8.961-.229*j,.482,width+.074,.086,.693)
       }else{
          for(let j of [-1,1])p('#a59b85',j*.698,5.288,.364,.133,8.258,.838)
       }
    }
    for(let k=-3;k<=3;k++){
       f('#99988f',k*1.697,4.239,1.227,.066,.124,1.997)
       f('#c3c0b7',k*1.697,4.138,1.995,.655,.076,.197)
    }
    // Accessible, covered passages from the class block to the halls.
    const ix=x-s*(rx+2.016),L=s>0?25.331:8.292
    box('#b1ab9d',ix-s*(L/2-2.618),5.273,z,L,.516,6.642)
    obstacle(ix-s*(L/2-2.618),z,L,6.642,5.531,5.015)
    for(let i=0;i<Math.ceil(L/6.5);i++)for(let k of [-1,1]){
       const u=ix-s*i*6.33
       box('#a39785',u,2.571,z+2.862*k,.491,5.142,.566)
       obstacle(u,z+2.862*k,.491,.566,5.142)
    }
 }
 // Lightweight screens and joined floor slabs mark the repeated bridge levels.
 for(let [x,z,w,d] of [[47,-71.387,17,54.27],[-79,77.79,16.8,56.581]]){
    const hcap=19.564
    for(const s of [-1,1]){
       box('#a19782',x+s*(w*.5-.181),hcap,z,.454,.792,d+.278)
       box('#bcb5a5',x+s*(w*.5-.182),hcap+.436,z,.493,.086,d+.332,0,direct)
       for(let i=0;i<7;i++){
         const v=z+(i-3)*6.4
         box('#646b72',x+s*(w*.5-2.243),5.163,v,1.745,.145,.508,0,direct)
         box('#d2d1c1',x+s*(w*.5-2.243),5.065,v,1.337,.078,.335,0,direct)
       }
    }
    for(let j=0;j<5;j++){
       const v=z+(j-2)*9.375
       box('#a3a298',x,19.474,v,w-.743,.096,.184,0,direct)
       if(j%2!==0)details.lantern(x,v,19.474,w*.384,5.456,4,'#54727a',.116)
    }
   for(let s of [-1,1]){
      const f=plane(x+s*w/2,z,s*q)
      const blue=z<0?'#42677a':'#46585e'
      for(let t of [-1,1]){
         const u=t*(d*.5-7.631)
         f('#817f71',u,12.377,.487,6.223,14.754,1.015)
         grid(f,u,12.253,1.156,5.324,12.566,3,6,blue)
         for(let j=0;j<6;j++)f('#b5b09f',u,6.213+j*2.193,1.314,5.966,.261,.715)
         f('#756f63',u,4.93,.481,6.441,.646,1.551)
      }
      for(let j=-2;j<=2;j++){
         // Keep the crosswalk between A100 and A clear of the last pair
         // of drain guards. The same offset is used for collision and trim.
         const v=j*8.986+(z>0&&s*j===-2?s*5.1:0)
         f('#a29c90',v,2.591,.032,.321,5.182,.752)
         obstacle(x+s*w/2,z-s*v,.752,.321,5.182)
         if(z<0)f('#525b5b',v,2.858,.429,.222,3.346,.087)
         else f('#726f67',v,.411,.075,.653,.822,.976)
      }
      for(let k=0;k<3;k++){
         f('#dbd4c3',0,5.39+4.49*k,.288,d,.308,.657)
         for(let j=0;j<4;j++)f('#637376',0,6.111+4.49*k+j*.214,.564,d-.344,.083,.115)
      }
      for(let i=0;i<9;i++)f('#928a7a',(i-4)*6.047,12.369,.42,.171,13.735,.5)
      f('#847e71',0,19.525,.311,d+.847,.424,.937)
   }
    for(let i=-3;i<=3;i++){
       box('#d5d0b9',x,5.303,z+i*6.519,w-.926,.254,.328)
       if(i%2===0)for(let s of [-1,1])box('#ded8bf',x+4.098*s,5.123,z+i*6.519,3.014,.086,.224)
    }
    for(let s of [-1,1]){
       box('#95978e',x+s*5.338,.048,z,.209,.121,d)
       for(let t of [-1,1]){
          const u=x+s*(w*.5-.278),v=z+t*(d*.5-3.515)
          pole('#808884',u,9.794,v,.217,19.588)
          for(let j=0;j<5;j++)pole('#5e635d',u,1.811+3.842*j,v,.296,.098)
       }
    }
 }
 for(let s of [-1,1])for(let j=0;j<4;j++){
    const u=s*(19.109+11.66*j)
    for(let k of [-1,1])box('#97958b',u+1.221*k,.294,.643,.324,.519,.782)
    for(let k=0;k<4;k++)box('#8a654c',u,.552,.334+.175*k,3.203,.113,.14)
 }
 box('#b0aaa0',0,.032,0,134,.083,47.761)
 for(let s of [-1,1]){
    lawn(s*39.5,0,51,32.77)
    for(let t of [-1,1]){
       garden(s*39.5,15.81*t,50.5,.86,.8)
       for(let i=0;i<5;i++)tree(s*(18+i*10.22),t*10,6.382+2.533*r(),i%3)
       lantern(12*s,14*t,5.4)
    }
 }
 commit()
 site('教学东楼南翼与外国语学院',1293,869,0)
 // South facade jogs around the independent language-school tower instead
 // of doubling up the masses on the location plan.
 // B and the long northern row are in teaching.js. Open a pedestrian
 // route under the west end of D1. The two right angles and the independent
 // central light well come from the published classroom orientation drawing.
 wing(64.94,-10,75.872,20,4,'#938a77',0,2)
 // The dark-roofed southwest corner is an L plan. Its short north
 // return is a covered connection, with an open route under it.
 wing(-63.41,-10,30.812,20,5,'#8a826f',0,1)
 bridge(-64.496,-34.273,19.619,28.58,5.723,4,'#898373')
 box('#a5a498',-63.408,23.902,-10.01,29.712,.162,18.886)
 roofGlass(-64.444,-10.466,24.014,12.41,12.706,5)
 details.fanRack(-74.958,-11.677,24.027,3,false)
 box('#737a78',-64.527,24.358,-34.254,19.443,.157,28.407)
 for(let i=-2;i<=2;i++)box('#9f9f94',-64.51,24.482,-34.21+i*5.035,19.144,.135,.17,0,direct)
 for(let s of [-1,1]){
    const f=plane(-64.49+s*9.815,-34.279,s*q)
    f('#aca894',0,23.988,.181,28.644,1.41,.392)
    for(let i=-2;i<=2;i++){
       const u=i*5.434
       f('#726d64',u,14.799,.262,.441,17.793,.751)
       f('#aaa394',u,14.824,.657,.316,17.724,.091,direct)
       f('#a6a194',u,5.82,.512,.762,.636,1.293)
    }
    for(let k=0;k<4;k++){
       const y=6.033+k*4.477
       f('#c1baa8',0,y,.431,28.649,.235,.922)
       if(s>0)for(let t=0;t<3;t++)f('#898982',0,y+2.516+t*.213,.58,28.512,.102,.189,direct)
    }
 }
 for(let i=-2;i<=2;i++)box('#bab6a7',-64.511,5.621,-34.271+i*4.666,19.364,.221,.272)
 box('#b1afa1',-65.613,.017,-33.916,28.89,.078,14.757)
 bridge(18.426,-10.424,17.132,18.817,6.198,3,'#8f8572')
 wing(93,-32.416,24.74,20,4,'#998f7e',q,1,false,false)
 wing(93,-75.602,17.788,20,4,'#9e9789',q,3,false,false)
 bridge(93,-55.74,19.752,22.074,6.27,3,'#9c9380')
 bridge(23,-52.219,17.761,64.43,5.925,3,'#999283')
 // Enclose only the upper passages of the small C courtyard.
 bridge(-27.113,-67.006,11.72,35.022,5.925,3,'#9c9283')
 bridge(-3.56,-79.446,35.438,10.11,5.925,3,'#948879')
 bridge(-3.56,-52.714,35.438,6.437,5.925,3,'#948879')
 box('#aaa79b',-3.574,.027,-64.916,35.581,.075,24.315)
 lawn(-3.547,-65.148,27.117,13.778)
 tree(-3.79,-62.764,8.32,2)
 tree(-11.633,-63.311,6.419,0)
 tree(6.443,-62.547,7.113,0)
 for(let s of [-1,1])garden(-3.563,-65.096+s*6.843,26.893,.829,.704)
 // A continuous offset parapet links the three galleries around C's
 // rectangular light well, with two short thresholds at ground level.
 for(const [x,z,w,d] of [[-27.113,-67.006,11.72,35.022],[-3.56,-79.446,35.438,10.11],[-3.56,-52.714,35.438,6.437],[23,-52.219,17.761,64.43]]){
   const h=19.905
   for(let s of [-1,1]){
      box('#b8aa94',x+s*(w*.5-.16),h+.423,z,.335,.75,d)
      box('#b8aa94',x,h+.431,z+s*(d*.5-.17),w,.773,.349)
      box('#d3cabc',x+s*(w*.5-.174),h+.865,z,.455,.147,d+.124,0,direct)
      box('#d3cabc',x,h+.867,z+s*(d*.5-.186),w+.072,.145,.442,0,direct)
   }
   for(let i=-2;i<=2;i++){
     const u=x+i*.181*w,v=z+i*.178*d
     if(w>d){
       box('#9c9f91',u,h+.193,z,.155,.083,d-.509,0,direct)
       box('#dad7c5',u,5.777,z,.397,.298,d)
     }else{
       box('#9c9f91',x,h+.193,v,w-.563,.076,.145,0,direct)
       box('#dad7c5',x,5.777,v,w,.298,.394)
     }
   }
 }
 for(let [x,z,s,l] of [[-21.253,-65.051,1,18.096],[14.118,-65.051,-1,18.096],[31.883,-53.117,1,61.782]]){
    const f=plane(x,z,s*q)
    for(let k=0;k<3;k++){
       const h=9.304+4.47*k
       f('#4b6264',0,h,.497,l-.343,.122,.273,direct)
       for(let j=0;j<3;j++)f('#a6a799',0,h+j*.22,.704,l-.314,.081,.385,direct)
    }
    for(let j=-2;j<=2;j++)f('#8f887a',j*l*.216,12.471,.224,.247,13.252,.674)
 }
 details.fanRack(23.756,-69.671,20.083,4,false)
 roofGlass(23.328,-38.894,20.059,15.011,6.333,6)
 details.lantern(-4.482,-79.437,20.102,17.142,5.462,6,'#557c8a',.118)
 for(let i=-3;i<=3;i++)box('#777c75',-3.581+i*4.116,.085,-57.721,.151,.066,.151,0,direct)
 // A covered stair runs toward the western annex at the end of the
 // south gallery. Keep the photographed language-school door clear.
 bridge(-43.853,-55.941,21.782,7.421,5.866,2,'#a29b8c')
 for(let j=-2;j<=2;j++)box('#b0b1a5',-43.86+4.131*j,15.572,-55.935,.199,.217,7.38)
 for(const s of [-1,1]){
   const f=plane(18.426,-10.424+s*9.41,s===1?0:pi)
   f('#796e61',0,6.246,.312,17.633,.623,.982)
   f('#c0b49c',0,6.662,.417,17.459,.271,1.218)
   f('#4f5b5a',0,5.721,.401,16.517,.551,.772)
   for(let i=0;i<3;i++){
      const h=8.479+i*4.366
      grid(f,0,h,.261,14.788,3.022,8,2,'#365164')
      f('#b2a994',0,h-1.541,.439,15.024,.278,1.06)
      f('#8e8b80',0,h+1.677,.447,15.164,.184,.998)
      for(let k=0;k<3;k++)f('#81877d',0,h+.847+.249*k,.771,14.898,.083,.338,direct)
   }
   for(const t of [-1,1])f('#a89b88',t*7.934,13.267,.326,1.341,13.857,.829)
 }
 for(let i=0;i<7;i++)box('#b5af9f',18.424,6.127,-18.813+2.793*i,17.14,.277,.418)
 box('#bcbbae',18.426,.021,-10.028,16.632,.085,30.221)
 for(let k=-1;k<=1;k++)box('#8a8a81',18.426+k*3.446,.077,-10.024,.06,.032,30.221,0,direct)
 // Lower open passage along the east court, with narrow concrete fins
 // enclosing the end stair. On the opposite side the landing faces D1.
 for(let k=0;k<2;k++){
    const planeX=k?82.818:103.117
    const f=plane(planeX,-34.423,k?-q:q)
    const u=k?-7.658:7.658
    f('#a09888',u,9.717,.364,8.736,19.434,.755)
    grid(f,u,9.643,.863,6.476,16.978,4,4,'#293e4d')
    for(let i=-4;i<=4;i++)f('#b5a892',u+.735*i,9.517,1.241,.214,17.339,.817)
    f('#cec4ac',u,18.219,1.263,8.739,.254,1.468)
    for(let j=0;j<5;j++)f('#888478',u,2.791+j*3.492,.957,7.374,.153,.874)
 }
 {
   const direct=teachingLight(false)
   const p=plane(65,-17.85)
   p('#e9e5d8',0,2.23,0,14,4.46,.21,direct)
   p('#d2c7b6',0,.131,7.9,14,.228,16,direct)
   p('#d8d7cf',0,4.27,7.9,14,.183,16,direct)
   p('#867663',.313,2.403,.144,5.031,2.671,.135,direct)
   for(let y of [1.77,3.033])p('#294d40',.313,y,.239,4.874,1.171,.089,direct)
   // The projector rolls down over the left side of the double green
   // board. Keep the right rail, chalk ledges and radiator visible.
   for(let x of [-2.139,.299,2.771]){
      p('#b2a694',x,2.388,.302,.079,2.631,.142,direct)
      p('#504a3d',x+.057,2.398,.318,.035,2.477,.099,direct)
   }
   for(let h of [1.119,2.382,3.715]){
      p('#7b7059',.31,h,.318,5.076,.12,.138,direct)
      p('#b6af9c',.306,h+.054,.389,5.093,.035,.057,direct)
   }
   p('#a49b85',.296,1.062,.386,5.219,.067,.272,direct)
   for(let i=0;i<3;i++)p(i===2?'#e3c590':'#ebeadc',.655+.126*i,1.129,.45,.116,.041,.047,direct)
   p('#827963',1.314,1.141,.457,.262,.095,.134,direct)
   p('#414044',-1.577,2.516,.542,3.953,2.542,.112,direct)
   roomPanel(2,63.423,2.508,-17.237,3.789,2.405)
   p('#b2afa0',-1.543,3.859,.539,4.242,.117,.178,direct)
   p('#353334',-1.577,1.236,.551,4.041,.057,.143,direct)
   for(let t of [-1,1]){
      p('#555555',-1.576+t*1.994,3.945,.554,.075,.206,.082,direct)
      p('#b7b2a5',1.948+t*.802,3.967,.967,.036,.489,.051,direct)
   }
   p('#e4e2d2',2.24,3.789,.957,2.777,.123,.178,direct)
   p('#9e9e94',2.24,3.732,.924,2.691,.051,.094,direct)
   for(let i=-7;i<=7;i++){
     p('#909086',.642*i,4.165,6,.019,.017,12,direct)
     p('#909086',0,4.162,4.48+.61*i,13,.019,.016,direct)
     if(i%3===0)for(let z of [1.882,5.527,8.371])p('#fffdf8',.642*i,4.154,z,.58,.041,.51,screen)
   }
   p('#898d86',.117,4.03,2.733,.101,.288,.121,direct)
   p('#545955',.117,3.914,2.744,.424,.183,.286,direct)
   p('#a6a79c',.117,3.784,2.711,.688,.203,.546,direct)
   p('#292d34',.118,3.755,2.993,.566,.127,.063,direct)
   for(let i=0;i<9;i++)p('#8e908b',-.091+i*.022,3.765,3.038,.009,.085,.034,direct)
   rod('#343538',[65.231,3.766,-14.817],[65.231,3.766,-14.736],.154)
   rod('#486477',[65.231,3.766,-14.747],[65.231,3.766,-14.702],.116)
   for(let i of [-1,1]){
      const u=i*2.577
      pole('#8b8d88',65+u,4.013,-16.268,.094,.32)
      pole('#afaea4',65+u,3.92,-16.268,.187,.112)
      p('#cfccc1',u,3.933,1.58,.92,.037,.121,direct)
   }
   p('#d1ccbc',2.126,.812,1.243,1.481,1.141,.722,direct)
   p('#958e82',2.126,1.414,1.246,1.587,.267,.819,direct)
   p('#bfb8a5',2.123,1.561,1.222,1.584,.069,.853,direct)
   p('#a7a496',2.116,.291,1.287,1.533,.124,.842,direct)
   for(let t of [-1,1])p('#a9a798',2.124+t*.649,.812,1.627,.052,.962,.047,direct)
   p('#7f7a68',1.573,1.16,1.633,.149,.096,.03,direct)
   p('#789669',1.548,1.16,1.651,.041,.044,.027,direct)
   for(let i=0;i<6;i++)p('#b6b1a2',2.487,.533+i*.032,1.632,.371,.013,.015,direct)
   for(const t of [-1,1]){
      const cx=t*4.352
      p('#8f897d',cx,.574,.176,1.533,.644,.142,direct)
      for(let j=0;j<14;j++){
         const x=cx+(j-6.5)*.104
         p('#b4ac9c',x,.581,.273,.067,.595,.156,direct)
         p('#d0cbb7',x,.88,.258,.068,.036,.119,direct)
      }
      for(let y of [.287,.883])p('#a29b8b',cx,y,.298,1.727,.062,.083,direct)
      p('#b9b8ad',cx+t*.724,.496,.252,.096,.773,.101,direct)
      p('#eeeddb',cx,1.631,.172,1.024,.434,.092,direct)
      p('#8c8884',cx,1.739,.236,.862,.042,.044,direct)
      for(let i=0;i<4;i++){
         p('#969582',cx,1.666-i*.048,.242,.617+.041*i,.017,.026,direct)
         p('#c5c3b3',cx-.532+i*.202,1.258,.164,.152,.126,.089,direct)
      }
   }
   for(let j=0;j<5;j++)for(let i=-8;i<=8;i++){
     if(Math.abs(i)===5)continue
     const u=i*.556,v=j*.873+3.817
     p('#244479',u,.735,v,.516,.573,.099,direct)
     p('#305287',u,.792,v+.049,.456,.384,.064,direct)
     p('#838585',u,.683,v+.084,.108,.043,.026,direct)
     p('#2a3136',u,.391,v,.477,.291,.063,direct)
     p('#27416b',u,.524,v-.185,.488,.092,.382,direct)
     p('#b8a78f',u,.756,v-.55,.551,.054,.372,direct)
     p('#514738',u,.719,v-.373,.547,.036,.059,direct)
     for(let t of [-1,1])p('#5c6162',u+t*.228,.517,v-.443,.033,.511,.116,direct)
   }
 }
 // The south roof is not a generic flat finish. Three separated
 // double strips, an offset light shaft and a grey north return can be
 // distinguished in the overhead view.
 for(let j=0;j<3;j++){
    const x=39.187+j*23.026
    details.solar(x,-11.212,19.348,17.431,7.418,8,2)
    for(let s of [-1,1])box('#a9a79b',x+s*9.05,19.513,-11.213,.263,.406,8.31)
 }
 for(let j=0;j<3;j++)box('#a7aba2',62.142,19.556,-4.434+j*.556,68.856,.232,.227,0,direct)
 box('#a39b8d',96.991,20.47,-4.891,7.841,2.423,7.318)
 box('#bbb8aa',96.977,21.788,-4.894,8.352,.236,7.653)
 details.screens(plane(96.98,-1.236),0,20.618,5.877,1.359,.102,6)
 details.fanRack(94.37,-32.036,19.367,4,false)
 details.fanRack(91.098,-76.316,19.379,3)
 // The pedestrian opening on the east face supports a higher roof.
 const eastCap=6.27+3*4.49+.51
 for(let s of [-1,1]){
    box('#aba492',93+s*9.787,eastCap+.536,-55.74,.339,.936,22.133)
    box('#ccc6b4',93+s*9.794,eastCap+1.033,-55.74,.413,.116,22.353)
 }
 details.lantern(93.438,-55.766,eastCap+.149,11.457,17.154,6,'#4b6772',.092)
 const southD=plane(64.866,-20.018,pi)
 for(let s of [-1,1]){
    southD('#9a9485',s*13.772,9.461,.549,3.244,18.923,1.184)
    grid(southD,s*13.772,9.522,1.223,1.834,16.779,1,8,ink)
    for(let j=0;j<4;j++)southD('#beb6a5',s*6.358,.577+j*4.498,.622,12.668,.293,1.602)
 }
 for(let x of [36.877,69.412])lantern(x,-25.765,4.317)
 const entry4=plane(103.173,-55.76,q)
 entry4('#7a7368',0,6.474,.168,23.051,1.411,1.023)
 for(let i=0;i<8;i++)entry4('#a2a397',0,5.843,-1.211-i*2.09,20.167,.19,.224)
 for(let s of [-1,1]){
   entry4('#b8af98',10.274*s,3.147,.338,1.477,6.294,2.476)
   entry4('#797464',10.274*s,.412,.501,1.556,.823,2.605)
   obstacle(103.487,-55.76-10.274*s,2.476,1.477,6.294)
 }
 entry4('#2c4553',0,6.569,.758,6.43,1.032,.147)
 title('4 号门',104.04,6.574,-55.76,4.492,.878,'#e4e2d8')
 group.children.at(-1).rotation.y=q
 box('#b2b1a9',94.579,.024,-55.832,39.548,.084,14.859)
 // Circular pavilion in the D courtyard. Its exact finishes are inferred.
 for(let i=0;i<17;i++){
    const a=tau*i/17,dx=5.41*Math.sin(a),dz=5.41*Math.cos(a)
    pole('#a59f91',57.258+dx,2.76,-51.531+dz,.237,5.52)
    rod('#97988f',[57.258+dx,5.361,-51.531+dz],[57.258,6.329,-51.531],.138)
 }
 part(cylinder,'#807d73',57.258,5.551,-51.531,11.656,.346,11.656)
 obstacle(57.258,-51.531,8.236,8.236,6.769,5.378)
 const pavilionCap=new T.ConeGeometry(.5,1,34)
 part(pavilionCap,'#929586',57.258,6.033,-51.531,11.532,.876,11.532)
 part(cylinder,'#c0bba7',57.258,5.707,-51.531,11.815,.184,11.815)
 part(cylinder,'#566362',57.258,6.531,-51.531,1.438,.334,1.438)
 for(let j=0;j<17;j++){
    const a=tau*j/17,dx=Math.sin(a),dz=Math.cos(a)
    rod('#b8b8ab',[57.258+5.47*dx,5.749,-51.531+5.47*dz],[57.258+.617*dx,6.469,-51.531+.617*dz],.081)
    obstacle(57.258+5.41*dx,-51.531+5.41*dz,.248,.248,5.51)
    if(Math.abs(dx)>.802||Math.abs(dz)>.851)continue
    box('#836855',57.258+4.768*dx,.627,-51.531+4.768*dz,1.672,.148,.717,a)
    box('#7c7c74',57.258+4.768*dx,.313,-51.531+4.768*dz,.562,.626,.484,a)
 }
 part(cylinder,'#bcb8ac',57.258,.036,-51.531,13.522,.134,13.522)
 box('#adaea4',65.61,.024,-53.112,28.674,.111,7.688)
 for(let j=-8;j<=8;j++)box('#8d8f88',57.28+j*.813,.129,-60.923,.021,.022,5.365,0,direct)
 for(let s of [-1,1]){
    lawn(57.26+s*16,-51.531,13.842,35.58)
    for(let j=-1;j<=1;j++)tree(57.269+s*16,-51.53+11.027*j,6.381+1.728*r(),j===0?2:0)
 }
 wing(-23,-17,48,38,6,'#8d8574',0,4,true)
 // The language school has a dark roof and its own stair lantern,
 // unrelated to the pale, lower D roofs opposite the court.
 box('#656e70',-23,28.566,-17,46.973,.134,36.894)
 roofGlass(-38.447,-21.012,28.661,17.544,8.923,6)
 details.fanRack(-10.447,-7.731,28.665,4)
 details.fanRack(-33.041,-5.788,28.652,3)
 box('#98918a',-22.086,30.015,-24.363,8.665,2.912,11.796)
 box('#c7c5b9',-22.086,31.562,-24.363,9.034,.268,12.147)
 details.screens(plane(-22.086,-18.466),0,30.154,6.716,1.663,.105,6)
 for(let i=0;i<4;i++)box('#9b9b90',-21.732+i*.562,28.901,-12.476,.227,.274,12.337,0,direct)
 for(let i=0;i<7;i++)box('#898b83',-13.517+i*2.084,28.707,-21.74,.113,.14,22.114,0,direct)
 const languageEnd=plane(1.012,-17,q)
 languageEnd('#a29786',0,14.336,.457,8.575,28.684,1.056)
 languageEnd('#2e4c5b',0,13.776,1.099,6.374,25.354,.236,glass)
 for(let i=-2;i<=2;i++)languageEnd('#747975',i*1.587,13.768,1.287,.118,25.348,.182,direct)
 for(let j=0;j<12;j++){
    languageEnd('#626a67',0,2.276+j*2.099,1.305,6.832,.116,.264,direct)
    languageEnd('#a7aa9d',0,2.327+j*2.099,1.431,6.873,.133,.467,direct)
 }
 obstacle(1.493,-17,1.216,8.582,28.666)
 const fl=plane(-23,2)
 for(let s of [-1,1]){
    for(let i=0;i<4;i++){
      for(let k=0;k<6;k++)sash(fl,s*(8.478+3.817*i),2.38+4.61*k,.155,2.347,2.943,'#364654')
      fl('#a99f8a',s*(10.22+3.82*i),13.511,.273,.327,27.02,.621)
    }
    fl(bone,s*6.601,13.84,.67,1.121,27.68,1.818)
 }
 grid(fl,0,16.319,.356,11.902,19.802,6,5,'#315567')
 // The school photograph shows the entrance only. Its left-hand jamb
 // holds the vertical brushed-metal identification plate. Separate panels
 // preserve the dark returns, overhead timber strips and three granite steps.
 {
   const lightStone='#d6cdbd',jamb='#b6b5ac',brushed='#c4c9c8'
   const W=5.412,outer=3.226,hs=.537,gate=.18,lip=gate+2.9
   for(let s of [-1,1]){
      const p=s*(W/2+outer)/2
      fl(s<0?'#938978':'#494846',p,2.095,1.483,.52,3.26,2.97)
      obstacle(-23+p,3.48,.52,2.974,3.72)
      fl('#685f54',p,2.086,lip-.071,.517,3.301,.128)
      for(let i=0;i<7;i++){
         fl(lightStone,p,.776+i*.476,lip-.047,.518,.464,.095)
         if(s<0)for(let j=0;j<3;j++)fl('#ada393',-2.713,.776+i*.476,.57+.974*j,.033,.461,.958)
      }
      // The lateral bay is visibly set back from the projecting name pier.
      fl('#4a5051',s*4.621,2.891,.148,2.771,5.242,.19,glass)
      for(let i=0;i<8;i++)fl('#8c8981',s*4.621,.411+i*.141,.341,2.711,.07,.102)
      for(let i=0;i<3;i++)fl('#8e9391',s*(3.687+.913*i),3.008,.281,.071,3.654,.093)
   }
   fl('#514e47',0,4.029,1.645,6.483,.806,3.113)
   fl('#b2a89a',0,5.326,1.638,6.503,1.838,3.174)
   fl('#d6cdbc',0,6.321,1.68,6.669,.167,3.368)
   obstacle(-23,3.646,6.48,3.151,6.409,3.61)
   for(let j=0;j<23;j++)fl('#895939',0,3.603,.261+j*.125,4.246,.048,.087)
   for(let s of [-1,1])fl('#a39c90',s*2.268,3.596,1.636,.247,.063,2.887)
   fl('#222728',0,2.079,.077,W,3.092,.143)
   for(let j=0;j<4;j++){
      const x=W*(j-1.5)/4
      fl(j===1?'#374448':'#22292e',x,1.535,gate,W/4-.062,1.988,.066,glass)
      fl('#2e373a',x,3.132,gate,W/4-.057,.881,.064,glass)
   }
   for(let j=-2;j<=2;j++){
      const x=W*j/4
      fl(j===0?'#5a6366':brushed,x,2.062,.244,j===0?.044:.074,3.096,.078,direct)
      fl('#5c6464',x+.041,2.062,.271,.014,3.09,.039)
   }
   fl(jamb,0,2.621,.266,W,.167,.089,direct)
   fl('#474949',0,2.697,.331,W,.021,.047,direct)
   fl('#999e9b',0,.595,.289,W,.143,.117,direct)
   for(let s of [-1,1])pole(brushed,-23+s*.176,1.539,2.359,.032,.881)
   // Slim stainless-steel plaque, black brush lettering and the small address plate inside.
   fl('#736e62',-2.934,2.335,lip+.017,.361,1.777,.049)
   fl('#d4d4ce',-2.934,2.335,lip+.061,.339,1.765,.059,direct)
   title('外国语学院',-25.934,2.324,2+lip+.106,.261,1.323,'#262627',true,true)
   fl('#253f6a',-2.688,2.048,2.67,.022,.328,.359)
   fl('#e5e6dd',-2.673,2.165,2.67,.017,.049,.358)
   fl('#8f9086',0,.255,2.116,7.326,.51,4.231)
   fl('#bab7ab',0,.512,2.116,7.354,.05,4.235)
   obstacle(-23,4.116,7.354,4.235,.537)
   for(let j=0;j<3;j++){
      const h=(3-j)*.179,z=4.231+j*.368
      fl('#97958c',0,h/2,z+.181,7.566,h,.373)
      fl('#c8c6bd',0,h-.025,z+.195,7.58,.054,.399)
      obstacle(-23,2+z+.18,7.58,.37,h)
   }
   fl('#535964',2.348,.796,.634,.429,.519,.389)
   fl('#373f48',2.348,1.091,.634,.483,.087,.425)
   fl('#b2babb',2.348,.918,.834,.24,.131,.029)
 }
 forecourt(-23,2.03,48)
 for(let k=-3;k<=3;k++)box('#918f87',-23+k*1.238,.083,9.143,.024,.017,3.736,0,direct)
 for(let s of [-1,1]){
   fl('#b9b5a2',s*4.392,2.158,.307,.143,4.177,.474,direct)
   fl('#6d726e',s*4.387,2.248,.592,.194,.663,.087,direct)
   fl('#e2d7bd',s*4.387,2.278,.663,.148,.438,.087,direct)
 }
 // The second photographed doorway faces the courtyard in this reconstruction.
 // Both entrance photographs are retained. The relative side is inferred.
 {
   const f=plane(-23,-36,pi),cladding='#b5ac9d',edge='#4c4b46',back='#2e414b'
   f('#948c7e',0,12.03,.461,43.81,24.06,.65)
   const bay=(x,w,k,count=4)=>{
      const low=.165+k*4.36,y=low+1.898
      f(back,x,y,.898,w,3.735,.19,glass)
      for(let j=1;j<count;j++)f('#3b4244',x+w*(j/count-.5),y,1.04,.098,3.72,.167)
      f('#393f40',x,y+.794,1.06,w,.119,.173)
      f(cladding,x,low+3.874,1.159,w,.764,.741)
      if(k>0&&x<0)for(let i=0;i<6;i++)f(edge,x,y-1.52+.598*i,1.605,w,.174,.241)
   }
   for(let k=0;k<5;k++){
      for(let x of [-19.7,-15.6,-11.5,-7.4,-3.3])bay(x,4.11,k,3)
      bay(.465,3.414,k,3)
      if(k!==0)bay(5.825,7.251,k,6)
      bay(16.649,10.472,k,8)
   }
   for(let u of [-21.75,-17.65,-13.55,-9.45,-5.35,-1.25,2.18,9.49,11.4,21.86])
      f(cladding,u,10.936,1.198,.633,21.872,1.193)
   f('#69675e',5.726,2.415,1.329,6.738,4.779,.929)
   grid(f,5.705,1.91,1.848,5.481,3.673,5,1,'#223037')
   for(let s of [-1,1]){
      f('#d0cabd',5.725+3.115*s,2.022,3.104,.417,4.045,2.886)
      f('#b5aca1',5.725+3.115*s,1.844,4.498,.657,3.702,.356)
   }
   // Hanging stairwell screen with deep staggered square reveals.
   f(cladding,10.028,12.868,3.164,3.821,17.811,4.018)
   obstacle(-33.028,-39.164,3.821,4.018,21.777,3.963)
   for(let k=0;k<13;k++){
      const y=4.781+k*1.259
      f('#908677',10.028,y-.52,5.191,3.809,.039,.043)
      for(let j=0;j<4;j++)f('#45433e',8.642+.725*j,y,5.204,.27,.268,.061)
   }
   // Projecting gable with a round blue crest, two rows of lettering, and inset glazed doors.
   f('#41413e',5.36,4.393,3.411,5.729,1.173,2.726)
   f('#dad7c8',5.36,4.386,4.804,5.636,.948,.107)
   obstacle(-28.36,-39.411,5.729,2.726,6.725,3.807)
   const fromFront=(u,y,v)=>[-23-u,y,-36-v]
   function gable(p,c,v,m=stone,depth=.103){
      const outline=new T.Shape(p.map(([u,y])=>new T.Vector2(-u,y)))
      const shape=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false})
      part(shape,c,-23,0,-36-v,1,1,1,0,m)
   }
   gable([[2.48,4.963],[5.529,6.466],[8.342,4.963]],'#d6d3c3',4.786,stone,2.722)
   for(let u of [2.481,8.352]){
      rod('#393e3c',fromFront(u,4.988,4.849),fromFront(5.529,6.524,4.849),.167,cube,.216)
   }
   for(let [d,c,z] of [[.869,'#88867f',4.911],[.783,'#f0eee6',4.959],[.711,'#1c5176',5.003],[.483,'#bfd7e2',5.047],[.338,'#17628c',5.094]]){
      part(new T.CylinderGeometry(d/2,d/2,.06,32),c,-28.528,5.615,-36-z,1,1,1,new T.Quaternion().setFromAxisAngle(V(1,0,0),q),direct)
   }
   function plaque(label,u,y,v,w,h){
      title(label,-23-u,y,-36-v,w,h,'#27292b',false,true)
      group.children[group.children.length-1].rotation.y=pi
   }
   plaque('外国语学院',5.433,4.509,4.882,4.479,.493)
   plaque('School of Foreign Studies',5.433,4.131,4.881,4.061,.155)
   // The mountain-shaped screen is perforated, with two staggered ridges.
   const gauze=stone.clone()
   gauze.customProgramCacheKey=()=> 'academic-perforations'
   gauze.onBeforeCompile=s=>{
      s.vertexShader='varying vec2 perforation;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n perforation=position.xy;')
      s.fragmentShader='varying vec2 perforation;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 t=perforation*13.62;
        float p=1.-smoothstep(.17,.306,length(fract(t)-.5));
        outgoingLight*=.985-.604*p;
        #include <opaque_fragment>`)
   }
   gable([[-1.202,.637],[-1.202,5.0],[.33,6.145],[1.69,5.247],[1.69,.637]],'#d3dbdc',3.122,gauze)
   gable([[-1.104,.621],[-1.104,4.094],[1.342,5.886],[2.484,5.171],[2.484,.621]],'#ccd5d8',3.41,gauze)
   f('#853339',.653,.395,3.173,3.776,.791,.812)
   f('#aea799',0,.026,7.532,42.3,.072,15.624)
   for(let i=-6;i<=6;i++)f('#938e84',i*2.815,.068,7.449,.047,.015,14.792)
   tree(-11.032,-42.381,10.402,2)
   lantern(-9.416,-41.422,4.542)
 }
 const east=plane(52,0)
 // Return the end of D1 in the same material family as the northern
 // teaching court. Cable trays are mounted below the mechanical screens.
 for(let k=0;k<4;k++)for(let i=0;i<6;i++){
    const a=1.026+i*5.818,h=1.369+k*4.591
    east('#91938b',a,h,.814,2.15,1.107,.631)
    east('#4e5a5d',a,h,1.176,1.862,.937,.109)
    for(let j=0;j<5;j++)east('#a4a69e',a,h-.347+j*.169,1.286,1.881,.061,.132)
    east('#696c68',a,h-.661,.727,5.833,.078,.108)
 }
 for(let s of [-1,1]){
    const g=plane(103.307,-55.766+20.087*s,q)
    g('#a39a86',0,9.377,.841,8.384,18.754,2.207)
    grid(g,0,9.166,2.011,6.747,16.155,4,7,'#2a4556')
    for(let j=0;j<7;j++)g('#b3ada0',0,2.909+2.257*j,2.325,7.112,.222,.828)
    obstacle(104.148,-55.766+20.087*s,2.123,8.384,18.754)
    entry4('#997e5f',s*7.621,2.513,-.666,1.778,4.964,2.748)
    entry4('#395062',s*7.621,2.544,.774,1.456,2.616,.142)
    for(let j=0;j<4;j++)entry4('#cccec3',s*7.621,3.313-j*.476,.862,1.12,.067,.034)
    obstacle(102.501,-55.762-s*7.621,2.793,1.796,4.966)
 }
 east('#a79679',39,9.632,.228,11,19.264,.521)
 title('教学东楼',91.438,13.749,.541,1.875,7.487,'#ece8da',true,true)
 title('D座',91.438,8.568,.542,4.417,2.311,'#d69d45',false,true)
 porch(42,.381,15.09,'',M)
 forecourt(46,.111,65)
 garden(6.31,6.16,4,.86,.641)
 commit()



 // Compact hatchbacks along the two photographed parking shoulders.
 const extrusion=(profile,width,bevel)=>new T.ExtrudeGeometry(
    new T.Shape(profile.map(([v,y])=>new T.Vector2(-v,y))),
    {depth:width,bevelSegments:2,bevelThickness:bevel,bevelSize:bevel,bevelEnabled:true}
 ).translate(0,0,-width/2)
 const bodyShell=extrusion([[2.273,.404],[2.284,.719],[2.01,.884],[.997,.956],[-1.591,1.029],[-2.206,.916],[-2.266,.377],[-1.986,.294],[1.958,.284]],1.683,.069)
 const cabin=extrusion([[1.144,.931],[.353,1.541],[-.801,1.556],[-1.603,1.029]],1.487,.061)
 function parked(x,z,paint,yaw=0){
   const f=plane(x,z,yaw),sn=Math.sin(yaw),cs=Math.cos(yaw)
   const place=(u,y,v)=>[x+cs*u+sn*v,y,z-sn*u+cs*v]
   part(bodyShell,paint,x,.081,z,1,1,1,yaw+q,direct)
   part(cabin,'#2c414b',x,.065,z,1,1,1,yaw+q,direct)
   f('#484842',0,.089,0,1.84,.023,4.35)
   f(paint,0,1.659,-.241,1.514,.076,1.265,direct)
   f('#282e32',0,.653,2.367,1.317,.236,.064,direct)
   f(satin,0,.819,2.336,1.345,.051,.086,direct)
   f('#2a5778',0,.543,2.419,.474,.163,.032,direct)
   f('#b3bbbf',0,.638,-2.359,.514,.149,.032,direct)
   for(let s of [-1,1]){
     for(let [v0,y0,v1,y1] of [[1.164,.994,.356,1.675],[-1.619,1.075,-.867,1.693],[-.231,1.084,-.236,1.653]])
        rod(paint,place(.796*s,y0,v0),place(.787*s,y1,v1),.077)
     f(paint,s*.942,1.145,.826,.292,.142,.247,direct)
     f('#edead1',s*.627,.86,2.238,.409,.183,.161,direct)
     f('#a83329',s*.596,.857,-2.282,.455,.228,.124,direct)
     f('#342f2d',s*.934,.427,0,.058,.121,2.196,direct)
     for(let t of [-1,1]){
        const v=t*1.461
        rod('#272728',place(s*.724,.439,v),place(s*.993,.439,v),.719)
        rod('#9ea3a1',place(s*.998,.439,v),place(s*1.018,.439,v),.452)
        rod('#55595e',place(s*1.021,.439,v),place(s*1.034,.439,v),.173)
     }
   }
   obstacle(x,z,1.94*Math.abs(cs)+4.628*Math.abs(sn),1.94*Math.abs(sn)+4.628*Math.abs(cs),1.684)
 }
 // The 2024 wayfinding photograph looks south from the dining halls.
 // This is the part of the transverse block aligned with C's north court.
 site('教学东楼 C 座 · 北侧五号指示牌',1305,764,pi)
 {
    const f=plane(0,0),greyStone='#94928b',shadowBand='#55544e',frame='#34465b'
    // The north facade is recessed behind two different parapet heights.
    // Place it in front of the continuous return shared with teaching.js.
    for(let [u,w,h] of [[-13.535,24.23,25.893],[14.921,31.318,24.917]]){
       f(greyStone,u,h/2,.893,w,h,1.208)
       obstacle(u,.903,w,1.208,h)
       f('#777972',u,h+.04,.886,w+.185,.145,1.274)
       f('#9e9d92',u,h-.094,-1.171,w,.262,5.254)
       f('#a5a29b',u,.478,1.575,w,.976,.192)
    }
    f('#55534d',-1.093,11.874,.494,.729,23.748,.524)
    f('#737370',-1.039,11.762,.807,.111,23.524,.144)
    f('#888780',6.937,25.506,-4.218,5.274,2.731,5.219)
    f('#b8b9b2',6.937,26.911,-4.218,5.693,.242,5.496)
    for(let k=0;k<5;k++){
       const y=2.972+k*4.287
       for(let i=0;i<15;i++){
          if(i===8||i===9)continue
          const x=i<8?-23.475+i*2.734:19.014+(i-10)*2.472
          const a=y+(i<8?.746:0)
          f(shadowBand,x,a,1.546,1.977,2.911,.093)
          f('#283e56',x,a+.08,1.615,1.602,2.477,.089,glass)
          f(frame,x,a+.619,1.717,1.659,.078,.128)
          f(frame,x,a+.089,1.723,.086,2.496,.097)
          f('#a29c90',x,a-1.272,1.847,1.92,.337,.666)
          for(let s of [-1,1])f('#969287',x+s*.927,a,1.906,.203,2.856,.82)
          f('#7e7c72',x,a+1.437,1.905,2.064,.119,.898)
          if((k===4&&i===1)||(k===2&&i===4)||(i===14&&k===2)){
             f('#b8bbb5',x+.23,a-1.056,2.417,1.163,.859,.546)
             f('#717875',x+.093,a-1.055,2.71,.74,.721,.055)
             for(let j=0;j<5;j++)f('#adb2b1',x+.09,a-1.36+.144*j,2.784,.683,.051,.085)
          }
       }
       grid(f,8.951,y,1.542,14.768,3.495,8,2,'#203549',false)
    }
    // Pale tile screen carried above an unenclosed ground-floor passage.
    f('#c3bbaa',10.535,13.028,2.188,7.525,15.291,2.446)
    obstacle(10.535,2.188,7.534,2.442,20.671,5.381)
    for(let i=0;i<6;i++)for(let k=0;k<12;k++){
       f('#3d4145',7.617+i*1.167,6.307+k*1.153,3.441,.309,.307,.069)
       f('#9c9c93',7.617+i*1.167,6.124+k*1.153,3.471,.353,.053,.107)
    }
    for(let k=0;k<16;k++)f('#a6a498',10.53,5.499+k*.99,3.421,7.514,.027,.029)
    for(let s of [-1,1]){
       f('#a2a098',10.54+s*3.311,2.707,2.407,.465,5.414,1.149)
       obstacle(10.54+s*3.311,2.407,.465,1.149,5.414)
    }
    f('#79776b',10.545,5.365,2.285,7.637,.254,2.541)
    f('#dad4c5',17.536,11.456,1.876,.23,22.913,.379)
    title('教学东楼',11.995,23.16,1.665,5.695,1.451,'#eeece1',false,true)
    title('C',15.807,23.556,1.675,2.812,2.829,'#ddb345',false,true)
    title('座',18.198,23.29,1.693,1.896,1.91,'#e1b33d',false,true)
    // Parking shoulder, grass, trees and clipped hedge: keep the alignment
    // of the C nameplate and the prominent metal guide clear.
    box('#93958f',9.146,.029,27.884,17.01,.085,44.881)
    box('#b7afa1',2.171,.033,49.369,5.473,.095,19.572)
    lawn(-5.625,36.521,11.984,35.85)
    garden(-1.597,32.312,2.009,28.331,1.111,'#405d2d')
    for(let i=0;i<5;i++){
       tree(-6.876-i*3.075,9.17+(i%2)*8.929,9.9+i*1.618,i%2)
       tree(22.741+i*2.768,9.774+(i%3)*5.446,8.351+i*2.04,2)
    }
    tree(-7.104,30.746,11.977,2)
    for(let j=0;j<7;j++){
       const v=10.559+j*3.413
       box('#d7d6c5',13.262,.083,v-1.601,6.55,.021,.108)
       parked(13.081,v,j===0?'#cdd1ce':j===3?'#263140':j===6?'#8995a0':'#a3acb4',-q)
    }
    // Physical aluminium pylon with a red district number and a vector
    // circulation diagram drawn from the published teaching directory.
    const placard=document.createElement('canvas')
    placard.width=600;placard.height=1740
    const cg=placard.getContext('2d')
    const rect=(x,y,w,h,c)=>{cg.fillStyle=c;cg.fillRect(x,y,w,h)}
    const line=(str,x,y,px,t='#f4efe6',align='left')=>{
      cg.textAlign=align;cg.textBaseline='middle';cg.fillStyle=t;cg.font='bold '+px+'px "Microsoft YaHei",sans-serif';cg.fillText(str,x,y)
    }
    const circle=(x,y,d,c)=>{cg.fillStyle=c;cg.beginPath();cg.arc(x,y,d,0,tau);cg.fill()}
    const metallic=cg.createLinearGradient(0,0,0,1740)
    metallic.addColorStop(0,'#3f474a');metallic.addColorStop(.41,'#565655');metallic.addColorStop(.81,'#6d6861');metallic.addColorStop(1,'#514f4b')
    rect(0,0,600,1740,metallic)
    circle(78,83,52,'#994537');line('5',78,81,69,'#f3e6ce','center')
    line('教学东楼室外引导牌',153,76,34);line('INDEX MAP OF CAMPUS',154,111,20)
    rect(0,176,600,42,'#756e64')
    for(let i=0;i<3;i++){
       const y=286+144*i
       rect(0,y-67,600,9,'#282727')
       line(['↑','↗','↓'][i],i===1?530:77,y,107,'#faf4e2','center')
       line(['教学楼 C / D2 / D1 栋','教学楼 B1 / B2 栋','云天苑餐厅'][i],i===1?441:138,y,31,'#fff8ed',i===1?'right':'left')
    }
    rect(0,652,600,511,'#d7cbb4')
    for(let x of [79,242,547])rect(x,652,36,511,'#ebe4d8')
    for(let y of [739,1084])rect(0,y,600,34,'#eee8df')
    const mapBlock=(x,y,w,h,col,caption)=>{
       rect(x,y,w,h,'#77736a');rect(x+3,y+3,w-6,h-6,col)
       line(caption,x+w/2,y+h/2,17,'#383635','center')
    }
    mapBlock(105,799,149,53,'#97b7c6','B1 栋');mapBlock(105,937,149,41,'#97b7c6','B2 栋')
    mapBlock(246,870,150,104,'#c47471','C 栋');mapBlock(392,862,135,38,'#d7be79','D2 栋')
    mapBlock(396,985,132,43,'#c6c368','D1 栋');mapBlock(166,1026,165,51,'#a59f91','A 栋')
    circle(344,738,16,'#242323');line('↓',344,737,23,'#fff','center')
    circle(535,1211,37,'#d4cebd');circle(535,1211,32,'#64615b')
    line('NWPU',535,1211,17,'#f9f3df','center')
    for(let [i,c]of [...'西北工业大学'].entries())line(c,549,1282+i*38,34,'#f5eddb','center')
    cg.save();cg.translate(516,1275);cg.rotate(q);line('Northwestern Polytechnical University',0,0,14);cg.restore()
    const tex=new T.CanvasTexture(placard);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const sign=new T.Mesh(new T.PlaneGeometry(1.036,2.994),new T.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:'#595959'}))
    const z=52.92
    sign.position.set(0,1.653,z+.099);group.add(sign)
    box('#454441',0,1.652,z,1.061,3.021,.174)
    box('#898882',0,.127,z,1.284,.112,.454)
    for(let i of [-1,1])box('#282b2e',i*.468,.129,z,.041,.115,.106)
    obstacle(0,z,1.062,.186,3.136)
 }
 commit()

 // The long court axes can be read from the photograph taken above the
 // university's east entrance. Column heads are inset from their portal frames.
 function boxFrame(f,x,y,v,w,h,b,d,c){
    for(let s of [-1,1]){
       f(c,x+s*(w-b)*.5,y,v,b,h,d)
       f(c,x,y+s*(h-b)*.5,v,w-b*2,b,d)
    }
 }
 function windowsAndRails(f,x,width,N,F,depth=.129,col=ink,style=0){
   const step=width/N
   for(let i=0;i<N;i++){
      const u=x+step*(i+.5-N/2)
      f('#a19f93',u-step*.5,2.306*F,depth+.18,.316,F*4.61,.766)
      for(let k=0;k<F;k++){
         const y=(k+.54)*4.61
         sash(f,u,y,depth,step-.754,style===2?3.467:3.07,col)
         if(k>0&&style!==2){
            const n=style===1?1:3
            for(let t=0;t<n;t++)f('#818787',u,y-1.57+t*.469,depth+.596,step-.34,.07,.099,direct)
            f('#666d70',u+.271*step,y-1.061,depth+.58,.069,1.018,.099,direct)
            if(style===1){
               f('#b9b7ad',u,y-.886,depth+.66,step-.676,1.196,.193)
               for(let k=0;k<4;k++)f('#767b7c',u,y-1.219+.211*k,depth+.762,step*.662,.084,.172)
            }
         }
      }
   }
 }
 function perforated(f,x,y,v,w,h,n,m,col=E){
   f(col,x,y,v,w,h,.451)
   for(let i=0;i<n;i++)for(let k=0;k<m;k++)f('#5c5e57',x+w*.839*((i+.5)/n-.5),y+h*.814*((k+.5)/m-.5),v+.251,.39*w/n,.377*h/m,.082,direct)
 }
 function court(x,z,w,d){
   box('#a6a69d',x,.018,z,w,.071,d)
   for(let s of [-1,1])for(let t of [-1,1]){
      const u=x+s*(w*.202+1.797),v=z+t*(d*.198+1.916)
      lawn(u,v,w*.398,d*.395)
      garden(u,v+t*(d*.198-.61),w*.37,.892,.655)
      tree(u,v,6.419+r()*3.819,r()<.47?2:0)
      tree(u+s*w*.118,v+t*d*.09,5.441+r()*1.747,2)
      lantern(u-s*w*.186,v-t*d*.194)
   }
 }
 // The school photo is the north face. The aerial over the east gate shows
 // a U-shaped court and a short enclosed bridge to the separate east hall.
 // Local +X is west, +Z north. The two roof openings are different: a true
 // open well in the east half, and a ridge lantern over the west hall.
 site('电子信息学院',1458,1299.5,pi)
 {
   const skin='#918f88',rim='#a49f91',lift='#c3c0b6',shade='#666b68'
   const H=24.56
   mass(8.33,-12.61,80.16,18.78,H,skin)
   mass(-38.214,-15.878,13.046,12.244,H,skin)
   mass(0,-80.84,96.45,23.69,H,skin)
   mass(39.694,-45.497,17.061,47.01,H,skin)
   const outer=plane(0,-3.22)
   details.facade(plane(0,-91.685,pi),93.936,21,5,{air:2,infill:skin})
   details.facade(plane(0,-22,pi),60.34,13,5,{air:3,infill:'#928f86'})
   details.facade(plane(0,-68.995),90,19,5,{infill:'#8e8c84'})
   details.facade(plane(48.231,-47.991,q),84.845,18,5,{air:2,infill:skin})
   details.facade(plane(31.164,-45.496,-q),43.628,10,5,{infill:'#968f84'})
   details.facade(plane(-48.225,-80.84,-q),20.862,5,5,{infill:skin})
   court(-5.25,-45.495,71.531,45.835)
   // Three deep returns at the gable. The elevator shaft stands free and
   // is visible through the same opening from the north and the east.
   box(rim,-.515,24.821,-1,98.21,3.049,3.761)
   box('#aca698',-.515,26.403,-1,98.311,.156,3.928)
   for(const x of [-48.042,-31.887,47.216]){
     mass(x,-1.064,3.128,3.858,23.324,rim,false)
   }
   box(rim,-48.039,24.81,-10.777,3.136,3.062,18.651)
   mass(-48.042,-19.68,3.14,3.666,23.325,rim,false)
   mass(-39.934,-7.216,9.411,8.781,28.935,lift)
   for(const f of [plane(-39.934,-2.826),plane(-44.64,-7.216,-q)]){
     for(let j=0;j<6;j++)for(const s of [-1,1])for(let k=0;k<2;k++){
       f('#3e4a51',s*.984,2.111+j*4.61+k*1.12,.085,.56,.546,.138,glass)
     }
   }
   title('电子信息学院',-38.579,24.844,.955,17.11,2.386,'#edb858',false,true)
   // Paired small air-conditioning grilles leave a clear band below every sill.
   details.facade(outer,18.407,6,5,{x:-20.351,air:2,infill:rim,depth:.801,wide:.749})
   details.facade(outer,10.757,4,5,{x:39.867,air:2,infill:rim,depth:.801,wide:.727})
   grid(outer,11.597,11.865,.071,45.42,22.98,19,5,'#23343c')
   for(let k=0;k<=5;k++){
      const y=k*4.61+.217
      outer(rim,11.61,y,1.308,45.29,1.021,2.569)
      if(k===5)continue
      outer('#a59e92',11.61,y+.847,2.471,45.18,.535,.321)
      for(let j=0;j<3;j++)outer('#707977',11.61,y+1.178+j*.249,2.562,45.21,.069,.103,direct)
      for(let j=0;j<21;j++)outer('#5b676b',-10.473+j*2.21,y+1.339,2.525,.078,.783,.103,direct)
   }
   for(let j=0;j<=5;j++)outer(rim,-11.16+j*9.118,11.8,1.433,.824,23.605,3.289)
   obstacle(7.869,-1.747,74.748,2.957,23.588)
   // Central glass projection. The soffit is open to the sidewalk and
   // the sliding doors sit behind the column line, not in front of it.
   box('#354d62',12.75,12.932,-.45,27.981,12.606,5.556)
   obstacle(12.75,-.45,27.981,5.556,19.236,6.629)
   grid(plane(12.75,2.328),0,12.791,.072,27.889,12.35,15,3,'#16324a',true)
   for(let s of [-1,1]){
     grid(plane(12.75+s*13.991,.053,s*q),0,12.796,.066,4.413,12.373,3,3,'#223b51')
     for(let j=0;j<5;j++){
       const x=12.75+s*(1.846+j*2.455)
       if(j!==0&&j!==2&&j!==4)continue
       box(skin,x,3.315,1.369,.703,6.63,.751)
       obstacle(x,1.369,.703,.751,6.63)
     }
   }
   for(let j=0;j<3;j++){
     const y=9.465+j*4.127
     for(let i=0;i<6;i++){
       const x=1.565+i*4.492+(j%2)*1.817
       if((i*5+j*3)%4<2)continue
       box('#304d5e',x,y,2.685,1.124,1.416,.124,new T.Quaternion().setFromAxisAngle(V(1,0,0),-.234),glass)
       box('#79878b',x,y-.726,2.863,1.18,.068,.17,0,direct)
     }
   }
   box(rim,12.75,19.768,-.519,28.289,1.695,5.912)
   box('#989891',12.75,20.687,-.501,28.407,.152,6.012)
   box('#7b7a76',12.75,6.447,-.379,28.09,.512,5.738)
   grid(plane(12.75,.065),0,3.014,.052,27.912,5.939,14,2,'#273e4c',false)
   for(let i=-5;i<=5;i++)pole('#d4ceba',12.75+i*2.238,6.13,1.467,.493,.091)
   for(const s of [-1,1]){
     pole('#9c9892',12.75+s*.219,1.628,.441,.05,1.035)
     box('#9e9b92',12.75+s*1.977,1.733,.352,.097,3.426,.138)
   }
   forecourt(12.75,3,65.3,10.265)
   for(let u of [-43,-30,-25,39])tree(u,6.243,6.394+3.637*r(),2)
   // Two landings are suspended across the service lane to the east wing.
   for(const z of [-25.191,-69.284]){
     const depth=z>-50?7.033:5.273
     for(let j=0;j<3;j++){
       const y=5.474+j*5.958
       box('#a09a8d',-39.168,y,z,10.213,.749,depth+.658)
       obstacle(-39.168,z,10.213,depth+.658,y+.374,y-.374)
       if(j===2)continue
       for(const s of [-1,1]){
         const face=plane(-39.168+s*5.047,z,s*q)
         face(skin,0,y+.754,.091,depth+.63,1.09,.264)
         for(let k=0;k<3;k++)face('#778283',0,y+1.442+k*.212,.158,depth+.678,.083,.105,direct)
       }
     }
   }
   // A lower support block, narrow bridge posts and the open inner court.
   for(const z of [-30.25,-66.94])for(const u of [-43.214,-35.077]){
     box('#777c76',u,8.657,z,.919,17.312,1.124)
     obstacle(u,z,.919,1.124,17.312)
   }
   const annH=23.677
   for(const z of [-35.04,-62.62])mass(-77.348,z,73.103,13.814,annH,skin,false)
   mass(-59.613,-48.838,37.634,13.77,annH,skin,false)
   mass(-104.71,-48.838,18.38,13.77,annH,skin,false)
   for(const s of [-1,1]){
     const z=-48.835+s*20.695
     details.facade(plane(-77.348,z,s>0?0:pi),70.917,17,5,{infill:skin,air:2,wide:.732,depth:.654})
     box('#aaa69e',-77.348,annH+.27,z-s*.172,73.102,.556,.351)
     box('#a6a59f',-77.349+s*36.386,annH+.27,-48.831,.357,.558,41.218)
     box('#a8a198',-86.972,annH+.296,-48.835+s*6.948,17.221,.656,.298)
     box('#ada69a',-86.978+s*8.541,annH+.296,-48.83,.296,.656,13.71)
     details.facade(plane(-86.962,-48.835-s*6.881,s>0?0:pi),15.414,4,5,{infill:'#797774',wide:.717})
   }
   box('#89857b',-86.973,.015,-48.835,17.07,.067,13.76)
   for(const x of [-104.411,-60.832]){
     box('#a6a49d',x,annH+.046,-48.836,x<-80?17.811:35.1,.11,40.373)
   }
   details.lantern(-60.14,-48.834,annH+.087,18.063,11.066,7)
   details.facade(plane(-40.792,-48.831,q),37.861,9,5,{infill:skin})
   const east=plane(-113.9,-48.831,-q)
   for(const s of [-1,1]){
     details.facade(east,10.378,3,5,{x:14.232*s,infill:'#898983',wide:.693,depth:.561})
     east('#cbc7b9',s*5.683,8.472,1.261,2.345,16.949,2.6)
     obstacle(-115.121,-48.831+s*5.683,2.596,2.345,16.949)
     for(let j=0;j<5;j++)east('#a6a39b',s*5.683,2.98+j*2.486,2.582,2.334,.049,.098)
   }
   grid(east,0,11.306,.188,15.682,21.845,10,5,'#2d414e')
   east('#cbc7b9',0,17.731,1.279,13.717,2.602,2.621)
   east('#9b9b91',0,10.12,.753,4.3,9.996,1.537)
   east('#a79f93',0,5.17,1.312,8.923,.34,2.744)
   // The inset square bays on the east end each have a narrow light
   // down both jambs and a condenser at the centre of the lower ledge.
   for(const s of [-1,1])for(let j=0;j<5;j++){
      const h=2.688+j*4.583
      east('#777970',s*13.169,h,.793,3.111,3.277,.687)
      details.ac(east,s*13.169,h-1.477,1.672,1.141)
      for(let k=0;k<3;k++)east('#657677',s*7.534,h-1.249+k*.237,.617,2.096,.065,.086,direct)
   }
   east('#777672',-19.224,12.066,.613,2.557,24.131,1.321)
   title('电子信息学院',-115.284,17.418,-68.051,1.694,9.586,'#e2ad55',true,true,-q)
   details.screens(east,0,20.251,8.618,1.615,.485,11)
   east('#b8b0a2',0,.042,4.475,24.131,.148,9.194)
   for(let i=-2;i<=2;i++)east('#897f72',i*4.611,.129,4.492,.119,.047,8.968)
   // A small pale building and a covered link are visible between the two
   // schools in the Foreign Languages banner. The two street crossings
   // remain open at ground level; the gallery is carried on slender posts.
   mass(-75.724,-109.918,34.887,16.257,9.176,'#bab9b1')
   box('#575856',-75.721,9.281,-109.921,31.927,.199,13.386)
   const wallEast=plane(-93.168,-109.918,-q)
   for(let i=0;i<10;i++)wallEast('#405359',(i-4.5)*1.367,6.298,.137,.52,3.725,.19,glass)
   for(let i=0;i<3;i++)wallEast('#888d87',0,3.616+i*.181,.213,15.71,.093,.104,direct)
   for(let s of [-1,1])details.facade(plane(-75.721,-109.918+s*8.128,s>0?0:pi),30.517,7,2,{step:4.29,wide:.763,infill:'#a29f96',depth:.628})
   box('#bab9b1',-75.721,9.81,-103.866,33.317,1.181,.312)
   grid(plane(-58.284,-109.918,q),0,4.471,.141,12.418,7.231,6,2,'#364550')
   box('#888a82',-54.477,9.409,-104.53,6.461,.858,73.72)
   box('#737775',-54.477,9.865,-104.53,6.389,.108,73.633)
   obstacle(-54.477,-104.53,6.461,73.72,9.923,8.978)
   for(const v of [-75.638,-96.03,-117.342,-136.281])for(const s of [-1,1]){
      box('#838680',-54.477+s*2.472,4.545,v,.641,9.09,.66)
      obstacle(-54.477+s*2.472,v,.641,.66,9.09)
   }
   for(let i=0;i<14;i++)box('#b4b8af',-54.477,8.922,-70.781-i*5.142,4.951,.147,.349)
   // Roof access on the main block is concentrated at the two eastern ends.
   mass(-39.911,-83.032,10.774,9.68,26.814,'#a19e94')
   details.screens(plane(-39.911,-78.19),0,25.613,5.638,1.13,.109,5)
   for(let s of [-1,1])for(let j=0;j<4;j++)box('#8d8981',-24.975+18.471*j,H+.099,-46.615+s*34.982,.097,.11,20.272)
 }
 commit()
 // Power school, from the east-gate panorama. The northern section is
 // linked to a taller southern block with a light-coloured corner shaft.
 // An independent north-south span keeps the two 20 m end faces
 // behind the east drive and south of the computer school access lane.
 site('动力与能源学院',1571.6,1067.95,q,.699)
 wing(-64.5,-43.5,87,20,5,'#908d84',-q,1)
 wing(64.5,-43.5,87,20,4,'#a09d94',q,1)

 // West approach from the pedestrian circuit. The service-wing address is
 // known; only an entrance crop is available for the recessed soffit and stairs.
 wing(0,-77,109,20,4,'#94938a',pi,0,true,false)
 const energy=plane(0,-87,pi)
 for(let s of [-1,1]){
    const start=s<0?-54.027:20.241,end=s<0?-.74:53.774
    const nu=s<0?11:7,dx=(end-start)/nu
    for(let i=0;i<nu;i++){
       const u=start+(i+.5)*dx
       energy('#b1ac9f',u-dx*.5,9.372,.312,.456,18.744,.811)
       for(let k=0;k<4;k++){
          const y=4.592*k+2.36
          sash(energy,u,y,.122,dx*.731,3.05,'#33424a',k>0)
          if(k===0)for(let j=0;j<8;j++)energy('#636563',u+(j-3.5)*dx*.086,y,.466,.045,2.981,.071)
          if(k>0&&i%2===0){
             energy('#a6a59a',u,y-.997,.548,dx*.553,1.194,.52)
             for(let j=0;j<5;j++)energy('#575f62',u,y-.655-j*.177,.844,dx*.436,.094,.096)
          }
       }
    }
 }
 for(let u of [-.44,20.32])energy('#b0a797',u,9.57,.786,.752,19.14,1.792)
 energy('#928e83',10.08,9.514,1.132,20.176,19.028,2.174)
 grid(energy,10.113,11.716,2.301,16.994,11.261,8,3,'#3d5160')
 grid(energy,10.113,2.835,2.283,9.66,3.749,6,1,'#2e3c47')
 for(let u of [4.876,15.321]){
   energy('#6d6a64',u,2.561,3.096,.744,5.122,2.179)
   obstacle(-u,-90.096,.744,2.179,5.122)
   for(let j=0;j<22;j++)energy('#938f82',u,.886+.17*j,4.244,.761,.038,.082)
 }
 for(let u of [2.384,17.856]){
   energy('#343a3d',u,2.684,2.237,3.728,3.936,.295)
   for(let j=0;j<9;j++)energy('#686d6f',u,.872+j*.129,2.463,3.658,.079,.146)
   for(let j=0;j<13;j++)energy('#696d6f',u-1.622+j*.267,3.276,2.469,.047,2.505,.142)
 }
 energy('#464744',10.029,4.991,3.671,19.641,.218,3.225)
 energy('#c1b7a8',10.029,5.511,3.661,19.779,.934,3.252)
 for(let u of [6.323,10.113,13.789])pole('#ddd7be',-u,4.84,-91.384,.391,.071)
 obstacle(-10.029,-90.67,19.779,3.225,5.976,4.871)
 for(let i=0;i<5;i++){
    const h=.752-.15*i,v=4.141+.568*i
    energy('#99998f',10.093,h*.5,v,19.732,h,.571)
    energy('#bcbcb1',10.093,h-.021,v+.185,19.773,.059,.213)
    obstacle(-10.093,-87-v,19.732,.57,h)
 }
 energy('#afb1a5',10.112,.363,3.009,19.679,.746,1.833)
 obstacle(-10.112,-90.009,19.679,1.833,.746)
 title('动力与能源学院',-10.023,5.488,-92.36,8.374,.943,'#634f33')
 group.children.at(-1).rotation.y=pi
 for(let s of [-1,1]){
   if(s>0){
      garden(-10.12+s*26.31,-93.451,29.351,1.104,.694)
      for(let j=0;j<4;j++)tree(-10.12+s*(13.852+7.739*j),-92.596,6.558+r()*1.597,2)
   }
   lantern(-10.12+s*10.878,-94.001,4.367)
 }

 // A 2019 alumni photograph gives a clear view of the signed frame and
 // perforated light-grey return. Its exact compass bearing is not recorded.
 {
    const shale='#77776b',wallTone='#98958a',panel='#c1b9a5',darkSlot='#32393b'
    const f=energy
    f(wallTone,37.35,21.701,.805,36.984,4.824,1.702)
    box(wallTone,-37.351,21.71,-77.087,36.962,4.84,19.999)
    box('#8c8c85',-37.364,24.187,-77.107,37.113,.211,20.071)
    obstacle(-37.351,-77.13,36.966,20.628,24.271)
    // The uppermost band is continuous, with an open end to the left.
    f(shale,37.667,22.734,3.422,36.273,2.702,4.984)
    f('#999389',37.663,24.109,3.412,36.453,.143,5.196)
    obstacle(-37.666,-90.422,36.278,4.988,24.212,21.364)
    title('动力与能源学院',-26.957,22.735,-92.995,12.545,1.516,'#eeae36',false,true)
    group.children.at(-1).rotation.y=pi
    for(let [x,w] of [[20.308,1.563],[26.167,.97],[29.328,.684],[32.804,.738],[40.855,.72],[44.282,.73],[47.589,.783],[51.091,.852]]){
       f(shale,x,10.655,4.712,w,21.31,2.358)
       obstacle(-x,-91.712,w,2.358,21.31)
       f('#a19e90',x+w*.441,10.527,5.922,.039,21.054,.077)
    }
    f('#5c5a52',23.436,10.785,2.784,4.71,21.57,.73)
    f('#aea996',23.401,10.194,3.293,4.51,20.388,.534)
    for(let j=0;j<5;j++)for(let s of [-1,1])for(let n of [-1,1]){
       f('#3b3c34',23.439+s*.687,1.617+j*4.019+.532*n,3.592,.515,.448,.107)
    }
    for(let j=0;j<5;j++){
       const y=2.273+j*4.146
       for(let u of [27.82,31.1,42.57,45.91,49.34]){
          f('#504f4c',u,y,1.809,3.266,4.105,.539)
          f('#324351',u,y,2.116,2.695,3.049,.131,glass)
          f('#617074',u,y,2.242,.091,3.031,.092)
          f('#616b70',u,y+.78,2.241,2.68,.087,.111)
          f('#ada495',u,y-1.704,3.462,3.548,.804,3.599)
          if(j>0){
            f('#707576',u,y-.528,5.219,3.331,.094,.115)
            for(let t=-3;t<=3;t++)f('#515a5b',u+t*.416,y-.932,5.194,.057,.892,.067)
          }
       }
       for(let i=0;i<4;i++){
          f(darkSlot,51.997+i*.892,y,5.958,.327,2.733,.094,glass)
          f('#aaa18e',52.197+i*.892,y,6.027,.052,2.792,.088)
       }
    }
    f(shale,53.558,10.756,4.658,4.391,21.512,2.496)
    obstacle(-53.552,-91.656,4.39,2.491,21.516)
    f(panel,36.768,11.421,5.292,8.338,16.616,4.643)
    obstacle(-36.768,-92.292,8.338,4.643,19.729,3.113)
    for(let i=0;i<15;i++)f('#aaa391',36.772,3.735+i*1.071,7.633,8.321,.028,.059)
    for(let u of [34.277,39.301]){
       f('#5c5b53',u,15.018,7.652,1.364,5.296,.12)
       f('#36434b',u,15.052,7.736,1.035,4.891,.092,glass)
    }
    for(let u of [35.603,36.861,38.112])for(let j=0;j<9;j++){
       f('#545248',u,8.858+1.136*j,7.68,.25,.256,.094)
    }
    f('#464741',36.769,2.954,5.318,8.34,.258,4.64)
    // Parking stripes and the recessed entrance to the left of the tower.
    box('#a39c92',-37.149,.024,-99.256,37.382,.071,8.719)
    for(let k=0;k<9;k++)box('#d4d1c2',-27.873-3.105*k,.083,-99.21,.089,.026,6.444)
    for(let k=0;k<3;k++)parked(-42.036-3.142*k,-99.273,['#c7c6c2','#273744','#a3a9ac'][k],pi)
    tree(-24.371,-95.463,8.148,2)
    tree(-35.59,-96.141,7.826,0)
    tree(-53.433,-97.68,6.535,2)
    garden(-38.166,-96.12,30.631,1.126,.846,'#4e682a')
    for(let k=0;k<6;k++)box('#616662',-23.427,1.245+.281*k,-90.749,3.651,.146,.114)
 }
 const power=plane(0,-1.984)
 for(let s of [-1,1]){
   let u=s*32.958,F=s<0?5:4
   wing(u,-10.992,43.089,18.016,F,'#9d998e',0,0,true,false)
   windowsAndRails(power,u,40.852,s<0?8:7,F,.142,ink,s>0?1:0)
   power('#b8b1a2',u,F*4.604+.299,1.152,43.041,1.894,2.544)
   for(let j of [-1,1])power('#a8a697',u+j*20.71,F*2.302,1.186,1.656,F*4.611,2.522)
 }
 bridge(0,-14.218,22.83,11.26,5.745,3,'#99988f')
 boxFrame(power,-41,10.8,2.257,16.21,21.51,1.082,1.68,E)
 for(let u of [-47.931,-41,-34.069])power(E,u,10.404,2.527,.911,20.808,1.536)
 power('#a6a194',-33,22.681,2.266,43.332,2.471,1.872)
 title('动力与能源学院',-38.41,22.621,1.29,23.634,2.097,'#f0c066',false,true)
 perforated(power,32.811,10.796,1.421,11.36,12.71,8,7,'#d8d5cc')
 for(let s of [-1,1]){
    const f=plane(64.5*s,-43.5,s*q)
    for(let x of [-24.445,24.445])boxFrame(f,x,10.121,.578,19.611,15.729,.788,.966,'#c1bcb0')
    for(let x of [-35.533,-14.273,14.273,35.533])f('#888d8b',x,9.214,.877,.166,18.428,.166)
    const deck=s<0?23.873:19.266
    // Paired lights over the cross wings are visible in both the aerial
    // and the east-gate panorama. The floor below remains in use.
    if(s>0){
       roofGlass(64.44,-53.466,deck+.096,16.122,7.186,6)
       roofGlass(64.44,-30.483,deck+.096,16.117,7.186,6)
    }else{
       roofGlass(-64.44,-54.283,deck+.096,13.447,6.293,5)
       roofGlass(-64.44,-31.32,deck+.096,13.447,6.293,5)
    }
    details.fanRack(s*64.527,-75.35,deck+.08,2)
 }
 grid(power,32.871,12.172,1.766,4.51,3.261,2,1,ink,false)
 mass(-53.431,-.126,5.463,4.803,20.317,'#c1baab')
 for(let k=0;k<4;k++){
   power(ink,-53.42,2.719+k*4.592,4.447,.814,2.339,.141,glass)
   power(ink,-51.773,2.719+k*4.592,4.447,.711,2.339,.141,glass)
 }
 const pf=plane(0,-66.86)
 pf('#85877b',0,4.244,.673,19.752,8.488,1.552)
 porch(0,-65.383,13.812,'','#949383')
 for(let s of [-1,1])for(let k=0;k<7;k++)pf(dark,s*8.033,.929+.203*k,1.614,2.088,.094,.16)
 // Courtyard end elevations carry recessed stair glazing, steel grilles
 // and short rain shelters. Keep the cross-court walk to the east open.
 for(let s of [-1,1]){
    const inner=plane(s*54.5,-43.445,-s*q)
    inner('#868379',0,9.339,.722,15.154,18.678,1.816)
    grid(inner,0,9.791,1.757,11.485,16.233,6,4,'#354654')
    for(let k=-4;k<=4;k++)inner('#aba797',k*1.453,9.749,2.311,.166,16.887,1.384)
    inner('#64685f',0,2.379,2.89,8.994,4.758,1.527)
    grid(inner,0,2.106,3.712,7.729,3.859,5,1,'#254352')
    inner('#bab7a9',0,4.633,4.637,11.118,.434,4.116)
    obstacle(52.707*s,-43.445,3.713,15.158,18.612)
    obstacle(49.867*s,-43.445,4.091,11.139,4.854,4.391)
    for(let t of [-1,1]){
       const x=s*46.952,z=-43.445+5.224*t
       pole('#646760',x,2.211,z,.227,4.422)
       pole('#7a7b76',x,.511,z,.438,1.022)
       for(let j=0;j<5;j++)inner('#777a6f',t*15.118,5.522+j*2.841,.507,13.292,.149,.819)
    }
    for(let x of [-43.093,-22.477,22.477,43.093]){
       const section=plane(x,s<0?-67.013:-19.934,s<0?0:pi)
       section('#77776b',0,9.459,.419,6.853,18.918,1.119)
       grid(section,0,9.081,1.039,5.429,16.308,3,4,'#374b51')
       for(let j=0;j<8;j++)section('#95958a',0,1.653+j*2.179,1.123,5.969,.317,.591)
       obstacle(x,s<0?-66.447:-20.513,6.86,1.193,18.93)
    }
 }
 court(0,-43.5,104,45)
 // Gold signs on perpendicular elevations, the faceted pale stair turret
 // and the projecting compressor boxes as seen in the 2023 welcome guide.
 {
    const corner=plane(-74.5,-43.5,-q)
    corner('#898982',0,22.717,1.084,87.31,2.329,2.792)
    title('动力与能源学院',-77.101,22.733,-72.271,20.521,1.566,'#ecb347',false,true)
    group.children.at(-1).rotation.y=-q
    const u=-72.462,v=-.48
    part(cylinder,'#bfbcb4',u,10.36,v,10.268,17.032,10.268)
    for(let i=0;i<12;i++){
       const t=i*pi/6,f=plane(u+5.019*Math.sin(t),v+5.019*Math.cos(t),t)
       for(let j=0;j<3;j++){
          const y=5.018+j*5.464
          f('#494d50',0,y,.161,.862,4.181,.387)
          f('#223748',0,y,.377,.573,3.987,.057,glass)
          f('#676662',0,y-.191,.436,.789,.065,.141)
       }
       for(let j=0;j<12;j++)f('#94918a',0,2.361+j*1.385,.151,2.697,.031,.109)
       f('#a9a79f',0,18.862,.226,2.743,.182,.493)
    }
    obstacle(u,v,10.3,10.3,18.989,1.821)
    for(let t of [-1,1])pole('#87867d',u+t*2.098,1.03,v+1.503,.378,2.06)
    for(let j=0;j<4;j++)corner('#adaaa0',31.914,4.023+4.584*j,2.594,11.736,.871,4.333)
 }
 // The alumni group in the 2024 report and the 2018 sign-in board
 // share the same square brick jamb and barred side lights. The original
 // files do not give a compass bearing. Keep the east passage open.
 {
    const p=plane(21.137,-.309),tiles='#b6ada1',iron='#40413e'
    p('#484843',0,2.48,0,17.029,4.96,1.122)
    p('#1f292b',0,2.851,.634,8.486,4.156,.183,direct)
    p('#263538',0,2.42,.776,7.984,3.337,.14,glass)
    for(let s of [-1,1]){
       p('#ada997',s*1.872,2.229,.889,.136,3.075,.124)
       p('#2b302e',s*3.463,2.728,.881,.107,3.793,.138)
       for(let i=0;i<4;i++)p('#d2c7ab',s*(3.576-.336*i),4.455-.121*i,.914,.134,.105,.092,direct)
       p('#5e5d55',s*4.471,2.686,1.009,.716,4.512,1.976)
       for(let j=0;j<42;j++)p('#7f8079',s*4.471,.593+j*.102,2.008,.723,.014,.029,direct)
       p('#2a3434',s*6.659,2.538,.73,3.524,2.449,.289,glass)
       for(let k=0;k<12;k++)p('#7e7f7c',s*(4.972+.297*k),2.523,.966,.038,2.492,.061)
       for(let y of [1.346,2.763,3.779])p('#91918b',s*6.634,y,.968,3.571,.055,.081)
       for(let k=0;k<6;k++)p('#626561',s*6.627,.16+k*.172,.866,3.524,.087,.381)
       for(let k=0;k<4;k++)p('#72726e',s*6.627,3.946+k*.196,.866,3.524,.089,.381)
       p('#a8adab',s*.123,2.057,1.002,.04,.745,.079)
    }
    p('#b3b7ad',0,3.823,.945,4.006,.183,.144)
    p('#aaa99f',0,2.282,.946,.039,2.937,.108)
    p('#5b5a53',0,5.511,1.511,11.107,1.421,3.678)
    for(let i=-5;i<=5;i++)for(let j=0;j<2;j++)p(tiles,i*1.011,5.145+j*.705,3.391,.994,.686,.119)
    for(let i=-1;i<=1;i++)pole('#fff7da',21.137+2.668*i,4.777,2.361,.318,.054)
    p('#b5afa1',0,.323,1.405,10.489,.646,2.906)
    for(let i=0;i<4;i++){
       const h=.638-.142*i,v=3.112+i*.413
       p('#928e84',0,h/2,v,10.578,h,.421)
       p('#c2bcaf',0,h,v,10.615,.035,.467)
       obstacle(21.137,v-.309,10.578,.418,h)
    }
    p('#b7b0a6',0,.034,6.941,13.534,.087,7.752)
    for(let i=-9;i<=9;i++)p('#918c85',.678*i,.081,7.58,.017,.011,6.038)
    obstacle(21.137,.609,10.523,2.96,4.748)
    obstacle(21.137,1.21,11.114,3.689,6.263,4.742)
 }
 // North and south wings have different heights. Make the side elevation
 // turn the corner with a recessed stair strip and projecting screen.
 for(let s of [-1,1]){
    const f=plane(s*74.5,-43.5,s*q),levels=s>0?4:5
    for(let j=-5;j<=5;j++){
       const x=6.985*j
       f('#a9a296',x,levels*2.316,.68,.431,levels*4.632,1.525)
       for(let k=1;k<levels;k++){
          const y=k*4.605
          f('#bdbaad',x,y,.99,6.964,.225,1.482)
          f('#4a5656',x,y+.476,.845,3.315,.685,.467)
          for(let l=0;l<4;l++)f('#84857d',x,y+.198+l*.192,1.129,3.374,.079,.172)
       }
    }
    const x=s>0?30.463:-31.821
    f('#84837e',x,levels*2.363,1.233,9.667,levels*4.726,2.516)
    grid(f,x,levels*2.264,2.563,7.616,levels*4.15,5,levels*2,'#293f48')
    for(let j=-3;j<=3;j++)f('#b5b0a3',x+j*1.179,levels*2.288,2.956,.151,levels*4.311,.929)
    f('#c8c2b5',x,levels*4.674,1.243,9.947,.529,2.939)
    obstacle(s*75.695,-43.5-s*x,2.519,9.667,levels*4.73)
 }
 forecourt(-13.437,0,69,12)
 lawn(38.596,6.336,18.166,4.298)
 garden(38.564,8.531,18.125,.776,.854)
 for(let x of [31.706,38.543,45.3])tree(x,6.339,7.592,2)
 commit()
 // The two legible signs on the School of Management photograph identify
 // the stepped corner and the double row of blue sunshades beyond the vessel.
 site('管理学院',1404,1132,0)
 const mg='#696e76',mgPale='#7d8387',recess='#5d615f',coolBlue='#4c738d'
 // Three broad lights identify the northern lecture block. It is set
 // west of the south return, with a short link to the east gallery.
 wing(-24.225,-68.627,73,27.198,5,mg,pi,1)
 wing(27,-41,42,20,5,'#9a9996',q,0,true,false)
 wing(-26.811,-37.534,35.09,15.091,4,'#94928e',-q,4,false,false)
 box('#928e83',14.641,12.576,-59.536,4.888,16.322,7.782)
 obstacle(14.641,-59.536,4.888,7.782,20.737,4.415)
 for(let s of [-1,1]){
    const f=plane(14.641,-59.536+3.897*s,s>0?0:pi)
    grid(f,0,12.471,.156,4.723,15.31,3,4,'#384f5e')
    for(let i=0;i<4;i++)f('#b7b4ab',0,5.022+i*3.854,.297,5.088,.341,.639)
 }
 box('#b8b6a8',14.666,20.856,-59.532,5.377,.263,8.251)
 for(let i=-1;i<=1;i++){
    const u=-24.377+i*19.566
    details.lantern(u,-69.325,23.984,13.841,8.341,6,'#79a5aa',.116)
    for(let s of [-1,1])box('#aba99b',u+s*7.492,24.064,-69.654,.271,.248,22.653)
 }
 for(const s of [-1,1]){
    const f=plane(-24.26,-68.654+s*13.633,s>0?0:pi)
    for(let i=-2;i<=2;i++)f('#a09f92',i*14.305,11.578,.344,.428,23.156,.733)
    f('#b8b4a5',0,23.891,.231,73.281,.584,.77)
 }
 details.fanRack(-51.467,-59.384,23.973,3)
 details.fanRack(-6.167,-77.638,23.976,3)
 box('#989990',-56.719,25.153,-68.529,6.598,2.748,8.065)
 box('#b9b8aa',-56.719,26.633,-68.529,6.944,.227,8.383)
 details.screens(plane(-56.69,-64.51),0,25.111,5.266,1.628,.121,5)
 const mgWest=plane(-34.369,-37.506,-q)
 mgWest('#a19e90',0,9.849,.477,7.966,19.698,1.09)
 grid(mgWest,0,9.393,1.149,5.818,16.459,3,7,'#375464')
 for(let i=0;i<7;i++)mgWest('#b2b5ad',0,2.811+2.339*i,1.261,6.248,.258,.899)
 obstacle(-35.164,-37.489,1.583,7.961,19.699)
 roofGlass(-26.539,-38.693,19.411,15.861,6.594,5)
 wing(-9.5,-11.21,55,17.58,5,mg,0,0,true,false)
 wing(28.214,-12.263,17.589,15.465,5,mg,0,4,true,false)
 const mf=plane(0,-2.41)
 mf(mg,-9.5,22.692,1.041,55.139,2.778,2.834)
 for(let i=0;i<11;i++){
   const u=-33.624+i*4.794
   for(let k=0;k<5;k++){
     const y=2.31+4.285*k
     const w=i===0||i===10?2.581:4.071
     const x=u+(i===0?-.44:i===10?.44:0)
     const split=i>0&&i<10
     const frame=split?.31:.145
     mf('#333f42',x,y,.132,w,3.491,.216,glass)
     mf('#59636a',x,y,.355,frame,3.491,.349,direct)
     for(let t of [-1,1]){
        mf('#626567',x+t*(w*.5-.036),y,.325,.102,3.497,.371,direct)
        if(split)mf('#4e5659',x+t*w*.273,y,.323,.075,3.422,.148,direct)
     }
     mf('#767871',x,y+1.077,.322,w,.098,.154,direct)
     mf('#828585',x,y-1.797,.857,w+.321,.538,1.697)
     mf('#666b70',x,y-2.096,1.391,w+.322,.113,.761,direct)
     if(k===0)continue
     // On the southern face the little blue screens sit against one
     // side of each opening. A short grey rail continues the sill.
     const side=i%2===0?1:-1,sw=split?1.781:1.416
     const arm=x+side*(w*.5-sw*.5-.117)
     const blue=k<4?'#425f71':'#355875'
     mf('#424b4d',arm,y-.996,1.213,sw+.173,1.441,.336)
     mf(blue,arm,y-.976,1.437,sw,1.336,.139)
     for(let t=0;t<6;t++)mf(k===4?'#5d879a':'#627b87',arm,y-.444-t*.217,1.616,sw,.093,.231,direct)
     for(let s of [-1,1]){
        mf('#525b5d',arm+s*sw*.509,y-.943,1.659,.085,1.536,.132,direct)
        mf('#8e9291',x+s*(w*.5-.092),y-.983,1.389,.074,1.161,.114,direct)
     }
     mf('#4e5358',x,y-.377,1.56,w+.176,.104,.139,direct)
     mf('#919795',x,y-.678,1.582,w+.118,.062,.083,direct)
     mf('#b2b3a9',x,y-1.582,1.099,w+.157,.152,1.677)
     mf('#b9b7ad',arm,y-1.787,1.714,sw+.211,.279,.611)
     mf('#606668',arm,y-1.931,1.898,sw+.207,.052,.246,direct)
     if(split){
        const hatch=x-side*.832
        mf('#616868',hatch,y-1.046,1.432,.096,1.206,.114,direct)
        mf('#7a8082',hatch,y+.419,.362,.931,.069,.165,direct)
     }
   }
   if(i<10)mf(mgPale,u+2.404,10.901,.891,.743,21.802,2.387)
 }
 for(let x of [-36.145,17.023])mf(mg,x,11.943,.932,1.942,23.886,3.208)
 // Vertical stone slits and the darker return distinguish the recess
 // separating the five-level gallery from the corner stair.
 for(const x of [-36.611,16.568]){
    for(let j=0;j<14;j++)mf('#767c7a',x,1.241+j*1.671,2.574,1.352,.046,.132,direct)
 }
 for(let j=0;j<=10;j++){
    const x=-31.218+4.794*j
    if(j<10){
       mf('#8a8c88',x,10.802,2.128,.402,21.628,.114)
       for(let k=0;k<5;k++){
          const y=4.285*k+4.187
          mf('#626764',x,y,2.143,.737,.087,.142,direct)
          mf('#9c9d97',x,y+.093,2.171,.738,.068,.121,direct)
       }
    }
    mf('#626967',x,22.627,2.482,.041,2.742,.067,direct)
 }
 mf('#888983',-9.459,24.119,1.288,55.448,.207,2.711)
 mf('#585d5f',-9.418,21.297,1.769,54.017,.136,1.532,direct)
 title('管理学院',-28.969,22.706,.163,10.576,2.18,'#d89c3c',false,true)
 const joint=plane(0,-4.462)
 // Two narrower column bays wrap the south face at the transition to
 // the eastern balconies. Leave the deep joint in shadow.
 for(let x of [18.961,24.161,29.361])joint(mgPale,x,11.936,1.431,1.027,23.872,2.061)
 joint(mg,24.133,22.751,1.219,11.419,2.361,2.512)
 joint(mg,33.147,11.958,1.355,7.991,23.916,3.103)
 for(let i=0;i<5;i++){
   const h=i*4.294+2.252
   for(let x of [21.532,26.741]){
     joint('#314956',x,h,1.517,4.421,3.797,.218,glass)
     joint('#666d6d',x,h,1.692,.149,3.762,.183,direct)
     joint('#c3c7bb',x,h+.997,1.704,4.468,.081,.194,direct)
     joint('#919996',x,h-1.941,1.935,4.666,.491,1.127)
   }
   joint('#507487',26.743,h-.979,2.082,3.915,1.212,.471)
   for(let j=0;j<4;j++)joint('#7d9097',26.743,h-1.383+j*.253,2.367,3.922,.097,.18,direct)
 }
 obstacle(29.01,-4.67,15.99,4.361,23.931)
 // Deep horizontal open galleries on the return, with a pale tower
 // projecting through the gallery and short windows cut into its face.
 const sideManagement=plane(37,-3.11,q)
 const u0=5.241,mgCount=5,step=11.03
 for(let k=0;k<5;k++){
   const y=2.081+k*4.289
   sideManagement('#4c5151',32.641,y,.701,54.816,3.754,1.715,glass)
   for(let t=0;t<15;t++)sideManagement('#666966',6.542+t*3.671,y,1.602,.188,3.911,.182)
   sideManagement('#b1ada7',32.365,y-1.812,2.187,54.823,.727,4.421)
   if(k>0){
      for(let t=0;t<3;t++)sideManagement('#606968',32.343,y-1.117+t*.354,3.689,54.67,.081,.159)
      for(let t=0;t<31;t++)sideManagement('#626b6b',5.951+t*1.733,y-.819,3.702,.086,1.204,.129)
   }
 }
 for(let j=0;j<=mgCount;j++){
   sideManagement(mg,u0+j*step,11.402,2.109,1.371,22.804,4.978)
   obstacle(39.158,-3.11-u0-j*step,4.96,1.371,22.82)
 }
 sideManagement(mg,32.338,22.475,1.978,59.936,3.121,5.277)
 sideManagement(mg,2.301,12.025,2.1,5.884,24.05,5.017)
 obstacle(39.11,-5.412,5.019,5.885,24.05)
 title('管理学院',41.679,18.972,-5.346,1.698,7.568,'#cf8f31',true,true)
 group.children.at(-1).rotation.y=q
 const pale='#c4c1b8'
 sideManagement(pale,42.251,9.206,5.301,12.682,18.412,4.532)
 obstacle(42.301,-45.361,4.532,12.682,18.413)
 for(let j=0;j<11;j++)sideManagement('#8c8d87',42.252,1.141+j*1.617,7.603,12.621,.037,.104)
 for(let x of [38.681,45.224]){
    sideManagement('#4e5759',x,13.986,7.667,1.693,4.118,.116,glass)
    sideManagement('#8e9291',x,11.901,7.694,1.827,.138,.402)
 }
 sideManagement('#656565',42.253,18.475,5.227,13.064,.153,4.942)
 // The illuminated lobby is below the pale stair tower on the east,
 // looking towards the incoming road. Keep its glass ahead of the slab.
 // Coloured panels at the outer end of each open east gallery sit
 // behind the continuous balustrade. Add the door frames and side rails.
 for(let k=0;k<5;k++){
    const y=2.081+4.289*k
    for(let u of [10.808,21.789,32.723,54.867]){
       for(let t of [-1,1]){
          sideManagement('#545855',u+t*2.185,y,1.72,.224,3.536,.293,direct)
          sideManagement('#7a8382',u+t*2.824,y+.883,1.794,4.797,.139,.186,direct)
       }
       sideManagement('#777c7c',u,y-1.303,2.362,3.034,.271,1.631)
       if(k>0){
          sideManagement('#444a49',u,y-.806,4.047,2.198,1.116,.311)
          for(let j=0;j<4;j++)sideManagement('#5d7074',u,y-1.169+.242*j,4.216,2.099,.139,.176,direct)
       }
    }
    sideManagement('#656866',32.489,y-2.174,4.217,54.976,.112,.381,direct)
 }
 for(let i=0;i<12;i++)sideManagement('#656968',6.241+4.971*i,22.55,4.652,.049,2.912,.11,direct)
 const mgEntrance=plane(37,-45.353,q)
 mgEntrance('#404e56',0,2.429,7.639,10.917,4.781,.196,glass)
 for(let i=-4;i<=4;i++)mgEntrance('#656e6b',i*1.341,2.447,7.786,.117,4.862,.179,direct)
 for(let k of [.133,3.11,4.715])mgEntrance('#a5a7a4',0,k,7.809,10.971,.107,.192,direct)
 mgEntrance('#878d8b',0,4.953,8.736,12.856,.271,2.723)
 mgEntrance('#babcb2',0,5.162,8.745,12.987,.178,2.82,direct)
 for(let i=-3;i<=3;i++)mgEntrance('#72909a',i*1.751,4.742,8.793,.126,.184,2.631,direct)
 for(let t of [-1,1])mgEntrance('#c9cdcd',t*.137,1.551,8.006,.052,.949,.194,direct)
 obstacle(45.774,-45.373,2.745,12.973,5.333,4.62)
 box('#a9a79f',46.455,.035,-45.319,5.763,.122,14.057)
 // The setbacks are also visible from the library. The southern mass
 // has its own coping, separated from the taller gallery by a deep seam.
 for(let k=0;k<7;k++){
    const u=-34.338+k*8.337
    box('#a8a69d',u,24.057,-11.263,.135,.126,15.967,0,direct)
 }
 details.fanRack(-7.771,-12.533,23.979,3)
 details.fanRack(20.551,-46.189,23.986,3,false)
 box('#a5a192',7.231,25.312,-10.412,8.14,2.901,7.746)
 box('#c3c2b7',7.231,26.861,-10.412,8.432,.231,7.995)
 details.screens(plane(7.257,-6.568),0,25.427,5.511,1.551,.112,5)
 for(let i=0;i<4;i++)box('#929487',-1.322,24.299,-11.517+i*.478,9.286,.218,.165,0,direct)
 for(let s of [-1,1]){
   box('#94958d',27.126+s*8.812,24.135,-38.552,.216,.223,46.523,0,direct)
   box('#adad9f',-9.533,24.163,-11.216+s*8.597,54.72,.349,.673)
 }
 for(let x of [-36.579,16.682]){
    const f=plane(x,0)
    f('#a3a39c',0,12.039,.113,.863,24.033,.674)
    for(let i=0;i<14;i++)f('#818580',0,.786+i*1.657,.452,.866,.036,.04,direct)
 }
 porch(-18.643,-.327,9.024,'','#828482')
 for(let i=0;i<7;i++)box('#a1aaab',-22.194+i*1.184,6.382,2.864,.094,.213,3.101,0,direct)
 for(let t of [-1,1]){
    const x=-18.643+t*4.439
    rod('#818580',[x,1.721,2.149],[x,1.081,5.42],.081)
    for(let j=0;j<3;j++)pole('#8f968f',x,1.104-.271*j,2.321+j*1.374,.096,1.23)
 }
 court(0,-37.607,32.878,33.166)
 box('#aaa79f',0,.028,4.157,78,.086,9.128)
 for(let j=0;j<10;j++){
   const x=-36.007+j*8.195
   if(x< -25||x> -11)tree(x,5.032,5.497+r()*2.527,j%3===0?0:2)
   if(j%3===0)lantern(x,7.076,4.516)
 }
 for(let j=0;j<8;j++){
   if(j!==4&&j!==5)tree(48.814,-8.413-8.124*j,6.661+r()*2.166,j%2?2:0)
   if(j%2===1&&j!==5)lantern(48.635,-5.511-8.112*j)
 }
 garden(21.151,5.622,28.414,.974,.739)
 garden(48.44,-29.418,1.226,17.245,.866)
 garden(48.44,-59.11,1.226,12.863,.866)
 for(let j=0;j<9;j++)if(j<5||j>6)part(sphere,'#4a662a',44.232,.791,-11.656-j*6.119,3.446,2.985,3.009,0,foliage)
 commit()
 // Mechanics. The archival forum photo shows the former school name on a
 // pale pier, recessed rails and a stair tower with a horizontal slot.
 {
 site('力学与运载工程学院',1312,970,-q)
 // The west laboratory is wider and lighter than the teaching bars
 // behind it. A pair of lower galleries close the east and south sides.
 wing(-31.1,-76.2,80,20,5,'#979489',-q,0)
 wing(0,-108.26,42.2,15.48,4,'#8e8d83',pi,2,false,false)
 wing(0,-42.6,42.2,13,4,'#8c897e',0,1,false,false)
 bridge(27.209,-76.18,12.211,79.61,5.369,2,'#8f897d')
 // The white laboratory roof wraps a recessed walk-in lobby. Split the
 // ground storey at the door, retaining a single load-bearing upper span.
 const centre=-1.484,gap=5.318,rear=-8.852
 mass(0,-22.478,59,27.252,19.256,'#aaa99d',false)
 for(let t of [-1,1]){
   const W=29.5-gap-t*centre,u=centre+t*(gap+W/2)
   mass(u,-5.345,W,7.014,19.256,'#aaa99d',false)
 }
 box('#a9a79b',centre,11.919,-5.345,gap*2,14.674,7.014)
 obstacle(centre,-5.345,gap*2,7.014,19.256,4.582)
 for(let s of [-1,1]){
   const f=plane(s*29.5,-18.972,s*q)
   details.facade(f,30.813,6,4,{step:4.583,infill:'#a4a196',color:'#3f5256',depth:.447,air:3})
   for(let j=0;j<=4;j++)f('#c1bdae',0,.28+4.553*j,.439,33.126,.507,1.014)
   f('#8b8d86',14.829,9.216,.684,.167,18.432,.151,direct)
 }
 // The two dark side ventilators and broad pale metal deck can be seen
 // from above. Longitudinal standing seams meet a very shallow ridge.
 const standingRoof=(s)=>{
   const a=.048,rot=new T.Quaternion().setFromAxisAngle(V(1,0,0),s*a)
   box('#a7a8a3',0,19.437,-18.944,59.421,.427,34.666)
   box('#c8cec9',0,19.974,-18.944+s*8.591,59.187,.231,17.29,rot,direct)
   for(let j=-13;j<=13;j++)box('#939b9b',j*2.142,20.109,-18.944+s*8.591,.059,.069,17.281,rot,direct)
   box('#aeb2a9',0,19.728,-18.944+s*17.161,59.461,.472,.412)
   box('#b8b9ae',s*29.44,19.888,-18.944,.352,1.401,34.915)
   const u=13.063,v=-18.941+s*13.24
   box('#73807b',u,20.308,v,5.578,1.048,4.277)
   box('#989e9a',u,20.943,v,5.822,.242,4.619)
   details.screens(plane(u,v+2.139),0,20.577,4.983,.61,.1,4)
 }
 for(let s of [-1,1])standingRoof(s)
 box('#c9cbc4',0,20.547,-18.944,59.668,.178,.348,0,direct)
 details.fanRack(-31.752,-56.287,23.972,3,false)
 details.fanRack(8.162,-107.659,19.386,4)
 roofGlass(-30.471,-90.167,23.958,18.631,6.173,7)
 box('#999581',-31.304,25.269,-43.776,7.538,2.713,11.357)
 box('#b7b3a6',-31.304,26.729,-43.776,7.829,.238,11.713)
 details.screens(plane(-31.337,-38.081),0,25.317,5.126,1.371,.11,6)
 for(const s of [-1,1]){
   const f=plane(27.209+s*6.108,-76.188,s*q)
   for(let i=-5;i<=5;i++){
      const u=i*6.897
      f('#a39c8a',u,10.191,.491,.394,9.634,.973)
      f('#858373',u,10.097,1.025,.164,8.949,.266,direct)
      if(i%2===0)f('#b2b2a8',u,5.495,.256,1.051,.741,1.757)
   }
   for(let k=0;k<2;k++)for(let j=0;j<3;j++)f('#929888',0,8.688+k*4.443+j*.33,.674,79.631,.094,.294,direct)
   box('#afa998',27.209+s*6.029,15.271,-76.129,.31,.811,79.654)
 }
 for(let i=-4;i<=4;i++){
   const v=-76.182+i*8.417
   box('#aaa79b',27.207,15.087,v,11.497,.228,.221)
   box('#a49f93',27.209,5.204,v,12.109,.331,.326)
 }
 // Aerial through the east gate shows a second, narrow glazed walkway
 // connecting to the management building above the service court.
 const conZ=-98.926
 box('#817f75',56.58,7.272,conZ,46.589,4.614,5.375)
 obstacle(56.58,conZ,46.589,5.375,9.579,4.965)
 for(let s of [-1,1]){
   const f=plane(56.58,conZ+s*2.686,s===1?0:pi)
   grid(f,0,7.182,.094,46.41,3.431,20,1,'#3c545d')
   for(let m of [5.195,9.079])f('#aba99d',0,m,.216,46.632,.447,.472)
   for(let k=-2;k<=2;k++)f('#a5a599',9.087*k,7.354,.219,.234,4.518,.562)
   for(let i=0;i<2;i++){
     const u=43.676+20.771*i,v=conZ+s*2.09
     box('#9f9b90',u,2.524,v,.519,5.048,.619)
     obstacle(u,v,.519,.619,5.048)
   }
 }
 box('#a39d91',56.58,9.663,conZ,46.844,.237,5.889)
 for(let i=-4;i<=4;i++)box('#878c87',56.581+i*5.072,9.809,conZ,.108,.058,5.667,0,direct)
 const mech=plane(0,-1.838),limestone='#d3cabc'
 for(let i=0;i<11;i++){
    const u=(i-5)*5.286
    if(Math.abs(i-5)>1)mech('#aca699',u-2.62,7.422,.627,.383,14.843,1.442)
    for(let j=0;j<4;j++){
       if(j===0&&Math.abs(i-5)<=1)continue
       const y=4.61*j
       sash(mech,u,y+2.413,.165,4.473,3.154,j===3?ink:'#424950')
       mech('#4b5554',u,y+2.547,.283,.155,3.117,.167,direct)
       if(j===3)continue
       for(let k=0;k<5;k++)mech('#838785',u,y+1.041+.135*k,1.226,4.78,.071,.081,direct)
       mech('#838785',u,y+1.316,1.246,.071,.77,.095,direct)
    }
 }
 for(let i of [-29,-20,-12,7.5,17,26])mech('#b9b7ad',i,9.366,1.101,1.13,18.732,2.523)
 for(let j=1;j<5;j++)mech('#c3bcae',0,j*4.61+(j===1?.307:.231),.858,59,j===1?1.128:1.28,1.806)
 for(let t of [-1,1])mech('#bcb8ad',t*18.716,.475,.789,21.623,.95,1.82)
 mass(-17.254,-.941,5.2,3.604,19.995,'#b7b4ac')
 title('力学与土木建筑学院',-17.254,11.154,.972,1.869,15.912,'#eeb631',true,true)
 box(limestone,-1.483,11.094,.116,8.457,7.936,3.911)
 obstacle(-1.483,.116,8.457,3.911,15.062,7.126)
 box('#4c5051',-1.044,14.909,2.142,6.328,.449,.132)
 for(let j=1;j<6;j++)box('#b9b5ab',-1.481,7.263+j*1.264,2.082,8.43,.041,.06)
 for(let j=0;j<4;j++)box('#aca999',-4.145+j*1.77,11.182,2.123,.021,7.429,.056,0,direct)
 box('#d5cab2',-1.456,15.473,.894,8.783,.677,3.044)
 box('#9a9285',-1.416,7.134,1.399,8.791,.289,1.991)
 for(let t of [-1,1]){
   box('#b8ac96',centre+t*4.111,11.104,2.114,.282,8.031,.327)
   const f=plane(centre+t*4.318,.744,t*q)
   for(let h of [8.358,12.632]){
      f('#385260',0,h,.048,1.947,1.441,.136,glass)
      f('#727d77',0,h+.149,.137,1.951,.125,.181,direct)
   }
 }
 // The archival foyer photograph shows a sand-coloured tile wall, blue
 // lettering, teal cellular ceiling, spot rails and an inlaid white floor.
 const lobby=plane(centre,rear)
 const cream='#dac1a0',cobalt='#164e92',nickel='#8f978d'
 lobby(cream,0,2.288,.093,10.577,4.554,.193,direct)
 for(let j=-14;j<=14;j++)lobby('#998f77',j*.364,2.109,.203,.012,4.091,.013,direct)
 for(let k=1;k<43;k++)lobby('#958d7a',0,k*.099,.211,10.531,.011,.015,direct)
 lobby('#6a6054',0,.176,.231,10.52,.19,.109)
 title('力学与土木建筑学院',.171,2.447,rear+.273,4.133,.395,cobalt,false,true)
 title('力',.171,3.302,rear+.291,.893,1.232,'#1f5299',false,true)
 // A small round blue wall seal, built as an inlaid metal disc.
 const seal=new T.Quaternion().setFromAxisAngle(V(1,0,0),q)
 part(cylinder,cobalt,centre-.985,2.432,rear+.259,.697,.115,.697,seal,direct)
 part(cylinder,'#dfdfca',centre-.985,2.432,rear+.332,.631,.051,.631,seal,direct)
 lobby(cobalt,-.985,2.446,.384,.047,.52,.024,direct)
 for(let k=0;k<3;k++)lobby(cobalt,-.985,2.326+.051*k,.387,.411,.024,.018,direct)
 {
   const strip=document.createElement('canvas');strip.width=1280;strip.height=72
   const ctx=strip.getContext('2d')
   ctx.font='bold 39px Arial, sans-serif';ctx.fillStyle='#153972';ctx.textAlign='center'
   ctx.fillText('SCHOOL OF MECHANICS, CIVIL ENGINEERING AND ARCHITECTURE',640,49,1244)
   const tex=new T.CanvasTexture(strip);tex.colorSpace=T.SRGBColorSpace
   const label=new T.Mesh(new T.PlaneGeometry(4.307,.231),new T.MeshLambertMaterial({map:tex,alphaTest:.2}))
   label.position.set(.178,2.161,rear+.297);group.add(label)
 }
 lobby('#2e4b78',4.253,3.609,.31,1.558,.609,.142,direct)
 lobby('#ece8d5',4.253,3.869,.403,1.54,.151,.049,direct)
 title('全国重点实验室',centre+4.253,3.55,rear+.43,1.399,.192,'#f4f2e9')
 box('#d2cec0',centre,.061,-3.105,10.724,.123,11.377,0,direct)
 for(let j=-4;j<=4;j++){
    const x=centre+j*1.111
    box('#aaa699',x,.129,-3.769,.023,.014,9.674,0,direct)
    if(j%2)for(let k=0;k<3;k++)box('#5b554c',x,.139,-7.421+2.887*k,.134,.019,.984,0,direct)
 }
 for(let j=0;j<9;j++)box('#a4a498',centre,.134,-7.897+1.159*j,10.526,.012,.022,0,direct)
 // Recessed track lighting below an open-cell ceiling. The low edge
 // clears the native four-unit player even above the tiled landing.
 box('#172e2e',centre,4.624,-4.268,10.604,.153,9.127,0,direct)
 obstacle(centre,-4.254,10.602,9.126,4.701,4.251)
 for(let j=-21;j<=21;j++)box('#90b1a8',centre+j*.251,4.484,-4.258,.048,.155,9.079,0,direct)
 for(let j=-17;j<=17;j++)box('#8fb7b1',centre,4.482,-4.253+j*.26,10.603,.154,.049,0,direct)
 for(let j=-2;j<=2;j++){
    const x=centre+j*2.113
    box('#414648',x,4.383,-5.963,1.556,.074,.097,0,direct)
    for(let s of [-1,1]){
       pole('#474f4c',x+s*.43,4.334,-5.971,.117,.129)
       pole('#ffefd1',x+s*.43,4.268,-5.971,.104,.034)
    }
    for(let z of [-7.418,-3.39,-1.261])part(cylinder,'#fff6db',x,4.395,z,.179,.054,.179,0,screen)
 }
 for(let s of [-1,1]){
   const x=centre+s*5.271
   const f=plane(x,-5.254,-s*q)
   grid(f,0,2.067,.047,6.841,3.808,4,2,'#486270')
   box(limestone,x,2.308,-.637,.793,4.616,2.921)
   obstacle(x,-.637,.793,2.921,4.616)
   const u=s*3.534
   lobby('#354d57',u,2.014,8.09,2.707,3.617,.147,glass)
   obstacle(centre+u,rear+8.09,2.78,.277,3.83)
   for(let j=-1;j<=1;j++)lobby(nickel,u+j*1.374,2.031,8.174,.103,3.796,.182,direct)
   lobby(nickel,u,3.06,8.192,2.782,.109,.184,direct)
   // Fixed side leaves frame a four-metre opening.
   const post=centre+2.111*s
   pole('#c2c3b7',post,1.721,-.501,.068,1.226)
   for(let y of [1.111,2.327])box('#a3aaa9',post,y,-.621,.067,.064,.351,0,direct)
 }
 box('#787971',centre,4.62,.911,11.48,.284,5.777)
 box(limestone,centre,5.126,1.034,11.725,1.046,5.942)
 box('#abb4ac',centre,5.722,1.091,11.858,.169,6.083)
 title('力学与运载工程学院',centre,5.151,4.051,8.126,.826,'#664f36',false,true)
 obstacle(centre,1.086,11.858,6.083,5.828,4.276)
 for(let j=-3;j<=3;j++)box('#a9a599',centre+j*1.644,4.384,1.669,.114,.213,4.14,0,direct)
 box('#bbb7aa',centre,.058,3.411,11.087,.154,3.58)
 court(0,-75.877,40.781,49.658)
 forecourt(0,0,64,9.3)
 commit()
 }


 // Experiment building. The photograph looks across the lotus bed into a U
 // with an open rim, not a solid quadrangle. The relief letters, drum and
 // blue cap courses are independent objects and can be inspected from above.
 site('实验大楼 · 荷池庭院',891,1288,q)
 const ash='#666a67',marine='#235e79',cobalt='#17428a',topGrey='#858682'
 for(let s of [-1,1]){
    // The two laboratory bars end near the round foyer. They do not run
    // through the rear block, which has a square daylight court of its own.
    mass(s*46.5,-56.384,20,90.69,28.48,ash)
    const outside=plane(s*56.5,-56.374,s*q)
    for(let i=0;i<13;i++){
       const u=(i-6)*6.75
       outside('#7b7e79',u-3.13,13.934,.466,.845,27.868,.972)
       outside('#a2a299',u-2.608,13.822,.976,.143,27.644,.272)
       grid(outside,u,13.86,.057,5.189,25.926,3,6,'#30556e')
       for(const y of [4.886,9.251,13.492,17.83,22.177])outside(ash,u,y,.449,5.26,.787,.994)
       if(i%2===0)for(const y of [9.415,18.111])details.ac(outside,u+.918,y,1.849,.923)
    }
    details.facade(plane(s*46.5,-101.73,pi),17.596,4,6,{air:2,infill:ash})
    // Pale service bulkheads and continuous condenser racks on both wings.
    for(const z of [-16.627,-96.255]){
       box('#b7b4a9',s*47.193,29.949,z,12.694,2.924,7.968)
       box('#8a8b84',s*47.193,31.452,z,13.061,.184,8.271)
       details.screens(plane(s*47.193,z+3.998),0,30.027,9.612,1.49)
    }
    for(let j=0;j<5;j++){
       details.fanRack(s*47.453,-27.725-14.044*j,28.569,3,false)
       if(s<0)details.fanRack(s*41.124,-27.725-14.044*j,28.569,2,false)
    }
    for(let j=0;j<3;j++)box('#90928d',s*(43.462+j*.488),29.037,-55.479,.292,.288,71.632)
    for(let j=0;j<13;j++)box('#a1a299',s*44.136,28.831,-23.773-j*5.516,3.272,.287,.322)
    const side=plane(36.5*s,-55.273,-s*q)
    for(let j=0;j<14;j++){
       const u=(j-6.5)*6.079
       grid(side,u,14.518,.157,5.127,25.721,3,6,marine)
       for(let y of [5.132,23.168])side(ash,u,y,.311,5.224,1.271,.741)
       side('#797a76',u-2.958,14.116,.517,1.038,28.232,1.114)
       side('#acada8',u-2.422,14.051,.999,.124,28.11,.178)
       if(j%4===0)details.ac(side,u+1.214,12.885,1.891,.628)
    }
    // At the two eastern ends an off-white stone panel sits inside a
    // full-height concrete reveal. Leave the central opening unobstructed.
    mass(s*44.874,-5.52,23.263,11.04,28.496,ash)
    const flank=plane(s*44.874,0)
    grid(flank,0,14,.143,20.331,24.394,8,6,'#265470')
    for(let j=-2;j<=2;j++)flank(topGrey,j*5.151,14.129,.417,.915,28.258,1.276)
    for(let y of [5.132,23.168])flank(ash,0,y,.408,21.34,1.483,1.116)
    flank('#b2b0a9',s*3.739,13.498,1.15,9.162,24.827,1.214)
    for(let j=0;j<6;j++)flank('#888983',s*3.739,3.365+4.213*j,1.762,9.182,.048,.039)
    for(let j=0;j<5;j++)flank('#999991',s*3.739-3.289+1.639*j,13.496,1.768,.044,24.812,.06)
    obstacle(s*48.613,.971,9.162,1.524,25.921)
    const turns=plane(33.24*s,-5.427,-s*q)
    grid(turns,0,13.977,.12,8.004,24.605,4,6,marine)
    for(let y of [5.132,23.168])turns(ash,0,y,.41,8.122,1.313,.918)
    for(let j=0;j<5;j++){
       const y=j*4.582
       box('#b9b8ad',s*32.118,y+.239,-97.43,9.635,.478,10.92)
       obstacle(s*32.118,-97.43,9.635,10.92,y+.478,y)
       for(let k=0;k<3;k++)box(steel,s*32.118,y+.437+.481*k,-91.944,9.498,.061,.083)
       for(let k=-3;k<=3;k++)box(steel,s*32.118+k*1.431,y+.929,-91.928,.059,.998,.077)
       box('#818783',s*35.655,y+2.411,-99.498,.719,4.41,.729)
    }
    box(ash,s*32.085,22.89,-97.466,9.695,.559,11.061)
 }
 // Four real roof edges around the light well. The short glazed section on
 // the north side is visible on the neighbouring construction photograph.
 const labH=26.894
 mass(0,-138.509,55.21,13.582,labH,ash)
 mass(0,-97.848,55.21,14.56,labH,ash)
 for(const s of [-1,1]){
   mass(s*20.318,-118.423,14.574,26.59,labH,ash)
   details.facade(plane(s*27.605,-123.625,s*q),38.057,8,5,{air:2,infill:'#686d6a'})
   details.facade(plane(s*13.031,-118.427,-s*q),24.947,5,5,{infill:'#7b7d74'})
   details.facade(plane(0,-118.422-13.294*s,s>0?0:pi),24.42,5,5,{infill:'#787d76'})
   for(let j=0;j<3;j++)box('#737a74',s*20.281,labH+.172,-110.416-j*8.326,11.551,.172,7.996)
   box('#b5b2a9',s*9.428,.044,-118.421,.406,.121,24.441)
   box('#76756c',s*11.531,.046,-118.421,2.352,.113,24.221)
 }
 details.facade(plane(0,-145.3,pi),53.414,12,5,{air:2,infill:'#706f68'})
 details.lantern(0,-124.933,26.923,25.881,10.084,9,'#568997',.162)
 details.fanRack(-13.412,-139.438,26.967,4)
 details.fanRack(10.165,-138.883,26.967,3)
 box('#a4a299',0,.008,-118.42,25.94,.091,26.36)
 box('#87857e',0,.041,-113.811,14.318,.081,11.051)
 for(let j=0;j<6;j++)box('#99988c',0,.11,-119.52+2.103*j,16.756,.067,.174)
 const ex=plane(0,-90.568)
 grid(ex,0,11.443,.183,39.592,21.473,16,5,'#26516e')
 for(let s of [-1,1])for(let u of [5.394,13.368,19.918])ex('#838681',u*s,11.139,.508,1.321,22.278,1.096)
 for(let k=1;k<5;k++)ex('#82847d',0,k*4.413,.391,38.877,1.215,1.187)
 boxFrame(ex,0,13.144,1.51,55.249,27.435,5.328,3.179,ash)
 for(let s of [-1,1])ex(ash,s*21.013,10.46,1.641,3.49,21.671,3.241)
 title('实验大楼',0,24.231,-87.327,17.273,2.343,'#e0dace',false,true)
 details.screens(plane(-15.377,-90.568),0,21.592,2.084,.872,1.635,5)
 antenna(-14.929,-96.144,26.91,12.065)
 for(let x of [.095,13.088])pole(steel,x,30.218,-98.14,.128,6.59)
 // Semi-circular lobby with blue glazing bars and a projecting cap on each level.
 const R=15.719,N=30
 for(let i=0;i<N;i++){
    const a=(i+.5)*pi/N-q,X=Math.sin(a)*R,Z=Math.cos(a)*R-88.94
    const f=plane(X,Z,a),W=R*pi/N
    for(let j=0;j<3;j++){
       const y=2.403+4.437*j
       f('#1b547a',0,y,0,W+.021,3.921,.552,glass)
       f(marine,W*.5,y,.333,.145,3.922,.261)
       f('#1d638f',0,y+.761,.373,W+.064,.106,.148)
       f('#b7baba',0,y+1.931,.423,W+.173,.34,1.393)
       f(cobalt,0,y+2.208,.824,W+.197,.348,1.311)
    }
    if(i%4===2)f('#c8cac5',0,6.746,.617,.561,13.492,.62)
    obstacle(X,Z,1.67,1.67,13.879)
 }
 part(cylinder,'#858987',0,13.689,-88.94,31.81,.327,31.81)
 for(let i=-7;i<=7;i++){
    const z=Math.sqrt(R*R-4*i*i)
    obstacle(i*2,-88.94+z/2,2.038,z,13.776)
 }
 box('#b5b1aa',0,.029,-43.83,67.011,.081,87.091)
 for(let s of [-1,1]){
    garden(24*s,-27.758,1.182,46.814,.721)
    for(let i=0;i<7;i++)tree(26.761*s,-6-i*10.4,6.557+r()*2.436,i%3)
    lantern(21.751*s,-10,5.24)
    lantern(21.751*s,-51,5.24)
    lawn(29.311*s,-40,6.327,76.413)
 }
 // A wide stone apron links the two quadrangles. Narrow dark joints run
 // across the direction of travel, matching the university's aerial view.
 box('#b8b1a3',0,.019,21.227,108.331,.087,41.882)
 for(let i=-4;i<=4;i++){
    box('#8f8b80',i*11.441,.069,21.118,.613,.039,41.437)
    box('#d0cbbf',i*11.441+.42,.071,21.118,.152,.043,41.437)
 }
 for(let j=0;j<5;j++)box('#969689',0,.069,4.011+j*8.095,107.644,.036,.124)
 for(const s of [-1,1]){
    for(let j=0;j<4;j++){
       const x=s*(10.964+11.734*j)
       box('#77796b',x,.101,32.846,3.965,.186,3.955)
       box('#5d6152',x,.206,32.846,2.613,.118,2.614,0,foliage)
       tree(x,32.846,7.98+r()*3.815,j%3)
       for(let k=-4;k<=4;k++)if(Math.abs(k)>1)box('#99988a',x+k*.248,.28,32.846,.087,.058,2.692,0,direct)
    }
    garden(s*26.859,5.924,15.354,1.661,.719,'#774e36')
    lawn(s*27.692,9.145,17.619,4.741)
    for(let j=0;j<2;j++){
       box('#808381',s*(25.56+j*2.86),.36,12.578,.412,.725,1.035)
    }
    for(let j=0;j<5;j++)box('#8b6945',s*26.991,.772,12.264+j*.164,4.392,.108,.137,0,direct)
 }
 const water=new T.MeshPhongMaterial({color:'#386564',specular:'#9cbfc4',shininess:68})
 water.customProgramCacheKey=()=> 'lotus-reflection-glass'
 box('#8b8f87',0,.264,-20.118,40.742,.512,33.143)
 box('#558184',0,.523,-20.118,39.564,.089,31.954,0,water)
 for(let s of [-1,1]){
    box('#bbb9ad',s*20.133,.527,-20.118,.614,.197,33.191)
    box('#bbb9ad',0,.527,-20.118+s*16.297,40.796,.197,.61)
 }
 const leaf=new T.CircleGeometry(.5,13,.16,tau-.321),lime=['#489032','#4a9c39','#659f31','#74b041','#468027']
 for(let i=0;i<497;i++){
    const x=38*(r()-.5),z=-20.127+30.824*(r()-.5)
    const H=.655+.826*r(),w=1.092+1.438*r()
    const Q=new T.Quaternion().setFromEuler(new T.Euler(-q+.632*(r()-.5),r()*tau,.518*(r()-.5),'YXZ'))
    part(leaf,lime[i%5],x,H,z,w,w*.96,w,Q,direct)
    if(H>.839)pole('#668031',x,.26+.5*H,z,.043,H-.5)
    if(i%18===0){
      const y=H+.35
      pole('#688137',x,.26+.5*y,z,.041,y-.5)
      for(let j=0;j<8;j++){
        const a=j*tau/8
        part(sphere,j%2?'#fffaf1':'#ffdfe4',x+.125*Math.sin(a),y+.088,z+.125*Math.cos(a),.184,.394,.148,new T.Quaternion().setFromEuler(new T.Euler(.61,a,0,'YXZ')),direct)
      }
      pole('#eabd45',x,y+.136,z,.14,.161)
    }
 }
 commit()


 // No.2 laboratory: footprint and interior court verified against the
 // October 2025 topping-out aerial. Finish follows the published rendering.
 site('2 号实验楼',919,1473,q,1.057,1.068)
 const slate='#777675'
 for(let s of [-1,1]){
   const u=47.672*s
   // Long walls above the southeast and northeast ground-floor bays
   // use the separate pierced elevation in the laboratory mesh.
   wing(u,-47.774,67.521,26.611,5,slate,s*q,3,true)
   wing(u,-129.464,80.961,26.611,5,slate,s*q,3)
   // The contractor's oblique aerial shows a pair of offset roof houses,
   // parapet returns, long slots and a depressed joint between the side blocks.
   for(let [v,len] of [[-47.774,67.521],[-129.464,80.961]]){
      box('#b3b4af',u,24.019,v,25.914,.149,len-.715)
      for(let j=1;j<8;j++)box('#999994',u,24.11,v+len*(j/8-.5),25.579,.047,.097)
      for(let t of [-1,1]){
         box('#8b8b86',u+12.75*t,24.298,v,.343,.73,len)
         box('#bcbab3',u+12.75*t,24.713,v,.42,.121,len+.165)
         box('#82837f',u,24.309,v+t*(len/2-.14),25.712,.754,.331)
      }
      const a=u-6.291*s,b=v+len*(v< -90?-.148:.276)
      box('#9c9b92',a,25.668,b,8.493,3.17,8.877)
      box('#cfcdc4',a,27.276,b,8.876,.233,9.191)
      for(let i=0;i<3;i++){
         box('#596062',a-2.622+i*2.475,25.493,b+4.508,1.592,1.736,.118)
         for(let k=0;k<4;k++)box('#afb2ad',a-2.622+i*2.475,24.955+.357*k,b+4.615,1.432,.097,.113)
      }
      // The contractor shows shallow service decks and dissimilar roof
      // houses, offset from the long slots in the central galleries.
      const y=v+(v< -90?21.639:-16.218)
      box('#9c9d96',u,24.19,y,24.138,.211,.967)
      for(let j=0;j<3;j++)box('#c6c5b7',u,24.407,y+.271*(j-1),23.721,.168,.172,0,direct)
      for(let j=-2;j<=2;j++)box('#9e9d98',u+j*4.21,24.122,v,.086,.071,len-1.667,0,direct)
      for(let i=0;i<(v< -90?5:3);i++){
        const x=u+6.419*s,t=v+(i-2)*2.111
        pole('#9d9d98',x,24.661,t,.526,1.177)
        pole('#666968',x,25.228,t,.752,.19)
      }
      if(v< -90){
        const cx=u-6.291*s,top=27.458
        box('#777975',cx,top,b,8.321,.142,8.588)
        for(let t of [-1,1]){
           box('#b9b9b3',cx,top+.215,b+t*4.333,8.736,.523,.276)
           box('#b9b9b3',cx+t*4.181,top+.215,b,.297,.523,8.513)
        }
        obstacle(cx,b,8.788,8.924,top+.47,24.06)
      }else{
        details.screens(plane(a,b-4.465,pi),0,25.523,6.816,1.412,.09,6)
        if(s>0)details.fanRack(u+1.818,-20.717,24.136,3)
        else details.fanRack(u-3.327,-53.269,24.14,3,false)
      }
      for(let j of [-1,1]){
        const F=plane(u+j*12.76,v,j*q)
        F('#b8b4aa',0,23.779,.639,len-.128,.209,.634)
        F('#595e5b',0,23.467,.607,len-.332,.176,.632)
      }
   }
   const side=plane(u+13.3055*s,-86,s*q)
   for(let j=0;j<8;j++){
      const x=s*(4.85+j*.849)
      side('#9a9994',x,8.476,.359,.478,16.952,.721)
   }
   // Keep the transverse walkway clear at street level.
   for(let k=0;k<5;k++){
      const y=2.323+k*4.496
      if(k>0)side('#b6b4ab',-.686*s,y,.377,7.583,.247,.821)
      for(let t of [-1,1])side('#959288',t*3.832-.686*s,y,.361,.477,4.35,1.45)
   }
   // The glazed side entries return into the wall rather than blocking
   // the circulation path under the connecting bay.
   for(let j of [-1,1]){
      obstacle(u+11.487*s,-85.314-s*2.923*j,.335,1.956,4.931)
      obstacle(u+10.394*s,-85.314-s*1.976*j,2.147,.191,4.931)
   }
   box('#aba89d',u,.011,-85.314,35.757,.143,7.141)
   obstacle(u+12.541*s,-85.314,3.199,8.978,6.83,5.912)
   // The local axis reverses on the south facade. Keep the west
   // accents away from the new eight-bay southeast elevation.
   for(let x of [25.499,49.722]){
      const w=x>32?8.413:5.434,h=x>32?3.922:4.992
      const px=s*x,y=x>32?11.912:16.331
      grid(side,px,y,.575,w-.361,h-.416,x>32?4:3,1,'#425768')
      boxFrame(side,px,y,.796,w,h,.514,1.116,'#bab9b0')
   }
   bridge(u,-85.163,22.953,8.612,5.515,3,slate)
   // Deep shadow reveal around the reduced-height infill of each side
   // facade. The north gallery has a slotted screen above the roof.
   for(let t of [-1,1]){
      const sideLink=plane(u+11.477*t,-85.163,t*q)
      grid(sideLink,0,13.121,.344,7.692,11.561,4,5,'#415861')
      boxFrame(sideLink,0,13.112,.512,8.398,12.226,.473,.837,'#b4b3af')
      for(let k=0;k<5;k++)sideLink('#a09f98',0,8.241+k*2.352,.654,7.823,.195,.741,direct)
      for(let k=0;k<6;k++)sideLink('#8a8d85',0,16.326+k*.364,.971,7.692,.077,.179,direct)
   }
   const jointH=s>0?23.677:20.388
   box('#9c9d95',u,(jointH+19.496)*.5,-85.173,22.71,jointH-19.496,8.383)
   for(let j of [-1,1]){
      box('#a0a097',u+j*11.284,jointH+.24,-85.169,.397,.667,8.36)
      box('#bdbdb4',u+j*11.291,jointH+.611,-85.16,.534,.119,8.494,0,direct)
   }
   for(let j=-8;j<=8;j++)box('#737f81',u+1.211*j,jointH+.21,-85.16,.447,.354,8.274)
   for(let j of [-1,1])box('#969c99',u,jointH+.433,-85.16+3.541*j,21.351,.172,.237)
   if(s>0){
     for(let j of [-1,1]){
       const f=plane(u+j*11.421,-85.161,j*q)
       details.screens(f,0,21.884,7.739,3.044,.118,7)
     }
   }
   for(let j=-1;j<=1;j++)box('#d6d4c3',u+j*5.563,5.367,-85.273,.363,.227,8.56)
   // The west-facing drone photo at topping out shows a much narrower
   // opening than the drawing suggested. Both short returns have four
   // tiers, two narrow vertical lights and paired, wider structural bays.
   const endX=38.443*s
   mass(25.019*s,-157.182,18.924,25.636,23.87,slate)
   const west=plane(endX,-169.994,pi)
   west('#7b7975',0,11.793,.438,45.441,23.586,1.281)
   // Thick and thin piers alternate from the centre to the end walls.
   const sockets=[-21.245,-13.114,-4.589,-2.039,.539,10.846,21.172]
   for(let j=0;j<sockets.length;j++){
      const px=s*sockets[j],th=[1.151,.838,1.43,.556,1.38,.768,1.449][j]
      west('#a19e96',px,11.6,1.205,th,23.176,1.424)
      west('#b3aea3',px-.315*th*s,11.671,1.930,.111,22.759,.131,direct)
      west('#787570',px,1.149,1.279,th+.173,2.298,1.418)
      if(!j)continue
      const spacing=sockets[j]-sockets[j-1],px2=px-.5*spacing*s
      const wide=spacing>3,span=spacing-(wide?1.37:1.072)
      for(let k=0;k<4;k++){
         const hi=5.718*k+2.892,base=hi-1.875
         west('#5b5e5b',px2,hi,1.13,span+.147,4.214,.147)
         const n=wide?Math.round(span/1.936):1
         grid(west,px2,hi,1.304,span-.193,3.762,n,1,k===0?'#334954':'#475d65')
         west('#acaaa0',px2,base-.127,1.594,span+.149,.223,.795)
         west('#565b5c',px2,hi+1.997,1.651,span+.183,.211,.728,direct)
         if(wide){
            for(let i of [-1,1]){
               west('#909290',px2+i*(span*.5-.022),hi,1.706,.113,3.926,.661)
               west('#717f83',px2+i*span*.274,base+.654,1.914,.077,1.231,.109,direct)
            }
            if(k>0){
               west('#788589',px2,base+1.208,1.895,span,.099,.104,direct)
               west('#9a9c99',px2,base+.448,1.895,span,.074,.087,direct)
            }
         }
      }
   }
   for(let j=0;j<=4;j++){
      west('#99978f',0,j*5.718+.322,1.538,44.196,.833,.817)
      west('#bbb8af',0,j*5.718+.771,1.794,44.229,.103,.443)
      west('#5b5b54',0,j*5.718-.14,1.696,44.304,.128,.599,direct)
   }
   west('#939189',0,23.712,.96,45.471,.543,2.318)
   west('#b8b5ae',0,24.019,1.077,45.662,.173,2.309,direct)
   obstacle(endX,-170.867,45.448,1.956,24.141)
   // The short return to the service court and its independent stair cap.
   const northEnd=plane(24.993*s,-144.361,0)
   for(let j=-2;j<=2;j++)for(let k=0;k<4;k++){
      const u=j*3.434,y=k*5.718+2.982
      sash(northEnd,u,y,.193,j===0?1.148:2.681,3.747,'#4d636e')
      northEnd('#95938d',u,y+.926,.314,j===0?1.128:2.625,.11,.212,direct)
   }
   // Service doors face the interior. The loading canopy has its own
   // high collider so both ends and the space beneath remain accessible.
   const loading=plane(15.556*s,-156.571,-q*s)
   loading('#727573',0,11.871,.121,23.883,23.721,.574)
   for(let k=0;k<3;k++)for(let j=0;j<7;j++)sash(loading,(j-3)*3.081,8.732+5.532*k,.521,1.863,3.402,'#546875')
   for(let j of [-1,1]){
      loading('#4e5252',j*5.531,3.148,.648,7.224,6.296,.621)
      for(let m=0;m<19;m++)loading('#9b9fa0',j*5.531,.389+.288*m,1.068,6.794,.237,.184)
      loading('#697779',j*5.531,3.675,1.166,5.167,.513,.103,glass)
      for(let t of [-1,1]){
         const xx=s*11.596,zz=-156.571+s*(j*5.531+3.451*t)
         pole('#585e5e',xx,.699,zz,.193,1.398)
         pole('#cfb05a',xx,1.076,zz,.217,.273)
         obstacle(xx,zz,.221,.221,1.398)
      }
   }
   loading('#81888c',0,6.779,2.028,22.193,.339,4.218)
   loading('#b7bcba',0,6.978,2.116,22.481,.157,4.414)
   for(let j=-3;j<=3;j++){
      const z=-156.571+s*j*3.421
      rod('#676b67',[s*15.512,8.433,z],[s*11.512,7.033,z],.078)
      rod('#7a7c7a',[s*15.512,6.511,z],[s*11.512,6.511,z],.119,cube,.132)
   }
   obstacle(15.013*s,-156.571,1.313,23.861,6.313)
   obstacle(13.552*s,-156.571,4.414,22.481,7.051,6.373)
   for(let i=-5;i<=5;i++){
      const x=38.431*s+i*3.712
      box('#c4c1b5',x,.107,-175.493,.074,.019,6.381)
   }
   box('#b5b5ad',25.119*s,24.029,-157.161,18.527,.14,25.286)
   // Two perpendicular roof heads on each return. Their masonry lips,
   // dark roofs and three parallel ducts can be read in the flying view.
   for(const [x,z,w,d,h] of [[36.194,-155.198,6.289,11.524,3.061],[39.594,-100.248,9.217,10.688,3.672],[39.719,-72.644,9.021,8.591,3.274]]){
      const cx=x*s
      box('#a09f96',cx,24.121+h/2,z,w,h,d)
      box('#797873',cx,24.171+h,z,w-.114,.15,d-.12)
      for(let t of [-1,1]){
         box('#b9b9b0',cx,24.359+h,z+t*(d/2-.13),w,.449,.256)
         box('#b9b9b0',cx+t*(w/2-.13),24.359+h,z,.253,.449,d-.513)
      }
      const door=plane(cx,z-d/2,pi)
      door('#565b59',2.021*s,25.479,.094,1.061,2.676,.182,direct)
      door('#5e676b',-1.211*s,25.666,.107,2.614,1.337,.204,direct)
      for(let j=0;j<5;j++)door('#989b9b',-1.211*s,25.178+j*.238,.224,2.521,.106,.179,direct)
      obstacle(cx,z,w,d,24.584+h,24.02)
   }
   for(let j=0;j<3;j++){
      const x=s*(28.374+j*.819)
      box('#898980',x,24.424,-155.613,.514,.731,7.651)
      box('#c1c1b4',x,24.844,-155.721,.584,.114,7.091,0,direct)
   }
   wing(38.416*s,-7.019,45.179,14.028,5,slate,0,1,true,false)
   box('#b4b5b0',38.416*s,24.021,-7.019,44.636,.148,13.667)
   // Southeast construction oblique and west-facing roof view both show
   // two deep end returns. The previously solid east-west gallery across
   // the court was spurious. Keep the inner circulation aisles open.
   mass(s*25.099,-19.167,18.524,10.26,23.87,slate)
   box('#b4b5b0',s*25.099,24.021,-19.175,18.451,.148,10.144)
   obstacle(s*38.416,.742,45.179,1.524,24.218)
   obstacle(s*25.099,-24.602,18.524,.651,23.862)
   for(const x of [5.115,14.409]){
      obstacle(x*s,-5.87,1.547,2.391,21.762)
      obstacle(x*s,-5.87,1.968,2.752,.856)
   }
   for(let k=0;k<4;k++){
      const x=s*(21.317+k*9.859)
      const clip=s<0&&k>1?2.678:0
      lawn(x,6.72-clip*.5,8.539,9.352-clip)
      garden(x,9.189-clip,7.804,.863,.71)
      tree(x,4.716,5.218+1.014*r(),k%2?3:2)
      lantern(x-3.544*s,8.875-clip,4.084)
   }
 }
 // Under the crown and outward to the oblique eastern road, paving is
 // clipped to the right of way in the Blender study, including stop 30.
 // The main portal has a round skylight cut through the louvred canopy.
 for(let s of [-1,1]){
   box('#777976',s*12.69,22.828,-10,6.974,1.816,20.061)
   box('#777976',0,22.828,-10+s*9.202,19.01,1.816,1.595)
 }
 box('#999a97',0,22.774,-.183,32.492,2.146,.812)
 box('#636864',0,21.789,.226,32.583,.236,.663,0,direct)
 box('#c6c4b9',0,23.954,.124,32.664,.195,.671,0,direct)
 title('2号实验楼',0,22.814,.317,8.151,1.463,'#deddd4')
 // The Blender sleeve and custom-profile louvers leave an actual open
 // circle in the roof. Approximate the inner curve conservatively for flight.
 for(let s of [-1,1]){
    obstacle(s*11.051,-10,10.472,20,24.098,21.574)
    for(let j=-8;j<=8;j++){
       const x=j*.685,half=Math.sqrt(Math.max(0,5.615**2-(Math.abs(x)+.342)**2))
       obstacle(x,-10+s*(5+half*.5),.688,10-half,24.098,21.591)
    }
    box('#b7b4ac',s*15.71,24.081,-10,.52,.738,20.18)
 }
 for(const s of [-1,1]){
    // Freestanding side directories leave both access lanes clear.
    const a=s*13.966
    box('#706e64',a,.179,-3.799,1.663,.358,.472)
    box('#4d5859',a,1.463,-3.784,1.467,2.356,.284,0,direct)
    box('#cccabe',a,1.378,-3.628,1.238,1.621,.07,0,direct)
    box('#abbcb7',a,2.607,-3.77,1.596,.149,.398,0,direct)
    for(let i=-2;i<=2;i++)box('#888b85',a,1.547+.186*i,-3.561,.93,.043,.029,0,direct)
    obstacle(a,-3.784,1.613,.477,2.674)
 }
 // Inner pavilion: green roof, white solar fins, two glazed linear skylights.
 wing(0,-87.943,58.527,66.031,3,'#cfccc1',0,2,true)
 grid(plane(0,-54.876),0,7.289,.126,57.203,11.856,23,3,'#4b6274')
 for(let s of [-1,1]){
    for(let k=-5;k<=5;k++){
       box('#e2e0d8',s*29.597,7.391,-87.943+5.858*k,1.211,14.782,.638)
       box('#deded6',k*5.222,7.359,-87.943+s*33.462,.612,14.718,1.252)
    }
    box('#dfdfd8',s*26.33,15.893,-87.943,8.08,2.781,68.461)
    box('#e6e7e0',0,15.943,-87.943+s*31.529,45.269,2.781,5.446)
    for(let k=-4;k<=4;k++){
       const x=4.421*k
       box('#cbc9b9',x,17.383,-87.944+s*31.558,.068,.097,5.294,0,direct)
       box('#b0b1ab',x,16.991,-87.944+s*28.829,4.286,.083,.177,0,direct)
    }
    const returnFace=plane(s*29.268,-87.943,q*s)
    returnFace('#56686d',0,7.244,.306,64.329,12.681,.182,glass)
    for(let j=-14;j<=14;j++){
       returnFace('#a5aaa6',2.226*j,7.382,.511,.169,12.733,.539,direct)
       if(j%3===0)returnFace('#d9dad2',2.226*j,7.383,.663,.327,12.735,.763)
    }
    for(let k=0;k<4;k++){
       returnFace('#9aa4a3',0,1.017+k*4.161,.558,64.383,.312,.538,direct)
       returnFace('#dfdfd0',0,.867+k*4.164,.577,64.246,.139,.718,direct)
    }
 }
 // At topping out the low block had a pair of transverse roof wells
 // with four smaller upstands. The later landscape rendering shows a
 // lawn. Keep the wells open through the planting with recessed glazing.
 const coreZ=-87.943
 obstacle(0,coreZ,60.386,67.945,15.073)
 const bed=(x,z,w,d,tint)=>{
    box('#98998c',x,15.677,coreZ+z,w,1.263,d)
    box(tint,x,16.563,coreZ+z,w,.509,d,0,foliage)
    obstacle(x,coreZ+z,w,d,16.823,15.067)
 }
 bed(0,0,8.836,8.942,'#727d45')
 for(const s of [-1,1]){
    const gx=s*13.229
    bed(s*22.025,0,.397,8.952,'#707942')
    for(let k=-2;k<=2;k++){
       bed(8.842*k,s*16.655,8.831,24.352,['#727c40','#747e42','#727c41','#757f42','#717a41'][k+2])
    }
    // Interior glass stops below the roof lip. Four concrete returns
    // and the softened aluminium cap read separately in oblique shots.
    obstacle(gx,coreZ,17.431,8.813,15.812,15.069)
    for(let t of [-1,1]){
       obstacle(gx+t*8.582,coreZ,.523,9.093,17.278,15)
       obstacle(gx,coreZ+t*4.373,17.071,.479,17.278,15)
       obstacle(gx,coreZ+11.889*t,3.747,3.738,17.487,16.661)
    }
    // Keep the corresponding east and west roof kerbs walkable.
    obstacle(0,coreZ+s*31.529,45.269,5.446,17.334,14.52)
    obstacle(s*26.33,coreZ,8.08,68.461,17.284,14.491)
    obstacle(s*26.371,coreZ,4.928,52.439,18.841,17.182)
    // A link runs between each side arm and the low block. Approximate
    // its cladding from the main gallery, leaving the walkway underneath.
    const linkX=s*32.167
    box('#717776',linkX,10.881,coreZ+.726,5.613,10.06,8.827)
    box('#b7b7ad',linkX,16.137,coreZ+.716,5.749,.598,9.049)
    box('#bbbcb4',linkX,5.752,coreZ+.726,5.741,.416,9.024)
    for(let j of [-1,1]){
       const f=plane(linkX,coreZ+.726+j*4.429,j>0?0:pi)
       grid(f,0,10.983,.204,5.05,8.699,3,4,'#4c606a')
       f('#b0aea2',0,10.991,.469,5.525,.676,.541)
       f('#93998f',0,15.377,.489,5.634,.264,.589)
    }
    obstacle(linkX,coreZ+.726,5.749,9.782,16.516,5.541)
 }
 for(let s of [-1,1]){
    const back=plane(s*43.953,-170,pi)
    for(let j=0;j<6;j++)back('#bdbab1',s*(1.427+j*2.247),23.377,1.813,1.817,.236,.672)
 }
 // Recessed lobby and independent canopy beneath the central laboratory.
 const mainLab=plane(0,-54.484)
 obstacle(0,-53.691,15.891,1.592,5.213)
 obstacle(0,-51.026,17.629,6.191,5.792,5.219)
 for(const s of [-1,1]){
    obstacle(s*8.384,-49.583,.311,.324,5.491)
    for(let j=0;j<5;j++)mainLab('#e1dfd4',s*(10.171+j*4.311),7.357,.411,.284,13.865,1.58)
    mainLab('#b2b7ad',s*19.044,13.874,.505,19.062,.437,1.337)
    mainLab('#9ca6a2',s*18.914,4.671,.634,19.091,.267,1.367)
    mainLab('#9da29f',s*18.914,9.247,.631,19.084,.247,1.37)
    lawn(s*20.171,-42.342,17.524,15.554)
    garden(s*20.168,-35.696,16.931,.84,.751)
    for(let i=-1;i<=1;i++)tree(s*(19.809+i*5.013),-41.79+1.156*i,5.777+r(),i===0?0:2)
    lantern(10.672*s,-42.417,4.131)
 }
 for(let i=-5;i<=5;i++)box('#818581',i*1.823,.083,-41.391,.049,.022,22.982,0,direct)
 for(let j=-4;j<=4;j++)box('#98998e',0,.086,-41.872+j*2.526,19.761,.017,.048,0,direct)
 const pavilion=plane(0,-121.084,pi)
 pavilion('#8c918d',0,6.927,.526,56.326,13.854,.858)
 grid(pavilion,0,7.439,1.071,54.89,12.264,21,3,'#376273')
 for(let i=-5;i<=5;i++){
    pavilion('#e1dbd0',5.223*i,7.532,1.49,.531,14.876,1.806)
    if(Math.abs(i)>1)for(let k=0;k<10;k++)pavilion('#babcb7',i*5.231-1.251*Math.sign(i),5.77+k*.819,2.034,1.944,.104,.726)
 }
 pavilion('#5e6767',0,2.972,2.124,13.218,5.944,1.715)
 grid(pavilion,0,2.526,3.126,11.997,4.837,7,2,'#234252')
 pavilion('#b5b8b6',0,5.911,4.872,16.154,.449,5.376)
 pavilion('#d1d3cb',0,6.204,4.981,16.455,.18,5.697)
 for(let i=-3;i<=3;i++)pavilion('#f2edd8',2.118*i,5.668,5.131,.156,.124,3.416)
 obstacle(0,-122.583,56.351,2.851,14.971)
 obstacle(0,-125.984,16.451,5.646,6.293,5.589)
 for(let s of [-1,1]){
   for(let j=0;j<9;j++)box('#a6aa9c',s*9.443,.106,-129.281-j*4.546,.136,.025,3.49)
   lawn(s*16.276,-134.867,13.961,18.673)
   garden(16.28*s,-143.938,13.388,.984,.776)
   lantern(8.481*s,-134.335,4.417)
   tree(17.916*s,-134.262,7.911,2)
 }
 box('#aaa89f',0,.039,-151.701,55.934,.083,58.487)
 box('#a5a69f',0,.041,-176.395,123.03,.106,12.865)
 for(let i=0;i<10;i++)box('#b6b4ad',0,.104,-133.72-4.912*i,16.549,.022,.074)
 lab22(group,obstacle)
 commit()
}
