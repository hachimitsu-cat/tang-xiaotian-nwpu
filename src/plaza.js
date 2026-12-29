import {boxwood,tuftGeometry} from './hedge.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'

// The white sculpture was built as three carvings emerging from the earth.
// Model their surfaces as smooth unions of chiselled volumes. Each grip is a
// separate field so its fingernails and joints receive a finer tessellation.
function sculpt(group,wall,cx,cz) {
 const marble=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
 marble.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 stonePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstonePos=position;')
   s.fragmentShader=`
   varying vec3 stonePos;
   float hashGem(vec3 p){
     p=fract(p*vec3(.04391,.05513,.08654));
     p+=dot(p,p.zyx+19.19);
     return fract((p.x+p.y)*p.z);
   }
   float stoneNoise(vec3 u) {
     vec3 p=floor(u),f=fract(u);
     f=f*f*(3.-2.*f);
     vec3 a=vec3(1.,0.,0.);
     return mix(mix(mix(hashGem(p),hashGem(p+a),f.x),mix(hashGem(p+a.yxz),hashGem(p+a+a.yxz),f.x),f.y),
       mix(mix(hashGem(p+a.zyx),hashGem(p+a+a.zyx),f.x),mix(hashGem(p+a.yzx+a.yxz),hashGem(p+1.),f.x),f.y),f.z);
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float grain=stoneNoise(stonePos*19.);
     float patina=stoneNoise(stonePos*1.44);
     float scratch=stoneNoise(stonePos*vec3(7.,16.,20.));
     float polish=1.-smoothstep(.014,.117,length(fwidth(stonePos)));
     diffuseColor.rgb*=.77+.24*patina+.17*grain+.152*(scratch-.5)*polish;
     diffuseColor.rgb*=mix(vec3(.634,.595,.491),vec3(1.),smoothstep(0.,1.78,stonePos.y));
     totalEmissiveRadiance+=diffuseColor.rgb*.042;
   `)
 }
 const parts=[]
 function volume(n,xmid,ymid,zmid,rx,ry,rz) {
   const grid=new MarchingCubes(n,marble,false,false,59000)
   const data=grid.field
   grid.isolation=0;data.fill(-200)
   const sx=rx*2/n,sy=ry*2/n,sz=rz*2/n
   const x0=xmid-rx,y0=ymid-ry,z0=zmid-rz
   function carve(ox,oy,oz,w,h,d,tilt=0,yaw=0,b=.48,sub=false) {
     const ca=Math.cos(tilt),sa=Math.sin(tilt),cb=Math.cos(yaw),sb=Math.sin(yaw)
     const scale=Math.min(w,h,d)
     const size=Math.max(w,h,d)*(1+b/scale)+.1
     const xL=Math.max(0,Math.floor((ox-size-x0)/sx)),xR=Math.min(n,Math.ceil((ox+size-x0)/sx))
     const yL=Math.max(0,Math.floor((oy-size-y0)/sy)),yR=Math.min(n,Math.ceil((oy+size-y0)/sy))
     const zL=Math.max(0,Math.floor((oz-size-z0)/sz)),zR=Math.min(n,Math.ceil((oz+size-z0)/sz))
     for(let k=zL;k<zR;k++)for(let j=yL;j<yR;j++){
       const z=z0+k*sz-oz,y=y0+j*sy-oy
       let idx=(k*n+j)*n+xL
       for(let i=xL;i<xR;i++,idx++){
         const x=x0+i*sx-ox,t=x*cb+z*sb
         const u=(t*ca+y*sa)/w,v=(y*ca-t*sa)/h,q=(z*cb-x*sb)/d
         const real=scale*(1-Math.sqrt(u*u+v*v+q*q))
         const a=sub?-data[idx]:data[idx]
         let cross=Math.max(b-Math.abs(a-real),0)
         data[idx]=(sub?-1:1)*(Math.max(real,a)+cross*cross/(4*b))
       }
     }
   }
   function trail(pts,rr,b=.19,thickness=.92,cut=false) {
     const spline=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
     const count=Math.ceil(spline.getLength()/(Math.max(...rr)*.492))
     let prev=spline.getPoint(0)
     for(let i=1;i<=count;i++){
       const end=spline.getPoint(i/count),D=end.clone().sub(prev),M=end.clone().add(prev).multiplyScalar(.5)
       const t=(i-.5)/count*(rr.length-1),j=Math.floor(t),r=rr[j]+(t-j)*(rr[j+1]-rr[j])
       carve(M.x,M.y,M.z,r+D.length()*.3,r,r*thickness,Math.atan2(D.y,Math.hypot(D.x,D.z)),Math.atan2(D.z,D.x),b,cut)
       prev=end
     }
   }
   function finish(amount){
     const S=n*n
     for(let k=1;k<n-1;k++)for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
       const ix=k*S+j*n+i,x=x0+i*sx,y=y0+j*sy,z=z0+k*sz
       if(Math.abs(data[ix])<.31) {
         const chisel=.6*Math.sin(x*2.1+y*1.25)*Math.cos(z*1.92+y*.95)+.36*Math.sin(z*3.51+x*4.2)*Math.cos(y*4.49-x*1.26)
         data[ix]+=amount*(chisel+.17*Math.sin(x*12.148+z*13.257+y*5.78))
       }
       data[ix]=Math.min(data[ix],y+.09)
     }
     grid.update()
     const geo=new T.BufferGeometry()
     const positions=grid.positionArray.slice(0,grid.count*3)
     const normals=grid.normalArray.slice(0,grid.count*3)
     const colors=new Float32Array(positions.length)
     for(let i=0;i<positions.length;i+=3){
       const x=xmid+rx*positions[i],y=ymid+ry*positions[i+1],z=zmid+rz*positions[i+2]
       positions[i]=x;positions[i+1]=y;positions[i+2]=z
       let nx=normals[i]/rx,ny=normals[i+1]/ry,nz=normals[i+2]/rz
       const length=Math.max(.00001,Math.hypot(nx,ny,nz))
       nx/=length;ny/=length;nz/=length
       normals[i]=nx;normals[i+1]=ny;normals[i+2]=nz
       let ao=.97
       for(const step of [.34,.86,1.7]){
         const u=Math.round((x+step*nx-x0)/sx),v=Math.round((y+step*ny-y0)/sy),w=Math.round((z+step*nz-z0)/sz)
         if(u>=0&&v>=0&&w>=0&&u<n&&v<n&&w<n){
           const inside=data[w*S+v*n+u]/step
           ao-=.155*Math.max(0,Math.min(1,1+inside))
         }
       }
       ao*=.82+.17*Math.min(1,y*.68)
       colors[i]=ao*.964;colors[i+1]=ao*.965;colors[i+2]=ao*.957
     }
     geo.setAttribute('position',new T.BufferAttribute(positions,3))
     geo.setAttribute('normal',new T.BufferAttribute(normals,3))
     geo.setAttribute('color',new T.BufferAttribute(colors,3))
     parts.push(geo)
     grid.geometry.dispose()
   }
   return {carve,trail,finish}
 }
 // Broad shoulder girdle and the bowed head. From above, the two shoulders
 // turn into a U behind the head. The face inclines toward the ground.
 {
   const {carve,trail,finish}=volume(72,1.33,4.46,0,10.9,5.39,11.51)
   carve(-1.36,1.13,0,6.21,5.32,7.31,.106,0,.82)
   carve(-.593,4.14,0,4.69,2.811,6.435,-.216,0,.81)
   carve(2.31,4.631,0,4.166,2.242,3.381,-.142,0,.74)
   for(const s of [-1,1]){
     carve(-.7,3.28,s*4.69,4.246,2.624,3.01,-.13,.32*s,.83)
     carve(1.87,1.439,s*6.52,3.816,3.11,2.688,-.353,.292*s,.68)
     carve(3.36,.4,s*6.91,2.64,3.073,2.046,-.067,.38*s,.61)
     carve(1.3,3.16,s*3.87,3.44,1.43,1.17,-.381,s*.28,.458)
     carve(1.43,5.682,s*3.26,2.09,.548,1.332,-.316,.58*s,.465)
     carve(2.645,5.452,s*3.85,2.26,.298,.381,-.301,.37*s,.213,true)
     carve(4.5,2.22,s*4.732,2.85,3.112,.562,-.348,.159*s,.302,true)
   }
   carve(5.121,4.3,0,3.508,3.27,2.815,-.603,0,.546)
   carve(5.9,3.419,0,2.658,2.841,2.394,-.847,0,.56)
   carve(5.007,2.313,0,2.07,1.919,2.089,-.512,0,.54)
   carve(5.975,1.329,0,1.681,1.366,1.627,-.598,0,.38)
   carve(6.576,1.7,0,1.11,1.48,.652,-.728,0,.28)
   carve(6.311,.071,0,2.26,.795,1.916,0,0,.286)
   for(const s of [-1,1]){
     carve(4.534,3.814,2.799*s,.89,.706,.337,-.714,0,.101)
     carve(4.812,3.913,3.026*s,.568,.442,.288,-.624,0,.09,true)
     carve(7.11,2.641,1.103*s,1.15,.59,.805,-.692,.682*s,.216,true)
     carve(7.338,3.011,1.312*s,.991,.4,.717,-.471,.638*s,.188)
     carve(6.734,2.06,1.31*s,.82,.698,.721,-.473,.416*s,.178)
     carve(7.521,2.43,1.31*s,.844,.163,.603,-.637,.516*s,.09,true)
   }
   carve(7.27,1.38,.045,.54,.174,1.242,-.981,0,.125,true)
   // Swept grooves follow the crest and disappear into the forehead.
   for(let i=-2;i<=2;i++){
     let z=i*.728-.153
     const d=z*z*.176
     trail([[3.1,7.08-d,z+.26],[4.95,7.546-d,z+.15],[6.731,7.16-d,z-.26],[8.14-d,6.043,z-.38],[8.451-d,4.471,z-.534]], [.061,.129,.167,.118,.066],.108,1,true)
   }
   finish(.142)
 }

 // The hand on the hilt curls down. On the blade side the palm is turned up.
 for(let s of [1,-1]){
   const {carve,trail,finish}=volume(55,11.912,3.307,s*12.84,3.516,4.173,4.519)
   const grip=s===1
   carve(11.26,.136,s*12.05,1.669,2.76,1.793,-.212,.13*s,.343)
   carve(11.404,2.472,s*12.732,1.781,1.72,2.115,-.138,-.17*s,.267)
   carve(11.277,grip?3.721:2.985,s*13.355,1.11,1.453,2.246,.197,0,.318)
   if(grip){
     trail([[11.08,4.181,11.929],[10.977,3.616,11.114],[11.458,2.94,10.977],[12.501,2.982,11.221]],[.721,.532,.527,.423],.177)
   }else{
     trail([[11.121,2.992,-11.61],[11.726,2.848,-12.842],[11.935,2.527,-14.292],[12.031,2.778,-15.594],[12.093,2.978,-16.307]],[.712,.679,.617,.549,.364],.181)
   }
   for(let j=0;j<4;j++){
     const z=s*(11.775+j*.971),u=[.93,1,.954,.796][j],lift=[5.703,6.593,6.369,5.825][j]
     if(grip){
       const top=[5.3,5.472,5.241,4.954][j]
       trail([[10.898,4.173,z],[11.488,top-.155,z],[12.033,top,z+.028],[12.725,top-.105,z+.071],[13.191,4.262,z+.09],[13.256,3.533,z+.156],[13.112,2.6+.13*j,z+.157]],
        [.682,.601,.551,.586,.575,.524,.401].map(v=>v*u),.072,.975)
       carve(13.675,3.034+.124*j,z+.169,.082,.313,.312,-.17,0,.042,true)
       carve(13.765,3.922+.129*j,z+.12,.141,.051,.433,.182,0,.028,true)
       carve(12.38,top+.56,z+.092,.106,.089,.478,-.157,0,.021,true)
     }else{
       const p=z-.27
       trail([[11.4,2.039,z-.152],[12.809,2.338,z-.038],[13.266,2.882,z],[13.359,3.548,z-.051],[13.248,4.314,z-.121],[13.172,lift-.553,p+.024],[13.061,lift-.313,p]],
        [.724,.666,.598,.573,.556,.509,.421].map(v=>v*u),.09,.976)
       carve(13.613,lift-.62,p,.098,.347,.292,-.163,0,.029,true)
       for(const y of [3.785,lift-1.024])carve(13.87,y,p+.11,.163,.058,.416,-.24,0,.031,true)
     }
   }
   finish(.046)
 }
 let bust=new T.Mesh(mergeGeometries(parts),marble)
 bust.position.set(cx,0,cz);bust.castShadow=bust.receiveShadow=true
 group.add(bust)
 // Ten narrow bevels on the diamond section make the horizontal sword
 // catch light very differently from the rough granite hands.
 const segments=[
   [22.12,1.147,.824],[21.91,1.118,.829],[20.191,.975,.777],
   [19.12,.68,.481],[10.97,.68,.481],[10.92,1.489,.604],
   [10.28,1.847,.75],[9.08,2.395,1.081],[8.935,2.41,1.12],
   [8.826,2.368,1.113],[8.724,1.08,.61],[-16.962,1.082,.584],
   [-18.441,.89,.505],[-21.731,.15,.132],[-22.35,.026,.019]
 ]
 const outline=[[1,0],[.993,.211],[.82,.61],[.25,.98],[0,1],[-.25,.98],[-.82,.61],[-.993,.211],[-1,0],[-.993,-.211],[-.82,-.61],[-.25,-.98],[0,-1],[.25,-.98],[.82,-.61],[.993,-.211]]
 const vertices=[],ids=[]
 const n=outline.length
 segments.forEach(([z,w,h],i)=>{
   outline.forEach(([x,y],j)=>{
     const ang=z>8.78?.519:1
     vertices.push(12.019+Math.sign(x)*Math.pow(Math.abs(x),ang)*w,3.832+Math.sign(y)*Math.pow(Math.abs(y),ang)*h,z)
     if(i>0){
       const a=i*n+j,b=i*n+(j+1)%n
       ids.push(a-n,a,b,b,b-n,a-n)
     }
   })
 })
 const end=(segments.length-1)*n
 for(let i=1;i<n-1;i++)ids.push(0,i,i+1,end,end+i+1,end+i)
 const sword=new T.BufferGeometry()
 sword.setAttribute('position',new T.Float32BufferAttribute(vertices,3));sword.setIndex(ids)
 const blade=sword.toNonIndexed();blade.computeVertexNormals()
 const weapon=new T.Mesh(blade,new T.MeshStandardMaterial({color:'#e6e6e4',metalness:.057,roughness:.41,side:T.DoubleSide}))
 weapon.position.set(cx,0,cz);weapon.castShadow=weapon.receiveShadow=true;group.add(weapon)
 wall(cx-1.58,cz,12.312,17.7,6.886)
 wall(cx+5.372,cz,6.59,6.29,7.67)
 wall(cx+12,cz,2.11,44,4.51)
 wall(cx+12,cz-13,4.8,5.79,6.718)
 wall(cx+12,cz+13,4.8,5.79,6.048)
}
// The low, kneeling stone figure is on the axis west of the He Zun pool.
export function court(scene,wall){
 let seed=838,r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const group=new T.Group(),items=[]
 function part(geo,color,x,y,z,a=0,b=0){
   const c=new T.Color(color),pos=geo.attributes.position,A=[]
   geo.rotateZ(b);geo.rotateY(a);geo.translate(x,y,z)
   for(let i=0;i<pos.count;i++)A.push(c.r,c.g,c.b)
   geo.setAttribute('color',new T.Float32BufferAttribute(A,3))
   items.push(geo.index?geo.toNonIndexed():geo)
 }
 function slab(c,x,y,z,w,h,d,a=0,b=0){part(new T.BoxGeometry(w,h,d),c,x,y,z,a,b)}
 const cx=1404,cz=1220
 sculpt(group,wall,cx,cz)
 // Granite coping, square drains, grooved pedestrian paving and the double avenue.
 for(let s of [-1,1]){
   for(let i=0;i<30;i++){
    slab('#7e807d',1484+2.6*i,.23,cz+s*29.28,2.575,.46,1.18)
    if(i<21)slab('#969792',1522+s*39.28,.23,1192+2.77*i,1.16,.46,2.745)
   }
   for(let j=0;j<7;j++)for(let k=0;k<5;k++){
     slab('#a2a498',1391+5.5*j,.063,cz+s*(20.1+k*1.76),5.47,.11,1.71)
   }
   for(let j=0;j<48;j++){
     slab('#7d8083',1310+j*5,.19,cz+s*30.84,4.96,.38,.49)
     slab('#919393',1310+j*5,.17,cz+s*45.38,4.96,.35,.41)
   }
   for(let j=0;j<9;j++){
    const x=1550+j*2.2
    slab('#c8c7bc',x,.065,cz+s*38.14,1.16,.09,12)
   }
   for(let i=0;i<9;i++){
     const z=cz+s*(53.5+2.18*i)
     slab('#dddacb',1609,.123,z,9,.19,.16)
     if(i<8){part(new T.CylinderGeometry(.112,.175,1.42,12),'#393a38',1606,.727,z)
     part(new T.CylinderGeometry(.136,.136,.184,12),'#ede2cc',1606,1.178,z)}
   }
   for(let i=0;i<6;i++){
     let z=cz+s*(17.57+i*5.67)
     slab('#8c8983',1607.24,.254,z,.56,.51,5.63)
   }
   for(let i=0;i<8;i++){
     slab('#747777',1607.24,.12,cz+s*(2.3+i*2),1.6,.24,1.98)
   }
 }
 const hard=new T.Mesh(mergeGeometries(items),new T.MeshStandardMaterial({vertexColors:true,roughness:.82}))
 hard.receiveShadow=hard.castShadow=true;group.add(hard)
 // Foliage made of layered sprays, with irregular leafy edges.
 const foliage=boxwood()
 let sprays=[],o=new T.Object3D()
 const bunch=(x,y,z,w,h)=>{
    for(let j=0;j<4;j++){
     o.position.set(x+r()*.2,y,z+r()*.51);o.scale.set(w*.84,h*.85,1);o.rotation.set((r()-.5)*1.14+(j===3?-1.29:0),j*1.039+r()*1.41,.076*(r()-.5),'YXZ');o.updateMatrix();sprays.push(o.matrix.clone())
    }
 }
 for(let s of [-1,1]){
    for(let i=0;i<66;i++)bunch(1606.44,.603+r()*.088,cz+s*(13.5+i*.569),2.14,1.29)
    for(let i=0;i<26;i++)bunch(1606,.54,cz+s*i*.54,1.23,.882)
    for(let [x,d]of [[1602,26.1],[1602,43.7],[1594,38],[1591,18],[1572,42],[1565,44],[1561,39],[1546,30],[1583,59],[1627,77]]){
      for(let i=0;i<63;i++){
       let ang=r()*Math.PI*2,rad=3.06*Math.sqrt(r()),Y=1+(1-rad*.3)*3.17+r()
       bunch(x+rad*Math.cos(ang),Y,cz+s*d+rad*Math.sin(ang),2+1.42*r(),2.3+r())
      }
    }
    for(let i=0;i<235;i++){
     let X=1310+i
     if(X<1480)bunch(X,1.17,cz+s*(30+r()*.46),2.83,2.21)
     bunch(X,1.04,cz+s*(46+r()*.38),2.91,1.74)
    }
 }
 const g=new T.InstancedMesh(tuftGeometry(),foliage,sprays.length)
 sprays.forEach((v,i)=>g.setMatrixAt(i,v));g.name="东门与中轴绿篱";g.receiveShadow=true;group.add(g)
 scene.add(group)
}
