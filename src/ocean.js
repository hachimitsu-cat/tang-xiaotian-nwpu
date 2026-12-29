import * as T from 'three'
import grassURL from '../assets/leafy_grass.jpg'
import rockURL from '../assets/concrete_wall_007.jpg'
import pavingURL from '../assets/grey_tiles.jpg'

// South-east corner of Haitianyuan, based on the school's photograph in
// qa/extra/ht.jpg. The entrance joins the two wings on a 45-degree splay.
const PI=Math.PI,front=PI/4,cs=Math.SQRT1_2
const origin=(u,v)=>[1136+cs*(u+v),1879+cs*(v-u)]
const loader=new T.TextureLoader()
function image(url,u=1,v=1){
 const t=loader.load(url);t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=4
 return t
}
function paint(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h
 fn(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 return t
}
let n=949
const ran=()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296
function cladding(pale){
 const t=paint(512,512,(a,w,h)=>{
   a.fillStyle=pale?'#ac9881':'#46454a';a.fillRect(0,0,w,h)
   const pitch=pale?128:16,b=pale?128:64
   for(let y=0;y<h;y+=pitch)for(let x=pale?0:-((y/pitch)%2)*32;x<w;x+=b){
     const i=Math.round((pale?210:104)+(ran()-.5)*(pale?9:18))
     a.fillStyle=pale?'rgb('+(i+17)+','+(i+3)+','+(i-19)+')':'rgb('+i+','+(i+6)+','+(i+17)+')'
     a.fillRect(x+.6,y+.6,b-1.15,pitch-1.15)
     a.fillStyle=pale?'#ffffeb69':'#cdc9bd35';a.fillRect(x+.6,y+.7,b-1.1,1.1)
   }
   const pixels=a.getImageData(0,0,w,h)
   for(let j=0;j<pixels.data.length;j+=4){
     let s=(ran()-.5)*(pale?12:26)
     for(let k=0;k<3;k++)pixels.data[k+j]+=s
   }
   a.putImageData(pixels,0,0)
 })
 const m=new T.MeshLambertMaterial({map:t})
 m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
     vec3 local=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec3 wp=(instanceMatrix*vec4(position,1.)).xyz;
     vec2 panel=abs(normal.y)>.8?local.xz:vec2(abs(normal.x)>.8?local.z:local.x,wp.y);
     vMapUv=panel/${pale?'3.94':'5.66'};
     #include <project_vertex>
   `)
 }
 m.customProgramCacheKey=()=>pale?'ocean limestone':'ocean gray brick'
 return m
}
function badge(a,w,h){
 const blue='#144d93'
 a.translate(w/2,h/2)
 a.beginPath();a.arc(0,0,249,0,PI*2);a.fillStyle='#f1f6f9';a.fill()
 a.strokeStyle=blue;a.lineWidth=5;a.stroke()
 a.beginPath();a.arc(0,0,183,0,PI*2);a.lineWidth=2;a.stroke()
 a.fillStyle=blue;a.textBaseline='middle';a.textAlign='center'
 const label='SCHOOL OF MARINE SCIENCE AND TECHNOLOGY'
 a.font='600 18px Georgia'
 for(let i=0;i<label.length;i++){
   a.save();a.rotate((i-(label.length-1)/2)*.075);a.fillText(label[i],0,-215);a.restore()
 }
 a.font='900 25px Microsoft YaHei'
 const chinese='西北工业大学'
 for(let i=0;i<chinese.length;i++){
   a.save();a.rotate((2.5-i)*.22);a.fillText(chinese[i],0,216);a.restore()
 }
 a.beginPath();a.arc(0,0,175,0,PI*2);a.clip()
 a.beginPath();a.moveTo(-180,33);a.bezierCurveTo(-84,29,-47,-53,28,-99)
 a.bezierCurveTo(111,-145,145,-46,72,-48);a.bezierCurveTo(45,-57,62,-81,31,-62)
 a.bezierCurveTo(-9,-28,101,11,181,-78);a.bezierCurveTo(141,81,-63,-8,-180,44);a.closePath();a.fill()
 for(let i=0;i<3;i++){
   a.beginPath();a.moveTo(-185,74+i*45);a.bezierCurveTo(-60,-5+i*42,84,116+i*39,184,-28+i*44)
   a.bezierCurveTo(93,146+i*39,-65,28+i*42,-185,105+i*45);a.fill()
 }
 a.fillStyle='white';a.font='700 19px Georgia';a.fillText('1938',0,147)
}
export function ocean(scene,wall,trees){
 const brick=cladding(false),stone=cladding(true),flat=new T.MeshLambertMaterial()
 const glass=new T.MeshPhongMaterial({color:'#d9efff',specular:'#5c8ace',shininess:46,emissive:'#042544'})
 const door=new T.MeshPhongMaterial({color:'#dceff7',specular:'#4b7eaf',shininess:48,emissive:'#012535'})
 glass.customProgramCacheKey=()=> 'ocean-glass'
 door.customProgramCacheKey=()=> 'ocean-door-glass'
 door.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 rel;\n'+s.vertexShader.replace('#include <project_vertex>',`
     vec3 h=(instanceMatrix*vec4(position,1.)).xyz;
     rel=vec3(dot(h.xz-vec2(1136.,1879.),vec2(.707,-.707)),h.y,position.x);
     #include <project_vertex>`)
   s.fragmentShader='varying vec3 rel;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     float canopy=.98*sin(rel.x*.45)+.46*sin(rel.x*1.3)+.34*sin(rel.x*8.)+.2*cos(rel.y*6.);
     float detail=fract(55.*fract(dot(floor(rel.xy*15.),vec2(.26,.51))));
     float tree=smoothstep(1.,3.,rel.y)*(1.-smoothstep(3.3,5.66,rel.y+canopy+detail));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.011,.076,.046)*(.6+detail),.76*tree);
     diffuseColor.rgb+=vec3(.01,.021,.026)*smoothstep(3.7,9.6,rel.y);`)
 }
 const group=new T.Group();group.name='海天苑大楼 · 航海学院 A 座';scene.add(group)
 const buckets=new Map(),dummy=new T.Object3D()
 function box(x,y,z,w,h,d,m,c='#ffffff',rot=0){
   let list=buckets.get(m)
   if(!list){list=[];buckets.set(m,list)}
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,rot,0);dummy.updateMatrix()
   list.push([dummy.matrix.clone(),new T.Color(c)])
 }
 function at(x,z,rot){
   return (u,y,v,w,h,d,m,c)=>box(x+u*Math.cos(rot)+v*Math.sin(rot),y,z-u*Math.sin(rot)+v*Math.cos(rot),w,h,d,m,c,rot)
 }
 function plate(t,x,y,z,w,h,q){
   const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:t,alphaTest:.3}))
   o.position.set(x,y,z);o.rotation.y=q;o.receiveShadow=true;o.castShadow=true;group.add(o)
 }
 function text(s,vert=false){
   return paint(vert?192:896,vert?896:192,(a,w,h)=>{
     const black='#172f4d'
     a.font='900 172px "Microsoft YaHei", sans-serif';a.textAlign='center';a.textBaseline='middle'
     for(let i=0;i<s.length;i++){
       const x=vert?96:(i+.5)*w/s.length,y=vert?(i+.5)*h/s.length:101
       a.fillStyle=black;a.fillText(s[i],x-4,y+8)
       a.fillStyle='#22579c';a.fillText(s[i],x,y)
     }
   })
 }
 const frame='#263747'
 // Build the brick skins around a continuous inset curtain wall to leave
 // actual shadowed reveals and projecting stone sills in every bay.
 function face(f,width,count,rows){
   const pitch=width/count,aperture=Math.min(1.13,pitch*.55)
   let base=0
   for(let j=0;j<5;j++){
     const y=3.16+j*5.23,h=3.23
     f(0,(base+y-h/2)/2,-.19,width,y-h/2-base,.38,brick)
     for(let k=0;k<count;k++){
       const x=-width/2+(k+.5)*pitch,side=pitch-aperture
       const missing=rows&&((k===1||k===count-2)||k===8&&j===2)
       if(missing){f(x,y,-.19,pitch,h,.38,brick);continue}
       f(x-pitch/2+side*.25,y,-.19,side*.5,h,.38,brick)
       f(x+pitch/2-side*.25,y,-.19,side*.5,h,.38,brick)
       f(x,y,-.105,aperture,h,.065,flat,frame)
       f(x,y,-.063,aperture-.121,h-.116,.022,glass,ran()<.17?'#355267':'#1c405f')
       f(x,y+.71,-.025,aperture,.078,.071,flat,frame)
       f(x,y-h/2,-.04,aperture+.04,.089,.25,flat,'#4a4d52')
     }
     base=y+h/2
   }
   f(0,(base+27.38)/2,-.19,width,27.38-base,.38,brick)
 }
 function wing(x,z,w,d,q){
   wall(x,z,w,d,27.54)
   box(x,13.58,z,w-.78,27.16,d-.78,brick)
   box(x,27.38,z,w+.23,.247,d+.23,flat,'#4d5153')
   box(x,27.52,z,w-1.16,.16,d-1.16,flat,'#8e9091')
   const long=q?d:w
   for(let side of [-1,1])face(at(x+(q?side*w/2:0),z+(q?0:side*d/2),q+(side<0?PI:0)),long,Math.round(long/2.1),true)
   for(let i=0;i<3;i++){
     let X=x+(q?0:i*9-9),Z=z+(q?i*9-9:0)
     box(X,28,Z,4.2,.86,4.6,flat,'#82858a')
     box(X,28.51,Z,4.29,.21,4.7,flat,'#b6b6b1')
   }
 }
 wing(1079.25,1883,84.5,23,0)
 wing(1140.5,1835,21,58,PI/2)
 box(1121.77,13.67,1883,1.36,27.34,23.12,brick)
 box(1140.5,13.67,1864.44,21,27.34,1.12,brick)
 box(1108.86,13.67,1894.58,11,21.82,1.75,glass,'#183851')
 for(let i=0;i<10;i++)box(1103.45+i*1.195,13.67,1895.55,.087,21.8,.16,flat,frame)
 for(let i=0;i<6;i++)box(1108.86,2.89+i*4.23,1895.52,10.96,.088,.12,flat,frame)
 box(1118.6,13.663,1894.697,5.63,27.194,.734,brick)
 plate(text('航海学院',true),1118.6,19.86,1895.087,2.53,12.33,0)
 plate(text('A'),1151.11,24.8,1861.93,2.6,2.9,PI/2)
 const inside=at(...origin(0,-20.204),front+PI)
 inside(0,13.665,.093,23.321,27.431,.477,brick)
 inside(0,14.694,.384,20.027,22.598,.458,glass,'#294d63')
 for(let k=-5;k<=5;k++)inside(k*1.983,14.69,.659,.124,22.663,.188,flat,frame)
 for(let k=0;k<10;k++)inside(0,3.69+k*2.444,.666,20.023,.109,.186,flat,'#536770')
 inside(0,4.369,1.721,12.264,.297,3.542,flat,'#424b50')
 for(let k=-2;k<=2;k++){
   inside(k*2.026,2.027,.638,1.883,3.953,.243,glass,'#274859')
   inside(k*2.026+.671,1.784,.863,.064,1.146,.108,flat,'#cdd4d3')
 }
 const f=at(1136,1879,front)
 f(0,13.76,-10.37,23.3,27.52,19.56,stone)
 for(let j=-11;j<12;j+=2){
   for(let k=-8;k<11;k+=2){
     const [u,v]=origin(j,k-10)
     wall(u,v,2.5,2.5,27.56)
   }
 }
 f(0,27.6,-10,23.35,.183,20,flat,'#dbcfb6')
 f(0,27.73,-10,21.82,.114,18.64,flat,'#93918c')
 for(const s of [-1,1]){
   f(10.02*s,4.88,-.27,3.26,9.76,.83,stone)
   f(12.79*s,13.75,-3.26,2.35,27.5,6.64,stone,'#d4c9b6')
 }
 f(0,10.88,-.33,23.3,2.25,.716,stone)
 f(0,15.45,-.33,23.3,2.71,.716,stone)
 f(0,25.871,-.33,23.3,3.27,.716,stone)
 f(0,20.51,-.48,10.4,7.49,.35,stone,'#f6f2ed')
 for(const s of [-1,1])f(s*8.42,20.57,-.268,6.45,7.56,.768,stone)
 function slit(x,y,h,v){
   f(x,y,v,.918,h,.038,flat,'#1e2630')
   f(x,y,v+.034,.728,h-.152,.028,glass,'#2b5075')
   f(x,y+h*.26,v+.076,.81,.084,.112,flat,frame)
   f(x,y-h*.5,v+.067,.973,.087,.23,flat,'#b4ad9c')
   f(x-.457,y,v+.076,.069,h,.189,flat,'#b2a58d')
 }
 f(0,13.057,-.327,23.3,2.1,.725,stone)
 for(let i=-6;i<=6;i++)slit(i*1.557,13.03,2.16,.057)
 for(const s of [-1,1])for(let i=0;i<3;i++)for(const y of [18.68,23.37])slit((6.19+i*1.572)*s,y,2.96,.148)
 for(let j=0;j<8;j++)for(let i=0;i<10;i++){
   const tint=j>4?'#234a69':j>2?'#1c4055':'#163449'
   f((i-4.5)*1.68,.622+j*1.212,-.31,1.66,1.193,.19,door,tint)
 }
 for(let i=-5;i<=5;i++)f(i*1.68,4.88,-.151,.077,9.75,.089,flat,frame)
 for(let j=0;j<=8;j++)f(0,j*1.212,-.147,16.83,.083,.084,flat,frame)
 f(0,5.65,1.76,11.64,.318,4.22,glass,'#38617a')
 f(0,5.47,3.88,11.68,.214,.246,flat,'#444951')
 for(const s of [-1,1]){
   f(4.86*s,2.77,3.53,.144,5.44,.144,flat,'#848d92')
   f(.981*s,1.94,.104,1.948,3.78,.287,flat,'#0f2431')
   f(1.936*s,1.98,.28,.082,3.91,.113,flat,'#84939a')
   f(2.227*s,2.21,.224,.043,1.227,.061,flat,'#cad5d3')
 }
 for(let i=0;i<3;i++)f(0,.113+i*.113,3.02-i*.46,17.52,.112,6.12-i*.97,flat,'#ded8cc')
 const [logoX,logoZ]=origin(0,-.229),[titleX,titleZ]=origin(0,.273)
 plate(paint(512,512,badge),logoX,20.754,logoZ,5.96,5.96,front)
 plate(text('航海学院'),titleX,15.369,titleZ,13.5,2.642,front)
 // The court returns have a recessed steel stair bay at each change in
 // direction. A separate reveal sits behind every glazed return and the
 // roof seams run continuously between the parapets.
 for(const [x,z,w,d,q]of [[1079.25,1883,84.5,23,0],[1140.5,1835,21,58,PI/2]]){
   const p=at(x,z,q),L=q?d:w,D=q?w:d
   for(let s of [-1,1]){
     p(0,27.966,s*(D*.5-.369),L,.727,.599,flat,'#606973')
     p(0,28.366,s*(D*.5-.369),L+.096,.091,.687,flat,'#a8b0b0')
     p(0,27.684,s*D*.316,L-2,.102,.184,flat,'#b6b9b7')
     p(s*(L*.5-.373),27.928,0,.633,.652,D,flat,'#697279')
   }
   const n=Math.ceil(L/9.834)
   for(let k=0;k<n;k++)p(((k+.5)/n-.5)*L,27.701,0,.174,.143,D-.91,flat,'#bbbebd')
   const back=at(x-(q?w/2:0),z-(q?0:d/2),q+PI)
   const u=q?12.59:18.627
   back(u,13.433,.211,9.467,26.821,.924,brick)
   back(u,14.483,.712,6.96,23.352,.118,glass,'#294a5d')
   for(let k=-2;k<=2;k++)back(u+1.638*k,14.538,.823,.088,23.425,.156,flat,frame)
   for(let k=0;k<10;k++)back(u,3.152+2.565*k,.831,6.783,.104,.147,flat,frame)
   back(u,3.012,1.384,7.361,.315,2.527,flat,'#525f65')
   for(let s of [-1,1]){
     back(u+3.684*s,14.349,.824,.311,23.467,.348,flat,'#434952')
     back(u+3.014*s,1.427,2.411,.163,2.867,.177,flat,'#5e676d')
     for(let j=0;j<5;j++){
       const a=s*(L*.5-4.836),y=2.82+j*5.249
       back(a,y,.069,3.874,2.263,.192,flat,'#263941')
       for(let i=-3;i<=3;i++)back(a,y+i*.29,.217,3.716,.104,.247,flat,'#66747a')
     }
   }
 }
 for(const s of [-1,1]){
   // The inner handles used to be on the stone reveals. Set them on the
   // meeting stiles and include the metal kick rail and canopy stays.
   f(.943*s,2.036,.299,1.705,3.464,.053,door,'#234154')
   f(.158*s,1.943,.361,.054,1.248,.099,flat,'#d5dcda')
   f(.979*s,.489,.33,1.842,.207,.104,flat,'#677579')
   f(8.498*s,4.946,-.011,.186,9.784,.325,flat,'#aa9982')
   for(let j=0;j<11;j++)f(12.808*s,1.2+2.343*j,.083,2.319,.039,.095,flat,'#a29584')
   for(let i=0;i<3;i++)f(s*(2.007+1.54*i),5.868,1.773,.11,.126,4.081,flat,'#717f87')
 }
 for(let i=0;i<6;i++)f(0,5.871,.16+i*.671,11.511,.094,.104,flat,'#63727a')
 // Match the skinny vertical slots in the corner block to the two
 // independent brick wings. The stone edge is returned at the splay.
 for(let j=0;j<5;j++){
   const y=3.147+5.249*j
   for(let s of [-1,1]){
     f(s*13.749,y,.127,.608,2.824,.081,glass,'#355779')
     f(s*13.749,y+.499,.196,.632,.07,.146,flat,frame)
   }
 }
 const unit=new T.BoxGeometry()
 for(const [m,list] of buckets){
   const mesh=new T.InstancedMesh(unit,m,list.length)
   list.forEach(([mt,c],i)=>{mesh.setMatrixAt(i,mt);mesh.setColorAt(i,c)})
   mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 landscape(group,wall,trees)
}
function landscape(scene,wall,trees){
 const g=new T.Group();g.position.set(1136,0,1879);g.rotation.y=front;scene.add(g)
 // Keep the planted entrance approach open to the street.
 for(let i=trees.length-1;i>=0;i--){
   const t=trees[i],x=t.x-1136,z=t.z-1879,u=cs*(x-z),v=cs*(x+z)
   if(Math.abs(u)<22&&v>-16&&v<49)trees.splice(i,1)
 }
 const paving=image(pavingURL,3,3),grass=image(grassURL,4,2)
 const ground=(x,z,w,d,h,map,color)=>{
   const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({color,map}))
   o.rotation.x=-Math.PI/2;o.position.set(x,h,z);o.receiveShadow=true;g.add(o)
 }
 ground(0,9.5,24,19,.043,paving,'#fff9ed')
 ground(-16.5,27,10,18,.053,paving,'#fff9ed')
 ground(3.38,27,29.92,16,.046,grass,'#a2e874')
 ground(0,37.5,42,5,.041,paving,'#fff9ed')
 const grass2=image(grassURL,2,3)
 for(const s of [-1,1])ground(s*17,9.4,10,19,.044,grass2,'#c2c380')
 const water=paint(512,256,(a,w,h)=>{
   const grad=a.createLinearGradient(0,0,0,h)
   grad.addColorStop(0,'#486357');grad.addColorStop(.52,'#2e403c');grad.addColorStop(1,'#7796a4')
   a.fillStyle=grad;a.fillRect(0,0,w,h)
   for(let i=0;i<2700;i++){
     a.fillStyle=ran()>.5?'#ffffff14':'#24201b1b'
     a.fillRect(ran()*w,ran()*h,ran()*17+.1,ran()*2+.1)
   }
 })
 function disk(x,z,y,w,d,material){
   const o=new T.Mesh(new T.CircleGeometry(1,64),material);o.position.set(x,y,z)
   o.rotation.x=-PI/2;o.scale.set(w,d,1);o.receiveShadow=true;g.add(o)
 }
 disk(3.7,27,.093,12.26,5.1,new T.MeshLambertMaterial({color:'#53575a'}))
 disk(3.7,27,.133,11.7,4.59,new T.MeshPhongMaterial({map:water,specular:'#c6d1d2',shininess:74}))
 const ring=new T.Mesh(new T.RingGeometry(.958,1,64),new T.MeshLambertMaterial({color:'#a69e8b'}))
 ring.rotation.x=-PI/2;ring.position.set(3.7,.157,27);ring.scale.set(12.28,5.099,1);ring.receiveShadow=true;g.add(ring)
 const geo=new T.IcosahedronGeometry(1,13),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const angle=1+.042*Math.cos(13*x+6*z)+.067*Math.cos(12*z-2*x+y)+.02*Math.cos(24*x-15*y)
   const height=1.64+1.19*Math.exp(-((x+.235)**2)*14)-.24*x
   p.setXYZ(i,5.74*x*angle,height*y*angle+.167,2.673*z*angle)
 }
 geo.computeVertexNormals()
 const texture=image(rockURL,3,2),m=new T.MeshStandardMaterial({map:texture,roughness:.84,bumpMap:texture,bumpScale:1.1,color:'#c9ddff'})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  diffuseColor.rgb*=1.05+1.25*texture2D(map,vMapUv*vec2(1.,4.)).g;`)}
 const rock=new T.Mesh(geo,m);rock.position.set(4.92,0,26.64);rock.castShadow=rock.receiveShadow=true;g.add(rock)
 for(let j=-1;j<=1;j++){
   const [x,z]=origin(4.92+j*2.84,26.64);wall(x,z,4,4,2.62)
 }
 const stakes=new T.InstancedMesh(new T.CylinderGeometry(.034,.046,1,6),new T.MeshLambertMaterial({color:'#725b46'}),18)
 const dummy=new T.Object3D()
 let i=0
 for(const side of [-1,1])for(let j=0;j<3;j++){
   const u=side*(14+ran()*5),v=4+j*6,[x,z]=origin(u,v)
   trees.push({x,z,h:5.9+ran()*3.44,style:0})
   for(let k=0;k<3;k++){
     const theta=2*PI*k/3
     dummy.position.set(u+.539*Math.cos(theta),1.57,v+.539*Math.sin(theta))
     dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-1.12*Math.cos(theta),3.16,-1.12*Math.sin(theta)).normalize())
     dummy.scale.set(1,3.36,1);dummy.updateMatrix();stakes.setMatrixAt(i++,dummy.matrix)
   }
 }
 stakes.castShadow=true;g.add(stakes)
}
