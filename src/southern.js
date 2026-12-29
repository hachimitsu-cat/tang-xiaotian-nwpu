import * as T from 'three'
import {textures} from './surfaces.js'
import {rooftops} from './rooftops.js'
import {southFrame} from './real-south-parts.js'
import {campusDetail} from './real-south-campus.js'
import {southStudio} from './round22-south.js'
// Local references and coverage are recorded in qa/southern/refs.json.
const pi=Math.PI,half=pi/2,tau=pi*2
const steel=0x68767e,bright=0xc4c8c6,concrete=0xaaa9a2,black=0x252b2e,teal=0x284657
function finish(k){
 const m=new T.MeshLambertMaterial()
 m.customProgramCacheKey=()=> 'south-'+k
 m.onBeforeCompile=s=>{
  const pre='varying vec3 wallPos,localPos,span;\n'
  s.vertexShader=pre+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    wallPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    localPos=position*span;
  `)
  s.uniforms.cladMap={value:textures.masonry}
  s.uniforms.treeMap={value:textures.grass}
  s.uniforms.floorTile={value:textures.path}
  const tile=`
    vec2 unit=st/vec2(1.42,1.04);
    float grout=max(joint(unit.x,.004),joint(unit.y,.006));
    float grain=.61+.84*texture2D(cladMap,st*.233).r;
    float variation=.962+.064*hashWall(floor(unit));
    float streak=texture2D(cladMap,st*vec2(.11,.025)).r;
    outgoingLight*=grain*variation*(.86+.35*streak)*(1.-.29*grout)*(.66+.34*smoothstep(.09,1.9,wallPos.y));`
  const brick=`
    vec2 unit=st/vec2(.428,.153);
    unit.x+=.5*mod(floor(unit.y),2.);
    float grout=max(joint(unit.x,.022),joint(unit.y,.05));
    float contrast=.849+.329*hashWall(floor(unit));
    float stone=.52+.981*texture2D(cladMap,st*.19).r;
    outgoingLight*=stone*mix(contrast,1.28,grout)*(.65+.35*smoothstep(0.,1.56,wallPos.y));`
  const paving='outgoingLight*=(.35+1.27*texture2D(floorTile,wallPos.xz*.11).g)*(.79+.52*texture2D(cladMap,wallPos.xz*.071).g);'
  const sod='outgoingLight*=(.23+1.59*texture2D(treeMap,wallPos.xz*.114).g)*(.55+.88*texture2D(treeMap,wallPos.xz*.025).g);'
  const glass=`
    vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    vec2 a=vec2(atan(R.z,R.x),R.y),pane=localPos.xy+span.xy*.5;
    vec2 p=pane*max(vec2(1.),round(span.xy/vec2(1.66,4.8)))/span.xy;
    float hue=hashWall(floor(wallPos.xy/vec2(4.,5.))+floor(p)+floor(wallPos.z*.16));
    float fringe=fract(p.y);
    float blind=smoothstep(.62,.63,hue)*step(.74+.21*cos(hue*41.),fringe);
    float leaves=texture2D(treeMap,a*vec2(.36,.72)).g;
    float horizon=smoothstep(-.15,.052,R.y-.26+leaves*.38+wallPos.y*.011);
    vec3 outside=mix(vec3(.05,.096,.073)*(.27+leaves),vec3(.241,.374,.528),horizon);
    float inner=abs(fract(st.x*.153+.36*R.z)-.5);
    vec3 shade=outgoingLight*(.52+.58*hue-.236*step(.412,inner));
    shade=mix(shade,vec3(.18,.185,.175)*(.68+.26*fract(fringe*22.)),.56*blind);
    float jamb=max(joint(p.x,.022),max(joint(p.y,.011),joint(p.y-.747,.009)));
    float grid=max(jamb,joint(p.y*3.,.006)*step(4.9,span.y));
    float day=smoothstep(.08,.38,fogColor.g);
    vec3 glow=vec3(1.,.648,.298)*(1.-day)*step(.696,hue)*(.39+.79*fringe);
    vec3 reflection=outside*(.23+.5*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.))*(.088+.912*day);
    outgoingLight=mix(shade*(.23+.77*day)+reflection+glow,vec3(.024,.03,.036)*(.32+.68*day),grid);`
  const content={tile,brick,glass,paving,sod}[k]
  s.fragmentShader=pre+`
    uniform sampler2D treeMap,cladMap,floorTile;
    float hashWall(vec2 v){return fract(53.814*fract(dot(v,vec2(.07437,.28141))));}
    float joint(float t,float radius){
      float a=clamp(fwidth(t),.0001,.49);
      return (1.-smoothstep(radius-a*.5,radius+a*.5,abs(fract(t+.5)-.5)))*min(1.,radius*3./a);
    }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 N=inverseTransformDirection(normal,viewMatrix);
    vec2 st=abs(N.y)>.73?wallPos.xz:vec2(dot(wallPos.xz,vec2(N.z,-N.x)),wallPos.y);
    ${content}
    #include <opaque_fragment>
  `)
 }
 return m
}
function workshop(scene,wall,trees,kit){
 const {add,cube,green}=kit,profile=southFrame(kit)
 const kinds={tile:finish('tile'),brick:finish('brick'),glass:finish('glass'),paving:finish('paving'),sod:finish('sod'),plain:new T.MeshLambertMaterial()}
 let seq=0x8339
 function r(){seq=(Math.imul(seq,1664525)+1013904223)>>>0;return seq/4294967296}
 function clear(x,z,w,d){for(let i=trees.length-1;i>=0;i--){const t=trees[i];if(Math.abs(t.x-x)<w*.5&&Math.abs(t.z-z)<d*.5)trees.splice(i,1)}}
 function site(x,z,q=0){
   const c=Math.cos(q),s=Math.sin(q),xy=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
   function B(color,u,y,v,w,h,d,kind='plain',a=0,pitch=0,roll=0){
     if(Math.min(w,d,h)<.001)return
     const [X,Z]=xy(u,v);add(cube,color,X,y,Z,w,h,d,q+a,pitch,roll,kinds[kind])
   }
   function solid(u,v,w,d,h,lo=0){
     const [X,Z]=xy(u,v);wall(X,Z,Math.abs(c)*w+Math.abs(s)*d,Math.abs(c)*d+Math.abs(s)*w,h,lo)
   }
   function panel(str,u,y,v,w,h,ink='#e8e8dc',vertical=false){
     const [X,Z]=xy(u,v),canvas=document.createElement('canvas')
     canvas.width=vertical?156:Math.min(2048,156*str.length);canvas.height=vertical?str.length*156:156
     const g=canvas.getContext('2d')
     g.textAlign='center';g.textBaseline='middle';g.font='bold 137px Microsoft YaHei'
     for(let i=0;i<str.length;i++){
       const px=vertical?78:canvas.width*(i+.5)/str.length,py=vertical?(i+.5)*156:78
       g.fillStyle='#202633';g.fillText(str[i],px-4,py+7)
       g.fillStyle=ink;g.fillText(str[i],px,py)
     }
     const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
     const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:tex,alphaTest:.21,emissive:0x14161b}))
     label.position.set(X,y,Z);label.rotation.y=q;label.name=str;label.receiveShadow=true;scene.add(label)
   }
   function glass(u,y,v,w,h,tone=teal){B(tone,u,y,v,w,h,.112,'glass')}
   function entry(u,v,w,h=5.96,skin=steel){
     B(black,u,h*.5,v,w+.12,h,.41);glass(u,h*.5,v+.229,w-.3,h-.3)
     const n=Math.max(2,2*Math.round(w/3.8))
     for(let i=0;i<=n;i++){
       const x=u+(i/n-.5)*w
       B(black,x,h*.5,v+.35,.113,h,.178)
       if(i%2===1)for(const j of [-1,1])B(bright,x+j*.171,1.6,v+.513,.047,1.337,.068)
     }
     for(const y of [.314,1.75,3.59,h-.072])B(y===1.75?0xc9cfcb:black,u,y,v+.321,w,.093,.159)
     B(skin,u,h+.116,v+1.232,w+1.24,.267,3.04);B(black,u,h-.059,v+2.69,w+1.23,.17,.083)
   }
   function stair(u,v,w,n=5){for(let i=0;i<n;i++)B(bright,u,(n-i)*.081,v+.53*i+.271,w,(n-i)*.162,.55,'paving')}
   function bed(u,v,w,d,cols=5){
     B(0x999d90,u,.187,v,w,.377,d);B(0x7c9843,u,.4,v,w-.39,.097,d-.39,'sod')
     for(let i=0;i<cols;i++){
       const [sx,sz]=xy(u+w*((i+.5)/cols-.5),v)
       green.shrub(sx,.994,sz,Math.min(w/cols*1.32,4),1.16+.62*r(),Math.min(d*.94,3.86),i%2?'#62863b':'#586d31',q)
     }
   }
   return {xy,B,solid,panel,glass,entry,bed,stair}
 }
 function roof(x,z,w,d,h,lawn=false){
   const {B}=site(x,z)
   B(steel,0,h+.063,0,w+.39,.213,d+.39)
   B(lawn?0x839852:0xa4a6a3,0,h+.248,0,w-.62,.224,d-.62,lawn?'sod':'paving')
   for(const i of [-1,1]){
     B(concrete,0,h+.54,(d*.5-.155)*i,w,.824,.31,'tile')
     B(concrete,(w*.5-.155)*i,h+.54,0,.31,.824,d,'tile')
   }
   const unit=site(x,z,w>d?0:half)
   unit.B(concrete,0,h+1.624,0,6.83,2.612,5.24,'tile');unit.B(steel,0,h+3.02,0,7.214,.19,5.61)
   for(let j=0;j<Math.min(9,Math.floor((Math.max(w,d)*.5-7)/2.54));j++){
     const a=j*2.54+5.68
     unit.B(steel,a,h+.621,-.46,2.09,.52,2.911)
     unit.B(0xc8cac6,a,h+1.371,-.46,1.939,1.179,2.727)
     for(let k of [-1,1])unit.B(0x4e5558,a,h+1.988,-.46+k*.62,1.09,.09,.941)
   }
 }
 // Match the service geometry of the former chemistry roof, using this
 // wing's actual cornice height. Details are inferred, not survey data.
 function chemistryRoof(x,z,w,d,h){
   const f=site(x,z),b=(c,u,y,v,W,H,D,k)=>f.B(c,u,h+y,v,W,H,D,k)
   const slate=0x465256,zinc=0xa9b2b3,ivory=0xd1d0c7,ochre=0xdbac50
   // Shared roof skin, stair fittings, grille fans, lightning conductors
   // and perimeter maintenance services. The frame profile uses three
   // paired exhaust banks per side and three condensers at the core.
   rooftops(scene,{154:{x,z,w,d,f:h/5.25,kind:0,side:0}},[154])
   b(steel,0,.078,0,w+.39,.243,d+.39)
   b(0x969c9b,0,.324,0,w-.478,.291,d-.478)
   for(const s of [-1,1]){
     b(concrete,0,.633,s*(d/2-.158),w,.947,.324,'tile')
     b(concrete,s*(w/2-.158),.633,0,.324,.947,d,'tile')
   }
   b(0xb9b8b4,-4,1.8,0,10,3,7,'tile')
   b(0x909797,-4,3.41,0,10.3,.26,7.4)
   b(steel,-4,3.208,0,10.081,.123,7.07)
   b(0x626967,-4,.636,0,10.11,.331,7.07)
   for(let i=0;i<3;i++){
     const u=4+i*3
     b(slate,u,.597,0,2.63,.262,3.66)
     b(0xc7c7bf,u,1.229,0,2.5,1.147,3.5)
     b(steel,u,.761,0,2.561,.152,3.57)
   }
   const collar=new T.CylinderGeometry(.5,.5,1,20)
   for(const s of [-1,1])for(let j=0;j<Math.floor(w/22);j++){
     const u=-w*.5+10+j*22,v=s*d*.26
     b(slate,u,.564,v,5.43,.159,2.866)
     b(0x868e8d,u,.751,v,5.24,.295,2.69)
     for(const i of [-1,1]){
       kit.add(collar,0x687072,x+u+i*1.21,h+1.04,z+v,1.87,.42,1.87)
       b(zinc,u,.817,v+i*1.321,5.286,.096,.089)
     }
     // Raised feeder to the extraction units, with galvanized cover joints.
     const v1=v-s*1.344,v2=s*7.36
     b(steel,u,.717,(v1+v2)/2,.472,.173,Math.abs(v2-v1)+.077)
     b(slate,u,.579,(v1+v2)/2,.524,.182,.17)
   }
   // Continuous service route to the staircase, with a lateral bypass at
   // the centre pair of exhaust units. Nothing is suspended above the deck.
   function path(u,v,len,alongZ=false){
     const strip=(col,off,y,a,width,height,delta=0)=>
       b(col,u+(alongZ?off:delta),y,v+(alongZ?delta:off),alongZ?width:a,height,alongZ?a:width)
     strip(0xbabaaa,0,.514,len,1.281,.103)
     for(const s of [-1,1])strip(ochre,s*.571,.574,len,.064,.021)
     for(let j=.35;j<len;j+=1.46)strip(steel,0,.576,.022,1.043,.022,j-len*.5)
   }
   path(0,4.971,53.2)
   path(-11.36,11.276,11.33,true)
   path(-5.82,3.93,.889,true)
   path(2.026,-.305,9.27,true)
   path(1.5,-5.58,51.18)
   for(const s of [-1,1]){
     const v=7.36*s
     const spans=s>0?[[-25.815,-12.06],[-10.66,18.815]]:[[-25.815,18.815]]
     for(const [a,c] of spans){
       b(steel,(a+c)/2,.702,v,c-a,.166,.546)
       for(const k of [-1,1])b(bright,(a+c)/2,.785,v+.238*k,c-a,.147,.079)
     }
     if(s>0)for(const a of [-12.06,-10.66])b(steel,a,.617,v,.129,.307,.561)
     for(let i=0;i<17;i++){
       const u=-25.56+i*2.753
       b(slate,u,.563,v,.23,.197,.642)
       b(zinc,u,.752,v,.091,.224,.625)
     }
   }
   // Electrical cabinet, side ventilation and labelled access.
   b(black,-.674,1.747,3.543,1.718,1.266,.113)
   for(let j=0;j<9;j++)b(zinc,-.674,1.201+j*.138,3.621,1.633,.061,.148)
   b(0x285663,-5.799,2.34,3.641,.841,.271,.051)
   f.panel('设备间',-5.799,h+2.336,3.677,.681,.211,'#edece5')
   for(let j=0;j<2;j++){
     const v=2.07+j*.369
     b(slate,1.118,1.511,v,.274,2.172,.104)
     b(zinc,1.174,2.614,v,.391,.121,.133)
   }
 }
 function facade(x,z,q,width,count,rows,pitch,paint,kind,style){
   const {B,glass}=site(x,z,q),bay=profile(x,z,q),slot=style==='slot',hotel=style==='hotel',cw=width/count
   const h=pitch*rows,open=slot?.47:hotel?.535:style==='frame'?.817:.77
   const col=slot?0x203146:hotel?0x294456:0x294a5f
   const top=slot?.532:.712
   B(paint,0,h/2,-.348,width,h,.368,kind)
   for(let k=0;k<rows;k++){
     const y=k*pitch,lower=slot?1.39:hotel?1.594:1.31
     B(paint,0,y+lower/2,.021,width,lower,.412,kind)
     B(paint,0,y+pitch-top/2,.021,width,top,.421,kind)
     const hh=pitch-lower-top
     glass(0,y+lower+hh/2,-.096,width-.24,hh,col)
     // One profiled sash per opening instead of a flat glass strip. Narrow
     // brick reveals and larger office bays use different mullion spacing.
     for(let j=0;j<count;j++){
       const x0=((j+.5)/count-.5)*width,w=cw*open
       const tint=[0xb3c7d2,0xd7e0df,0xbed0d1,0xdcdbd5,0xb7bec0,0xa3b0b9][Math.abs((Math.floor(x+z)+j*11+k*17+j*k)%6)]
       if(slot){
         B(black,x0,y+lower+hh*.662,-.007,w,.083,.076)
         if((j*3+k*4)%7===0)B(0x6f8185,x0,y+lower+hh*.832,.023,w-.055,hh*.282,.083,'glass',0,-.163)
       }else{
         bay.win(x0,y+lower+hh*.5,-.011,w-.029,hh-.048,tint)
         if(hotel){
           B(black,x0,y+lower+.215,.106,w+.18,.065,.338)
           if((k+j)%3===1)B(0x95a4ac,x0+w*.25,y+lower+hh*.318,.082,w*.374,hh*.56,.082,'glass',0,-.133)
         }else if(w>4.3){
           B(0x929da0,x0-w*.324,y+lower+hh*.47,.066,.074,hh*.916,.134)
           B(black,x0+w*.303,y+lower+hh*.47,.08,.076,hh*.97,.137)
         }
       }
     }
     B(steel,0,y+lower,.147,width+.029,.118,.509)
     if(!slot)B(black,0,y+pitch-top-.081,.045,width,.129,.24)
     if(!slot&&!hotel)B(bright,0,y+.39,.26,width,.131,.228)
   }
   for(let i=0;i<=count;i++){
     const pos=(i-count/2)*cw,v=(i===0||i===count)?cw*(1-open)*.5:cw*(1-open)
     const u=pos+(i===0?v/2:i===count?-v/2:0)
     B(paint,u,h*.5,.041,v,h,.492,kind)
     if(style==='frame'||style==='pilaster'){
       B(style==='frame'?0xcac9c4:paint===0x536271?0xbac7d2:0xa9a49d,u,h*.5,.452,style==='pilaster'?.73:.44,h,.616,'tile')
       B(black,u+.25,h*.5,.396,.124,h,.246)
     }
     if(i<count&&slot)B(0x303e49,pos+cw*.5,h-.281,.363,cw*.47,.113,.166)
   }
   B(0x565856,0,.296,.23,width,.59,.196);B(paint,0,h-.245,.22,width,.504,.368,kind)
 }
 function wing(x,z,w,d,rows,paint,style='strip',options={}){
   const pitch=options.pitch??5.23,h=rows*pitch,kind=style==='slot'?'brick':'tile'
   const base=site(x,z)
   wall(x,z,w,d,h+.75);base.B(paint,0,h*.5,0,w-.85,h,d-.85,kind)
   for(let side=0;side<4;side++){
     if(options.skip?.includes(side))continue
     const q=side*half,width=side%2?d:w,depth=side%2?w:d
     if(width<22&&Math.max(w,d)>40&&!options.short){
       const end=site(x+Math.sin(q)*depth*.5,z+Math.cos(q)*depth*.5,q)
       end.B(paint,0,h*.5,0,width,h,.95,kind)
       if(style!=='slot')end.glass(width*.15,h*.52,.49,2.6,h*.82)
       continue
     }
     const n=Math.max(2,Math.round(width/(options.spacing??(style==='slot'?2.343:style==='hotel'?4.85:6.21))))
     facade(x+Math.sin(q)*depth*.5,z+Math.cos(q)*depth*.5,q,width,n,rows,pitch,paint,kind,style)
   }
   if(options.chemistry)chemistryRoof(x,z,w,d,h)
   else roof(x,z,w,d,h,options.green)
   return h
 }
 return {site,wing,clear,roof,r}
}

export const southernIds=Array.from({length:26},(_,i)=>150+i)
export function southern(scene,wall,trees,kit){
 const {site,wing,clear,roof,r}=workshop(scene,wall,trees,kit),{green}=kit;
 // #150–154. The old science building still had its original brass letters in the lakeside view.
 {
   const paint=0x536271,slate=0x485867
   wing(1426,1562.5,99,20,6,paint,'pilaster',{spacing:9.9})
   wing(1426,1631.5,99,20,6,paint,'pilaster',{spacing:9.9})
   // West side from the archive image, before the school was renamed.
   // Two banks of paired slit windows, a deeper five-bay central balcony,
   // and a comparatively light stone plinth in its lower part.
   for(const x of [1386.5,1465.5]){
     const west=x<1400
     wing(x,1597,20,49,west?6:5,paint,'frame',{skip:west?[0,2,3]:[0,2],spacing:8.21})
   }
   const west=site(1376.5,1597,-half)
   for(const i of [-1,1]){
     west.B(paint,i*34.126,15.937,.524,20.748,31.874,1.091,'tile')
     west.B(0x596575,i*39.219,31.997,.014,10.583,.808,2.417,'tile')
     for(let j=0;j<6;j++)for(let k of [0,1]){
       const y=27.954-j*5.079-k*1.742
       west.B(0x303a40,i*29.758,y,1.116,9.738,.894,.124)
       for(let n=-1;n<=1;n++){
         const u=i*(29.758+3.303*n)
         west.glass(u,y,1.192,2.413,.825,0x385365)
         west.B(0x464f53,u,y,1.278,.078,.881,.114)
         if(n!==1)west.B(0xc5c0b2,u+i*1.516,y,1.318,.883,.814,.339,'tile')
       }
       west.B(0x60717d,i*29.758,y-.477,1.239,9.843,.123,.312)
     }
   }
   west.panel('理学院',-39.38,25.488,1.204,2.327,8.469,'#d8b367',true)
   west.B(paint,0,30.416,.419,48.134,2.919,1.648,'tile')
   west.B(0x3e4c56,0,28.925,.447,47.816,.177,1.608)
   west.B(0x313e47,0,14.485,-.297,48.283,28.97,.241)
   for(let j=0;j<6;j++){
     const top=28.774-j*5.079
     west.glass(0,top-1.611,-.094,47.681,3.214,0x4e5b63)
     west.B(0xb6afa0,0,top-4.487,.538,47.681,1.293,1.446,'tile')
     west.B(0x454f55,0,top-3.783,1.247,47.861,.151,.219)
     if(j>=3)west.B(0xa2a297,0,top-2.406,.509,47.681,.16,1.539)
   }
   for(const u of [-23.602,-18.613,-6.224,6.224,18.613,23.602]){
     west.B(paint,u,14.409,.757,.992,28.943,2.023,'tile')
     west.B(0x879192,u,14.404,1.821,.818,28.782,.134)
   }
   // Mountings on the outside of the raised entrance block are on its
   // sheltered edge. Only the upper part is visible in the archive view.
   west.B(0xabb2b4,.728,6.791,2.649,35.282,13.582,3.156,'tile')
   west.B(0x444f5b,.728,13.687,2.753,35.526,.211,3.29)
   west.B(0x748796,.728,13.86,2.748,35.876,.142,3.53)
   west.solid(.728,2.189,35.498,4.372,13.88)
   for(const a of [-1,1]){
     west.B(0x5d6a77,.728+a*8.01,6.844,4.299,1.871,13.683,.277,'tile')
     for(let i=0;i<4;i++)west.B(0x365560,.728+a*8.01,2.01+i*3.204,4.484,1.179,2.314,.177,'glass')
   }
   const s=site(1426,1641.5)
   s.B(paint,0,6.93,1.86,36,13.86,4.45,'tile');s.solid(0,1.87,36,4.45,14)
   s.B(slate,0,9.68,4.77,38.5,.68,5.74)
   s.glass(0,5.12,4.144,32,8.822);s.entry(0,4.542,14)
   // The renaming ceremony shows a hanging white vertical plaque on
   // the right support, rather than a line of gold letters on the lintel.
   for(const x of [-16,-10,10,16]){
     s.B(0xc0bbaa,x,4.685,6.11,1.519,9.37,1.182,'tile')
     s.B(0x73716a,x,.552,6.14,1.742,1.104,1.344,'tile')
     s.solid(x,6.11,1.531,1.241,9.351)
   }
   s.B(0xf2f3ed,10,5.678,6.807,1.263,6.351,.278)
   for(let j of [-1,1])s.B(0x28476c,10,5.678+j*2.829,6.962,1.344,.643,.238)
   s.panel('物理科学与技术学院',10,5.659,7.041,.841,4.747,'#253545',true)
   s.stair(0,5.327,30.971,7);s.B(0xaaa89d,0,.071,15.113,60,.12,23,'paving')
   s.B(0xaab1b1,0,.557,4.473,31.012,1.114,1.868,'paving')
   for(const d of [-1,1])s.bed(19.58*d,11.4,16.43,4.2)
   for(const [x,z,h] of [[1382,1568,11],[1413,1561,5.2],[1462,1631,7.2]]){
     kit.rod(steel,[x,31.3,z],[x,31.3+h,z],.187)
     for(let i=0;i<3;i++)kit.rod(steel,[x,31.3+h*.86,z],[x+2.72*Math.cos(i*tau/3),31.6,z+2.72*Math.sin(i*tau/3)],.05)
   }
   wing(1521,1604,71,40,5,0xb3afa4,'frame',{spacing:7.1,chemistry:true})
   const c=site(1521,1624)
   c.B(black,0,4.61,.839,26,9.22,2.14);c.glass(-7.37,4.4,2,9.8,7.8)
   c.entry(3.47,2,10.61,6.48)
   c.B(0xb3afa4,0,9.13,2.5,28.61,1.5,6.39,'tile')
   for(let k=0;k<32;k++)c.B(steel,0,8.351,2.23+.109*k,27,.083,.035)
   for(const x of [-13,-2.52,13])c.B(0xc7c3b9,x,4.28,4.47,1.32,8.56,1.61,'tile')
   c.B(0xf3f0e8,-2.52,4.533,5.317,1.082,6.79,.14)
   c.panel('化学与化工学院',-2.52,4.53,5.404,.939,6.518,'#234166',true)
   c.stair(0,5.36,27.76,7);c.B(0x989795,0,.573,3.74,27.76,1.143,3.31,'paving')
   c.solid(0,1.91,26,4.14,9.71)
   c.B(0xb4b1a8,0,.086,15.71,33.8,.1,15.1,'paving')
   clear(1521,1636,35,23)
 }
 // #155–158. South Mountain lodge. Recessed glass, broad four-sided eaves and a low ceremonial forecourt.
 {
   const shell=0xd0cec4,slate=0x414549
   function eaves(x,z,y,w,d,h=1.46){
     const {B}=site(x,z)
     B(black,0,y,0,w,.33,d)
     for(let i=0;i<9;i++)B(i===0?0x636364:slate,0,y+.206+h*(i+.5)/9,0,w-i*.85,h/9+.041,d-i*.85)
   }
   for(const z of [1743.5,1880.5]){
     wing(1492,z,116,20,4,shell,'hotel',{skip:[3],pitch:4.64,spacing:5.48})
     eaves(1492,z,21.62,120.5,24.6)
     const end=site(1434,z,-half)
     end.B(shell,0,9.2,.137,20.2,18.74,1.28,'tile')
     end.glass(0,10.1,.909,4.7,13.88)
     for(let i=0;i<3;i++)for(const side of [-1,1])for(const dx of [6.83,7.93])for(const dy of [0,1.03])end.glass(dx*side,6.28+i*4.36+dy,.839,.62,.64,black)
     end.B(black,0,19.27,0,20.6,3.53,1.068);end.glass(0,19.65,.567,19.95,3.39)
     for(let side of [-1,1])site(1492,z+10*side,side===1?0:pi).glass(0,19.76,.35,116,3.32)
   }
   wing(1540,1812,20,117,4,shell,'hotel',{pitch:4.64,skip:[0,2]})
   eaves(1540,1812,19.6,23.7,119)
   for(const z of [1765,1859])wing(1446,z,20,23,2,shell,'hotel',{pitch:5,skip:[0,2]})
   clear(1412,1812,48,84)
   const l=site(1434,1812,-half)
   l.B(shell,0,5.13,-11,71.4,10.26,21.9,'tile');l.solid(0,-11,71.4,21.9,10.4)
   l.glass(0,5.77,.037,69.9,8.81)
   l.B(black,-10.2,11.35,-9,31,5.4,17.7);l.glass(-10.2,12.34,-.011,30.81,3.32)
   for(let j=-3;j<=3;j++)l.B(black,-10.2+4.2*j,12.22,.187,.21,3.7,.26)
   eaves(1442,1801.8,14.53,26,37.362)
   eaves(1442,1829.3,10.84,23.23,38.82,1.18)
   // The two conference photos reveal a double row of pale posts,
   // a paired translucent pitched light and a deep soffit on each side.
   const center=-6.36
   l.B(shell,center,9.21,-.109,14.821,2.897,.628,'tile')
   for(let j=0;j<9;j++){
     const len=14.388*(1-j/9)
     l.B(shell,center,10.696+.16*j,.126,len,.191,.293,'tile')
   }
   l.entry(center,.379,12.438,5.616)
   l.glass(center,7.142,.478,13.138,2.732,0x304958)
   for(let j=-3;j<=3;j++)l.B(black,center+2.156*j,7.142,.584,.127,2.966,.162)
   l.B(0x252a2c,center,6.676,.699,11.843,1.142,.331)
   l.B(0x46505a,center,6.118,.751,11.984,.079,.564)
   for(let i of [-1,1]){
     const u=center+i*13.991
     l.B(shell,u,5.11,2.691,5.754,10.178,5.398,'tile')
     l.solid(u,2.682,5.721,5.371,10.21)
     for(let j of [1.734,10.451]){
       const x=center+i*(j<5?7.143:8.134)
       l.B(0xc0c1b9,x,4.965,j,1.493,9.886,1.647,'tile')
       l.solid(x,j,1.507,1.661,9.902)
       l.B(0xadaca6,x,.604,j,1.585,.904,1.731,'tile')
       l.B(0x8a8b86,x,9.752,j,1.744,.384,1.875)
     }
     const a=center+i*10.303
     l.B(0x55524f,a,10.006,6.683,7.218,.745,13.474)
     l.B(0x504d49,a,9.596,6.655,7.183,.145,13.47)
     l.B(0x817868,center+i*6.542,9.623,6.672,.415,.631,13.511)
     for(let j=1;j<=5;j++){
       l.B(0xe1c9a2,center+i*7.516,9.502,2.293*j,.274,.146,.291)
       l.B(0x7b7872,a,9.439,2.412*j,6.327,.156,.159)
     }
     l.B(0x54504c,center+i*3.276,10.668,6.182,6.828,.215,11.979,'plain',0,0,-.214*i)
     l.B(0x7d99a5,center+i*3.252,10.534,6.145,6.544,.138,11.816,'glass',0,0,-.214*i)
     for(let j=0;j<=6;j++)l.B(0x564f48,center+i*3.266,10.425,.264+j*1.974,6.847,.281,.156,'plain',0,0,-.214*i)
     l.B(slate,center+i*3.347,10.289,6.044,.123,.186,12.236)
     l.B(slate,center+i*5.857,9.808,6.097,.126,.276,12.435)
     l.B(0xbfbfb6,a,10.413,6.704,7.929,.121,13.57)
     l.B(0x9a9386,a,9.392,13.439,7.868,.327,.199)
     l.B(0x454342,center+i*3.298,10.333,12.456,6.754,.421,.514,'plain',0,0,-.214*i)
     l.B(0x68655e,center+i*10.308,10.027,13.418,7.978,.647,.215)
   }
   l.B(0x4f4b46,center,11.166,6.217,.362,.598,12.552)
   l.B(0x4a4843,center,9.969,12.761,13.814,.579,1.534)
   l.B(0xb9b5ab,center,10.411,12.947,13.814,.137,1.266)
   l.B(0xaaa699,center,9.445,13.468,13.815,.312,.181)
   l.B(0x4a4843,center,9.499,6.846,.314,.331,13.473)
   l.B(0xbfbcb5,center,.335,5.37,20.826,.609,10.82,'paving')
   for(let i=0;i<4;i++)l.B(0xbbb8b0,center,.084*(4-i),11.053+.607*i,21.604,.168*(4-i),.628,'paving')
   for(const x of [10.5,15,19.5,24,28.5,33])l.B(black,x,5.02,1.197,.29,10.12,.44)
   l.B(0xbab8af,0,.052,12.6,79,.122,25.8,'paving')
   l.B(0xb1aca6,-7,.062,35,14,.118,20,'paving')
   for(let j=0;j<4;j++){
     const base=new T.CylinderGeometry(1,1,1,48)
     kit.add(base,j===3?0x597579:0x343638,1416,.228+j*.149,1815,14-j*.54,.159,4.55-j*.172)
   }
   l.B(shell,4.53,2.002,18,18.4,2.8,1.851,'tile')
   l.B(black,4.53,.733,18,19.24,.411,2.625);l.panel('南山苑',4.63,2.162,18.978,4.354,1.48,'#976d43')
   l.panel('NANSHANYUAN',10.014,1.79,18.978,4.931,.415,'#6f685b')
   for(let i=0;i<3;i++)l.B(0x785d39,-.98,1.97+i*.268,18.943,4.5-1.07*i,.124,.121)
   green.rock(1416,1805.1,3.36,8.475,3.83,-.15)
   for(let i=0;i<3;i++){
     const u=1794.91+i*1.925
     kit.rod(bright,[1418,0,u],[1418,17.25+i%2*2.35,u],.168)
     l.B(i===1?0xc3291f:0xd7dadc,u-1812,15.95+i%2*2.35,17.4,.091,2.133,2.81,'plain',.16)
   }
   for(const s of [-1,1])l.bed(26.08*s,9.2,14.14,3.45)
 }
 // #159–166. Air and space complex, open academic courts opposite the deep-span test halls.
 {
   const skin=0xb7b8b5,al=0x939ea3
   function lab(x,z,w,d){
     if(z===1802.5){
       // The topping-out photo establishes the lower roof of the long
       // clear-span hall, a step at its NE corner and an offset slot.
       // Surface finishes follow the project illustration, not a survey.
       const {B,solid}=site(x,z),top=16.487
       for(const [u,v,W,D] of [[-6.5,0,52,90],[26,4.885,13,80.23]]){
         B(skin,u,top/2,v,W,top,D,'tile')
         B(0x666c6c,u,.461,v,W+.103,.922,D+.133)
         B(0x656d72,u,top+.07,v,W+.174,.172,D+.193)
         B(0xbec1b9,u,top+.291,v,W-.163,.297,D-.168,'tile')
         solid(u,v,W,D,top+.981)
       }
       // Grass around a pale service strip; the central opening is much
       // shorter than the original edge-to-edge glass roof in the game.
       for(const [u,v,W,D] of [[-24.87,0,12.71,87.83],[23.785,4.925,14.932,77.771],[-1.056,-39.621,36.544,8.682],[-1.016,38.873,38.711,10.041]]){
         B(0x8a9956,u,top+.541,v,W,.315,D,'sod')
       }
       for(const s of [-1,1]){
         B(0xb6b6b2,s*31.953,top+.632,s===1?4.91:0,.733,1.099,s===1?80.01:89.94,'tile')
         B(0xbdbcb8,s===1?0:-6.573,top+.648,s*44.617,s===1?64.986:51.83,1.086,.751,'tile')
       }
       B(skin,19.101,top+.617,-40.159,.751,1.084,9.766,'tile')
       B(skin,25.773,top+.617,-34.718,13.405,1.084,.798,'tile')
       B(0x424d59,-1.73,top+1.218,-1.56,12.623,1.848,60.803)
       B(0x354955,-1.73,top+2.039,-1.56,11.937,.876,60.018,'glass')
       for(let k=-2;k<=2;k++)B(al,-1.73+k*2.854,top+2.572,-1.56,.142,.144,59.983)
       for(let j=0;j<34;j++)B(bright,-1.73,top+2.671,-30.747+j*1.774,12.732,.147,.692,'plain',0,-.139)
       B(0x68707a,-1.73,top+1.112,34.981,13.294,1.497,12.261)
       B(0xc6c7bf,-1.73,top+1.933,34.981,13.494,.195,12.349)
       return
     }
     const floor=wing(x,z,w,d,5,skin,'frame',{green:true,spacing:7.6,pitch:5.62})
     const {B}=site(x,z)
     B(steel,0,floor+2.06,0,w*.692,3.67,d-4)
     for(const s of [-1,1]){
       B(bright,s*w*.218,floor+4.524,0,w*.439,.43,d-2,'plain',0,0,-s*.137)
       B(black,s*w*.346,floor+1.59,0,.41,1.82,d-6)
       for(let j=0;j<6;j++)B(al,s*w*.35,floor+.962+j*.247,0,.45,.114,d-6)
     }
     // The framed ridge strip and gable cheeks are Blender section #161.
   }
   function gateway(x,z,q,name,w=28){
     const f=site(x,z,q),{B,entry,panel,glass}=f
     B(black,0,13.91,.714,w,27.82,2.66)
     glass(0,14.54,2.123,w-.711,26.093)
     for(const i of [-.5,-.25,.25,.5])B(skin,i*w,14.11,3.17,.933,28.22,3.16,'tile')
     for(let j=0;j<4;j++)B(al,0,10.32+j*5.335,2.32,w,.413,1.04)
     B(skin,0,27.312,3.12,w+1,1.958,3.48,'tile')
     B(steel,0,6.63,5.21,w+1,.38,7.24);entry(0,2.48,w*.42)
     // Mount letters on a continuous fascia in front of the pilasters.
     // Their former plane cut through the supports and hid two characters.
     const span=Math.min(w-1.983,name.length*1.791)
     B(0x3b4750,0,7.891,8.384,span+1.073,2.097,.369)
     B(0x859397,0,8.978,8.283,span+1.289,.108,.726)
     for(let j of [-1,1])B(steel,j*span*.411,8.079,6.421,.142,.194,4.105)
     panel(name,0,7.874,8.637,span,1.634,'#e6e3d9')
     B(0xaba9a3,0,.091,14,w+4,.119,26,'paving');f.solid(0,1.71,w,3.13,27.81)
     f.stair(0,3.29,w*.51)
   }
   function corner(x,z,q){
     const {B,entry,glass,solid}=site(x,z,q)
     B(skin,0,13,-8.1,31.4,26,16.2,'tile')
     B(steel,0,26.02,-6,32,.43,13.85)
     // A narrow recessed ribbon sits above two rows of punched windows.
     // The two diagonal corner entrances are not glazed atriums.
     B(0x3c464d,0,13.389,.119,27.573,6.461,.23)
     B(skin,0,13.318,.262,27.681,6.482,.188,'tile')
     for(let j=0;j<2;j++)for(let i=-5;i<=5;i++){
       const u=i*2.398,y=11.806+j*3.203
       glass(u,y,.413,1.683,2.24,0x354d5e)
       B(steel,u,y+.469,.539,1.732,.104,.171)
       B(al,u,y-1.137,.479,1.843,.108,.732)
     }
     B(0x364047,0,20.787,.041,28.474,4.23,.233)
     glass(0,20.754,.249,28.218,3.759)
     for(let i=-5;i<=5;i++)B(al,i*2.493,20.783,.397,.222,3.816,.498)
     for(let y of [8.762,17.462,23.081]){
       B(0x737f84,0,y,.344,29.182,.239,1.341)
       B(bright,0,y+.213,.343,29.199,.185,1.362,'tile')
     }
     B(skin,0,6.955,.796,28.918,1.794,2.612,'tile')
     for(let s of [-1,1]){
       B(bright,s*14.679,13.134,.168,1.254,25.796,1.539,'tile')
       B(0x626c73,s*14.035,13.07,.648,.179,25.352,.541)
     }
     B(0x363e43,0,3.026,.159,28.91,6.052,.32)
     entry(0,.48,13.99,5.36)
     for(let i=-3;i<=3;i++)solid(i*4.44,-3.446,4.45,6.63,26)
   }
   // Inferred courtyard elevations. Projecting stair bays and the metal
   // canopies are separate from the teaching wings' primary structural grid.
   function stairBay(f,x,h,width,cap=0x848d91){
     const {B,glass,solid}=f
     const levels=Math.round(h/5.23),rise=h/levels
     B(0x3f484c,x,h/2,.929,width,h,2.033)
     glass(x,h*.503,1.988,width-.227,h-.528,0x324f60)
     solid(x,.96,width,1.98,h)
     for(let j of [-1,1]){
       B(bright,x+j*width*.505,h*.5,1.155,.429,h+.308,2.607,'tile')
       B(cap,x+j*width*.245,h*.5,2.089,.105,h,.354)
     }
     for(let k=0;k<levels;k++){
       B(cap,x,rise*(k+.49),2.135,width-.18,.229,.314)
       B(al,x,rise*(k+.96),2.148,width-.148,.426,.411)
       B(0x536068,x,rise*(k+.906),2.176,width-.183,.112,.341)
     }
     B(steel,x,h+.23,1.289,width+1.048,.415,3.166)
     B(bright,x,h+.516,1.146,width+.821,.156,3.104)
     f.entry(x,2.238,width*.785,4.179)
     f.stair(x,2.564,width*.927,3)
   }
   function cloister(f,u,width,cols,depth){
     const {B,solid}=f,y=5.489
     B(steel,u,y,depth*.5,width,.261,depth)
     B(bright,u,y+.128,depth,width+.33,.452,.369)
     B(0x3b4649,u,y-.193,depth-.19,width,.154,.288)
     B(0xa8a9a4,u,.121,depth*.5,width,.231,depth+.147,'paving')
     for(let j=0;j<=cols;j++){
       const U=u+(j/cols-.5)*(width-1.18)
       B(0x565e61,U,y/2,depth-.454,.215,y,.215)
       B(concrete,U,.412,depth-.454,.448,.832,.448,'tile')
       solid(U,depth-.454,.352,.352,y)
       B(steel,U,y-.295,depth*.5,.203,.346,depth-.211)
       for(let k=1;k<=3;k++){
         const x=U+(k-2)*.661
         B(bright,x,y-.189,depth*.483,.115,.176,depth-.363)
         if(k===2)B(0xe1dfcd,U,y-.50,depth*.664,.809,.076,.128)
       }
     }
     for(let j of [-1,1]){
       const x=u+j*(width*.5-.596)
       B(al,x,2.62,depth-.727,.158,5.14,.158)
       B(steel,x,.23,depth-.865,.151,.409,.41)
     }
   }
   function seat(f,x,z,w){
     for(let s of [-1,1])f.B(0x4f5551,x+s*w*.391,.334,z,.173,.539,.886)
     for(let j=-2;j<=2;j++)f.B(j%2?0x987351:0x856344,x,.632,z+j*.175,w,.111,.153)
   }
   // Projecting blades and the dark upper sash are read from the two
   // project illustrations. No as-built dimensions were published.
   function blades(f,u,y,w,h,n,dep=1.387){
     f.B(0x36454a,u,y,.917,w,h,.672)
     f.glass(u,y,1.286,w-.197,h-.163,0x2a4456)
     for(let j=0;j<=n;j++){
       const x=u+w*(j/n-.5)
       f.B(0xc3c3bd,x,y,1.167+dep*.5,.376,h+.236,dep+.298,'tile')
       f.B(0x7a8284,x+.211,y,1.211+dep*.5,.083,h,.566)
     }
     for(let j of [-1,1])f.B(bright,u,y+j*h*.5,1.559,w+.533,.366,1.668)
   }
   function forecourt(f,w,depth){
     f.B(0xb7b6ae,0,.088,depth*.5,w,.157,depth,'paving')
     for(let edge of [-1,1]){
       f.B(0x767e80,edge*(w*.5-.631),.174,depth*.5,.173,.041,depth)
       for(let k=0;k<4;k++){
         const u=(w*.5-1.615-2.553*k)*edge
         f.B(0x414b50,u,.686,depth-.945,.203,1.061,.203)
         f.B(0xb6bebf,u,.939,depth-.945,.219,.147,.216)
       }
     }
     for(let j=-6;j<=6;j++)f.B(0x898d8d,j*1.468,.183,depth-2.628,1.418,.046,.164)
   }
   wing(825,1594,129,23,5,skin,'strip',{spacing:4.14})
   wing(748,1643.21,24,77.63,5,skin,'pilaster',{spacing:4.31,skip:[0,2]})
   corner(747.39,1593.71,-3*pi/4)
   gateway(819,1582.5,pi,'航宇学科发展中心')
   gateway(736,1650,-half,'民航学院',20)
   wing(771,1692,44,21,5,skin,'strip')
   wing(767,1728,39,24,4,skin,'strip')
   lab(864,1675,48,80)
   // North court: the tilted corner, a return at the west end, solar
   // shading and roof garden follow the capital works design illustration.
   // Door furniture, louvers and walkways are plausible completions.
   {
     const cut=site(747.39,1593.71,-3*pi/4)
     cut.B(0xbebfb9,0,.056,10.88,27.84,.127,21.78,'paving')
     for(const s of [-1,1]){
       cut.B(0x888e8d,10*s,.141,10.84,.33,.07,21.49)
       cut.B(0xaaaaa7,12.72*s,3.04,1.42,.91,6.08,1.027,'tile')
       cut.solid(12.72*s,1.42,.91,1.027,6.08)
       for(let j=0;j<4;j++)cut.B(0x5d6668,(2.04+j*2.06)*s,.481,16,.273,.88,.273)
     }
     cut.B(al,0,6.08,1.3,30.1,.318,3.28)
     for(let y of [6.552,21.88])cut.B(bright,0,y,.493,30.8,.364,1.3)
     const westHall=site(736,1650,-half),front=site(819,1582.5,pi)
     // #159 north entry frame, small square bays and sheltered forecourt.
     forecourt(front,30.49,16.324)
     for(let k of [-1,1]){
       blades(front,19.571*k,13.379,8.085,24.212,4,1.323)
       front.B(bright,5.318*k,7.493,5.271,.563,14.941,1.017,'tile')
       front.B(0x768385,5.318*k,2.33,5.854,.251,4.127,.238)
       for(let j=0;j<4;j++){
         const u=k*(28.53+7.656*j)
         front.B(0xb8bbb7,u,13.16,.624,.467,26.24,.891,'tile')
         for(let m=0;m<5;m++)front.B(0x596971,u+3.487*k,3.593+m*5.23,.418,5.857,.198,1.271)
       }
     }
     front.B(bright,0,14.948,5.271,11.36,.591,1.128)
     // #160 west teaching wing. The flanking full-height bays are set
     // behind sun fins. The building name is inferred from the campus map.
     const westFront=site(736,1621,-half)
     blades(westFront,0,13.184,21.561,23.394,10,1.83)
     for(let j=1;j<=4;j++)westFront.B(steel,0,5.128*j,1.588,21.745,.314,.521)
     for(let k of [-1,1]){
       westFront.B(bright,k*11.073,13.373,1.465,.723,25.298,2.22,'tile')
       westFront.bed(k*7.538,6.277,9.775,3.778,5)
       seat(westFront,k*7.337,8.805,4.629)
     }
     westFront.B(0xb8b5ad,0,.097,6.788,28.168,.182,12.411,'paving')
     clear(721,1620,27,24)
     for(const f of [westHall,front]){
       for(const s of [-1,1]){
         const offset=f===westHall?7.9:10.79
         f.B(black,s*offset,3.25,6.43,.219,6.5,.219)
         f.B(bright,s*offset,.381,6.43,.478,.751,.478,'tile')
         f.B(black,s*offset,1.71,4.699,1.21,2.41,.26)
         f.B(0x425f70,s*offset,1.71,4.851,1.057,2.244,.088)
         for(let j=0;j<6;j++)f.B(bright,s*offset,2.299-.229*j,4.906,.807,.042,.027)
         f.B(0x434f56,s*(offset-.822),.33,12.8,.302,.61,.302)
         f.B(bright,s*(offset-.822),.724,12.8,.302,.18,.302)
       }
       for(let j=-6;j<=6;j++)f.B(al,j*1.495,6.371,5.274,.125,.203,6.918)
     }
     // Inward wing makes an L with the west teaching range.
     wing(786,1662.5,14,38,5,skin,'strip',{spacing:4.22,skip:[0]})
     const axial=site(768.5,1642)
     axial.B(0xb4b5ae,0,.045,0,16.53,.116,73.5,'paving')
     axial.B(0xbcbdb6,48.14,.045,8.18,44.22,.116,87.89,'paving')
     for(const s of [-1,1])axial.bed(47,9+16.4*s,19.55,8.44,7)
     const gallery=site(767,1715.88,pi)
     gallery.glass(0,9.728,.76,22.7,16.311)
     gallery.entry(0,1,9.43,5.43);gallery.B(steel,0,5.71,6.602,11.4,.387,13.71)
     for(let j of [-5,5])for(let z of [3.77,10.32])gallery.B(al,j,2.78,z,.336,5.56,.336)
     // #162 photovoltaic return and the short wing opposite it (#163).
     // A shaded gallery opens to the east, leaving the path clear.
     const solar=site(771,1702.5)
     for(const sign of [-1,1]){
       solar.B(skin,sign*11.831,14.988,.636,11.149,19.895,1.171,'tile')
       for(let j=0;j<4;j++){
         const y=7.911+j*5.062
         for(let i=-1;i<=1;i++)solar.glass(sign*11.831+i*3.22,y,1.266,2.279,2.827)
         solar.B(al,sign*11.831,y-1.499,1.397,10.69,.152,.791)
       }
     }
     const tip=site(786,1643.5,pi)
     tip.B(skin,0,2.761,.723,14.178,5.49,1.573,'tile')
     tip.entry(0,1.814,8.221,4.693)
     tip.stair(0,2.301,9.833,4)
     tip.bed(-8.763,6.613,4.54,3.62,3)
     tip.B(0xb9b8af,0,.093,9.081,13.632,.142,14.637,'paving')
     const shed=site(840,1675,-half)
     shed.B(steel,0,6.72,1.37,75,.375,3.842)
     for(let j=-4;j<=4;j++){
       const u=j*7.91
       if(j%3===0)shed.entry(u,.91,6.084,5.489)
       else{
         shed.B(black,u,3.23,.85,6.908,6.299,.262)
         for(let i=0;i<11;i++)shed.B(al,u,.441+i*.523,1.047,6.55,.461,.177)
       }
     }
     // The western court's single-pitch pergola is Blender section #162.
     // Frame the open end of the narrow court without closing the route
     // beneath the short gallery. The two facing blocks are 19 units apart.
     const cross=site(769.5,1651.75)
     cross.B(0x404c52,0,8.27,0,19.16,5.4,4.977)
     cross.B(steel,0,5.62,0,19.44,.433,5.31)
     cross.B(bright,0,10.94,0,19.44,.319,5.48)
     cross.solid(0,0,19.23,5.11,11.13,5.399)
     for(const j of [-1,1]){
       const face=site(769.5,1651.75+j*2.487,j===1?0:pi)
       face.glass(0,8.29,.056,18.708,4.49)
       for(let i=-5;i<=5;i++)face.B(al,i*1.774,8.281,.14,.103,4.591,.188)
       face.B(bright,0,6.284,.238,18.996,.24,.371)
     }
     const inner=site(793,1672.97,half)
     stairBay(inner,6.81,26.12,6.71)
     stairBay(site(760,1632,half),-.215,26.12,5.71)
     stairBay(site(808,1605.5),1.26,26.12,8.32)
     cloister(inner,-10.4,24.812,4,4.154)
     inner.entry(-10.343,1.132,7.854,4.372)
     inner.B(bright,-10.37,6.291,.674,10.661,.668,.712,'tile')
     for(let j=-3;j<=3;j++){
       const y=8.589+j*1.46
       inner.B(al,23.43,y,.759,9.73,.146,.639)
     }
     const end=site(786,1643.5,pi)
     end.glass(0,13.842,.564,8.569,21.993)
     for(let j of [-1,1])for(let k=0;k<4;k++)end.B(bright,j*(4.568+.438*k),13.274,.978,.152,25.373,1.192)
     for(let j=0;j<4;j++)end.B(steel,0,5.59+j*5.167,.723,8.921,.563,.623)
     const lane=site(811,1655)
     lane.B(0xb0aea8,0,.06,48.194,31.128,.126,19.734,'paving')
     for(let j of [-1,1]){
       seat(lane,j*5.411,-16.392,4.112)
       seat(lane,j*5.411,15.346,4.112)
       lane.bed(5.61+j*10.59,41.31,9.33,3.787,4)
     }
     clear(812,1673,35,62)
     for(const [x,z] of [[808,1635],[820,1635],[821,1666],[832,1704],[773,1634],[768,1674]])
       trees.push({x,z,h:8.377,style:x===808?1:0})
     // Separate end cap at the southern cross passage and ribbed panels
     // below the green roof of the large hall.
     const returnEnd=site(786.5,1728,half)
     returnEnd.glass(0,10.31,.511,9.63,17.954)
     for(let k=-3;k<=3;k++)returnEnd.B(steel,k*1.429,10.49,.77,.159,18.428,.46)
     returnEnd.entry(0,1.004,6.43,4.86)
     for(let k of [-1,1]){
       returnEnd.B(0xc1bfb6,k*5.263,10.351,1.393,.749,20.487,2.479,'tile')
       returnEnd.B(0x5a6264,k*4.178,2.783,4.356,.187,5.376,.186)
       for(let j=0;j<4;j++)returnEnd.B(0x717b80,k*7.641,2.177+j*.185,.632,2.441,.074,.336)
     }
     returnEnd.B(steel,0,5.45,2.723,11.086,.321,4.947)
     returnEnd.B(bright,0,5.551,5.16,11.28,.417,.183)
     returnEnd.B(0xb3afa5,0,.07,9.166,12.09,.151,18.372,'paving')
     returnEnd.stair(0,1.87,9.017,4)
     clear(798.45,1727.14,22.96,16.307)
     // #161. Glazed strips beneath the central rooftop structure and
     // vertically slotted panels on the short approach from the north.
     const high=site(864,1635,pi)
     high.B(0xbdbebb,0,14.038,.703,48.11,28.095,1.476,'tile')
     for(let k of [-1,1]){
       for(let j=0;j<4;j++){
         const u=(14.812+1.541*j)*k
         high.glass(u,13.937,1.488,.818,20.878,0x273f50)
         high.B(steel,u,13.956,1.677,.081,20.88,.347)
       }
       high.B(bright,12.987*k,14.142,1.795,.624,27.622,1.003,'tile')
     }
     high.B(steel,0,6.758,1.922,14.115,.354,4.291)
     high.entry(0,1.782,12.417)
     high.B(0xaeb1ad,0,.086,9.812,26.339,.155,18.683,'paving')
     for(let j=-4;j<=4;j++)high.B(al,j*1.362,6.417,2.717,.179,.241,3.683)
     const labEnd=site(864,1715)
     for(let k of [-1,1]){
       labEnd.B(0x454e50,k*13.6,12.48,.932,7.17,24.93,.68)
       for(let j=0;j<12;j++)labEnd.B(al,k*13.6-3.254+j*.593,12.52,1.643,.241,24.99,1.036)
     }
     labEnd.entry(0,1.123,14.292,7.564)
     // A stepped roof garden and dark strip curtain wall replace the
     // uninterrupted teaching-block elevation on the side of the high hall.
     const side=site(840,1675,-half)
     side.B(skin,0,15.641,.782,79.811,17.541,1.531,'tile')
     side.B(0x91a255,0,24.533,1.273,79.099,.327,3.327,'sod')
     side.B(0x737779,0,24.686,2.941,79.666,.628,.293)
     side.B(0x6a7379,0,26.569,.376,79.76,3.484,1.156,'tile')
     for(let k=-3;k<=3;k++){
       const u=k*10.783
       for(let h of [10.064,15.213,20.351]){
         side.glass(u,h,1.591,8.826,2.859,0x3e586e)
         side.B(0x939ca2,u,h-1.494,1.794,8.872,.197,.913)
         for(let i of [-1,1])side.B(0x778389,u+i*1.468,h,1.738,.146,2.879,.293)
       }
       for(let s of [-1,1])side.B(0x525e62,u+s*4.787,15.276,1.713,.323,15.818,1.136)
       side.glass(u,26.447,1.021,9.394,1.851,0x304758)
       for(let j=-2;j<=2;j++)side.B(al,u+j*1.904,26.419,1.151,.108,1.869,.243)
     }
     const cornerCap=site(747.39,1593.71,-3*pi/4)
     cornerCap.B(0xbebdb6,0,26.388,-5.582,30.848,.64,11.327,'tile')
     for(let s of [-1,1]){
       cornerCap.B(0x8d9597,6.717*s,27.621,-7.173,5.281,1.999,4.577,'tile')
       cornerCap.B(0xb9bdbd,6.717*s,28.688,-7.173,5.539,.178,4.849)
       for(let k=-2;k<=2;k++)cornerCap.B(0x657072,6.717*s,27.505+.231*k,-4.729,4.432,.136,.168)
     }
     front.B(0xbdbfba,0,27.086,-9.018,28.981,1.894,27.112,'tile')
     front.B(0x626a71,0,28.131,-8.977,29.041,.224,27.37)
     front.B(0xc0c3bf,0,28.312,-8.977,28.727,.133,27.098)
     for(let j=-2;j<=2;j++){
       const u=j*3.863
       front.B(0x757e83,u,28.493,-20.734,2.971,.476,1.014)
       front.B(0x939998,u,28.771,-20.734,3.229,.087,1.314)
     }
     // The rear strip is a separate service block. Its roof in the 1号楼
     // aerial is pale and edged with a continuous parapet, not planted.
     const blockEnd=site(767,1728)
     for(let j of [-1,1]){
       blockEnd.B(0xbabcb8,0,21.966,j*11.337,38.275,.784,.498,'tile')
       blockEnd.B(0xbabcb8,j*18.964,21.966,0,.489,.784,22.82,'tile')
       for(let i=-2;i<=2;i++){
         blockEnd.B(0x939b9c,i*7.311,21.52,j*11.024,.423,1.383,.641)
         blockEnd.B(0xa2abaa,i*7.311,22.391,j*11.036,.707,.433,.922)
       }
     }
     // Rooflight slots and cap of the narrow stair on the short leg.
     end.B(skin,0,15.759,1.264,13.95,20.761,.891,'tile')
     for(let i=0;i<4;i++){
       end.glass(-1.467,7.785+i*5.032,1.802,2.839,3.385,0x425969)
       end.B(0x51626c,-1.467,8.637+i*5.032,1.957,2.866,.131,.215)
       end.B(0x7f8e94,-1.467,6.068+i*5.032,1.895,3.054,.192,.78)
     }
     end.B(0x707578,0,26.481,1.043,14.084,.728,1.623)

   }
   wing(827.9,1873,143.2,25,5,skin,'strip',{spacing:4.43})
   wing(742,1808.8,28,104,5,skin,'pilaster',{spacing:4.53,skip:[0]})
   wing(770,1765.5,28,18,5,skin,'strip',{skip:[3]})
   corner(741.01,1872.475,-pi/4)
   gateway(815,1885.5,0,'航空学院',24)
   lab(864,1802.5,65,90)
   // #164–166. A low court pavilion, the L-shaped short return and a
   // formal recessed portal distinguish this range from the northern one.
   {
     const south=site(815,1885.5)
     forecourt(south,23.784,17.123)
     south.B(bright,0,24.71,2.664,23.557,.435,1.861)
     for(let k of [-1,1]){
       south.B(0x314659,k*9.331,13.533,2.651,4.217,22.772,.363)
       south.glass(k*9.331,13.533,2.859,4.03,22.376)
       for(let j=0;j<5;j++)south.B(al,k*9.331,4.58+j*4.25,2.986,4.236,.183,.267)
     }
     for(const s of [-1,1]){
       south.B(bright,5.422*s,8.983,5.681,.818,17.962,.774,'tile')
       south.B(steel,5.422*s,.493,5.681,1.142,.985,1.05)
       south.solid(5.422*s,5.681,.818,.774,17.96)
       for(let i=0;i<4;i++)south.B(al,s*(14+2.3*i),12.92,1.042,.729,25.84,2.943,'tile')
     }
     south.B(bright,0,17.811,4.428,12.371,1.043,3.773,'tile')
     south.B(al,0,27.127,-9.863,24.911,1.914,23.267,'tile')
     south.B(0xbabbb7,0,28.349,-8.03,25.356,.878,27.004,'tile')
     wing(775.076,1791.42,17.848,33.84,4,skin,'strip',{skip:[2],spacing:4.258})
     // White parapet frames, a wider return wing and stair head. Their
     // spans can be seen against the scaffolding in the overhead photo.
     const S=site(756,1756.5)
     for(const [u,v,len,q,h] of [[-1.39,1.007,50.201,0,26.91],[-4.412,16.608,44.229,0,26.91],[26.814,8.861,15.873,half,26.91],[-26.273,9.171,16.223,half,26.91],[26.854,34.171,31.596,half,21.591],[11.123,34.171,31.638,half,21.591],[18.991,49.755,15.718,0,21.591]]){
       const f=site(...S.xy(u,v),q),n=Math.max(2,Math.round(len/7.484))
       f.B(0xc3c7c1,0,h+2.448,0,len+.628,.439,.546,'tile')
       f.B(0x7a8483,0,h+2.727,0,len+.691,.121,.718)
       f.B(0x8d9da2,0,h+.375,0,len,.109,.115)
       for(let j=0;j<=n;j++)f.B(0xc9cac4,len*(j/n-.5),h+1.122,0,.512,2.627,.521,'tile')
     }
     S.B(0xbcbfb7,-9.756,28.429,10.612,7.924,3.288,5.31,'tile')
     S.B(0x858e8d,-9.756,30.167,10.612,8.467,.319,5.81)
     for(let k=0;k<7;k++)S.B(0x7b858a,-9.755,27.623+k*.238,13.429,4.734,.128,.238)
     for(let k=0;k<=4;k++)S.B(0x9ca6a2,10.426,27.114,5.811+k*.756,5.386,.682,.468)
     const upper=site(815,1860.5,pi)
     upper.B(skin,0,14.028,.894,29.23,27.886,2.667,'tile')
     upper.glass(0,15.761,2.323,26.145,19.781,0x405965)
     for(let j=0;j<4;j++)upper.B(0x7e878a,0,10.639+j*4.862,2.534,26.352,.33,.981)
     for(let j=-7;j<=7;j++)upper.B(al,j*1.832,15.633,2.568,.157,19.336,.436)
     for(const a of [-1,1]){
       upper.B(bright,a*11.412,15.61,2.84,.981,19.564,1.392,'tile')
       upper.B(steel,a*13.466,14.023,2.299,.399,27.586,.589)
     }
     upper.B(0xbebeb6,0,27.994,1.114,29.721,.875,3.199,'tile')
     upper.solid(0,1.119,29.22,2.721,28.176)
     upper.B(0x313e43,0,3.005,2.291,26.327,6.01,.41)
     upper.entry(0,2.673,14.18,5.27)
     upper.stair(0,3.22,16.493)
     const parapet=site(863.268,1873.078)
     for(let j of [-1,1]){
       parapet.B(0xc5c6c1,0,28.037,j*11.329,64.741,.556,.489,'tile')
       for(let k=-4;k<=4;k++)parapet.B(0xc5c6c1,k*7.999,27.359,j*11.329,.493,1.682,.497,'tile')
     }
     wing(790.4,1824.56,19.54,17.79,1,skin,'strip',{pitch:5.373,spacing:3.87})
     const court=site(810,1817)
     court.B(0xb1b1aa,3.44,.053,1.818,12.332,.124,81.02,'paving')
     court.B(0xb4b2a6,12.735,.057,-8.916,11.768,.124,7.407,'paving')
     court.B(0xbbbbb4,-6.63,.061,8.615,8.228,.124,7.413,'paving')
     for(let i of [-1,1]){
       court.bed(-10.83,-8.499+i*3.008,12.61,3.421)
       court.bed(-37.14,8.719+i*12.73,10.106,4.061)
     }
     const bay=site(831.5,1808.084,-half)
     bay.B(0x4d575b,0,6.422,2.148,16.113,12.843,4.827)
     bay.glass(0,6.544,4.627,14.813,11.544);bay.entry(0,4.753,10.346)
     bay.solid(0,2.148,16.113,4.827,12.85)
     for(let x of [-6.7,-5.319,5.319,6.7])bay.B(al,x,6.534,5.04,.26,12.93,.779)
     const back=site(809,1860.5,pi)
     back.B(0xb4b3aa,0,.073,9.113,73,.141,17.88,'paving')
     stairBay(back,-29.133,26.12,7.47)
     stairBay(back,32.08,26.12,6.355)
     cloister(back,3.092,29.953,5,6.423)
     for(let j=0;j<4;j++){
       const u=-40.68+j*6.44
       back.B(steel,u,3.144,.789,.25,6.238,.676)
       back.glass(u+3.11,3.162,.522,5.889,5.621)
     }
     const cafe=site(790.4,1815.665,pi)
     cafe.B(0x343f42,0,2.817,.56,19.606,5.493,1.236)
     cafe.glass(0,2.626,1.222,18.953,4.837)
     cafe.B(0xb5b4ac,0,5.498,1.388,20.024,.27,3.555)
     for(let j=-10;j<=10;j++)if(Math.abs(j)>3)cafe.B(0x856b51,j*.912,2.742,1.612,.175,5.344,.771)
     cafe.entry(0,1.473,5.68,4.028)
     cafe.stair(0,2.174,6.188,3)
     const shortWing=site(784,1791.49,half)
     shortWing.glass(-.87,10.411,.648,8.063,18.989)
     for(let j=-2;j<=2;j++)shortWing.B(bright,-.87+j*1.963,10.513,1.068,.143,19.41,.852)
     shortWing.entry(-.87,1.457,6.756,4.36)
     const garden=site(804,1810)
     garden.B(0xaaa69e,-9.276,.047,-.04,25.41,.137,9.588,'paving')
     garden.B(0xb3b3a9,-2.112,.056,23.881,24.766,.141,4.61,'paving')
     for(let j of [-1,1]){
       seat(garden,-13.554+j*5.44,-2.43,3.191)
       seat(garden,3.232+j*6.51,32.711,4.087)
       garden.bed(-1.507+j*8.563,36.202,12.467,4.748,5)
     }
     clear(808,1827,45,57)
     for(let [x,z] of [[762,1797],[771,1843],[788,1847],[817,1848],[824,1824],[792,1800]])
       trees.push({x,z,h:8.14+Math.sin(x),style:x===824?1:0})
     const labRear=site(864,1757.5,pi)
     // #165. Slender vertical strips turn around the L wing. The long
     // west facade has deeper blades than the sheltered courtyard side.
     const west=site(728,1811,-half)
     for(let k=0;k<3;k++){
       let u=k*22.619-20.342
       blades(west,u,12.904,20.887,21.093,9,1.719)
       for(let j=1;j<5;j++)west.B(al,u,j*5.186,1.559,20.949,.192,.393)
     }
     west.B(skin,2.218,24.855,1.202,68.492,2.617,3.154,'tile')
     west.B(0xb3b3ab,2.177,.092,9.718,76.169,.14,4.131,'paving')
     for(let j=-2;j<=2;j++)west.bed(1.82+j*12.012,5.766,10.931,2.812,5)
     const bend=site(741.01,1872.475,-pi/4)
     forecourt(bend,25.792,19.361)
     for(let j of [-1,1]){
       bend.B(bright,j*14.341,13.226,.591,.791,25.617,1.658,'tile')
       bend.B(al,j*9.171,3.14,1.748,.366,6.119,.443)
     }
     bend.B(skin,0,6.153,1.219,29.413,.597,3.712,'tile')
     // #166. The roof strips are asymmetrical in the rear illustration.
     // A lower side cap and deep end slots differentiate this wide hall.
     // A wide, stepped service apron lies behind the entrance wing. Keep
     // the recessed corner graphically separate from the long elevation.
     const long=site(896.5,1807.39,half)
     for(let j=-2;j<=2;j++){
       const u=j*11.929
       long.B(0x53606b,u,4.661,.135,10.536,8.969,.292)
       long.B(steel,u,9.337,.602,11.194,.496,2.117)
       long.glass(u,11.791,.117,8.287,1.772)
       for(let i=0;i<13;i++)long.B(al,u,.656+i*.628,.37,9.872,.579,.229)
       for(let k of [-1,1]){
         long.B(0xbdbcbc,u+k*5.311,4.759,.465,.572,9.313,.832,'tile')
         long.B(0x4f575b,u+k*3.119,12.432,.212,.102,.883,.118)
       }
     }
     const step=site(890,1767.27,pi)
     for(let s of [-1,1]){
       for(let j=0;j<3;j++){
         long.glass(s*(32.012+j*1.546),8.285,.099,.816,11.851)
         labRear.glass(6.5+s*(19.627+j*1.623),9.046,.081,.888,11.762)
       }
       step.glass(s*3.473,8.533,.096,1.366,11.443)
       labRear.B(skin,6.5+s*18.17,7.829,.652,.844,15.653,1.386,'tile')
     }
     labRear.B(0x465660,6.5,12.837,.11,33.954,1.636,.201)
     for(let j=-8;j<=8;j++)labRear.B(steel,6.5+j*1.995,12.816,.228,.141,1.722,.245)
     labRear.B(0x9da19d,6.5,10.39,.233,34.007,.272,.599)
     labRear.B(0x999b96,2.619,17.797,-4.911,8.398,1.761,4.441)
     labRear.B(bright,2.619,18.769,-4.911,8.816,.202,4.553)
     labRear.B(0xafaead,6.5,.063,2.124,50.22,.11,4.413,'paving')
     for(let u of [-7.208,6.5,20.21]){
       labRear.B(0x354048,u,3.012,.11,10.746,5.986,.232)
       for(let j=0;j<=8;j++)labRear.B(j===6?0x32444f:0x9ca1a3,u,.506+.61*j,.283,10.221,.541,.167)
       for(let s of [-1,1])labRear.B(0x6d7678,u+5.395*s,3.011,.287,.112,6.038,.294)
     }
     labRear.B(steel,6.5,6.213,.737,39.774,.378,2.156)
     // A shared overhang shelters the shutter controls and a glazed slit
     // above each door. The centre line stays open up to the door plane.
     for(let u of [-7.208,6.5,20.21]){
       labRear.glass(u,4.165,.401,9.934,.462,0x2f464f)
       for(let k=-3;k<=3;k++)labRear.B(steel,u+k*1.344,4.161,.532,.075,.492,.103)
       labRear.B(0xb8b7b1,u+5.936,2.016,.369,.617,1.056,.259,'tile')
       labRear.B(0x303f40,u+5.937,2.013,.529,.461,.612,.128)
       labRear.B(0x96a952,u+5.934,2.138,.619,.203,.163,.118)
       labRear.B(0xad6946,u+5.934,1.888,.619,.203,.146,.118)
       labRear.B(0x737f87,u,5.512,.478,1.421,.258,.361)
       labRear.B(0xd7d9c4,u,5.475,.679,1.264,.129,.167)
       for(let j of [-1,1]){
         labRear.B(0x485157,u+5.788*j,.607,1.722,.247,1.214,.247)
         for(let h of [.564,.972])labRear.B(0xebca72,u+5.788*j,h,1.722,.273,.191,.273)
         labRear.B(0x6f7a7c,u+5.733*j,5.993,.821,.283,.396,2.122)
       }
       labRear.B(0x697477,u,.153,2.491,9.891,.067,.499)
     }
     for(let r of [-1,1]){
       labRear.B(0x6b7578,6.5+r*17.421,11.657,.299,.218,9.234,.567)
       labRear.B(0x697375,6.5+r*24.577,8.362,.364,.257,16.438,.294)
       labRear.B(0x89938f,6.5+r*24.579,.431,.443,.382,.87,.438)
     }
     labRear.B(0xa8acac,6.5,16.613,.133,51.994,.625,.391,'tile')

   }
   for(const z of [1572,1896])for(const x of [771,786,846,862,878])site(x,z).bed(0,0,13,3.9,5)
   clear(813,1898,36,27);clear(723,1650,25,27);clear(819,1571,34,23)
 }
 // #167–175. The viewing axis passes through the tall eastern grille towards Mathematics.
 {
   const brick=0x656568,alloy=0x46494e,limestone=0xbab8ae
   const hall=(x,z,w,d,skip=[],green=false)=>wing(x,z,w,d,5,brick,'slot',{pitch:5.41,skip,green})
   hall(1042.25,1600,158.5,20,[1])
   hall(1000,1880,74,20,[1])
   hall(973,1662.5,20,105,[0,2]);hall(973,1817.5,20,105,[0,2])
   hall(1140.5,1659.67,21,84.66,[0,2]);hall(1140.5,1798.5,21,15,[0,2])
   hall(1043,1654,28,60,[],true)
   hall(1016.5,1804,67,21,[3],true)
   hall(982,1740,46,50,[1])
   for(const s of [-1,1]){
     const z=1740+s*36.46
     hall(1114,z,74,29.08)
     const face=site(1151,1740,half)
     face.B(brick,s*28.18,13.66,.48,12.42,27.34,1.73,'brick')
     face.glass(s*28.18,15.12,1.414,9.91,23.34)
     for(let y=0;y<53;y++)face.B(alloy,s*28.18,4.14+y*.425,1.603,10.024,.117,.32)
     for(const j of [-1,1])face.B(alloy,s*28.18+j*5,13.67,1.644,.316,27.34,.624)
     const u=s*71.71
     face.B(0x424645,u,14.26,.385,44.71,19.67,.935,'brick')
     face.glass(u,13.74,1.262,39.44,15.61)
     face.B(steel,u,14.79,3.172,27.45,11.43,6.344)
     face.glass(u,14.76,6.435,26.47,10.62,0x365567)
     for(let x=-5;x<=5;x++)face.B(alloy,u+x*2.46,14.66,6.536,.138,10.684,.274)
     for(let i of [-1,1]){
       face.B(alloy,u,14.72+i*5.474,3.536,27.82,.381,7.12)
       face.B(brick,s*(70+i*22),14.33,1.081,2.04,25.39,2.364,'brick')
     }
     const row=site(1114,1740+s*21.92,s===-1?0:pi)
     row.B(0x24272a,0,4.35,.447,73.41,8.7,.967)
     row.glass(0,4.512,.98,72.76,7.842)
     for(let j=-4;j<=4;j++){
       row.B(brick,j*8.54,4.88,3.63,1.19,9.77,1.19,'brick')
       row.solid(j*8.54,3.63,1.19,1.19,9.77)
     }
     row.B(alloy,0,9.36,2.284,74,.97,4.56)
   }
   const axis=site(1151,1740,half)
   clear(1089,1740,169,54)
   axis.B(0xb2b0a5,0,.055,-53,44,.112,166,'paving')
   axis.B(0x72873d,0,.14,-62.053,26.4,.126,134,'sod')
   for(const x of [-12.56,12.56]){
     axis.B(bright,x,.18,-60.021,.25,.2,131,'paving')
     axis.bed(x*1.88,9.8,9,5.59)
   }
   for(const j of [-1,1])for(const v of [-7,-17,-27,-37]){
     axis.B(alloy,j*8.5,13.51,v,1.26,27.02,1.26)
     axis.solid(j*8.5,v,1.26,1.26,27.02)
     axis.B(concrete,j*8.5,.634,v,1.71,1.251,1.71,'tile')
   }
   for(let i=0;i<5;i++)axis.B(alloy,0,26.76,1.68-9.948*i,45.92,.932,.637)
   for(let i=-8;i<=8;i++)axis.B(alloy,i*2.626,26.577,-18,.24,.692,39.94)
   for(const j of [-1,1]){
     axis.B(alloy,j*8.5,25.769,-21.9,.663,1.037,31.864)
     axis.B(0xb0aca2,j*87.7,.09,13.54,111.31,.106,9.341,'paving')
     for(let i=0;i<29;i++)axis.B(0xe7e7d3,j*(32.46+i*3.89),.151,13.45,.131,.041,8.54)
   }
   // Inward-facing mathematics colonnade.
   const m=site(1005,1740,half)
   // Match the eight-pier colonnade in the admissions portrait. The
   // central opening spans twice a normal bay and every entry sits in
   // the shade below the continuous blue upper glazing.
   m.B(alloy,0,13.528,2.24,58.034,27.056,5.105)
   m.glass(0,15.613,4.879,55.874,19.179,0x427293)
   m.B(0x20333e,0,3.118,4.981,55.956,6.236,.213)
   for(let j=-4;j<=4;j++){
     const u=j*6.075
     m.glass(u,2.985,5.135,5.891,5.427,0x375468)
     if(j===0||Math.abs(j)===3){
       for(let k=-2;k<=2;k++){
         m.B(0x253339,u+k*1.418,2.932,5.262,.123,5.673,.223)
         if(Math.abs(k)===1){
           for(let s of [-1,1])m.B(bright,u+k*1.418+s*.116,1.716,5.468,.067,1.244,.112)
         }
       }
       m.B(0x344148,u,4.648,5.333,5.784,.178,.231)
       m.B(0x96adad,u,1.938,5.341,5.783,.083,.084)
     }
   }
   m.B(0x333b40,0,5.881,5.717,55.886,.524,1.783)
   m.B(0x1c2832,0,5.588,5.918,55.847,.134,1.693)
   for(const j of [-1,1]){
     m.B(brick,j*28.625,13.49,5.76,2.003,26.99,8.744,'brick')
     m.solid(j*28.625,5.76,2.003,8.744,26.99)
     for(const x of [5.783,11.954,18.16,24.381]){
       m.B(limestone,j*x,12.7,8.74,1.744,25.4,2.272,'tile')
       m.B(0x959693,j*x+.344,12.7,9.901,.148,25.4,.167)
       m.B(0x7e8481,j*x-.628,12.7,9.915,.093,25.4,.12)
       m.B(0xa3a8a6,j*x,.428,8.761,1.854,.856,2.334)
       m.solid(j*x,8.74,1.744,2.271,25.4)
     }
   }
   m.solid(0,2.52,58.031,5.02,27.12)
   m.B(brick,0,26.294,5.93,59.419,2.156,8.82,'brick')
   m.panel('数学与统计学院',1.98,28.892,9.727,31.18,3.143,'#315477')
   m.B(0xbdbcb4,0,.127,12.75,59.244,.16,17.77,'paving')
   function seal(f,u,y,v,size,rocket){
     const cv=document.createElement('canvas');cv.width=cv.height=512
     const c=cv.getContext('2d');c.translate(256,256);c.strokeStyle='#344d7a'
     c.fillStyle='#edf0eb';c.lineWidth=9;c.beginPath();c.arc(0,0,246,0,tau);c.fill();c.stroke()
     c.lineWidth=3;c.beginPath();c.arc(0,0,185,0,tau);c.stroke()
     c.fillStyle='#344d7a';c.font='bold 31px Microsoft YaHei';c.textAlign='center';c.textBaseline='middle'
     const str='西北工业大学'+(rocket?'航天学院':'数学与统计学院')
     for(let j=0;j<str.length;j++){c.save();c.rotate((j-(str.length-1)*.5)*.283);c.fillText(str[j],0,-213);c.restore()}
     if(rocket){
       c.beginPath();c.moveTo(-99,105);c.lineTo(0,-159);c.lineTo(97,63);c.lineTo(0,-2);c.fill()
       c.beginPath();c.moveTo(-50,111);c.lineTo(0,31);c.lineTo(62,94);c.lineTo(0,67);c.fill()
     }else for(let i=0;i<3;i++){c.rotate(tau/3);c.lineWidth=12;c.beginPath();c.ellipse(0,0,144,63,0,0,tau);c.stroke()}
     const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
     const [x,z]=f.xy(u,v),pos=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshLambertMaterial({map:tex,alphaTest:.32}))
     pos.position.set(x,y,z);pos.rotation.y=rocket?3*pi/4:half;scene.add(pos)
   }
   seal(m,-16.321,28.912,9.74,3.224,false)
   const c=site(1136,1603,3*pi/4),sand=0xc5b59f
   c.B(sand,0,13.73,-9.615,26.64,27.46,19.23,'tile')
   for(let i=-5;i<=5;i++)for(let j=0;j<6;j++)c.solid(i*2.394,-1.45-3.02*j,2.37,3,27.46)
   for(const i of [-1,1]){
     c.B(brick,i*17.877,13.705,-8.41,9.42,27.41,12.02,'brick')
     c.B(sand,i*12.8,13.722,-1.71,1.62,27.445,3.07,'tile')
     for(let j=0;j<3;j++)for(let k=0;k<2;k++)c.glass(i*(7.31+j*1.64),19.458+k*4.87,.041,.816,2.97)
   }
   for(let j=-6;j<=6;j++)c.glass(j*1.674,14.121,.04,1.046,2.46)
   c.panel('航天学院',0,16.569,.159,14.84,2.76,'#364e8c')
   seal(c,0,21.93,.186,6.81,true)
   c.glass(0,5.955,.059,17.93,10.13,0x345770)
   c.entry(0,.346,10.54,6.46,black)
   c.B(black,0,5.94,2.81,11.34,1.181,.252)
   c.panel('航天学院欢迎您',0,5.921,2.962,8.121,.743,'#fc564c')
   c.stair(0,1.25,19.97,7)
   c.B(0xb4aea0,0,.094,11.4,22.946,.12,19.342,'paving')
   const e=site(1151,1622,half)
   e.B(brick,0,13.69,.23,8.58,27.38,1.089,'brick');e.panel('航天学院',0,19.56,.833,2.67,12.89,'#d3d4cf',true)
   site(1117,1590,pi).panel('C',0,24.536,.54,3.06,3.412,'#425598')
   clear(1154,1586,39,41)
   for(const j of [-1,1])c.bed(j*14.831,6,5.23,4.62,2)
 }
 campusDetail(kit,site,trees)
 southStudio(scene,[159,160,161,162,163])
}
