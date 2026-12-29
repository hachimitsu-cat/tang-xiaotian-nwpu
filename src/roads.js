import {eastElevation,eastWear,eastRoad} from './east-road.js'
import {hardware,tactile,curbScatter,makeHardware} from './road-castings.js'
import {streetRelief} from './pavement.js'
import {roadsides} from './borders.js'
// Rebuilt campus street sections. Coordinates are in plan units (0.68 m per unit).
import * as T from 'three'
import {roads,blocks,water} from './plan.js'
import {textures} from './surfaces.js'
import {divided as inMedian} from './circulation.js'
import polygons from './streets.json'
const A=.034,H=.184,scale=2,W=1536*scale,D=3072*scale
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),len=Math.hypot
let heightField,seed=72083
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
export function streetHeight(x,z){
 if(!heightField||x<240||x>=1776||z<0||z>=3072)return 0
 return heightField[~~((x-240)*scale)+~~(z*scale)*W]*.001
}
const paths=[]
for(const [id,line]of roads.entries()){
 const {ps,w}=line
 if(w<9||line.custom)continue
 for(let i=2;i<ps.length;i+=2){
  let x=ps[i-2],z=ps[i-1],l=len(ps[i]-x,ps[i+1]-z)
  const dx=(ps[i]-x)/l,dz=(ps[i+1]-z)/l
  paths.push({x,z,l,w,dx,dz,id,first:i===2,last:i===ps.length-2,junctions:[],
    at:(s,q=0)=>[x+dx*s+dz*q,z+dz*s-dx*q]})
 }
}
function excluded(x,z){
 return x>=1298&&x<=1614&&z>=1160&&z<=1281||x>820&&x<1034&&z>2497&&z<2615||x>1030&&x<1244&&z>2475&&z<2656&&x<1222-(z-2557)*.555-4
}

