import {courts} from './residences.js'
import {diningHall,xingG,hallOrigin} from './round22-xing.js'
// Three Chang'an dining halls from NPU's August 2023 guidebook. See
// qa/living/sources.md. Each building uses local +Z for the photographed front.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {venueFinish} from './stadium.js'
import {textures} from './surfaces.js'

const pi=Math.PI,tau=pi*2,ivory='#e2ded1',stone='#c7c4b9',ash='#acaba4',smoke='#444d51',iron='#748188',silver='#c7ceca',white='#f0f1ed',glass='#264e5e',deep='#192c36',pave='#d9d4c7'
export function living(scene,wall,trees=[]){
 const root=new T.Group()
 root.name='长安校区 · 餐厅与学生生活区';scene.add(root)
 let group,X,Z,axis,rsx,rsz
 const panels=[],detail=[],lettering=[],shade=[],dummy=new T.Object3D()
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,12),wheel=new T.TorusGeometry(.41,.043,4,15),bush=new T.IcosahedronGeometry(1,1)
 const up=new T.Vector3(0,1,0),vec=(...p)=>new T.Vector3(...p)
 const source=venueFinish(),material=source.clone()
 material.customProgramCacheKey=()=>'canteens26'
 material.onBeforeCompile=shader=>{
   source.onBeforeCompile(shader)
   shader.uniforms.parkingAggregate={value:textures.asphalt}
   shader.uniforms.parkingWear={value:textures.cracks}
   shader.fragmentShader='uniform sampler2D parkingAggregate,parkingWear;\n'+shader.fragmentShader
     .replace('if(p.z<900.&&p.y<27.)','if(false)')
     .replace('rough=.164;metal=.15;shine=.48;', 'rough=.168;metal=.12;shine=.41;')
     .replace('#include <roughnessmap_fragment>',`
       if(finishType>10.5){
         float grain=texture2D(parkingAggregate,p.xz/3.19).r;
         float patched=texture2D(parkingWear,p.zx/13.66).g;
         float strip=(p.x-980.1)*.99054-(p.z-599.)*.13704;
         float tracks=smoothstep(.24,1.18,abs(abs(strip+2.05)-1.27));
         diffuseColor.rgb=albedo*pow(grain*2.32+.31,2.)*(.445+patched*2.54)*(.85+tracks*.15);
         rough=.92;metal=0.;shine=0.;
       }
       #include <roughnessmap_fragment>
     `)
     .replace('#include <opaque_fragment>',`
        if(finishType>8.5&&finishType<10.5){
           vec3 V=normalize(cameraPosition-p),ray=reflect(-V,n);
           float schlick=pow(clamp(1.-abs(dot(n,V)),.0,1.),3.);
           vec3 viewRay=p+ray*9.21;
           float foliage=texture2D(turfMap,(viewRay.zy+viewRay.x*.71)*.154).g;
           float crown=.23+sin(viewRay.z*.84)*.13+foliage*.37;
           float transition=smoothstep(crown-.032,crown+.04,ray.y);
           float shade=texture2D(stoneMap,viewRay.xy*.112).b;
           vec3 sky=mix(vec3(.86,.93,.98),vec3(.31,.55,.84),ray.y)+shade*.18;
           vec3 treeline=mix(vec3(.073,.084,.079),vec3(.08,.196,.15)*(.25+foliage),smoothstep(-.08,.11,ray.y));
           vec3 env=mix(treeline,sky,transition);
           float available=clamp(dot(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse,vec3(7.8)),.18,1.);
           float gloss=finishType>9.5?.28:.126;
           outgoingLight=outgoingLight*.87+env*available*(gloss+schlick*.419);
        }
        #include <opaque_fragment>
     `)
     .replace('diffuseColor.rgb=albedo*backlight*(hash<.25?blinds:1.);',`
       diffuseColor.rgb=albedo*backlight*(hash<.25?blinds:1.);
       float skyBand=smoothstep(.43,.61,fract(p.y*.1683));
       diffuseColor.rgb*=.68+.53*skyBand+.14*sin(p.x*.67+p.z*.38);
     `)
 }
 function start(name,x,z,s=1,sx=1,sz=1){
   group=new T.Group();group.name=name;group.position.set(x,0,z);group.rotation.y=s===1?0:pi
   root.add(group);X=x;Z=z;axis=s;rsx=sx;rsz=sz;group.scale.set(sx,1,sz)
 }
 const solid=(x,z,w,d,h,lo=0)=>wall(X+x*axis*rsx,Z+z*axis*rsz,w*rsx,d*rsz,h,lo)
 const tree=(x,z,h,style=0)=>trees.push({x:X+x*axis*rsx,z:Z+z*axis*rsz,h,style})
 function piece(g,c,f,x,y,z,w=1,h=1,d=1,a=0,b=0,r=0){
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
   if(a?.isQuaternion)dummy.quaternion.copy(a)
   else dummy.rotation.set(b,a,r,'YXZ')
   dummy.updateMatrix()
   const geo=g.index?g.toNonIndexed():g.clone(),color=new T.Color(c)
   geo.applyMatrix4(dummy.matrix);geo.deleteAttribute('uv')
   const count=geo.attributes.position.count,cs=new Float32Array(count*3)
   for(let j=0;j<count;j++)color.toArray(cs,3*j)
   geo.setAttribute('color',new T.BufferAttribute(cs,3))
   geo.setAttribute('finish',new T.BufferAttribute(new Float32Array(count).fill(f),1))
   const mini=w*h+w*d+h*d<.94||g===wheel
   ;(mini?detail:panels).push(geo)
 }
 const box=(c,x,y,z,w,h,d,f=0,a=0,b=0,r=0)=>piece(cube,c,f,x,y,z,w,h,d,a,b,r)
 const metal=(c,x,y,z,w,h,d,a=0,b=0,r=0)=>box(c,x,y,z,w,h,d,2,a,b,r)
 const post=(c,x,y,z,r,h,f=2)=>piece(cylinder,c,f,x,y,z,r,h,r)
 function rod(c,A,B,r=.056,rect=false){
   const a=vec(...A),b=vec(...B),dir=b.clone().sub(a),m=a.lerp(b,.5),q=new T.Quaternion().setFromUnitVectors(up,dir.clone().normalize())
   piece(rect?cube:cylinder,c,2,m.x,m.y,m.z,r,dir.length(),r,q)
 }
 function rails(x,z,u,v,y,h=1.11,pitch=2.8){
   const n=Math.ceil(Math.hypot(x-u,z-v)/pitch)
   for(let j=0;j<=n;j++)metal(iron,x+(u-x)*j/n,y+h*.5,z+(v-z)*j/n,.071,h,.071)
   for(let t of [.31,.67,1])rod(t===1?silver:iron,[x,y+t*h,z],[u,y+t*h,v],t===1?.084:.043,true)
 }
 function contact(x,z,w,d,power=.46,y=.156){
   const g=new T.PlaneGeometry(w,d)
   g.rotateX(-pi/2);g.translate(x,y,z)
   g.setAttribute('opacity',new T.Float32BufferAttribute([power,power,power,power],1))
   shade.push(g)
 }
 // A small label atlas also carries the clock faces. Raised lettering has
 // a dark return and a bright bevel, independent of the underlying facade.
 const atlas=document.createElement('canvas')
 atlas.width=2048;atlas.height=1280
 const pen=atlas.getContext('2d')
 let tx=5,ty=4
 function ink(draw,x,y,z,w,h,a=0,depth=0,W=470,H=122){
   if(tx+W>2043){tx=5;ty+=137}
   pen.save();pen.translate(tx,ty)
   pen.beginPath();pen.rect(0,0,W,H);pen.clip();draw(pen,W,H);pen.restore()
   for(let layer=0;layer<=(depth?4:0);layer++){
     const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv,cs=[]
     for(let j=0;j<4;j++){
       uv.setXY(j,(tx+uv.getX(j)*W)/atlas.width,1-(ty+(1-uv.getY(j))*H)/atlas.height)
       cs.push(...(layer?[.199,.136,.076]:[1,1,1]))
     }
     g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
     g.rotateY(a);g.translate(x-layer*depth*Math.sin(a)/4,y-.016*layer,z-layer*depth*Math.cos(a)/4)
     lettering.push(g)
   }
   tx+=W+10
 }
 function title(t,x,y,z,w,h,vertical=false){
   const pitch=(vertical?h:w)/t.length
   for(let j=0;j<t.length;j++){
     const a=(j-(t.length-1)/2)*pitch
     ink((p,W,H)=>{
       const gold=p.createLinearGradient(0,11,0,H)
       for(let [n,c] of [[0,'#fff6ae'],[.28,'#ffda4d'],[.56,'#ffb611'],[.85,'#e79000'],[1,'#ffc531']])gold.addColorStop(n,c)
       p.textAlign='center';p.textBaseline='middle';p.font='bold 112px KaiTi, STKaiti, "Microsoft YaHei", sans-serif'
       p.strokeStyle='#a36204';p.lineWidth=5.2;p.strokeText(t[j],W/2,H*.52,111)
       p.fillStyle=gold;p.fillText(t[j],W/2,H*.51,111)
     },x+(vertical?0:a),y-(vertical?a:0),z,vertical?w:pitch*.89,vertical?pitch*.95:h,0,.19,124,124)
   }
 }
 function sign(t,x,y,z,w,h,a=0){
   ink((p,W,H)=>{
     p.fillStyle='#106a96';p.fillRect(0,0,W,H)
     p.fillStyle='#f0f5ed';p.fillRect(4,4,W-8,3);p.fillRect(4,H-6,W-8,3)
     p.font='bold 66px "Microsoft YaHei",sans-serif';p.textAlign='center';p.textBaseline='middle'
     p.fillText(t,W/2,H*.52,W-29)
   },x,y,z,w,h,a)
 }
 const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=6
 const type=new T.MeshBasicMaterial({map:tex,alphaTest:.43,vertexColors:true})
 const ao=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-4,
   vertexShader:`attribute float opacity;varying vec3 spot;
   void main(){spot=vec3(uv*2.-1.,opacity);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 spot;
   void main(){float g=max(0.,1.-dot(spot.xy,spot.xy));gl_FragColor=vec4(.025,.02,.016,g*g*spot.z);}`
 })
 function complete(){
   const full=mergeGeometries([...panels,...detail]),far=new T.BufferGeometry(),lod=new T.LOD()
   for(let [name,v] of Object.entries(full.attributes))far.setAttribute(name,v)
   far.setDrawRange(0,panels.reduce((n,g)=>n+g.attributes.position.count,0))
   for(const g of [full,far]){
     const mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true
     lod.addLevel(mesh,g===full?0:253,.08)
   }
   group.add(lod,new T.Mesh(mergeGeometries(lettering),type),new T.Mesh(mergeGeometries(shade),ao))
   panels.length=detail.length=lettering.length=shade.length=0
 }
 function windowBay(x,y,z,w,h,n=2,a=0,door=false,tint=glass){
   const sin=Math.sin(a),cos=Math.cos(a)
   const frame=(c,u,v,o,W,H,D,f=2)=>box(c,x+cos*u+sin*o,y+v,z+cos*o-sin*u,W,H,D,f,a)
   frame(deep,0,0,0,w+.24,h+.24,.2,7)
   frame(tint,0,0,.114,w,h,.067,1)
   for(let j=0;j<=n;j++)frame(iron,-w*.5+j*w/n,0,.18,.073,h+.08,.091)
   for(let t of [-.5,.5,.211])frame(t===-.5?silver:iron,0,t*h,.184,w+.16,.087,t===-.5?.38:.096)
   if(door){
     for(let j=0;j<n;j++){
       const u=(j+.5)*w/n-w/2+(j%2?-1:1)*(w/n*.5-.17)
       frame(silver,u,-.117*h,.26,.064,1.08,.087)
     }
     frame('#b5d3d2',0,-.143*h,.193,w,.081,.049)
     frame('#849496',0,-.444*h,.201,w,.28,.134)
   }
 }
 function ac(x,y,z,w=1.41,h=1.36,d=1.06){
   metal('#ece9df',x,y+h*.5,z,w,h,d)
   metal('#6e7e80',x-.11*w,y+.5*h,z+d/2+.01,w*.64,h*.79,.04)
   for(let j=1;j<=6;j++)metal('#b6bfb9',x+(-.447+j*.096)*w,y+.5*h,z+d/2+.044,w*.048,h*.8,.044)
   metal('#849598',x+.35*w,y+.65*h,z+d*.5+.029,w*.128,h*.067,.04)
   for(let s of [-1,1])metal(iron,x+s*w*.3,y+.055,z,.13,.11,d+.22)
 }
 function bike(x,z,hue){
   contact(x,z,2.25,3.45,.52)
   for(let s of [-1,1]){
     piece(wheel,'#374144',7,x,.538,z+s*.69,1,1,1,pi/2)
     rod(smoke,[x,.55,z+s*.69],[x,1.2,z+s*.46],.056,true)
   }
   for(let pair of [[[.44,1.18],[-.69,.543]],[[.46,1.13],[-.46,1.22]],[[-.49,1.13],[0,.49]],[[.45,1.13],[0,.49]]])
     rod(hue,[x,pair[0][1],z+pair[0][0]],[x,pair[1][1],z+pair[1][0]],.081,true)
   metal(smoke,x,1.209,z-.46,.64,.069,.083)
   metal(smoke,x,1.27,z+.49,.247,.107,.38)
   metal(hue,x,1.03,z-.88,.44,.31,.39)
 }
 function racks(x,z,n){
   for(let i=0;i<n;i++)if(i%7!==4)bike(x+i*1.02,z+Math.sin(i*5)*.179,['#2797ae','#f1bc36','#4998aa','#c3cecb','#52656f'][i%5])
 }
 function patch(x,z,w,d){
   box('#ada99d',x,.125,z,w,.25,d,7);box('#6d8b54',x,.194,z,w-.4,.22,d-.42,3)
   for(let i=0;i<w-1;i+=1.97)piece(bush,['#496934','#759542','#54712f'][Math.floor(i*2)%3],5,x-w/2+1+i,.745,z,1.534,.84+.174*Math.cos(i),d*.419)
 }


 // Roof curbs, vent banks and access doors appear in different locations
 // on each building. Use one grille section throughout the service wings.
 function grille(x,y,z,w,h,a=0){
   const f=(c,t,dy,W,H,D)=>metal(c,x+t*Math.sin(a),y+dy,z+t*Math.cos(a),W,H,D,a)
   f('#354145',0,0,w,h,.154)
   const n=Math.ceil(h/.165)
   for(let j=0;j<n;j++)f(j%2?'#808986':'#97a39d',.127,h*((j+.5)/n-.5),w,.076,.147)
   for(const s of [-1,1])f('#c3c7c1',.14,h*s*.5,w+.15,.088,.239)
 }
 function gutter(x,z,top,facing=1){
   const s=Math.sin(facing*pi/2)
   metal('#9da39f',x,top/2+.15,z,.166,top-.3,.153)
   for(let j=0;j<Math.ceil(top/4.7);j++)metal('#706e65',x,j*4.7+.59,z,.245,.117,.246)
   metal('#a8a9a2',x,.245,z+.19*s,.192,.22,.524,0,.2*s)
 }
 function landingLight(x,y,z,r=.129){
   post('#69665b',x,y,z,r,.059)
   post('#fff8d6',x,y-.041,z,r*.72,.036)
 }
 function rooflight(x,y,z,w,d,n){
   for(const f of [-1,1]){
     box('#91adb1',x+f*w*.25,y+.42,z,w*.515,.226,d,1,0,0,-f*.21)
     for(let i=0;i<=n;i++)metal('#becac7',x+f*w*.25,y+.57,z+d*(i/n-.5),w*.519,.091,.11,0,0,-f*.21)
     metal('#7d8e91',x+f*w*.5,y+.14,z,.18,.34,d)
   }
   metal(silver,x,y+.53+w*.055,z,.21,.13,d)
 }
 // Independent Blender building, +Z rotated to west. All child coordinates are local.
 start('星天苑南餐厅',...hallOrigin)
 diningHall(group,wall)
 const foreTree=(u,t,h)=>trees.push({x:hallOrigin[0]-t,z:hallOrigin[1]+u,h,style:0})
 ink((p,W,H)=>{
   const g=p.createLinearGradient(0,0,W,H)
   g.addColorStop(0,'#175382');g.addColorStop(.45,'#2378a2');g.addColorStop(1,'#1c5272')
   p.fillStyle=g;p.fillRect(0,0,W,H)
   p.strokeStyle='#91bdd044';p.lineWidth=2
   for(let k=0;k<11;k++){
     p.beginPath();p.ellipse(W*.271,H*.336,89-k*4.78,85-k*4.49,.69,0,tau);p.stroke()
   }
   p.fillStyle='#fff2cf';p.textAlign='center';p.textBaseline='middle'
   p.font='bold 45px "Microsoft YaHei",sans-serif'
   p.fillText('正禾星苑',W*.346,H*.213)
   p.fillText('美食一餐厅',W*.589,H*.507)
   p.font='bold 48px "Microsoft YaHei",sans-serif'
   p.fillText('欢 迎 您',W*.526,H*.818)
 },9.85,9.18,-1.217,5.73,2.708,0,.032,449,218)
 sign('正禾星苑美食 2 餐厅',12.426,9.473,.977,4.04,1.29,-pi/2)
 contact(-14,-1.4,60,11);contact(13,1.3,42,15)
 racks(-29.6,8.619,10);racks(14.33,8.266,12)
 for(const [u,t,h] of [[-30.1,18.2,11.7],[-23,24.5,10.65],[-15.4,21.4,10.8],[16.71,22.,10.24],[27.54,18.05,11.75],[32.4,24.,10.23]]){
   patch(u,t,5.1,3.44);foreTree(u,t,h)
 }
 // Pedestrian apron continues to the east sidewalk of the street by B.
 box('#c6c0b2',0,.067,29.45,40.52,.124,5.73,4)
 complete()

 // 云天苑餐厅 — two public floors, setback upper service wing, pink
 // terrace, rounded eastern hall and square clock tower.
 start('云天苑餐厅',1269,638,1,1.084,1.012)
 const light='#ede9d9',warm='#d7cebb'
 box('#b8b6ac',-6,10,-44,113,20,21)
 solid(-6,-44,113,21,20.43)
 box('#c6bfb0',-6.33,6.88,-21.32,91.42,13.76,24.38)
 solid(-6.33,-21.32,91.42,24.38,13.83)
 for(let s of [-1,1]){
   box(light,-7.5,20.162,-44+s*10.4,110.7,.54,.43)
   for(let i=0;i<20;i++){
     let x=-59.6+i*5.45
     const door=s===1&&i===2
     windowBay(x,door?16.44:16.95,-44+s*10.56,door?3.76:3.21,door?4.01:2.18,2,s===1?0:pi,door,'#4a6065')
     if(s===-1)for(let k=0;k<2;k++){
       const service=!k&&[2,10,17].includes(i)
       windowBay(x,service?2.18:3.21+5.53*k,-54.67,service?4.73:3.46,service?4.11:2.91,2,pi,service)
     }
   }
   if(s===1)for(let i=0;i<5;i++)for(let k=0;k<3;k++)windowBay(-62.62,3.45+k*6.83,-52.1+i*4.16,2.794,2.02,2,-pi/2)
   if(s===1)for(let i=0;i<4;i++)for(let k=0;k<2;k++)windowBay(-52.152,3.12+k*5.99,-30.43+i*5.79,4.94,4.61,3,-pi/2,i===2&&k===0)

 }
 // A full-depth re-entrant opening below the west terrace separates the
 // rear bar from the corner column, as in the dining facilities photo.
 box('#b0ab9e',-57.28,5.94,-21.32,10.65,.92,24.43)
 solid(-57.28,-21.32,10.65,24.43,6.4,5.48)
 solid(-56.42,-21.32,12.51,24.28,14.46,11.68)
 for(let x of [-61.75,-56.28]){
   for(let z of [-28,-18.42]){
     box('#e5dcca',x,5.87,z,1.17,11.72,1.41)
     solid(x,z,1.17,1.41,11.78)
   }
 }
 rails(-62.21,-10.66,-62.21,-32.66,6.44,1.11,1.77)
 for(let z of [-10.13,-32.74]){
   metal('#c6b397',-57.14,11.54,z,10.79,.38,.88)
   metal('#8a8c89',-57.14,5.48,z,10.76,.243,.53)
 }
 for(const h of [4.6,10.66,17.04])windowBay(50.63,h,-48.56,7.55,3.42,4,pi/2,h<5)
 for(let k=0;k<3;k++){
   const x=-59.6+5.45*[2,10,17][k]
   box('#c3bfae',x,4.42,-56.19,6.76,.42,3.31)
   metal('#b8c1c0',x,4.67,-56.22,6.81,.103,3.37)
   for(const s of [-1,1])rod('#929a9b',[x+s*2.66,5.91,-54.51],[x+s*2.66,4.67,-57.71],.091,true)
   for(let j=0;j<5;j++)metal('#808689',x+1.15*(j-2),4.74,-56.22,.093,.107,3.38)
   for(let s of [-1,1]){
     landingLight(x+s*1.71,4.211,-56.3)
     metal('#867f74',x+s*2.61,.471,-55.13,.409,.927,1.37)
     for(let j=0;j<4;j++)metal('#c9b360',x+s*2.62,.14+.226*j,-55.809,.437,.119,.067)
   }
   box('#aba696',x,.065,-56.34,6.95,.124,3.53,4)
   metal('#a49d8f',x,4.49,-57.91,6.89,.407,.27)
   gutter(x+3.48,-54.81,20.44,-1)
   grille(x-4.92,13.32,-54.71,5.4,1.69,pi)
 }
 for(let y of [5.22,10.91,19.63])metal('#a7a49b',-6,y,-54.569,112.97,.18,.199)
 for(let j=0;j<9;j++){
   const x=-56.91+10.88*j
   metal('#989b8f',x,10.08,-54.688,.131,20.14,.145)
   metal('#ccc8bb',x,20.2,-54.63,.413,.358,.831)
 }
 // Southern colonnade and the two open stairwells under the terrace.
 box(light,-13.3,13.01,-16.8,98.77,2.649,34.01)
 box('#d4a79c',-13.3,14.377,-16.77,98.2,.118,33.77,4)
 box('#b6a899',-13.3,14.492,-.02,98.72,.202,.299)
 box(light,-55.44,5.98,-5.05,14.18,11.86,10.45)
 solid(-55.44,-5.05,14.18,10.45,11.86)
 solid(-12.75,-4.58,98,9.62,14.49,11.68)
 for(let j=0;j<6;j++){
   let x=-35.01+12.56*j
   box(light,x,5.94,-.68,1.61,11.88,1.84)
   box('#9f9d92',x,.342,-.69,1.73,.693,1.96)
   solid(x,-.68,1.68,1.84,12)
 }
 title('云天苑餐厅',-3.76,13.018,.443,29.64,2.215)
 // Cut the actual flight openings out of the raised gallery. Keep
 // front and back walkways connected on each side of both landings.
 for(const [x1,x2,z1,z2] of [
   [-48.47,31.13,-9.12,-7.03],[-48.47,31.13,-1.99,-.413],
   [-48.47,-45.471,-7.03,-1.99],[-33.367,15.309,-7.03,-1.99],[27.411,31.13,-7.03,-1.99]
 ]){
   const x=(x1+x2)/2,z=(z1+z2)/2,w=x2-x1,d=z2-z1
   box(light,x,5.89,z,w,1.09,d)
   solid(x,z,w,d,6.435,5.345)
   metal('#afa794',x,6.413,z,w,.09,d)
 }
 for(let j=0;j<11;j++){
   const x=-45.44+j*7.41
   metal('#aaa496',x,5.94,-.378,.056,.94,.11)
   for(let z of [-.96,-7.96])landingLight(x,5.343,z,.156)
 }
 for(let s of [-1,1]){
   const x=s<0?-39.42:21.36
   for(let z of [-7.066,-1.958])rails(x-6.063,z,x+6.063,z,6.446,1.04,1.7)
   rails(x-s*6.16,-6.99,x-s*6.16,-2.04,6.449,1.06,1.48)
 }
 rails(-47.97,-.325,30.91,-.325,6.491)
 rails(-62.51,-.12,35.61,-.12,14.55,.698,3.18)
 rails(-62.51,-.12,-62.51,-32.99,14.55,.698,3.11)
 for(let j=0;j<11;j++)metal('#c59488',-57+j*8.71,14.438,-16.81,.047,.014,33.34)
 for(let j=0;j<4;j++)metal('#c59388',-13.3,14.438,-5.37-j*7.13,97.97,.016,.053)
 for(let i=0;i<6;i++){
   const x=-35.01+12.56*i
   metal('#c5bdaf',x,11.31,-.61,2.04,.722,2.05)
   metal('#bfb5a2',x,6.36,-.65,1.962,.31,2.04)
   for(let j=0;j<4;j++)metal('#b4b0a1',x,1.6+j*2.29,.267,1.638,.037,.068)
 }
 for(let i=0;i<16;i++)landingLight(-44.35+i*4.7,11.62,-3.57,.153)
 for(let j=0;j<14;j++){
   const x=-45.74+j*5.83
   windowBay(x,2.76,-9.04,5.53,4.93,4,0,j%4===0)
   windowBay(x,9.45,-9.04,5.53,4.54,4,0,j%4===1)
 }
 sign('云 天 苑 餐 厅',-28.73,5.93,-.162,9.95,1.361)
 for(let s of [-1,1]){
   let mid=s>0?21.36:-39.42
   for(let i=0;i<25;i++){
     const w=12.05/25,x=mid+s*(i-12)*w,h=(i+1)*6.445/25
     box(stone,x,h*.5,-4.51,w+.006,h,4.82,7)
     metal('#d1cdc2',x-.21*s,h-.011,-4.51,.089,.046,4.804)
     solid(x,-4.51,w,4.81,h)
   }
   for(let z of [-2.19,-6.81]){
     rod(silver,[mid-5.89*s,1.33,z],[mid+5.89*s,7.34,z],.087)
     for(let i=0;i<=7;i++)post(iron,mid+s*(i-3.5)*1.63,1.08+i*.78,z,.057,1.19)
   }
 }
 // Terrace condenser banks, louvres, service ducts and vents.
 for(let [x,n] of [[-57.73,4],[-46.15,6],[-32.3,3],[1.32,5],[12.18,3]]){
   for(let j=0;j<n;j++)ac(x+j*1.88,14.47,-28.92,1.788,1.615,1.579)
   metal('#a6b0ac',x+(n-1)*.94,14.67,-30.26,n*1.87,.21,.31)
 }
 for(let x of [-43.5,-41.3,-24.92,10.23,12.28]){
   metal('#98a2a3',x,17.71,-32.51,1.87,6.12,1.79)
   metal('#aeb7b5',x,20.59,-34.41,1.91,1.69,5.73)
   for(let j=0;j<4;j++)metal('#798587',x,15.23+j*1.24,-32.51,1.94,.082,1.848)
   metal('#a05145',x,20.426,-32.37,1.921,1.621,1.87)
 }
 for(let i=0;i<14;i++){
   const x=-57.46+i*7.27
   box('#99998c',x,20.772,-43.81,4.57,1.543,5.49)
   box(iron,x,21.639,-43.81,4.91,.234,5.91,2)
   for(let j=0;j<4;j++)metal(smoke,x,20.29+j*.28,-41.03,3.98,.099,.18)
 }
 for(let i=0;i<4;i++){
   const x=-19.6+6.25*i
   piece(new T.CylinderGeometry(.21,1.24,.963,10),'#648d94',1,x,14.87,-26)
 }
 // Rounded volume on the east side with railing around its roof.
 const sideX=42,sideZ=-22.52
 piece(new T.CylinderGeometry(19.81,19.81,13.6,54),stone,0,sideX,6.8,sideZ)
 piece(new T.CylinderGeometry(20.1,20.1,.84,54),light,0,sideX,13.88,sideZ)
 piece(new T.CylinderGeometry(19.82,19.82,.128,54),'#d1a99c',4,sideX,14.341,sideZ)
 for(let j=-1;j<14;j++){
   const a=pi*.064*j
   const pos=(a,r=19.86)=>[sideX+Math.sin(a)*r,sideZ+Math.cos(a)*r]
   let [x,z]=pos(a)
   windowBay(x,9.08,z,2.37,2.93,2,a)
   windowBay(x,j===7?2.32:3.03,z,2.81,j===7?4.37:3.88,2,a,j===7)
   const [u,v]=pos(a,20.024)
   for(let h of [5.24,6.67,11.28])metal('#dfded2',u,h,v,4.071,.186,.304,a)
   rails(...pos(a-.104),...pos(a+.104),14.44,1.04,1.65)
 }
 for(const h of [5.96,11.47,13.09])
   piece(new T.CylinderGeometry(19.956,19.956,.211,54),h===5.96?'#b9b8a9':'#dfded5',0,sideX,h,sideZ)
 for(let j=-3;j<=3;j++){
   const d=5.55*j,w=2*Math.sqrt(19.81**2-d*d)
   solid(sideX,sideZ+d,w,5.55,14.49)
 }
 const cx=34.52,cz=-.53
 box(light,cx,15.18,cz,10.39,30.36,10.39)
 solid(cx,cz,10.4,10.4,31.09)
 box('#c5bcab',cx,30.61,cz,8.32,.533,8.32)
 box('#bcbaae',cx,31.021,cz,2.315,.314,2.32)
 function clock(p,W,H){
   p.translate(W/2,H/2);p.scale(W/124,H/124)
   p.fillStyle='#657681';p.fillRect(-62,-62,124,124)
   p.fillStyle='#dce5e3';p.fillRect(-58,-58,116,116)
   p.beginPath();p.arc(0,0,55,0,tau);p.strokeStyle='#3b484d';p.lineWidth=2.23;p.stroke()
   for(let i=0;i<60;i++){
     p.rotate(tau/60);p.fillStyle='#243641'
     p.fillRect(-.67,-54,i%5?1.17:2.26,i%5?3.21:8.29)
   }
   p.lineCap='round'
   for(let [x,y,r] of [[-25,23,5],[28,-34,3.3]]){
     p.beginPath();p.moveTo(0,0);p.lineTo(x,y);p.lineWidth=r;p.stroke()
   }
   p.beginPath();p.arc(0,0,4.42,0,tau);p.fill()
 }
 for(let i=0;i<4;i++){
   const a=i*pi/2
   ink(clock,cx+Math.sin(a)*5.297,25.383,cz+Math.cos(a)*5.297,7.24,7.24,a,0,128,128)
   for(let j of [-1,1]){
     metal('#b4b8af',cx+Math.sin(a)*5.229+Math.cos(a)*j*3.71,25.383,cz+Math.cos(a)*5.229-Math.sin(a)*j*3.71,.106,7.44,.143,a)
   }
 }
 // Four clock faces sit in a stepped metal reveal, topped by a low
 // cap. Dark vertical slit windows on the sides mark its stair core.
 for(let i=0;i<4;i++){
   const a=i*pi/2,s=Math.sin(a),c=Math.cos(a)
   for(const h of [21.62,29.13])metal('#a9b1b0',cx+s*5.26,h,cz+c*5.26,7.59,.146,.227,a)
   for(let j=1;j<7;j++)metal('#d1cec2',cx+s*5.14,14.53+j*.821,cz+c*5.14,10.32,.078,.218,a)
   if(i%2)for(let h of [4.1,9.73,15.21])windowBay(cx+s*5.24,h,cz+c*5.24,1.42,3.33,1,a,false,'#47677a')
 }
 for(let x of [-48,-23,12.5,26.52]){
   const h=x<0?14.61:14.57
   for(const s of [-1,1]){
     metal('#c2b9ac',x+s*.44,h+.37,-16.62,.092,.733,.098)
     for(let k=0;k<3;k++)metal('#aaa59e',x+s*.44,h+.47,-17.2+1.22*k,.11,.664,.098)
   }
   metal('#c8bfb3',x,h+.74,-16.15,1.1,.147,2.64)
 }
 for(const x of [-56.74,-44.92,-31.24,-18.55,-5.01,8.18,20.46,28.21]){
   for(let z of [-2.32,-6.99]){
     landingLight(x,11.662,z,.143)
     if(x>-47.5)landingLight(x,5.33,z,.123)
   }
 }
 box(pave,-1,.065,12.69,128,.122,25.39,4)
 box('#c6bfb2',-7.11,.065,-4.56,82.56,.122,9.134,4)
 box('#c5bcad',-57.32,.067,-21.64,10.69,.126,24.44,4)
 box('#b9b7ab',-5.56,.047,-56.63,114,.09,4.29,4)
 box(pave,-65.51,.066,-22.52,6,.112,45,4)
 tree(-68.44,-8.2,12.62);tree(-66.93,-15.1,14.79);tree(-57,17.6,13.24)
 for(let x of [-56,-44,-25,-14,12,26,48,59]){
   patch(x,8.66,8.61,4.16);tree(x,8.65,11.87+2.33*Math.sin(x),x===48?1:0)
 }
 for(let x=-61;x<63;x+=8.12){
   if(Math.abs(x+4)>9)tree(x,18.36,8.7+1.719*Math.sin(x),1)
   if(Math.abs(x+4)>9.66&&x<-9)tree(x,19.11,13.5+2*Math.sin(x),3)
 }
 for(let x of [-49,-22,15,39])racks(x,16.34,11)
 for(let i=0;i<7;i++)contact(-52.61+14.52*i,-1.42,28,19)
 complete()

 // 海天苑餐厅 — north facade photographed from the northeast. The white
 // projecting boxes bridge the recessed strips of glazed dining space.
 start('海天苑餐厅',598,1802,-1)
 const slate='#827f7c',cool='#d4d2c9',gray='#858687'
 box(gray,0,9.73,-21.73,108.44,19.46,37.49)
 solid(0,-21.73,108.44,37.49,19.5)
 box('#959996',0,19.546,-21.73,108.32,.176,37.22,4)
 for(let k of [-1,1]){
   box(slate,k*49.65,10.77,-4.46,9.2,21.54,8.89)
   solid(k*49.65,-4.46,9.2,8.89,21.59)
   box(slate,k*49.65,20.5,-9.38,9.2,2.07,18.79)
   box(ash,k*54.12,19.87,-27.34,.291,.867,25.41)
   for(let f=0;f<3;f++){
     const y=3.13+f*5.76
     windowBay(k*54.31,y,-4.86,1.34,3.58,2,k*pi/2)
     windowBay(k*42.23,y,-2.822,5.16,4.22,3,0,f===0)
     for(let j=0;j<10;j++){
       const z=-13.84-j*2.518
       if(k<0){
         box('#e0dbcd',k*54.44,y,z,.54,5.91,2.59)
         box('#203c47',k*54.77,y,z,.126,4.23,.963,1)
         for(const s of [-1,1])metal('#a09e97',k*54.82,y,z+s*.55,.27,4.23,.091)
       }else if(j===3&&f===0)windowBay(k*54.31,2.17,z,2.99,3.99,2,k*pi/2,true)
       else windowBay(k*54.31,y,z,1.26,3.48,1,k*pi/2)
     }
   }
   box(cool,k*42.19,5.26,-1.77,5.6,.741,4.63)
   for(let j=0;j<3;j++)box(ash,k*42.16,.067*(3-j),-2.14+j*.59,5.81,.134*(3-j),.591,7)
   box(cool,k*54.24,19.963,-22.661,.69,1.2,26)
 }
 title('海天苑餐厅',-49.61,13.655,.293,3.04,12.55,true)
 for(let i=0;i<16;i++){
   const x=-37.12+i*4.94
   windowBay(x,3.89,-2.84,3.63,1.322,2,0,false,'#29424b')
   for(let f=0;f<3;f++){
     const exit=f===0&&[1,6,10,14].includes(i)
     if(i===8&&f===1)windowBay(2.8,7.121,-40.57,6.77,3.05,4,pi,true)
     else windowBay(-49.51+i*6.52,exit?2.13:3.29+f*6.38,-40.57,4.33,exit?3.98:2.81,2,pi,exit)
   }
 }
 // Accept the bridge from the arts centre (x 595.2, z 1842.49) in
 // a recessed second-floor door, keeping its soffit clear below 5.32 m.
 for(let s of [-1,1]){
   const x=2.8+4.17*s
   metal('#808582',x,7.328,-40.71,.276,4.34,.598)
   metal('#b5b8b6',x,7.328,-41.016,.377,4.34,.126)
   metal('#9b9894',x+1.22*s,13.94,-40.61,.133,10.31,.178)
 }
 metal('#c9c5ba',2.8,9.46,-40.863,9.07,.277,.838)
 for(const h of [5.38,12.79,18.91]){
   for(const sign of [-1,1]){
      const x=sign>0?30.71:-27.77,w=sign>0?46.79:52.31
      metal('#cdc6bf',x,h,-40.64,w,.195,.421)
      metal('#a59989',x,h-.16,-40.64,w,.145,.387)
   }
 }
 for(let i=0;i<16;i++){
   const x=-49.51+i*6.52
   for(let j=0;j<3;j++){
     if(i===8&&j===1||j===0&&[1,6,10,14].includes(i))continue
     metal('#bcb9ae',x,1.791+j*6.38,-40.869,4.7,.153,.729)
   }
   if(i%4===1)grille(x,12.026,-40.69,3.31,.72,pi)
   metal('#797b76',x-3.23,9.54,-40.511,.067,18.46,.107)
 }
 box('#aeb1ab',-.35,12.269,-2.84,79.76,12.34,2.44)
 solid(-.35,-2.84,79.76,2.44,18.48,6.1)
 box(cool,-.35,11.96,.22,79.9,2.11,2.71)
 for(let j=0;j<15;j++){
   const x=-37.35+j*5.291
   for(let f=0;f<2;f++){
     const out=([0,1,4,6,8,9,11,13,14].includes(j))
     const y=8.647+6.22*f,z=out?-.477:-1.424
     box(out?cool:'#92938e',x,y,z,5.264,5.627,out?3.59:1.53)
     windowBay(x,y+.418,z+(out?1.847:.828),3.328,1.557,2,0,false,'#1c353d')
     if(out){
       metal('#90908c',x,y-2.866,z,5.24,.11,3.65)
       if(f===0)box('#c2c0b9',x,5.38,.394,5.22,.92,1.78)
     }
   }
   if(j%4===3)ac(x,.211,-2.44,1.131,.949,.675)
 }
 // Elevated service pipe with returns, visible at the lower course.
 metal('#495255',-.44,6.64,1.931,83.55,.152,.145)
 for(let j=-6;j<=6;j++){
   const x=j*6.12
   metal('#6f7778',x,6.63,1.57,.113,.293,.89)
   if(j%3===0)metal('#798080',x,9.22,1.775,.092,5.03,.127)
 }
 for(let x of [-42.31,41.42]){
   metal('#545f62',x,3.53,1.881,.137,6.34,.139)
   rod('#626a6c',[x,6.58,1.933],[x,6.22,-1.43],.136,true)
 }
 for(let j=0;j<4;j++){
   const x=-49.51+[1,6,10,14][j]*6.52
   box('#b8b9b2',x,4.29,-41.86,5.18,.387,3.11)
   metal(silver,x,4.55,-41.79,5.26,.116,3.28)
   for(let k=-1;k<=1;k++)metal('#6c766f',x+k*1.95,4.61,-41.76,.118,.119,3.14)
   gutter(x-2.97,-40.94,18.77,-1)
   for(const s of [-1,1]){
      rod('#8e9293',[x+s*2.22,5.91,-40.68],[x+s*2.22,4.57,-43.09],.091,true)
      landingLight(x+s*1.16,4.068,-42.017)
   }
   box('#c2c0b5',x,.074,-42.83,7.66,.149,4.751,4)
   grille(x,18.11,-40.63,3.52,1.53,pi)
 }
 for(let j=0;j<4;j++)rooflight(-22.96+j*15.32,19.73,-26.81,14.58,6.66,5)
 for(let x of [-35.93,-18.24,8.71,35.54]){
   box('#cacbc5',x,20.609,-12.68,8.71,2.24,8.82)
   metal('#929c9a',x,21.829,-12.68,9.28,.212,9.31)
   for(let j=0;j<8;j++)metal(smoke,x,20.071+j*.18,-8.21,3.44,.086,.182)
   metal(iron,x,20.46,-19.42,1.79,1.293,6.42)
   for(let a of [-1,1])metal(silver,x+a*1.345,22.279,-15.01,.144,1.06,.153)
   metal(silver,x,22.803,-15.01,2.822,.123,.138)
 }
 for(const x of [-42.93,39.14]){
   box('#9d9f97',x,20.82,-33.62,9.27,2.4,9.87)
   metal('#cbcbc5',x,22.12,-33.62,9.53,.226,10.18)
   grille(x,20.84,-38.72,7.48,1.71,pi)
 }
 for(let j=0;j<10;j++){
   const x=-30.3+j*6.68
   metal(j%2?'#929a92':'#a8aaa5',x,19.94,-33.54,6.41,.541,1.61)
   metal('#7c827d',x,20.31,-33.54,.19,.212,1.87)
 }
 rails(-44,-4.01,44,-4.01,19.646,.903,3.45)
 box('#dbd7cf',0,.066,6.12,111.91,.127,13.96,4)
 box('#b7b3a9',0,.044,-42.78,108.57,.088,4.69,4)
 box('#bab7ae',0,.061,-1.92,90.37,.117,2.33,4)
 box('#cfcdc3',-55.59,.061,-22.14,2.78,.121,42.54,4)
 for(let j=0;j<7;j++)contact(-49.5+j*16.5,-.25,26,15)
 for(let x of [-36,-22,14,31])racks(x,4.43,11)
 for(const x of [-26.12,18.44,35.56]){
   post(iron,x,1.48,4.31,.054,2.89)
   piece(new T.CylinderGeometry(.046,1,.69,8),x<0?'#965043':x>25?'#667c80':'#ab8172',7,x,2.71,4.31,1.62,1,1.62)
 }
 for(let x of [-31,-28.9,-26.8]){
   box('#497264',x,.864,1.12,1.23,1.627,1.21,2)
   metal('#6c9385',x,1.677,1.12,1.31,.211,1.24)
 }
 for(let i=0;i<6;i++){
   const x=-41+i*14.4
   box('#ccc7b1',x,.047,26.12,3.91,.084,26.87,4,.28)
 }
 box('#b6aca0',-1,.05,37.51,106,.102,4.45,4)
 for(let x of [-34,-17,2,18,33])tree(x,30,5.26+Math.cos(x),3)
 const tent=-4.18
 for(let dx of [-4,4])for(let dz of [-2.51,2.51])post(silver,tent+dx,1.698,3.93+dz,.066,3.4)
 piece(new T.CylinderGeometry(.18,1,1.5,4,1,false,pi/4),'#156bb2',7,tent,4.11,3.93,6.04,1,4.01)
 box('#1979b8',tent,3.31,3.93,8.512,.432,5.661,7)
 box('#e3e1d2',tent,.681,5.56,4.81,1.322,1.29,7)
 contact(tent,4,16,13,.44)
 for(let [x,z,h] of [[-51,12,9.33],[-31,18,6.89],[21,24,6.43],[38,17,7.54],[51,16,7.94]]){
   patch(x,z,6.4,3.1);tree(x,z,h)
 }
 for(let i=0;i<12;i++){
   const z=1741.8+8.19*i,x=663+(1920-z)*28/375-14.65
   if(Math.abs(z-1826)>5)trees.push({x,z,h:z<1802?7.4+1.3*Math.sin(i*2):10.47+Math.sin(i),style:i===9?1:0})
 }
 complete()


 // The two older dormitory groups have a very different balcony layout.
 // Build the courtyard wings, projections, balcony slabs and metalwork in
 // 3-D. A separate shared atlas holds recessed glazing and fine balusters.
 const bays=document.createElement('canvas')
 bays.width=1024;bays.height=768
 const p=bays.getContext('2d'),facades=[]
 for(let style=0;style<12;style++){
   const x0=style%4*256,y0=Math.floor(style/4)*256
   p.save();p.translate(x0,y0)
   const rect=(c,x,y,w,h)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
   if(style<8){
     rect('#394242',0,0,256,256)
     for(let i=0;i<3;i++){
       const x=7+i*82
       const light=p.createLinearGradient(0,14,0,244)
       light.addColorStop(0,'#46748a');light.addColorStop(.46,'#8ba6ad')
       light.addColorStop(.52,'#476572');light.addColorStop(1,'#273940')
       rect(light,x,6,76,243)
       for(let j=0;j<9;j++)rect('rgba(35,52,57,.19)',x+5+j*8,20,4,214)
       if((style+i)%5===1){
         for(let j=0;j<51;j++)rect('#d0cbbb',x,54+j*3,75,2)
         rect('#73716e',x,205,75,4)
       }
       if((style+i)%4===2){
         rect(style===2?'#3a474a':'#2c3a3e',x+6,57,71,161)
         rect('#c9d4d3',x+62,57,8,162)
       }
       if(i===0&&style<4){
         // The coloured apron is a separate object, in front of the
         // guardrail. The room behind it should only show glass or a blind.
         const top=[52,124,84,102][style]
         for(let k=0;k<7;k++)rect(k%2?'#b5aca0':'#928f83',x+6+k*9,top,9,242-top)
         rect('#59666a',x+4,top,70,4)
       }
       if(i===2&&style>4)rect('#989588',x,62,34,186)
       rect('#dae1df',x-4,3,6,249)
       rect('#8da3ae',x+2,3,2,249)
     }
     if(style<4){
       // Shadow of the balcony soffit across all three upper panes.
       const shade=p.createLinearGradient(0,0,0,136)
       shade.addColorStop(0,'rgba(23,31,35,.43)')
       shade.addColorStop(1,'rgba(32,36,36,0)')
       rect(shade,0,0,256,137)
     }
     rect('#e3e4e1',4,47,248,6)
     rect('#c7d4d9',4,4,247,5)
     rect('#d7dddc',3,244,250,6)
     if(style>=4)rect('#d3dad6',3,162,250,5)
   }else if(style<10){
     const c=style===8?'#d4d9d8':'#939eac'
     for(let i=0;i<17;i++)rect(c,4+i*15.4,2,3.3,251)
     for(const y of [2,56,244])rect(c,3,y,249,8)
   }else if(style===10){
     rect('#d6d5c7',0,0,256,256)
     rect('#4b5256',12,12,153,232)
     for(let i=0;i<21;i++)rect('#b2b8b4',14+i*7,14,3,228)
     rect('#bb4d37',189,33,51,16)
     rect('#767e7d',191,67,49,7)
   }else{
     rect('#d8d9cc',0,0,256,256)
     for(let j=0;j<10;j++)rect('#686d6b',9,12+j*23,238,10)
   }
   p.restore()
 }
 const bayTex=new T.CanvasTexture(bays)
 bayTex.colorSpace=T.SRGBColorSpace;bayTex.anisotropy=5
 const bayMat=new T.MeshLambertMaterial({map:bayTex,alphaTest:.44})
 function bay(style,x,y,z,w,h,a=0){
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let k=0;k<4;k++)uv.setXY(k,(style%4*256+2+252*uv.getX(k))/1024,1-(Math.floor(style/4)*256+254-252*uv.getY(k))/768)
   g.rotateY(a);g.translate(x,y,z);facades.push(g)
 }
 
 // The three small square lights above the hall, dark recess and blue
 // square-screen brise soleil are clear in the 2017 Star Court C photo.
 // Keep the screen, doors, rail and concrete cheeks as separate volumes.
 function linkFace(u,central){
   const pCount=panels.length,dCount=detail.length
   const x=u+6.09,span=central?24.61:23.97
   // Both C and D have deep masonry reveals. Cut out the full entrance
   // and the blue screen, leaving the back wall and real jamb returns.
   const r=5.195
   for(const s of [-1,1]){
     const side=span*.5-r
     box('#817c76',x-.17,12.29,s*(r+side*.5+.73),1.22,24.58,side+1.46)
     box('#d2c8b8',x+.56,12.08,s*(r+.5*side),.426,23.29,side)
     box('#736e65',x+.41,11.83,s*(span*.5+1.38),1.17,23.8,2.53)
     box('#a6a394',x+.95,12.05,s*11.58,.32,23.81,.36)
     metal('#867e72',x+.491,9.711,s*5.17,1.263,17.063,.072)
     metal('#b6aca1',x+.63,3.131,s*5.09,1.37,4.11,.147)
     for(let j=0;j<4;j++)metal('#878179',x+.38,2.213+j*1.051,s*5.006,1.102,.061,.078)
   }
   box('#797b76',x-.17,21.28,0,1.22,6.61,10.399)
   box('#d2c8b8',x+.56,20.929,0,.426,5.601,10.399)
   box('#676159',x+.25,9.651,0,1.351,.517,10.391)
   box('#aeaaa3',x+.518,9.708,0,.781,.437,10.39)
   for(const z of [-4.41,0,4.41]){
     box('#e8dfcf',x+.91,21.34,z,.41,1.8,1.93)
     box('#554f48',x+1.14,21.34,z,.147,1.41,1.46,7)
     box('#7c9497',x+1.249,21.28,z,.114,1.226,1.09,1)
     metal('#d7d7ce',x+1.3,21.34,z,.16,1.21,.064)
     metal('#b9b6a9',x+1.27,20.683,z,.431,.115,1.57)
   }
   for(let i=-4;i<=4;i++)metal('#b4aa9d',x+.793,20.97,i*2.19,.042,5.26,.041)
   for(let j=0;j<6;j++)metal('#b8b2a6',x+.792,18.35+j*1.03,0,.046,.039,span)
   box('#273743',x-.027,13.86,0,.196,7.93,10.41,7)
   windowBay(x+.087,13.92,0,9.92,7.43,5,pi/2,false,'#334957')
   for(let s of [-1,1])metal('#536579',x+.69,13.91,4.881*s,1.296,7.48,.079)
   const blue='#4d7c9f'
   // The coloured portals on the street side have a continuous grid
   // of warm stone joints terminating against the blue metal screen.
   for(const s of [-1,1]){
     const side=(span*.5-5.2)
     for(let j=1;j<5;j++)metal('#9b958a',x+.787,9.51,s*(5.2+.2*side*j),.051,17.71,.037)
     for(let j=0;j<17;j++)metal('#a59d90',x+.792,1.21+1.036*j,s*(5.18+.5*side),.063,.033,side)
     for(let j=0;j<3;j++)metal('#887f71',x+.954,5.26+4.43*j,s*4.958,.48,.184,.32)
     metal('#dcd7cd',x+1.167,12.06,s*5.26,.833,13.04,.181)
   }
   metal('#d0caba',x+1.1,18.262,0,.853,.262,10.57)
   metal('#958e83',x+1.16,18.093,0,.852,.077,10.46)
   for(let j=0;j<=2;j++){
     const y=9.926+j*3.966
     metal(blue,x+1.24,y,0,.399,.179,14.11)
     metal('#5b87a7',x+1.44,y+.038,0,.14,.085,14.18)
   }
   for(let s of [-1,1])for(let z of [2.061,3.57])
     metal(blue,x+1.553,13.9,z*s,.314,7.87,.247)
   for(let i=0;i<=20;i++){
     const y=10.37+.351*i
     if(i>4&&i<8)continue
     metal(blue,x+1.49,y,0,.238,.104,4.01)
   }
   for(let i of [0,1,4,5]){
     const y=11.7+1.11*i
     metal(blue,x+1.456,y,0,.279,.122,7.41)
   }
   metal('#4d80a5',x+1.741,13.88,0,.264,2.16,2.34)
   metal('#5689ae',x+1.88,13.88,0,.055,1.997,2.19)
   for(let h of [3.11,7.54]){
     windowBay(x+.067,h,0,10.14,h<4?3.91:3.54,6,pi/2,h<4,'#283a42')
     for(const s of [-1,1]){
       metal('#e2e0d8',x+.31,h,s*5.02,.244,3.77,.146)
       if(h<4){
         for(let j=1;j<=4;j++)metal('#e5e5d9',x+.337,2.62,s*(.87+j*.77),.188,2.91,.116)
         metal('#bcc6b7',x+.589,3.48,s*4.941,.95,.112,.105)
       }
     }
     if(h>4){
       metal('#b4b8b1',x+.413,6.893,0,.174,.134,10.24)
       metal('#dfdace',x+.452,8.473,0,.128,.076,10.19)
       metal('#6f695e',x+.543,5.52,0,1.148,.664,10.33)
     }
   }
   // Pale aluminium vestibule doors and the full-width return on
   // the first-floor guardrail distinguish the entrance in the C photo.
   for(let j=-3;j<=3;j++){
     const z=j*1.659
     metal('#d9dcda',x+.458,2.645,z,.224,3.072,.157)
     metal('#d3d3c7',x+.458,7.663,z,.133,3.061,.092)
     if(j===3)continue
     metal('#e3e2d4',x+.458,1.466,z+.826,.229,.646,1.514)
     metal('#d8d8cd',x+.458,2.638,z+.826,.216,.203,1.532)
     metal('#c9c4b8',x+.458,4.124,z+.823,.204,.174,1.611)
     metal('#d9d9ca',x+.835,5.121,z+.843,.21,.075,.457)
   }
   metal('#8e877a',x+.781,5.516,0,.783,.581,10.19)
   metal('#665f54',x+.958,5.19,0,.418,.13,10.15)
   for(let s of [-1,1])metal('#d7d8c8',x+.662,7.496,s*4.94,.791,3.269,.089)
   metal('#a07c49',x+1.112,5.141,-6.044,.278,.89,1.49)
   for(let j=0;j<3;j++)metal('#825e35',x+1.273,4.91+j*.216,-6.044,.068,.087,1.24)
   for(let j=0;j<6;j++){
     const h=(6-j)*.191
     box('#b7b3a8',x+2.15+j*.467,h/2,0,.484,h,10.89,4)
     metal('#d6d4c9',x+2.36+j*.467,h+.017,0,.072,.046,10.93)
   }
   box('#cac5b6',x+.974,.571,0,2.039,1.143,10.91)
   metal('#747573',x+.93,1.151,0,.918,.021,3.26)
   for(const s of [-1,1]){
     box('#a49f91',x+3.01,.53,s*5.75,3.84,1.024,.531)
     rod(iron,[x+1.4,2.02,s*5.71],[x+4.43,.94,s*5.71],.083,true)
     metal(iron,x+1.43,1.56,s*5.71,.089,.91,.087)
     metal(iron,x+4.41,.59,s*5.71,.089,.81,.089)
     if(s<0)continue
     for(let z of [6.69,8.62]){
       rod(iron,[x+1.11,2.1,z],[x+9.49,.94,z],.09,true)
       for(let i=0;i<5;i++)metal(iron,x+1.21+i*2.027,1.613-.281*i,z,.081,1,.081)
     }
   }
   box('#a9a296',x+5.39,.58,7.65,8.64,.25,2.54,4,0,0,-.133)
   // The north-west aerial shows the three entrance screens on the
   // street face. Rotate the assembly around its own centre line only.
   if(!central){
     const m=new T.Matrix4().makeRotationY(pi).setPosition(2*u,0,0)
     for(let i=pCount;i<panels.length;i++)panels[i].applyMatrix4(m)
     for(let i=dCount;i<detail.length;i++)detail[i].applyMatrix4(m)
   }
 }
 function linkHits(x,s=1,sx=1,sz=1,central=false){
   const facing=central?1:-1
   const f=(u,z,w,d,h)=>solid((x+facing*(6.09+u))*sx*s,z*facing*sz*s,w*sx,d*sz,h)
   for(let k of [-1,1])f(.43,k*(central?10.37:10.21),1.51,central?10.56:10.26,24.61)
   f(.949,0,2.011,10.8,1.144)
   for(let i=0;i<6;i++)f(2.15+i*.467,0,.473,10.91,(6-i)*.191)
   for(let j=0;j<9;j++)f(1.61+j*.94,7.65,.94,2.54,1.21-j*.135)
 }
 function hallSign(name,u){
   const facing=u===0?1:-1
   ink((p,W,H)=>{
     const gold=p.createLinearGradient(0,5,0,H)
     gold.addColorStop(0,'#fff2a3');gold.addColorStop(.52,'#efc354');gold.addColorStop(1,'#bd871c')
     p.fillStyle=gold;p.textBaseline='middle';p.textAlign='center'
     p.font='bold 66px KaiTi, "Microsoft YaHei", sans-serif'
     p.fillText(name.slice(0,3),114,77,219)
     p.fillText('座',355,78,63)
     p.font='bold 123px Georgia, serif'
     p.fillText(name.trim().split(' ')[1],275,65,97)
   },u+7.207*facing,18.929,0,7.48,1.73,facing*pi/2,.137,398,124)
 }

 // The move-in guide distinguishes split-level gallery accommodation
 // from the paired suites. The field aerial shows four blue aprons
 // between the stair slot and the east gable of Yuntian A. On the linked
 // side the visible count is less clear. Estimate six and rotate the paired
 // courts as a whole. The direction and amount of the step are estimates.
 const riseLinked=1.72
 const splitX=w=>w*(6.5/11*(1-12/88)-.5+6/88)
 function hall(name,x,z,w,d,star=false,central=false){
   start(name,x,z)
   const pitch=4.56,H=pitch*6+.57,half=w*.5,tone=star?'#999990':'#989991',postColor='#d7d9d2'
   const n=central?19:star?15:11,dx=(w-12)/n
   const split=!star&&!central,cut=splitX(w)
   const stratum=split?riseLinked:0
   const levels=split?[[0,6,riseLinked],[7,4,0]]:[[0,n,0]]
   for(const dir of [-1,1]){
     const z=dir*d/2
     box(tone,0,H/2,z,w,H,13.14)
     solid(0,z,w,16.89,H+.33)
     if(split){
       const linkedWidth=(cut+half),xm=-half+linkedWidth*.5
       box('#898882',xm,H+stratum*.5,z,linkedWidth,stratum,13.15)
       solid(xm,z,linkedWidth,16.42,H+stratum+.24,H+.068)
       box('#6c6f69',xm,H+stratum+.127,z,linkedWidth-.21,.24,13.33,7)
       box('#6b6d69',cut+(half-cut)*.5,H+.127,z,half-cut-.21,.21,13.29,7)
       for(let s of [-1,1]){
         metal('#83857d',xm,H+stratum+.249,z+s*6.45,linkedWidth,.39,.25)
         metal('#83857d',cut+(half-cut)*.5,H+.249,z+s*6.45,half-cut,.39,.25)
       }
       metal('#787973',cut-.074,H+stratum+.31,z,.238,.429,13.11)
     }else{
       metal('#b3b4ac',0,H+.062,z,w+.32,.161,14.41)
       box('#7c8080',0,H+.189,z,w-.41,.102,12.97,7)
     }
     for(let side of [-1,1]){
       const base=side<0?stratum:0,h=H+base
       box(tone,side*(half-3),h*.5,z,5.92,h+.06,16.08)
       box('#867f76',side*(half-3),h+.33,z,5.86,.39,16.19)
       box('#b6b5ab',side*(half-3),h+.57,z,6.14,.125,16.46)
       if(central){
         // On the west ends of H the aerial shows one deep uninterrupted
         // vertical recess broken by pale floor slabs, not six punch windows.
         box('#686a64',side*(half+.071),h*.5,z,.148,h-.127,3.953,7)
         for(const f of [-1,1]){
           box('#a19d92',side*(half+.516),h*.5,z+f*2.137,1.07,h-.049,.423)
           metal('#83867e',side*(half+.199),h*.5,z+f*6.57,.241,h-.238,.183)
         }
         metal('#c7c8bf',side*(half+.39),h+.316,z,1.62,.317,4.649)
       }
       if(split){
         box('#979790',side*(half+.016),h*.5,z,.115,h+.08,16.11,7)
         metal('#7e807b',side*(half+.106),.413,z,.109,.647,16.13)
         for(const f of [-1,1]){
           metal('#898985',side*(half+.145),h*.5,z+f*1.61,.194,h-.09,.251)
           metal('#898983',side*(half+.139),h*.5,z+f*7.75,.094,h,.125)
         }
         metal('#6c706f',side*(half+.041),h+.098,z,.229,.129,16.23)
       }
       for(let j=0;j<6;j++){
         let y=j*pitch+base
         const X=side*half
         if(star){
           metal(ivory,X+side*.58,y+4.31,z+1.31,1.81,.27,6.27)
           metal('#c7cec7',X+side*1.39,y+.72,z+1.31,.22,1.43,6.13)
           for(let a of [-1,1])metal('#c7cec7',X+side*.79,y+.72,z+1.31+a*3.044,1.53,1.43,.12)
           metal('#e0e1da',X+side*1.41,y+1.466,z+1.31,.245,.11,6.219)
           metal('#777c77',X+side*1.42,y+1.916,z+1.31,.079,.064,6.193)
           bay(5,X+side*.036,y+2.11,z+1.3,4.11,3.85,side*pi/2)
         }else if(central){
           box('#35444b',X+side*.166,y+2.237,z,.083,3.811,3.659,1)
           bay(7,X+side*.228,y+2.277,z,2.75,3.427,side*pi/2)
           box('#d4d7d0',X+side*.624,y+.221,z,1.42,.307,4.062)
           box('#b8bbb3',X+side*1.197,y+.741,z,.158,.896,3.792)
           metal('#e1e0d6',X+side*1.198,y+1.204,z,.236,.128,3.881)
           metal('#777a76',X+side*1.21,y+1.512,z,.057,.063,3.784)
           for(const k of [-1,1])metal('#939289',X+side*1.198,y+1.37,z+k*1.489,.071,.357,.078)
         }else{
           box('#cccfc6',X+side*.28,y+2.44,z,.74,3.06,2.69)
           bay(6,X+side*.69,y+2.61,z,2.39,2.75,side*pi/2)
           metal('#dddcd0',X+side*.49,y+4.159,z,1.42,.412,3.18)
           metal('#e5e4dc',X+side*.58,y+1.02,z,1.22,.343,2.92)
         }
       }
     }
     for(let s of [-1,1]){
       const exterior=z+s*6.57,a=s===1?0:pi
       const projecting=(star||central)&&s===dir
       for(let j=0;j<6;j++){
         const y0=j*pitch+.163
         if(!projecting)for(const [from,nBays,offset]of levels){
           const x=-half+6+(from+nBays*.5)*dx,L=nBays*dx+.33
           box('#dfe0d7',x,y0+.098+offset,exterior+s*.93,L,.282,2.04)
           metal('#cbd1ce',x,y0+1.58+offset,exterior+s*1.81,L,.077,.104)
         }
         for(let i=0;i<n;i++){
           let x=-half+6+(i+.5)*dx
           if(split&&i===6)continue
           const y=y0+(i<6?stratum:0)
           const toneIndex=(i*3+j*7+dir*3+101+Math.floor(Math.cos(i*1.13+j)*3))%4
           if(projecting){
             const bayWidth=i%4===3?1.83:3.94
             box('#bcbab3',x,y+2.38,exterior+s*.385,bayWidth,3.33,.92)
             bay(toneIndex+4,x,y+2.33,exterior+s*.861,bayWidth-.32,2.97,a)
             metal(white,x,y+4.08,exterior+s*.615,bayWidth+.411,.211,1.625)
             metal('#777c78',x,y+.679,exterior+s*.527,bayWidth+.15,.111,1.16)
             bay(8,x,y+1.27,exterior+s*1.09,bayWidth,1.037,a)
           }else{
             bay((star?4:0)+toneIndex,x,y+2.21,exterior+s*.053,dx*.747,3.699,a)
             bay(8,x,y+.982,exterior+s*1.778,dx-.136,1.23,a)
             if(split){
               // Water-blue spandrel beside the wire panel on each landing.
               const hue=['#479fb1','#4f8a9f','#2e96b5','#559aac'][toneIndex]
               box(hue,x-s*1.39,y+1.021,exterior+s*1.832,1.61,1.113,.089,7)
               if((i+j+dir+2)%4===1)
                 metal(toneIndex%2?'#dacfb3':'#8192a0',x+.093,y+2.575,exterior+s*1.05,.973,1.242,.035)
             }
             const u=x+s*(dx*.347)
             metal('#d5d8d0',u,y+3.27,exterior+s*.579,1.24,.888,1.01)
             bay(10,u,y+3.27,exterior+s*1.103,1.23,.872,a)
             if((i+3*j+s*dir)%9===0){
               metal(['#4f7c8a','#6e95ac','#ab7568'][j%3],x-.71,y+1.284,exterior+s*1.865,.711,.751,.045)
             }
           }
         }
       }
       for(let j=1;j<n;j++){
         const x=-half+6+j*dx
         if(!projecting){
           const h=H+(j<=6?stratum:0)
           box('#bdbfb6',x,h*.5,exterior+s*.606,.185,h,1.54)
           metal(postColor,x,h*.5,exterior+s*1.751,.104,h,.104)
         }else if(j%4===0){
           box('#909089',x,H*.5,exterior+s*1.63,3.44,H,4.43)
           metal('#777a77',x+1.63,H*.5,exterior+s*3.74,.161,H,.155)
           if(central){
             metal('#a49e90',x-1.687,H*.5,exterior+s*3.864,.147,H,.149)
             metal('#c5c5bc',x,H+.09,exterior+s*1.653,3.724,.253,4.817)
             for(let y=1;y<6;y++)metal('#85867e',x,y*pitch,exterior+s*3.894,3.226,.048,.078)
           }
         }
       }
       for(const [start,count,base]of levels){
         const x=-half+6+(start+count*.5)*dx
         box('#dbdbcd',x,H-.069+base,exterior+s*.939,count*dx+.49,.431,2.17)
         box('#77786d',x,.39+base*.5,exterior+s*.099,count*dx,.74+base,.229)
         if(base>.24){
           // Close the exposed base of the upper wing back to the wall.
           // Leave the walls and rails flush with the ground at the low end.
           box('#797874',x,base*.5,exterior+s*.831,count*dx+.068,base+.241,1.737)
           metal('#95978e',x,.239,exterior+s*1.73,count*dx+.189,.24,.16)
           for(let b=0;b<count;b+=2){
             const u=x+(b+.52-count*.5)*dx
             bay(11,u,.96,exterior+s*1.728,1.84,.59,a)
             metal('#b9bbb0',u,1.301,exterior+s*1.768,2.018,.067,.284)
           }
         }
       }
       if(split){
         // The north view shows a dark slot next to a solid stair return,
         // with two sets of small square openings. Do not bridge it with
         // the gallery slab or its horizontal rail.
         const h=H+stratum,shaft=cut+dx*.188
         box('#494644',cut,h*.5,exterior+s*.053,dx-.068,h,.167,7)
         box('#706b67',cut-dx*.443,h*.5,exterior+s*.855,dx*.107,h,1.721,7)
         box('#888880',shaft,H*.5,exterior+s*1.03,dx*.64,H+.131,2.11,7)
         metal('#b1b2a9',shaft,H+.169,exterior+s*1.083,dx*.676,.207,2.336)
         metal('#757570',shaft-dx*.284,H*.5,exterior+s*2.111,.112,H,.155)
         metal('#686969',shaft-dx*.303,H*.5,exterior+s*1.089,.332,H-.138,2.109)
         metal('#737471',cut-dx*.352,h*.5,exterior+s*.237,.18,h,.171)
         for(let j=0;j<3;j++){
           metal('#94978f',cut-dx*.352,1.24+j*9.12,exterior+s*.227,.281,.227,.258)
         }
         for(let f=0;f<6;f++){
           const y=2.38+pitch*f
           for(let k of [-1,1]){
             bay(6,shaft+k*.985,y,exterior+s*2.109,.978,1.288,a)
             metal(ivory,shaft+k*.985,y-.684,exterior+s*2.17,1.12,.091,.258)
           }
         }
       }
       for(let k of [-1,1]){
         const x=k*(half-5.65),h=H+(k<0?stratum:0)
         metal('#acaea8',x,h*.5,exterior+s*1.613,.198,h,.183)
         metal('#d9dbcb',x,h+.122,exterior+s*.967,.211,.199,1.568)
         for(let i=0;i<6;i++)metal('#838783',x,1.88+i*pitch,exterior+s*1.422,.337,.172,.588)
       }
       for(let k of [-1,1]){
         const h=H+(k<0?stratum:0),x=k*(half-2.916)
         if(split){
           // A narrow ladder of white transoms appears on both corners.
           // Split out full-height recessed glass behind each horizontal.
           box('#526167',x,h*.5,z+s*8.067,1.76,h-1.86,.125,1)
           for(let f of [-1,1])metal('#aaaba5',x+f*.927,h*.5,z+s*8.168,.109,h-.62,.323)
           metal('#c5c4bd',x,h*.5,z+s*8.139,.087,h-1.86,.097)
           for(let j=0;j<6;j++){
             const y=j*pitch+(k<0?stratum:0)
             for(const m of [1.08,1.868,2.541])metal('#c4c6bf',x,y+m,z+s*8.156,1.824,m===1.08?.197:.081,.178)
             box('#7a7970',x,y+3.591,z+s*8.15,1.763,1.94,.144,7)
           }
         }else for(let j=0;j<6;j++)bay(6,k*(half-3.13),j*pitch+2.55+(k<0?stratum:0),z+s*8.073,1.47,1.94,a)
       }
     }
     for(let j=0;j<6;j++){
       let x=(j-2.5)*w*.152,h=H+(x<cut?stratum:0)
       box('#8f938c',x,h+.635,z,4.66,.834,2.38)
       metal('#bfc5bd',x,h+1.16,z,5.02,.213,2.73)
       bay(11,x,h+.651,z+1.213,3.43,.54)
       if(j%2)post('#777b7b',x+2.383,h+1.72,z+.472,.113,3.47)
     }
     contact(0,z+8.01,w+6,10);contact(0,z-8.01,w+6,10)
   }
   // The lower western link joins the north and south residential wings.
   const u=central?0:-w*.4
   // The 2025 facilities plan marks H's connecting block 7F and both
   // flanking bars 6F. Its upper return clears their shared ridge.
   if(central){
     const len=d-13.62
     box('#b4b3a9',0,28.074,0,11.83,7.418,len)
     solid(0,0,11.83,len,32.406,24.39)
     metal('#bec0b7',0,31.931,0,12.17,.381,len+.42)
     box('#a7a89e',0,32.24,0,11.73,.316,len-.38,7)
     for(const x of [-4.87,4.87]){
       metal('#babdb1',x,32.457,0,.395,.117,len-.396)
       for(let z=-15;z<=15;z+=5)metal('#82857d',x,32.559,z,.407,.092,.193)
     }
     for(const k of [-1,1]){
       const x=5.966*k
       metal('#b9b8b0',x,32.433,0,.266,.42,len+.36)
       metal('#bfbdb5',x,27.978,0,.34,.273,len+.31)
       for(let j=-3;j<=3;j++){
         const z=j*5.36
         for(const y of [26.13,29.8]){
           bay(7,x,y,z,3.62,2.36,k*pi/2)
           metal('#d1cfc0',x+k*.212,y-1.209,z,.52,.135,3.79)
         }
         metal('#9d9d94',x+k*.117,28.24,z-2.57,.314,7.211,.278)
       }
     }
     for(const k of [-1,1]){
       metal('#9d9c91',0,32.407,k*len*.5,12.17,.459,.274)
       for(let j=-1;j<=1;j++)bay(7,j*3.46,30.251,k*(len*.5+.036),2.57,2.02,k>0?0:pi)
     }
   }
   box('#babbb4',u,11.96,0,11.87,23.92,d-13.19)
   solid(u,0,11.87,d-13.19,24.43)
   metal('#b9b9ae',u,24.147,0,12.55,.552,d-13.15)
   for(let s of [central?-1:1])for(let j=0;j<5;j++){
     for(let i=-2;i<=2;i++){
       const entry=j===0&&i===0
       windowBay(u+s*5.978,entry?2.31:2.76+j*4.53,i*7.42,entry?5.73:3.42,entry?4.21:2.62,3,s*pi/2,entry)
     }
   }
   // The court entrance is separate from the tall blue street screen.
   // A light canopy and two vertical returns shelter its inner doors.
   const innerS=central?-1:1
   const inner=u+innerS*6.09
   for(let sign of [-1,1]){
     const z=sign*3.43
     metal('#8f918a',inner+innerS*.37,12.01,z,.977,23.82,.281)
     metal('#cacbbf',inner+innerS*.27,11.98,sign*11.54,.741,23.73,.31)
     metal('#b4b5aa',inner+innerS*1.71,2.441,z,.159,4.81,.151)
     rod('#808984',[inner+innerS*.291,6.19,z],[inner+innerS*2.39,4.87,z],.076,true)
     metal('#d0cdc2',inner+innerS*.461,2.32,sign*3.024,.953,3.95,.17)
     for(let j=0;j<5;j++)metal('#d0cbbf',inner+innerS*.274,4.36+4.53*j,7.41*sign,1.064,.177,4.06)
   }
   for(let j=0;j<5;j++){
     const y=4.91+j*4.49
     metal('#bbb7ad',inner+innerS*.06,y,0,.423,.174,33.87)
     metal('#a8aaa1',inner+innerS*.23,y+.116,0,.267,.105,33.87)
   }
   box('#6f8584',inner+innerS*1.431,4.76,0,2.94,.147,7.17,1)
   for(let k=0;k<=6;k++)metal('#b4b6ac',inner+innerS*1.53,4.87,-3.54+k*1.18,2.88,.11,.092)
   metal('#777e78',inner+innerS*3.013,4.728,0,.166,.381,7.32)
   for(let j=-2;j<=2;j++)metal('#eeebd0',inner+innerS*1.68,4.645,1.31*j,.256,.13,.097)
   metal('#8c8880',inner+innerS*.288,.293,0,.361,.519,32.98)
   linkFace(u,central);linkHits(u,1,1,1,central);hallSign(name,u)
   box(pave,1,.037,0,w+2,.075,d-17.22,4)
   racks(central?-41:-11,-d/2+10.84,8);racks(central?19:5,d/2-10.74,7)
   const layer=new T.Mesh(mergeGeometries(facades),bayMat)
   layer.receiveShadow=true;group.add(layer);facades.length=0
   complete()
   return {group,w,d}
 }
 // Inferred counterparts share the meshes of the two reference courtyards.
 // Each has its own footprint, sign, planting and collision volumes.
 function companion(ref,name,x,z,w,d,s){
   start(name,x,z)
   const sx=w/ref.w,sz=d/ref.d
   group.scale.set(sx,1,sz);group.rotation.y=s<0?pi:0
   for(let item of ref.group.children)if(item.material!==type)group.add(item.clone())
   const u=-.4*ref.w
   hallSign(name,u);linkHits(u,s,sx,sz)
   group.add(new T.Mesh(mergeGeometries(lettering),type));lettering.length=0
   for(let f of [-1,1]){
     solid(0,f*d/2,w,16.89*sz,28.27)
     if(ref===balcony){
       const dx=splitX(w)+w*.5
       solid(-s*(w-dx)*.5,f*d/2,dx,16.42*sz,28.17+riseLinked,28)
     }
   }
   solid(-s*w*.4,0,11.87*sx,(ref.d-13.19)*sz,24.43)

 }

 // Planted courtyards traced from the August 2025 campus utilities plan.
 // Keep the inner pedestrian route between the low beds and the stairs.
 // Building copies therefore share a facade but not a repeated forecourt.
 function residenceCourt(index){
   function lawn(x,z,w,d,r=0,c='#769251'){
     box('#bdb9aa',x,.151,z,w,.148,d,7,r)
     box(c,x,.231,z,w-.516,.086,d-.516,3,r)
   }
   function ellipse(x,z,w,d,r=0){
     piece(cylinder,'#bbb6aa',7,x,.171,z,w,.16,d,r)
     piece(cylinder,'#769258',3,x,.233,z,w-.293,.092,d-.293,r)
   }
   function line(x,z,u,v,n,h,t=0){
     for(let k=0;k<n;k++){
       const a=n===1?.5:k/(n-1)
       tree(x+a*(u-x),z+a*(v-z),h*(1+.096*Math.cos(index+k*2.1)),t)
     }
   }
   function hedge(x,z,u,v,n){
     for(let k=0;k<n;k++){
       const a=(k+.5)/n,m=1+.097*Math.cos(k*2.46+index)
       piece(bush,k%2?'#608334':'#587938',5,x+a*(u-x),.904,z+a*(v-z),1.43*m,.936*m,1.27*m)
     }
   }
   function polygon(path,c='#739053'){
     const patch=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)))
     piece(new T.ShapeGeometry(patch),c,3,0,.233,0,1,1,1,0,-pi/2)
     for(let j=0;j<path.length;j++){
       const [x,z]=path[j],[u,v]=path[(j+1)%path.length]
       box('#b6b4a6',(x+u)*.5,.169,(z+v)*.5,Math.hypot(u-x,v-z)+.15,.192,.31,7,-Math.atan2(v-z,u-x))
     }
   }
   switch(index){
    case 0:
      for(const k of [-1,1])for(const j of [-1,1]){
        const bedZ=j<0?-13.73:10.1
        lawn(k*37.93,bedZ,39.6,4.97,0,'#678744')
        line(k*22,bedZ,k*54,bedZ,3,7.63,k<0?1:0)
        hedge(k*27,bedZ,k*38,bedZ,6)
      }
      break
    case 1:
      lawn(-4,-8.93,31,4.38);line(-17,-8.81,8,-8.81,3,7.4,1)
      patch(7.43,8.72,8.13,4.14);lawn(24.62,7.92,15.24,4.75)
      line(19,7.73,30,7.73,2,6.55)
      polygon([[15,-10],[30,-10],[18,-2]])
      break
    case 2:
      lawn(15.6,-1.64,13.45,20.28)
      ellipse(-4.26,0,6.36,10.63,-.56)
      hedge(-6.4,-6.29,-2.11,5.62,6);line(15,-9,15,6,3,8.11)
      lawn(-30,1.4,18.18,16.28);line(-34,1,-24,1,2,6.75,1)
      break
    case 3:
      lawn(-11,-.49,14.3,18.75)
      ellipse(9.03,.277,6.2,10.44,.46)
      hedge(11,-6.1,7,5.73,7);line(-11,-7.5,-11,7.5,2,8.171,1)
      lawn(27,1.07,10.23,17.13);tree(27,1,6.54)
      break
    case 4:
      lawn(-25.41,-.73,26,16.11);line(-34.86,-.61,-16.14,-.61,3,7.32)
      lawn(11.95,7.32,21.57,4.31);lawn(6.19,-7.16,9.33,6.03)
      hedge(3,7.53,19.81,7.53,8);tree(5,-7.1,8,1)
      break
    case 5:
      polygon([[-21,8.62],[-21,-1.22],[-11,-6.21],[1,-3.26],[6,4.32],[-1.37,8.62]])
      polygon([[-16,-10.93],[13,-10.93],[18,-4.31],[5,-5.11]])
      lawn(26.06,3.51,16.64,12.07)
      line(-16,4.44,-3,4.44,2,7.72);tree(27,2.22,8.23,1)
      hedge(21.1,7.04,31.1,7.04,6)
      break
    case 6:
      for(const k of [-1,1]){
        lawn(3.43,k*7.21,54.72,5.54)
        line(-17.4,k*7.14,25.52,k*7.14,4,8.53,k<0?0:1)
        hedge(-11,k*7.72,2,k*7.72,6)
      }
      lawn(-40.16,0,13,17.88)
      break
    case 7:
      polygon([[-27,-9.52],[34,-9.52],[14,-.97],[-1,1.11],[-20,-1.12]])
      polygon([[-27,3.24],[-11,6.17],[16,2.63],[37,-5.81],[38,2.61],[15,10.36],[-27,10.36]])
      hedge(5.35,8.11,32.33,-1.94,14)
      line(-17,-6.21,12,-6.21,3,8.18)
      line(15,7.41,32,.18,3,6.6,1)
      break
    case 8:
      for(const x of [-34.42,-9.3,15.82]){
        lawn(x,.03,18.91,17.462)
        line(x-4.81,0,x+4.81,0,2,7.38,1)
        hedge(x-4.47,5.44,x+4.47,5.44,5)
      }
      break
    case 9:
      lawn(-9.91,-3.43,36.89,9.56)
      polygon([[12,-7.24],[37,-7.24],[24,8.43],[18.24,7.96]])
      hedge(-22,.08,3,.08,12)
      line(-23,-4.2,2,-4.2,3,8.01,1);tree(27,-3.21,7.52)
      break
    case 10:
      polygon([[-31,-8.06],[14,-8.06],[-14,3.13],[-31,5.21]])
      polygon([[-14,8.97],[7,.72],[18,-2.04],[18,8.97]])
      line(-24,-4.56,-4,-4.56,2,7.81,1)
      hedge(-3,7.19,13.13,2.69,8);tree(11,7.03,6.32)
      break
    case 11:
      lawn(8.7,.86,47.46,12.11)
      line(-11,.56,28,.56,5,7.43)
      hedge(-10.42,-3.07,23.74,-3.07,14)
      break
    case 12:
      polygon([[-26,-6.77],[12,-6.77],[16,-3.1],[8,4.01],[-18,-1]])
      polygon([[-25,-1.14],[-7,4.57],[11,8.93],[-25,8.93]])
      hedge(-19.64,-2.86,7.2,1.06,13)
      line(-18,5.01,-10,6.41,2,6.65)
      tree(7.46,-3.11,7.48,1)
      break
    case 13:
      lawn(9.62,.11,39.81,17.19,0,'#829852')
      line(-6,-5.91,25.81,-5.91,4,7.2)
      hedge(27.46,-5.24,27.46,6.13,6)
      break
   }
 }
 // Re-use the expensive three courtyard meshes. A half-turn places the
 // east or west link against the correct street, without mirroring labels.
 const suite=hall(...courts[7].slice(0,5),true)
 const balcony=hall(...courts[5].slice(0,5))
 hall(...courts[0].slice(0,5),false,true)
 for(let i=1;i<courts.length;i++){
   if(i===1||i===5||i===7)continue
   const [name,x,z,w,d,s,projecting]=courts[i]
   companion(projecting?suite:balcony,name,x,z,w,d,s)
 }
 // The orthophoto shows collector runs mostly on the southern roofs,
 // clustered beside the short link. Their lengths and the offset stair
 // cores differ even between neighbouring courtyards.
 for(const [i,court] of courts.entries()){
   const [name,x,z,w,d,s,projecting,length,offset,kit]=court
   start(name+' · 端部与屋面',x,z)
   residenceCourt(i)
   if(i===1){
      group.name='星天苑 G 座 · 独立门厅与缓坡'
      xingG(group,wall)
      box(pave,2,.046,0,85,.092,39.14,4)
      for(const e of [-1,1])for(const [u,h] of [[-82,10.83],[-69,11.38],[-55,9.92]]){
        tree(u,e*12.14,h,e===1?1:0)
        patch(u,e*12.14,5.6,2.67)
      }
      const courtyard=new T.Mesh(mergeGeometries([...panels,...detail]),material)
      courtyard.castShadow=courtyard.receiveShadow=true
      group.add(courtyard);panels.length=detail.length=0
      continue
   }
   const link=-w*.4*s
   if(!s){
      rooflight(0,32.49,0,10.24,22.41,12)
      for(const e of [-1,1])for(const k of [-1,1]){
        box('#8b8b82',k*48.33,14.1,e*(d*.5+7.21),4.27,28.18,2.83)
        for(let j=0;j<6;j++)box('#394f5b',k*48.33,2.42+j*4.52,e*(d*.5+8.71),2.17,2.93,.134,1)
        metal('#b7b8ae',k*48.33,28.36,e*(d*.5+7.21),4.72,.31,3.18)
      }
   }else{
      const z0=(i===8?-1:1)*d*.5
      const reach=i===12?6.39:9.7
      box('#d5c9b7',link-s*(9.28+reach/2),.082,0,reach+2,.154,18.83,4)
      for(const f of [-1,1])metal('#b3a691',link-s*(9.28+reach/2),.162,f*9.26,reach+1.92,.059,.234)
      const runFrom=-w*.5+6.51,runTo=runFrom+length
      const divider=splitX(w)
      // The collectors stop on either side of the height change.
      const collectorRuns=projecting?[[runFrom,runTo,0]]:
        [[runFrom,Math.min(runTo,divider-.56),riseLinked],[divider+.57,runTo,0]]
      for(const [start,end,base] of collectorRuns){
        const length=end-start
        if(length<1.12)continue
        const u=s*(start+end)*.5,n=Math.max(1,Math.round(length/2.07))
        for(let j=0;j<2;j++){
          const z=z0-3.47+6.92*j
          box(j?'#82999d':'#617f8b',u,29.67+base,z,length,.136,6.36,1,0,.173)
          for(let k=0;k<=n;k++)
            metal('#abb9b9',u-length/2+k*length/n,29.793+base,z,.089,.097,6.44,0,.173)
          for(const f of [-1,1]){
            metal('#939b9c',u,29.75+base-.54*f,z+f*3.08,length,.109,.114)
            for(let k=-1;k<=1;k++)metal('#808d8e',u+k*length*.42,28.92+base-.27*f,z+f*3.01,.125,1.57-.54*f,.147)
          }
        }
      }
      const a=offset,b=-z0+(kit-1)*.737
      const cap=!projecting&&a*s-3.37<divider?riseLinked:0
      box('#919188',a,29.48+cap*.5,b,6.613,2.97+cap,8.43)
      box('#bdc3ba',a,31.07+cap,b,7.13,.26,8.72)
      grille(a,29.45+cap,b+4.29,3.57,1.45)
      // Beside the entrance the fire-drill photos show open-ended
      // gallery flights with white slab edges and three metal rails.
      for(const dir of [-1,1]){
        const u=link-s*6.01,z=dir*(d*.25+2.871),L=d*.5-23.86
        if(projecting){
          box('#9c9d99',u,12.44,z,2.11,24.91,5.64)
          for(let j=0;j<5;j++){
            const h=2.51+4.51*j
            box('#405661',u-s*1.13,h,z,.14,2.67,2.48,1)
            metal('#c1c4bd',u-s*1.21,h,z,.11,2.72,.096)
          }
          metal('#c5c6ba',u,24.99,z,2.58,.21,5.95)
        }else{
          box('#323a3b',u-s*.132,12.46,z,.233,24.94,L+.122,7)
          metal('#818179',u-s*.86,12.54,z+dir*(L*.5-.139),1.73,25.15,.284)
          for(let j=0;j<=5;j++){
            const y=.411+j*4.851
            metal('#d5d2c7',u-s*1.15,y,z,2.77,.517,L+.167)
            if(j===5)break
            for(let f of [-1,1])metal('#a1a59e',u-s*2.41,y+1.136,z+f*L*.342,.118,1.854,.114)
            for(let h of [.729,1.213,1.802])metal('#d8d9d1',u-s*2.463,y+h,z,.121,.101,L)
            box('#586369',u-s*.281,y+1.99,z,.114,3.56,L*.699,1)
            metal('#919992',u-s*.377,y+2.697,z,.113,.121,L*.708)
          }
        }
      }
      // D has a plain upper window and a stripe in the forecourt. C
      // has the upper guardrail, photographed separately three years later.
      if(i===5){
        const x=link-s*7.416
        rails(x,-5.082,x,5.082,5.823,1.209,1.39)
        metal('#b9b9ae',x+s*.349,5.79,0,.793,.169,10.36)
      }
      if(i===4){
        box('#b8b0a1',link+21.49,.071,0,16.84,.134,20.51,4)
        for(let k=-1;k<=1;k++){
           const z=k*5.01
           box('#a66c5d',link+20.08,.177,z,18.75,.047,.616,7)
           for(let j=0;j<9;j++)metal('#b38372',link+11.58+j*2.115,.207,z,.053,.019,.636)
        }
        for(let j=0;j<5;j++){
          const z=-6.86-j*1.237,u=link+8.417
          box('#405c49',u,.741,z,1.15,1.378,1.079,7)
          metal('#567464',u,1.459,z,1.241,.16,1.158)
          metal('#818983',u+.583,1.216,z,.064,.089,.484)
        }
        for(let z of [8.62,6.69])for(let h of [1.49,1.765])
          rod('#b6b5ad',[link+7.2,h,z],[link+15.58,h-1.16,z],.058,true)
      }
      if(kit===3){
        for(const e of [-1,1]){
          const a=offset+e*21.62
          post(iron,a,32.18,-d/2,.119,8.76)
          metal('#dadbd2',a,35.86,-d/2,.41,1.87,.378)
          rod('#7f8787',[a,34.19,-d/2],[a+3.92,28.18,-d/2+1.32],.071,true)
        }
      }
      if(i===5){
        for(const t of [-1,1]){
          box('#80796e',link-11.79,.51,t*6.81,.85,.87,1.16)
          metal('#a3a79d',link-11.79,.962,t*6.81,.92,.155,1.21)
          piece(bush,'#4c7135',5,link-11.79,1.44,t*6.81,.736,.792,.811)
          box('#4a6551',link-13.43,.662,t*8.71,1.13,1.232,.93,7)
          metal('#648369',link-13.43,1.279,t*8.71,1.27,.196,1.04)
        }
      }
   }
   for(let dir of [-1,1]){
     const x=dir*w*.5
     for(const k of [-1,1]){
       const z=k*d*.5+dir*(projecting?-5.09:5.29)
       metal('#818b89',x+dir*.151,14.05,z,.201,27.83,.201)
       for(let j=0;j<6;j++)metal('#989b92',x+dir*.153,1.13+j*4.56,z,.34,.107,.3)
     }
   }
   const mesh=new T.Mesh(mergeGeometries([...panels,...detail]),material)
   mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
   panels.length=detail.length=0
 }
 // Off-street parallel parking west of the main avenue. The long axis
 // follows the campus map direction from (945,164) to (1015,670). The
 // entire bay is beyond the pavement; its two ends open into the service lane.
 start('星天苑 A 座 · 东侧停车带',980.1,607)
 const theta=Math.atan2(70,506),ca=Math.cos(theta),sa=Math.sin(theta)
 group.rotation.y=theta
 const place=(x,z)=>[X+x*ca+z*sa,Z+z*ca-x*sa]
 const coal='#24282b',rubber='#232628',chrome='#c6d1d2',tail='#ba3233'
 // Profile rings along the vehicle. Rounded shoulder lines transition
 // into the bonnet and boot and distinguish the two different silhouettes.
 function loft(color,f,sections){
   const pts=[],tri=[]
   for(let [z,w,lo,hi] of sections){
     const bevel=Math.min(.148,(hi-lo)*.33)
     pts.push(-w*.81,lo,z,-w*.954,lo+.032,z,-w,lo+bevel,z,-w,hi-bevel,z,
       -w*.961,hi-.045,z,-w*.822,hi,z,0,hi+.036,z,w*.822,hi,z,
       w*.961,hi-.045,z,w,hi-bevel,z,w,lo+bevel,z,w*.954,lo+.032,z,w*.81,lo,z)
   }
   const end=(sections.length-1)*13
   for(let l=0;l<end;l+=13)for(let i=0;i<13;i++){
     const a=l+i,b=l+(i+1)%13
     tri.push(a,a+13,b,b,a+13,b+13)
   }
   for(let j=1;j<12;j++)tri.push(0,j,j+1,end,end+j+1,end+j)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(tri);g.computeVertexNormals()
   piece(g,color,f,0,0,0)
 }
 const tireGeo=new T.LatheGeometry([[.273,-.139],[.415,-.139],[.474,-.104],[.495,-.053],[.495,.062],[.474,.104],[.412,.139],[.271,.139]].map(p=>new T.Vector2(...p)),17)
 const spoke=new T.CylinderGeometry(1,1,1,15)
 function car(x,z,paint,suv,angle){
   const from=panels.length,small=detail.length,before=lettering.length
   const top=suv?2.284:2.093,t=suv?1.336:1.219,back=suv?-3.29:-3.15
   loft(paint,9,[[back,1.115,.41,t-.16],[back+.14,1.276,.368,t-.056],[-2.71,1.331,.343,t],[-1.81,1.345,.332,t+.02],
     [-.62,1.342,.33,t],[1.54,1.347,.33,t-.014],[2.36,1.324,.351,t-.063],[3.051,1.274,.381,t-.154],[3.263,1.052,.471,t-.272]])
   const rear=suv?-2.859:-2.3,roof=suv?-2.314:-1.36,apex=suv?.743:.54
   loft('#182730',10,[[rear,1.257,t-.024,t+.073],[roof,1.017,t-.077,top-.118],[roof+.223,1.029,t-.079,top-.056],[apex,1.054,t-.073,top-.086],[1.733,1.276,t-.089,t+.029]])
   loft(paint,9,[[roof-.067,.889,top-.168,top-.09],[roof+.179,1.048,top-.113,top-.027],[-.41,1.067,top-.092,top+.011],[apex-.091,1.035,top-.122,top-.017],[apex+.03,.889,top-.159,top-.063]])
   for(const s of [-1,1]){
     metal(coal,1.34*s,.432,0,.061,.134,2.88)
     metal(chrome,1.349*s,t-.038,-.258,.033,.045,3.317)
     metal(coal,1.353*s,.826,-.244,.019,.738,.027)
     metal(coal,1.346*s,.883,1.297,.018,.613,.022)
     rod(paint,[s*1.225,t,rear],[s*.99,top-.064,roof],.106,true)
     rod(paint,[s*1.261,t,1.713],[s*1.025,top-.066,apex],.095,true)
     rod('#20282d',[s*1.27,t,-.293],[s*1.067,top-.07,-.331],.117,true)
     if(suv){
       metal(iron,.81*s,top+.066,-.758,.066,.079,2.311)
       rod(paint,[s*1.25,t,-1.693],[s*1.057,top-.069,-1.597],.092,true)
     }
     for(let dz of [-1.267,.079])metal(chrome,s*1.369,t-.219,dz,.057,.061,.303)
     rod(coal,[s*1.209,t+.136,1.169],[s*1.427,t+.163,1.087],.063,true)
     metal(paint,s*1.448,t+.186,1.136,.286,.157,.237,-s*.15)
     metal(silver,s*1.448,t+.183,1.013,.207,.109,.035,-s*.15)
     for(let dz of [-1.979,1.992]){
       const rim=(g,c,off,r,w)=>piece(g,c,c===rubber?7:2,s*off,.492,dz,r,w,r,0,0,pi/2)
       rim(tireGeo,rubber,1.277,1,1)
       rim(spoke,iron,1.381,.308,.115)
       rim(spoke,coal,1.441,.251,.025)
       rim(spoke,chrome,1.468,.09,.024)
       for(let j=0;j<3;j++)metal(chrome,s*1.457,.492,dz,.035,.065,.504,0,j*pi/3)
     }
     metal('#233039',s*.928,t-.296,3.217,.686,.193,.096,s*.338)
     metal('#c3cede',s*.929,t-.297,3.256,.625,.145,.073,s*.338)
     metal(white,s*.929,t-.24,3.293,.598,.042,.048,s*.338)
     metal('#f9b456',s*1.194,t-.306,3.206,.071,.122,.061,s*.338)
     metal(coal,s*.866,.581,3.232,.462,.101,.041,s*.231)
     metal(silver,s*.866,.586,3.263,.297,.046,.031,s*.231)
     rod(smoke,[s*.258,t+.033,1.72],[s*.864,t+.085,1.644],.024,true)
     rod('#71787a',[s*.882,t-.101,2.998],[s*1.011,t+.018,1.685],.017,true)
     metal(tail,s*.953,t-.284,back+.02,.572,.207,.101,-s*.16)
     metal('#f39a73',s*.968,t-.219,back-.041,.307,.046,.041)
   }
   metal('#171e23',0,.754,3.269,1.259,.321,.035)
   for(let i=0;i<3;i++)metal('#67747c',0,.689+i*.071,3.301,1.186,.017,.022)
   metal(chrome,0,.938,3.285,1.286,.046,.061)
   metal(coal,0,.489,3.221,1.89,.137,.077)
   metal(coal,0,.463,back-.029,1.925,.161,.076)
   for(let q of [back-.046,3.346]){
     metal('#154f8e',0,.695,q,.646,.203,.031)
     ink((p,W,H)=>{
       p.fillStyle='#164883';p.fillRect(0,0,W,H)
       p.strokeStyle='#edf1f5';p.lineWidth=1.27;p.strokeRect(2,2,W-4,H-4)
       p.textAlign='center';p.textBaseline='middle';p.font='bold 19px Arial';p.fillStyle='#f7f9fa'
       p.fillText('NPU · '+Math.abs(z),W*.5,H*.535,W-12)
     },0,.695,q+Math.sign(q)*.023,.642,.201,q<0?pi:0,0,109,34)
   }
   const pose=new T.Matrix4().makeRotationY(angle).setPosition(x,.119,z)
   for(let i=from;i<panels.length;i++)panels[i].applyMatrix4(pose)
   for(let i=small;i<detail.length;i++)detail[i].applyMatrix4(pose)
   for(let i=before;i<lettering.length;i++)lettering[i].applyMatrix4(pose)
   const [Xc,Zc]=place(x,z)
   wall(Xc,Zc,3.118,6.35,top+.121)
   contact(x,z,5.417,9.122,.898,.147);contact(x,z,4.227,8.19,.72,.148)
 }
 box('#a9a9a1',0,.041,0,10.87,.086,83.93,7)
 box('#737675',0,.091,0,10.62,.036,83.78,11)
 for(let z of [-36,-27,-18,-9,14,23,32]){
   box('#ececdf',3.185,.118,z,3.882,.016,8.632,7)
   box('#777b79',3.185,.13,z,3.643,.019,8.39,11)
   for(let s of [-1,1])metal('#63665f',3.185+s*.895,.213,z-3.912,.672,.172,.217)
 }
 // A broad, uninterrupted crossing aligns with the open courtyard.
 box(pave,0,.142,6,10.584,.072,6.447,4)
 for(let i=0;i<9;i++)box('#efe7d4',-4.9+i*1.209,.187,6,.567,.018,4.89,7)
 for(let s of [-1,1])for(let k=0;k<21;k++){
   const z=-39.83+3.97*k
   if(Math.abs(z-6)<4.82||Math.abs(z)>36)continue
   box('#bfb9b0',s*5.326,.153,z,.221,.304,3.917,7)
 }
 car(3.21,-36,'#c9cdcc',false,.025)
 car(3.17,-27,'#374858',true,0)
 car(3.27,-9,'#e7eae9',false,pi-.021)
 car(3.28,14,'#76888d',false,-.019)
 car(3.18,23,'#fff9ec',true,.012)
 car(3.19,32,'#4f555f',false,.009)
 post(silver,5.54,1.931,37,.092,3.86)
 metal('#214f87',5.54,3.69,37,1.63,1.82,.103)
 ink((p,W,H)=>{
   p.fillStyle='#20588f';p.fillRect(0,0,W,H)
   p.textAlign='center';p.textBaseline='middle';p.font='bold 111px Arial';p.fillStyle='#fff';p.fillText('P',W*.5,H*.52)
 },5.54,3.691,37.081,1.56,1.74,0,0,118,118)
 complete()
 // Keep slender young trees towards the street and the larger canopies
 // by the residence. Vehicle doors and front walk remain clear.
 start('星天苑 A 座 · 前庭',906,610)
 for(let i=0;i<13;i++){
   const z=553.2+i*7.423,x=945+(z-164)*70/506-15.74
   if(Math.abs(z-605)<4)continue
   tree(x-X,z-Z,5.29+1.39*Math.cos(i*4.2))
   post('#d5d1c1',x-X,.744,z-Z,.106,1.481,7)
 }
 for(let i=0;i<16;i++){
   let x=849.2+i*8.41,z=665+(x-836)*5/179-15.93
   tree(x-X,z-Z,6.38+1.56*Math.sin(i*.85),i===2?1:0)
   post('#e1ded2',x-X,.726,z-Z,.117,1.449,7)
 }
 for(let i=0;i<8;i++){
   let x=-50+i*14.26
   patch(x,40.96,11.521,3.022)
   tree(x,40.96,9.591+2.781*Math.sin(i*1.97),i===1?1:0)
 }
 for(let [x,z,h] of [[59,-31,10.44],[61,-16,13.251],[62,16,12.37],[64,25,10.38],[66,34,15.11],[73,37,9.2],[77,42,10.1],[-60,33,14.12],[-61,-28,11.5]]){
   tree(x,z,h)
   patch(x,z,4.61,3.13)
 }
 box(pave,61,.083,.12,14.01,.139,7.3,4)
 box(pave,0,.079,39,111,.109,2.213,4)
 for(let j=0;j<6;j++){
   let x=55.69+j*3.73
   piece(bush,'#7d953c',5,x,.76,39.1,2.34,1.06,1.94)
 }
 racks(49,10.83,9)
 sign('星 天 苑   A 座',59.4,1.843,5.3,5.07,1.377,pi/2)
 metal('#416079',59.26,1.78,5.3,.21,1.561,5.12)
 for(let z of [3.13,7.47])post(iron,59.222,.659,z,.081,1.323)
 complete()
 tex.needsUpdate=true
}
