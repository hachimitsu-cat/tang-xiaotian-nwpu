// Chang'an campus sports hall. +Z is the stepped east plaza, +X points to the track.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import wallUrl from '../assets/concrete_wall_007.jpg'
import lawnUrl from '../assets/leafy_grass.jpg'

let shared
// Common finish for the two exhibition complexes. The surface selector is
// constant per triangle; a single static mesh can carry several materials.
export function venueFinish(){
 if(shared)return shared
 const loader=new T.TextureLoader()
 const repeat=url=>{
    const map=loader.load(url)
    map.anisotropy=5;map.wrapS=map.wrapT=T.RepeatWrapping
    return map
 }
 const stone=repeat(wallUrl),grass=repeat(lawnUrl)
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71})
 m.customProgramCacheKey=()=>'architecturalSurface2026'
 m.onBeforeCompile=s=>{
   s.uniforms.stoneMap={value:stone};s.uniforms.turfMap={value:grass}
   const varying='varying vec3 sitePosition;varying vec3 siteNormal;varying float finishType;\n'
   s.vertexShader=varying+'attribute float finish;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   sitePosition=(modelMatrix*vec4(position,1.)).xyz;
   siteNormal=normalize(mat3(modelMatrix)*normal);
   finishType=finish;
   `)
   s.fragmentShader=varying+`
   uniform sampler2D stoneMap;
   uniform sampler2D turfMap;
   float venueNoise(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
   float joints(vec2 uv,float width){
     vec2 g=abs(fract(uv-.5)-.5),aa=max(fwidth(uv),vec2(.0001));
     vec2 line=1.-smoothstep(vec2(width),aa+width,g);
     return max(line.x,line.y)*clamp(.26/max(aa.x,aa.y),0.,1.);
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 p=sitePosition,n=normalize(siteNormal);
   vec3 facing=abs(n);
   vec2 uv=facing.y>.66?p.xz:(facing.z>facing.x?p.xy:p.zy);
   float micro=texture2D(stoneMap,uv/4.27).g;
   float weather=texture2D(stoneMap,uv/16.8+vec2(.39,.12)).r;
   vec2 aspect=facing.y>.66?vec2(2.07,2.12):vec2(2.24,1.6);
   vec2 cell=uv/aspect;
   float hash=venueNoise(floor(cell));
   float variation=.86+hash*.15;
   float scaleVisibility=1.-smoothstep(.14,1.35,length(fwidth(uv)));
   float pore=venueNoise(floor(uv*36.));
   float rough=.7,metal=0.,shine=0.;
   float ao=1.-.18*exp(-max(.0,p.y)*.57);
   vec3 albedo=diffuseColor.rgb;
   if(finishType<.5){
     float tile=joints(cell,.002);
     float dirt=texture2D(stoneMap,uv*vec2(.24,.04)).g;
     diffuseColor.rgb*=vec3(.954,.966,.997)*variation*(.53+.93*micro)*(.57+.807*weather)*(.73+.49*dirt);
     diffuseColor.rgb*=(1.-.192*tile)*ao*(1.+.048*scaleVisibility*(pore-.5));
     // Soft occlusion from the circular eaves and water runoff on the wall.
     if(p.z<900.&&p.y<27.)diffuseColor.rgb*=.74+.26*smoothstep(0.,6.,27.-p.y);
   }else if(finishType<1.5){
     rough=.164;metal=.15;shine=.48;
     float backlight=(.81+.14*hash)*(.59+.79*weather);
     float blinds=.73+.27*smoothstep(.17,.31,fract(uv.y*3.8)) ;
     diffuseColor.rgb=albedo*backlight*(hash<.25?blinds:1.);
   }else if(finishType<2.5){
     rough=.39;metal=.27;shine=.126;
     float scratch=texture2D(stoneMap,uv*vec2(.091,2.45)).r;
     diffuseColor.rgb*=ao*(.68+.56*weather)*(.815+.342*scratch)*(.955+.08*hash);
   }else if(finishType<3.5){
     vec3 tuft=texture2D(turfMap,p.xz/7.95).rgb;
     float longWave=texture2D(turfMap,p.zx/48.57).r;
     float turfMix=smoothstep(.2,.71,longWave*.71+weather*.29);
     float cut=.94+.048*cos(p.x*.755+p.z*.31);
     diffuseColor.rgb=mix(vec3(.103,.221,.033),vec3(.277,.365,.093),turfMix)*tuft*cut*1.2;
     diffuseColor.rgb*=.45+1.11*tuft.g;
   }else if(finishType<4.5){
     float joint=joints(cell*vec2(1.15,1.25),.0048);
     float speckle=.88+.21*scaleVisibility*(pore-.24);
     float grime=texture2D(stoneMap,uv/36.95).g;
     diffuseColor.rgb*=vec3(.968,.985,1.059)*(.42+micro*1.26)*(.419+weather*1.13)*variation*speckle*(.74+.53*grime)*(1.-.28*joint);
   }else if(finishType<5.5){
     vec2 leafUV=vec2(p.x+.34*p.z,p.y-.41*p.z);
     vec3 leaf=texture2D(turfMap,leafUV*.48).rgb;
     diffuseColor.rgb*=(.26+.76*leaf)*(.1+1.47*leaf.g)*(.7+.31*max(0.,n.y));
   }else if(finishType<6.5){
     rough=.3;metal=.23;shine=.19;
     vec2 plate=uv/vec2(3.85,2.83);
     float joint=joints(plate,.002);
     float rivets=smoothstep(.45,.492,abs(fract(plate.x)-.5))*step(.85,fract(uv.y*4.));
     diffuseColor.rgb*=(.83+.335*micro)*(.875+weather*.17)*(.966+.064*hash)*(1.-scaleVisibility*(.142*joint+.076*rivets));
   }else if(finishType<7.5){
     diffuseColor.rgb*=ao*(.76+.47*micro)*(.76+.445*weather);
   }else if(finishType>15.5){
     // Satin aircraft paint. Keep the original panel colours, without
     // building joints, high-contrast panes or simulated masonry streaks.
     rough=.32+.034*(weather-.5);metal=.245;shine=.153;
     diffuseColor.rgb=albedo*(.975+.05*weather+.011*scaleVisibility*(pore-.5));
   }else{
     rough=.178;metal=.33;shine=.328;
     diffuseColor.rgb=albedo*(.745+.42*weather);
   }
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=rough;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=metal;').replace('#include <opaque_fragment>',`
   if(shine>.001){
     vec3 view=normalize(cameraPosition-p),R=reflect(-view,n);
     float fr=pow(clamp(1.-abs(dot(view,n)),0.,1.),3.);
     float top=smoothstep(-.13,.2,R.y);
     vec2 coords=R.xz*vec2(1.2,1.32)+R.y*vec2(.84,.61);
     float env=texture2D(stoneMap,coords).g;
     float treeHeight=.05+texture2D(turfMap,vec2(R.x*2.1+R.z*.91,R.y)).g*.18;
     float horizon=1.-smoothstep(.025,treeHeight,abs(R.y));
     vec3 sky=mix(vec3(.78,.863,.927),vec3(.15,.34,.61),smoothstep(0.,.6,R.y));
     vec3 reflected=mix(vec3(.108,.118,.099),sky,top);
     reflected=mix(reflected,vec3(.122,.176,.143)*(.14+env*1.6),horizon*.79);
     float night=clamp(reflectedLight.indirectDiffuse.g*6.+reflectedLight.directDiffuse.g*1.5,0.,1.);
     if(finishType>15.5){
       vec3 broad=mix(vec3(.13,.15,.135),sky,smoothstep(-.26,.47,R.y));
       reflected=mix(broad,reflected,.135);
       env=mix(.52,env,.16);
     }
     reflected*=.36+.74*night;
     outgoingLight+=reflected*shine*(.65+fr*.98)*(.51+env*.903);
   }
   #include <opaque_fragment>
   `)
 }
 return shared=m
}

export function stadium(scene,register,trees=[]){
 const X=1523,Z=523,pi=Math.PI,tau=2*pi
 const root=new T.Group();root.name='翱翔体育馆';root.position.set(X,0,Z);root.rotation.y=pi/2;scene.add(root)
 const east=.867,north=.948
 root.scale.set(north,1,east)
 const solid=(x,z,w,d,h,lo=0,grade=false)=>register(X+east*z,Z-north*x,d*east,w*north,h,lo,grade)
 const tree=(x,z,h,style=0)=>trees.push({x:X+east*z,z:Z-north*x,h,style})
 const pieces=[],tr=new T.Object3D(),unit=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(.5,0)
 const white='#f9f9f4',marble='#efede6',steel='#a9b5ba',alum='#dce4e4',deep='#274557'
 let finish=0
 function shape(geo,c,x,y,z,w=1,h=1,d=1,ax=0,ay=0,az=0){
   let g=geo.index?geo.toNonIndexed():geo.clone()
   tr.position.set(x,y,z);tr.rotation.set(ax,ay,az,'YXZ');tr.scale.set(w,h,d);tr.updateMatrix()
   g.applyMatrix4(tr.matrix);g.deleteAttribute('uv')
   let a=g.attributes.position,colors=new Float32Array(a.count*3),col=new T.Color(c)
   for(let i=0;i<a.count;i++)col.toArray(colors,i*3)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   g.setAttribute('finish',new T.BufferAttribute(new Float32Array(a.count).fill(finish),1))
   pieces.push(g)
 }
 const box=(c,...args)=>shape(unit,c,...args)
 function disk(c,y,rx,rz,h,t=1){
   shape(new T.CylinderGeometry(t,1,1,100),c,0,y,0,rx,h,rz)
 }
 function slab(c,ps,z,d){
   let s=new T.Shape(ps.map(([x,y])=>new T.Vector2(x,y)))
   shape(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,0,0,z)
 }
 const signs=new Map()
 function lettering(t,x,y,z,w,h,reverse=false,tint='#24303b'){
   if(!signs.has(t)){
   const c=document.createElement('canvas'),western=/[A-Z]/.test(t)
   c.width=t.length*(western?94:194);c.height=200
   const a=c.getContext('2d')
   a.font=western?'500 132px "Times New Roman",serif':'152px "STKaiti","KaiTi","Microsoft YaHei",sans-serif'
   a.textBaseline='middle';a.textAlign='center';a.fillStyle=tint
   a.shadowColor='#182c4960';a.shadowOffsetX=-4;a.shadowOffsetY=6;a.shadowBlur=3
   const gap=c.width/t.length
   for(let i=0;i<t.length;i++)a.fillText(t[i],gap*(i+.5),105,gap*.97)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   signs.set(t,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
   }
   const m=new T.Mesh(new T.PlaneGeometry(w,h),signs.get(t))
   m.position.set(x,y,z);m.rotation.y=reverse===true?pi:+reverse;root.add(m)
 }

 // A panel may be a non-planar face, a narrow flashing, a skylight or a
 // ruled shell. Build such skins directly, without a stack of capped drums.
 function surface(c,build){
   const a=[]
   build((p,q,r,s)=>{a.push(...p,...q,...r,...p,...r,...s)})
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(a,3))
   g.computeVertexNormals()
   shape(g,c,0,0,0)
 }
 function beam(c,p,q,w=.1,h=w){
   const [x,y,z]=p,[u,v,t]=q
   box(c,(x+u)/2,(y+v)/2,(z+t)/2,w,h,Math.hypot(u-x,v-y,t-z),
     Math.atan2(y-v,Math.hypot(t-z,u-x)),Math.atan2(u-x,t-z))
 }
 // Eight supporting blades, with a double bay under the central canopy.
 // Each blade is folded at the ridge, rather than a printed chevron.
 function blade(s,x,z,y,b,top,width,projection=1.7){
   x*=s
   const p=(u,h,w)=>[x+s*(Math.abs(h-y)<1e-4?projection:projection*1.68),h,z+u*w]
   for(const f of [-1,1]){
     const side=(u,h,w)=>[x,h,z+f*w]
     const base=p(f,y,b),tip=p(f,top,width)
     const crest=([u,h])=>[u+s*.48,h,z]
     surface(f===1?'#f6f6f0':'#e5e6e1',q=>{
       q(base,crest(base),crest(tip),tip)
       q(side(f,y,b),base,tip,side(f,top,width))
       q(side(f,y,b),[x,y,z],crest(base),base)
     })
   }
 }
 // The ground level tucks behind an arcade at the north. The boiler and
 // changing-room wings either side are visually deeper than the glazing.
 finish=1
 disk('#334547',13.21,56.6,48,26.3)
 for(let k=0;k<80;k++){
   const a=tau*(k+.5)/80,x=Math.sin(a),z=Math.cos(a)
   const angle=Math.atan2(x*48,z*56.6),len=Math.hypot(z*56.6,x*48)*tau/80
   if(Math.abs(x)<.43||Math.abs(z)<.54)continue
   for(let j=0;j<5;j++){
     finish=1
     box(['#293e45','#538085','#799da1','#76969b','#65858e'][j],x*56.79,2.65+j*5.24,z*48.23,len-.09,5.19,.19,0,angle)
   }
   finish=2
   box(k%4===0?white:alum,x*57.11,13.35,z*48.53,k%4===0?.44:.123,26.64,.41,0,angle)
   box(alum,x*56.91+Math.cos(angle)*len/2,13.35,z*48.39-Math.sin(angle)*len/2,.085,26.64,.29,0,angle)
 }
 finish=2
 for(let j=0;j<10;j++)disk(j%2?steel:alum,2.62+j*2.62,57.17,48.61,j%2?.18:.111)
 disk(white,8.66,58,51,.84);disk(marble,8.08,57.8,50.9,.23)
 for(let j=-5;j<=5;j++){
   const x=j*10,reach=Math.sqrt(1-(x/59)**2)*48
   solid(x,0,10,2*reach,31.1+7*(1-Math.abs(x/56)))
 }
 // Large radiused perimeter, zinc standing seams, a clear arched light
 // band and two triangular end lanterns. The high core spans east to west.
 const span=z=>67.4*Math.pow(Math.max(0,1-Math.pow(Math.abs(z)/65.2,3.17)),1/3.17)
 const crown=z=>20+18*rise(z)
 const rise=z=>Math.max(0,1-(z/54)**2)
 const deck=(x,z)=>29.23+4.84*Math.max(0,1-(x/64)**2)*Math.max(0,1-(z/63)**2)
 const ridge=(x,z)=>deck(x,z)+7.43*rise(z)-.51*(x/31.2)**2*rise(z)
 const panel=(x,z,dy=0)=>[x,deck(x,z)+dy,z]
 const top=(x,z,dy=0)=>[x,ridge(x,z)+dy,z]
 function grid(c,A,B,F){
   surface(c,q=>{
     for(let i=0;i<A;i++)for(let j=0;j<B;j++)
       q(F(i/A,j/B),F(i/A,(j+1)/B),F((i+1)/A,(j+1)/B),F((i+1)/A,j/B))
   })
 }
 finish=2
 const edge=(a,t=1,h=0)=>{
   const radial=u=>Math.sign(u)*Math.abs(u)**(2/3.17)
   return [67.4*t*radial(Math.sin(a)),29.23+h,65.2*t*radial(Math.cos(a))]
 }
 grid('#bec6cb',24,38,(u,v)=>{
   const z=65.2*Math.sin((v-.5)*pi)
   return panel((u*2-1)*span(z),z)
 })
 for(const [c,t,u,h,k] of [
  ['#ced1cc',.96,1.038,.26,-1.44],['#697579',1.038,1.038,-1.44,-1.72],
  ['#cfccc6',1.038,.799,-1.72,-2.63],['#797d7e',.799,.799,-2.63,-3.11],
  ['#6c7981',.963,.959,.294,.294],['#a3aeb2',1,1,0,-1.38]]){
   grid(c,112,1,(i,j)=>edge((i-.5)*tau,t+(u-t)*j,h+(k-h)*j))
 }
 surface('#89989f',q=>{
   for(let n=0;n<288;n++){
     const a=tau*(n+.5)/288
     q(edge(a,.966,.175),edge(a,1.037,-1.38),edge(a+.0019,1.037,-1.38),edge(a+.0019,.966,.175))
   }
   for(let i=-44;i<=44;i++){
     const x=i*1.42
     const bound=62.4*Math.max(0,1-Math.pow(Math.abs(x)/64.8,3.17))**(1/3.17)
     for(let j=0;j<10;j++){
       const z=(.2*j-1)*bound,b=(.2*j-.8)*bound
       q(panel(x,z,.045),panel(x,b,.045),panel(x+.064,b,.045),panel(x+.064,z,.045))
     }
   }
 })
 // The official oblique view shows a faceted rolled edge and a darker,
 // narrow shadow joint below the cladding. Both continue around the hall.
 finish=7
 for(const [r,h,k,c]of [[1.039,-1.42,-1.67,'#647179'],[1.033,-1.73,-1.81,'#354047'],[.958,.281,.413,'#d1d8d8']]){
   grid(c,112,1,(i,j)=>edge((i-.5)*tau,r,h+(k-h)*j))
 }
 surface('#a8aba8',q=>{
   for(let i=0;i<166;i++){
     const a=tau*(i+.5)/166
     q(edge(a,.818,-2.641),edge(a,1.034,-1.79),edge(a+.0014,1.034,-1.79),edge(a+.0014,.818,-2.641))
   }
 })
 // Raised panel breaks and rectangular roofline lamp pockets.
 for(let j=0;j<24;j++){
   const a=(j+.5)*tau/24
   const p=edge(a,1.037,-1.382),v=edge(a,.957,.253)
   beam('#808987',p,v,.168,.205)
   const u=edge(a,.981,-2.022)
   box('#5b6363',u[0],u[1],u[2],.87,.087,.593,0,a)
   box('#d5cfb5',u[0],u[1]-.057,u[2],.646,.059,.39,0,a)
 }
 finish=2
 // Elliptical perimeter flashing below the central barrel vault.
 grid('#81909a',104,1,(u,v)=>panel(Math.sin(tau*u)*(48.3+v*.58),Math.cos(tau*u)*(54.7+v*.58),.16))
 for(const s of [-1,1]){
   // In plan the two opposing roofs form two lenses. The narrow gap at
   // the ends exposes dark triangular skylights flanking the lanterns.
   const qx=(u,z)=>s*(20+(u*2-1)*18*rise(z))
   const leaf=(u,z,h=0)=>top(qx(u,z),z,h)
   grid('#aab9c4',9,28,(u,v)=>leaf(u,(v-.5)*108))
   surface('#7a8f9e',q=>{
     for(let j=-33;j<=33;j++){
       const z=j*1.58
       for(let i=0;i<5;i++)
         q(leaf(i/5,z,.05),leaf(i/5,z+.103,.05),
           leaf((i+1)/5,z+.103,.05),leaf((i+1)/5,z,.05))
     }
   })
   finish=1
   grid('#607980',24,1,(i,j)=>{
     const z=(i-.5)*108
     return j?leaf(0,z):panel(qx(0,z),z)
   })
   grid('#466068',18,2,(i,j)=>{
     const z=i*42*s
     return panel((j*2-1)*(20-18*rise(z)),z,.205)
   })
   finish=2
   grid('#70848b',36,1,(i,j)=>leaf(j*.018,(i-.5)*108,.057))
   const base=(z,h=0)=>panel(crown(z)*s,z,h)
   const lip=(z,h=0)=>top(crown(z)*s,z,h)
   finish=1
   grid('#406078',38,1,(i,j)=>j?lip((i-.5)*108):base((i-.5)*108))
   finish=2
   for(let i=0;i<36;i++){
     const a=(i-18)*3,b=a+3
     const point=(z,upper)=>{const p=(upper?lip:base)(z);p[0]+=s*.27;return p}
     beam(white,point(a,true),point(b,true),.28,.26)
     beam('#8497a4',point(a,false),point(b,false),.2,.2)
     if(!i)continue
     beam(white,point(a,false),point(a,true),.15)
     beam(white,point(a,!!(i%2)),point(b,!(i%2)),.126)
   }
   // The long clerestory is inset between two metal edges. From the
   // track only a slim, arched strip of diagonal truss remains exposed.
   // The rolled apron follows the curve instead of a horizontal fascia.
   const wrap=(z,h,over)=>{
      const p=base(z),u=lip(z),r=rise(z)
      return [p[0]+s*over*r,p[1]+(u[1]-p[1])*h,z]
   }
   finish=7
   grid('#a4a8a5',36,1,(i,j)=>wrap((i-.5)*108,.412*j,.511+j*1.226))
   grid('#c8cdcc',36,1,(i,j)=>wrap((i-.5)*108,.412+.042*j,1.737-.074*j))
   grid('#45525b',36,1,(i,j)=>wrap((i-.5)*108,.454,1.665-j*1.635))
   grid('#73818a',36,1,(i,j)=>wrap((i-.5)*108,.853+.147*j,.347+j*.826))
   grid('#cad1d1',36,1,(i,j)=>wrap((i-.5)*108,.983+.048*j,1.218+.057*j))
   grid('#a6b3bc',36,1,(i,j)=>wrap((i-.5)*108,1+.031*j,-.127+1.402*j))
   for(let j=-15;j<=15;j++){
      const z=j*3.286
      beam('#727d81',wrap(z,0,.554),wrap(z,.405,1.825),.059,.086)
      if(j%3===0)beam('#999e9f',wrap(z,.419,1.884),wrap(z,.963,1.091),.086,.101)
   }
   // Standing seams on the two lenses lead up to a separate cap.
   surface('#8c9398',q=>{
      for(let i=1;i<9;i++){
         const t=i/9
         for(let j=0;j<14;j++){
            const a=-50.4+7.2*j,b=a+7.2
            q(leaf(t,a,.097),leaf(t,b,.097),leaf(t+.0032,b,.097),leaf(t+.0032,a,.097))
         }
      }
   })
   finish=1
   const apex=[0,43.32,47.21*s]
   shape(new T.ConeGeometry(1,1,4,1,false,pi/4),'#8faab4',0,35.85,s*47.21,20.15,14.94,20.15)
   finish=2
   for(let f=0;f<4;f++){
     const offset=(u,v)=>[Math.sin(pi*f/2)*v+Math.cos(pi*f/2)*u,0,s*(47.21+Math.cos(pi*f/2)*v-Math.sin(pi*f/2)*u)]
     const point=(u,v)=>{const p=offset(u*v,14.31*v);p[1]=43.39-15.01*v;return p}
     for(let j=-6;j<6;j++)
       beam(j%6?'#9badb4':'#557080',apex,point(j*2.38,1),.112)
     for(let i=1;i<7;i++)
       beam('#93a5ac',point(-14.3,i/7),point(14.3,i/7),.118)
   }
 }
 // Paired east/west porticos with five full-height tapering blades.
 for(const s of [-1,1]){
   const z=s*54.5
   finish=1
   for(let u of [-1,1])for(let j=0;j<4;j++){
     box('#769a9d',u*36.8,11.83+j*4.1,s*41.9,12.5,4.07,.61)
     finish=2
     box(alum,u*36.8,9.84+j*4.1,s*42.26,12.5,.14,.29)
     for(let k=-2;k<=2;k++)box(alum,u*36.8+k*2.35,11.83+j*4.1,s*42.26,.111,4.09,.29)
     finish=1
   }
   for(let u of [-1,1]){
     box('#557576',u*42.62,17.9,s*35.96,1.52,17.24,12.42)
     finish=2
     for(let j=0;j<7;j++){
       box(alum,u*43.39,10.56+j*2.65,s*35.96,.28,.139,12.4)
       box(alum,u*43.42,17.8,s*(30.62+j*1.75),.22,17.7,.15)
     }
     finish=1
   }
   finish=0
   // Individual spaced curtain-wall fins beside the portal. The outer
   // clear panels return behind a white tiled header and a short cornice.
   for(const f of [-1,1]){
      const side=f*36.802
      finish=7
      box('#bfc2bb',side,25.618,s*43.117,12.297,.865,2.418)
      box('#819091',side,15.196,s*42.538,12.423,.312,.489)
      for(let j=-2;j<=2;j++){
        const u=side+2.347*j
        box('#bfc7c5',u,18.128,s*42.509,.139,16.224,.352)
        for(let h of [12.91,17.176,21.284,24.89])box('#aebbbd',u+1.128*f,h,s*42.574,2.218,.113,.241)
      }
      finish=2
      for(let i=0;i<7;i++){
        const x=f*(43.6+.128*i)
        box('#929f9e',x,11.295+i*.618,s*41.733,.784,.193,3.403)
      }
   }
   finish=0
   box(marble,0,17.95,s*46,62,18.1,17)
   solid(0,s*47,62,15,27.8,8.9)
   // Both entrance photos show deep, warm-grey triangular recesses.
   // A shadowed metal screen behind each splayed jamb stays opaque in
   // oblique light. A mirrored glass stripe here used to reflect the sky.
   finish=7
   box('#615b50',0,17.58,z+s*.057,31.25,17.5,.134)
   for(let i=-7;i<=7;i++)box('#433e36',i*1.97,17.65,z+s*.171,.057,16.9,.103)
   for(let i=0;i<8;i++)box('#5a554b',0,10.247+2.116*i,z+s*.191,30,.072,.086)
   finish=2
   for(let i=-2;i<=2;i++){
     const x=i*6.11
     box('#918f86',x,26.258,z+s*.861,5.985,.163,1.392)
   }
   for(let k of [-1,1]){
     const x=k*23
     finish=0
     box('#fffcf6',x,17.86,z+s*.35,15.42,17.87,.78)
     box(white,k*30.89,17.63,z+s*.21,.33,17.59,1.42)
     finish=2
     for(let h=13.23;h<26;h+=2.25)
       box('#c2c1bb',x,h,z+s*.765,15.4,.027,.04)
     for(let u=-2;u<=2;u++)
       box('#c2c1bb',x+u*2.65,17.9,z+s*.766,.029,17.52,.038)
     if(s===1){
       finish=1
       box('#384855',x,10.67,z+.817,10.52,2.99,.19)
       finish=2
       for(let j=-4;j<=4;j++)box(steel,x+1.267*j,10.67,z+.96,.073,2.98,.1)
       box(white,x,11.08,z+.96,10.56,.065,.12)
       box(white,x,9.3,z+.88,11,.16,.65)
       // Paired doors on the landing, with pull handles and a kick rail.
       for(const f of [-1,1]){
         box('#92a5a7',x+f*1.27,10.16,z+1.031,.152,2.08,.069)
         for(const t of [-1,1])box('#e1e2d3',x+f*1.27+t*.173,10.23,z+1.114,.054,.82,.092)
       }
       box('#adc1c6',x,9.47,z+1.028,10.46,.173,.072)
       box('#a8b7b5',x,10.01,z+1.032,10.44,.053,.053)
     }
   }
   // Fold each white blade into a central arris, with splayed stone
   // returns. The opening grows at the top where it meets the soffit.
   finish=7
   for(let i=-2;i<=2;i++){
      const x=i*6.11
      const point=(t,f,lip=0)=>{
        const width=2.863-2.781*t
        return [x+f*width,9.148+17.27*t,z+s*(2.61+.23*t+(1-Math.abs(f))*.42+lip)]
      }
      for(const f of [-1,1]){
         surface(f===s?'#e8e5de':'#dad6cd',q=>{
           q(point(0,0),point(0,f),point(1,f),point(1,0))
         })
         surface(f===s?'#948f85':'#817a6c',q=>{
           const back=t=>[x+f*(2.722-2.572*t),9.148+17.27*t,z+s*.136]
           q(point(0,f),back(0),back(1),point(1,f))
         })
         surface('#b6b1a5',q=>{
           for(let j=1;j<8;j++){
             const t=j/8
             q(point(t,f,.009),point(t+.0021,f,.009),point(t+.0021,0,.009),point(t,0,.009))
           }
         })
      }
      box('#b6b2a8',x,9.297,z+s*1.469,5.84,.24,2.927)
   }
   finish=7
   box('#928a7f',0,26.85,s*53.72,62.5,.67,9.36)
   for(let k=-6;k<=6;k++){
     box('#edece4',k*4.43,26.49,s*56.42,.079,.061,3.45)
     finish=2
     box('#6e6d67',k*4.43,26.439,s*57.26,.678,.091,.336)
     box('#efebd8',k*4.43,26.378,s*57.26,.53,.051,.251)
   }
   lettering('翱翔',-23*s,21.81,z+s*.837,7.13,2.63,s<0,'#344556')
   lettering('体育馆',-23*s,18.85,z+s*.837,9.2,2.57,s<0,'#344556')
   lettering('AOXIANG GYMNASIUM',-23*s,16.72,z+s*.837,10.85,.865,s<0,'#3d4752')
   const colors=['#1964a2','#262c32','#cc4431','#d9ad35','#347754']
   for(let j=0;j<5;j++)shape(new T.TorusGeometry(1.034,.108,8,32),colors[j],s*(23+(j<3?(j-1)*2.44:(j-3.5)*2.44)),j<3?20.58:19.24,z+s*(1.02+j*.02))
   lettering('A',23*s,23.38,z+s*.969,2.35,3.339,s<0,'#243349')
 }

 // West service entry faces the dormitories. Keep a traversable recess to
 // the dark doors and set the low hedges back from the roadside pavement.
 finish=4
 box('#c9c6ba',0,.055,-67,106,.108,20)
 finish=0
 box('#ddd4c5',0,7.87,-54,87,2.68,15)
 box(white,0,9.2,-54,88,.27,15.62)
 box(white,0,6.48,-54,87,.28,15.62)
 box('#938878',0,6.21,-54,86,.22,15.17)
 solid(0,-54,87,15.62,9.35,6.09)
 finish=1
 box('#1e3036',0,3.02,-48.9,13.06,6.04,1.53)
 solid(0,-48.9,13.06,1.53,6.11)
 finish=2
 for(let j=-4;j<=4;j++)box('#69787c',j*1.54,2.96,-49.85,.085,5.8,.17)
 box(steel,0,3.3,-49.84,12.6,.14,.2)
 for(let k=-3;k<=3;k+=2){
   const x=k*1.54
   for(let t of [-1,1])box('#c7cec0',x+.174*t,1.65,-50.037,.081,1.13,.155)
 }
 for(let h of [.47,1.36,4.65])box('#758c8c',0,h,-49.971,12.4,.101,.074)
 for(let i=-5;i<=5;i++){
   const x=i*7.32
   box('#adaba2',x,7.81,-61.53,.041,2.44,.081)
   box('#e3e4d5',x,6.076,-58.82,1.367,.074,.581)
 }
 for(let f of [-1,1]){
   box('#c4beb5',f*6.17,3.01,-54.2,.257,5.983,8.23)
   box('#888574',f*6.03,.582,-54.2,.161,1.176,8.23)
   for(let j=0;j<3;j++)box('#87847e',f*6.03,3.57,-51.26-j*2.87,.144,4.82,.045)
 }
 for(let k of [-1,1]){
   finish=0
   box('#ece6d9',k*25.44,3.17,-51.2,38.4,6.33,10.7)
   solid(k*25.44,-51.2,38.4,10.7,9.24)
   finish=1
   box('#253036',k*25.44,3.93,-56.78,35.7,3.57,.49)
   finish=2
   for(let i=0;i<17;i++)box('#88908b',k*(8.2+i*2.03),3.92,-57.1,.122,3.56,.24)
   for(const h of [2.12,4.9,5.78])box('#c9c6b9',k*25.45,h,-57.17,35.86,.143,.2)
   for(const h of [9.65,10.05,10.39])box(steel,k*22,h,-61.29,43.61,.067,.09)
   for(let j=0;j<=22;j++)box(alum,k*(.1+j*1.98),9.87,-61.29,.061,1.09,.08)
   finish=0
   for(const u of [7.2,20,33,42]){
     box('#eeeadf',u*k,3.09,-60.24,1.56,6.21,1.76)
     solid(u*k,-60.24,1.56,1.76,6.21)
   }
   box('#a7a697',k*26,.25,-65.1,33,.48,2.51)
   box('#aca996',k*25,.29,-74.1,36,.58,2.93)
   finish=5
   box('#486d37',k*26,.89,-65.1,32,1.13,2.13)
   box('#386235',k*25,.84,-74.1,35,1.11,2.51)
   box('#5e803d',k*9,.76,-70.12,2.54,1.55,8.13)
   for(let i=0;i<21;i++){
     const x=k*(8.66+i*1.629)
     shape(ball,i%2?'#537a36':'#4f702e',x,1.33+.059*Math.sin(i*2),-74.26,2.31,.459,2.27)
     if(i>1)shape(ball,i%2?'#668841':'#557838',x,1.364+.07*Math.sin(i),-65.4,2.06,.494,1.93)
   }
   finish=2
   box('#77796e',k*7.25,.603,-60.24,1.71,1.19,1.892)
   for(let i=0;i<3;i++){
     box('#c9c6ba',k*7.21,2.11+i*1.46,-61.164,1.55,.048,.121)
   }
   tree(k*28,-72,13.9,2);tree(k*37,-69,14.8,2)
 }
 // A recessed service doorway below the west terrace. Brown reveal
 // panels, ventilation bars, a movement joint and a pair of light wells
 // make the low colonnade separate from the upper white portico.
 finish=7
 for(let s of [-1,1]){
   const x=6.028*s
   box('#726e65',x,3.099,-55.659,.177,5.994,10.793)
   box('#aaa194',x,5.945,-55.809,.409,.351,10.984)
   for(let j=0;j<4;j++){
     box('#716e6b',x-.149*s,3.227,-50.956-j*2.33,.088,5.367,.058)
   }
   for(let j=0;j<3;j++){
     const u=(13.559+j*10.903)*s
     box('#888277',u,.513,-56.656,10.567,.294,.161)
     box('#786f65',u,1.846,-56.682,10.59,.139,.337)
     box('#85817b',u,5.901,-56.769,10.547,.097,.627)
     for(let k=0;k<5;k++)box('#555953',u,3.783+.357*k,-57.243,10.484,.044,.092)
   }
   for(let j=0;j<4;j++){
      const u=s*(12.52+j*8.197)
      box('#9f9b8c',u,9.567,-60.747,5.607,.531,.718)
      finish=5
      box('#567037',u,9.957,-60.794,5.382,.276,.533)
      for(let k=0;k<4;k++)shape(ball,k%2?'#617138':'#566f36',u+1.416*k-2.187,10.105,-60.813,1.45,.437,.557)
      finish=7
   }
   // Two west-side bollard bins flanking the flush opening.
   const k=9.926*s
   box('#646660',k,.902,-75.861,1.11,1.732,.861)
   box('#a4a298',k,1.818,-75.861,1.253,.133,.934)
   box('#292f2f',k,1.387,-76.301,.851,.289,.087)
   for(let j=0;j<4;j++)box('#989791',k-.32+j*.21,.729,-76.304,.091,.852,.062)
 }
 for(let j=-5;j<=5;j++)box('#827d73',j*7.32,8.373,-61.588,.054,1.328,.071)
 for(let y of [6.655,8.767])box('#b8b1a4',0,y,-61.607,87.004,.106,.113)
 // Leafy screens finish either side of the public approach, matching
 // the view from the bicycle path opposite the student cafeteria.
 finish=2
 // Both the ceremonial steps to the east and the south stair beside the
 // annex have horizontal treads, sloping side copings and real landings.
 function steps(south,start,count,run,centre,half,split){
   const rise=9.2/count,length=run*count
   const rect=(c,x,y,z,w,h,d,a=0)=>south?
     box(c,-z,y,x,w,h,d,a,-pi/2):box(c,x,y,z,w,h,d,a)
   const pos=(x,y,z)=>south?[-z,y,x]:[x,y,z]
   const hit=(x,z,w,d,h)=>south?solid(-z,x,d,w,h,0,true):solid(x,z,w,d,h,0,true)
   let reach=start
   // Three intermediate rest treads preserve the overall slope and the
   // 23 cm step collision, including on the inner flight between beds.
   const ordinary=(length-3*run*1.95)/(count-3)
   for(let j=0;j<count;j++){
     const d=j===10||j===20||j===30?run*1.95:ordinary
     const z=reach+d*.5,h=9.2-j*rise
     reach+=d
     finish=4
     rect(j%3?'#c9c0b4':'#d3c8ba',centre,h*.5,z,half*2,h,d)
     finish=7
     rect('#928878',centre,h-.109,z+d*.5+.008,half*2,.154,.021)
     rect('#dcd3c6',centre,h-.016,z+d*.5-.021,half*2,.039,.083)
     hit(centre,z,half*2,d,h)
   }
   for(const s of [-1,1])for(const outer of [true,false]){
     const x=centre+s*(outer?half-.39:split)
     const w=outer?1.69:2.94
     const len=Math.hypot(length,9.2),a=Math.atan2(9.2,length)
     finish=0
     rect(marble,x,5.12,start+length/2,w,1.55,len,a)
     rect(white,x,5.93,start+length/2+.16,w+.16,.21,len,a)
     if(!outer){
       finish=5
       for(let j=0;j<5;j++){
         const t=(j+.5)/5
         rect(j%2?'#617c36':'#60793a',x,10.93-9.2*t,start+.16+length*t,w-.39,1.12,len/5,a)
         for(let i=0;i<8;i++){
           const q=t+Math.sin(i*4.37)*.085
           shape(ball,i%2?'#6b8f41':'#799043',...pos(x+1.04*Math.sin(i*5.74),11.45-9.2*q,start+.22+length*q),.86,.45,.89)
         }
       }
     }else{
       finish=7
       rect('#69483a',x,6.1,start+length/2+.23,w-.21,.31,len,a)
     }
     finish=2
     const r=x-s*(w*.5+.23)
     beam('#6c6762',pos(r,10.22,start+.14),pos(r,1.08,start+length),.101)
     for(let j=0;j<12;j++)rect('#867e75',r,9.76-j*9.12/11,start+.14+j*(length-.14)/11,.083,1.04,.09)
   }
 }
 finish=0
 box('#d3c8b9',0,4.6,54,95,9.2,10)
 solid(0,54,95,10,9.2,0,true)
 steps(false,59,40,.448,0,32.6,9.54)
 for(let s of [-1,1]){
   finish=0
   box(marble,42*s,4.22,50.4,19.5,8.42,17)
   solid(42*s,50.4,19.5,17,8.42)
   box(white,42*s,8.54,50.41,20.3,.33,17.66)
   finish=1
   box('#303e40',42*s,3.72,59.02,18.6,4.65,.15)
   finish=2
   for(let i=0;i<9;i++)box(steel,s*(34.1+i*1.98),3.74,59.25,.16,4.85,.38)
   for(let j=0;j<3;j++)box('#99978d',s*42,9.11+j*.55,59.01,19.88,.122,.12)
   for(let i=0;i<8;i++)box('#a2a198',s*(33+i*2.74),9.7,59.02,.079,2.21,.136)
   tree(43*s,68,10.1,3);tree(55*s,75,14.8)
   finish=5;box('#57733b',s*49,.97,79.2,24,1.94,2.62)
 }
 finish=4
 // Carry the light stone apron to the eastern road. The dark central
 // strip in the ground-level reference consists of separate drain grates.
 box('#d8cbbb',0,.0775,70.79,122,.155,23.66)
 box('#d0c2b2',0,.0775,100.71,74,.155,36.18)
 // Grey pavers interrupt each group of drain covers. The longitudinal
 // slots are modelled as thin plates and retain the paving colour between.
 finish=7
 for(let j=0;j<19;j++){
   const z=78.02+j*2.146,sz=j%5===4?1.389:2.026
   box('#4f5450',0,.174,z,.633,.025,sz)
   box('#b2aaa0',0,.163,z+1.049,73.01,.022,.036)
   for(let s of [-1,1]){
      box('#999d96',s*.344,.186,z,.074,.041,sz+.063)
      box('#9c9a91',0,.192,z+sz*.493*s,.734,.041,.071)
   }
   surface('#939892',q=>{
     for(let i=-3;i<=3;i++){
       const x=.081*i,a=z-sz*.5,b=z+sz*.5
       q([x-.014,.191,a],[x-.014,.191,b],[x+.014,.191,b],[x+.014,.191,a])
     }
     for(let i=-1;i<=1;i++){
       const a=z+i*sz*.321
       q([-.314,.197,a-.019],[-.314,.197,a+.019],[.314,.197,a+.019],[.314,.197,a-.019])
     }
   })
 }
 finish=2
 for(let s of [-1,1]){
   box('#a9a69c',s*36.6,.17,100.72,.374,.042,36.23)
   for(let j=0;j<9;j++)box('#b6ab9b',s*(1+j*3.97),.166,98.13,.034,.021,41.29)
   for(let k=0;k<5;k++)box('#afa59c',s*(39.29+k*4.39),.167,71.89,.044,.027,20.94)
 }
 finish=7
 for(let x of [-33.2,33.2]){
   box('#999584',x,.334,88.21,.98,.379,.918)
   box('#3d5c75',x,1.816,88.21,.723,2.79,.44)
   box('#ece9e1',x,3.269,88.21,.76,.154,.479)
   for(let i=0;i<4;i++)box('#b1c3cb',x,2.53-.31*i,88.454,.453,.094,.066)
 }

 // Long curtain fronts. Viewed from the track, the upper blue lights sit
 // over a continuous white fascia. The stone fins bifurcate at the sill.
 function spi(x,z,y,h,rx=.38){
   finish=2
   shape(new T.CylinderGeometry(.044,rx,h,6),white,x,y+h/2,z)
   for(const u of [.26,.51,.77])
     shape(new T.CylinderGeometry(.081+rx*(1-u),.081+rx*(1-u),.095,6),'#9da4a4',x,y+h*u,z)
 }
 for(const s of [-1,1]){
   const south=s===-1
   const side=(c,x,y,z,w,h,d)=>box(c,s*x,y,z,w,h,d)
   finish=0
   side('#d9d6cc',49.55,17.8,0,14.7,17.9,71.85)
   solid(s*49.55,0,14.7,71.85,26.75,8.85)
   side('#d0cbbe',54.4,4.12,0,8.27,8.22,72.2)
   solid(s*54.4,0,8.27,72.2,8.23)
   finish=1
   side('#324747',57.09,14.77,0,.45,11.2,70.87)
   side('#457783',57.31,18.09,0,.28,3.5,70.86)
   side('#446e8d',57.21,23.93,0,.27,2.67,70.74)
   side('#293944',58.59,3.86,0,.2,5.21,66.82)
   finish=2
   for(let j=-20;j<=20;j++){
     const z=j*1.75
     side('#99adaf',57.48,14.53,z,.165,10.98,j%4?.097:.17)
     side('#c0ccd1',57.45,23.9,z,.21,2.78,.117)
     if(Math.abs(j)<20)side('#a2afaf',58.82,3.85,z,.22,5.28,.09)
   }
   for(let h of [9.67,12.82,16.23,19.8])side('#a2b3b1',57.51,h,0,.21,.126,70.9)
   side('#cdd7d7',58.89,4.45,0,.21,.16,67.48)
   finish=0
   for(const [y,h] of [[21.18,2.71],[26.06,1.62]]){
     side(white,57.2,y,0,.83,h,71.81)
     for(let j=-16;j<=16;j++)side('#b3b8b5',57.62,y,j*2.1,.047,h,.033)
   }
   for(const f of [-1,1]){
     side('#ebedea',57,17.73,f*35.87,1.92,17.68,.72)
     side('#e9e9e6',48.92,17.7,f*35.86,16.9,17.63,.61)
     finish=1
     side('#5d848d',48.75,17.62,f*36.3,14.88,15.6,.29)
     finish=2
     for(let j=0;j<=6;j++){
       side(alum,41.7+j*2.37,17.66,f*36.49,.096,15.51,.19)
       side(alum,48.78,9.9+j*2.56,f*36.49,14.9,.11,.16)
     }
     // The narrow blue clerestory wraps the corner. Below it the
     // first seven rows of cladding flare out over an equipment grille.
     finish=7
     side('#bec3bb',49.46,24.939,f*36.776,15.729,3.774,.979)
     side('#d1d1c8',49.46,21.196,f*36.772,15.749,3.747,.961)
     side('#3d5361',50.645,23.841,f*37.314,13.329,2.287,.14)
     side('#bac0bc',50.68,22.639,f*37.418,13.349,.125,.417)
     for(let j=0;j<7;j++)side('#8e989a',44.531+j*2.095,23.839,f*37.453,.085,2.378,.186)
     side('#a9afaa',53.621,14.347,f*36.765,7.401,10.179,.82)
     for(let j=0;j<12;j++){
        const h=10.261+j*.789,w=7.263-j*.159
        side('#dfdfd7',53.621+j*.068,h,f*(37.241+j*.032),w,.221,.708)
        side('#899492',53.621+j*.068,h-.149,f*(37.278+j*.032),w,.078,.41)
     }
     side('#3e5666',57.541,23.946,f*17.806,.109,2.737,35.412)
     for(let j=0;j<18;j++)side('#798a91',57.641,23.916,f*(.921+1.986*j),.069,2.808,.114)
     for(let j=0;j<14;j++)side('#d9dfde',57.9,10.19+j*.72,f*35.87,.88,.15,1.36)
     finish=0
     for(let k=1;k<=4;k++){
       const z=7*k*f
       blade(s,57.61,z,11.27,2.19,26.86,.791)
       blade(s,57.61,z,11.27,2.19,9.16,.34)
       for(const u of [-1,1]){
         const p=t=>[s*(59.8+t*1.153),11.27+t*15.59,z+u*(2.19-1.399*t)]
         for(let i=1;i<7;i++){
           const a=p(i/7)
           beam('#bbc0bf',a,[a[0]-s*.48,a[1],z],.046)
         }
       }
       spi(64.46*s,z,28.55,9.88)
       finish=0
       side('#e3dbcf',59.45,3.78,z,2.16,7.5,1.57)
     }
   }
   if(south)
     lettering('翱翔体育馆',-57.83,21.23,0,10.04,1.82,-pi/2,'#143b82')
   finish=0
   const width=south?86:98
   side('#c5bcaf',55.27,8.17,0,20.24,1.93,width)
   side('#f5efe5',55.39,9.07,0,20.69,.28,width+.32)
   side('#a7a096',55.23,7.28,0,20.13,.21,width)
   solid(55.27*s,0,20.24,width,9.2,7.1,true)
   for(const f of [-1,1]){
     side('#e5dccf',58.49,3.63,39.41*f,9.92,7.23,7.81)
     solid(58.49*s,39.41*f,9.92,7.81,7.23)
     finish=2
     for(let i=0;i<10;i++)side('#878982',64.92,9.75,f*(29+i*1.51),.087,1.13,.086)
     for(let j=0;j<3;j++)side('#a5a6a1',64.92,9.55+j*.3,f*35.81,.097,.079,13.65)
   }
   finish=2
   side('#b3977c',61.61,13.12,0,7.23,.31,12.3)
   side('#ddc7ad',65.09,13.05,0,.33,.53,12.57)
   for(const f of [-1,1])beam('#acb5b7',[s*64.68,13.15,f*5.43],[s*57.61,16.99,f*5.43],.14)
   finish=4
   side('#c9c4b7',68.33,.048,0,20.5,.093,104)
   if(south)steps(true,65.48,40,.565,10.09,18.18,8.88)
   else{
     // Forecourt visible in the high northern view. The service stair is
     // offset, leaving the space in front of the canopy clear for trees.
     for(let i=0;i<39;i++){
       const h=9.2*(39-i)/39,z=-43.7+i*.44
       side('#e2d9cd',68.75,h/2,z,6.32,h,.44)
       solid(68.75*s,z,6.32,.44,h,0,true)
     }
     side('#e1dbd1',62.12,8.74,-45.98,19.84,.92,4.26)
     solid(62.12*s,-45.98,19.84,4.26,9.2,8.28,true)
     for(const f of [-1,1])
       beam('#b6ac9c',[68.75+f*3,10.18,-43.91],[68.75+f*3,1.1,-26.55],.18)
   }
 }
 // Entrance terrace facing the track. The eave line has a row of
 // narrow uprights. The track-side plane of leaves sits below the glazing.
 for(let s of [-1,1]){
   finish=7
   for(let i=0;i<6;i++){
     const z=s*(10.39+5.65*i)
     box('#b5ac9b',65.231,9.521,z,.509,.77,5.041)
     box('#6c796c',65.218,9.982,z,.551,.17,5.124)
     finish=5
     box(i%2?'#637339':'#4e6236',65.293,10.143,z,.526,.317,4.981)
     finish=7
   }
   for(let j=0;j<4;j++){
     const z=s*(4.225+7*j)
     const w=6.807
     box('#666a6b',68.41,.105,z,9.303,.091,.052)
     box('#c1b9aa',64.997,7.257,z,.437,.128,w)
     box('#918979',65.112,8.617,z,.233,.077,w)
   }
 }
 // Seven granite ball bollards and clipped globes are visible in the
 // southeast campus photograph. Leave the central stair and entry clear.
 for(let j=0;j<7;j++){
   const x=-74.1-j*2.159
   finish=7
   shape(new T.SphereGeometry(.463,9,6),'#b4b3ab',x,.621,68.4)
   box('#7b817a',x,.193,68.4,.491,.169,.489)
   solid(x,68.4,.79,.79,1.079)
 }
 for(let s of [-1,1]){
   finish=5
   for(let j=0;j<6;j++){
      const x=s*(39.37+j*3.673)
      shape(ball,j%2?'#547238':'#537736',x,1.332,77.823,2.248+.28*(j%2),2.644,2.435)
      shape(ball,j%2?'#6f8747':'#698242',x+.36,2.067,77.678,1.567,.993,1.799)
   }
   for(let j=0;j<11;j++){
      const x=s*(37.71+j*1.672)
      shape(ball,j%2?'#6d4b43':'#76453f',x,.981,80.512,1.786,.849,.939)
   }
   box('#75634f',s*45.944,.437,80.297,18.341,.584,1.398)
   for(let j=1;j<6;j++){
      const z=s*(j*9.236+.926)
      if(j!==4)tree(81.861,z,12.81+(j%3)*1.43,j%2?0:2)
   }
 }
 finish=0
 // The low south-west hall is visible behind the main roof from the
 // athletic field. It fronts the southern square with portholes, a row of
 // reverse-battered buttresses, open passages and square lantern posts.
 const A=-108.6,B=-34.9
 finish=4
 box('#cac4b9',-114.7,.058,11.02,53.93,.116,129)
 box('#c8c1b3',-145.41,.058,9.16,7.47,.116,101.01)
 box('#cac3b7',-82.96,.057,18,10.1,.114,85)
 for(const k of [-1,1])for(let i=0;i<3;i++){
   const x=-98.5-i*16.51,z=27+22*k
   box('#aaa89a',x,.143,z,1.88,.104,1.88,7)
   shape(new T.CylinderGeometry(.138,.232,6.73,8),'#888b88',x,3.51,z)
   box('#6b7171',x,7.21,z,1.62,.539,.54,7)
   box('#f4efd1',x,7,z,1.49,.179,.523,7)
 }
 finish=0
 box('#dcd8d0',A,4.04,B,61.2,8.02,48.1)
 solid(A,B,61.2,48.1,8.05)
 box('#f5f4ee',A,14.13,B-.32,58.6,12.25,43.42)
 solid(A,B-.32,58.6,43.42,20.31,8)
 box('#b8b1a7',-71,4.52,-30.9,22.21,9.07,25)
 solid(-71,-30.9,22.21,25,9.1)
 box('#ebede9',-69,11.09,-28.98,22.85,4.09,18.47)
 solid(-69,-28.98,22.85,18.47,13.14,9)
 const arch=(u,v,h=0)=>[A+u,20.1+3.24*(1-(v/29)**2)+.92*(1-(u/33)**2)+h,B+v]
 finish=2
 grid('#b8c3ca',12,20,(u,v)=>arch(68*u-34,57*v-28.5))
 for(const f of [-1,1]){
   grid('#747e84',20,1,(u,v)=>arch(f*34,57*u-28.5,-.42*v))
   grid('#78858d',16,1,(u,v)=>arch(68*u-34,f*28.5,-.42*v))
 }
 grid('#c0c1bb',8,14,(u,v)=>arch(68*u-34,57*v-28.5,-.397))
 surface('#8a9aa4',q=>{
   for(let k=-38;k<=38;k++){
     const a=k*.88
     for(let j=0;j<10;j++){
       const z=j*5.7-28.5
       q(arch(a,z,.048),arch(a,z+5.7,.048),arch(a+.067,z+5.7,.048),arch(a+.067,z,.048))
     }
   }
 })
 // Two smaller domed petals on the annex run at right angles to the
 // main pair. Each has a straight-seamed skin and a tapered grey fascia.
 for(const f of [-1,1]){
   const hl=(u,v,h=0)=>{
     const x=(u-.5)*62,r=Math.max(0,1-(x/31)**2)
     return arch(x,f*(12.48+12*(v*2-1)*r),h+3.47*r)
   }
   grid('#b9c4c9',20,8,(u,v)=>hl(u,v))
   grid('#6c818d',20,1,(u,v)=>hl(u,1,-3.47*v*(1-(2*u-1)**2)))
   grid('#516772',20,1,(u,v)=>hl(u,0,-3.47*v*(1-(2*u-1)**2)))
   grid('#60747d',18,2,(u,v)=>arch((u-.5)*62,f*v*(.48+12*(2*u-1)**2),.151))
   surface('#97a4aa',q=>{
     for(let j=1;j<42;j++)for(let i=0;i<4;i++){
       const a=j/42,b=a+.00141
       q(hl(a,i/4,.045),hl(a,(i+1)/4,.045),hl(b,(i+1)/4,.045),hl(b,i/4,.045))
     }
   })
   finish=1
   box('#5e8994',A+f*29.39,14.87,B,.39,9.68,35.48)
   finish=2
   for(let j=-9;j<=9;j++)box(alum,A+f*29.61,14.87,B+j*1.88,.23,9.7,.13)
   for(const h of [10.18,12.44,15.2,17.82,19.55])box(white,A+f*29.65,h,B,.27,.21,36.11)
   finish=0
   box('#dad5cc',A,7.9,B+f*22.2,63.31,1.86,16.74)
   box(marble,A,8.99,B+f*22.22,63.78,.45,17.04)
   solid(A,B+f*22.2,63.31,16.74,9.2,6.97)
   for(let j=-5;j<=5;j++){
     const x=A+5.6*j
     finish=1
     box('#34474b',x,3.31,B+f*24.13,5.31,5.93,.27)
     finish=2
     for(const u of [-1,0,1])box('#8e9a9d',x+u*1.38,3.22,B+f*24.32,.083,5.78,.11)
     for(let h of [3.87,5.89])box('#a4adb0',x,h,B+f*24.32,5.39,.124,.13)
     box('#a9b4b7',x,10.16,B+f*30.22,.084,1.89,.08)
     finish=0
     box('#e5dfd4',x-2.74,5.6,B+f*29.66,.88,11.15,1.52)
     solid(x-2.74,B+f*29.66,.88,1.52,7.01)
     finish=7
     box('#5c6768',x-2.74,11.53,B+f*29.66,.81,.83,.83)
     finish=15
     box('#d6dace',x-2.74,11.53,B+f*30.085,.56,.53,.043)
   }
   finish=2
   for(const h of [9.69,10.17,10.67])box('#c5cdcb',A-.7,h,B+f*30.22,60.61,.102,.131)
   for(let j=-2;j<=2;j++){
     const x=A+j*5.79
     finish=1
     box('#426478',x,13.03,B+f*21.84,4.02,7.55,.42)
     finish=2
     for(const h of [12.02,14.6])box(alum,x,h,B+f*22.19,4.14,.108,.193)
     box(alum,x,13.02,B+f*22.23,.12,7.42,.23)
     finish=0
     box('#eeede7',x-2.52,14.65,B+f*23.28,1.77,12.36,1.84,f*.37)
     for(let i=0;i<3;i++)box('#b1b8b5',x-2.52,11.54+3.21*i,B+f*(23.16+1.29*i),1.78,.066,.23)
     spi(x-2.52,B+f*26.15,20.63,6.04,.28)
   }
   for(const u of [-1,1])for(let j=0;j<4;j++){
     const x=A+u*(16.69+j*3.24)
     finish=1
     shape(new T.CylinderGeometry(.927,.927,.39,18),'#29445c',x,15.72,B+f*21.85,1,1,1,pi/2)
     box('#406678',x,11.25,B+f*21.74,1.89,3.72,.4)
     finish=2
     shape(new T.TorusGeometry(.936,.106,4,18),'#627386',x,15.72,B+f*22.09)
     box(alum,x,12.05,B+f*22.01,1.92,.101,.132)
   }
 }
 for(let k=0;k<3;k++){
   finish=1
   const radius=3.11,x=A+(k-1)*15.2
   shape(new T.CylinderGeometry(radius,radius,.33,28),'#3a6069',x,14.51,B-21.97,1,1,1,pi/2)
   finish=2
   shape(new T.TorusGeometry(radius,.22,5,28),alum,x,14.51,B-22.17)
   box(white,x,14.51,B-22.19,6.08,.097,.17)
   box(white,x,14.51,B-22.19,.097,6.08,.17)
 }
 const mesh=new T.Mesh(mergeGeometries(pieces),venueFinish())
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 return root
}
