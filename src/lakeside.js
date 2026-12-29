// Architectural studies of the Qixiang lakefront and the south campus.
// North is -Z. Photos, surveyed sides and extrapolated elevations are recorded
// separately in the project ledger. No photographs are rendered on the buildings.
import * as T from 'three'
import {textures} from './surfaces.js'
import {lakeDetail} from './real-south-lake.js'
import {aoxiang} from './real-south-aoxiang.js'
import {southStudio} from './round22-south.js'
export const lakesideIds=Array.from({length:26},(_,k)=>178+k)
const pi=Math.PI, south=0, east=pi/2,west=-pi/2,north=pi
const ivory='#d5d3ce',chalk='#e4e4de',limestone='#b8b7b2',aluminium='#858e94',mullion='#36434d',ink='#283541',granite='#898989'
const earth='#776857',light='#edefe8',umber='#473e38'
function finish(mode){
 const mat=new T.MeshLambertMaterial()
 mat.customProgramCacheKey=()=> mode===2?'lakeside-frames':mode===1?'lakeside-glass':'lakeside-'+mode
 mat.onBeforeCompile=shader=>{
   shader.uniforms.rock={value:textures.masonry}
   shader.uniforms.canopy={value:textures.grass}
   shader.vertexShader='varying vec3 W,LP;varying float factor;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    W=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    LP=position;
    factor=fract(47.012*fract(dot(instanceMatrix[3].xyz,vec3(.127,.547,.526))));`)
   shader.fragmentShader=`uniform sampler2D rock,canopy;varying vec3 W,LP;varying float factor;
    float joint(float x,float size){
      float f=fwidth(x)*.57+.0004;
      return (1.-smoothstep(size-f,size+f,abs(fract(x+.5)-.5)))*(1.-smoothstep(.28,.66,f));
    }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 normalW=inverseTransformDirection(normal,viewMatrix);
    vec2 P=abs(normalW.y)>.64?W.xz:vec2(abs(normalW.x)>.51?W.z:W.x,W.y);
    float stone=texture2D(rock,P/6.43).r;
    float wash=texture2D(rock,P*vec2(.53,.071)).g;
    float fade=1.-smoothstep(84.,296.,length(W-cameraPosition));
    #if TYPEID == 1
      vec3 ray=reflect(normalize(W-cameraPosition),normalW);
      float fresnel=pow(1.-abs(dot(normalW,normalize(W-cameraPosition))),3.);
      float scale=texture2D(canopy,ray.xz*.61+W.xz*.0024).r;
      vec3 low=mix(vec3(.03,.06,.04),vec3(.14,.19,.1),scale);
      float horizon=smoothstep(.03,.102,ray.y+(scale-.65)*.22+W.y*.005);
      vec3 outdoor=mix(low,vec3(.26,.41,.55)*(.55+ray.y*.23+stone*.24),horizon);
      vec2 pane=vec2(abs(normalW.x)>.6?LP.z:LP.x,LP.y);
      vec2 back=pane+ray.xy*.17;
      float blind=step(.71,factor)*step(1.-factor,back.y+.24);
      float line=joint(back.y*27.,.094);
      float edge=smoothstep(.0,.069,.5-max(abs(pane.x),abs(pane.y)));
      float ambient=clamp((outgoingLight.r+outgoingLight.b)*5.,.085,1.);
      outgoingLight=(outgoingLight*(.49+.37*factor)+outdoor*ambient*(.435+.47*fresnel)+blind*vec3(.076,.072,.06)*(1.-.45*line)*fade*ambient)*(.57+.43*edge);
    #elif TYPEID == 2
      vec2 uv=P/vec2(.283,2.81);
      float groove=joint(uv.x,.058);
      outgoingLight*=.74+.29*stone+.22*wash+(.104*sin(uv.x*6.283)-.35*groove)*fade;
      outgoingLight*=.85+.15*smoothstep(0.,1.62,W.y);
    #elif TYPEID == 3
      float course=joint(P.y/.262,.038);
      outgoingLight*=(.49+.86*wash+.12*stone)*(.92+.114*factor)*(1.-.41*course*fade);
    #else
      vec2 tile=P/vec2(1.165,.746);
      float salt=fract(49.1623*fract(dot(floor(tile),vec2(.1751,.3873))));
      float grout=max(joint(tile.x,.009),joint(tile.y,.012));
      float stain=.56+.58*stone+.287*wash;
      outgoingLight*=stain*(.97+.057*salt-.27*grout)*(.74+.26*smoothstep(.18,2.8,W.y));
    #endif
    #include <opaque_fragment>`.replaceAll('TYPEID',String(mode)))
 }
 return mat
}
export function lakeside(scene,wall,trees,{box,add,cube,green,rod,sign}){
 const finishers=[0,1,2,3].map(finish)
 const piece=(c,x,y,z,w,h,d,a=0,m=0,rx=0,rz=0)=>add(cube,c,x,y,z,w,h,d,a,rx,rz,finishers[m])
 function plane(x,z,a){
   let s=Math.sin(a),c=Math.cos(a)
   const pos=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c]
   const emit=(color,u,y,v,w,h,d,m=-1,rx=0,rz=0)=>add(cube,color,...pos(u,y,v),w,h,d,a,rx,rz,m<0?undefined:finishers[m])
   emit.nameplate=(text,u,y,v,w,h,ink='#f2bd51')=>{
     sign(text,...pos(u,y,v),w,h,a,'#483d2f',null)
     sign(text,...pos(u,y+.048,v+.041),w,h,a,ink,null)
   }
   emit.rod=(color,left,right,r)=>rod(color,pos(...left),pos(...right),r)
   return emit
 }
 function pad(x,z,w,d,c='#c0bfb7',top=.059){
   piece(c,x,top-.089,z,w,.178,d)
 }
 function hedge(x,z,w,d=1.37){
   const n=Math.ceil(w/1.67)
   for(let i=0;i<n;i++)green.shrub(x+w*((i+.5)/n-.5),.64+.08*Math.cos(i*3.5),z,w/n*1.35,1.24,d,i%3?'#566e37':'#536836',.01*i)
 }
 // A row includes the exterior reveal, recessed tinted pane, head, drip
 // and opening sash. Deep horizontal bands mask the joints between floors.
 function row(f,u,y,width,h,n,wallColor,bay=.61,opening=.585,windowColor='#384e60',sashes=2){
   const pitch=width/n,wh=opening*h,top=y+h*.53
   f(wallColor,u,y+(h-wh)*.255,.18,width,(h-wh)*.61,.56,0)
   f(wallColor,u,y+h-(h-wh)*.2,.18,width,(h-wh)*.417,.56,0)
   for(let i=0;i<=n;i++){
     let U=u-width/2+pitch*i
     f(wallColor,U+(i===0?1:i===n?-1:0)*pitch*(1-bay)*.25,top,.186,pitch*(1-bay)*(i===0||i===n?.5:1),wh+.104,.57,0)
     if(i===n)break
     const cx=U+pitch*.5,W=pitch*bay
     f(windowColor,cx,top,.092,W+.026,wh,.176,1)
     f('#68747a',cx,top+wh*.268,.205,W,.082,.113)
     f(mullion,cx,top+wh*.495,.239,W,.089,.286)
     for(let k=1;k<sashes;k++)f(aluminium,cx+W*(k/sashes-.5),top,.217,.084,wh,.139)
     f('#cdcec9',cx,top-wh*.5,.319,W+.16,.108,.52)
     f('#555e66',cx,top-wh*.5-.095,.398,W+.08,.087,.169)
   }
 }
 function curtain(f,u,y,v,w,h,cols,floors,pane='#304d65'){
   f(ink,u,y+h*.5,v-.226,w+.231,h+.204,.47)
   for(let j=0;j<floors;j++)for(let k=0;k<cols;k++){
      f(pane,u+w*((k+.5)/cols-.5),y+h*(j+.5)/floors,v+.021,w/cols-.055,h/floors-.036,.09,1)
   }
   for(let k=0;k<=cols;k++)f(mullion,u+w*(k/cols-.5),y+h*.5,v+.082,.098,h,.124)
   for(let j=0;j<=floors;j++)f('#5d6871',u,y+h*j/floors,v+.092,w,.084,.119)
 }
 function doors(f,u,v,w,h=4.1){
   curtain(f,u,.024,v,w,h,Math.ceil(w/1.63),1,'#203548')
   f(aluminium,u,h-.41,v+.173,w,.297,.196)
   for(let k of [-1,1])f('#ced1ce',u+.24*k,1.95,v+.256,.083,1.56,.079)
 }
 // The return elevations are architectural extrapolations. Their local
 // frames use u along the wall, v outwards, y above the finished ground.
 function rail(f,u,y,v,len,n=5){
   for(let j=0;j<=n;j++){
     let t=u+len*(j/n-.5)
     f(mullion,t,y+.517,v,.069,1.087,.071)
     f(aluminium,t,y+.041,v,.154,.126,.141)
   }
   for(let i of [.399,.708,1.06])f.rod(i>1?aluminium:mullion,[u-len/2,y+i,v],[u+len/2,y+i,v],i>1?.098:.051)
 }
 function lantern(f,u,y,v){
   f(ink,u,y,v,.371,.712,.195)
   f('#eee4ca',u,y,v+.129,.252,.577,.143)
   for(let s of [-1,1])f(mullion,u,y+s*.325,v+.081,.377,.124,.386)
 }
 function porch(f,u,w,tone,depth=4.06){
   f(tone,u,2.403,.796,w+.76,4.723,1.45,0)
   doors(f,u,1.602,w-.757,4.21)
   f(mullion,u,4.763,depth*.5+.534,w+1.76,.276,depth+1.26)
   f(aluminium,u,4.873,depth+1.097,w+1.834,.451,.214)
   for(let j=-3;j<=3;j++)f(aluminium,u+j*w*.151,4.556,depth*.5+.967,.119,.215,depth+.13)
   for(let s of [-1,1]){
     const x=u+s*(w*.5+.203)
     f('#656c70',x,2.345,depth+.462,.195,4.69,.193)
     f(limestone,x,.358,depth+.462,.445,.726,.456,0)
     lantern(f,x,2.237,1.621)
     f.rod(aluminium,[u+w*.431*s,1.626,2.28],[u+w*.431*s,1.04,depth+1.24],.081)
     for(let j=0;j<3;j++)f(aluminium,u+w*.431*s,.833-j*.118,2.28+j*(depth-1.04)/2,.061,1.56-j*.332,.061)
   }
   for(let j=0;j<4;j++)f('#b0b1ab',u,.073*(4-j),1.944+j*(depth-.74)*.25,w-.094,.146*(4-j),(depth-.74)*.25+.017,0)
 }
 function returnTower(f,u,w,height,floors,tint=ivory){
   f('#323f47',u,height*.499,.941,w,height,2.081)
   curtain(f,u,.53,2.133,w-.438,height-1.028,4,2*floors)
   for(let s of [-1,1]){
     f(tint,u+s*w*.526,height*.503,1.144,.457,height+1.113,2.767,0)
     f(aluminium,u+s*w*.479,height*.499,2.489,.173,height+.362,.411)
   }
   for(let j=0;j<floors;j++){
     f('#707f86',u,(j+.493)*height/floors,2.326,w-.364,.354,.267)
     f(tint,u,(j+.947)*height/floors,2.39,w-.193,.487,.476,0)
   }
   f(mullion,u,height+.296,1.351,w+1.303,.424,3.007)
   f(ivory,u,height+.601,1.251,w+1.57,.193,3.36)
 }
 function gardenSeat(f,u,v,length){
   for(let j of [-1,1])f('#53564f',u+j*length*.372,.389,v,.172,.632,.813)
   for(let j=-2;j<=2;j++)f(j%2?'#855c3e':'#9d7451',u,.728,v+j*.163,length,.125,.144)
 }
 function ventBank(f,u,y,w,height,n,col=aluminium){
   f('#404a51',u,y,.792,w,height,.607)
   for(let j=0;j<n;j++)f(col,u,y+height*((j+.5)/n-.5),1.273,w-.21,height/n*.567,.491,-1,.236)
   for(let s of [-1,1])f(mullion,u+s*w*.49,y,1.083,.169,height+.223,.861)
   f('#777f83',u,y+height*.5+.106,1.044,w+.417,.252,1.311)
 }
 function removeSaplings(x,z,w,d){
   for(let i=trees.length-1;i>=0;i--){
     const p=trees[i]
     if(Math.abs(p.x-x)<w*.5&&Math.abs(p.z-z)<d*.5)trees.splice(i,1)
   }
 }
 function shell(x,z,w,d,h,tint,base=0,m=0){
   piece(tint,x,base+h/2,z,w,h,d,0,m)
   wall(x,z,w,d,h+base,base)
   if(base<1)piece('#747678',x,.39,z,w+.56,.76,d+.56)
   piece('#797d7c',x,base+h+.08,z,w+.44,.159,d+.42)
   for(let k of [-1,1]){
     piece(tint,x+k*w*.5,h+base+.32,z,.29,.65,d+.29)
     piece(tint,x,h+base+.32,z+k*d*.5,w,.65,.29)
   }
 }
 function hip(x,z,y,w,d,rise,tone='#817869',angle=0){
   box('#3c3935',x,y-.16,z,w,.36,d,angle)
   box('#84786b',x,y+.075,z,w+.38,.159,d+.38,angle)
   const X=w/2,Z=d/2,tip=X-Z*.77
   const A=[-X,0,-Z],B=[X,0,-Z],C=[X,0,Z],D=[-X,0,Z],E=[-tip,rise,0],F=[tip,rise,0]
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([A,E,F,A,F,B,D,C,F,D,F,E,A,D,E,B,F,C].flat(),3));g.computeVertexNormals()
   const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:tone,side:T.DoubleSide}))
   mesh.position.set(x,y+.081,z);mesh.rotation.y=angle;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
   const pt=([u,v,t])=>[x+u*Math.cos(angle)+t*Math.sin(angle),y+v+.182,z+t*Math.cos(angle)-u*Math.sin(angle)]
   const seam=(a,b,r,c='#4d4943')=>rod(c,pt(a),pt(b),r)
   seam(E,F,.25);for(let [a,b] of [[A,E],[B,F],[C,F],[D,E]])seam(a,b,.176)
   for(let k of [-1,1])for(let t=-X+.75;t<X;t+=1.18)seam([t,0,Z*k],[t*tip/X,rise,0],.046,'#625b53')
 }
 // Qixiang's north block has a stepped height, a setback glazed attic,
 // hipped eaves, a closed east return and an open colonnade at the west.
 function lakeWing(x,z,w,d,stories,roof){
   let floor=5.34,H=floor*stories
   shell(x,z,w,d,H-.49,ivory)
   for(let a of [north,south]){
     const f=plane(x,z+(a===north?-1:1)*d*.5,a)
     for(let j=0;j<stories-1;j++)row(f,0,j*floor,w,floor,Math.round(w/3.46),chalk,.435,.57,'#313e50',1)
     for(let k of [-1,1])f(chalk,k*(w/2-.33),H*.43,.35,.69,H*.88,.88,0)
     curtain(f,0,H-floor,.18,w-1.36,4.31,Math.round(w/2.43),1,'#354358')
     for(let k=-w*.5+2;k<w*.5-1;k+=6.37)f(umber,k,H-2.74,.73,.383,5.04,.49)
     f(ink,0,H-.32,.65,w+1.7,.63,2.7)
   }
   const side=plane(x-w*.5,z,west)
   side(ink,0,H-.22,.5,d+1.3,.752,1.94)
   curtain(side,-3.47,.41,.35,2.314,H-5.84,2,stories-1)
   curtain(side,0,H-4.99,.16,d-1.5,4.35,10,1)
   for(let k=-d/2+1;k<d/2;k+=4.16)side(umber,k,H-2.53,.616,.29,4.93,.426)
   for(let q=0;q<2;q++)side('#c4c3bd',d*.39-q*.374,H*.5,.335,.173,H,.196)
   hip(x,z,H+.21,w+4.1,d+4.22,roof)
 }
 lakeWing(1057,2155,64,25,5,2.91)
 lakeWing(1120.8,2154,63.45,22.91,4,2.615)
 lakeWing(1088.6,2243.92,98.28,21.76,4,3.06)
 const lakeFront=plane(1057,2142.5,north)
 curtain(lakeFront,-4.44,.27,.51,11.16,20.09,5,8)
 for(let k of [-1,1])lakeFront('#d4d2d0',-4.44+k*5.9,10.41,.73,.535,20.29,1.29,0)
 lakeFront('#a5a39d',-18.5,4.74,1.5,17.3,.39,4.12)
 doors(lakeFront,-18.5,.69,15.48)
 lakeFront.nameplate('软件学院',-18.5,5.72,3.151,8.7,1.74,'#c59450')
 const rear=plane(1088.6,2254.8,south)
 doors(rear,2,.712,17.41)
 rear.nameplate('柔性电子研究院',2,5.9,1.02,16.35,1.913)
 // The 2017 campus plans locate the entrance north of the middle.
 // Separate views by the schools of software and flexible electronics
 // resolve the two-storey entrance between hip-roofed stair towers.
 const qx=1150.655,qz=2191.213
 shell(qx-9.405,qz,18.81,36.58,13.636,ivory)
 {
   const f=plane(qx,qz,east),inner=plane(qx-18.81,qz,west)
   curtain(f,0,.683,.431,28.279,6.739,14,3,'#334457')
   doors(f,0,.807,14.165,4.571)
   curtain(inner,0,.3,.16,21.465,11.987,10,4)
   doors(inner,0,.552,10.86)
   for(let s of [-1,1]){
     f(chalk,s*15.949,7.174,.229,4.608,14.348,.849,0)
     f('#bcb9ae',s*17.584,6.951,.693,.187,13.903,.281)
     inner(chalk,s*11.093,6.532,.719,.716,13.066,1.522,0)
     for(let i=0;i<3;i++)row(inner,s*14.715,4.381*i,6.21,4.378,2,ivory,.492,.581)
   }
   f('#c6c6bf',0,7.476,.376,27.721,1.734,.79,0)
   f('#d5d4ce',0,12.958,.39,27.72,2.311,.821,0)
   f('#a7aaa4',0,14.347,.278,36.737,.161,.954)
   // Ten individually recessed upper-storey bays interrupt the stonework.
   for(let i=-5;i<=5;i++){
     const u=i*2.757
     f(ivory,u,10.124,.393,.739,3.867,.811,0)
     if(i===5)continue
     const a=u+1.377
     f(ink,a,10.092,.051,2.153,3.794,.212)
     f('#3d5571',a,10.134,.212,1.946,3.58,.127,1)
     f(mullion,a,10.124,.326,.092,3.689,.193)
     f('#344359',a,9.446,.384,2.061,.132,.229)
     f(aluminium,a,8.272,.392,2.167,.131,.904)
     if((i+11)%4===0)f('#8f8373',a,11.585,.362,1.849,.489,.118)
   }
   for(let i=-2;i<=2;i++)f('#596367',i*5.61,4.098,.74,.258,7.115,.381)
   for(let dir of [-1,1]){
     const a=dir===-1
     const d=a?13.551:11.269,z=qz-dir*(18.281+d*.5),h=a?24.146:23.537
     const x=qx-(a?.88:.16),w=23.36
     shell(x-w*.5,z,w,d,h,ivory)
     const side=plane(x,z,east)
     for(let k=0;k<4;k++){
       const y=2.685+k*4.474
       if(a)for(let m of [-1,0,1]){
         const u=-1.181+m*2.134
         side('#999994',u,y,.005,1.206,.947,.098)
         side('#777f7e',u,y,.072,1.021,.719,.079,1)
       }
       curtain(side,a?3.29:.943,y-1.364,.137,1.264,2.699,1,2,'#364957')
     }
     if(!a)curtain(side,-1.103,.774,.177,1.246,10.65,1,4)
     const innerSide=plane(x-w,z,west)
     for(let j=0;j<4;j++)row(innerSide,0,j*4.637,d,4.638,4,ivory,.37,.627)
     curtain(side,0,h-4.673,.113,d-.58,4.011,6,1,'#35455b')
     for(let u of [-1,1])side(umber,u*(d*.5-.126),h-2.372,.224,.284,4.529,.417)
     side('#393632',0,h-.497,1.283,d+4.331,.883,4.231)
     for(let j=-3;j<=3;j++)side('#746457',j*2.187,h-1.101,1.515,.311,.299,3.441)
     hip(x-w/2,z,h+.292,w+5.968,d+5.119,1.715)
   }
   // Left (southern) return of the forecourt. The photograph shows a
   // low glazed band, a second tall light and a projecting dark attic.
   const x=1151.5,z=2238.009,w=20.731,d=29.844
   shell(x-w*.5,z,w,d,20.87,ivory)
   const g=plane(x,z,east)
   for(let y of [.477,10.114])curtain(g,.147,y,.226,11.439,5.078,7,2,'#385369')
   g('#c8c6c0',.147,8.097,.433,11.946,4.719,.931,0)
   for(let s of [-1,1])g(chalk,s*10.346,8.813,.327,8.769,16.07,.936,0)
   curtain(g,0,16.134,.254,d-.575,4.115,15,1)
   g('#403d36',0,20.622,.74,d+5.04,.916,4.419)
   for(let j=-7;j<=7;j++)g('#65574b',j*2.143,20.028,1.046,.213,.217,3.293)
   hip(x-w*.5,z,21.141,d+4.54,w+4.5,2.615,'#756f62',east)
   const gs=plane(x-w/2,z+d/2,south)
   for(let i=0;i<3;i++)row(gs,0,i*5.315,w,5.315,6,ivory,.37,.602)
   curtain(gs,0,16.134,.226,w-.62,4.112,10,1)
   const gn=plane(1152.525,2154,east)
   for(let s of [-1,1])curtain(gn,s*5.913,.716,.485,4.184,14.683,2,6)
   curtain(gn,0,16.037,.52,20.937,4.315,9,1)
   gn('#423e38',0,21.055,.518,25.831,.752,2.617)
 }
 // Leave the photographed apron free of randomly seeded tall trees.
 removeSaplings(1162.3,2196.81,21.33,58.781)
 pad(1161.7,2197.986,20.863,73.192,'#b8b5ac',.102)
 piece(ivory,1031.6,5.88,2200.11,7.34,.96,68.02)
 for(let j=0;j<10;j++)for(let s of [-1,1]){
   const z=2169.34+j*6.84
   piece(ivory,1031.61+s*2.93,2.74,z,.58,5.48,.77)
   wall(1031.61+s*2.93,z,.58,.77,5.5)
 }
 pad(1031.62,2200.21,7.31,67.9)
 wall(1031.62,2200.11,7.34,68.12,6.36,5.4)
 shell(1038.11,2224.5,31.28,15.48,7.05,chalk,5.26)
 for(const [u,v,a,len] of [[1022.42,2224.5,west,11.4],[1038.11,2216.72,north,25.68],[1038.11,2232.26,south,23.9]]){
  curtain(plane(u,v,a),0,7.04,.23,len,3.78,Math.round(len/2.4),2)
 }
 for(let x of [1026,1038,1050])for(let z of [2219,2230]){piece('#505556',x,2.7,z,.85,5.4,.93);wall(x,z,.85,.93,5.36)}
 for(let i=0;i<6;i++){trees.push({x:1063+i*8.63,z:2198+(i%2?-1:1)*(16.9+Math.sin(i*2.47)*3.1),h:7+i%3*1.36,style:0})}
 for(let i=0;i<11;i++)trees.push({x:1030+i*11.23,z:2134.81-Math.sin(i)*2,h:4.34+Math.cos(i*4.34),style:0})
 hedge(1088,2138.48,56)
 pad(1089,2139,130,5.67)

 // Life science courtyard. The Department's group portrait shows the shallow
 // splayed sides, blue fascia, deeply recessed hall and cable-supported canopy.
 // Leave the inner court open, including a distinct roof edge on each return.
 for(const [x,z,w,d] of [[480.3,2401.88,71.46,13.66],[480.3,2448.12,71.46,13.66],[451.27,2425,13.4,32.58],[507.24,2425,17.58,32.58]]){
   shell(x,z,w,d,16.37,'#c7c6be')
 }
 // The frontal photograph resolves fifteen upper slots around a much
 // narrower entrance. Its sides run back to the quadrangle itself.
 shell(521.092,2425,10.124,43.258,18.366,'#bfbfba')
 const entry=plane(526.154,2425,east)
 for(let a of [south,north]){
   const f=plane(480.3,2425+(a===north?-1:1)*29.95,a)
   for(let j=0;j<3;j++)row(f,0,j*5.413,71.33,5.41,17,limestone,.52,.666)
 }
 for(let j=0;j<3;j++)row(plane(444.57,2425,west),0,j*5.414,59.83,5.41,13,limestone,.56,.61)
 curtain(entry,0,.839,.24,28.465,9.612,17,4,'#344f6a')
 for(let s of [-1,1]){
   // The outer pairs are single vertical lights, separated from the lobby
   // by projecting ashlar strips. Their return wings use narrow casements.
   for(let j of [0,1]){
     const U=(15.485+j*2.578)*s
     curtain(entry,U,1.149,.153,1.457,9.625,1,5,'#364f65')
     entry(ivory,U,5.862,.419,1.601,.426,.433,0)
     entry('#aeadab',U+s*1.283,5.839,.446,.784,10.621,.978,0)
   }
   entry('#c7c7c2',s*14.513,5.449,.384,.518,10.782,.891,0)
   entry('#c7c6bd',s*20.207,9.139,.317,2.855,18.239,.822,0)
   const side=plane(521.092,2425+s*21.629,s<0?north:south)
   for(let i=0;i<3;i++)row(side,0,i*5.707,10.124,5.699,4,limestone,.564,.664,'#30495f',1)
   const inner=plane(516.03,2425+s*25.742,east)
   for(let i=0;i<3;i++)row(inner,0,i*5.414,8.407,5.414,3,limestone,.47,.668,'#344959',1)
   const q=plane(510.592,2425+s*30.165,s<0?north:south)
   for(let i=0;i<3;i++){
      const u=s*(i===0?3.617:i===1?-1.918:2.516)
      q('#395563',u,2.705+5.41*i,.927,.823,1.969,.108,1,0,-.469)
   }
 }
 // A slotted header and the gutter above it are separate from the frame.
 entry('#c2c2ba',0,10.592,.386,37.341,.828,.971,0)
 entry('#c7c6bf',0,17.42,.351,43.256,3.101,.894,0)
 for(let j=-7;j<=7;j++){
   const u=j*2.581
   entry('#334454',u,13.536,.073,1.519,5.169,.268)
   entry('#48627a',u,13.679,.241,1.329,4.131,.172,1)
   entry('#858784',u,11.529,.352,1.378,1.154,.089,2)
   entry('#616363',u,15.345,.354,1.329,.651,.095,2)
   entry('#9e9e96',u,15.92,.466,1.581,.142,.792)
   if(j<7)entry('#c2c1bb',u+1.293,13.529,.338,1.116,5.238,.919,0)
 }
 entry('#d8d9cf',0,18.974,.331,43.444,.227,1.018)
 entry.nameplate('生命科学与医学学部',0,17.523,.888,25.761,2.021,'#243d8d')
 for(const [j,c] of [...'医学研究院'].entries())entry.nameplate(c,20.108,14.856-2.092*j,.843,1.944,1.834)
 const frame='#3b4247'
 curtain(entry,0,1.001,.746,10.462,6.481,4,2,'#2a4153')
 doors(entry,0,.99,8.911,4.966)
 entry(frame,0,7.225,1.043,11.238,.504,.664)
 entry(frame,0,5.334,1.137,10.711,.354,.706)
 for(let s of [-1,1]){
   entry(frame,5.39*s,4.169,1.097,.471,6.521,.492)
   entry('#354651',s*9.157,5.645,.409,.145,9.683,.216)
   for(let k=0;k<5;k++)entry(mullion,s*8.341,1.379+2.12*k,.483,1.485,.113,.18)
 }
 for(let j=-7;j<=7;j++)entry('#48535e',j*2.262,11.395,3.653,.154,.281,6.547)
 for(let i=0;i<6;i++)entry('#77888c',0,11.413,.679+1.197*i,32.312,.184,.145)
 entry('#496474',0,11.581,3.676,32.366,.169,6.375,1)
 entry('#a2afaf',0,11.601,6.777,32.671,.382,.322)
 for(let k of [-13.844,-6.534,6.534,13.844]){
   entry.rod('#afbabd',[k,15.539,.861],[k,11.857,6.676],.114)
   entry('#565e65',k,15.547,.868,.247,.331,.382)
 }
 for(let i=0;i<6;i++)entry('#abaead',0,.089*(6-i),2.471+i*.486,34.94,.154*(6-i)+.07,4.716+i*.973)
 for(let k of [-1,1]){
   entry('#aaa9a3',k*17.643,.605,2.498,.561,1.203,4.759,0)
   entry('#bfbeb5',k*17.643,.763,6.324,.597,.532,3.442,0,.231)
   entry('#e4e3db',k*17.643,1.279,2.481,.671,.203,4.919)
   for(let j of [9.296,12.553])hedge(533.091,2425+j*k,3.171,2.268)
 }
 pad(561,2425,72.5,92.932)
 removeSaplings(552,2425,49.31,38.035)
 // #186 / 187 / 189. The south court has a stepped corner with a
 // vertical inscription on the INNER face. The opposite wing appears
 // in the department's aerial photograph with a similar return.
 for(const s of [-1,1]){
   let z=s<0?2355.7:2495.7
   shell(462.03,z,148.13,17.98,15.36,'#babcbb')
   for(let side of [north,south]){
     let f=plane(462.03,z+Math.cos(side)*8.99,side)
     for(let j=0;j<3;j++)row(f,0,j*5.08,148.05,5.08,21,limestone,.719,.618,'#354754',3)
     for(let r=-9;r<=9;r+=3)f('#bbbdb8',r*7.02,7.56,.47,.64,15.23,1.239,0)
   }
   const Z=2425+s*53.18,D=16.21
   shell(510.17,Z,49.36,D,15.38,'#b6b6b0')
   const g=plane(536.09,z,east)
   g('#bdbdb9',0,7.913,.301,17.965,15.798,.716,0)
   // Stair core slots and smoke-grey paired window recesses.
   for(let j of [-1,1])for(let k=0;k<3;k++){
     const x=3.094*j,y=4.182+3.996*k
     for(let t of [-1,1])g('#374a59',x,y+t*.71,.724,4.896,.518,.262,1)
   }
   for(let u of [-7.278,7.278])g('#9da2a0',u,7.85,.747,.142,15.62,.122)
   const a=plane(510.17,Z-s*D*.5,s<0?south:north)
   const e=plane(534.85,Z,east)
   for(let k=0;k<3;k++)row(e,0,k*5.11,D,5.096,4,ivory,.541,.696,'#32475e',1)
   const corner=-s*20.379
   a('#b4b2ad',corner,8.331,.364,8.781,16.608,.861,0)
   a('#c7c7bf',corner,16.649,.418,8.903,.146,.991)
   for(const [j,t] of [...(s<0?'生态环境学院':'生命学院')].entries()){
     a.nameplate(t,-s*22.36,14.759-j*1.879,.884,1.582,1.729,'#c08932')
   }
   for(let j=0;j<3;j++){
     for(let i=0;i<2;i++){
       const u=-s*(19.388-i*1.922)
       curtain(a,u,1.031+j*4.85,.824,1.177,3.551,1,2,'#344b5e')
     }
     for(let i=0;i<5;i++){
       const u=s*(-12.344+i*5.771),y=2.699+j*4.791
       a('#8c8e88',u,y,.157,4.988,4.462,.396,0)
       curtain(a,u,y-1.635,.409,3.497,3.242,2,2,'#415567')
       for(let k of [-1,1])a('#b8bab3',u+k*2.349,y,.316,.565,4.659,.669,0)
       a('#c0c2b9',u,y-1.799,.354,4.424,.348,.928,0)
       a('#a9ada7',u,y+1.852,.417,4.412,.153,.73,0)
     }
     for(let i=-1;i<=1;i++)for(let t of [-1,1])a('#364b58',s*(16.443+i*1.807),3.191+j*4.506+t*.583,.211,1.388,.516,.382,1)
   }
   a('#9b9d96',s*.227,7.793,1.005,.634,15.598,.982)
   a('#a19d92',s*.227,15.754,1.02,.757,.471,1.121)
   a('#bebcb3',s*(-9.192),13.625,1.154,18.891,.314,.458)
   for(let x of [-18.43,-8.13,-1.74])a('#93978d',s*x,13.401,.896,.131,.586,.827)
   for(let i of [-1,1])a('#969c95',s*(19.428+i*.921),7.74,.754,.146,15.169,.46)
   for(let i=0;i<4;i++)a('#9da19e',s*(-.52),2.236+i*3.691,1.105,.341,.171,1.233)
   // Paving reaches the return wings. Preserve a strip of low planting
   // against the windows and the bike racks visible in group photographs.
   pad(508.34,2425+s*40.113,53.76,10.042,'#bcbab3',.079)
   pad(523.158,2425+s*29.037,13.729,15.673,'#c1bfb6',.091)
   pad(507.738,2425+s*43.816,34.106,2.114,'#969b78',.113)
   hedge(507.74,2425+s*43.825,32.607,1.74)
   for(let k=-2;k<=2;k++){
     const u=531.91+k*1.44,Z=2425+s*40.326
     for(let t of [-1,1])box('#717a80',u,.687,Z+t*.686,.097,1.204,.087)
     box('#9caaa8',u,1.291,Z,.092,.094,1.432)
   }
   pad(566.77,2425+s*41.33,55.9,8.87,'#929b77',.095)
   hedge(566.21,2425+s*37.36,54.27,2.14)
   for(let j=0;j<6;j++){
      trees.push({x:542.86+j*9.55,z:2425+s*42.81,h:8.46+1.87*Math.sin(j),style:j===3?1:0})
      if(j%2===0)green.rock(546.25+j*9.43,2425+s*39.71,2.49,1.44,1.88)
   }
 }
 shell(390,2427,19.67,132,16.5,ivory)
 for(let s of [-1,1]){
    const f=plane(390+s*9.835,2427,s*east)
    // The construction office's oblique view looks squarely onto this
    // return. Two rows of tall pairs stand above a low row of basement
    // vents. The recessed break is offset towards the southern half.
    if(s<0){
      const stone='#babbb9',blue='#354957'
      f(stone,0,8.211,.19,132,16.422,.54,0)
      f('#858682',0,.628,.46,132,1.272,.222)
      f('#babbb9',0,15.726,.55,132,1.594,.771,0)
      f('#d4d5cf',0,16.521,.478,132.121,.161,.994)
      for(let [a,b,n] of [[-65.89,-7.655,12],[13.174,65.99,11]]){
        let p=(b-a)/n
        for(let i=0;i<n;i++){
          const u=a+p*(i+.5),r=i===0||i===n-1
          for(let y of [5.514,11.657]){
            const w=r?3.371:3.042
            f('#4b5052',u,y,.558,w+.173,4.42,.223)
            for(let j=0;j<(r?3:2);j++){
              const delta=w/(r?3:2)
              f(blue,u-w*.5+delta*(j+.5),y,.721,delta-.261,4.047,.123,1)
              f(aluminium,u-w*.5+delta*(j+.5),y+.805,.797,delta-.261,.091,.077)
            }
            f(ivory,u,y-2.201,.771,w+.497,.156,.643,0)
          }
          f(ink,u,1.577,.63,2.22,.639,.221)
          f(aluminium,u,1.565,.748,.112,.601,.075)
          f(stone,u+p*.49,8.151,.74,.376,13.62,.675,0)
        }
      }
      f(stone,-2.748,8.535,.917,9.621,16.917,1.825,0)
      for(let j=0;j<2;j++)for(let i=0;i<2;i++)for(let k=0;k<3;k++)
        f(ink,-5.438+k*2.77,6.093+i*1.175+j*5.794,1.877,1.887,.457,.159,1)
      curtain(f,7.451,.635,.977,10.42,14.574,4,5)
      f('#b6b7b2',7.562,7.143,1.328,10.973,1.624,2.379,0)
      porch(f,7.46,7.644,'#a6a8a6',3.781)
      f.nameplate('化学与化工学院',7.458,7.173,2.564,9.549,1.359,'#3a516e')
      for(let k of [-1,1]){
        let g=plane(390,2427+66*k,k===1?south:north)
        for(let y of [5.424,11.476])for(let i of [-1,1])curtain(g,i*4.719,y-2.025,.334,4.278,4.05,3,2)
      }
      pad(370.628,2434.5,17.89,16.717)
      pad(375.593,2427,6.283,127.693,'#adaeaa',.111)
      removeSaplings(369,2427,21,124)
      continue
    }
    for(let j=0;j<3;j++)row(f,0,5.39*j,131.96,5.376,23,ivory,.695,.65,'#354d5b',3)
    for(let j of [-1,1])curtain(f,j*36,0,.59,7.98,16.58,4,6)
    doors(f,0,.55,13)
    f('#c6c4ba',0,4.75,1.93,17.94,.64,5.34)
    f.nameplate('化学与化工学院',0,6.175,1.09,13.9,1.9)
    for(let k of [-1,1]){
      f(ink,7.96*k,2.33,4.231,.328,4.66,.299)
      f('#b2b5b3',7.96*k,.516,4.231,.631,1.042,.626,0)
      for(let j=0;j<3;j++)f(aluminium,4.39*k,1.48+j*.109,1.12,3.51,.041,.068)
      f.rod(mullion,[6.88*k,1.489,2.105],[6.88*k,1.074,5.224],.082)
      for(let j=0;j<3;j++)f.rod(mullion,[6.88*k,.141,2.105+j*1.557],[6.88*k,1.489-j*.205,2.105+j*1.557],.069)
    }
    for(let j=0;j<4;j++)f('#b6b5b2',0,.067*(4-j),1.51+j*.913,14.83,.134*(4-j),.921,0)
    for(let j=-5;j<=5;j++)f('#81898a',j*1.449,4.421,2.523,.083,.129,3.956)
    pad(390+s*20,2427,12,17)
 }
 for(let x of [401,455,479,514])for(let z of [2355.68,2495.68]){
   piece(aluminium,x,16.18,z,6.5,1.65,6.25)
   for(let j=0;j<8;j++)box(mullion,x,15.632+j*.157,z-3.13,5.78,.071,.124)
 }
 // Rebuild the timber cabins in the arts department's lakeshore photographs.
 function cabin(x,z,a){
   const f=plane(x,z,a),h=7.42,w=6.85,d=8.05
   f('#533f31',0,.226,0,w+.36,.39,d+.61)
   const angle=Math.atan2(h,w*.5),span=Math.hypot(w*.5,h)
   for(let s of [-1,1]){
    for(let i=0;i<29;i++){
     const y=(i+.5)*h/29
     f(i%3?'#b87535':'#aa682b',0,y+.368,s*d*.5,w*(1-y/h),.259,.172,3)
    }
    f('#81562d',0,3.12,s*4.157,1.96,5.56,.163,3)
    f('#162f35',0,1.823,s*4.247,1.62,2.64,.058,1)
    f('#395862',0,4.62,s*4.251,1.48,1.784,.051,1)
    for(let k of [-1,1])f('#704625',k*w*.25,h*.5+.36,s*4.13,span+.39,.245,.247,3,0,-k*angle)
    for(let j=0;j<2;j++){
     const m=j?.324:.83,u=s*w*m*.5,y=.36+h*(1-m)
     f(j?'#483e39':'#657a7e',u,y,0,j?span*.668:span*.377,.123,d+.66,j?3:1,0,-s*angle)
    }
    for(let j=0;j<11;j++)f(umber,s*w*.25,h*.5+.426,4.156-j*.832,span+.44,.168,.098,-1,0,-s*angle)
    for(let j=1;j<=8;j++)f('#473c2d',s*w*j/16,.41+h*(1-j/8),0,.087,.167,d+.77,-1,0,-s*angle)
   }
   f(umber,0,h+.502,0,.43,.234,d+.72)
   for(let j=0;j<4;j++)f('#a06b46',0,.116,4.72+j*.273,4.27,.226,.264,3)
   f('#a19b81',-2.356,.913,4.418,1.211,1.22,.844)
   for(let j=0;j<7;j++)f('#534b3f',-2.356,.564+j*.106,4.845,1.095,.057,.074)
   wall(x,z,w,d,7.64)
 }
 for(const v of [[793,1979.75,2.44],[812,1977.76,2.47],[845.73,1971.14,2.37]])cabin(...v)
 // Small outdoor study benches face the lake.
 for(const x of [774,803,833]){
   for(let j=0;j<4;j++)box('#915b35',x,.74,1986+j*.256,5.52,.137,.244)
   for(let j=0;j<3;j++)box('#a76d40',x,1.06+j*.252,1985.96,5.52,.219,.135)
   for(let k of [-2,2]){
     box('#343936',x+k,.88,1985.86,.175,1.76,.208)
     box('#484b44',x+k,.35,1986.77,.175,.7,.22)
   }
 }
 for(let i=0;i<4;i++)pad(801,1961.52+i*.95,128,.938,'#b99473')
 for(let x of [740,751,773,784,806,831,840,863,871]){
    trees.push({x,z:1990.31+7.54*Math.sin(x*.054),h:10+2.6*Math.sin(x),style:4})
    trees.push({x:x-8,z:1954.53+Math.sin(x),h:11.8+1.75*Math.cos(x),style:0})
 }
 for(let x of [753,782,807,834,858]){pad(x,1972,2.32,14.38,'#bdad8f');green.rock(x+1.42,1981,1.66,1.026,1.125)}
 // Nan Shan Art Hall. Front arc, fins, stair tower and lettering observed in
 // the art centre photograph. The rear elevation and connector spans are estimates.
 shell(590.5,1872.3,82,18.1,8.9,'#c3c0b8')
 const back=plane(590.5,1863.25,north)
 for(let k=0;k<2;k++)row(back,0,k*4.4,81.7,4.39,15,'#cbc7be',.63,.61)
 for(let s of [-1,1]){
   let f=plane(590.5+s*41,1872.3,s*east)
   for(let k=0;k<2;k++)row(f,0,k*4.4,18.1,4.39,4,'#c5c3ba',.61,.59)
 }
 shell(606.2,1886.75,50.4,20.59,9.04,'#d2d1cb')
 const fl=plane(606.2,1897.045,0)
 for(let k=0;k<2;k++)row(fl,0,k*4.35,50.42,4.35,12,'#c6c5bf',.63,.658)
 for(let k=0;k<2;k++)row(plane(631.426,1886.75,east),0,k*4.35,20.4,4.35,4,'#c6c5bf',.67,.59)
 shell(619.4,1873.43,24,23.38,8.58,'#cccac5',9.08)
 for(let s of [-1,1])for(let k=0;k<2;k++){
    row(plane(619.4,1873.43+11.69*s,s>0?0:pi),0,9.12+k*4.27,23.95,4.25,5,ivory,.48,.591)
    row(plane(619.4+12*s,1873.43,s*east),0,9.12+k*4.27,23.32,4.25,5,ivory,.48,.591)
 }
 shell(595.2,1852.875,8.1,20.77,3.95,ivory,5.32)
 for(let s of [-1,1])curtain(plane(595.2+4.05*s,1852.875,s*east),0,5.73,.079,20.616,2.83,12,1)
 const curvecore=new T.CylinderGeometry(.5,.5,1,84)
 const drum=(color,x,y,z,diam,h,m=0)=>add(curvecore,color,x,y,z,diam,h,diam,0,0,0,finishers[m])
 const bx=571.62,bz=1884.82,R=17.76
 drum('#454849',bx,4.67,bz,2*R-.55,9.32)
 drum('#e3e3dd',bx,9.07,bz,2*R+.52,1.27)
 drum('#8b8c89',bx,9.727,bz,2*R-.34,.13)
 drum('#aaa69f',bx,.384,bz,2*R+.81,.66)
 for(let k=-8;k<=8;k++){
   const dz=R*Math.sqrt(1-(k/9)**2)
   wall(bx+k*2,bz,2.12,dz*2,9.77)
 }
 pad(587,1904.18,84,10.52,'#a96e60',.083)
 for(let k=-43;k<=43;k++){
    const a=k*.0743, f=plane(bx+R*Math.sin(a),bz+R*Math.cos(a),a)
    if(Math.abs(k)>2){
       curtain(f,0,.637,0,1.327,7.86,1,4,'#49799d')
       f('#906647',0,4.5,.42,.116,7.615,.775)
       f('#af6f35',-.04,4.825,.442,.124,8.106,.942,0)
       f('#d99147',-.04,4.825,.915,.133,8.106,.055)
    }else{
       curtain(f,0,3.17,0,1.348,5.38,1,3,'#243f5a')
       f('#a56429',-.03,6.122,.471,.124,5.535,.969)
    }
    f('#879da9',0,10.135,-.115,1.329,1.014,.092,1)
    f('#c5c8c5',.655,10.143,-.054,.064,1.093,.054)
    f('#494d4e',0,10.682,-.07,1.348,.061,.077)
 }
 let lobby=plane(bx,bz+R,0)
 for(let k=0;k<3;k++)lobby('#d2cec2',0,.16+k*.162,1.75-k*.327,8.8-k*.3,.163,3.68-k*.357,0)
 doors(lobby,0,.46,6.66,3.36)
 for(let i=0;i<6;i++)lobby('#a29371',(i-2.5)*1.101,1.892,.578,.071,3.668,.071)
 for(let k=0;k<3;k++)lobby('#b7996b',0,1.66+k*.78,.578,6.793,.044,.073)
 lobby('#965f2c',0,3.459,.88,7.22,.342,3.24)
 for(let s of [-1,1])lobby('#ab713a',s*3.379,1.783,.936,.203,3.324,2.721)
 for(let i=0;i<4;i++)lobby.nameplate('南山藝堂'[i],(i-1.5)*2.146,4.83,1.074,1.72,1.665,'#ffcd3f')
 const tx=592.1,tz=1898.77
 drum('#ebeae3',tx,11.106,tz,9.24,22.212)
 for(let k=1;k<16;k++)drum('#aba9a6',tx,k*1.398,tz,9.246,.019)
 for(let k=-5;k<=5;k++){const a=k*.33;piece('#a3a5a2',tx+Math.sin(a)*4.62,11.1,tz+Math.cos(a)*4.62,.024,22.162,.019,a)}
 drum('#a7aaa7',tx,22.26,tz,9.32,.133)
 for(let k=-4;k<=4;k++)wall(tx+k,tz,1.041,2*Math.sqrt(21.36-k*k),22.24)
 shell(602.1,1897.54,7.37,6.13,22.092,'#e1dfda')
 let tower=plane(602.1,1900.605,0)
 for(let i=0;i<6;i++)tower.nameplate('藝術教育中心'[i],.36,20.424-i*2.299,.073,3.181,2.718,'#1558af')
 for(let k=0;k<=4;k++){
    piece(ivory,596,5.343*k+.466,1899.1,7,.56,3.535)
    if(k<4)piece('#393e43',597.33,5.343*k+3.115,1897.66,2.797,4.82,.257)
 }
 const ramp=t=>.09+Math.min(t*.294,6.06)+.53*Math.sin(Math.max(0,t-14)*.553)
 for(let k=0;k<37;k++){
   const x=572.3+k*.94, h=ramp(k+.5),a=Math.atan2(ramp(k+1)-ramp(k),.94)
   piece('#bdbcbb',x,h*.5,1907.58,.947,h,.632)
   piece('#bdbcbb',x,h,1907.58,.952/Math.cos(a),.29,.634,0,0,0,a)
   piece('#998f86',x,h+.168,1907.58,.962/Math.cos(a),.079,.746,0,0,0,a)
   wall(x,1907.58,.94,.66,h+.204)
 }
 hedge(601.71,1908.64,17.1,1.27)
 for(let j=0;j<5;j++)trees.push({x:590.7+j*4.65,z:1908.48,h:3.1+1.3*Math.sin(j*5),style:1})
 // The flat metal roofs and bands of high openings are visible in the Life
 // Science aerial. The individual southern lab elevations remain estimates.
 function annex(x,z,w,d,h,face,bays,body,style,label=''){
   const accent=style==='brick'?'#93644d':style==='tall'?'#506275':style==='shed'?'#5a666c':'#7a838c'
   const steel=style==='shed'||style==='tall'
   const range=label==='翱翔重点实验室',returnBay=z===2601.88
   shell(x,z,w,d,h,body,0,steel?2:0)
   for(let a of [north,east,south,west]){
     if(range||returnBay&&(a===west||a===north))continue
     const side=Math.abs(Math.sin(a))>.76,L=side?d:w,n=side?Math.max(2,Math.round(d/9.13)):bays
     const f=plane(x+Math.sin(a)*w/2,z+Math.cos(a)*d/2,a)
     f('#717373',0,.91,.14,L,1.743,.449)
     f(accent,0,h-.58,.33,L+.62,.85,1.166)
     f('#bfc1c1',0,h+.51,.194,L+.623,.25,.759)
     if(steel){
       const pitch=L/n
       f('#79818a',0,5.104,.18,L,.275,.564)
       for(let j=0;j<n;j++){
         const u=pitch*(j+.5)-L*.5
         f(aluminium,u-pitch*.485,h*.51,.233,.178,h*.985,.433)
         if(a===face&&j===(style==='tall'?1:Math.floor(n*.5)))continue
         const W=style==='tall'?pitch*.354:pitch*.468
         for(let k=0;k<(style==='tall'?3:2);k++){
           const y=k===0?3.19:h-3.94-(k-1)*4.12
           f('#3b4650',u,y,.217,W+.36,k?1.92:1.55,.424)
           f('#364e62',u,y,.471,W,k?1.71:1.345,.084,1)
           f('#9babae',u,y,.537,.083,k?1.8:1.5,.093)
           f('#d6d8d6',u,y-(k?.974:.794),.391,W+.585,.123,.656)
         }
       }
       for(let k of [-1,1])f('#7a8588',k*(L/2-.42),h*.484,.282,.43,h*.969,.571)
       if(a===face){
         const u=pitch*((style==='tall'?1:Math.floor(n*.5))+.5)-L*.5
         const W=Math.min(12.56,L*.51,pitch*1.41),H=Math.min(10.33,h*.684)
         f(ink,u,H*.5,.64,W,H,.395)
         for(let j=0;j<20;j++)f(j%4?'#919da2':'#899295',u,H*(j+.5)/20,.872,W-.69,H/21.4,.146,2)
         for(let k of [-1,1])f(accent,u+k*(W*.5+.281),H*.5,.714,.577,H+.78,1.217)
         f(accent,u,H+.16,1.25,W+1.84,.47,3.48)
         for(let k of [-1,1])f.rod('#686d71',[u+k*W*.43,H+.391,2.8],[u+k*W*.43,H+1.66,.18],.125)
         for(let k of [-1,1])for(let j=0;j<5;j++)f(j%2?'#343334':'#d6ae37',u+k*W*.478,.208+j*.375,1.662,.276,.377,.277)
         if(label)f.nameplate(label,u,H+1.72,.717,Math.min(L*.57,22.61),1.56,'#374d64')
       }
     }else{
       const floors=Math.round(h/5.1)
       for(let i=0;i<floors;i++)row(f,0,i*h/floors,L,h/floors,n,body,style==='brick'?.541:.7,.608,'#475b69',3)
       for(let j=0;j<=n;j+=2)f(accent,j*L/n-L*.5,h*.495,.466,.42,h,1.154,0)
       if(a===face&&label!=='计算机学院科技楼'){
         let W=Math.min(15.38,L*.37)
         curtain(f,0,.19,1.04,W,h-2.87,Math.round(W/2.05),floors*2)
         doors(f,0,1.36,W*.83,4.023)
         f(accent,0,5.412,2.89,W+2.78,.353,4.18)
         f(body,0,h-.78,.51,W+2.02,3.208,1.74,0)
         if(label)f.nameplate(label,0,h-.66,1.53,W+1,1.83,'#364b61')
       }
     }
     for(let k of [-1,1])f.rod('#8e9795',[k*(.5*L-.67),.44,.828],[k*(.5*L-.67),h-.56,.828],.152)
   }
   if(range||returnBay)return
   const ridged=steel&&w>32
   if(ridged){
     const n=Math.max(1,Math.ceil(d/31)),rise=1.34,span=d*.5/n,dip=Math.atan2(rise,span)
     for(let j=0;j<n;j++){
       const c=z-d*.5+span*(j*2+1)
       for(let k of [-1,1]){
         piece('#a5a7a7',x,h+.605+rise*.5,c+span*.5*k,w+.849,.211,Math.hypot(rise,span)+.391,0,2,dip*k)
         for(let q=0;q<bays;q+=2){
           let u=x+w*((q+.5)/bays-.5)
           piece('#738892',u,h+.883+rise*.5,c+.46*span*k,3.82,.18,span*.55,0,1,dip*k)
           for(let s of [-1,1])box('#d6d5d2',u+s*1.935,h+.951+rise*.5,c+.46*span*k,.131,.227,span*.574,0,dip*k)
         }
       }
       box('#7d8485',x,h+.74+rise,c,w+1.14,.404,.601)
     }
   }else{
     for(let k of [-1,1])for(let q=0;q<3;q++){
       let X=x+k*w*.254+q*2.58
       piece('#949c9f',X,h+1.23,z,2.15,2.294,3.16,0,2)
       for(let t=0;t<6;t++)box('#4d5459',X,h+.69+t*.229,z+1.61,1.736,.113,.109)
     }
     piece('#c1c0bc',x,h+1.52,z-d*.19,6.51,3.1,d*.39)
     box('#a1a09c',x,h+3.186,z-d*.19,7.12,.31,d*.39+.42)
     for(let k of [-1,1])box('#7a8387',x+k*w*.168,h+.52,z-d*.144,w*.26,.417,.75)
   }
 }
 // Long high bay, west return and front service range.
 annex(570.5,2568.75,338,21.44,20.36,north,37,'#c2c3c3','shed','翱翔重点实验室')
 annex(466,2601.88,130.5,43.67,27.26,south,15,'#bdc2c1','tall')
 // The school construction-office photograph and two views across the
 // lake agree on the circular high lights, slit windows and raised west bay.
 {
   const tube=new T.CylinderGeometry(.5,.5,1,24),gutter='#879093'
   function drum(face,x,z,y,diam){
     for(let [c,depth,size] of [[aluminium,.162,diam],[ink,.302,diam-.254],['#293846',.43,diam-.487]]){
       add(tube,c,x+depth*Math.sin(face),y,z+depth*Math.cos(face),size,.156,size,face,Math.PI/2)
     }
   }
   const f=plane(570.5,2558.03,north)
   f('#b5babb',0,10.167,.137,338,20.337,.396,2)
   f('#a0a3a2',0,2.103,.288,338,4.206,.494,0)
   f('#c8c8c3',104.513,13.604,.199,130.412,27.208,.451,2)
   f('#828c8d',104.519,27.36,.538,130.889,.358,.673)
   for(let i=0;i<29;i++){
     const u=163.198-i*11.659
     const y=u>39.5?20.648:15.813
     drum(north,570.5-u,2557.669,y,2.565)
     f('#686f72',u,5.394,.586,5.871,1.464,.271)
     curtain(f,u,4.931,.772,5.587,1.049,4,1,'#2e3b43')
     f('#bcc3c4',u,4.627,.787,6.01,.157,.581)
     const H=u>39.5?27.23:20.317
     f('#a1a8ab',u-5.541,H*.504,.535,.238,H-.37,.338)
     if(i%3===0){
       f.rod(gutter,[u+4.771,.456,.734],[u+4.771,H,.734],.231)
       for(let j=0;j<4;j++)f('#79807f',u+4.771,1.141+j*(H-1.923)/3,.615,.436,.116,.59)
     }
   }
   const g=plane(400.688,2590.886,west)
   g('#bfc2c1',0,13.633,-.597,65.995,27.266,1.368,2)
   g('#a7a9a8',0,3.144,.174,65.982,6.289,.521,0)
   g('#7e8787',0,27.364,.163,66.422,.39,.754)
   for(const u of [-25.741,-15.724,14.941,24.517]){
     drum(west,400.489,2590.886+u,20.569,2.729)
     curtain(g,u,4.415,.581,5.89,1.073,4,1)
   }
   for(let u of [-20.841,18.672]){
     g('#6f776f',u,2.23,.593,6.01,4.346,.321)
     for(let k=0;k<2;k++)g('#9f9275',u+2.749*(k-.5),2.17,.812,2.544,4.027,.148)
     g('#8e8371',u,4.634,1.242,6.451,.367,2.579)
     g('#c0aa7c',u,3.314,2.172,.839,.239,.285)
     pad(393.891,2590.886+u,13.875,8.417,'#b7b5ab',.123)
   }
   for(let i=-3;i<=3;i++)g(gutter,i*10.48,13.712,.446,.312,27.232,.414)
   // Broad hipped metal covering of the taller western end.
   piece('#c0c3c3',466,23.751,2568.872,130.37,6.852,22.16,0,2)
   piece('#babfbf',466,13.67,2579.797,130.427,27.341,1.071,0,2)
   const points=[[-65.87,0,-33.19],[65.87,0,-33.19],[65.87,0,33.19],[-65.87,0,33.19],[-35.1,3.881,0],[35.1,3.881,0]]
   const shape=new T.BufferGeometry()
   shape.setAttribute('position',new T.Float32BufferAttribute([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0].flatMap(i=>points[i]),3))
   shape.computeVertexNormals()
   add(shape,'#c4c6c2',466,27.832,2590.886,1,1,1,0,0,0,finishers[2])
   box(gutter,466,31.758,2590.886,70.55,.194,.317)
   for(let j of [-1,1]){
     for(let k=-7;k<=7;k++)rod('#abb0ad',[466+k*4.87,31.773,2590.886],[466+k*4.87,27.895,2590.886+j*33.049],.096)
     piece('#bfc3c2',635.39,21.503,2568.75+j*5.524,207.711,.327,11.328,0,2,j*.106)
   }
   box(gutter,635.39,22.193,2568.75,207.862,.201,.314)
   wall(465.928,2569.136,130.631,22.071,27.857)
 }
 // Other sections of the laboratory and the low wing are built together below.
 annex(526,2716,73.89,21.31,20.44,north,10,'#babbb8','glass','计算机学院科技楼')
 // The propulsion school shows two distinct buildings in its lab overview.
 // Two Materials competition photos give the same tiled entry piers,
 // three-part door arrangement and dark open-cell canopy soffit.
 {
   const x=455,z=2765,w=162.57,d=21.56,h=23.45,paint='#c8c7c2'
   shell(x,z,w,d,h,paint)
   const f=plane(x,z+d/2,south)
   for(const a of [north,east,west]){
     const L=a===north?w:d,g=plane(x+Math.sin(a)*w/2,z+Math.cos(a)*d/2,a)
     for(let k=0;k<5;k++)row(g,0,k*4.659,L,4.66,a===north?28:4,paint,.587,.54)
   }
   for(let s of [-1,1]){
     const L=w/2-10.62
     // Upper windows in the recess are paired within each structural bay.
     // Using the rib pitch here keeps the ribs clear of panes and louvers.
     const pitch=L/10
     for(let i=0;i<10;i++){
       const u=s*(10.62+pitch*(i+.5))
       f('#a8aba9',u,14.107,.11,pitch,17.65,.288,0)
       for(let k=0;k<4;k++){
         const y=7.718+k*4.205
         for(let t of [-1,1]){
           const U=u+t*1.855
           f('#263c4b',U,y,.288,2.237,2.269,.118)
           f(k>2?'#497492':'#406678',U,y,.357,2.037,2.092,.092,1)
           f('#263e4c',U,y+.534,.463,2.099,.087,.126)
           f('#a6adaa',U,y-1.17,.474,2.316,.114,.476)
         }
         f('#d4d3ca',u,y-.331,.761,.581,4.228,.924,0)
       }
     }
     curtain(f,s*(10.62+L/2),.229,.542,L,4.765,31,2)
     for(let i=0;i<=10;i++){
       let u=s*(10.62+i*L/10)
       f('#c0c3bf',u,14.31,1.175,.882,17.99,2.76,0)
       if(i%2===0)f(ivory,u,2.673,1.461,1.285,5.346,2.26,0)
       // The photo shows a vertical louvre on the inner cheek, not on the front.
       for(const side of [-1,1]){
         if(i===0&&side===-1||i===10&&side===1)continue
         const t=u+s*side*.453
         for(let k=0;k<4;k++){
           const y=7.607+k*4.278
           f('#646e70',t,y,1.381,.046,2.236,.976,2)
           for(let j=-1;j<=1;j++)f('#969993',t+s*side*.055,y+j*.639,1.415,.065,.138,1.047)
         }
       }
     }
     for(let y of [5.72,23.133])f(ivory,s*(10.62+L/2),y,1.214,L+1.281,1.313,3.139,0)
     f(ivory,10.44*s,11.69,2.36,1.036,23.38,5.047,0)
   }
   curtain(f,0,.097,.481,20,22.43,10,8)
   // Competition photos of the entrance from 2021 and 2023 both show
   // equally spaced sidelights, five tall transoms, and a round downlight
   // centred over each door pair. No event banners are part of this facade.
   curtain(f,0,.563,1.098,8.214,3.736,5,1,'#395469')
   for(let s of [-1,1]){
     f(ivory,s*4.692,2.435,1.034,1.073,4.889,1.491,0)
     curtain(f,s*6.897,.561,1.084,3.327,3.733,2,1,'#314759')
     for(let u of [1.656,6.877]){
       const x=s*u
       f('#293c42',x,2.009,1.294,.086,2.748,.125)
       for(let k of [-1,1])f('#aeb5ab',x+k*.192,1.88,1.409,.067,1.017,.089)
       f('#3e5258',x,3.348,1.326,3.325,.125,.136)
     }
     f('#858f8e',s*6.883,.709,1.321,3.393,.124,.213)
     for(let j=0;j<5;j++)f('#a9a9a0',s*4.692-.344+j*.172,2.486,1.785,.01,4.749,.011)
     for(let j=0;j<24;j++)f('#a7a69f',s*4.692,.355+j*.17,1.785,1.053,.012,.012)
   }
   f('#2c424e',0,3.392,1.351,8.367,.119,.103)
   f('#919592',0,.709,1.321,8.352,.126,.229)
   f('#285d8d',-4.691,2.55,1.821,.456,.693,.103)
   f(chalk,-4.691,2.634,1.887,.373,.139,.047)
   f('#2e3432',0,4.463,3.346,17.111,.105,5.798)
   for(let i=-20;i<=20;i++)f('#566165',i*.415,4.376,3.383,.04,.134,5.799)
   for(let i=0;i<14;i++)f('#596467',0,4.372,.656+i*.41,17.114,.14,.046)
   for(let i=-2;i<=2;i++){
     drum('#818680',455+i*3.478,4.275,2779.09,.718,.122,2)
     drum('#efeadd',455+i*3.478,4.187,2779.09,.561,.086)
   }
   f(ivory,0,22.931,2.37,21.918,1.73,5.126,0)
   f('#c6bbae',0,14.402,2.159,12.715,13.821,3.672,0)
   for(let x of [-2.78,2.78,-6.31,6.31])f(ivory,x,13.483,1.672,.58,17.686,.597,0)
   for(let s of [-1,1])for(let i=-1;i<=1;i++){
     const U=i*2.639,Y=14.321+s*2.559
     f('#5e6264',U,Y,4.034,1.443,1.437,.134)
     f('#294551',U,Y,4.119,1.216,1.218,.048,1)
   }
   f('#c7bbad',0,5.713,3.37,17.337,2.41,5.899,0)
   f(aluminium,0,6.982,3.379,17.55,.128,5.964)
   for(let i=0;i<5;i++)f(ivory,0,.068*(5-i),1.36+i*.546,20.1,.136*(5-i),.562,0)
   pad(x,2784.1,24.1,11.2)
   f('#c6a44c',0,.112,4.071,20.773,.036,.307)
   for(let j=-5;j<=5;j++)f('#868882',j*1.894,.085,7.536,.04,.037,6.382)
   for(let j=1;j<=3;j++)f('#848684',0,.096,3.915+1.926*j,20.825,.022,.043)
   for(let s of [-1,1]){
     for(let j=0;j<4;j++)f('#7b8484',s*9.741,1.206-j*.125,1.512+j*.877,.084,1.118,.089)
     f.rod(aluminium,[s*9.741,1.816,1.459],[s*9.741,1.343,4.307],.108)
   }
   for(let j of [-1,1])hedge(x+j*24,2783,22,2.2)
 }
 {
   const facade=plane(546.97,2882.3,east),body='#cac9c6'
   for(const [x,z,w,d] of [[466,2821.64,163,21.81],[466,2943.5,163,22.72],[396.26,2882.26,22.49,99.21],[535.42,2882.3,23.1,99.24]]){
     const long=w>d
     shell(x,z,w,d,12.18,body)
     for(const a of long?[north,south,east,west]:[west,east]){
       const L=a===north||a===south?w:d
       const g=plane(x+Math.sin(a)*w/2,z+Math.cos(a)*d/2,a)
       for(let j=0;j<2;j++)row(g,0,j*5.695,L,5.701,Math.round(L/3.156),body,.52,.688,'#253d4c',1)
       g('#afaea7',0,11.74,.17,L,.93,.61,0)
       if(L>55&&!(x>520&&a===east))doors(g,0,.719,8,4.92)
     }
     for(let k of [-1,1]){
       const u=long?x+k*42:x,v=long?z:z+k*26
       piece('#bcc0be',u,12.971,v,6.7,1.613,5.98,0,2)
       for(let t=0;t<6;t++)box('#666f72',u,12.446+t*.201,v+3.045,6.39,.117,.165)
     }
   }
   facade(body,0,6.928,1.319,19.866,13.856,2.759,0)
   facade('#c1c0bc',0,12.632,2.778,19.86,2.53,.264,0)
   facade.nameplate('飞行器动力实验中心',-2.694,12.974,2.946,12.834,1.189,'#212a35')
   facade.nameplate('AEROSPACE PROPULSION LABORATORY',-2.694,12.014,2.946,12.834,.503,'#212a35')
   curtain(facade,0,.263,2.945,10.2,6.82,5,3,'#233744')
   doors(facade,0,3.126,6.62,4.893)
   for(let s of [-1,1]){
     facade('#91a0a1',s*4.982,3.678,3.128,.104,6.713,.241)
     facade('#48575c',s*1.713,3.024,3.443,.107,4.542,.135)
     facade('#9eacaf',s*1.492,2.747,3.567,.061,1.224,.098)
   }
   facade('#284d74',5.553,3.534,2.867,.591,.457,.181)
   facade('#becdd4',5.553,3.587,2.977,.412,.071,.052)
   facade('#493b34',0,7.852,2.872,19.856,1.454,.526)
   for(let i=-4;i<=4;i++)facade('#68747a',i*2.38,8.611,5.033,.115,.254,4.706)
   for(let j=0;j<=4;j++)facade('#849396',0,8.67,2.898+j*1.111,19.34,.136,.146)
   facade('#697d83',0,8.753,5.096,19.208,.083,4.453,1)
   for(let i=0;i<7;i++){
     const U=-9.126+1.06*(i%2),Y=6.584-Math.floor(i/2)*.906
     facade('#294d74',U,Y,2.821,.95,.493,.144)
     facade(chalk,U,Y+.062,2.906,.718,.053,.03)
   }
   for(let i=0;i<5;i++)facade('#adafae',0,.077*(5-i),3.292+i*.635,20.34,.154*(5-i),.66,0)
   wall(548.29,2882.3,2.788,19.866,13.856)
   pad(557,2882.3,11.32,22.167)
   for(const s of [-1,1]){
     for(let j=0;j<7;j++)green.shrub(550.18,.941,2882.3+s*(12.7+1.79*j),3.45,2.05,2.91,'#486638')
     trees.push({x:552.5,z:2882.3+s*16.13,h:12.3,style:0})
   }
 }
 annex(669,2684.33,82.4,21.47,16.317,north,11,'#adb5bc','shed')
 annex(619,2742,45,80.55,19.31,east,5,'#b1b8bf','tall')
 annex(848.38,2688.22,101.44,24.31,15.738,north,11,'#c5c6c4','shed')
 // Retain the original western eave only. The eastern office wing steps
 // back above its lower level and has a separate curved roof.
 {
   const w=130.5,h=27.26,f=plane(466,2623.715,south)
   f('#6a737c',0,h+.114,.968,w+.78,.483,1.137)
   f('#b0b7b7',0,h+.38,1.459,w+.86,.172,.191)
   for(let i=-w*.5+4;i<w*.5-3;i+=22.54){
     if(Math.abs(i)<8||i>27.8)continue
     f('#9aa5a6',i,h*.497,.959,.253,h,.241)
     for(let j=0;j<4;j++)f('#626a6c',i,h*(j+.5)/4,.739,.443,.174,.797)
   }
 }
 // #194. The LHCb team photograph shows the gold lettering set directly
 // onto the grey-tiled fascia, a dark open-cell soffit and four steps.
 {
   const f=plane(526,2705.345,north)
   const tile='#929da3'
   f(tile,0,3.098,.788,18.524,6.167,1.518,0)
   f('#191f20',0,3.041,1.682,10.517,5.651,.295)
   curtain(f,0,.688,1.942,10.242,4.826,6,1,'#293b43')
   f('#202224',0,4.32,2.097,10.429,.122,.231)
   for(let i=-3;i<=3;i++)f('#1b2024',i*1.707,3.123,2.115,.116,4.874,.131)
   for(let i of [-1,1])f(aluminium,i*.175,2.239,2.258,.048,1.579,.083)
   f(tile,0,6.884,2.489,15.632,2.547,5.279,0)
   f('#323635',0,5.599,3.477,14.451,.143,2.935)
   for(let i=-32;i<=32;i++)f('#535957',i*.223,5.477,3.431,.036,.141,2.969)
   for(let i=0;i<=14;i++)f('#535957',0,5.479,2.032+i*.206,14.339,.141,.039)
   for(let i=-22;i<=22;i++)f('#757e83',i*.341,6.889,5.148,.021,2.511,.031)
   for(let i=0;i<18;i++)f('#667278',0,5.715+i*.139,5.149,15.622,.017,.032)
   f.nameplate('计算机学院科技楼',0,6.96,5.231,13.713,1.304,'#eacf81')
   f(chalk,5.997,3.703,1.639,.699,3.126,.167)
   for(let j=0;j<8;j++)f('#484a47',5.991,4.973-j*.356,1.742,.252,.175,.04)
   for(let s of [-1,1]){
     const u=s*27.432
     f('#8c9498',u,10.754,.784,6.926,21.509,1.889,0)
     curtain(f,u,.369,1.862,5.347,19.741,3,8)
     for(let i=0;i<4;i++)f('#bcc0bf',u,4.965+i*5.028,2.106,6.821,.222,.664)
     f(ivory,u,21.612,.901,7.392,.389,2.46,0)
     f('#e1dec9',s*3.79,5.417,3.074,.258,.107,.249)
     f.rod('#d0cbb9',[7.223*s,.464,1.714],[7.223*s,6.129,1.714],.126)
     for(let y of [1.154,1.681])f.rod(aluminium,[7.052*s,y,1.812],[7.052*s,y,5.822],.073)
     for(let i=0;i<3;i++)f(aluminium,s*7.052,1.126,1.812+i*1.987,.075,1.14,.071)
     f('#384658',s*10.213,1.364,1.159,1.671,2.724,.445)
     f('#aeb3ac',s*10.213,1.644,1.417,1.414,1.562,.112)
     for(let j=0;j<5;j++)f(mullion,s*10.213,2.088-.212*j,1.507,.97,.069,.077)
     hedge(526+s*16.518,2699,11.146,1.89)
   }
   pad(526,2693.14,19.68,15.316)
   f('#adb0a9',0,.339,3.842,15.317,.688,4.432,0)
   for(let j=0;j<4;j++)f(limestone,0,.085*(4-j),6.254+.526*j,15.317,.17*(4-j),.538,0)
   f('#d3a449',0,.112,8.75,16.221,.06,.549)
   removeSaplings(525.81,2695,19,18)
   wall(526,2704.541,18.529,1.51,6.184)
 }
 // The east-facing labs have distinct external screens and roof profiles.
 for(const [x,z,L,h,cols] of [[641.5,2742,80.55,19.31,4]]){
   const f=plane(x,z,east)
   for(const s of [-1,1]){
     const u=s*(L*.5-6.74)
     f('#45505a',u,6.416,.834,9.41,10.473,.706)
     for(let j=0;j<22;j++)f('#909395',u,1.912+.431*j,1.292,9.142,.268,.459,-1,.21)
     f('#69737b',u,11.812,1.18,9.927,.404,1.944)
   }
   for(let i=0;i<cols;i++){
     const u=L*((i+.5)/cols-.5)
     if(cols===4){
       f('#495b66',u,h-3.516,.735,9.658,4.773,.611)
       curtain(f,u,h-5.396,1.162,8.874,3.898,5,2)
       f('#acb5b4',u,h-1.285,1.243,10.172,.221,1.867)
     }else{
       f('#8c908d',u,h-4.336,1.026,1.22,7.561,1.328,2)
       f(ivory,u,h-.682,1.146,1.528,.293,1.782)
     }
   }
 }
 // #200. The lab's own close-up gives a tiled overhang, paired balconies,
 // five name panels, a dark glazed door and a right-hand rail.
 {
   const f=plane(650,2673.595,north)
   f('#efeee7',0,2.87,1.115,17.94,5.74,2.45,0)
   f('#999499',0,10.647,1.824,17.961,10.179,4.101,3)
   f(ivory,0,5.57,2.526,17.974,.313,3.281)
   for(let i=-2;i<=2;i++){
     const u=i*2.414
     f(ivory,u,6.417,3.975,2.127,1.369,.167)
     f('#1d4b89',u,6.061,4.075,2.127,.671,.061)
     if(i!==1){
       sign('西北工业大学',650-u-.108,6.775,2669.476,1.39,.273,north,'#1d4b89',null)
       f('#386694',u-.748,6.768,4.087,.163,.157,.039)
       f(ivory,u-.738,6.776,4.112,.073,.078,.024)
     }else for(let j=-6;j<=6;j++)f('#345988',u+j*.144,6.777,4.088,.104,.118,.052)
     // Fine-print is not legible in this photo. Match the line lengths only.
     const rows=[[12,8],[14,11],[12],[15,4],[7,19,6]][i+2]
     const step=1.829/Math.max(...rows)
     rows.forEach((n,k)=>{
       for(let j=0;j<n;j++)f(chalk,u+(j-(n-1)*.5)*step,6.061+((rows.length-1)*.5-k)*.165,4.116,step*(j%3?.676:.749),step*.726,.032)
     })
   }
   for(let s of [-1,1]){
     for(let j=0;j<2;j++){
       const y=10.164+j*4.04
       curtain(f,3.062*s,y-1.441,3.974,4.262,2.813,2,2)
       f(ivory,7.652*s,y-2.023,4.652,2.627,.402,1.95,0)
       for(let k=0;k<4;k++)f(mullion,7.652*s,y-1.576+k*.396,5.585,2.634,.098,.098)
       for(let k of [-1,1])f(mullion,7.652*s+k*1.26,y-1.121,5.585,.119,1.426,.115)
     }
     f(umber,3.984*s,2.113,2.457,.768,1.012,.106)
     f('#c0b39c',3.984*s,1.877,2.549,.498,.135,.096)
     f.rod(limestone,[6.13*s,5.921,4.044],[6.13*s,15.931,4.044],.138)
     f.rod(mullion,[4.38*s,1.734,2.46],[4.38*s,1.1,6.411],.092)
     for(let j=0;j<4;j++)f.rod(mullion,[4.38*s,.123,2.51+1.29*j],[4.38*s,1.734-j*.203,2.51+1.29*j],.081)
   }
   curtain(f,0,.247,2.419,6.353,4.49,2,2)
   f('#2e2829',0,2.125,2.552,6.365,2.744,.162)
   f('#643f31',-2.318,2.129,2.666,1.596,2.692,.163)
   f('#9e9681',-2.393,2.709,2.759,.662,.716,.056)
   f('#433e32',-2.393,2.709,2.806,.549,.612,.062)
   for(let j=-1;j<=1;j++){
     const u=.795+1.581*j
     f('#374e5c',u,2.136,2.721,1.532,2.639,.073,1)
     f('#20282a',u-.778,2.136,2.793,.093,2.719,.142)
   }
   f('#20282a',0,3.484,2.761,6.448,.117,.117)
   for(let u of [-3.16,3.16])f('#20282a',u,2.713,2.781,.133,4.028,.152)
   for(let s of [-1,1])f(aluminium,s*.186,1.921,2.865,.061,.978,.073)
   const leaf=plane(653.132,2670.782,north+1.092)
   leaf('#415864',-.755,2.136,0,1.433,2.577,.072,1)
   for(let u of [0,-1.531])leaf('#20282a',u,2.136,.011,.091,2.704,.121)
   for(let y of [.786,3.478])leaf('#20282a',-.765,y,.011,1.586,.094,.131)
   leaf(aluminium,-1.33,1.996,.162,.068,.923,.125)
   for(let j=0;j<5;j++)f('#b7b8b4',0,.077*(5-j),3.025+.612*j,9.577,.154*(5-j),.638,0)
   pad(650,2665,10.1,5.69)
   wall(650,2672.481,17.94,2.247,15.85)
 }
 // #203. The middle left of the school forum montage shows the main
 // entrance. The lower hall remains glazed so its wood screen is visible.
 {
   const f=plane(824,2676.065,north),glass=new T.MeshLambertMaterial({color:'#90b9cf',transparent:true,opacity:.192,depthWrite:false})
   f('#e4dfd4',0,4.813,.957,18.212,9.63,1.873,0)
   f('#715134',-.49,2.331,2.033,13.536,4.292,.298)
   for(let j=0;j<53;j++)f('#af7945',-7.104+j*.254,2.325,2.239,.165,4.316,.258)
   f('#9e7047',-.49,2.413,2.371,2.183,4.224,.211)
   for(const u of [-5.31,-3.411,2.45,4.384]){
     f('#bfa074',u,2.772,2.438,1.115,1.53,.141)
     f('#dfd5be',u,2.77,2.541,1.003,1.41,.084)
     f('#796653',u,2.966,2.604,.624,.677,.056)
   }
   f(ink,-.493,.993,3.43,1.494,1.731,1.242)
   f('#c2b89e',-.493,1.032,4.064,1.156,1.271,.049)
   f('#38464d',0,11.333,3.443,18.671,8.823,6.706)
   f('#c6c3b7',0,.296,4.262,22.126,.576,8.554,0)
   curtain(f,0,5.64,6.883,16.441,9.943,12,5,'#415c72')
   f('#425059',0,15.76,3.771,22.881,.352,7.742)
   for(let i=-3;i<=3;i++)f(aluminium,1.076*i,3.036,6.732,.092,5.059,.157)
   for(const y of [.62,3.592,5.51])f(aluminium,0,y,6.731,6.62,.123,.203)
   for(let j of [-1,1]){
     f('#343b41',j*7.157,3.12,3.413,7.902,5.315,6.987,0)
     f('#262f34',j*7.168,3.1,6.981,7.697,5.041,.142,1)
     for(let k=0;k<7;k++)f('#515a60',j*(3.69+1.122*k),3.065,7.074,.048,4.955,.063)
     for(let k=0;k<5;k++)f('#525a60',j*7.197,1.33+k*.977,7.074,7.728,.042,.043)
     f('#c7c7c1',j*9.704,10.742,3.783,2.965,9.814,7.695,0)
     for(let k=0;k<10;k++)f('#939696',j*9.704,5.906+k*1.027,7.637,2.969,.043,.038)
     f(ink,j*8.298,10.729,7.193,.194,9.832,.926)
   }
   add(new T.PlaneGeometry(6.74,5.03),0xffffff,824,3.073,2669.334,1,1,1,pi,0,0,glass)
   for(let j of [-1,1])f(chalk,j*.161,2.125,6.961,.084,1.478,.081)
   for(let j=0;j<4;j++)f('#b5b7b4',0,.077*(4-j),8.419+.526*j,17.908,.154*(4-j),.538,0)
   f('#49463f',0,5.514,7.424,10.27,.806,.549)
   f.nameplate('热烈欢迎各位领导莅临参观指导',0,5.513,7.716,7.281,.477,'#eb8e76')
   f('#786d60',0,6.558,9.011,12.307,.179,4.031)
   f('#829292',0,6.682,9.026,12.305,.077,3.921,1)
   for(let j=-3;j<=3;j++)f('#4c4942',j*1.99,6.417,9.023,.191,.266,3.95)
   for(let j=0;j<4;j++)f('#544e45',0,6.479,7.265+j*1.17,12.307,.135,.131)
   f.nameplate('航天飞行动力学技术',0,11.256,7.193,8.307,.914,'#ebebdf')
   f.nameplate('国家级重点实验室',0,10.151,7.193,7.341,.943,'#ebebdf')
   f.nameplate('National Key Laboratory',0,9.322,7.192,6.386,.562,'#d6e0e1')
   f.nameplate('Aerospace Flight Dynamics',0,8.661,7.192,8.361,.556,'#d6e0e1')
   const disk=new T.CylinderGeometry(.5,.5,1,40)
   for(const [diam,offset,col] of [[2.41,7.196,'#e8e5da'],[2.167,7.278,'#2d6684']])
     add(disk,col,824,13.343,2676.065-offset,diam,.103,diam,0,east)
   const orbit=new T.TorusGeometry(1,.045,5,36)
   add(orbit,'#e3e8e5',824,13.32,2668.674,.999,.319,.898,0,0,.44)
   f.rod('#d5dcd6',[-.716,13.169,7.403],[.782,13.764,7.403],.095)
   rail(f,-8.49,.593,8.338,5.126,4)
   pad(824,2663.263,24.041,5.314)
   f('#c7a744',0,.12,12.263,23.6,.081,.294)
   wall(824,2672.619,22.213,6.94,15.826)
 }
 // Recessed side entries, glass fire stairs, covered walkways and loading aprons.
 for(const [x,z,a,width,h,style] of [[641.5,2763,east,11,17,0]]){
   const f=plane(x,z,a)
   if(style===0){
     curtain(f,0,.22,.87,width,h-.94,Math.round(width/2.46),Math.round(h/3.18))
     for(let k of [-1,1])f('#989b9c',k*(width*.5+.39),h*.5,.802,.805,h,1.74,0)
     f('#4e5661',0,h,.817,width+1.89,.458,2.17)
   }else{
     f(style===1?'#58656d':'#8d7b68',0,3.23,.76,width+1.33,6.44,1.4,0)
     if(style===2)for(let k=0;k<10;k++)f('#414950',0,7.8+k*.22,.704,width*.92,.134,.33)
   }
   doors(f,0,1.53,width-.68)
   f('#626d71',0,4.64,2.68,width+2.69,.32,3.62)
   f('#aab4ba',0,4.408,4.41,width+2.66,.168,.142)
   for(let k of [-1,1]){
     f('#44535c',k*(width*.488),2.23,4.14,.22,4.44,.22)
     f.rod('#8d9394',[k*width*.41,4.76,4.22],[k*width*.41,6.21,1.37],.097)
   }
   f('#adb1af',0,.072,2.6,width+2.77,.158,5.83,0)
 }
 for(let [x,z,w,d] of [[591,2791,12,6],[647,2885,20,37],[655,2730,24,26],[455,2708,48,26],[460,2884,56,24]]){
   pad(x,z,w,d,'#b9b9b1',.071)
   for(let k=0;k<Math.floor(w/5);k++)box('#858784',x-w/2+5*k,.072,z,.034,.006,d)
 }
 for(const [x,z,w] of [[630,2669,12],[876,2669,13],[477,2930,61]]){
   hedge(x,z,w,1.78)
 }
 for(const [x,z,w,d] of [[448,2711,45,28],[473,2879,101,39],[692,2740,61,64],[675,2871,51,78]])pad(x,z,w,d,'#aeaea8')
 for(let [x,z,n,gap] of [[411,2630,22,12],[387,2694,14,12],[410,2841,8,14],[410,2923,8,14],[627,2700,5,15],[644,2832,8,13],[387,2341,13,12]]){
   for(let k=0;k<n;k++)trees.push({x:x+k*gap,z,h:8.431+2.61*Math.sin(k*8+x),style:k%3===1?3:0})
 }
 // #188. The courtyard is visible only obliquely. The chemistry school's
 // forum photo supplies the light stone, vertical ribs and stepped gold
 // trim of the lobby, not its location within this wing.
 {
   const f=plane(399.835,2427,east)
   removeSaplings(419,2426,38,103)
   pad(409.31,2426,18.75,112.92,'#b4b2ab',.126)
   pad(430.575,2426.8,26.65,7.31,'#bab7ad',.124)
   for(const s of [-1,1]){
     returnTower(f,s*36,7.98,16.42,3)
     wall(400.94,2427-s*36,2.146,8.14,16.71)
     const u=s*20.42
     f('#5e656a',u,4.786,2.64,23.524,.167,5.977)
     f(ivory,u,4.938,5.578,23.601,.564,.383,0)
     for(let j=-3;j<=3;j++){
       const U=u+j*3.692
       f('#888d86',U,2.424,5.211,.228,4.649,.221)
       f(limestone,U,.48,5.211,.513,.791,.518,0)
       f(aluminium,U,4.548,2.812,.166,.32,5.492)
       f('#f7efce',U,4.361,3.113,1.016,.075,.229)
       wall(405.046,2427-U,.241,.232,4.78)
     }
     f('#838985',u,5.031,2.482,23.611,.375,.196)
     f('#586462',s*29.617,2.486,.87,4.806,4.094,.781)
     doors(f,s*29.617,1.261,4.487,4.183)
     f('#b5b2a5',s*17.441,.331,13.857,20.46,.499,5.33,0)
     f('#748451',s*17.441,.592,13.857,20.037,.088,4.94)
     for(let j=-3;j<=3;j++)green.shrub(415.112,1.174,2427-s*17.441+j*2.758,2.33,1.581,3.582,'#526c33')
     gardenSeat(f,s*17.41,10.825,7.667)
     gardenSeat(f,s*10.973,10.825,3.121)
     for(let j=0;j<3;j++)trees.push({x:419.78,z:2426+s*(21.143+j*12.741),h:8.394+j*.772,style:j===0?1:0})
   }
   const u=19.221
   f('#d3d2c4',u,2.376,.713,9.217,4.621,.573,0)
   for(let j=-25;j<=25;j++)f('#ebe8df',u+j*.174,2.413,1.138,.089,4.351,.173)
   for(const [x,w,yt] of [[-3.464,1.872,3.793],[-2.146,.777,3.226],[.063,3.671,2.921],[2.245,.736,3.288],[3.526,1.829,3.811]]){
     f('#dac474',u+x,yt,1.328,w,.108,.152)
     f('#e2dfd5',u+x,(yt+.552)*.5,1.33,w,yt-.565,.286,0)
   }
   f.nameplate('化学与化工学院',u,2.121,1.521,5.163,.739,'#244c85')
   f.nameplate('SCHOOL OF CHEMISTRY AND CHEMICAL ENGINEERING',u,1.519,1.517,5.157,.219,'#32578a')
   f('#c4b373',u,.638,1.462,8.84,.103,.136)
   for(let s of [-1,1])for(let j=0;j<4;j++){
     const v=s*(43.813+j*6.547)
     f('#788384',v,8.061,.691,.166,15.989,.223)
     for(let k=0;k<3;k++)f('#899294',v,3.1+k*5.432,.658,.314,.109,.504)
   }
 }
 // #191–193. Keep the enclosed eastern stair next to the open bridge.
 {
   removeSaplings(613,2594,154,23.53)
   const end=plane(531.25,2601.88,east)
   returnTower(end,1.213,8.881,20.37,4,limestone)
   for(const s of [-1,1]){
     ventBank(end,s*13.742,9.641,6.428,8.951,18)
     end('#949b97',s*13.742,4.937,1.243,8.142,.37,2.417)
   }
   wall(532.29,2600.667,2.089,8.881,20.41)
   pad(539.08,2601.46,15.76,42.81,'#a5a49a',.122)
 }
 // #194. A glazed stair head, projecting brick strip and horizontal
 // sunshades turn the corner toward the south-side pavement.
 {
   const f=plane(526,2726.655,south)
   returnTower(f,14.675,7.759,20.455,4)
   wall(540.675,2727.573,7.841,2.151,20.56)
   f('#837564',-20.18,10.128,.641,7.54,20.478,1.117,3)
   for(let i=0;i<4;i++){
     curtain(f,-20.18,1.164+i*5.063,1.33,3.84,3.114,2,2,'#2e4a60')
     f('#a2937f',-20.18,.983+i*5.063,1.474,4.269,.161,.741)
     for(let [x,w] of [[-3.194,25.725],[27.536,17.132]])f('#b2b4ac',x,4.431+5.049*i,1.082,w,.173,1.838,0)
   }
   porch(f,-3.195,9.587,'#899599',3.712)
   f('#738593',-3.195,5.763,1.37,10.536,.965,.438)
   for(let i=-2;i<=2;i++)f(ivory,-3.195+i*1.831,5.787,1.591,1.756,.446,.175)
   const end=plane(562.945,2716,east)
   for(let u of [-6.661,6.661])end('#857766',u,10.328,.735,2.373,20.656,1.269,3)
   curtain(end,.008,.33,.976,7.784,19.881,3,8)
   for(let j=0;j<4;j++)end(ivory,0,4.966+j*5.014,1.294,8.134,.477,.757,0)
   removeSaplings(523.5,2730.21,66,6.44)
   pad(525.76,2730.19,74.126,7.014,'#b8b7b1',.146)
   hedge(547.967,2731.468,13.132,1.659)
   hedge(502.16,2731.468,14.336,1.659)
 }
 // #195. Two years of competition photographs resolve the tiled piers and
 // entrance. Rear recesses and end walls use the same palette by analogy.
 {
   const f=plane(455,2754.22,north)
   for(let s of [-1,1]){
     returnTower(f,36.192*s,8.451,23.54,5,'#c9c7bd')
     wall(455-36.192*s,2753.224,8.451,2.115,23.57)
     for(let j=0;j<4;j++){
       const u=s*(46.79+j*9.871)
       f(ivory,u,11.671,.998,1.29,23.34,2.188,0)
       for(let k=0;k<4;k++)f('#858b89',u,6.97+k*4.508,2.126,.544,2.945,.111,2)
     }
     for(let j=0;j<4;j++){
       f('#aaaead',s*19.875,9.328+j*4.498,.911,22.721,.216,1.666)
       for(let k=0;k<3;k++)f('#a9aba9',s*(10.41+k*8.872),8.683+j*4.498,1.132,.145,1.156,.914)
     }
     const end=plane(455+s*81.285,2765,s*east)
     end('#bbae9b',0,11.221,.598,9.221,19.19,1.324,0)
     for(let k=0;k<3;k++)for(let i of [-1,1])curtain(end,i*1.473,6.061+k*4.884,1.367,1.665,1.741,1,1)
     f('#c6c4ba',s*20.415,2.721,1.649,20.123,.291,2.749)
   }
   curtain(f,0,.234,1.194,15.783,22.227,8,10)
   for(let j of [-1,1])f(ivory,7.889*j,11.86,1.531,.778,23.72,3.299,0)
   porch(f,0,11.503,'#c1b6a9',3.762)
   f('#c9bead',0,22.665,1.673,16.647,1.784,3.516,0)
   for(let j=0;j<3;j++){
     f('#d4d2ca',0,9.41+4.43*j,1.99,15.894,.629,1.981,0)
     rail(f,0,9.753+4.43*j,2.852,15.011,9)
   }
   pad(455,2751.21,151.04,5.883,'#b6b3ad',.136)
   removeSaplings(456,2751.12,63,5.797)
 }
 // #201. Projecting end frames, double-height clerestory, ribbed service
 // screens and an open framed gallery separate this west elevation from #202.
 {
   const f=plane(596.5,2742,west)
   returnTower(f,-23.119,7.163,19.385,4,limestone)
   wall(595.473,2718.881,2.101,7.163,19.431)
   f('#737f88',6.414,10.043,.61,41.502,11.258,1.293,2)
   curtain(f,6.414,8.729,1.395,39.765,5.785,17,2)
   f('#b5b7b4',6.414,8.426,1.602,42.149,.462,1.976,0)
   f('#909994',6.414,14.903,1.778,42.371,.331,2.134)
   for(let k=-3;k<=3;k++){
     const u=6.414+k*6.522
     f('#a3adb1',u,11.563,1.884,.311,6.041,1.653)
     f.rod('#74838c',[u,14.915,2.692],[u,16.732,.22],.157)
   }
   ventBank(f,-8.36,5.786,8.73,3.926,14)
   ventBank(f,20.967,5.786,8.73,3.926,14)
   porch(f,6.415,8.673,'#607582',4.618)
   for(const s of [-1,1]){
     let g=plane(619,2742+40.275*s,s<0?north:south)
     g('#545f68',0,12.386,.776,18.147,11.126,1.151)
     for(let k=-8;k<=8;k++)g('#aab4b7',k,12.493,1.617,.219,11.146,.982)
     for(let j of [-1,1])ventBank(g,15.392*j,7.658,6.455,4.627,13)
     g('#bec5c6',0,18.171,1.299,18.713,.472,2.295)
   }
   removeSaplings(591.7,2741,10,61)
   pad(591.795,2742.44,9.284,76.748,'#acb1ae',.142)
   for(let j=0;j<9;j++)box('#818987',592,.151,2709.5+j*8.19,8.844,.017,.071)
   hedge(591.125,2765.381,5.663,1.962)
   hedge(591.125,2730.43,5.663,1.962)
   // School of Aeronautics reference, upper-right panel labelled
   // 实验室外部整体环境. Its short return carries the full-height recess;
   // the adjacent long wall shows paired upper lights and simpler low bays.
   const short=plane(607.37,2782.275,south)
   short('#bdbfbe',0,10.289,1.214,26.862,20.578,2.586,0)
   short('#909895',0,.687,2.419,26.921,1.366,.441)
   short('#adb3b3',0,20.609,1.273,27.1,.236,2.84)
   short('#354044',.347,8.467,2.556,5.644,16.924,.41)
   curtain(short,.347,.438,2.864,4.978,15.81,3,5,'#2e4147')
   doors(short,.347,3.047,4.844,4.357)
   for(let s of [-1,1]){
     short('#a9aeac',.347+s*2.846,8.514,3.027,.45,17.018,1.674,0)
     short('#d3d5ce',.347+s*2.844,8.514,3.882,.196,17.041,.131)
   }
   short('#a7a69d',.347,16.873,3.756,6.185,.552,3.175)
   short('#6c706a',.347,16.511,3.793,6.032,.184,3.166)
   for(let j=0;j<4;j++)short('#aaa9a7',.347,.081*(4-j),3.486+.584*j,6.154,.162*(4-j),.611)
   for(let [i,str] of ['飞行器体系贡献度与综合设计','工业和信息化部重点实验室'].entries()){
     const canvas=document.createElement('canvas');canvas.width=116;canvas.height=115*str.length
     const c=canvas.getContext('2d')
     c.fillStyle='#244877';c.font='bold 103px Microsoft YaHei';c.textAlign='center';c.textBaseline='middle'
     for(let j=0;j<str.length;j++)c.fillText(str[j],58,115*(j+.5))
     const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
     const mesh=new T.Mesh(new T.PlaneGeometry(1.008,14.726),new T.MeshLambertMaterial({map:tex,alphaTest:.264}))
     mesh.position.set(616.877-i*1.312,10.365,2784.864);scene.add(mesh)
   }
   const side=plane(594.03,2767.561,west)
   side('#bcbfbc',0,10.298,-1.313,34.44,20.596,2.85,0)
   side('#8a9292',0,.688,.157,34.459,1.377,.227)
   side('#aeafab',0,20.614,-1.334,34.492,.224,3.097)
   for(let j=-2;j<=2;j++){
     let u=-.622+6.271*j
     for(let s of [-1,1]){
       curtain(side,u+1.282*s,9.278,.253,2.254,2.279,3,2,'#384958')
       curtain(side,u+1.282*s,2.313,.241,2.257,1.784,2,1,'#293846')
     }
     side('#5c6467',u,12.146,.307,.293,.44,.52)
     side('#cfcdbe',u,12.086,.594,.364,.238,.126)
   }
   for(let u of [-16.3,7.717]){
     side.rod('#747d7e',[u,.286,.414],[u,20.712,.414],.176)
     for(let j=0;j<6;j++)side('#747b79',u,1.67+j*3.393,.299,.358,.119,.389)
   }
   side.nameplate('飞行器体系贡献度与综合设计工业和信息化部重点实验室',0,21.145,.155,31.941,.963,'#364b56')
   const eastEnd=plane(630.817,2782.275,south)
   eastEnd('#b3b6b1',0,9.881,1.172,20.93,19.762,2.286,0)
   for(let k=0;k<4;k++)row(plane(630.817,2784.615,south),0,k*4.624,20.861,4.624,6,'#bfc1bb',.574,.565)
   wall(607.37,2783.492,26.862,2.585,20.578)
   wall(595.344,2767.561,2.886,34.42,20.59)
   wall(630.817,2783.454,20.93,2.286,19.76)
   pad(607.72,2792.1,7.24,12.992,'#afa998',.111)
   removeSaplings(608,2793.87,41,18.98)
   for(let j=0;j<4;j++)green.shrub(619.123+j*1.974,1.089,2788.355,3.384,2.198,2.313,'#4c642f')
 }
 // #202. On the campus plan the name extends well beyond the footprint.
 // Follow the pale building outline, including the narrower northern head
 // and short east projection. Heights, glazing and finishes remain inferred.
 {
   const tint='#b9bcb7',metal='#808b8e'
   const hall=(x,z,w,d,h,col,base)=>{
     piece(col,x,h/2,z,w,h,d,0,2)
     wall(x,z,w,d,h)
     piece('#777e7b',x,base/2,z,w+.233,base,d+.213)
     piece('#636c6c',x,h+.103,z,w+.633,.224,d+.61,0,2)
     piece('#acb3ae',x,h+.267,z,w+.706,.146,d+.732,0,2)
     for(const s of [-1,1]){
       box('#c9c9bf',x+s*(w/2+.13),h+.438,z,.151,.256,d+.538)
       box('#c9c9bf',x,h+.435,z+s*(d/2+.136),w+.103,.241,.175)
     }
   }
   // The three independent wall colliders follow the jogs of the footprint.
   hall(594.08,2911.7,18.56,64.6,17.82,tint,.802)
   hall(599.62,2870.858,10.081,17.671,13.742,'#a8b0ae',.748)
   hall(607.04,2901.61,7.784,19.21,12.68,'#9ca4a4',.768)
   removeSaplings(602.15,2904.31,51.51,108.28)
   pad(601.71,2900.45,44.521,98.33,'#b2b3ab',.067)
   pad(594.05,2951.121,23.952,14.615,'#a4a59e',.121)
   pad(599.36,2851.153,19.648,22.427,'#a7aba6',.115)
   // North entry and its two adjoining faces. The lower wing leaves a
   // nine-unit-wide portion of the taller gable visible on the west.
   const g=plane(599.62,2862.0225,north)
   porch(g,0,6.939,'#8c9492',2.82)
   curtain(g,0,5.638,.494,7.54,6.994,4,3,'#324c58')
   for(let j of [-1,1]){
     g('#c5c6c1',j*4.375,6.77,.369,.513,13.54,.829,0)
     g('#697478',j*4.375,.741,.421,.724,1.375,.991)
   }
   for(let y of [5.389,9.074,12.786])g('#727c80',0,y,.776,8.203,.237,1.616)
   for(let j=-2;j<=2;j++)g('#838d8b',j*3.67,.119,11.125,.064,.037,21.82)
   for(let j of [-1,1])trees.push({x:599.62+10.97*j,z:2851.81,h:8.646,style:0})
   for(const a of [west,east]){
     const f=plane(599.62+Math.sin(a)*5.0405,2870.858,a)
     for(let j=0;j<3;j++)row(plane(599.62+Math.sin(a)*(5.0405+j*.018),2870.858,a),0,.213+j*4.377,17.224+j*.023,4.377,4,'#b9bcb8',.627,.56,'#3b5059')
     for(let y of [4.632,8.963,13.39])f('#8c9595',0,y,.587,17.582,.236,.841)
   }
   const small=plane(589.27,2879.4,north)
   ventBank(small,0,6.644,6.477,8.21,19)
   curtain(small,0,12.311,.407,6.505,3.068,4,2)
   for(let j of [-1,1])small('#7f8887',3.824*j,8.735,.337,.29,17.396,.643)
   // Continuous high lights above the lower east wing. The downpipes
   // follow solid ribs instead of crossing a window.
   for(const a of [west,east]){
     const f=plane(594.08+Math.sin(a)*9.28,2911.7,a)
     f('#858e8b',0,17.318,.397,64.74,.383,.858)
     for(let j=0;j<6;j++){
       const u=(j-2.5)*10.587
       curtain(f,u,13.487,.459,9.247,2.974,6,2,'#354f60')
       f('#737e80',u,13.221,.655,9.712,.274,1.108)
       if(a===east&&(j===3||j===4))continue
       if(j===2&&a===west)porch(f,u,7.125,'#838b86',2.946)
       else{
         curtain(f,u,1.834,.423,7.631,2.381,5,2)
         f('#b7bcb5',u,1.662,.556,7.958,.219,1.274)
       }
       ventBank(f,u,8.512,6.721,3.716,11,'#8d9698')
     }
     for(let k=-3;k<=3;k++){
       const u=k*10.587
       if(a===east&&k===1)continue
       f('#c3c4bd',u,8.394,.339,.522,16.802,.858,0)
       f('#6b7677',u,.912,.421,.742,1.655,.989)
       if(k%2!==0){
         f.rod('#636d6b',[u,.731,.968],[u,17.586,.968],.149)
         for(let j=0;j<5;j++)f(aluminium,u,2.435+j*3.295,.824,.263,.101,.451)
       }
     }
   }
   const vestibule=plane(610.932,2901.61,east)
   porch(vestibule,0,8.742,'#747d81',3.763)
   curtain(vestibule,0,6.588,.445,15.72,4.542,8,2)
   vestibule('#647078',0,11.362,.564,17.129,.327,1.624)
   for(let k of [-1,1]){
     ventBank(vestibule,k*6.762,3.179,3.176,3.928,11)
     for(let i=0;i<3;i++){
       const end=plane(607.04,2901.61+k*(9.605+i*.018),k===1?south:north)
       row(end,0,.016+4.166*i,7.256+i*.024,4.166,2,'#adb3ae',.576,.64)
     }
   }
   pad(617.614,2901.61,14.035,19.427,'#b8b9b4',.122)
   for(let k of [-1,1])gardenSeat(vestibule,k*7.202,6.072,3.813)
   // One ridge over the long hall with separated roof lights.
   for(let j=-7;j<=7;j++)box('#c6cbc4',594.08+j*1.208,18.214,2911.7,.091,.127,63.876)
   for(let j=-2;j<=2;j++){
     const z=2911.7+j*12.58
     piece(metal,594.08,18.535,z,4.122,.813,10.425,0,2)
     piece('#56707a',594.08,18.971,z,3.731,.133,10.085,0,1)
     for(let i=-3;i<=3;i++)box('#bec3bc',594.08,19.107,z+i*1.583,4.06,.152,.159)
   }
   const back=plane(594.08,2944,south)
   curtain(back,0,12.172,.449,15.262,4.528,9,3,'#445760')
   for(let y of [11.983,16.928])back('#c5c7bc',0,y,.712,16.029,.329,1.416)
   for(let j of [-1,1]){
     back('#b8bbb1',j*8.534,8.716,.481,.829,17.422,1.341,0)
     back('#6d7876',j*8.534,.804,.642,1.029,1.482,1.37)
   }
   back(ink,0,4.917,.286,13.434,9.834,.634)
   for(let j=0;j<20;j++)back('#7d8989',0,.309+.465*j,.687,12.741,.435,.134,2)
   back('#465157',0,9.822,2.477,15.971,.321,4.92)
   for(let i=-2;i<=2;i++){
     const u=i*3.721
     back.rod('#536368',[u,9.956,4.819],[u,11.958,.522],.156)
     back('#b1b8b2',u,9.548,2.482,.137,.284,4.592)
   }
   for(let j of [-1,1])lantern(back,j*7.297,4.779,.093)
   for(let j=-2;j<=2;j++)back('#888e88',j*4.803,.125,7.433,.042,.033,13.592)
   for(let s of [-1,1])for(let i=0;i<5;i++)back('#d8c9a2',s*6.06,.148,3.332+2.383*i,.177,.053,1.643)
 }
 // #203. Only the north-facing entrance is known. The southern service
 // elevation and last bays are derived from the proportions of its piers.
 {
   const f=plane(848.38,2700.375,south)
   returnTower(f,-28.037,7.872,15.831,3,'#cbc9c2')
   returnTower(f,31.043,8.318,15.831,3,'#cbc9c2')
   wall(820.343,2701.498,7.91,2.215,15.97)
   wall(879.423,2701.498,8.32,2.215,15.97)
   f('#aeb4b4',0,10.669,.688,51.231,8.764,1.351,0)
   curtain(f,0,7.811,1.423,47.019,5.993,22,3,'#3d5662')
   for(let j=-5;j<=5;j++)f(ivory,4.762*j,10.804,1.819,.482,7.836,.997,0)
   f('#7e8687',0,7.394,1.322,48.382,.269,2.114)
   f('#293437',0,2.965,.724,14.113,5.858,1.338,0)
   porch(f,0,9.776,'#525f63',5.282)
   for(let j of [-1,1]){
     f(ink,j*15.716,3.792,.819,11.286,5.312,.878,0)
     curtain(f,j*15.716,1.391,1.322,10.618,4.798,5,2)
     f(aluminium,j*15.716,6.52,1.373,11.854,.319,2.653)
     rail(f,j*15.716,.309,3.971,10.76,6)
     const g=plane(848.38+j*50.72,2688.22,east*j)
     g('#babcba',0,7.965,.577,11.981,15.68,.987,0)
     for(let k=-2;k<=2;k++)g('#314652',k*2.213,8.968,1.181,1.008,9.466,.241,1)
     for(let y of [4.126,7.331,10.502,13.612])g('#989f9f',0,y,1.366,11.804,.168,.462)
     gardenSeat(f,14.972*j,5.053,6.641)
   }
   removeSaplings(850.42,2715,66,29.244)
   pad(848.38,2707.817,77.392,14.873,'#b1b1ad',.172)
   pad(848.38,2724.509,11.896,20.671,'#b1b1ac',.152)
   for(let j of [-1,1]){
     hedge(848.38+j*21.027,2711.984,24.11,2.047)
     trees.push({x:848.38+j*29.164,z:2710.315,h:9.6,style:0})
   }
 }
 aoxiang({box,wall,add,cube,green,rod,sign},{trees,pad})
 lakeDetail({box,wall,add,cube,green,rod,sign},{plane,piece,curtain,trees,hedge,shell,pad,doors,rail,hip,drum})
 southStudio(scene,[202])
}
