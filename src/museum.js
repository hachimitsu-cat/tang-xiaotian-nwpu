import {gallery} from './real-south-gallery.js'
import {galleryGround} from './airfield.js'
import {kunpeng} from './kunpeng.js'
// Open-air aviation gallery, looking south from the lake. Local aircraft axes:
// nose along +Z, top along +Y. The exhibits are static, with no flight systems.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const pi=Math.PI,tau=pi*2
const cream='#f3f2e9',steel='#b3c0c8',edge='#e8edf0',alum='#ccd5d9',dark='#344653',navy='#103d74',glass='#375d73',red='#cb442c',black='#253344',blue='#2879b5',ochre='#f8ba41'
import {venueFinish} from './stadium.js'
export function museum(scene,wall,trees=[]){
 let finish=3
 const root=new T.Group();root.name='航空博物馆 · 露天陈列区';scene.add(root)
 const panels=[],miniature=[],origin=new T.Object3D(),transform=new T.Object3D()
 const boxGeo=new T.BoxGeometry(),unitBall=new T.SphereGeometry(1,16,10),pipeGeo=new T.CylinderGeometry(1,1,1,14)
 function local(x=0,y=0,z=0,yaw=0,size=1){
   origin.position.set(x,y,z);origin.rotation.set(0,yaw,0);origin.scale.setScalar(size);origin.updateMatrix()
 }
 function add(geometry,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
   transform.position.set(x,y,z);transform.rotation.set(rx,ry,rz,'YXZ')
   transform.scale.set(w,h,d);transform.updateMatrix()
   const geo=geometry.index?geometry.toNonIndexed():geometry.clone()
   geo.applyMatrix4(transform.matrix.premultiply(origin.matrix))
   const attr=geo.getAttribute('position'),color=new T.Color(c),cs=new Float32Array(attr.count*3)
   for(let j=0;j<attr.count;j++)color.toArray(cs,j*3)
   geo.setAttribute('color',new T.BufferAttribute(cs,3))
   geo.setAttribute('finish',new T.BufferAttribute(new Float32Array(attr.count).fill(finish),1));geo.deleteAttribute('uv')
   if(origin.position.x!==0){
     geo.computeBoundingBox()
     const d=geo.boundingBox.getSize(new T.Vector3())
     if(Math.max(d.x,d.y,d.z)<2.1 || (d.x*d.y+d.y*d.z+d.x*d.z<1.82)){
       miniature.push(geo);return
     }
   }
   panels.push(geo)
 }
 const box=(c,...p)=>add(boxGeo,c,...p)
 const ball=(c,...p)=>add(unitBall,c,...p)
 const post=(c,x,y,z,r,h)=>add(pipeGeo,c,x,y,z,r,h,r)
 const barrel=(c,x,y,z,r,length)=>add(pipeGeo,c,x,y,z,r,length,r,pi/2)
 function slab(c,ps,y,depth){
   const shape=new T.Shape(ps.map(([x,z])=>new T.Vector2(x,-z)))
   const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
   geo.rotateX(-pi/2)
   add(geo,c,0,y,0)
 }
 function fin(c,ps,x,thick){
   const shape=new T.Shape(ps.map(([z,y])=>new T.Vector2(-z,y)))
   const geo=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false})
   geo.rotateY(pi/2);add(geo,c,x-thick*.5,0,0)
 }
 // Pack every exhibit marking, numbered fairing and doorway into a single
 // texture and draw. All the UVs have a two-pixel gutter to prevent bleed.
 const atlas=document.createElement('canvas'),letters=[],contacts=[]
 atlas.width=2048;atlas.height=1024
 const pen=atlas.getContext('2d')
 let row=3,col=3
 function label(t,x,y,z,w,h,yaw=pi,color='#f5f5e7',back='',raised=false,pitch=0){
   const W=Math.min(1536,Math.ceil(91*w/h)),H=92
   if(col+W>2044){row+=100;col=3}
   pen.save();pen.translate(col,row)
   if(back){pen.fillStyle=back;pen.fillRect(0,0,W,H)}
   pen.font='bold 71px "Microsoft YaHei", sans-serif';pen.textAlign='center';pen.textBaseline='middle'
   if(raised){
     const gold=pen.createLinearGradient(0,10,0,H)
     gold.addColorStop(0,'#fffdf2');gold.addColorStop(.54,'#ebe8d7');gold.addColorStop(.69,'#fdfaf1');gold.addColorStop(1,'#b6b8b6')
     pen.lineWidth=2.8;pen.strokeStyle='#4a5564';pen.strokeText(t,W/2,48,W*.97);pen.fillStyle=gold
   }else pen.fillStyle=color
   pen.fillText(t,W/2,48,W*.97);pen.restore()
   for(let k=0;k<=(raised?3:0);k++){
     const plane=new T.PlaneGeometry(w,h),uv=plane.getAttribute('uv'),cs=[]
     for(let j=0;j<4;j++){
       uv.setXY(j,(col+W*uv.getX(j))/atlas.width,1-(row+H*(1-uv.getY(j)))/atlas.height)
       cs.push(...(k?[.17,.195,.23]:[1,1,1]))
     }
     plane.setAttribute('color',new T.Float32BufferAttribute(cs,3))
     plane.rotateX(pitch);plane.rotateY(yaw);plane.translate(x-k*.076,y-k*.031,z+.018*k)
     plane.applyMatrix4(origin.matrix);letters.push(plane)
   }
   col+=W+8
 }
 // Soft contact shading stays under undercarriages even when the camera is
 // far outside the active shadow map. One transparent draw for the campus.
 function contact(x,z,w,d,strength=.45){
   const plane=new T.PlaneGeometry(w,d)
   plane.rotateX(-pi/2);plane.translate(x,.138/origin.scale.x,z)
   plane.applyMatrix4(origin.matrix)
   plane.setAttribute('strength',new T.Float32BufferAttribute(new Float32Array(4).fill(strength),1))
   contacts.push(plane)
 }
 function addDecals(){
   const map=new T.CanvasTexture(atlas)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=6
   const signs=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.39})
   root.add(new T.Mesh(mergeGeometries(letters),signs))
   const shade=new T.ShaderMaterial({
     transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-5,
     vertexShader:`attribute float strength;
     varying vec3 spot;
     void main(){
       spot=vec3(uv*2.-1.,strength);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
     fragmentShader:`varying vec3 spot;
     void main(){
        float falloff=max(0.,1.-dot(spot.xy,spot.xy));
        gl_FragColor=vec4(.022,.028,.03,spot.z*falloff*falloff);
     }`
   })
   root.add(new T.Mesh(mergeGeometries(contacts),shade))
 }
 function strip(c,x0,z0,x1,z1,w,h=.054){
   const L=Math.hypot(x1-x0,z1-z0)
   box(c,(x0+x1)*.5,h*.5,(z0+z1)*.5,w,h,L,0,Math.atan2(x1-x0,z1-z0))
 }
 // East-facing gallery and four exhibition islands. The north edge follows
 // the public lakeside path; the campus street continues under the foyer.
 local()
 const lawn='#729242',walk='#fcfaf1'
 // Keep each surface above the older, campus-wide terrain even at the
 // extreme depth precision of an aerial view. This leaves avatar height intact.
 function floorBatch(offset){
   const base=venueFinish(),mat=base.clone()
   mat.onBeforeCompile=base.onBeforeCompile;mat.customProgramCacheKey=base.customProgramCacheKey
   mat.polygonOffset=true;mat.polygonOffsetUnits=offset
   const layer=new T.Mesh(mergeGeometries(panels),mat)
   layer.receiveShadow=true;root.add(layer);panels.length=0
 }
 // Round the lawn corners around the junction, with small expansion joints
 // following the original main road below. Curbs stay flush for visitors.
 function lawnPatch(poly){
   let ps=[]
   for(let i=0;i<poly.length;i++){
     let [x,z,r]=poly[i], [a,b]=poly[(i+poly.length-1)%poly.length], [u,v]=poly[(i+1)%poly.length]
     let d1=Math.min(.48,r/Math.hypot(x-a,z-b)),d2=Math.min(.48,r/Math.hypot(x-u,z-v))
     for(let j=0;j<=7;j++){
       let p=(1-j/7)**2*d1,q=(j/7)**2*d2
       ps.push([x+p*(a-x)+q*(u-x),z+p*(b-z)+q*(v-z)])
     }
   }
   finish=3;slab(lawn,ps,.084,.033);finish=7
 }
 // EXHIBIT_SITE
 galleryGround({slab,box,post,tube,local,trees,wall,add,set(v){finish=v}})
 floorBatch(-4)
 gallery({root,local,box,post,slab,label,contact,wall,set(v){finish=v}})
 function panel(x,z,t){
   local()
   post(dark,x,1,z,.084,2);box(edge,x,1.87,z,3.15,1.15,.18)
   label(t,x,1.87,z-.099,3.08,.98,pi,'#fff','#3d6679')
   label(t,x,1.87,z+.099,3.08,.98,0,'#295467','#f8f5ea')
 }

 // The museum displays are exterior-only sculptures, based on the visible
 // silhouettes, markings and colours in the campus photographs.
 function tube(c,points,r=.06){
   add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),points.length*2,r,5),c,0,0,0)
 }
 function hull(c,y,sections){
   const geo=new T.LatheGeometry(sections.map(([z,r])=>new T.Vector2(r,z)),32)
   geo.rotateX(pi/2);add(geo,c,0,y,0)
 }
 const tyreShell=new T.LatheGeometry([[.54,-.29],[.83,-.29],[.948,-.235],[1,-.14],[1,.14],[.948,.235],[.83,.29],[.54,.29]].map(v=>new T.Vector2(...v)),19)
 const gearCylinder=new T.CylinderGeometry(1,1,1,10),rimCylinder=new T.CylinderGeometry(1,1,1,19)
 function tire(x,z,h,w){
   const r=w*.82,ground=.129/origin.scale.x,y=r+ground+.055
   const axle=(g,c,offset,radius,depth)=>add(g,c,x+offset,y,z,radius,depth,radius,0,0,pi/2)
   contact(x,z,w*5.7,w*4.3,.79)
   finish=7
   box('#988d7e',x,ground+.024,z,w*2.28,.078,w*2.74)
   for(const a of [-1,1])box('#ca8934',x,ground+.112,z+a*w*.557,w*1.51,.149,w*.19)
   finish=2
   const L=h-y
   post(steel,x,y+.5*L,z,.156,L)
   post('#8c9ca3',x,y+.68*L,z,.208,L*.64)
   post('#667886',x,y+.336*L,z,.24,.102)
   post('#54606a',x,y+.55*L,z,.23,.083)
   tube('#a5b0b2',[[x,y,z],[x,y+L*.4,z+.487],[x,h,z+.81]],.092)
   tube('#323d42',[[x+.1,y,z],[x+.273,y+.529*L,z-.27],[x+.161,h,z]],.04)
   axle(gearCylinder,dark,0,w*.128,w*1.42)
   for(const s of [-1,1]){
     finish=7
     axle(tyreShell,'#202932',s*w*.379,r,r)
     finish=2
     axle(rimCylinder,steel,s*w*.379,r*.579,w*.481)
     axle(gearCylinder,'#57656a',s*w*.62,r*.437,w*.041)
     axle(gearCylinder,'#b7b9ae',s*w*.643,r*.183,w*.071)
     if(w>.7)for(let i=0;i<7;i++){
       const a=i*tau/7
       box('#c7c9c9',x+s*w*.652,y+Math.cos(a)*r*.343,z+Math.sin(a)*r*.343,w*.046,w*.068,w*.068,a)
     }
   }
   finish=6
 }
 function nacelle(x,y,z,r,d,capped=false){
   const shell=new T.CylinderGeometry(1,1,1,32)
   add(shell,alum,x,y,z,r,d,r,pi/2)
   add(shell,edge,x,y,z+d*.489,r*1.032,.29,r*1.032,pi/2)
   for(let a of [-.36,-.33,-.12,.26,.41])add(shell,'#a6b4ba',x,y,z+d*a,r*1.008,.052,r*1.008,pi/2)
   for(let s of [-1,1])for(let a of [.23,.37]){
     box('#758792',x+s*r,y,z+d*a,.065,r*.281,r*.62)
     box('#abbac1',x+s*(r+.037),y,z+d*a,.024,r*.21,r*.547)
   }
   add(shell,capped?'#bf432a':'#192533',x,y,z+d*.49+.154,r*.85,.062,r*.85,pi/2)
   if(capped){
     add(shell,'#cf4f35',x,y,z+d*.49+.186,r*.727,.023,r*.727,pi/2)
     box('#8c553a',x,y,z+d*.49+.208,.41,.075,.08)
   }
   if(!capped){
     for(let i=0;i<8;i++)box('#566471',x,y,z+d*.49+.192,r*1.53,.078,.049,0,0,i*pi/8)
     ball(steel,x,y,z+d*.49+.196,r*.25,r*.25,.27)
   }
   barrel(dark,x,y,z-d*.534,r*.75,d*.17)
   barrel(capped?red:dark,x,y,z-d*.569,r*.71,.16)
 }
 function emblem(x,y,z,s,scale,rot=false){
   let ps=[]
   for(let i=0;i<10;i++){
     let a=i*pi/5,r=(i%2?.48:1)*scale
     ps.push([x+Math.sin(a)*r,y+Math.cos(a)*r])
   }
   const star=new T.ExtrudeGeometry(new T.Shape(ps.map(v=>new T.Vector2(...v))),{bevelEnabled:false,depth:.044})
   if(rot)star.rotateY(pi/2)
   else star.rotateX(-pi/2)
   const outline=star.clone().scale(1.137,1.137,1.137)
   if(rot){
     add(outline,'#eac26c',z,-.137*y,.137*x)
     add(star,'#cb4028',z+s*.037,0,0)
   }else{
     add(outline,'#ebc577',-.137*x,z,.137*y)
     add(star,'#cb4028',0,z+.042,0)
   }
 }
 function jet(x,z,yaw,passenger,size){
   local(x,0,z,yaw,size);finish=6
   const y=5.22,col=passenger?'#fffdf8':'#e2e6e6'
   hull(col,y,[[-29,0],[-28,.49],[-22,1.44],[-16,2.14],[-12,2.29],[18,2.29],[20,2.19],[21.5,2.06],[23,1.69],[24.3,1.11],[24.92,.36],[25,0]])
   contact(0,-1,18,64,.52);contact(0,-7,52,16,.31)
   const collar=new T.CylinderGeometry(1,1,1,48,1,true)
   for(let j=-6;j<9;j++)add(collar,'#96a4ae',0,y,j*2.01,2.301,.024,2.301,pi/2)
   for(let s of [-1,1]){
     for(let u of [-.86,.91])box('#9da7ac',s*Math.sqrt(2.29**2-u**2),y+u,2.77,.05,.037,29.35)
     for(let j=-5;j<9;j++){
       let a=j*2.01
       box('#87969c',s*2.296,y-.021,a+.149,.032,.249,.14)
       box(cream,s*2.307,y-.02,a+.149,.045,.174,.081)
     }
     for(let i=0;i<3;i++)box(dark,s*2.281,4.96,-9.97-i*.47,.062,.441,.097,-.15)
     if(!passenger){
       box('#90a1aa',s*2.287,5.3,8.83,.058,1.76,1.03)
       box('#d5dde0',s*2.317,5.29,8.83,.033,1.651,.938)
       box(dark,s*2.341,5.38,9.08,.043,.082,.211)
       ball('#203a47',s*2.366,5.86,8.85,.039,.157,.184)
       tube('#c8d1d5',[[s*.06,7.935,19.6],[s*.995,7.761,19.58],[s*1.572,7.183,19.56],[s*1.681,6.84,19.53]],.061)
       tube('#b6c5cc',[[s*.086,7.829,20.68],[s*.971,7.497,20.81],[s*1.369,7.068,20.97]],.077)
       tube('#758990',[[s*.074,7.55,18.04],[s*1.09,7.322,17.86],[s*1.35,7,17.71]],.069)
       tube(steel,[[s*.131,14.73,-24.82],[s*.31,10.23,-24.32],[s*.31,6.69,-23.7]],.052)
       for(let j=0;j<4;j++)box('#9ca7ad',s*.292,8.11+j*1.61,-24.41-j*.155,.047,.071,2.43)
     }
   }
   if(!passenger){
     finish=8
     ball('#5b6971',0,5.13,23,1.66,1.68,2.265)
     finish=6
     for(let j=0;j<8;j++){
       let a=j*tau/8,ps=[]
       for(let i=0;i<=6;i++){
         let u=i/6*pi*.5
         ps.push([1.721*Math.sin(a)*Math.cos(u),5.13+1.738*Math.cos(a)*Math.cos(u),23+2.354*Math.sin(u)])
       }
       tube(cream,ps,.069)
     }
     for(let j=0;j<4;j++)barrel(cream,0,5.13,23+j*.566,1.696*Math.sqrt(1-(j*.25)**2),.071)
     barrel(cream,0,5.13,25.26,.386,.163)
     ball('#8c9196',0,6.74,18.78,1.81,1.28,3.25)
     finish=8
     ball('#2e4752',0,6.85,19.42,1.72,1.08,2.88);finish=6
     tube(steel,[[0,7.32,22.08],[0,7.84,20.76],[0,7.967,19.49]],.066)
   }
   for(let s of [-1,1]){
     const wing=ps=>ps.map(([u,v])=>[s*u,v])
     let base=passenger?4.32:5.01,w=passenger?24:26
     slab('#a5b4bc',wing([[1,-6],[w,-15.32],[w,-11],[11,-1],[1,6]]),base,.34)
     slab(edge,wing([[1,-5.8],[w-.09,-15.14],[w-.1,-11.1],[10.77,-1.15],[1,5.94]]),base+.342,.18)
     slab(passenger?blue:'#a8b2b6',wing([[w-1,-14.81],[w,-15.23],[w,-11],[w-1,-10.2]]),base+.528,.055)
     const tailH=passenger?5.57:7.65
     slab(alum,wing([[.1,-22],[10,-26.89],[10,-25],[.1,-18.32]]),tailH,.34)
     tube('#a3afb4',[[s*5,base+.54,-6.04],[s*13,base+.54,-9.21],[s*(w-.8),base+.54,-14.3]],.04)
     for(let i=0;i<4;i++)box('#b6c2c7',s*(7+i*3.56),base+.04,-7.41-i*1.455,.35,.438,2.18)
     if(passenger){
       box('#8f9ba6',s*8.07,4.24,.028,.48,2.62,4.45)
       nacelle(s*8.07,2.98,1.58,1.69,5.61)
       for(let j=0;j<3;j++)box('#182f42',s*(.37+j*.605),6.24,23.56-j*.446,.72,.71,.32,-.31,s*(.24+j*.36))
       box(blue,s*2.271,5.07,2.2,.075,.7,31)
       box(navy,s*2.242,4.67,2.2,.048,.14,31)
       for(let i=0;i<24;i++)ball('#163651',s*2.24,5.77,-11.51+i*1.069,.091,.315,.218)
       for(let j of [-14,16.67]){
         box(steel,s*2.267,5.35,j,.057,2.13,1.49)
         box(cream,s*2.303,5.35,j,.033,2.02,1.37)
         ball(navy,s*2.335,5.84,j,.063,.273,.202)
       }
       label('N P U',s*2.312,5.91,11.07,5.72,1.55,s*pi/2,navy,cream)
       fin(blue,[[-14.06,7],[-24.1,15.45],[-27.42,15.45],[-26.21,6.17]],s*.12,.29)
       fin(ochre,[[-18.22,9.05],[-26.52,11.5],[-26.49,10.16]],s*.283,.08)
     }else{
       nacelle(s*3.43,5.37,1.16,1.51,11.54,true)
       ball(alum,s*7.41,4.9,-6.77,1.13,1.16,7.51)
       label('30313',s*2.325,5.35,13.68,7.17,2.166,s*pi/2,dark)
       box(red,s*2.313,5.31,-8,.081,.44,4.45)
       emblem(8,5.31,s*2.365,s,.907,true)
       box('#bd4922',s*17.62,base+.547,-8.42,5.3,.03,.71)
       emblem(s*17.62,8.42,base+.585,s,1.35)
       fin(alum,[[-15.7,7],[-22.74,14.66],[-27.8,14.77],[-25.98,5.7]],s*.13,.27)
       fin('#acb9bd',[[-24.47,7.13],[-26.11,14.39],[-27.43,14.44],[-25.65,6.4]],s*.28,.027)
       tube(alum,[[s*.12,14.784,-27.92],[s*.12,14.77,-24.22],[s*.12,14.705,-22.73]],.115)
     }
     tire(s*(passenger?3.8:7.35),-3.72,4.5,1.13)
   }
   tire(0,17.7,4.5,.983)
   if(!passenger)tube('#a2afb3',[[0,7.984,18.88],[0,7.965,19.56],[0,7.81,20.41]],.05)
   for(let i=-2;i<=2;i++){
      const dx=Math.sin(yaw),dz=Math.cos(yaw)
      wall(x+i*8*size*dx,z+i*8*size*dz,(3.3+6.8*Math.abs(dx))*size,(3.3+6.8*Math.abs(dz))*size,7.48*size)
   }
 }
 jet(1096,2578,-1.018,true,.673)
 jet(1105,2522,.498,false,.943)
 panel(1080,2561,'民航客机');panel(1112,2549,'大型展机')
 function trainer(x,z,yaw,s,c,nose,variant=0){
   local(x,0,z,yaw,s);finish=6
   hull(c,3.38,[[-12,0],[-11.8,.93],[-7,1.11],[1,1.39],[8,1.02],[10,.86],[12.6,.028]])
   finish=8
   contact(0,0,7.5,30,.52);contact(0,-2.8,21,8,.38)
   for(let [a,r] of [[-10.6,.995],[-7,1.122],[-3.8,1.235],[.2,1.381],[6,1.141],[8,1.031]])add(new T.CylinderGeometry(r,r,.033,32,1,true),'#8e9aa0',0,3.38,a,1,1,1,pi/2)
   for(const k of [-1,1]){
     fin('#93a1ab',[[-10.17,8.95],[-11.67,8.95],[-10.83,4.49],[-9.23,4.49]],k*.112,.029)
     box('#a9b3b8',k*.144,6.48,-10.49,.03,.057,1.36)
     box('#667784',k*1.37,3.66,1.113,.044,.128,.54)
     tube(steel,[[k*.6,4.57,1.5],[k*1.04,4.56,4.87],[k*.76,4.47,7.32]],.07)
     if(variant!==1){
       let u=variant===2?-7.13:-4.92
       box('#92a0a6',k*5.1,3.63,u,6.91,.059,.075,0,k*(variant===2?.036:.164))
     }
     box(dark,k*1.312,3.25,-2.29,.021,.387,.133)
     box('#98a7ae',k*1.35,3.36,1.479,.049,.157,.521)
     if(x===1048)label('116',k*1.149,3.55,6.474,1.92,.865,k*pi/2,'#973e2e')
   }
   ball('#263f4a',0,4.48,4.81,1.02,1.11,3.66);finish=6
   for(let t of [4,6.27]){
     let p=[]
     for(let j=0;j<8;j++)p.push([Math.cos(j*pi/7),4.46+Math.sin(j*pi/7)*1.115,t])
     tube(steel,p,.047)
   }
   if(variant===0){
     barrel(nose,0,3.38,10,.904,.58)
     barrel('#52626b',0,3.38,10.317,.801,.103)
   }
   else ball(nose,0,3.38,11.9,.45,.45,1.17)
   barrel(dark,0,3.38,-11.71,.949,.74)
   barrel(red,0,3.38,-12.11,.813,.066)
   fin(c,[[-4,4.11],[-10,9.31],[-12,9.31],[-10.9,4]],0,.22)
   for(const k of [-1,1]){
     if(variant===2)slab(c,[[0,6],[10*k,-6.53],[8.91*k,-8.14],[0,-8.21]],3.38,.24)
     else if(variant===1)slab(c,[[0,3],[12*k,1.4],[12*k,-1.96],[0,-2.3]],3.38,.24)
     else slab(c,[[0,5],[9*k,-4.5],[8.91*k,-6.14],[0,-5.21]],3.38,.24)
     slab(c,[[0,-7],[5*k,-11],[4.96*k,-12],[0,-10.22]],3.5,.21)
     let zMark=variant===1?0:-3.45
     box(red,k*6,3.648,zMark,2.41,.04,.37)
     emblem(k*6,-zMark,3.69,k,.65)
     box('#c25b3e',k*1.2,3.49,-5,.081,.348,3.07,0,k*.034)
     emblem(5,3.49,k*1.253,k,.535,true)
     tire(k*2,-3,3.44,.58)
   }
   tire(0,7.5,3.21,.49)
   wall(x,z,(2.1+13*Math.abs(Math.sin(yaw)))*s,(2.1+13*Math.abs(Math.cos(yaw)))*s,4.71*s)
 }
 // Between the two paths is a triangular patch with a diagonal row
 // of small exhibits and four north-facing silhouettes on the east side.
 trainer(1071,2525,.66,.862,'#9cabb4',dark,2)
 trainer(1081,2610,-.72,.494,steel,red,1)
 trainer(1116,2631,2.34,.693,steel,red,2)
 trainer(1126,2616,2.44,.714,'#b5c0c4',dark,2)
 trainer(1140,2602,2.04,.593,'#c2c6bd',red,1)
 trainer(1145,2581,-2.99,.747,edge,red,2)
 trainer(1158,2576,-3.084,.535,cream,red)
 trainer(1172,2581,-3.09,.868,edge,dark,2)
 trainer(1187,2582,-3.092,.841,cream,red,2)
 panel(1063,2548,'经典展机')
 // Static olive-green helicopter. Its fuselage and tail sit on the gallery
 // lawn, alongside the much larger silver exhibit.
 local(1138,0,2518,.47,.863)
 finish=6
 contact(0,.2,12,22,.64)
 contact(0,-8,4.1,18,.26)
 const green='#515c42',olive='#626a4a'
 ball(green,0,3.81,.64,3.34,2.81,6.66)
 ball(olive,0,5.66,.76,2.45,1.97,3.62)
 finish=8
 ball('#293e4b',0,5.29,3.47,2.75,2.14,3.53);finish=6
 ball(green,0,3.48,4.46,2.756,1.967,3.11)
 tube(olive,[[0,4.5,7.16],[0,6.3,6.6],[0,7.39,4.45],[0,7.59,2.6]],.126)
 add(new T.CylinderGeometry(1.54,.46,16,16),olive,0,4.24,-10,1,1,1,pi/2+.09)
 fin(olive,[[-16,4],[-19,8.8],[-20,8.9],[-18.2,3.1]],0,.41)
 post(dark,0,7.89,-.03,.321,2.6);post(steel,0,8.82,0,.785,.275)
 for(let s of [-1,1]){
   box('#91b9c6',0,9.01,0,.66,.138,31,0,s*pi/4)
   box('#8dc3df',.379,6.53,-18.41,.21,.31,5.21,s*pi/4)
   tube(olive,[[s*2.1,4.53,6.11],[s*1.75,6.4,5.76],[s*1.59,7.32,3.54]],.138)
   for(let j=0;j<3;j++)ball('#263636',s*3.113,4.77,1.67-j*1.59,.183,.565,.565)
   tube('#a8b3af',[[s*3.286,2.83,.11],[s*3.391,3.86,.112],[s*3.053,5.02,.13]],.036)
   box('#1c302a',s*3.255,4.49,1.303,.163,.14,.57)
   tube(olive,[[s*.21,6.86,5.61],[s*1.86,6.705,4.82],[s*2.65,5.918,3.44]],.093)
   for(let j=0;j<3;j++)box('#222f29',s*2.393,6.227,1.89-.31*j,.049,.476,.109,.247)
   box(red,s*3.27,3.7,.072,.13,.521,3.19)
   emblem(0,3.7,s*3.34,s,.86,true)
   label('4940',s*1.18,4.61,-8.72,3.91,.972,s*pi/2,'#fbcd79')
   tire(s*2.22,1.1,3.2,.63)
 }
 tire(0,-12,4.49,.54)
 wall(1138,2518,5.8,10.3,6.13)
 panel(1136.28,2535.06,'直升机')
 // The north-east plot now carries the Y-20 museum mock-up. The older
 // placeholder rocket and remote, detached lawn have no current reference.
 for(let i=0;i<19;i++){
   let x=831+i*15.31,z=2637+Math.sin(i*.88)*1.21+(x-825)*.056
   if(Math.abs(x-990)>15&&Math.abs(x-1077)>12)trees.push({x,z,h:8.13+2.6*Math.sin(i*1.6),style:i%3?0:3})
 }
 for(let i=0;i<15;i++){
   let x=841+i*12.2,z=2453+Math.max(0,x-880)*.154
   if(Math.abs(x-962)>18)trees.push({x,z,h:7+Math.sin(i*5)*1.35,style:0})
 }
 kunpeng({local,add,box,post,ball,barrel,slab,fin,tube,label,contact,tire,wall,set(v){finish=v},trees})
 addDecals()
 // The far representation reuses the main vertex buffers and drops only
 // close-up fittings. It needs no second GPU upload or extra draw call.
 const lod=new T.LOD(),near=mergeGeometries([...panels,...miniature]),far=new T.BufferGeometry()
 const count=panels.reduce((n,g)=>n+g.getAttribute('position').count,0)
 lod.position.set(1040,5,2554)
 near.translate(-1040,-5,-2554)
 for(const [name,attr] of Object.entries(near.attributes))far.setAttribute(name,attr)
 far.setDrawRange(0,count)
 for(const g of [near,far]){
   const mesh=new T.Mesh(g,venueFinish())
   mesh.castShadow=mesh.receiveShadow=true
   lod.addLevel(mesh,g===near?0:485,.08)
 }
 root.add(lod)
}
