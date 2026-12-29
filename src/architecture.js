// He Zun on the axis. The four ornament panels use a single sculpted
// quarter, mirrored across the vertical crest of the mask.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const pi=Math.PI,TAU=pi*2,H=14.27
const profile=[
 [0,3.53],[.12,3.536],[.7,3.468],[.79,3.478],[.86,3.51],[.91,3.46],
 [.96,3.16],[1.04,3.08],[1.13,3.04],[1.2,2.945],[1.28,2.907],
 [2.02,2.77],[2.91,2.689],[3.31,2.72],[3.48,2.78],[3.58,2.91],
 [3.61,3.14],[3.7,3.22],[3.82,3.199],[4.03,3.119],[4.12,3.171],
 [5.33,3.252],[6.39,3.158],[7.17,3.026],[7.51,2.904],[7.66,2.90],
 [7.73,2.796],[7.86,2.780],[7.96,2.897],[8.14,2.893],[8.86,2.928],
 [9.33,2.99],[9.46,3.075],[9.52,3.02],[10.1,3.082],[10.86,3.211],
 [11.51,3.445],[12.14,3.775],[12.65,4.177],[13.06,4.682],[13.41,4.922],
 [13.78,5.036],[13.911,5.079],[14.19,5.079],[14.27,5.046]
]
function radius(y){
 let j=1
 while(j<profile.length-1&&profile[j][0]<y)j++
 const [h,a]=profile[j-1],[k,b]=profile[j]
 return a+(b-a)*(y-h)/(k-h)
}
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const fract=x=>x-Math.floor(x)
const blend=(a,b,t)=>a+(b-a)*t
function hash(x,y){return fract(Math.sin(x*127.1+y*311.7)*43758.55)}
function noise(x,y){
 let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
 u*=u*(3-2*u);v*=v*(3-2*v)
 return blend(blend(hash(a,b),hash(a+1,b),u),blend(hash(a,b+1),hash(a+1,b+1),u),v)
}
function canvas(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h;return c
}
function relief(){
 const W=416,N=768,c=canvas(W,N),a=c.getContext('2d',{willReadFrequently:true})
 // Grayscale height field. Layer the shoulder, eyes, eyebrows, horns and
 // lower jaw as broad bevels rather than applying an image of the carving.
 a.fillStyle='black';a.fillRect(0,0,W,N);a.lineJoin='round';a.lineCap='round'
 a.translate(W/2,N);a.scale(W/8,-N/H)
 function puff(x,y,w,h,q=1,angle=0){
   a.save();a.translate(x,y);a.rotate(angle);a.scale(w,h)
   const grad=a.createRadialGradient(0,0,0,0,0,1)
   for(const [u,f] of [[0,1],[.41,.92],[.67,.72],[.89,.32],[1,0]])grad.addColorStop(u,'rgba(255,255,255,'+q*f+')')
   a.beginPath();a.arc(0,0,1,0,TAU);a.fillStyle=grad;a.fill();a.restore()
 }
 function raised(path,width,q=1){
   const p=new Path2D(path)
   for(let i=8;i>0;i--){
     const h=Math.sqrt(1-(i-1)*(i-1)/64)
     a.lineWidth=width*i/8;a.strokeStyle='rgba(255,255,255,'+q*h*.43+')';a.stroke(p)
   }
 }
 function cut(path,d=.052){
   a.lineWidth=d;a.strokeStyle='rgba(0,0,0,.82)';a.stroke(new Path2D(path))
 }
 for(const side of [-1,1]){
   a.save();a.scale(side,1)
   // Foot ring: rectangular spirals and paired animal heads.
   raised('M.16 1.19 H3.82',.121)
   raised('M.25 3.39 H3.81',.106)
   raised('M.58 1.49 C.53 1.84 .87 1.94 1.37 1.8 C1.84 1.71 1.82 1.35 1.47 1.31 H.91',.246,.72)
   raised('M.56 2.26 C.47 2.95 1.04 3.17 1.61 2.98 C2.08 2.83 2.05 2.38 1.64 2.34 C1.35 2.28 1.28 2.54 1.47 2.62',.46,.86)
   raised('M.69 2.01 H1.05',.25)
   raised('M1.95 1.36 C2.34 1.79 2.24 2.38 2.33 2.78 Q2.37 3.04 2.82 3.03 H3.68',.177,.86)
   raised('M2.83 2.53 V2.14 Q2.83 1.69 3.3 1.73 H3.71 V2.54 H3.31',.25,.72)
   for(let i=0;i<8;i++)raised('M'+(.43+i*.43)+' 3.97v-.1',.11,.47)
   // Bronze mask in the central band: hooked eyebrows and an inset pupil.
   puff(1.47,5.555,1.42,1.12,.46)
   raised('M.23 5.91 Q.53 5.38 1.12 5.77 C1.66 6.11 2.25 5.98 2.44 5.39 Q2.6 4.87 3.06 5.05 L3.67 5.32',.276,.91)
   raised('M.27 4.0 C.73 3.72 1.1 4.05 1.2 4.43 C1.37 5.01 1.76 4.66 2.14 4.89 Q2.41 5.13 2.32 5.47',.254)
   puff(1.39,5.27,.659,.548,.95,-.13)
   cut('M.76 5.37 C.72 4.86 1.45 4.56 1.96 5.07 C2.3 5.5 1.74 5.93 1.18 5.77 Q.81 5.69 .76 5.37',.081)
   puff(1.367,5.29,.51,.386,1)
   raised('M.29 4.4 Q.37 4.69 .68 4.47 C.97 4.18 .58 4.04 .37 4.14',.246)
   raised('M2.45 4.01 C1.81 4.42 2.45 4.82 2.84 4.6 L3.33 4.23 L3.71 4.33',.34)
   raised('M.52 6.02 C1.07 6.58 .99 7.16 1.7 7.37 Q2.49 7.63 3.06 7.14 L3.56 7.29',.53,.9)
   raised('M1.07 5.96 C1.57 6.01 1.87 6.34 2.19 6.74 C2.39 6.91 2.6 6.73 2.45 6.43 Q2.19 6.14 1.92 6.11',.41,.94)
   puff(2.985,6.12,.7,.59,.85)
   raised('M3.53 6.72 C2.99 7.43 2.44 6.39 3.39 6.2 L3.51 5.8',.31,.79)
   // Narrow dragon band at the neck.
   for(let i=0;i<2;i++){
     a.save();a.translate(i*1.8,0)
     raised('M.26 8.23 L.51 8.51 L.39 8.88 C.39 9.24 1.23 9.21 1.44 8.89 L1.56 8.57 L1.24 8.18 L1.19 8.45',.27,.9)
     puff(.886,8.635,.33,.296,.94)
     raised('M.24 8.17 H.68',.131)
     a.restore()
   }
   // Upper trumpet: long leaf-shaped ridges and coiled interior scrolls.
   raised('M1.88 9.59 C1.73 11.31 1.46 12.58 .16 13.48',.203,.87)
   raised('M.21 9.64 C.63 9.69 1.24 9.55 1.21 10 C1.21 10.37 .92 10.45 .71 10.43 C.47 10.43 .46 10.17 .76 10.12',.39,.92)
   raised('M.32 10.77 C1.19 10.5 1.38 11.05 1.18 11.29 C.88 11.69 .62 11.51 .56 11.37',.365,.94)
   raised('M.22 11.74 C.98 11.52 1.33 12.15 .44 12.38',.347,.83)
   raised('M2.24 9.67 Q2.28 11.71 3.49 12.97',.182,.9)
   raised('M3.69 9.76 Q3.05 9.68 2.99 10.04 C2.8 10.44 3.39 10.54 3.46 10.33',.3,.9)
   raised('M3.71 10.88 Q2.62 10.62 3.28 11.57 L3.69 11.84',.284,.87)
   for(let i=0;i<5;i++)puff(2.05-.06*i*i,9.93+i*.581,.157,.145,.86)
   for(let j=0;j<14;j++){
     const x=.1+j*.28
     cut('M'+x+' 7.8v.065',.041)
   }
   a.restore()
 }
 const rgba=a.getImageData(0,0,W,N).data
 const height=(x,y)=>rgba[(clamp(Math.round(y),0,N-1)*W+clamp(Math.round(x),0,W-1))*4]/255
 // Form an aged alloy with oxide deposits concentrated inside cuts and
 // stronger burnishing along raised ridges. The second channel is a bump map.
 const albedo=new Uint8Array(W*N*4),bump=new Uint8Array(W*N*4)
 for(let j=0;j<N;j++)for(let i=0;i<W;i++){
   let k=(j*W+i)*4,t=height(i,j),edge=t*.5+.51*(4*t-height(i+3,j)-height(i-3,j)-height(i,j+3)-height(i,j-3))
   let macro=noise(i*.015,j*.014),dirt=noise(i*.053,j*.052),fine=noise(i*.29,j*.33),grain=hash(i,j)
   let oxidation=clamp((macro*.62+dirt*.39+fine*.34+grain*.15-.58)*2.31-edge*.37)
   let brightness=clamp(.72+.27*grain+.18*dirt+Math.max(-.28,edge*.27),.31,1.36)
   albedo[k]=clamp((146-oxidation*24)*brightness,0,255)
   albedo[k+1]=clamp((125+oxidation*22)*brightness,0,255)
   albedo[k+2]=clamp((104+oxidation*29)*brightness,0,255)
   albedo[k+3]=bump[k+3]=255
   bump[k]=bump[k+1]=bump[k+2]=clamp(25+170*t+23*grain+34*fine,0,255)
 }
 function tex(a,rgb){
   const t=new T.DataTexture(a,W,N,T.RGBAFormat);t.generateMipmaps=true
   t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
   t.anisotropy=4;t.needsUpdate=true;if(rgb)t.colorSpace=T.SRGBColorSpace
   return t
 }
 return {map:tex(albedo,true),bump:tex(bump,false),height:(u,y)=>height(u*W,(1-y/H)*N)}
}
export function bronze(scene){
 const foot=1.65,cx=1511,cz=1220
 const root=new T.Group();root.name='何尊 · 青铜浮雕';root.position.set(cx,0,cz);root.rotation.y=pi*.5;scene.add(root)
 const art=relief()
 const surface=new T.MeshStandardMaterial({color:'#f5f3ed',map:art.map,bumpMap:art.bump,bumpScale:.123,roughness:.56,metalness:.17,side:T.DoubleSide})
 surface.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 viewNormal=inverseTransformDirection(normal,viewMatrix);
     float topLight=smoothstep(-.3,.88,viewNormal.y);
     float edgeShade=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
     outgoingLight+=vec3(.104,.121,.122)*(.33+topLight*.55+edgeShade*.43)*min(1.,.17+outgoingLight.g*6.);
     #include <opaque_fragment>
   `)
 }
 const lod=new T.LOD();root.add(lod)
 function vessel(n,m,distance){
   let pos=[],uv=[],ind=[],M=m+profile.length-2
   let rows=Array.from({length:m+1},(_,i)=>i*H/m).concat(profile.slice(1,-1).map(a=>a[0])).sort((a,b)=>a-b)
   for(let j=0;j<=M;j++)for(let i=0;i<=n;i++){
     let a=i*tauRatio(n),h=rows[j],U=i/n*4+.5
     let ridge=art.height(fract(U),h)
     let r=radius(h)+ridge*(h<8?.365:.296)
     pos.push(Math.sin(a)*r,h+foot,Math.cos(a)*r);uv.push(U,1-h/H)
     if(j<M&&i<n){let k=j*(n+1)+i;ind.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}
   }
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ind);geom.computeVertexNormals()
   const o=new T.Mesh(geom,surface);o.castShadow=o.receiveShadow=true;lod.addLevel(o,distance)
 }
 function tauRatio(n){return TAU/n}
 vessel(384,190,0);vessel(168,96,61);vessel(72,46,145)

 const dark=new T.MeshStandardMaterial({color:'#544736',roughness:.83,side:T.DoubleSide})
 const inner=new T.LatheGeometry([[5.046,H],[4.843,H-.031],[4.774,13.93],[4.626,13.48],[4.173,12.94],[3.596,12.16],[3.092,11.25],[2.755,9.64],[2.521,8.36],[0,8.16]].map(p=>new T.Vector2(...p)),100)
 const hollow=new T.Mesh(inner,dark);hollow.position.y=foot;hollow.receiveShadow=true;root.add(hollow)
 const parts=[]
 function bronzePart(geo,angle=0){
   const g=geo.index?geo.toNonIndexed():geo.clone()
   g.rotateY(angle);let p=g.attributes.position,uv=[]
   for(let j=0;j<p.count;j++)uv.push(Math.atan2(p.getX(j),p.getZ(j))*(2/pi)+.5,1-p.getY(j)/H)
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.translate(0,foot,0)
   parts.push(g)
 }
 for(let h of [.063,.83,1.075,3.544,3.701,3.973,7.588,7.968,9.375,9.553,13.943,14.199]){
   let g=new T.TorusGeometry(radius(h),h<1?.069:.046,6,80)
   g.rotateX(pi/2);g.translate(0,h,0);bronzePart(g)
 }
 // Projecting flanges are cut out of a true, bevelled bronze profile.
 // The three stackable scrolls are not texture decals.
 function blade(poly,a,thickness){
   const contour=new T.Shape(poly.map(([r,y])=>new T.Vector2(-r,y)))
   const g=new T.ExtrudeGeometry(contour,{depth:thickness,bevelThickness:.031,bevelSize:.031,bevelSegments:2,curveSegments:5})
   g.rotateY(pi/2);g.translate(-thickness/2,0,0)
   bronzePart(g,a)
 }
 const lower=[[2.78,.991],[4.177,.991],[4.177,1.246],[3.925,1.326],[3.53,1.716],[3.424,2.445],[3.471,3.378],[3.821,3.599],[2.583,3.599],[2.558,1.704]]
 const central=[[2.76,3.649],[3.806,3.649],[3.809,4.043],[4.011,4.043],[4.011,4.365],[3.792,4.366],[3.791,4.617],[4.019,4.62],[4.018,4.815],[3.681,4.803],[3.643,4.627],[3.387,4.621],[3.387,5.377],[3.648,5.52],[3.902,5.519],[3.912,5.18],[4.127,5.181],[4.111,5.803],[3.679,5.903],[3.432,6.169],[4.221,6.181],[4.22,6.499],[3.866,6.583],[3.791,6.732],[3.982,6.783],[4.156,6.713],[4.148,6.956],[3.645,7.015],[3.747,7.263],[4.254,7.373],[4.251,7.609],[2.735,7.575]]
 const neck=[[2.61,7.994],[3.856,7.994],[3.869,8.351],[3.556,8.328],[3.422,8.454],[3.439,8.802],[3.86,8.801],[3.86,9.168],[3.44,9.168],[3.44,9.372],[2.662,9.415]]
 const horn=[[2.812,9.629],[3.919,9.629],[3.935,10.08],[3.719,10.146],[3.761,10.418],[4.019,10.414],[4.262,9.958],[4.492,10.062],[4.345,10.623],[4.387,11.032],[4.643,11.279],[4.556,11.475],[4.098,11.365],[4.074,11.674],[4.282,11.815],[4.682,11.784],[4.96,11.518],[5.118,11.72],[4.922,12.132],[4.325,12.554],[4.223,12.85],[4.585,12.887],[5.075,12.559],[5.421,12.535],[5.807,12.752],[6.113,12.781],[6.393,12.665],[6.624,12.32],[6.894,12.301],[6.772,12.721],[6.418,13.178],[6.13,13.405],[5.774,13.438],[5.145,13.329],[4.781,13.152],[4.634,13.123],[3.682,12.117],[3.092,10.853]]
 for(let k=0;k<4;k++){
   const a=k*pi/2
   blade(lower,a,.33);blade(central,a,.387);blade(neck,a,.32);blade(horn,a,.298)
   for(let side of [-1,1]){
     const coords=[[.42,6.06,.127],[.54,6.389,.343],[.749,6.855,.496],[1.114,7.238,.359],[1.53,7.319,.291],[1.955,7.203,.221]]
     const path=coords.map(([q,y,d])=>new T.Vector3(Math.sin(q/3.33*side)*(radius(y)+d),y,Math.cos(q/3.33*side)*(radius(y)+d)))
     bronzePart(new T.TubeGeometry(new T.CatmullRomCurve3(path),13,.169,8),a)
   }
 }
 const crests=new T.Mesh(mergeGeometries(parts),surface)
 crests.castShadow=crests.receiveShadow=true;root.add(crests)
 // Tapered dark-grey granite, individual slab seams and gilded inscription.
 const baseTexture=canvas(768,256),a=baseTexture.getContext('2d')
 const im=a.createImageData(768,256)
 for(let j=0;j<256;j++)for(let i=0;i<768;i++){
   let k=(j*768+i)*4,grain=noise(i*.04,j*.043)*26+hash(i,j)*25+noise(i*.142,j*.194)*17
   let g=108+grain+Math.floor(i/96)%2*7
   if(i%96===0)g*=.79
   im.data.set([g,g+1,g+9,255],k)
 }
 a.putImageData(im,0,0)
 const map=new T.CanvasTexture(baseTexture);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const granite=new T.MeshStandardMaterial({map,roughness:.68,metalness:.082})
 const base=new T.Mesh(new T.CylinderGeometry(6.962,7.674,1.359,4,1,false,pi/4),granite)
 base.position.y=.97;base.castShadow=base.receiveShadow=true;root.add(base)
 const step=new T.Mesh(new T.BoxGeometry(11.14,.31,11.14),new T.MeshStandardMaterial({color:'#696e70',roughness:.73}))
 step.position.y=.154;root.add(step)
 const tablet=canvas(900,216),b=tablet.getContext('2d')
 b.font='184px "STLiti","STKaiti","KaiTi",sans-serif';b.textAlign='center';b.textBaseline='middle'
 const g=b.createLinearGradient(0,15,0,188)
 g.addColorStop(0,'#fff3c8');g.addColorStop(.4,'#ffda7d');g.addColorStop(.8,'#ffea9d');g.addColorStop(1,'#dfb768')
 b.fillStyle=g;b.shadowColor='#362007';b.shadowBlur=4;b.shadowOffsetY=4
 b.fillText('何',201,115);b.fillText('尊',699,115)
 const plate=new T.CanvasTexture(tablet);plate.colorSpace=T.SRGBColorSpace
 const name=new T.Mesh(new T.PlaneGeometry(6.12,1.47),new T.MeshBasicMaterial({map:plate,transparent:true,depthWrite:false}))
 name.rotation.x=-.3539;name.position.set(0,.98,5.215);root.add(name)
 return root
}
