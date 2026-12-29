import * as T from 'three'
import {profile} from './profiles.js'

// Inferred service details for the parametric roofs only. The existing slab,
// stair enclosure, collector banks and paired fan plinths stay in world.js.
// A single skin draw covers the entire site. Small parts are instanced in
// neighbourhood LODs, with their origins at roof height for camera culling.
export function rooftops(scene,blocks,indices){
 const pi=Math.PI,V=(...a)=>new T.Vector3(...a),up=V(0,1,0),dummy=new T.Object3D()
 const root=new T.Group();root.name='普通楼栋屋面与附属设备';scene.add(root)
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,12)
 const ring=new T.TorusGeometry(.5,.014,4,20).rotateX(pi*.5)
 const tin=new T.MeshLambertMaterial(),sheet=new T.MeshLambertMaterial()
 const slate='#525c60',rubber='#303638',stainless='#bec5c3',dark='#394044',steel='#888f90',ivory='#e0dfd8'
 let seed=158779
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const noise=new T.DataTexture(Uint8Array.from({length:256*256},()=>rnd()*256),256,256,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.generateMipmaps=true;noise.minFilter=T.LinearMipmapLinearFilter;noise.magFilter=T.LinearFilter;noise.needsUpdate=true
 sheet.onBeforeCompile=s=>{
   s.uniforms.roofNoise={value:noise}
   const io='varying vec2 roofXY; varying vec2 roofEdge; varying vec2 otherEdge;\n'
   s.vertexShader=io+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     roofXY=(modelMatrix*instanceMatrix*vec4(position,1.)).xz;
     vec2 dimensions=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));
     roofEdge=(.5-position.xz)*dimensions;
     otherEdge=(.5+position.xz)*dimensions;
   `)
   s.fragmentShader=io+`
     uniform sampler2D roofNoise;
     float roofGrain(vec2 p){return texture2D(roofNoise,p/256.).r;}
     float roofJoint(float p,float w){
       float k=.0001+.46*fwidth(p);
       return 1.-smoothstep(w-k,w+k,abs(fract(p+.5)-.5));
     }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 q=roofXY;
     vec2 edge=min(roofEdge,otherEdge);
     float d=min(edge.x,edge.y);
     float damp=roofGrain(q*.085)*.58+roofGrain(q*.436)*.29+roofGrain(q*1.46)*.13;
     float granules=roofGrain(q*19.11)*.63+roofGrain(q*68.37)*.37;
     float lines=max(roofJoint(q.x/1.66,.006),roofJoint(q.y/1.66,.006));
     float strip=max(roofJoint(q.x/8.3,.0036),roofJoint(q.y/8.3,.0036));
     float shade=.713+.257*damp+.104*granules+.144*roofGrain(floor(q/1.66));
     shade*=.61+.39*smoothstep(.05,2.81,d+.373*(granules-.5));
     shade*=1.-.118*lines-.26*strip-.24*exp(-6.*abs(d-.418));
     shade*=1.-.238*smoothstep(.53,.85,damp);
     diffuseColor.rgb*=shade;
   `)
 }
 const skins=[],tiles=new Map()
 let x,z,h,tile
 function put(g,c,u,y,v,w,b,d,rot=0,group=tile){
   dummy.position.set(x+u-group.x,h+y-group.y,z+v-group.z)
   dummy.scale.set(w,b,d)
   if(typeof rot==='number')dummy.rotation.set(0,rot,0);else dummy.quaternion.copy(rot)
   dummy.updateMatrix()
   const q=[dummy.matrix.clone(),new T.Color(c)]
   if(group===global)skins.push(q)
   else{
     if(!group.set.has(g))group.set.set(g,[])
     group.set.get(g).push(q)
   }
 }
 const global={x:0,y:0,z:0}
 const box=(...p)=>put(cube,...p)
 const post=(c,u,y,v,k,b)=>put(tube,c,u,y,v,k,b,k)
 function rod(c,a,b,w,g=tube){
    const v=V(...b).sub(V(...a)),m=V(...a).addScaledVector(v,.5)
    put(g,c,m.x,m.y,m.z,w,v.length(),w,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function run(a,b,w,elevation=.81){
   const len=Math.hypot(a[0]-b[0],a[1]-b[1])
   if(len<.12)return
   const angle=Math.atan2(a[1]-b[1],b[0]-a[0]),u=(a[0]+b[0])*.5,v=(a[1]+b[1])*.5
   const count=Math.ceil(len/2.313)
   box(stainless,u,elevation,v,len,.358,w,angle)
   box(steel,u,elevation-.167,v,len,.081,w+.038,angle)
   for(let i=0;i<=count;i++){
      const U=a[0]+(b[0]-a[0])*i/count,Q=a[1]+(b[1]-a[1])*i/count
      box(steel,U,elevation,Q,.052,.432,w+.085,angle)
      if(i%2===0)box(slate,U,.563,Q,.182,.194,w+.107,angle)
   }
 }
 function impeller(u,v,top,radius,grille=true){
   const w=2*radius
   post(steel,u,top+.024,v,w,.055)
   post(dark,u,top+.057,v,w*.898,.043)
   post(stainless,u,top+.112,v,w*.167,.09)
   for(let j=0;j<6;j++){
     const a=pi*j/3+.153
     box(j%2?slate:'#606c6f',u+radius*.483*Math.cos(a),top+.086,v-radius*.483*Math.sin(a),w*.283,.029,w*.091,a+.477)
   }
   put(ring,ivory,u,top+.118,v,w*.941,1,w*.941)
   if(grille){
     for(let k=-4;k<=4;k++){
       const f=.103*k
       box('#939c9c',u,top+.115,v+w*f,w*Math.sqrt(.847-4*f*f),.021,.019)
     }
     box(stainless,u,top+.123,v,.032,.023,w*.906)
   }
 }
 function hatch(u,v,s=1){
   box(steel,u,.575,v,1.29,.205,1.476)
   box(rubber,u,.673,v,1.194,.088,1.366)
   box('#b7bcb8',u,.742,v,1.155,.089,1.323)
   for(let q of [-1,1]){
     box(slate,u+q*.355,.789,v-s*.61,.213,.081,.129)
     box(trim,u+q*.142,.84,v+s*.398,.038,.135,.045)
   }
   box(trim,u,.899,v+s*.398,.324,.037,.046)
 }
 const trim='#6c797e'
 function vent(u,v,y=1.47){
    post(trim,u,.543,v,.511,.122)
    post(stainless,u,(.57+y)*.5,v,.253,y-.57)
    post(slate,u,y-.128,v,.348,.184)
    post(ivory,u,y-.022,v,.482,.088)
 }
 function stairCore(s,dorm,factory){
   const face=3.515*s
   box(slate,-5.82,1.77,face,1.483,2.57,.097)
   box('#777f7f',-5.82,1.764,face+.071*s,1.267,2.392,.065)
   box('#595f60',-5.84,1.12,face+.115*s,.917,.551,.039)
   for(let i=0;i<5;i++)box(trim,-5.84,.939+.092*i,face+.143*s,.886,.035,.083)
   box(stainless,-5.41,1.762,face+.165*s,.221,.041,.123)
   box(steel,-5.86,3.084,face+.372*s,2.074,.092,.937)
   box(ivory,-5.75,2.866,face+.092*s,.367,.121,.132)
   box(dark,-1.891,2.028,face,2.68,1.194,.108)
   for(let j=0;j<9;j++)box('#a4aca9',-1.891,1.506+j*.126,face+.087*s,2.559,.067,.135)
   for(let j of [-1,1])rod(trim,[-7.84+j*.27,.532,face+.255*s],[-7.84+j*.27,3.898,face+.255*s],.046)
   for(let i=0;i<11;i++)box('#959e9e',-7.84,.831+i*.261,face+.276*s,.549,.043,.053)
   box('#979e9b',-4,3.575,0,9.976,.091,7.17)
   for(let t of [-1,1]){
     box('#a7a9a4',-4,3.684,t*3.461,10.06,.127,.126)
     box('#a7a9a4',-4+t*4.937,3.681,0,.126,.129,6.956)
   }
   // Roof hatch and the short cable route to the control cabinet.
   box(trim,-7.831,3.698,s*2.314,1.381,.141,1.52)
   box(rubber,-7.831,3.776,s*2.314,1.231,.063,1.401)
   box('#bec4bd',-7.831,3.843,s*2.314,1.166,.085,1.334)
   for(let t of [-1,1])box(trim,-7.831+t*.378,3.883,s*1.697,.214,.059,.107)
   box(stainless,-7.831,3.939,s*2.807,.342,.072,.063)
   box(steel,1.148,1.757,s*1.069,.302,1.253,.937)
   box('#c0c5c2',1.322,1.757,s*1.069,.081,1.184,.866)
   box('#cc992b',1.374,1.915,s*1.067,.031,.162,.452)
   box(dark,1.387,1.715,s*1.361,.066,.193,.042)
   for(let y of [1.387,1.511]){
     rod(slate,[1.347,y,.597*s],[1.347,y,-1.332*s],.046)
     rod(slate,[1.347,y,-1.332*s],[1.347,.601,-1.332*s],.046)
   }
   for(let k=0;k<3;k++)box(trim,1.345,1.45,s*(.456-.81*k),.097,.253,.058)
   if(factory){
     box(steel,-2.204,3.73,-.316,3.263,.221,1.492)
     for(let k=0;k<3;k++){
       post(trim,-3.265+1.07*k,3.898,-.316,.731,.221)
       post('#c4c8c4',-3.265+1.07*k,4.034,-.316,.793,.084)
     }
   }
   for(let j=0;j<3;j++){
     const u=4+j*3
     box('#8b9695',u,1.805,0,2.594,.121,3.524)
     impeller(u,-.215,1.864,.957)
     box('#4a5152',u,1.162,-s*1.76,2.115,.942,.102)
     for(let m=0;m<7;m++)box(stainless,u,.782+m*.121,-s*1.828,2.023,.065,.136)
     box('#42606a',u+.758,1.632,-s*1.886,.431,.132,.029)
     box(steel,u,1.056,s*1.754,2.484,.062,.08)
     for(let edge of [-1,1])box('#a5aaa6',u+edge*1.206,1.121,s*1.77,.057,1.248,.088)
     box('#afae9f',u-.627,1.533,s*1.758,.765,.29,.063)
     box(slate,u-.627,1.553,s*1.798,.624,.121,.025)
     if(!dorm)run([u,s*1.718],[u,s*2.739],.531)
   }
   if(!dorm)run([.96,s*2.74],[10.342,s*2.74],.643)
 }
 // Local long and short axes for service strips on narrow wings.
 function rail(u,v,w,d,longZ,c,y,b){
    box(c,longZ?v:u,y,longZ?u:v,longZ?d:w,b,longZ?w:d)
 }
 function track(a,b,cross,longZ,wide){
    const len=b-a,m=.5*(a+b)
    rail(m,cross,len,1.041,longZ,'#bebcaf',.517,.076)
    for(let s of [-1,1]){
       rail(m,cross+s*.477,len,.045,longZ,wide?'#ddae4f':'#ebebdf',.56,.012)
    }
    if(wide)for(let u=a+.64;u<b;u+=1.521)rail(u,cross,.017,.937,longZ,steel,.562,.012)
 }
 function servicePair(u,v,longZ,exhaust){
   const add=(col,a,y,b,w,h,d)=>rail(u+a,v+b,w,d,longZ,col,y,h)
   add(slate,0,.579,0,4.092,.177,2.063)
   add('#9ca9ae',0,.986,0,3.921,.739,1.854)
   for(let s of [-1,1]){
     const i=u+s*.985
     impeller(longZ?v:i,longZ?i:v,1.361,.764,true)
     add(stainless,s*1.83,1.029,0,.076,.758,1.947)
   }
   add(dark,0,.99,.943,3.452,.485,.055)
   for(let j=0;j<4;j++)add(steel,0,.816+j*.112,.98,3.386,.045,.081)
   if(exhaust){
      vent(longZ?v:u+2.771,longZ?u+2.771:v,2.023)
      vent(longZ?v:u+3.562,longZ?u+3.562:v,1.885)
   }
 }
 for(const i of indices){
   let data=blocks[i]
   if(!data||data.kind===4)continue
   // world.js shortens the high-rise returns to preserve the passage.
   if(i===168)data={...data,x:1000,w:74,f:5}
   if(i===170)data={...data,z:1708,d:196,f:5}
   const {w,d,kind,f,side}=data
   x=data.x;z=data.z;h=f*5.25
   seed=71333+i*31337
   const key=Math.floor(x/180)+':'+Math.floor(z/180)
   if(!tiles.has(key))tiles.set(key,{x:Math.floor(x/180)*180+90,y:26,z:Math.floor(z/180)*180+90,set:new Map(),radius:0})
   tile=tiles.get(key);tile.radius=Math.max(tile.radius,Math.hypot(x-tile.x,z-tile.z)+Math.hypot(w,d)*.5)
   const group=profile(i),style=group?.[5],factory=style==='factory',dorm=kind===1,core=w>35&&d>15
   const prebuilt=factory||style==='recess'||style==='frame'
   const axis=d>w,L=Math.max(w,d),D=Math.min(w,d)
   const sideSign=side===2||side===3?-1:1
   if(kind===3){
      // Retain the vaulted sports roof; match every standing seam to its slope.
      const span=d/17
      for(let j=-8;j<=8;j++){
         let t=j/8
         const angle=-Math.atan2(5.6*t,8*span)
         for(let u=-w/2+.74;u<w/2;u+=4.09){
           const q=new T.Quaternion().setFromAxisAngle(V(1,0,0),angle)
           put(cube,steel,u,2.8*(1-t*t)+.267,j*span,.064,.077,span+.17,q)
         }
      }
      continue
   }
   const wash=new T.Color(dorm?'#9b8f87':factory?'#a8acad':kind===2?'#adaeaa':'#9ea5a7').multiplyScalar(.929+.174*rnd())
   put(cube,wash,0,.48,0,w-.711,.03,d-.711,0,global)
   for(let j of [-1,1]){
     box('#d1d2cb',0,1.138,j*(d*.5-.164),w,.073,.341)
     box('#d1d2cb',j*(w*.5-.164),1.138,0,.341,.073,d-.522)
   }
   const reverse=dorm?-1:sideSign
   if(core)stairCore(reverse,dorm,factory)
   const strip=reverse*(D*.5-2.029),channel=-reverse*(D*.5-1.186)
   track(-L*.5+2.58,L*.5-2.58,strip,axis,L>51)
   // Raised cable tray and drainage/scupper outlets on the service side.
   rail(0,channel,L-3.143,.307,axis,steel,.651,.133)
   for(let s of [-1,1])rail(0,channel+s*.129,L-3.048,.047,axis,stainless,.751,.089)
   for(let u=-L*.5+2;u<L*.5-1.5;u+=4.401)rail(u,channel,.211,.488,axis,slate,.571,.156)
   for(let s of [-1,1]){
     const U=s*(L*.5-1.26),Vv=channel+reverse*1.165
     rail(U,Vv,.712,.531,axis,dark,.511,.028)
     for(let j=-2;j<=2;j++)rail(U+.132*j,Vv,.052,.528,axis,steel,.533,.037)
   }
   // Lightning conductor around the parapet, with occasional shorter air terminals.
   for(let s of [-1,1]){
     const edge=s*(D*.5-.147)
     rail(0,edge,L-.288,.041,axis,slate,1.359,.039)
     for(let u=-L*.5+.329;u<L*.5;u+=7.63)rail(u,edge,.041,.042,axis,trim,1.266,.216)
     const u=s*(L*.5-.28)
     rail(u,0,.041,D-.283,axis,slate,1.361,.039)
     if(!dorm||s>0){
       post(trim,axis?edge:u,1.451,axis?u:edge,.094,.688)
       post('#dadbd5',axis?edge:u,1.968,axis?u:edge,.033,.595)
     }
   }
   if(dorm){
     const slope=.39,q=new T.Quaternion().setFromAxisAngle(V(1,0,0),slope)
     for(let k=0;k<Math.floor(w/12);k++){
       const u=-w*.5+6+k*12
       if(core&&u>-11.8&&u<14)continue
       for(let j=-2;j<=2;j++)put(cube,stainless,u+1.244*j,1.406,2.487,.036,.022,2.541,q)
       for(let j of [-1,1]){
          rod(steel,[u+j*2.2,.511,1.33],[u+j*2.2,1.764,1.33],.069,cube)
          rod(steel,[u+j*2.2,.511,3.596],[u+j*2.2,.903,3.596],.061,cube)
       }
       if(Math.abs(u)>12||!core)vent(u+3.947,-1.228,1.383)
     }
   }
   if(prebuilt){
     for(let s of [-1,1])for(let j=0;j<Math.floor(w/22);j++){
        const u=-w*.5+10+22*j,v=s*d*.26
        for(let k of [-1,1])impeller(u+k*1.21,v,1.25,.863,false)
     }
   }
   const end=L*.5-(factory?5.887:4.668)
   for(let s of [-1,1]){
      const u=s*end,v=reverse*(D>32?D*.153:0)
      const X=axis?v:u,Z=axis?u:v
      if((!core||Math.abs(X)>13||Math.abs(Z)>6)&&!dorm){
        if(!prebuilt||factory&&D>20){
           servicePair(u,v,axis,factory)
           const a=channel+reverse*.134
           run([X,Z],axis?[a,Z]:[X,a],.494)
        }else vent(X,Z,1.86)
      }
   }
   if(!dorm){
      const u=-(L*.5-3.467),v=strip-reverse*1.586
      hatch(axis?v:u,axis?u:v,sideSign)
   }
 }
 function instances(geo,mat,list,parent,shadow){
    if(!list.length)return
    const m=new T.InstancedMesh(geo,mat,list.length)
    list.forEach(([transform,c],j)=>{m.setMatrixAt(j,transform);m.setColorAt(j,c)})
    m.receiveShadow=true;m.castShadow=shadow;m.computeBoundingSphere();parent.add(m)
 }
 instances(cube,sheet,skins,root,false)
 for(const region of tiles.values()){
    const lod=new T.LOD(),near=new T.Group()
    lod.position.set(region.x,region.y,region.z)
    for(let [geo,list]of region.set)instances(geo,tin,list,near,geo!==ring)
    lod.addLevel(near,0);lod.addLevel(new T.Group(),region.radius+141,.093)
    root.add(lod)
 }
}

