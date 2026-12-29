import * as T from 'three'

// West of the main avenue. The eastern portal is centred on the fast-travel
// approach. Roof and façade dimensions are estimated from the 2016 PE photo.
export function swim(scene,wall,trees){
 const site=new T.Group(),X=633,Z=1154
 site.name='翱翔游泳馆';site.position.set(X,0,Z);scene.add(site)
 const pi=Math.PI,tau=pi*2,p=(...a)=>new T.Vector3(...a)
 let seed=1967
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(.5,.5,1,10),ball=new T.SphereGeometry(.5,9,6)
 const o=new T.Object3D(),up=p(0,1,0),sets=new Map()
 const stone=new T.MeshLambertMaterial(),glazing=new T.MeshLambertMaterial(),leaf=new T.MeshLambertMaterial()
 function shape(g,c,x,y,z,w,h,d,a=0,m=stone){
   const id=g.id+'-'+m.id
   if(!sets.has(id))sets.set(id,{g,m,items:[]})
   o.position.set(x,y,z);o.scale.set(w,h,d)
   if(typeof a==='number')o.rotation.set(0,a,0);else o.quaternion.copy(a)
   o.updateMatrix();sets.get(id).items.push([o.matrix.clone(),new T.Color(c)])
 }
 const box=(...a)=>shape(cube,...a)
 const pole=(c,x,y,z,d,h)=>shape(pipe,c,x,y,z,d,h,d)
 function bar(c,a,b,w){
   const l=p(...a),r=p(...b),v=r.clone().sub(l),s=l.lerp(r,.5)
   shape(pipe,c,s.x,s.y,s.z,w,v.length(),w,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 const grit=new T.DataTexture(Uint8Array.from({length:256*256},()=>rand()*256),256,256,T.RedFormat)
 grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.generateMipmaps=true;grit.magFilter=T.LinearFilter
 grit.minFilter=T.LinearMipmapLinearFilter;grit.needsUpdate=true
 function finish(m,type){
   m.customProgramCacheKey=()=> 'swimming-'+type
   m.onBeforeCompile=s=>{
     s.uniforms.grit={value:grit}
     const io='varying vec3 poolP;\n'
     s.vertexShader=io+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       poolP=transformed;
       #ifdef USE_INSTANCING
         poolP=(instanceMatrix*vec4(transformed,1.)).xyz;
       #endif
     `)
     const detail=`
       vec3 P=poolP;
       vec3 W=inverseTransformDirection(normal,viewMatrix);
       vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
       vec3 R=reflect(-V,W);
       vec2 q=abs(W.y)>.82?P.xz:vec2(abs(W.x)>.71?P.z:P.x,P.y);
       float noiseHigh=grainAt(q*31.),noiseLow=grainAt(q*.722);
       float sunLevel=1.;
       #ifdef USE_FOG
         sunLevel=fogColor.g<.17?.14:(fogColor.r>.91?.63:1.);
       #endif
     `
     const layers={
       roof:`
         vec2 planeR=P.xz/vec2(50.,38.75);
         float dist=length(planeR);
         vec2 coords=vec2(atan(planeR.x,planeR.y)*19.098593,dist*14.);
         float tiles=grainAt(floor(coords)+.5);
         float seam=max(stitch(coords.x,.024),stitch(coords.y,.031));
         float highlight=max(stitch(coords.x-.031,.019),stitch(coords.y-.043,.022));
         float fleck=grainAt(vec2(atan(R.x,R.z)*28.,R.y*34.))*.7+grainAt(R.xz*83.)*.3;
         vec3 sky=mix(vec3(.53,.681,.789),vec3(.245,.419,.616),smoothstep(.04,.7,R.y));
         sky+=vec3(.144,.14,.122)*smoothstep(.44,.85,fleck);
         float spec=pow(max(0.,dot(R,normalize(vec3(.54,.69,-.59)))),24.);
         vec3 reflected=mix(sky,vec3(1.13,1.038,.881),spec);
         outgoingLight=outgoingLight*(.656+.16*tiles+.101*noiseHigh)+sunLevel*(reflected*.29);
         outgoingLight*=1.+(.171*highlight-.42*seam)*smoothstep(.04,.24,dist);
       `,
       wall:`
         float seams=max(stitch(q.x*.834,.005),stitch(q.y/.816,.006));
         outgoingLight*=.791+.155*noiseHigh+.109*noiseLow+.124*grainAt(q*5.);
         outgoingLight*=1.-.136*seams;
         float reveal=smoothstep(.0,1.44,P.y)*.15+.85;
         float soffit=smoothstep(6.,11.,P.y)*clamp(1.-abs(W.y),.0,1.);
         outgoingLight*=reveal*(1.-.42*soffit);
       `,
       hedge:`
         float r=.43*noiseHigh+.38*grainAt(q*12.)+.19*grainAt(q*6.1);
         outgoingLight*=vec3(.243,.292,.205)+vec3(1.823,1.427,1.264)*r*r;
         outgoingLight*=.44+.65*smoothstep(.0,.74,P.y);
       `,
       glass:`
         vec2 uv=vec2(atan(R.x,R.z),R.y);
         float shade=grainAt(floor(q*vec2(.71,.33)));
         vec3 sky=mix(vec3(.486,.612,.773),vec3(.168,.284,.443),smoothstep(.0,.55,R.y));
         float threshold=grainAt(uv*106.)*.138+grainAt(vec2(uv.x*18.,.2))*.27-.11;
         vec3 reflectColour=mix(vec3(.03,.068,.035),sky,smoothstep(threshold-.04,threshold+.019,uv.y+P.y*.011));
         outgoingLight=.122*outgoingLight+(.26*reflectColour+.59*diffuseColor.rgb)*sunLevel;
         outgoingLight*=.75+shade*.32;
         if(sunLevel<.32)outgoingLight+=vec3(.91,.65,.36)*(.2+.45*shade);
       `
     }
     s.fragmentShader=io+`
       uniform sampler2D grit;
       float grainAt(vec2 uv){return texture2D(grit,uv/256.).r;}
       float stitch(float x,float thickness){
         float span=fwidth(x)*.54+.001;
         return 1.-smoothstep(thickness-span,thickness+span,abs(fract(x+.5)-.5));
       }
     `+s.fragmentShader.replace('#include <opaque_fragment>',detail+layers[type]+'\n#include <opaque_fragment>')
   }
   return m
 }
 finish(stone,'wall');finish(glazing,'glass');finish(leaf,'hedge')
 // The shallow dome uses the same profile for shading and landing heights.
 const heightScale=.856
 site.scale.y=heightScale
 const rx=50,rz=38.75,eave=10.88,depth=13.352
 const roofHeight=t=>eave+depth*Math.max(0,1-t*t)**.842

 // A joint strip shares the same vertices as the raised dome. Its folded
 // edge survives the offline export, where the WebGL shader is absent.
 const pos=[0,roofHeight(0),0],ids=[],n=120,panels=[]
 const roofPoint=(a,r,dy=.044)=>[r*rx*Math.sin(a),roofHeight(r)+dy,r*rz*Math.cos(a)]
 const strip=(a,b,c,d)=>panels.push(...a,...b,...c,...a,...c,...d)
 for(let i=1;i<=28;i++){
   let t=i/28
   for(let j=0;j<n;j++){
     const a=tau*j/n,x=rx*Math.sin(a),z=rz*Math.cos(a)
     const u=1+(i-1)*n+j,v=1+(i-1)*n+(j+1)%n
     pos.push(x*t,roofHeight(t),z*t)
     if(i>=4&&(i%2===0||j%2===0)){
       const delta=.00168/Math.max(.52,t),lo=t-1/28
       strip(roofPoint(a,lo),roofPoint(a+delta,lo),roofPoint(a+delta,t),roofPoint(a,t))
     }
     if(i%2===0&&i>2){
       const b=a+tau/n
       strip(roofPoint(a,t-.00164,.048),roofPoint(a,t,.051),
             roofPoint(b,t,.051),roofPoint(b,t-.00164,.048))
     }
     if(i===1)ids.push(0,u,v)
     else ids.push(u-n,u,v,v,v-n,u-n)
     if(i===28){
       const x2=rx*Math.sin(a+tau/n),z2=rz*Math.cos(a+tau/n)
       const angle=Math.atan2(z-z2,x2-x)
       box('#898b8d',(x+x2)*.5,eave-.152,(z+z2)*.5,Math.hypot(x2-x,z2-z)+.052,.331,.26,angle)
       box('#d0cec6',(x+x2)*.5,eave-.247,(z+z2)*.5,Math.hypot(x2-x,z2-z)+.044,.072,.328,angle)
     }
   }
 }
 const skin=new T.BufferGeometry()
 skin.setAttribute('position',new T.Float32BufferAttribute(pos,3));skin.setIndex(ids);skin.computeVertexNormals()
 const crown=new T.Mesh(skin,finish(new T.MeshLambertMaterial({color:'#c1cbd1'}),'roof'))
 crown.castShadow=crown.receiveShadow=true;site.add(crown)
 const frame=new T.BufferGeometry()
 frame.setAttribute('position',new T.Float32BufferAttribute(panels,3))
 frame.computeVertexNormals()
 const flashing=new T.Mesh(frame,new T.MeshLambertMaterial({color:'#7a858c',side:T.DoubleSide}))
 flashing.castShadow=false;flashing.receiveShadow=true;site.add(flashing)
 const underside=new T.Mesh(new T.CylinderGeometry(1,1,.281,n),new T.MeshLambertMaterial({color:'#bab7b1'}))
 underside.position.y=eave-.161;underside.scale.set(rx,1,rz)
 underside.receiveShadow=underside.castShadow=true;site.add(underside)
 const zinc='#d3d6d6',trim='#8f9599',grey='#a9a7a1',dark='#38444b',white='#dddbd6'
 // Portal faces east. Cut a chord out of the glazed ellipse to form a
 // straight bank of doors, with one broad stone pier on either side.
 const rxWall=42.1,rzWall=32.446,front=39.731
 const angle=Math.acos(front/rxWall),half=rzWall*Math.sin(angle),count=28
 const rim=t=>[rxWall*Math.cos(t),rzWall*Math.sin(t)]
 for(let i=0;i<count;i++){
   const [x,z]=rim(angle+(tau-2*angle)*i/count)
   const [u,v]=rim(angle+(tau-2*angle)*(i+1)/count)
   const L=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x),cs=Math.cos(a),sn=Math.sin(a)
   function lay(c,across,y,depth,w,h,d,m){
     box(c,(x+u)*.5+across*cs-depth*sn,y,(z+v)*.5-across*sn-depth*cs,w,h,d,a,m)
   }
   lay('#223544',0,5.33,-.39,L+.131,10.65,.29)
   lay('#475968',0,5.36,-.198,L-.169,9.922,.15,glazing)
   lay(grey,0,.433,.061,L+.169,.866,.563)
   lay(grey,0,6.259,.038,L+.186,.952,.437)
   lay(trim,0,10.07,.049,L+.191,1.18,.4)
   const span=i%4===2?1.672:.94
   lay('#aca99e',-L/2,5.243,.193,span,10.482,1.03)
   lay('#c4c0b7',-L/2+.084,5.27,.684,span*.821,10.461,.175)
   for(let j=-1;j<=1;j++)lay('#9ca9a6',j*L*.247,5.148,-.033,.069,9.248,.173)
   for(let h of [1.817,4.621,7.642,8.931])lay(trim,0,h,-.029,L,.079,.179)
   for(const h of [1.21,3.71,6.77,9.33])
     lay('#9ca099',-L/2+.081,h,.803,span*.817,.059,.086)
   // Banks of lower ventilators and raised mullions in the sheltered
   // western glass, facing the outdoor pool.
   if(i>=9&&i<=18){
     lay('#54686f',0,2.17,.087,L-.94,2.33,.239,glazing)
     for(const h of [1.42,1.91,2.41,2.89])lay('#9ea8a6',0,h,.267,L-1.19,.082,.141)
   }
   if(i%2===0){
     const l=(x+u)/2-sn*.48,k=(z+v)/2-cs*.48
     pole(zinc,l,4.933,k,.163,9.862)
     bar(zinc,[l,9.86,k],[l-2.707*sn,10.464,k-2.707*cs],.18)
     pole(zinc,l-2.707*sn,10.47,k-2.707*cs,.209,.291)
   }
 }
 for(let z=-32;z<=32;z+=4){
   let extent=Math.min(front,rxWall*Math.sqrt(1-(z/rzWall)**2)),back=rxWall*Math.sqrt(1-(z/rzWall)**2)
   wall(X+(extent-back)/2,Z+z,extent+back,4.06,10.71*heightScale)
 }
 for(let z=-36;z<=36;z+=6){
   const span=rx*Math.sqrt(1-(z/rz)**2)
   for(let x=-span+3;x<span;x+=6){
     const w=Math.min(6.051,span-x+3)
     const h=roofHeight(Math.hypot(x/rx,z/rz))
     wall(X+x-3+w/2,Z+z,w,6.051,h*heightScale,10.46*heightScale)
   }
 }
 // A straighter service strip running along the north boundary reads
 // as a pale metal band outside the darker glazed clerestory in plan.
 const longBay=34.51
 box('#aaa9a2',0,4.97,-27.52,69.02,9.94,14.82)
 wall(X,Z-27.52,69.02,14.82,10.53*heightScale)
 box('#516f7c',0,6.36,-35.03,68.61,6.41,.211,0,glazing)
 for(let i=-14;i<=14;i++){
   const x=i*2.366
   box('#a5b2b1',x,6.39,-35.23,.131,6.51,.232)
   if(i%4===0){
     box('#cbc8bc',x,5.28,-35.36,.682,10.58,.768)
     box('#aaa9a0',x,.727,-35.44,.853,1.37,.889)
   }
 }
 for(let y of [3.19,4.72,6.89,8.93])box('#b8c1bf',0,y,-35.18,69.05,.141,.228)
 box('#9a9e9d',0,10.18,-32.44,72.68,.441,8.57)
 box('#c9d0d1',0,10.57,-33.11,73.12,.349,7.33)
 for(let i=-17;i<=17;i++)box('#839398',i*2.078,10.779,-33.12,.079,.085,7.36)
 box('#788385',0,10.33,-36.81,73.19,.354,.13)
 for(let s of [-1,1]){
   const x=s*longBay
   box('#57707a',x+s*.117,5.04,-27.64,.227,8.63,12.14,0,glazing)
   for(let j=0;j<5;j++)box('#b8beba',x+s*.277,5.14,-22.61-j*2.66,.193,8.81,.139)
   for(let h of [2.71,5.74,8.91])box('#a3a8a6',x+s*.316,h,-27.71,.157,.15,13.1)
   box('#354450',s*13.94,1.82,-35.13,6.36,3.51,.241,0,glazing)
   box('#afb8b4',s*13.94,3.71,-35.96,7.96,.267,2.21)
   for(let j=-2;j<=2;j++)box('#9ea5a4',s*13.94+j*1.47,1.83,-35.31,.086,3.52,.16)
 }
 // The public entrance, railing, granite stairs and gold vertical lettering.
 box('#323e43',front,5.28,0,.337,10.56,half*2)
 for(let i=-5;i<=5;i++){
   const z=i*1.52
   box('#335065',front+.193,5.114,z,.118,9.71,1.455,0,glazing)
   box(trim,front+.275,5.161,z+.753,.065,9.617,.082)
   if(Math.abs(i)<4){
     box('#232c32',front+.337,2.164,z,.29,3.106,1.552)
     box('#314143',front+.501,2.124,z,.079,2.931,1.429,0,glazing)
     pole('#bfa970',front+.625,2.122,z-.509,.045,.689)
   }
 }
 for(let h of [4.918,6.588,7.511,9.817])box(trim,front+.321,h,0,.17,.098,half*2)
 box(grey,front+.362,6.264,0,.33,.914,half*2)
 box('#1f1d1b',front+.503,4.23,0,.39,1.009,9.911)
 box('#989c9d',front+.649,5.682,0,1.601,.291,10.581)
 box('#666863',front+.694,6.039,0,1.052,.498,9.797)
 for(let i=-16;i<=16;i++)box('#c7c0b2',front+1.245,5.682,i*.299,.16,1.125,.098)
 for(let i=0;i<5;i++){
   box('#9c9e9d',41.64+i*.343,.391-i*.072,1.9,3.763,.759-i*.144,21.06)
   box('#bec0bc',43.479+i*.343,.771-.144*i,1.9,.149,.061,21.11)
   wall(X+41.64+i*.343,Z+1.9,3.763,21.06,(.784-.144*i)*heightScale)
 }
 for(let s of [-1,1]){
   box('#b8b3a4',front+.493,5.369,s*(half-.486),1.57,10.738,2.89)
   box('#8d877e',front+1.268,.758,s*(half-.486),.159,1.514,2.95)
   for(let h of [1.09,1.58])bar(zinc,[42.63,h,s*6.313],[46.018,h-.647,s*6.313],.061)
   for(let j=0;j<=4;j++)pole(trim,42.63+j*.847,1.098-j*.152,s*6.313,.06,1.026)
 }
 function sign(content,x,y,z,w,h,vertical){
   const c=document.createElement('canvas');c.width=vertical?192:1596;c.height=vertical?972:121
   const g=c.getContext('2d')
   g.font=vertical?'bold 147px serif':'bold 96px sans-serif'
   g.textAlign='center';g.fillStyle=vertical?'#e3a342':'#ff4630';g.shadowColor=vertical?'#5b3108':'#fa1b00';g.shadowBlur=vertical?4:14;g.shadowOffsetY=vertical?6:0
   if(vertical)[...content].forEach((v,i)=>g.fillText(v,96,i*195+146))
   else g.fillText(content,798,92,1583)
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   const m=vertical?new T.MeshLambertMaterial({map:t,alphaTest:.22,emissive:'#6b3303'}):new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})
   const o=new T.Mesh(new T.PlaneGeometry(w,h),m)
   o.rotation.y=pi*.5;o.position.set(x,y,z);site.add(o)
 }
 sign('翱翔游泳馆',front+1.316,5.77,-half+.487,1.443,7.705,true)
 sign('欢迎来到翱翔游泳馆',front+.71,4.228,0,9.479,.807,false)
 for(let i=-3;i<=3;i++){
   const z=i*1.52
   box('#9eafa9',front+.586,1.06,z,.098,.309,1.398)
   box('#c9d5cc',front+.613,2.15,z,.046,.078,1.453)
   box('#8e9996',front+.558,3.54,z,.121,.072,1.442)
   box('#c9c6bf',front+.652,2.2,z+.74,.124,2.833,.079)
 }
 for(let s of [-1,1]){
   // Recessed light rings and segmented drainage grate at the head of
   // the steps. Keep the paved approach level with the adjacent footway.
   for(let i=0;i<3;i++){
     const z=s*(2.22+3.63*i)
     pole('#626b70',43.37,10.523,z,.389,.139)
     pole('#efe9d3',43.37,10.447,z,.261,.056)
   }
   for(let i=0;i<10;i++)box('#747874',46.71,.101,s*(.48+i*.943),.359,.042,.829)
   for(let i=0;i<6;i++)box('#b8b9b2',46.31+1.743*i,.088,s*7.09,.081,.055,11.02)
   box('#8c918f',47,.078,s*12.37,14.23,.045,.198)
 }
 // Recessed pavers, alternating curb stones and clipped shrubs.
 box('#b1afa8',41.123,.007,0,38.35,.072,91.192)
 box('#adaa9f',-14.22,.005,-38.221,74.734,.066,14.73)
 box('#c0bcb5',55.12,.003,-.102,13.003,.029,90.54)
 for(let i=0;i<39;i++){
   const tint=i<10?(i%2?'#363633':'#dbb033'):'#858781'
   box(tint,60.257,.097,-44.417+i*2.317,.263,.202,2.298)
   if(i<23)box(i%2?'#e0b337':'#333331',59.44-1.603*i,.098,-45.483,1.597,.202,.264)
 }
 for(let i=0;i<42;i++)box('#787770',54.207,.047,-44.432+i*2.151,11.73,.009,.02)
 function tree(x,z,h,style=0){trees.push({x:X+x,z:Z+z,h,style})}
 function hedge(x,z,w,d,h,c){
   box('#77786b',x,.126,z,w+.123,.181,d+.12)
   box(c,x,.154+.471*h,z,w,h,d,0,leaf)
   for(let j=0;j<Math.ceil(1.5*(w+d));j++){
     const px=x+(rand()-.5)*(w-.61),pz=z+(rand()-.5)*(d-.61)
     shape(ball,c,px,.128+h*.894,pz,.74+rand()*.53,.29+h*.29,.74+rand()*.53,0,leaf)
   }
 }
 for(let s of [-1,1]){
   box('#607032',41.49,.118,s*27.3,25.019,.168,24.221,0,leaf)
   hedge(54.177,s*27.306,1.188,24.539,.832,'#84951c')
   hedge(41.644,s*39.41,26.18,1.063,.865,'#375022')
   hedge(52.143,s*27.592,1.786,23.712,1.34,'#446020')
   hedge(41.388,s*15.373,25.641,1.578,1.181,'#354a21')
   hedge(42.897,s*33.636,7.172,5.161,.974,'#4a6022')
   tree(42.57,s*21.434,7.619)
   tree(47.668,s*27.985,7.778)
   tree(46.239,s*31.639,6.429)
   tree(37.721,s*32.028,9.84)
   tree(38.56,s*24.822,9.487)
   tree(35.611,s*39.566,11.678,3)
   tree(22.037,s*39.035,11.137)
   if(s===1)tree(54.955,s*12.314,6.873)
   tree(51.269,s*40.837,7.911,3)
   for(let i=0;i<6;i++)tree(-45+8.421*i,s*40.533,8.112+3.011*rand())
   for(let i=0;i<3;i++){
     const x=51.171+i*1.811,z=s*(10.821+.27*i)
     pole('#565a51',x,.322,z,.732,.656)
     pole('#494846',x,.672,z,.815,.151)
     shape(ball,'#4e7520',x,.81,z,1.094,.796,1.094,0,leaf)
   }
   const x=51.55,z=44.983*s
   pole('#3e403e',x,3.397,z,.13,6.794)
   bar('#3e403e',[x,6.556,z],[x-.032,6.918,z+.998*s],.098)
   box('#363737',x,6.905,z+s*1.136,.255,.147,.636)
   box('#f1e8d0',x,6.826,z+s*1.136,.219,.037,.481)
   box('#585953',x+2.077,.416,z,.567,.849,.771)
   box('#222620',x+2.077,.826,z,.586,.147,.784)
   box('#6d6d66',x+2.077,.972,z,.654,.129,.841)
 }
 // Parked bicycles under the eaves, with paired spoke wheels.
 const wheel=new T.TorusGeometry(.341,.032,6,22),spin=new T.Quaternion().setFromAxisAngle(up,pi/2)
 for(let j=0;j<5;j++){
   const x=47.384+j*1.071,z=8.012+j*.423
   const c=['#788178','#923b31','#4094ba','#cba739','#344462'][j]
   for(let s of [-1,1]){
     const center=z+s*.636
     shape(wheel,'#292b28',x,.381,center,1,1,1,spin)
     for(let k=0;k<6;k++){
       const dy=.318*Math.cos(pi*k/6),dz=.318*Math.sin(pi*k/6)
       bar('#b7b8b8',[x,.39-dy,center-dz],[x,.39+dy,center+dz],.009)
     }
   }
   for(let [[a,b],[d,e]]of [[[.636,.39],[.18,.862]],[[.18,.862],[-.469,.843]],[[-.636,.39],[-.411,1.071]],[[.636,.39],[0,.36]],[[.219,.953],[0,.36]],[[0,.36],[-.469,.843]]]){
     bar(c,[x,b,z+a],[x,e,z+d],.045)
   }
   box('#242729',x,.97,z+.232,.199,.085,.288)
   box('#434745',x,1.072,z-.414,.489,.063,.079)
 }
 for(const {g,m,items} of sets.values()){
   const obj=new T.InstancedMesh(g,m,items.length)
   items.forEach(([matrix,c],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,c)})
   obj.receiveShadow=true;obj.castShadow=m!==glazing;obj.computeBoundingSphere();site.add(obj)
 }
}