const ramps=[],crossings=[]
function intersections(){
 for(const e of paths){
  const raw=[]
  for(const b of paths){
   if(b.id===e.id)continue
   let sin=e.dx*b.dz-e.dz*b.dx,cos=e.dx*b.dx+e.dz*b.dz
   if(Math.abs(sin)<.33)continue
   const x=b.x-e.x,z=b.z-e.z
   const s=(x*b.dz-z*b.dx)/sin,t=(x*e.dz-z*e.dx)/sin
   if(s< -b.w*.55-2||s>e.l+b.w*.55+2||t< -e.w*.55-2||t>b.l+e.w*.55+2)continue
   const r=(b.w*.5+Math.abs(cos)*e.w*.5)/Math.abs(sin)+2.92
   raw.push([s-r,s+r,(b.w>=20||e.w>=20||b.w>=12&&e.w>=12)&&Math.abs(sin)>.73])
  }
  for(let [a,b,paint]of raw.sort((a,b)=>a[0]-b[0])){
   const p=e.junctions.at(-1)
   if(p&&a<=p[1]+7){p[1]=Math.max(b,p[1]);p[2]||=paint}
   else e.junctions.push([a,b,paint])
  }
  for(const [i,[a,b,paint]]of e.junctions.entries()){
   if(!paint)continue
   for(let dir of [-1,1]){
    const s=(dir<0?a:b)+dir*3.22
    if(s<5||s>e.l-5||dir<0&&i>0&&s-e.junctions[i-1][1]<17||dir>0&&e.junctions[i+1]&&e.junctions[i+1][0]-s<17)continue
    if(excluded(...e.at(s)))continue
    crossings.push({e,s,dir})
    for(let k of [-1,1])ramps.push(e.at(s,k*(e.w*.5+.07)))
   }
  }
 }
}
function roadCanvas(w,h,n){
 const c=document.createElement('canvas');c.width=w;c.height=h
 let a=c.getContext('2d',{willReadFrequently:true});a.scale(n,n);a.translate(-240,0)
 a.lineJoin='round';a.lineCap='round'
 return a
}
function contour(a,ps){
 a.moveTo(ps[0],ps[1])
 for(let k=2;k<ps.length;k+=2)a.lineTo(ps[k],ps[k+1])
 a.closePath()
}
function stroke(a,ps,width,color){
 a.beginPath();a.strokeStyle=color;a.lineWidth=width;a.moveTo(ps[0],ps[1])
 for(let i=2;i<ps.length;i+=2)a.lineTo(ps[i],ps[i+1]);a.stroke()
}
function raster(){
 const a=roadCanvas(W,D,scale)
 // Collision elevations and the paved edge are built from exactly the same contours.
 a.beginPath();for(const p of polygons.outer)contour(a,p)
 a.fillStyle='rgb(184,0,0)';a.fill('evenodd')
 a.beginPath();for(const g of polygons.drive)for(const p of g)contour(a,p)
 a.fillStyle='rgb(34,0,0)';a.fill('evenodd')
 for(let [x,z]of ramps){a.fillStyle='rgb(55,0,0)';a.beginPath();a.arc(x,z,2.76,0,Math.PI*2);a.fill()}
 for(const e of paths.filter(inMedian)){
  for(const [s,t]of islands(e))stroke(a,[...e.at(s),...e.at(t)],8.1,'rgb(184,0,0)')
 }
 a.fillStyle='rgb(184,0,0)';a.beginPath();a.arc(1015.45,670,6.25,0,Math.PI*2);a.fill()
 // Small plazas and the sloping orientation of the dormitory parking bay.
 a.save()
 a.translate(980.1,599);a.rotate(-Math.atan2(70,506))
 a.fillStyle='rgb(109,0,0)';a.fillRect(-5.31,-41.89,10.62,83.78)
 a.fillStyle='rgb(139,0,0)';a.fillRect(1.36,-40.4,3.65,76.8)
 a.fillStyle='rgb(186,0,0)';a.fillRect(-5.3,2.78,10.6,6.44)
 a.restore()
 a.fillStyle='rgb(81,0,0)'
 for(const [x,z,w,d] of [[1416.24,733.5,24.4,49],[1400.62,764,64,12.04],[1452.99,793,5.83,37.61],[1453.8,816.83,8.58,15.87],[1519.7,786.15,128.07,18.8]])a.fillRect(x-w/2,z-d/2,w,d)
 eastElevation(a,stroke)
 const im=a.getImageData(0,0,W,D).data
 heightField=new Uint8Array(W*D)
 for(let i=0,j=0;i<im.length;i+=4)heightField[j++]=im[i]
 a.canvas.width=1;a.canvas.height=1
 // Red selects concrete rather than asphalt. Green carries paired wheel tracks.
 // Blue is edge grime, derived after the complete road intersection union.
 const b=roadCanvas(1536,3072,1)
 b.fillStyle='black';b.fillRect(240,0,1536,3072)
 b.globalCompositeOperation='lighter'
 for(const e of paths){
  const light=e.id===32||e.w<=11||e.id===1||e.id===15||e.id===5
  if(light)stroke(b,[...e.at(0),...e.at(e.l)],e.w+.7,'#fa0000')
  for(let k of [-1,1])for(let d of [-1.23,1.23]){
    const off=k*(inMedian(e)?e.w*.3:e.w>=20?4.95:e.w*.24)+d
    for(let [w,c]of [[2.21,'#002900'],[1.12,'#005400'],[.62,'#003b00']])stroke(b,[...e.at(0,off),...e.at(e.l,off)],w,c)
  }
 }
 for(let [w,c]of [[3.83,'#00002d'],[1.75,'#00007b'],[.87,'#000054']]){
  b.beginPath();for(const g of polygons.drive)for(const p of g)contour(b,p)
  b.lineWidth=w;b.strokeStyle=c;b.stroke()
 }
 eastWear(b,stroke)
 let data=new T.CanvasTexture(b.canvas);data.flipY=false;data.anisotropy=4
 return data
}
function islands(e){
 const ranges=[]
 let s=e.first?15:12
 for(const [a,b]of e.junctions){
  if(a-s>46)ranges.push([s,a-14])
  s=b+14
 }
 if(e.l-s>43)ranges.push([s,e.l-15])
 return ranges
}
// Jointed pavement, weathered paint, textured asphalt and ironwork share one
// material. The geometry carries a finish index and two local coordinates.
function streetMaterial(field){
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.84})
 m.customProgramCacheKey=()=> 'street-finish-v8'
 m.onBeforeCompile=s=>{
   for(let [name,t] of Object.entries({fieldTex:field,roadTex:textures.asphalt,crackTex:textures.cracks,stoneTex:textures.masonry,paverTex:textures.pavement,leafTex:textures.grass}))s.uniforms[name]={value:t}
   s.vertexShader='attribute float finishId; varying vec3 roadPoint; varying vec3 streetUv;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   roadPoint=position;streetUv=vec3(uv,finishId);`)
   s.fragmentShader=`varying vec3 roadPoint,streetUv;
   uniform sampler2D fieldTex,roadTex,crackTex,stoneTex,paverTex,leafTex;
   float rHash(vec2 a){return fract(52.982*fract(dot(a,vec2(.06711056,.00583715))));}
   float edgeLine(float x,float w){
     float a=max(.0004,fwidth(x)*.56);
     return 1.-smoothstep(w-a,w+a,abs(fract(x+.5)-.5));
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 P=roadPoint.xz,L=streetUv.xy;
   float id=streetUv.z;
   vec3 field=texture2D(fieldTex,(P-vec2(240.,0.))/vec2(1536.,3072.)).rgb;
   float closeup=1.-smoothstep(28.,110.,distance(cameraPosition,roadPoint));
   float wear=texture2D(crackTex,mat2(.8,-.6,.6,.8)*P/26.3).r;
   float macro=texture2D(stoneTex,P/32.).r;
   float grit=texture2D(roadTex,P/6.4).r;
   float dirt=texture2D(roadTex,P.yx/1.87).g;
   float sand=texture2D(stoneTex,P/2.85).r;
   float weathering=clamp((.6+1.28*wear)*(.5+1.12*macro)*(.8+.99*grit),.42,1.68);
   if(id<.5){
      float tar=clamp(.24+2.96*grit,.45,1.8);
      float patchTone=texture2D(crackTex,P.yx/45.71).r;
      vec3 baseAsphalt=vec3(.136,.144,.15)*tar*tar*weathering*(.51+1.72*patchTone)*(.66+dirt*1.33);
      vec2 unit=P/6.75;
      float seams=max(edgeLine(unit.x,.0027),edgeLine(unit.y,.0027));
      vec3 cement=vec3(.394,.394,.373)*(.37+sand*.71+grit*.76)*weathering*(.91+.15*rHash(floor(unit))-.58*seams*closeup);
      // Exposed aggregate, wheel-polish and sparse, repaired asphalt cuts.
      vec2 P2=mat2(.887,-.462,.462,.887)*P;
      float annual=texture2D(roadTex,P2/15.8).g;
      float pebbles=texture2D(roadTex,P2/2.66).b;
      float relief=clamp(3.15*(grit-texture2D(roadTex,(P+vec2(.016,.021))/6.4).r),-.26,.26);
      float nearAsphalt=1.-smoothstep(6.,34.,distance(cameraPosition,roadPoint));
      vec2 section=P2/vec2(9.8,19.4);
      vec2 sub=fract(section)-.5;
      float rep=rHash(floor(section));
      float saw=max(abs(sub.x)-.17,abs(sub.y)-.166)+.032*(wear-.44)+.028*(grit-.23);
      float fresh=step(.876,rep)*(1.-smoothstep(-.007,.004,saw));
      float bitumen=(1.-smoothstep(.001,.006,abs(saw)))*step(.876,rep);
      float crackOffset=P.x*.152+.104*P.y+.345*(macro-.33)+.073*(wear-.42)+.012*grit;
      float seam=edgeLine(crackOffset,.0036)*smoothstep(.445,.58,macro+.29*wear);
      baseAsphalt*=.935+annual*.36-.221*fresh-.32*bitumen*closeup-.394*seam*closeup;
      baseAsphalt*=1.+nearAsphalt*(relief+(pebbles-.22)*.51);
      float sunEdge=pow(1.-abs(normalize(cameraPosition-roadPoint).y),7.);
      baseAsphalt+=vec3(.013,.018,.025)*sunEdge*(.77+field.g*.74);
      vec3 aggregate=mix(baseAsphalt,cement,field.r)*(.992-.172*field.g-.42*field.b);
      diffuseColor.rgb=mix(aggregate,aggregate*vec3(1.11,.917,.71),.44*field.b*(.25+macro));

   }else if(id<1.5){
      vec2 t=vec2(P.x/1.15,P.y/.574);
      if(mod(floor(t.y),2.)>.5)t.x+=.5;
      float joint=max(edgeLine(t.x,.008),edgeLine(t.y,.015));
      float chip=max(edgeLine(t.x+.011,.005),edgeLine(t.y+.025,.007));
      float pav=texture2D(paverTex,P/9.2).r;
      diffuseColor.rgb=vec3(.342,.347,.362)*(.78+rHash(floor(t))*.28)*(.53+.94*pav+.23*sand)*(.77+.49*macro)*(1.-closeup*joint*.51+chip*.16*closeup);
   }else if(id<2.5){
      float joint=edgeLine(L.x/1.28,.009);
      float yellow=step(1534.,P.y)*step(P.y,1918.)*step(abs(P.x-680.),51.);
      vec3 block=mix(vec3(.44,.435,.426),mix(vec3(.065,.074,.079),vec3(.88,.55,.04),step(1.,mod(L.x/1.28,2.))),yellow);
      diffuseColor.rgb=block*(.89+.18*rHash(vec2(1.,floor(L.x/1.28))))*(.6+.86*sand)*(1.-.69*joint*closeup)*(.49+.51*smoothstep(.012,.176,roadPoint.y));
   }else if(id<3.5){
      vec2 cell=P/.463;
      float seam=max(edgeLine(cell.x,.018),edgeLine(cell.y,.018));
      float stripe=edgeLine((L.y>.5?P.y:P.x)*7.,.135);
      vec2 n=fract(P*8.)-.5;
      float bump=1.-smoothstep(.21,.303,length(n));
      if(L.y>.02&&L.y<.98)stripe=bump*(1.-n.x);
      diffuseColor.rgb=vec3(.51,.332,.094)*(.8+.41*sand)*(.83+.27*stripe-.54*seam)*(.936+grit*.35);
   }else if(id<4.5){
      float damage=clamp((dirt-.081)*3.86+.28+wear*.38,.14,1.);
      float salt=rHash(floor(P*72.));
      float mask=1.-.56*closeup*smoothstep(.702,.903,.272*salt+.385*macro+.665*wear+.48*grit);
      float flake=smoothstep(.82,.98,salt+.737*grit-.16);
      float border=1.-smoothstep(.004,.066,min(L.y,1.-L.y));
      mask*=1.-closeup*(.16*flake+border*(.19+.33*salt));
      if(mask<.487)discard;
      diffuseColor.rgb*=mix(.833,damage,closeup)*(.812+grit)*mask;
   }else if(id<5.5){
      vec2 b=abs(L-.5);
      float frame=step(.439,b.x)+step(.381,b.y);
      float bolts=step(length((b-vec2(.444,.394))*vec2(1.91,1.)),.031);
      float bar=fract(L.x*13.3+.86);
      float open=step(.39,bar)*step(b.x,.44)*step(b.y,.378)*step(.032,b.y);
      vec3 oxide=mix(vec3(.081,.086,.082),vec3(.165,.094,.048),smoothstep(.22,.63,sand+grit*.45));
      diffuseColor.rgb=mix(oxide*(.77+grit+frame*.27+step(bar,.067)*.51),vec3(.009,.012,.013),open)+vec3(.14)*bolts;
   }else if(id<6.5){
      vec2 v=L-.5;
      float r=length(v);
      if(r>.495)discard;
      float raised=max(edgeLine(dot(v,vec2(18.,18.)),.14),edgeLine(dot(v,vec2(-18.,18.)),.14));
      float lip=step(.355,r)*step(r,.411)+step(.452,r)*step(r,.477);
      float bite=1.-smoothstep(.012,.024,length(abs(v)-vec2(.213,.201)));
      float lock=1.-smoothstep(.017,.023,length(abs(v)-vec2(.423,0.)));
      float rim=step(.477,r);
      float badge=1.-smoothstep(.147,.161,r);
      diffuseColor.rgb=mix(vec3(.087,.086,.079),vec3(.157,.104,.067),smoothstep(.28,.55,sand+grit*.283))*(.51+.36*raised*(1.-badge)+.47*lip+.33*badge)*(.69+grit*1.53)*(1.-.86*bite-.57*rim)+vec3(.08)*lock;
   }else if(id<7.5){
      diffuseColor.rgb=texture2D(leafTex,P/6.).rgb*vec3(.23,.37,.101)*(.57+macro);
   }else if(id<8.5){
      float s=edgeLine(L.x/.978,.007);
      float a=1.-smoothstep(.02,.063,min(L.y,1.-L.y));
      diffuseColor.rgb=vec3(.184,.178,.159)*(.81+.61*sand+.291*grit)*(.728+.328*macro)*(.913-.217*L.y-.255*a-.414*s);
   }else{
      diffuseColor.rgb*=.78+grit;
   }
   `)
   streetRelief(s)
 }
 return m
}

