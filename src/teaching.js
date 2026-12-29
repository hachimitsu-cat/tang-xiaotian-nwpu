import * as T from 'three'
import {centerDetails} from './real-center.js'

// Three buildings modelled from campus photographs in local coordinates.
// The front of a site always faces local +Z. No reference photo is used as a texture.
export function teaching(scene,wall,trees){
 const pi=Math.PI,tau=2*pi,V=(...a)=>new T.Vector3(...a),up=V(0,1,0),o=new T.Object3D()
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,12),sphere=new T.SphereGeometry(.5,9,6)
 let seed=21373
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const grit=new T.DataTexture(Uint8Array.from({length:65536},()=>256*r()),256,256,T.RedFormat)
 grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.magFilter=T.LinearFilter
 grit.generateMipmaps=true;grit.minFilter=T.LinearMipmapLinearFilter;grit.needsUpdate=true
 function finish(type){
   const material=new T.MeshLambertMaterial()
   material.customProgramCacheKey=()=> 'teaching-'+type
   material.onBeforeCompile=s=>{
     s.uniforms.noiseTile={value:grit}
     const io='varying vec3 facPos;\n'
     s.vertexShader=io+s.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       facPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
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
         bool digital=P.x<990.&&P.z>600.;
         bool northern=P.z<410.;
         float seams=max(groove(st.x*(digital?.976:1.231),.006),groove(st.y*(digital?1.298:1.637),.006));
         float damp=grain(st*vec2(2.931,.142))-.5;
         float run=grain(st*vec2(18.,1.33))-.5;
         float paneSeam=groove(st.y*.191,.009)*step(.0,P.y);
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
 let group,sets,cs,sn,ox,oz,ax,az
 function site(name,x,z,yaw,across=1,deep=1){
   group=new T.Group();group.name=name;group.position.set(x,0,z);group.rotation.y=yaw;scene.add(group)
   sets=new Map();cs=Math.cos(yaw);sn=Math.sin(yaw);ox=x;oz=z
   ax=across;az=deep;group.scale.set(ax,1,az)
 }
 function obstacle(x,z,w,d,h,lo=0){
    wall(ox+x*ax*cs+z*az*sn,oz-x*ax*sn+z*az*cs,Math.abs(w*ax*cs)+Math.abs(d*az*sn),Math.abs(d*az*cs)+Math.abs(w*ax*sn),h,lo)
 }
 function tree(x,z,h,style=0){trees.push({x:ox+x*ax*cs+z*az*sn,z:oz-x*ax*sn+z*az*cs,h,style})}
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
 function title(label,x,y,z,w,h,tone,vertical=false,serif=false){
   const c=document.createElement('canvas'),n=[...label].length
   c.width=vertical?180:n*174;c.height=vertical?n*174:180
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
   sign.position.set(x,y,z);sign.receiveShadow=true;group.add(sign)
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
   const count=Math.ceil((w+d)*2.8)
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
 // Teaching East B faces the northern arm of the water. Leave the high
 // opening and the approach below it free for both walking and flying.
 const details=centerDetails({box,glass,direct})
 site('教学东楼 B 座',1181,768,-pi/2,1.194,1.244)
 const granite='#706e65',carved='#928c7d'
 mass(-20.561,-3.967,46.878,7.934,24.67,granite)
 mass(-35.226,-28.269,17.548,40.666,24.67,granite)
 mass(-11.328,-42.32,30.248,12.56,12.761,granite)
 mass(-11.14,-17.793,27.91,19.724,10.797,carved)
 box('#928f82',-4.681,25.901,-8.478,6.065,2.127,3.112)
 box('#e2ded2',-4.681,26.981,-8.478,6.316,.139,3.327)
 mass(37.18,-24.3,13.64,48.6,24.67,granite)
 mass(16.61,-43.3,27.52,10.6,18.021,'#aca89b')
 // In the northwest photograph the long wall has four rows of windows,
 // including a lower band of wider grilles and two paired teaching bays.
 const bNorth=plane(-44,-24.3,-pi/2)
 bNorth('#918d81',0,12.367,.158,48.519,24.734,.353)
 bNorth('#817f75',0,24.723,.362,48.894,.198,.471)
 for(let j=0;j<4;j++){
   const y=2.658+j*5.846
   for(let i=0;i<19;i++){
     if(j===0&&i%2)continue
     const u=-20.981+1.876*i
     const w=j===0?3.21:i===16||i===17?1.671:1.091
     bNorth('#4b514e',u,y,.361,w+.149,3.223,.092)
     bNorth('#334855',u,y,.444,w,3.016,.087,glass)
     if(i===16||i===17)bNorth('#717673',u,y,.517,.083,3.073,.094,direct)
     bNorth('#62706d',u,y+.541,.518,w,.074,.099,direct)
     bNorth('#98968d',u,y-1.528,.539,w+.187,.129,.497)
     for(let t of [-1,1])bNorth('#999589',u+t*(w*.5+.069),y,.537,.137,3.297,.42)
     if(j===0)for(let m=0;m<3;m++)bNorth('#858b87',u,y+.055+m*.313,.582,w,.116,.158,direct)
   }
 }
 for(const u of [-23.339,16.51])bNorth('#8a867d',u,11.32,.774,1.177,22.64,1.054)
 bNorth('#9a9586',22.621,11.341,.778,2.706,22.681,1.246)
 bNorth('#364853',19.199,11.263,.341,3.689,22.457,.209,glass)
 for(let j=0;j<4;j++){
    bNorth('#65706d',19.221,2.83+j*5.633,.479,.107,5.61,.191,direct)
    bNorth('#aca99a',19.223,5.514+j*5.633,.658,3.987,.532,1.285)
 }
 title('教学东楼 B 座',-44.451,23.284,-38.778,10.987,1.512,'#deac40',false,true)
 group.children.at(-1).rotation.y=-pi/2
 obstacle(-44.386,-24.306,.817,48.561,24.772)
 for(let i=0;i<4;i++)details.solar(-35.174,-8.687-i*9.756,24.753,7.625,7.221,4,2,'z')
 for(let i=0;i<2;i++){
    const z=-12.776-i*19.579
    box('#85867b',-41.47,25.246,z,2.61,1.098,5.472)
    details.screens(plane(-42.778,z,-pi/2),0,25.269,4.837,.76,.078,4)
 }
 box('#a3a395',-29.866,24.89,-24.973,.233,.31,39.267,0,direct)
 details.fanRack(-16.19,-4.039,24.811,4)
 details.fanRack(40.203,-37.217,24.82,5,false)
 details.lantern(-11.313,-18.623,11.037,17.418,7.977,6,'#54737c',.103)
 details.lantern(-11.467,-42.265,12.863,19.747,5.867,7,'#59858b',.154)
 box('#827f73',-4.681,24.633,-8.478,6.065,.585,3.112)
 details.screens(plane(-4.681,-6.912),0,25.789,4.679,1.51,.113,5)
 for(let x of [33.574,35.361])for(let k=0;k<5;k++)box('#99998c',x,24.819,-6.84-k*7.969,.114,.201,7.712,0,direct)
 box('#8c887a',37.546,26.06,-16.457,7.135,2.741,6.434)
 box('#b8b5a8',37.546,27.469,-16.457,7.467,.173,6.923)
 details.screens(plane(41.112,-16.452,pi/2),0,26.095,5.174,1.517,.11,5)
 bays(plane(-35.28,-48.6,pi),16.693,5,4,4.752)
 bays(plane(-11.321,-48.6,pi),29.198,3,7,4.062)
 bays(plane(-26.451,-22.1,pi/2),25.872,5,5,4.751)
 bays(plane(16.61,-38),27.1,4,5,4.372)
 const end=plane(44,-24.3,pi/2)
 end('#c6bca1',0,12.49,.005,48.53,24.978,.041)
 end('#d2c9b7',0,24.882,.034,48.549,.221,.116)
 for(let i=0;i<13;i++){
   const u=-18.731+i*3.061
   for(let j=0;j<5;j++){
     const h=2.25+4.638*j
     end('#45443c',u,h,.041,1.981,3.063,.108)
     end('#23373d',u,h,.123,1.291,2.639,.103,glass)
     end('#b2a791',u-.867,h,.19,.23,3.161,.426)
     end('#9b917f',u+.867,h,.19,.23,3.161,.426)
     end('#a4a197',u,h-1.474,.169,1.981,.197,.391)
     end(dark,u,h+.277,.22,1.291,.098,.118,direct)
   }
 }
 for(const u of [-22.093,22.54])end('#333536',u,11.965,.069,1.876,20.328,.168)
 box(granite,16.611,23.62,-2.27,27.751,2.93,4.54)
 obstacle(16.611,-2.27,27.751,4.54,25.09,22.155)
 for(const x of [4.519,24.282]){
   box(granite,x,11.47,-2.45,1.451,22.94,4.871)
   obstacle(x,-2.45,1.451,4.871,22.94)
   box('#373937',x+.498,11.012,.056,.137,21.77,.16)
 }
 for(const x of [25.57,1.186,-11.918]){
   box('#93918b',x,13.11,.211,.185,25.409,.176)
   box('#79776d',x,25.429,.211,.345,.118,.345)
 }
 for(const x of [9.795,28.133]){
   box('#8e897c',x,11.348,-11.127,.961,22.696,1.135)
   obstacle(x,-11.127,.961,1.135,22.696)
 }
 box('#898575',18.965,22.354,-11.127,19.25,.775,1.135)
 obstacle(18.965,-11.127,19.25,1.135,22.741,21.966)
 box('#303231',42.053,20.626,.067,.491,3.755,.166)
 title('教学东楼',37.741,19.92,.102,1.861,7.17,'#e1dfd1',true,true)
 title('B座',39.02,14.85,.116,5.197,2.596,'#eca331',false,true)
 antenna(43.115,-1.54,24.88,5.536)
 for(let j=0;j<3;j++){
   const tip=(i,h,t)=>[43.115+Math.sin(i*tau/3)*t,h,-1.54+Math.cos(i*tau/3)*t]
   for(let k=0;k<4;k++){
     const y=25.01+k*1.276,rad=.153+k*.173
     rod(dark,tip(j,y,rad),tip(j,y+1.276,rad+.173),.062)
     rod('#707371',tip(j,y,rad),tip(j+1,y+1.276,rad+.173),.041)
     rod('#989893',tip(j,y,rad),tip(j+1,y,rad),.041)
   }
   const v=tip(j,29.571,.827)
   box('#c9c6b9',...v,.246,1.876,.214,tau*j/3)
 }
 // North-west corner stair and the suspended perforated stone panel
 // stand clear of the blue-glazed gallery. Both are visible from the street.
 const northWing=plane(-19.188,0)
 northWing('#243f50',0,11.373,.078,29.177,21.933,.241,glass)
 for(let k=-11;k<=11;k++)northWing('#505854',k*1.274,11.33,.22,.079,21.762,.137,direct)
 for(let j=0;j<4;j++){
    const y=2.872+j*5.741
    northWing('#656f6d',0,y,.242,29.18,.119,.133,direct)
    northWing('#b8b1a0',0,y+2.492,.388,29.262,.888,.823)
    if(j===1||j===2){
       for(let k=0;k<7;k++)northWing('#666761',0,y-2.211+k*.651,.548,28.911,.13,.756,direct)
    }
 }
 for(let j=-2;j<=2;j++)northWing('#9b978b',j*7.198,11.439,.676,.568,22.879,1.454)
 const bStair=plane(-41.349,0)
 bStair('#344956',0,11.317,.137,3.115,22.453,.162,glass)
 for(let j=0;j<4;j++){
   const y=2.813+j*5.639
   bStair('#687372',.005,y,.318,.102,5.594,.144,direct)
   bStair('#636d69',0,y+.41,.302,3.126,.108,.154,direct)
   bStair('#9c998d',0,y+2.621,.389,3.384,.651,.738)
 }
 box('#9c9b92',-37.009,.53,.321,5.233,1.061,.841)
 // Six columns of apertures, with continuous horizontal reveals
 // and one deep shadow tray. The pavement below remains unobstructed.
 const bScreen=plane(-25.679,.987)
 bScreen('#716e64',0,11.583,.033,9.252,13.994,.319)
 for(let i=0;i<=6;i++){
   const u=-4.536+i*1.512
   bScreen('#c2bcaa',u,11.544,.757,1.069,14.022,1.368)
   if(i===6)continue
   for(let j=0;j<=9;j++){
     const y=4.979+j*1.456
     bScreen('#c2bcaa',u+.756,y,.762,.452,1.038,1.363)
   }
 }
 bScreen('#c6bdac',0,4.461,.689,10.169,.181,1.703)
 bScreen('#d1cab4',0,18.651,.676,10.164,.256,1.679)
 for(let j=1;j<9;j++)bScreen('#9c9686',0,4.976+1.458*j,1.482,10.12,.022,.045,direct)
 obstacle(-25.677,1.669,10.237,1.888,18.779,4.356)
 for(let j=0;j<7;j++)for(let k=0;k<3;k++)box('#2e3031',.239+k*1.11,4.671+j*2.333,.053,.343,1.61,.119)
 for(let i=0;i<4;i++){
   const z=-12.64-i*4.855
   box('#d3c9b2',2.99,5.585,z,.218,10.086,4.811)
   box('#4c5150',3.119,5.573,z,.211,6.87,2.181)
 }
 box('#d4cdb7',.468,17.332,-7.85,4.762,13.832,.17)
 box('#b3aba1',-13.319,11.004,-17.623,32.592,.199,20.378)
 for(let j=0;j<5;j++){
   const d=-7.747-j*6.019
   box('#343b3b',30.253,11.123,d,.19,19.49,4.482,0,glass)
   box('#8e887a',30.02,11.929,d-2.6,.989,23.87,.581)
 }
 box('#8d877d',16.368,2.209,-27.378,27.191,4.418,21.241)
 obstacle(16.368,-27.378,27.191,21.241,4.418)
 stairs(14.772,-16.788,13.528,25,.1767,.835)
 box('#bcb9af',0,.025,-8.691,99.7,.081,42.78)
 box('#b5b9b1',0,.031,15.44,112.73,.084,5.39)
 box('#969890',15.04,.036,18.061,11.107,.087,6.517)
 for(let i=0;i<8;i++){
   const x=-38.483+i*10.782
   if(i!==5&&i!==6)tree(x+(i===7?6.264:0),10.8+(i%2)*5.343,6.936+2.18*r(),i===4?0:2)
   if(i!==4&&i!==5)garden(x,10.65,6.71,1.015,.615)
 }
 for(let x of [-32,-7,21,46])lantern(x,8.077,5.748)
 for(let x of [-39,49,56])tree(x,x<0?17.244:12.086,8.431,4)
 lawn(-35.188,8.956,15.021,10.174)
 lawn(-8.047,8.783,17.427,9.716)
 for(let i=0;i<7;i++)tree(-46.769,-3.624-i*6.157,5.877+i*.468,i%2)
 for(let i=-7;i<=7;i++)box('#939486',i*6.523,.093,13.017,.061,.061,2.746,0,direct)
 garden(-17.692,18.711,31.06,1.586,.76)
 for(let j=0;j<4;j++){
   const x=38.78+j*5.37
   tree(x,8.979,6.31+2.041*r(),2)
 }
 details.fanRack(-15.419,-25.227,11.075,3)
 for(let j=0;j<5;j++){
   const x=9.891+j*3.341
   for(let k=0;k<4;k++)box('#a3a6a1',x,4.482,-19.621-k*4.147,.038,.064,4.148,0,direct)
 }
 // Circular, shallow-topped light canopy at the upper landing. Its
 // radius leaves a full walkable ring and does not block the approach.
 part(cylinder,'#929283',16.334,8.015,-29.227,10.612,.489,10.612)
 part(cylinder,'#c5c0ad',16.334,8.287,-29.227,10.777,.123,10.777)
 obstacle(16.334,-29.227,9.222,9.222,8.348,7.758)
 for(let i=0;i<8;i++){
   const t=tau*i/8,x=16.334+4.764*Math.cos(t),z=-29.227+4.764*Math.sin(t)
   pole('#8a8c82',x,6.169,z,.187,3.612)
   rod('#696c66',[x,7.718,z],[16.334,7.718,-29.227],.137)
   obstacle(x,z,.205,.205,7.97,4.358)
 }
 commit()
 // The continuous north row is aligned with the C entrance, independently
 // of B's deeper west court. The eastmost corner ends before the roadway.
 site('教学东楼北横楼',1318.7,774.5,0)
 mass(0,0,154.6,20.01,24.3,granite)
 const outerB=plane(0,-10.009,pi),innerB=plane(0,10.009)
 details.facade(outerB,61.728,14,5,{x:-33.615,step:4.609,infill:'#9f998d',color:'#405966',depth:.479,air:4})
 details.facade(outerB,30.916,7,5,{x:60.949,step:4.572,infill:'#939184',color:'#314e59',depth:.523})
 for(let [x,l,n] of [[-57.074,34.637,8],[-16.196,29.173,6],[30.256,44.063,10],[67.354,17.763,4]]){
   details.facade(innerB,l,n,5,{x,step:4.607,depth:.538,infill:'#a49d90',color:'#354d56',air:3})
 }
 details.facade(plane(77.3,0,pi/2),17.87,4,5,{step:4.617,infill:'#918d82',air:2})
 for(let t of [-1,1]){
   const x=t===-1?-32.588:2.366
   innerB('#b2a58d',x,12.035,.673,5.776,24.071,1.463)
   innerB('#304b55',x,11.772,1.411,4.073,21.721,.153,glass)
   for(let k=0;k<10;k++)innerB('#a5a99e',x,1.571+k*2.16,1.556,4.578,.222,.477)
   innerB('#8c8e84',x,11.854,1.588,.129,21.652,.228,direct)
   obstacle(x,10.692,5.766,1.496,24.071)
 }
 for(let x of [-61.347,-43.236,-26.421,-7.21,11.641,32.221,51.637,69.628]){
   box('#a09b8c',x,24.455,0,.211,.211,19.358,0,direct)
   innerB('#888a81',x,11.847,.626,.194,23.694,.191,direct)
 }
 details.fanRack(-62.23,-.741,24.421,4)
 details.fanRack(3.661,4.979,24.427,5)
 details.lantern(-37.667,.714,24.419,17.669,8.744,6,'#64888d',.17)
 details.lantern(63.219,3.773,24.437,11.416,8.075,5,'#597581',.113)
 box('#a8a295',46.091,25.846,-.647,9.185,3.085,9.321)
 box('#c8c7bb',46.091,27.452,-.647,9.48,.195,9.682)
 details.screens(plane(46.091,4.009),0,25.917,6.771,1.761,.115,6)
 for(let i=0;i<5;i++)box('#979b95',42.654+i*.872,24.701,6.468,.232,.372,4.994,0,direct)
 commit()

 // White stone rainscreen and the low curved glazed lobby of the
 // digital building, backed by two courtyard wings.
 site('数字化大楼',848,751,pi/2)
 const marble='#eae9e4',accent='#a1a29e'
 mass(28.995,-4.162,28.486,8.324,30.944,marble)
 mass(32.954,-17.422,34.913,18.233,24.313,marble)
 // Aerial view resolves two offset courts, with a long common spine.
 // Local +x is north and +z east. Each plate ends at a return wall so
 // the window bands face into real wells instead of overlapping walls.
 const digitalBar=(x,z,w,d,h,k)=>{
   mass(x,z,w,d,h,marble)
   const n=Math.max(1,Math.round(d/10))
   for(let i=0;i<n;i++){
      const t=z+(i+.5-n*.5)*(d-1.767)/n
      const tone=['#73765b','#767856','#7b7b5d','#6c6f50','#7a775d'][(i+k)%5]
      box(tone,x,h+.117,t,w-1.746,.136,(d-1.767)/n-.227,0,foliage)
   }
   for(let s of [-1,1]){
      box('#a6a491',x+s*(w*.5-1.021),h+.219,z,.319,.204,d-1.817,0,direct)
      box('#b4b5a8',x+s*(w*.5-.193),h+.452,z,.371,.101,d-.051,0,direct)
   }
 }
 digitalBar(46.751,-76.425,19.867,72.607,23.781,0)  // north, x735–808
 digitalBar(23.262,-105.343,27.113,14.716,19.137,3)
 digitalBar(23.262,-46.496,27.113,12.777,19.137,2)
 digitalBar(.451,-65.502,18.532,93.919,23.781,1)     // shared east–west spine
 digitalBar(-23.671,-64.834,29.736,13.578,19.136,4)
 digitalBar(-48.544,-35.792,20.031,71.662,23.781,3)
 mass(-21.376,-24.166,25.152,8.481,23.051,marble)
 mass(12.237,-21.727,5.074,6.381,23.051,marble)
 const front=plane(0,0)
 front('#a3a49e',28.31,12.226,.107,2.959,24.491,.224)
 front('#253641',28.463,12.263,.278,2.138,24.131,.105,glass)
 front(marble,27.146,12.294,.46,.399,24.639,.931)
 front(marble,29.814,12.294,.46,.55,24.641,.931)
 front(marble,28.294,24.598,.478,3.43,.294,1.119)
 for(let i=0;i<10;i++)front(steel,28.43,1.337+i*2.412,.399,2.27,.062,.112,direct)
 front(accent,29.581,27.994,.101,.221,6.061,.237)
 title('数字化大楼',38.797,22.224,.226,2.754,14.312,'#1671b0',true,true)
 for(let i=1;i<7;i++){
   const y=i*4.518
   front('#d1cfc7',28.97,y,.058,28.44,.137,.101)
   front('#c4c4bd',28.97,y-.317,.058,28.44,.076,.111)
 }
 // Limestone-panel joints and reveals wrap the eastern stair tower.
 for(const [x,z,a,l,h] of [[28.993,.013,0,28.462,30.94],[43.249,-4.162,pi/2,8.313,30.94],[14.749,-4.162,-pi/2,8.309,30.94],[50.424,-17.421,pi/2,18.199,24.31]]){
   const f=plane(x,z,a),n=Math.round(l/1.881)
   for(let j=1;j<n;j++){
     const u=(j/n-.5)*l
     if(a===0&&Math.abs(u)<2)continue
     f('#adb0a8',u,h*.5,.049,.017,h,.039,direct)
   }
   for(let k=1;k<h/1.489;k++)f('#b7b9b1',0,k*1.489,.053,l,.024,.044,direct)
   f('#d5d3c9',0,h+.457,.024,l+.122,.114,.245,direct)
 }
 const digiSashes=(x,z,a,l,n,floors,air=0)=>{
   const f=plane(x,z,a)
   details.facade(f,l,n,floors,{step:4.435,air,infill:'#dcdad0',color:'#3a5261',wide:.565,depth:.384})
   for(const k of [0,floors])f('#c9c7bb',0,.257+k*4.426,.288,l+.419,.371,.594)
   for(const s of [-1,1])f('#80837c',s*l*.477,2.261*floors,.446,.144,4.522*floors,.185,direct)
 }
 digiSashes(56.696,-76.425,pi/2,69.83,15,5,4)
 digiSashes(46.75,-112.737,pi,17.18,4,5)
 digiSashes(23.26,-112.717,pi,24.73,5,4,3)
 digiSashes(.451,-112.468,pi,15.74,3,5)
 digiSashes(-8.82,-91.719,-pi/2,38.65,8,5,4)
 digiSashes(-23.67,-71.63,pi,27.189,6,4)
 digiSashes(-48.54,-71.64,pi,17.826,4,5)
 digiSashes(-58.567,-35.79,-pi/2,68.891,14,5,4)
 digiSashes(-48.53,.047,0,17.599,4,5)
 // Glazed return wall recessed behind the open white colonnade.
 bays(plane(-8.97,-18.506),49.831,5,9,4.432,0,'#405668')
 box('#dadad4',4.76,11.613,-19.241,19.932,23.221,1.498)
 box('#dbd9d0',-22.101,11.513,-19.381,34.046,23.026,1.754)
 obstacle(-12.198,-19.346,53.821,1.711,23.279)
 // Separate weathering and sill caps inside each well; the upper-level
 // links are lower than the main roofs, exposing the end windows.
 for(const [x,z,w,d] of [[23.274,-75.398,27.082,45.143],[-23.671,-43.207,29.607,29.216]]){
   for(let s of [-1,1]){
      bays(plane(x+w*.5*s,z,-s*pi/2),d-.237,5,Math.round(d/4.784),4.433,0,'#344851')
      const f=plane(x,z+d*.5*s,s>0?pi:0)
      bays(f,w-.575,4,6,4.424,0,'#364c5b')
      for(let k=0;k<=4;k++)f('#c5c6be',0,k*4.417+.207,.361,w-.713,.378,.766)
      for(let j=0;j<5;j++)box('#b3b3a9',x+w*.446*s,.081,z+(j-2)*d*.174,w*.078,.093,.038,0,direct)
   }
   box('#aeac9f',x,.024,z,w,.08,d)
   lawn(x,z,w-7.913,d-7.106)
   for(let i=-1;i<=1;i++)tree(x+1.21*i,z+i*d*.221,6.871+3.47*r(),i===0?0:2)
   for(let i=-1;i<=1;i++)garden(x+7.715*i,z,1.266,d-9.176,.482,'#657031')
 }
 // Plant decks follow the stepped parapets, with a shared duct spine.
 details.fanRack(49.231,-99.35,23.941,5,false)
 details.fanRack(-49.225,-12.99,23.888,4)
 details.fanRack(5.114,-41.897,23.94,5,false)
 details.fanRack(.741,-91.488,23.949,3,false)
 box('#aeae9d',-.622,24.057,-64.832,.919,.241,81.29)
 for(let j=0;j<3;j++)box('#b8b9b3',-.972+j*.351,24.233,-64.832,.145,.112,81.291,0,direct)
 for(let [x,z] of [[48.832,-47.402],[-52.423,-61.028],[-3.974,-25.311]]){
    box('#d3d2c8',x,25.426,z,6.873,3.023,7.723)
    box('#9b9d93',x,26.984,z,7.218,.211,8.131)
    details.screens(plane(x,z+3.852),0,25.523,4.733,1.617,.131,6)
 }
 for(let s of [-1,1]){
    const f=plane(-23.781,-71.631,pi)
    f('#9d9f96',s*4.841,2.921,.663,.682,5.842,1.472)
 }
 const westDoor=plane(-23.78,-71.631,pi)
 westDoor('#8b8f8c',0,2.632,.522,9.811,5.294,1.059)
 westDoor('#354e57',0,2.598,1.102,8.983,4.861,.132,glass)
 westDoor('#afb4b1',0,3.473,1.264,9.113,.167,.196,direct)
 for(let i=-3;i<=3;i++)westDoor('#919994',i*1.507,2.612,1.228,.108,4.795,.213,direct)
 westDoor('#888f8d',0,5.511,2.42,11.983,.296,5.141)
 westDoor('#dcdbd4',0,5.764,2.45,12.147,.287,5.182)
 obstacle(-23.781,-72.205,10.404,1.184,5.332)
 obstacle(-23.781,-74.04,12.147,5.182,5.916,5.344)
 box('#a6a69f',-23.781,.023,-80.839,22.901,.112,18.411)
 for(let i=-3;i<=3;i++)box('#848882',-23.781+i*2.791,.093,-81.164,.023,.025,15.347,0,direct)
 for(let i=0;i<3;i++){
   const g=plane(50.423,-11.06-5.14*i,pi/2)
   g('#bdbdb6',0,12.217,.097,.202,23.719,.198)
 }
 for(let i=0;i<5;i++){
   const x=-38.561+i*10.329
   box(marble,x,9.223,-7.32,1.787,18.446,2.968)
   obstacle(x,-7.32,1.787,2.968,18.446)
   box(marble,x,18.11,-13.56,1.788,1.835,13.6)
   obstacle(x,-13.56,1.788,13.6,19.05,17.197)
 }
 box(marble,-17.82,18.385,-7.32,43.298,2.231,3.113)
 obstacle(-17.82,-7.32,43.298,3.113,19.52,17.26)
 box('#939b9e',-9.726,4.021,-14.762,46.659,8.042,10.277)
 obstacle(-9.726,-14.762,46.659,10.277,8.042)
 box(marble,-10.192,8.291,-14.017,48.087,1.051,11.813)
 box('#44494a',5.745,8.117,-8.152,15.883,1.911,.188)
 for(let i=0;i<6;i++)box('#a3a9a9',5.745,7.481+i*.215,-7.975,15.883,.049,.116)
 const roundX=-19.976,roundZ=-7.417,R=11.588,N=20
 for(let i=0;i<N;i++){
   const a=(i+.5)*pi/N-pi/2,u=Math.sin(a),v=Math.cos(a)
   const b=plane(roundX+R*u,roundZ+R*v,a)
   const pitch=R*tau/(N*2)
   b('#344a57',0,3.919,0,pitch+.051,7.842,.253,glass)
   b(dark,-pitch*.5,3.997,.183,.092,7.897,.192,direct)
   for(let h of [.247,2.313,5.041,6.833])b(steel,0,h,.155,pitch+.052,.074,.102,direct)
   b(marble,0,8.561,.113,pitch+.113,1.452,.76)
   b(accent,0,9.246,.122,pitch+.114,.122,.818)
 }
 for(let i=-5;i<=5;i++){
   const depth=Math.sqrt(R*R-i*i*4.63)
   obstacle(roundX+i*2.145,roundZ+depth*.5,2.177,depth,9.368)
 }
 part(cylinder,'#bfc1be',roundX,9.071,roundZ,R*1.936,.251,R*1.936)
 // The east street runs obliquely past the building. Use stepped
 // aprons on the site side, leaving its pavement and crossings clear.
 for(let [x,v,w,d] of [[27.442,-4.471,33.672,11.613],[-2.945,-1.437,26.976,21.707],[-36.744,-.974,45.127,29.561]]){
   box('#b5b4a8',x,.018,v,w,.113,d)
   for(let i=1;i<=Math.floor(w/1.721);i++)box('#91928c',x+w*.5-i*1.721,.08,v,.019,.019,d,0,direct)
 }
 for(let i=-4;i<=4;i++){
   const x=5.442+2.147*i
   box('#395569',x,3.757,-9.259,2.127,7.174,.228,0,glass)
   box('#95a3a4',x+1.044,3.752,-9.111,.074,7.151,.227,0,direct)
   for(let y of [.519,3.837,6.244])box('#889596',x,y,-9.105,2.119,.099,.174,0,direct)
   if(Math.abs(i)<2)for(let s of [-1,1])box('#bfc3bb',x+.187*s,1.747,-8.926,.055,1.043,.104,0,direct)
 }
 for(let i=-4;i<=4;i++)box('#a0a59f',5.426+1.718*i,4.472,-7.068,.136,.211,4.173,0,direct)
 box('#547687',5.436,4.658,-7.109,14.004,.158,4.018,0,glass)
 box('#abafa5',5.436,4.682,-5.11,14.221,.421,.213,0,direct)
 obstacle(5.441,-7.086,14.224,4.245,4.907,4.366)
 // Blue edge fountain, stainless helical spray and a variegated hedge.
 const fountain=-17.912
 box('#868988',fountain,.402,9.171,13.199,.794,5.02)
 box('#577177',fountain,.829,9.171,12.932,.124,4.873,0,glass)
 for(let i=0;i<46;i++){
   const x=fountain-6.267+i*.276
   pole(satin,x,1.086,11.69,.062,1.045)
 }
 let last
 for(let i=0;i<32;i++){
   const a=i*.431,pt=[fountain+Math.cos(a)*1.582,1.133+i*.101,9.346+Math.sin(a)*.92]
   if(last)rod('#dddcd4',last,pt,.196)
   last=pt
 }
 obstacle(fountain,9.171,13.199,5.02,.884)
 obstacle(fountain,9.171,3.34,1.971,4.032)
 lawn(-43.581,17.93,29.374,4.382)
 garden(-43.518,16.436,29.172,1.387,1.042,'#7b3531')
 garden(-43.518,18.227,29.312,1.923,.769,'#67813a')
 for(let [x,z,h]of [[-42,16.474,11.843],[-35.97,18.671,12.416],[-26.563,30.74,13.964],[-8.401,8.013,4.481],[46.579,-2.65,8.727],[61.875,-20.764,10.619],[37.5,42.5,22.431],[26.275,22.174,6.497]])tree(x,z,h)
 for(let j=0;j<5;j++)tree(-52+j*9.186,-104.826,8.01+1.359*r())
 garden(48.884,40.243,17.412,2.761,.88,'#55711e')
 garden(49.604,35.74,19.221,1.692,.871,'#762538')
 garden(59.72,27.63,3.348,15.587,.867,'#689223')
 commit()
 // Xing Tian Yuan, north refectory. Later pictures show the upper row of
 // condenser units; the pavilion and its winding path are from the earlier view.
 site('星天苑北餐厅与红亭',711,276.5,0)
 const mortar='#92907f',biscuit='#a4a28e'
 mass(0,-25.07,78.4,41.37,17.323,mortar)
 box(mortar,-.711,18.895,-21.16,71.16,3.569,41.275)
 box('#72726a',-.711,20.697,-21.16,70.672,.081,40.884)
 obstacle(-.711,-21.16,71.16,41.275,20.743,17.107)
 bays(plane(-39.2,-25.07,-pi/2),39.128,3,9,5.387)
 bays(plane(39.2,-25.07,pi/2),39.12,3,9,5.387)
 // The north service court has a lower edge and loading bays. Keep
 // this apron free of trees and the southern garden clear of the new road.
 const freight=plane(0,-45.755,pi)
 for(const s of [-1,1]){
   details.facade(freight,26.48,5,3,{x:s*24.513,depth:.412,step:5.323,infill:mortar,air:2})
   for(let i=0;i<2;i++){
     windows(freight,s*4.391,8.162+i*5.179,6.54,2.643,'#3b505a',5)
   }
   freight('#566160',s*4.391,2.341,.094,7.033,4.682,.255)
   for(let k=0;k<16;k++)freight(k>12?'#556361':'#838a86',s*4.392,.173+k*.276,.242,6.762,.257,.104,direct)
   for(const k of [-1,1])freight('#a8a896',s*4.391+k*3.561,2.419,.357,.348,4.838,.796)
   freight('#5a5f58',s*9.719,8.284,.341,.251,16.568,.244,direct)
   freight('#b7b5a8',s*9.708,8.29,.459,.119,16.58,.087,direct)
 }
 freight('#5a5d58',0,4.862,1.781,18.422,.29,3.695)
 freight('#bdbbad',0,5.062,1.864,18.578,.201,3.779)
 for(let i=-4;i<=4;i++)freight('#717a72',i*1.976,4.692,1.738,.181,.253,3.611,direct)
 obstacle(0,-47.538,18.56,3.779,5.182,4.526)
 box('#a1a095',0,.027,-50.33,31.371,.117,9.321)
 // The roof steps down towards the service edge. Shallow white traps and
 // units occupy the back terrace. The broad lantern is on the east corner.
 for(const p of [-1,1]){
   box('#a5a192',-.711+p*35.411,21.025,-21.16,.385,.75,41.273)
   box('#a5a192',-.711,21.024,-21.16+p*20.411,70.721,.748,.433)
   box('#a6a392',-.711,20.866,-21.17+p*3.717,69.28,.285,.347)
   for(let k=-3;k<=3;k++)box('#88877f',-.711+k*9.661,20.811,-21.12+p*11.556,.121,.141,14.787,0,direct)
 }
 details.lantern(22.737,-9.172,20.824,17.813,12.622,6,'#7ea4a4',.098)
 for(let x of [-29.166,-8.163,15.778])details.fanRack(x,-27.816,20.834,x<0?3:5)
 for(let s of [-1,1]){
   const x=s*19.671-1.26
   box('#8a8976',x,21.971,-35.651,8.71,2.624,7.319)
   box('#aaab9e',x,23.339,-35.651,9.033,.213,7.552)
   details.screens(plane(x,-32.002),0,22.041,5.874,1.675,.141,6)
   for(let k=0;k<4;k++)box('#b4b4aa',x-1.092+k*.471,21.088,-29.523,.249,.271,5.7,0,direct)
   for(let i=0;i<5;i++){
     const u=x+i*2.217-4.312
     pole('#a4a597',u,21.313,-23.286,.574,1.266)
     pole('#848681',u,21.944,-23.286,.812,.231)
   }
 }
 for(let x of [-33.913,-29.191,-16.976,-13.074,3.279,7.475,29.53,33.672]){
   box('#a5a59b',x,21.047,-39.032,2.893,.618,2.701)
   box('#697976',x,21.409,-39.032,2.482,.122,2.347,0,glass)
 }
 const grille=plane(-.711,-.5225)
 for(let k=-9;k<=9;k++){
   const x=k*3.637
   windows(grille,x,18.178,2.368,1.194,'#454c4b',2)
   if(k%4!==2){
     grille('#716e64',x-.923,17.416,.62,.981,.568,.714)
     grille('#d6d3c2',x-.926,17.45,.747,.909,.529,.68)
     for(let i=-2;i<=2;i++)grille(trim,x-.699,17.441+i*.076,1.102,.357,.031,.046,direct)
     grille('#8a8981',x-1.128,17.436,1.102,.352,.344,.049)
   }
   if(k%5===0)pole(ivory,x+1.353,17.693,-.19,.128,4.047)
 }
 box(mortar,0,15.602,-2.019,78.43,3.247,4.278)
 obstacle(0,-2.019,78.43,4.276,17.219,13.979)
 title('星天苑北餐厅',4.361,15.651,.218,19.984,2.167,'#f2b636',false,true)
 for(let x of [-38.241,-20.32,-1.19,14.331,31.731,38.257]){
   box(mortar,x,7.013,-2.009,2.017,14.036,4.289)
   obstacle(x,-2.009,2.017,4.289,14.036)
 }
 for(let i=-17;i<=17;i++){
   const x=i*2.118
   for(let j=0;j<3;j++){
     const y=2.599+j*4.55
     box('#374c50',x,y,-2.747,2.112,3.892,.088,0,glass)
     box(steel,x+1.01,y,-2.594,.09,3.977,.136,0,direct)
     box(dark,x,y+.481,-2.59,2.141,.082,.117,0,direct)
     box(ivory,x,y-1.832,-2.167,2.119,.759,1.412)
   }
 }
 for(let i=0;i<14;i++){
   const a=(i-6.5)*pi/15.61
   const f=plane(19.273+Math.sin(a)*3.191,-2.402+Math.cos(a)*3.191,a)
   f('#517981',0,7.38,.032,.701,13.255,.114,glass)
   f(steel,-.32,7.374,.116,.046,13.021,.061,direct)
   for(const j of [1.1,4.815,9.483,13.733])f(ivory,0,j,.23,.793,.491,.448)
 }
 // Deep-set entrance below the top fascia, framed pairs of glass doors.
 const northEntry=plane(5.657,-1.624)
 northEntry('#585a53',0,2.663,.202,13.11,4.005,.441)
 northEntry('#2d4750',0,2.686,.489,12.568,3.831,.157,glass)
 northEntry('#989991',0,3.737,.621,12.592,.144,.243,direct)
 for(let i=-5;i<=5;i++)northEntry('#98a39f',i*1.241,2.655,.648,.097,3.803,.212,direct)
 for(let i=-2;i<=2;i++)for(let s of [-1,1])northEntry('#b2b8b7',i*2.482+s*.184,2.021,.824,.052,.927,.081,direct)
 northEntry('#bfbca9',0,4.729,1.815,15.312,.491,4.267)
 for(let i=-4;i<=4;i++)northEntry('#6c7977',i*1.715,4.41,1.853,.123,.167,4.112,direct)
 obstacle(5.657,-1.222,13.11,.618,4.643)
 obstacle(5.657,.197,15.312,4.267,4.985,4.312)
 box('#99978c',4.679,.361,-.847,19.53,.72,1.601)
 obstacle(4.679,-.847,19.53,1.601,.72)
 // Curtain glazing elsewhere is also a physical boundary.
 obstacle(-23.621,-2.678,27.624,.21,14.023)
 obstacle(28.922,-2.678,16.778,.21,14.023)
 obstacle(19.273,-.148,5.233,1.552,13.312)
 stairs(4.681,-.098,19.533,5,.142,.835)
 for(let k=-9;k<=9;k++)box('#969489',4.67+k*1.027,.07,6.029,.018,.017,3.507,0,direct)
 for(let j=0;j<14;j++){
    const x=-29.3+j*4.512
    pole(steel,x,20.643,-17.92,.198,.663)
    pole('#6c6c65',x,21.006,-17.92,.932,.144)
 }
 for(let [x,h]of [[-25.16,9.088],[6.121,10.714],[27.76,11.631]])antenna(x,x>21?-16.143:-8.391,20.42,h)
 box('#b5b3a9',0,.016,4.083,81.017,.065,8.71)
 box('#7b922f',8.483,.093,18.479,90.141,.199,21.125,0,foliage)
 box('#bab7ad',-1.896,.076,18.586,6.322,.111,21.614)
 const pathVertices=[],pathColors=[]
 const path=(pts,width)=>{
   const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>V(x,.204,z)))
   const count=Math.ceil(curve.getLength()/.418)
   const yShift=pathVertices.length?-.004:0
   function ribbon(t,a,b,h){
     const p=curve.getPointAt(t),tangent=curve.getTangentAt(t)
     const n=V(tangent.z,0,-tangent.x)
     const half=width*.5
     return [p.clone().addScaledVector(n,a*half).setY(h),p.clone().addScaledVector(n,b*half).setY(h)]
   }
   function draw(t0,t1,sideA,sideB,h,color){
     const [p0,p1]=ribbon(t0,sideA,sideB,h+yShift),[p2,p3]=ribbon(t1,sideA,sideB,h+yShift)
     const c=new T.Color(color)
     for(const v of [p0,p1,p3,p0,p3,p2]){pathVertices.push(...v);pathColors.push(c.r,c.g,c.b)}
   }
   for(let j=0;j<count;j++){
      const t=j/count,k=(j+1)/count
      draw(t,k,-1.215,1.215,.202,'#827b6a')
      draw(t+.011/count,k-.011/count,-1,1,.212,new T.Color('#c6c4bc').multiplyScalar(.893+.14*r()))
      for(const s of [-1,1])draw(t+.014/count,k-.014/count,1.02*s,1.203*s,.207,'#b3ad98')
   }
 }
 const gx=18,gz=17.9
 path([[gx,17.83],[gx+.351,20.717],[gx+1.518,22.062],[gx+.573,24.33],[gx+1.516,26.544],[gx+3.214,28.219],[gx+3.886,28.984]],1.182)
 path([[gx-2.11,19.11],[gx-5.913,20.11],[gx-9.869,19.179],[.841,19.6]],1.367)
 path([[gx+2.211,19.12],[gx+9.312,17.411],[gx+18.687,16.803],[gx+21.769,8.068]],1.629)
 const walk=new T.BufferGeometry()
 walk.setAttribute('position',new T.Float32BufferAttribute(pathVertices,3))
 walk.setAttribute('color',new T.Float32BufferAttribute(pathColors,3));walk.computeVertexNormals()
 const paving=new T.Mesh(walk,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 paving.receiveShadow=true;group.add(paving)
 for(let j=0;j<7;j++){
   garden(13.091+j*.854,26.258+j*.36,1.294,1.766,.554,'#682f31')
   garden(23.227+j*1.176,27.734,1.261,1.826,.607,'#64292a')
 }
 garden(30.13,15.282,13.755,1.468,1.067,'#576220')
 garden(9.981,18.781,6.716,2.219,.771,'#50601f')
 for(let s of [-1,1])garden(s*18.683-(s===-1?1:0),10.36,28.417,1.781,.916,'#5f6a20')
 for(let [x,z,h]of [[9,21.312,5.877],[12.219,13.233,5.381],[30.72,14,6.473],[27.135,20.9,5.001],[42.375,11.01,7.912],[-15,18.112,11.831],[-21.663,25.643,13.183],[-9.614,17.778,10.445],[6.911,14.417,5.183]])tree(x,z,h)
 for(const [x,z]of [[12.182,22.326],[31.866,12.346],[4.046,12.132],[-25.917,21.8]])lantern(x,z,4.694)
 // Slender spring saplings, with three-point braces and a few emerging buds.
 for(let [x,z,h]of [[14.813,20.416,6.276],[24.673,17.961,8.245],[22.633,23.771,4.154],[34.783,12.318,7.443],[27.396,18.241,7.199]]){
   const t=V(x,.116,z)
   rod('#665944',t.toArray(),[x-.21,.64*h,z],.087)
   for(let j=0;j<3;j++){
     const a=j*tau/3+.267
     rod('#917f62',[x-.127,1.617,z],[x+.833*Math.sin(a),.088,z+.833*Math.cos(a)],.048)
   }
   for(let j=0;j<11;j++){
     const a=j*2.397,D=.144+r()*.94,stem=V(x-.18,h*(.31+.251*r()),z)
     const tip=V(x+Math.sin(a)*D,h*(.672+r()*.339),z+Math.cos(a)*D)
     const mid=stem.clone().lerp(tip,.62).add(V(r()*.26-.13,.06,r()*.28-.14))
     rod('#756448',stem.toArray(),mid.toArray(),.036)
     rod('#736247',mid.toArray(),tip.toArray(),.021)
     for(let k=0;k<4;k++){
       const b=mid.clone().lerp(tip,r()),e=b.clone().add(V(.721*r()-.36,.167+.351*r(),.713*r()-.36))
       rod('#7d714b',b.toArray(),e.toArray(),.016)
       part(sphere,r()>.44?'#94932d':'#918346',e.x,e.y,e.z,.124,.171,.184,0,direct)
     }
   }
 }
 // Hexagonal timber pavilion. Each face of the roof is swept from a single
 // crown into two rising hip rafters. Individual rows of pantiles catch light.
 const red='#b53721',vermilion='#d24c2e',green='#28626a',blue='#183c65',gold='#d89f27',umber='#803521'
 const sides=6,sector=tau/sides,roofVertices=[]
 // Keep more than four world units of headroom above the raised plinth.
 const lift=.742
 const q=(ang,rad,y)=>[gx+Math.sin(ang)*rad,y+(y>3?lift:0),gz+Math.cos(ang)*rad]
 function hex(c,y,h,rad){
   part(newHex,c,gx,y+(y>3?lift:0),gz,rad*2,h,rad*2,sector*.5,direct)
 }
 const newHex=new T.CylinderGeometry(.5,.5,1,sides)
 hex('#908678',.193,.094,2.85)
 hex('#d7c5a3',.298,.275,2.437)
 hex(red,4.269,.186,2.715)
 hex(blue,4.417,.131,2.847)
 hex('#56342a',4.521,.126,2.999)
 obstacle(gx,gz,5.538,5.538,.224)
 obstacle(gx,gz,3.867,3.867,.431)
 obstacle(gx,gz,4.568,4.568,6.946+lift,4.063+lift)
 for(let j=0;j<sides;j++){
   const a=sector*j,b=a-sector/2,k=a+sector/2
   const [x,,z]=q(b,2.14,0),[u,,v]=q(a,1.872,0)
   pole('#a89a80',x,.524,z,.408,.323)
   pole(red,x,2.317+lift*.5,z,.248,3.722+lift)
   pole(vermilion,x-.029,2.332+lift*.5,z+.012,.153,3.667+lift)
   obstacle(x,z,.277,.277,4.362+lift)
   for(let [h,col,w]of [[.775,'#6e3423',.304],[3.698,gold,.284],[3.788,blue,.335],[3.921,green,.471],[4.138,red,.556]]){
     pole(col,x,h+(h>3?lift:0),z,w,.118)
   }
   const placed=plane(u,v,a)
   const f=(color,x,y,...rest)=>placed(color,x,y+(y>3?lift:0),...rest)
   f(blue,0,4.03,0,2.187,.371,.221,direct)
   f(gold,0,3.886,.127,2.115,.043,.048,direct)
   f(green,0,4.177,.129,2.163,.057,.061,direct)
   for(let k=-5;k<=5;k++)f(k%2?green:gold,k*.168,4.035,.139,.088,.088,.034,direct)
   for(let s of [-1,1]){
     f(red,s*.744,3.787,.015,.526,.128,.191,direct)
     f(blue,s*.821,3.661,.015,.39,.11,.181,direct)
     f(green,s*.913,3.568,.015,.243,.121,.201,direct)
   }
   if(j!==0&&j!==4){
     f(umber,0,.965,-.121,2.039,.125,.398,direct)
     f(red,0,1.494,-.028,2.054,.109,.103,direct)
     for(let k=-5;k<=5;k++)f(vermilion,k*.161,1.197,-.073,.051,.508,.064,direct)
   }
   // Local interpolation retains the flat eave between the raised tips.
   function roof(t,s){
     const radius=.052+3.485*t
     const A=q(b,radius,0),B=q(k,radius,0)
     const ease=1-2*Math.min(s,1-s)
     return [A[0]+s*(B[0]-A[0]),4.475+lift+1.917*(1-t)**2.23+.478*t*t*ease**3,A[2]+s*(B[2]-A[2])]
   }
   let tiles=15,rows=8
   for(let k=0;k<=tiles;k++)for(let l=0;l<rows;l++){
     const s=k/tiles,A=roof(l/rows,s),B=roof((l+1)/rows,s)
     const rib=k===0||k===tiles
     rod(rib?'#bf5426':k%2?'#95381a':'#a9471d',A,B,rib?.154:.088)
     if(k<tiles){
       const C=roof(l/rows,(k+1)/tiles),D=roof((l+1)/rows,(k+1)/tiles)
       for(let pt of [A,B,C,C,B,D])roofVertices.push(pt[0],pt[1]-.029,pt[2])
     }
   }
   const A=roof(1,0),B=q(b,3.706,5.103)
   rod('#8a3016',A,B,.135)
   part(sphere,gold,...B,.137,.153,.137,0,direct)
   rod(umber,q(b,2.187,4.169),q(b,3.371,4.813),.16,cube)
 }
 const roofShell=new T.BufferGeometry()
 roofShell.setAttribute('position',new T.Float32BufferAttribute(roofVertices,3));roofShell.computeVertexNormals()
 const shell=new T.Mesh(roofShell,new T.MeshLambertMaterial({color:'#7f3219',side:T.DoubleSide}))
 shell.castShadow=shell.receiveShadow=true;group.add(shell)
 for(let [y,w,h,c] of [[6.419,.461,.208,red],[6.57,.297,.194,umber],[6.72,.234,.26,gold],[6.868,.274,.229,'#bf6229']]){
   part(sphere,c,gx,y+lift,gz,w,h,w,0,direct)
 }
 box(ivory,gx,4.02+lift,gz+2.058,1.169,.387,.044)
 title('星天苑',gx,4.025+lift,gz+2.094,.842,.273,'#172d54',false,true)
 commit()

 // The east bank follows the 23 × 39 metre segment in the water polygon.
 // Parcel out individual edging stones, then round the lawn behind them.
 site('教学东楼湖岸',1106,800,0)
 const sLen=Math.hypot(23,39),ex=23/sLen,ez=39/sLen
 const bank=(s,y,t)=>[ex*s+ez*t,y,ez*s-ex*t]
 const rot=-Math.atan2(39,23)
 for(let j=0;j<55;j++){
   const d=(j+.5)*sLen/55
   box('#686755',...bank(d,.116,.26),sLen/55+.008,.225,.691,rot)
   box(new T.Color('#b5ae8e').multiplyScalar(.851+.229*r()),...bank(d,.237+r()*.022,.274),sLen/55-.009,.052,.721,rot)
   const width=5.35+.825*Math.cos(d*.283+.245)
   box('#778336',...bank(d,.037,.562+width*.5),sLen/55+.041,.198,width,rot,foliage)
   for(let k=0;k<5;k++){
     const q=new T.Quaternion().setFromEuler(new T.Euler(-1.221,rot+r(),r()*.23,'YXZ'))
     part(card,'#a1a551',...bank(d+r()*.57,.177,.844+.73*r()),.727,.381,1,q,sprays)
   }
 }
 const rock=new T.IcosahedronGeometry(.5,2)
 const rp=rock.getAttribute('position')
 for(let i=0;i<rp.count;i++){
   const a=rp.getX(i),b=rp.getY(i),c=rp.getZ(i)
   const g=1+.189*Math.sin(a*9.7+b*7.6)*Math.cos(c*6.1)+.091*Math.cos(b*23.34+a*7.14-c*12.)
   rp.setXYZ(i,a*g,b*g,c*g)
 }
 rock.computeVertexNormals()
 for(let [d,t,size]of [[31.989,2.228,.678],[32.407,2.206,.743],[32.819,1.987,.361],[36.982,.264,.713],[37.413,.126,.431],[24.81,.322,.376],[24.463,.543,.294]]){
   part(rock,d<35?'#d7c9a6':'#827b6a',...bank(d,.14+size*.23,t),size,size*.726,size*.822,r()*pi)
 }
 // A slatted bench turned towards the water.
 for(let k=0;k<5;k++){
   box('#726048',...bank(38.728,.456,2.167+.109*k),1.347,.052,.098,rot)
   box('#514435',...bank(38.728,.497+.074*k,2.605+.017*k),1.346,.066,.058,rot)
 }
 for(let s of [-.567,.567]){
   for(let t of [2.171,2.61])rod(trim,bank(38.728+s,.105,t),bank(38.728+s,.47,t),.069,cube)
   rod(trim,bank(38.728+s,.465,2.615),bank(38.728+s,.871,2.696),.062,cube)
 }
 for(let k=0;k<4;k++)box('#afa989',...bank(26.58,.151+.037*k,5.839+k*.323),8.85,.119+.058*k,.368,rot)
 garden(16.417,19.344,4.738,1.019,.361,'#75812d')

 // Forks, twigs and leaves share one indexed mesh. A willow leaf is a
 // tapered diamond with a bent tip; the colour gradient varies per strand.
 const points=[],colours=[],triangles=[]
 const emit=(point,c,f)=>{
   points.push(point.x,point.y,point.z);colours.push(c.r*f,c.g*f,c.b*f)
 }
 function blade(a,b,width,c,sag=.03,factor=1) {
   const k=points.length/3,mid=a.clone().lerp(b,.47),axis=b.clone().sub(a)
   const normal=V(.371-r(),.501-r(),.716-r()).cross(axis).normalize().multiplyScalar(width)
   mid.y+=sag
   const left=mid.clone().add(normal),right=mid.clone().sub(normal)
   emit(a,c,.66*factor);emit(left,c,.93*factor);emit(b,c,1.034*factor);emit(right,c,.895*factor)
   triangles.push(k,k+1,k+2,k,k+2,k+3)
 }
 const bark=new T.Color('#73663c'),stem=new T.Color('#746b29')
 const willow=['#cad24c','#a6af22','#c9ae2a','#e1bd37','#7d9133','#c1aa28','#acbc37'].map(c=>new T.Color(c))
 const goldLeaf=['#cf8b24','#ddaf1d','#d9ae29','#a79023','#f2b823','#e4961d'].map(c=>new T.Color(c))
 const branch=(a,b,d)=>rod('#62583c',a.toArray(),b.toArray(),d)
 function hang(tip,tail,n){
   let prev=tip,phase=tau*r(),ripple=.038+.067*r()
   const shade=.87+.599*r()
   const c=willow[Math.floor(r()*willow.length)]
   for(let i=1;i<=n;i++){
     const t=i/n,p=tip.clone().lerp(tail,t)
     p.x+=ripple*Math.sin(phase+t*12.7)*t;p.z+=ripple*Math.cos(phase+t*10.72)*t
     blade(prev,p,.009,stem,0)
     for(let u of [-1,1]){
       const start=prev.clone().lerp(p,.183+.653*r()),ang=phase+t*11.56+u*1.46
       const length=.141+.153*r()
       const end=start.clone().add(V(Math.cos(ang)*length*.496,-length,Math.sin(ang)*length*.552))
       blade(start,end,.012+r()*.021,c,.036,shade*(.776+.479*r()))
     }
     prev=p
   }
 }
 const root=V(13.171,.102,18.681),split=V(12.726,3.128,18.739)
 branch(root,split,.479)
 branch(split,V(13.38,6.923,18.671),.314)
 for(let j=0;j<16;j++){
   const a=j*2.398,d=2.651+2.23*r()
   const tip=j<5?V(10.19+1.191*r(),6.638+1.988*r(),26.842+.628*j):V(13.254+d*Math.sin(a),7.314+r()*3.174,18.892+d*Math.cos(a))
   const elbow=split.clone().lerp(tip,.495).add(V(.123,1.382,.789))
   branch(split,elbow,.13);branch(elbow,tip,.081)
   for(let k=0;k<10;k++){
     const q=tau*r(),L=1.119+.687*r()
     const base=tip.clone().add(V(Math.sin(q)*L,.357+.731*r(),Math.cos(q)*L))
     const turn=base.clone().add(V(.629*Math.sin(q),-.484,.718*Math.cos(q)))
     blade(tip,base,.046,bark,.164);blade(base,turn,.026,bark,.238)
     const end=turn.clone().add(V(.431*Math.sin(q),0,.494*Math.cos(q)))
     end.y=(j<5?.252:1.483)+r()*3.674
     hang(turn,end,Math.max(13,Math.floor((turn.y-end.y)*4.843)))
   }
 }
 // Slim autumn trees follow the promenade. Leave a gap across the stair.
 for(let [x,z,h]of [[17.47,21.63,3.126],[19.884,21.142,3.755],[20.324,23.688,3.68],[23.7,27.571,3.868],[24.53,29.433,3.537],[24.11,31.777,4.176],[24.684,32.718,3.752]]){
   const bottom=V(x,.112,z),heart=V(x-.083,h*.55,z+.065)
   branch(bottom,heart,.063)
   pole('#d5cfb9',x,.423,z,.074,.628)
   for(let k=0;k<16;k++){
     const angle=2.398*k,d=.174+.625*r(),tip=V(x+d*Math.cos(angle),h*(.763+.236*r()),z+d*Math.sin(angle))
     const mid=heart.clone().lerp(tip,.612)
     blade(heart,tip,.026,bark)
     for(let j=0;j<8;j++){
       const reach=.139+r()*.418,a=angle+j*1.576
       const q=tip.clone().add(V(reach*Math.sin(a),.436*r()-.117,reach*Math.cos(a)))
       blade(mid,q,.013,bark,.061)
       for(let l=0;l<8;l++){
         const b=l*2.391+a,t=q.clone().lerp(mid,r()*.311)
         const end=t.clone().add(V(.23*Math.cos(b),.108-r()*.231,.23*Math.sin(b)))
         blade(t,end,.036,goldLeaf[Math.floor(goldLeaf.length*r())],.051,.996+.717*r())
       }
     }
   }
 }
 const grove=new T.BufferGeometry()
 grove.setAttribute('position',new T.Float32BufferAttribute(points,3))
 grove.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 grove.setIndex(triangles);grove.computeVertexNormals()
 const leaves=new T.Mesh(grove,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:'#322606'}))
 leaves.castShadow=leaves.receiveShadow=true;group.add(leaves)
 commit()
}