// Two independent buffers let the road become continuous through intersections
// while paint is explicitly broken at crossing lines, stops and curb ramps.
class Batch{
 p=[];c=[];uv=[];f=[];i=[]
 vertex(x,y,z,t,col,u=0,v=0){
  const k=this.f.length
  this.p.push(x,y,z);this.c.push(col.r,col.g,col.b);this.uv.push(u,v);this.f.push(t)
  return k
 }
 quad(a,b,c,d,t,col=white,uv0=0,uv1=1){
  const k=this.vertex(...a,t,col,uv0,0)
  this.vertex(...b,t,col,uv1,0);this.vertex(...c,t,col,uv1,1);this.vertex(...d,t,col,uv0,1)
  this.i.push(k,k+1,k+2,k,k+2,k+3)
 }
 shape(group,y,id){
   for(const g of group){
    const n=this.f.length
    const [outer,...holes]=g.map(ps=>{
     let pts=[]
     for(let i=0;i<ps.length;i+=2){
      this.vertex(ps[i],y,ps[i+1],id,white);pts.push(new T.Vector2(ps[i],ps[i+1]))
     }
     return pts
    })
    const faces=T.ShapeUtils.triangulateShape(outer,holes)
    for(const f of faces)this.i.push(n+f[0],n+f[1],n+f[2])
   }
 }
 commit(scene,m,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setIndex(this.i)
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
  g.setAttribute('finishId',new T.Float32BufferAttribute(this.f,1))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,m);mesh.name=name;mesh.receiveShadow=true;mesh.userData.road=true
  scene.add(mesh)
 }
}
const white=new T.Color('#e1e2d9'),yellow=new T.Color('#eab54d'),dark=new T.Color('#4b4c47')
function ramp(x,z){
 let n=H
 for(let r of ramps){
   if(Math.abs(x-r[0])>4||Math.abs(z-r[1])>4)continue
   const d=len(x-r[0],z-r[1])
   n=Math.min(n,.052+(H-.052)*clamp((d-2.38)/1.34,0,1))
 }
 return n
}
function curb(batch,p,outer=false){
 const count=p.length/2,v=[]
 let dist=0
 function at(k){let j=((k+count)%count)*2;return [p[j],p[j+1]]}
 function unit(a,b){let dx=b[0]-a[0],dz=b[1]-a[1],l=len(dx,dz)||1;return [dz/l,-dx/l]}
 for(let i=0;i<count;i++){
   const a=at(i-1),b=at(i),c=at(i+1),u=unit(a,b),w=unit(b,c)
   const n=Math.max(.61,1+u[0]*w[0]+u[1]*w[1])
   v.push([b[0],b[1],(u[0]+w[0])/n,(u[1]+w[1])/n])
 }
 function section([x,z,n,h]){
   if(outer)return [[x,.002,z],[x,H,z],[x-n*.148,H+.001,z-h*.148]]
   const top=ramp(x,z),point=(d,y)=>[x+n*d,y,z+h*d]
   return [point(-.117,A+.005),point(-.018,A+.005),point(.017,top-.021),point(.049,top+.012),point(.289,top+.012),point(.317,top),point(1.197,H+.001)]
 }
 for(let i=0;i<count;i++){
   const a=v[i],b=v[(i+1)%count],l=len(a[0]-b[0],a[1]-b[1])
   if(l<.0001)continue
   let s=section(a)
   const sub=outer?1:Math.ceil(l/2.22)
   for(let j=1;j<=sub;j++){
    const q=j/sub
    let r=section(j===sub?b:b.map((k,t)=>k*q+a[t]*(1-q)))
    for(let k=0;k<r.length-1;k++){
     const id=!outer&&k===5?1:2
     batch.quad(s[k],r[k],r[k+1],s[k+1],id,white,dist,dist+l/sub)
    }
    s=r;dist+=l/sub
   }
 }
}
function laneMarks(batch,e){
 let {at,l,w,id}=e,r=w*.5,main=w>=20,split=inMedian(e)
 function roadPoint(s,q,y){const [x,z]=at(s,q);return [x,y,z]}
 function rect(t,p,length,width,type=4,col=white,y=A+.014){
   const a=t-length*.5,b=t+length*.5,c=p-width*.5,d=p+width*.5
   if(excluded(...at(t,p))||a<-.56||b>l+.56)return
   if(type===3||type===5||type===6)hardware(type,e,t,p,y)
   batch.quad(roadPoint(a,c,y),roadPoint(b,c,y),roadPoint(b,d,y),roadPoint(a,d,y),type,col)
 }
 function normal(s,pad=0){
   if(s<pad||s>l-pad||excluded(...at(s)))return false
   return !e.junctions.some(([a,b])=>s>=a-pad&&s<=b+pad)
 }
 function arrow(s,q,dir,bend){
   const pt=(u,v)=>roadPoint(s+u*dir,q+v*dir,A+.015)
   batch.quad(pt(-3.43,-.156),pt(1.4,-.156),pt(1.4,.156),pt(-3.43,.156),4)
   for(let k of [-1,1])batch.quad(pt(3.07,0),pt(.325,k*.917),pt(.932,k*.153),pt(.922,0),4)
   if(bend){
    batch.quad(pt(-1.86,-.086),pt(-1.86,1.02),pt(-1.58,1.02),pt(-1.58,-.086),4)
    batch.quad(pt(-1.72,2.01),pt(-2.48,.736),pt(-1.72,.921),pt(-.985,.736),4)
   }
 }
 function walkway(s,q,n){
   const a=s-n*.5,b=s+n*.5
   tactile(e,a,b,q)
   const points=[roadPoint(a,q-.282,H+.009),roadPoint(b,q-.282,H+.009),roadPoint(b,q+.282,H+.009),roadPoint(a,q+.282,H+.009)]
   const ax=Math.abs(e.dx)>.707?1:0
   const i=batch.f.length
   for(let j=0;j<4;j++)batch.vertex(...points[j],3,white,(j===1||j===2)?1:0,ax)
   batch.i.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(const {e:b,s,dir}of crossings)if(e===b){
  // White stripes, set-back stop line, directional arrows and tactile pads.
  const n=Math.max(5,Math.floor((w-.6)/1.28))
  for(let i=0;i<n;i++){
   const q=(i-(n-1)/2)*(w-.9)/n
   rect(s,q,4.38,.662)
  }
  for(let k of [-1,1])rect(s,k*(r+1.86),4.48,.69,3,white,H+.009)
  if(s+dir*3.62>l||s+dir*3.62<0)continue
  rect(s+dir*3.54,dir*r*.485,.348,r-.37)
  const pos=s+dir*10.37
  if(normal(pos,4)){
   if(main&&!split){arrow(pos,dir*r*.261,-dir,true);arrow(pos,dir*r*.731,-dir,false)}
   else if(w>=12)arrow(pos,dir*(split?r*.647:r*.49),-dir,false)
  }
 }
 // Build unbroken painted lines between the masked sections; no line runs
 // across the centre of the crossing or through a separate plaza.
 let open=false,start=0
 const count=Math.ceil(l/1.18)
 for(let j=0;j<=count;j++){
   const s=l*j/count
   const enabled=normal(s,.13)&&!crossings.some(c=>c.e===e&&Math.abs(s-c.s)<2.79)
   if(enabled&&!open){open=true;start=s}
   if((!enabled||j===count)&&open){
     open=false;const seg=s-start,q=(s+start)*.5
     if(seg<.4)continue
     if(seg>1.7&&w>=10&&!excluded(...at(q)))for(const k of [-1,1]){
       // Cut stone channels are scribed parallel to the newly joined curb.
       let s1=start+.072,s2=s-.072
       let a=k*(r-.514),b=k*(r-.037)
       curbScatter(e,s1,s2,k*(r-.063))
       batch.quad(roadPoint(s1,a,A+.009),roadPoint(s2,a,A+.009),roadPoint(s2,b,A+.009),roadPoint(s1,b,A+.009),8,white,s1,s2)
     }
     if(main){
       for(let k of [-1,1]){
         rect(q,k*(r-.52),seg,.177)
         if(!split)rect(q,k*.219,seg,.166,4,yellow)
       }
     }
     if(w>=12){
      for(let k of [-1,1])walkway(q,k*(r+2.52),seg)
     }
   }
 }
 for(let s=5;s<l-1;s+=10.2){
   if(!normal(s,3.53)||crossings.some(c=>c.e===e&&Math.abs(c.s-s)<4.52))continue
   if(id===32&&split){
      for(let k of [-1,1])rect(s,k*(r+4.18)*.5,4.31,.195)
   }else if(main&&!split){
      for(let k of [-1,1])rect(s,k*(r*.505),4.14,.194)
   }else if(w>=12&&!split&&id!==1&&id!==15&&id!==5)rect(s,0,3.94,.177,4,yellow)
 }
 if(main&&!split)for(let s=11;s<l-5;s+=12.01){
   if(!normal(s,5.42)||crossings.some(c=>c.e===e&&Math.abs(c.s-s)<5.23))continue
   rect(s,0,.219,.188,9,new T.Color('#353839'),A+.028)
   rect(s,0,.165,.146,9,new T.Color('#dedbc5'),A+.045)
   for(let k of [-1,1])rect(s+k*.055,0,.039,.102,9,new T.Color('#e9ad38'),A+.057)
 }
 for(let s=9;s<l-2;s+=33.7){
   if(!normal(s,4.3))continue
   for(let k of [-1,1])rect(s,k*(r-.481),1.328,.78,5,white,A+.018)
   if(rand()<.58)rect(s+1.3,(rand()<.5?1:-1)*r*.7,1.473,1.473,6,white,A+.018)
 }
}
function median(e,deck,trees,kit){
 const {green}=kit
 for(const [start,end]of islands(e)){
  const l=end-start,arc=[],radius=4.18
  for(let i=0;i<=18;i++){
   const a=i/18*Math.PI
   arc.push(...e.at(start-radius*Math.sin(a),-radius*Math.cos(a)))
  }
  for(let i=0;i<=18;i++){
   const a=i/18*Math.PI
   arc.push(...e.at(end+radius*Math.sin(a),radius*Math.cos(a)))
  }
  if(excluded(...e.at((start+end)/2)))continue
  deck.shape([[arc]],H+.005,7)
  curb(deck,arc,true)
  for(let t=start+2,index=0;t<end-2;t+=11.05,index++){
    let [x,z]=e.at(t,rand()*2.6-1.3)
    if(e.id===20&&z>1584&&z<1624)continue
    if(index%4===0)green.pine(x,z,.82+rand()*.25)
    else if(index%4===2)trees.push({x,z,h:5.17+rand()*1.86,style:0})
    else green.shrub(x,1.07,z,2.42,2.18,2.56,'#58743b',rand()*4)
    if(rand()<.64)green.rock(x+(x<680?1.24:-1.26),z+1.31,2.15+rand()*.95,1.23+rand()*.38,1.73,rand())
  }
  if(e.id===20&&e.z>=1545&&start<56&&end>76){
    green.pine(...e.at(61,.85),.97)
    green.rock(...e.at(57.2,.78),3.38,1.02,1.51,-.235)
    green.rock(...e.at(60.2,-1.33),1.75,1.07,1.26,.33)
    green.rock(...e.at(63.4,2.52),1.75,.66,1.52,.36)
    const [x,z]=e.at(64,-1.48)
    green.shrub(x,1.08,z,1.95,1.89,2.02,'#506b3a')
    trees.push({x:x-.5,z:z+6.24,h:5.42,style:0})
  }
 }
}
function sidewalkTrees(e,trees,kit,batch){
 if(e.w<12||e.id===5||e.id===6||e.id===7)return
 let {box}=kit
 for(let s=10;s<e.l-7;s+=13.62){
  if(e.junctions.some(([a,b])=>s>a-8&&s<b+8))continue
  for(let k of [-1,1]){
   let [x,z]=e.at(s,k*(e.w*.5+1.15))
   if(x>1420&&x<1460&&z>725&&z<796||x>539&&x<687&&z>1737&&z<1845||excluded(x,z)||streetHeight(x,z)<.14||x>1430&&x<1620&&z>474&&z<1021||x>985&&x<1150&&z>433&&z<532||x>1070&&x<1305&&z>695&&z<1414||x>1397&&x<1564&&z>1410&&z<1532||x>645&&x<800&&z<342||x>557&&x<703&&z>1098&&z<1206)continue
   if(blocks.some(b=>Math.abs(x-b.x)<b.w*.5+3&&Math.abs(z-b.z)<b.d*.5+3))continue
   if(trees.some(p=>(p.x-x)**2+(p.z-z)**2<31))continue
   let a=Math.atan2(e.dx,e.dz)
   trees.push({x,z,h:16+rand()*7,style:rand()<.1?2:0})
   box('#4b4034',x,H+.018,z,1.42,.036,1.65,a)
   for(let d of [-1,1]){
    box('#92918b',x+e.dz*.795*d,H+.06,z-e.dx*.795*d,.166,.139,1.91,a)
    box('#a4a19b',x+e.dx*.882*d,H+.06,z+e.dz*.882*d,1.42,.138,.139,a)
   }
  }
 }
}
export function buildStreets(scene,trees,kit){
 intersections()
 const field=raster(),m=streetMaterial(field)
 scene.userData.roadMask=field.image
 const ground=new Batch(),paint=new Batch()
 // Inset six-lobed planting island visible at the dormitory junction.
 const rim=[]
 for(let i=0;i<54;i++){
   const a=2*Math.PI*i/54
   rim.push(1015.45+6.25*Math.cos(a),670+6.25*Math.sin(a))
 }
 ground.shape([[rim]],H+.005,7);curb(ground,rim,true)
 kit.green.island(1015.45,670)
 ground.shape(polygons.drive,A,0);ground.shape(polygons.walk,H,1)
 for(const group of polygons.drive)for(const loop of group)curb(ground,loop)
 for(const loop of polygons.outer)curb(ground,loop,true)
 for(const e of paths){
   laneMarks(paint,e);if(inMedian(e))median(e,ground,trees,kit)
   sidewalkTrees(e,trees,kit,paint)
 }
 roadsides(scene,paths,islands,kit,blocks,trees,streetHeight,kit.lake)
 eastRoad(ground,paint)
 ground.commit(scene,m,'路网 · 人行道与路缘')
 const marks=streetMaterial(field)
 marks.polygonOffset=true;marks.polygonOffsetUnits=-1;marks.polygonOffsetFactor=-.32
 paint.commit(scene,marks,'标线 · 道钉与排水口')
 makeHardware(scene)
 return {crosswalks:crossings.length}
}
