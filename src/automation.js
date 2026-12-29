import * as T from 'three'

// Chang'an campus, not Youyi Road. The gold name wall faces the east drive.
// Local +X is north and +Z east. The west annex has two independent roof lights.
// Reference elevations: zdhxy.nwpu.edu.cn/xygk/xyjs.htm and info/1081/19053.htm.
export function automation(scene,wall,trees){
 const site=new T.Group(),X=1511,Z=1487
 site.name='长安校区 · 自动化学院'
 site.position.set(X,0,Z);site.rotation.y=Math.PI/2;scene.add(site)
 let seed=3427
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const pi=Math.PI,q=pi/2
 function impede(x,z,w,d,h,lo=0){wall(X+z,Z-x,d,w,h,lo)}
 function tree(x,z,h,style=3){trees.push({x:X+z,z:Z-x,h,style})}
 const grit=new T.DataTexture(Uint8Array.from({length:256*256},()=>r()*256),256,256,T.RedFormat)
 grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.generateMipmaps=true;grit.magFilter=T.LinearFilter
 grit.minFilter=T.LinearMipmapLinearFilter;grit.needsUpdate=true
 function surface(kind){
   const m=new T.MeshLambertMaterial()
   m.customProgramCacheKey=()=> 'automation-'+(kind==='clay'?'ceramic':kind)
   m.onBeforeCompile=s=>{
     s.uniforms.pore={value:grit}
     const vary='varying vec3 localP;\n'
     s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       localP=transformed;
       #ifdef USE_INSTANCING
       localP=(instanceMatrix*vec4(localP,1.)).xyz;
       #endif
     `)
     const intro=`
       vec3 p=localP;
       vec3 v=normalize(vViewPosition);
       vec3 wr=inverseTransformDirection(normal,viewMatrix);
       vec2 st=abs(wr.y)>.75?p.xz:vec2(abs(wr.x)>.75?p.x:p.z,p.y);
       float fine=noiseStone(st*32.3),coarse=noiseStone(st*.83);
       float night=1.;
       #ifdef USE_FOG
         night=fogColor.g<.17?.146:(fogColor.r>.935?.65:1.);
       #endif
     `
     const clay=`
       float seams=max(edge(st.x*1.3,.008),edge(st.y*.95,.007));
       float pores=.762+.176*fine+.177*coarse+.139*noiseStone(st*4.3);
       float reflectance=.33+.67*max(0.,1.-wr.y);
       outgoingLight*=pores*(1.-seams*.127);
       outgoingLight+=diffuseColor.rgb*.164*reflectance*night*pores;
       outgoingLight*=.772+.228*smoothstep(.0,2.,p.y);
     `
     const glass=`
       vec3 R=reflect(-inverseTransformDirection(v,viewMatrix),wr);
       float fres=1.-abs(dot(v,normal));
       float az=atan(R.z,R.x);
       vec2 q=vec2(az,R.y);
       float hill=noiseStone(vec2(az*45.,4.94))*.192+noiseStone(q*161.)*.141+.032*fine;
       vec3 high=mix(vec3(.48,.65,.78),vec3(.11,.366,.64),smoothstep(.0,.4,R.y));
       high+=.24*smoothstep(.52,.87,noiseStone(q*25.)*.72+noiseStone(q*83.)*.28);
       vec3 foliage=vec3(.039,.071,.046)*(.4+noiseStone(q*111.));
       vec3 reflected=mix(foliage,high,smoothstep(hill-.133,hill-.015,R.y+p.y*.007));
       vec2 uv=st*vec2(.376,1./3.61);
       float state=noiseStone(floor(uv));
       float shade=smoothstep(.0,.04,fract(uv.y)-.648-.24*state);
       vec3 curtains=vec3(.158,.163,.167)*(.68+noiseStone(st*vec2(16.,.1))*.56);
       float room=edge(st.x*.5+dot(R.xz,vec2(.746)),.089);
       vec3 base=diffuseColor.rgb*(.66-.3*room)+curtains*shade*.4;
       outgoingLight=night*(base*.63+reflected*(.153+.38*fres));
       if(night<.26&&state>.43)outgoingLight+=vec3(.88,.59,.29)*(.58+.54*state)*(.78-.34*room);
     `
     const hedge=`
       float n=noiseStone(st*12.)*.37+noiseStone(st*26.)*.49+noiseStone(st*4.)*.14;
       outgoingLight*=mix(vec3(.35,.4,.41),vec3(1.7,1.61,1.43),n*n);
       outgoingLight*=.39+.76*smoothstep(.0,.67,p.y);
     `
     s.fragmentShader=vary+`
       uniform sampler2D pore;
       float noiseStone(vec2 p){return texture2D(pore,p/256.).r;}
       float edge(float a,float d){
         float blur=.001+fwidth(a)*.51;
         return 1.-smoothstep(d-blur,d+blur,abs(fract(a+.5)-.5));
       }
     `+s.fragmentShader.replace('#include <opaque_fragment>',intro+({clay,glass,hedge})[kind]+'\n#include <opaque_fragment>')
   }
   return m
 }
 const clay=surface('clay'),glass=surface('glass'),hedgeMat=surface('hedge')
 const cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(.5,.5,1,12)
 const batches=new Map(),o=new T.Object3D()
 function put(shape,c,x,y,z,w,h,d,rot=0,mat=clay){
    const key=shape.id+':'+mat.id
    if(!batches.has(key))batches.set(key,{mat,shape,list:[]})
    o.position.set(x,y,z);o.scale.set(w,h,d)
    if(typeof rot==='number')o.rotation.set(0,rot,0)
    else o.quaternion.copy(rot)
    o.updateMatrix();batches.get(key).list.push([o.matrix.clone(),new T.Color(c)])
 }
 const box=(...a)=>put(cube,...a)
 const frame=new T.MeshLambertMaterial(),stone=new T.MeshLambertMaterial(),floor=new T.MeshLambertMaterial()
 frame.customProgramCacheKey=()=> 'automation-frames'
 floor.customProgramCacheKey=()=> 'automation-paving'
 const silt='#878584',shell='#7c7b78',ash='#696a68',basalt='#535351',joint='#555652',pale='#cbc8bf',bone='#d6d2c7',rail='#747e80',iron='#333a3e',mist='#9fa7a5'
 function face(x,z,a=0){
   const c=Math.cos(a),s=Math.sin(a)
   return (col,u,y,v,w,h,d,m=clay)=>box(col,x+u*c+v*s,y,z-u*s+v*c,w,h,d,a,m)
 }
 // Floor slabs are separate from the building footprint. An elevated volume
 // always has a matching overhead collider so the camera stays outside it.
 function mass(x,z,w,d,h,c=shell,low=0,cap=true){
   box(c,x,(h+low)/2,z,w,h-low,d)
   impede(x,z,w,d,h,low)
   if(!cap)return
   box('#a6a39a',x,h+.015,z,w-.35,.09,d-.35,0,stone)
   for(const s of [-1,1]){
     box(c,x,h+.278,z+s*(d/2-.187),w,.57,.374)
     box(c,x+s*(w/2-.187),h+.279,z,.374,.57,d-.747)
     box('#a29f95',x,h+.592,z+s*(d/2-.187),w+.082,.085,.461,0,stone)
     box('#a29f95',x+s*(w/2-.187),h+.593,z,.462,.085,d-.461,0,stone)
   }
 }
 function label(text,x,y,z,w,h,color,vertical=true){
   const words=Array.from(text),cell=120,C=document.createElement('canvas')
   C.width=vertical?cell:words.length*cell;C.height=vertical?words.length*cell:cell
   const g=C.getContext('2d')
   g.font=vertical?'900 102px "Microsoft YaHei", sans-serif':'bold 102px "SimSun", serif'
   g.textAlign='center';g.textBaseline='middle';g.lineWidth=1.8
   const grad=g.createLinearGradient(0,0,cell,0)
   grad.addColorStop(0,'#aa671f');grad.addColorStop(.46,'#ffc464');grad.addColorStop(1,'#c4893a')
   for(const [i,t]of words.entries()){
     const u=vertical?60:(i+.5)*cell,v=vertical?(i+.5)*cell:60
     if(!color){
       g.shadowColor='#171312';g.shadowBlur=7;g.shadowOffsetX=-3;g.shadowOffsetY=6
       g.fillStyle='#603918';g.fillText(t,u-2,v+3)
     }
     g.shadowColor='transparent';g.fillStyle=color||grad;g.strokeStyle=color||'#d18e41'
     g.fillText(t,u,v);g.strokeText(t,u,v)
   }
   const tex=new T.CanvasTexture(C);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
   const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.23,emissive:color?(vertical?'#080808':'#5e100b'):'#573009'})
   const sign=new T.Mesh(new T.PlaneGeometry(w,h),mat);sign.position.set(x,y,z);site.add(sign)
 }
 function tinted(){
   return new T.Color('#424d55').multiplyScalar(.54+.85*r())
 }
 // The facade is built outward from its glazing line. Raised piers and
 // floor slabs leave deep jambs instead of painting dark window shapes.
 function elevation(F,width,n,floors=5,options={}){
   const {step=4.9,base=0,ac=0,c=shell,offset=0}=options
   const pitch=width/n,m=ac?.79:1.24,cut=ac?.637:.449
   for(let i=0;i<=n;i++){
     const x=(i-n*.5)*pitch+offset
     F(c,x,base+floors*step/2,cut/2,m,floors*step,cut)
   }
   for(let k=0;k<floors;k++){
     const y=base+k*step
     F(c,offset,y+.673,cut*.51,width,1.345,cut)
     F(c,offset,y+step-.341,cut*.51,width,.688,cut)
     F(ash,offset,y+1.312,cut-.018,width,.067,.153,frame)
     for(let i=0;i<n;i++){
       const x=(i+.5-n*.5)*pitch+offset,a=pitch-m
       F(tinted(),x,y+step*.566,.063,a+.029,step-1.904,.105,glass)
       F(iron,x,y+step*.566,.151,.087,step-1.92,.142,frame)
       F(rail,x,y+step*.734,.193,a,.089,.123,frame)
       F(mist,x,y+1.296,cut+.056,a+.226,.119,.224,frame)
       if(ac&&k>0&&(i+1)%ac===0){
         F(basalt,x,y+1.096,cut+.24,1.93,1.002,.559,frame)
         F(rail,x,y+1.091,cut+.539,1.89,.973,.062,frame)
         F('#45545a',x,y+1.112,cut+.583,1.7,.744,.046,frame)
         for(let j=0;j<4;j++)F(mist,x,y+.821+.188*j,cut+.62,1.75,.064,.09,frame)
         F('#b3b3aa',x,y+1.62,cut+.278,2.024,.097,.691,frame)
       }
     }
   }
 }
 const top=25.4
 mass(-34.25,-1,24.5,106,top,'#847f7c')
 mass(34.25,-1,24.5,106,top,'#888480')
 // The photo at the east threshold shows daylight and a second leaf pair
 // beyond the glass lobby. Cut through the ground floor to the planted court.
 const soffit=5.026
 mass(0,41.68,44,14.96,top-.64,ash,soffit)
 for(const a of [-1,1])mass(a*13.108,41.68,17.785,14.96,soffit,ash,0,false)
 // The far end of the court terminates in an inset passage into the west
 // laboratories. The central support is avoided to retain a clear walking line.
 mass(0,-48.2,44,11.6,19.96,ash,5.3)
 for(const s of [-1,1]){
   mass(s*16.35,-48.18,11.3,11.56,5.301,basalt,0,false)
   mass(s*8.43,-45.242,1.275,1.298,5.301,shell,0,false)
   box('#84827e',s*8.43,.515,-45.242,1.472,1.03,1.482,0,stone)
   elevation(face(s*46.5,-1,s*q),101,22,5,{ac:2,c:'#737472'})
   elevation(face(s*22,-4.1,-s*q),74,15,5,{c:'#89837c'})
   elevation(face(s*34.24,-54,pi),20,4,5,{c:'#84827e'})
 }
 elevation(face(0,-42.4),41,8,3,{base:5.3})
 elevation(face(0,-54,pi),41,8,3,{base:5.3})
 elevation(face(0,34.2,pi),42.7,9,4,{base:4.9,c:'#878481'})
 for(const s of [-1,1]){
   elevation(face(s*13.061,34.2,pi),16.914,4,1,{c:'#878481'})
   mass(s*4.266,34.095,.58,.744,5.04,'#928e85',0,false)
   for(let i=1;i<=4;i++){
      const x=s*(4.72+(i-1)*4.669)
      box(i%2?'#938e85':'#888784',x,2.69,34,1.02,5.38,.669)
   }
   // Short side lights and steel handles leave the two central leaves open.
   const x=s*2.925
   box('#456372',x,2.191,34.503,2.122,4.328,.127,0,glass)
   impede(x,34.503,2.124,.201,4.408)
   for(let u of [1.862,2.938,3.948])box('#525958',s*u,2.204,34.516,.087,4.39,.271,0,frame)
   for(let y of [.268,1.187,3.613,4.292])box('#667772',x,y,34.52,2.125,.093,.247,0,frame)
   box('#c3ae82',s*1.952,1.624,34.726,.071,1.475,.094,0,frame)
   for(let y of [.911,2.343])box('#b5ac90',s*1.952,y,34.659,.069,.062,.221,0,frame)
 }
 box('#515957',0,4.678,34.56,8.421,.684,.613,0,frame)
 box('#8b3026',0,4.675,34.883,7.921,.596,.116,0,frame)
 label('西北工业大学',0,4.667,34.974,3.381,.433,'#f4e2b1',false)
 impede(0,34.56,8.421,.613,5.035,4.332)
 box('#929995',0,4.781,33.376,9.487,.361,1.894,0,frame)
 for(let i=-3;i<=3;i++)box(iron,i*1.493,4.533,33.431,.069,.168,1.884,0,frame)
 box('#c0baad',0,.056,33.369,8.394,.116,2.754,0,floor)
 // East face. At the south end the flush ceramic gable carries the gold
 // characters. The northern return stands forward as a separate, taller shaft.
 mass(-41.05,52.53,10.9,1.06,26.74,'#656667',0,false)
 label('自动化学院',-40.72,20.48,53.104,2.71,8.873,null)
 mass(42.23,50.624,8.54,7.728,26.57,'#767672')
 mass(35.66,52.556,4.67,1.124,23.81,'#646464',0,false)
 for(let j=1;j<5;j++){
   box(joint,-41.05,j*5.196,53.077,10.89,.038,.055,0,frame)
   box('#bdc1bc',36.025,j*4.433+1.85,53.158,1.57,.261,.127,0,frame)
 }
 // Paired slit ribbons and square vent spandrels immediately inside the cores.
 for(const s of [-1,1]){
   const x=s*28.66
   const F=face(x,52)
   mass(x,52.152,12.68,.305,25.46,'#717373',0,false)
   for(let j=0;j<5;j++)for(let t=0;t<2;t++){
     const y=1.746+j*4.729+t*1.532
     F('#737471',0,y-.637,.559,12.647,.437,.694)
     F('#737471',0,y+.568,.564,12.647,.377,.681)
     for(const s of [-1,1])F('#777775',5.381*s,y,.636,1.933,.822,.521)
     F('#3f4445',0,y,.336,9.041,.823,.124,frame)
     F('#364856',0,y,.439,8.884,.688,.101,glass)
     for(let k of [-1,1]){
       F('#a5a298',k*1.632,y,.645,1.06,.879,.531,stone)
       F(iron,k*3.271,y,.531,.109,.708,.129,frame)
     }
   }
   F('#a4a298',0,25.408,.629,12.804,.187,1.285,stone)
 }
 const F=face(0,49.16)
 for(const x of [-22.03,-16.21,-5.418,5.418,16.21,22.03])F('#777774',x,12.172,1.37,1.207,24.344,2.74)
 F('#7b7a77',0,24.038,1.395,44.111,2.719,2.796)
 F('#a39f94',0,25.411,1.414,44.422,.143,2.972,stone)
 for(let j=1;j<5;j++){
   const y=j*4.622
   F('#353d40',0,y+2.659,.134,43.64,3.668,.241,glass)
   for(let n=0;n<11;n++)F('#a39d91',(n-5)*3.66,y+2.634,.263,.219,3.801,.442,stone)
   F('#b2afa7',0,y+.386,1.188,43.893,1.264,2.369,stone)
   F('#697574',0,y+1.518,2.104,43.741,1.076,.189,frame)
   F('#4c595d',0,y+1.534,2.222,43.637,.864,.088,frame)
   F('#8d918c',0,y+2.053,2.285,43.803,.106,.228,frame)
   for(let n=0;n<19;n++)F('#757d7c',(n-9)*2.302,y+1.535,2.291,.078,.889,.111,frame)
   for(let n=0;n<3;n++)F('#6d7577',0,y+1.332+n*.212,2.298,43.754,.041,.053,frame)
 }
 for(const s of [-1,1]){
   F('#37454b',s*14.225,2.105,.13,15.657,4.211,.186,glass)
   F('#898983',s*14.225,.411,1.335,15.657,.822,2.658,stone)
   for(let i=0;i<6;i++)F('#595f62',s*(6.77+2.832*i),2.172,.308,.138,4.328,.128,frame)
   F('#656e72',s*14.225,1.673,2.215,15.657,1.727,.158,frame)
   for(let j=0;j<5;j++)F('#a7a598',s*14.225,1.098+.283*j,2.302,15.657,.08,.102,frame)
   impede(13.102*s,50.53,17.817,2.74,24.23)
 }
 impede(0,50.53,8.4,2.74,24.23,4.381)
 // Light stone-clad porch and sliding bronze entrance doors. The two shafts
 // extend well above the deep perforated soffit visible from the sidewalk.
 for(const s of [-1,1]){
   const x=s*7.257
   mass(x,53.481,4.416,5.136,13.914,pale,0,false)
   box('#938f88',x,13.997,53.481,4.535,.172,5.245,0,stone)
   for(let j=0;j<13;j++)box('#898686',x,1.039+j*.98,56.065,4.412,.027,.051,0,frame)
   for(let j=0;j<3;j++)box('#8d8985',x+(j-1)*1.144,6.964,56.068,.032,13.842,.05,0,frame)
   mass(s*4.411,55.372,1.186,1.187,5.024,'#95948c',0,false)
   box('#777670',s*4.411,.689,55.372,1.277,1.378,1.256,0,stone)
   box('#b5b1a6',s*4.411,1.422,55.372,1.339,.109,1.334,0,stone)
   for(let i=0;i<3;i++)box('#a6a296',s*4.411,.395+.344*i,56.01,1.26,.029,.031,0,frame)
 }
 box(pale,0,8.775,53.717,10.13,7.412,4.421,0,stone)
 for(let j=0;j<8;j++)box('#998f85',0,4.926+j*.986,55.944,10.062,.037,.045,0,frame)
 for(let j=0;j<8;j++)box('#a09990',(j-3.5)*1.193,8.788,55.959,.029,7.438,.047,0,frame)
 box(bone,0,5.076,54.041,10.193,.366,4.997,0,stone)
 impede(0,54.041,10.193,4.997,12.524,4.604)
 box('#505b5c',0,4.886,54.013,8.64,.081,4.049,0,frame)
 for(let j=0;j<33;j++)box('#7d8787',(j-16)*.248,4.83,54.139,.037,.129,4.001,0,frame)
 for(let j=0;j<16;j++)box('#75807f',0,4.821,52.289+j*.247,8.339,.112,.037,0,frame)
 for(const s of [-1,1]){
   put(pipe,iron,s*1.781,4.723,53.512,.443,.153,.443,0,frame)
   put(pipe,'#f6f4de',s*1.781,4.633,53.512,.352,.049,.352,0,frame)
 }
 // The central doors slide apart. This gives the real vestibule depth in
 // oblique views even on the opaque mobile glass shader.
 for(const s of [-1,1]){
   box(basalt,s*4.604,2.501,51.014,.921,5.004,2.901,0,stone)
   box('#3c5962',s*2.829,2.477,52.489,2.647,4.652,.105,0,glass)
   impede(s*3.277,52.488,3.555,.219,4.801)
   box('#8a8a7d',s*4.129,2.497,43.67,.169,4.994,17.69,0,stone)
   for(let k=0;k<3;k++){
      const z=38.36+4.349*k
      box('#e0dfd8',s*4.015,2.299,z,.139,2.728,3.163,0,stone)
      box('#932d26',s*3.916,3.362,z,.073,.408,2.88,0,frame)
      for(let i=0;i<3;i++)box(i%2?'#9c9988':'#395971',s*3.915,2.44,z+.857*(i-1),.075,.967,.753,0,frame)
      box('#bcb6a9',s*3.88,1.555,z,.047,.375,2.779,0,frame)
      put(pipe,'#dedfcb',s*1.971,4.79,z,.542,.116,.542,0,frame)
   }
   box('#8a8c86',s*4.063,.239,43.622,.165,.479,17.683,0,stone)
 }
 // White ceiling coffers, downlights and inset bronze pair at the vestibule.
 box('#deddd4',0,4.942,43.638,8.429,.196,17.814,0,stone)
 for(let i=-3;i<=3;i++)box('#a6a69e',i*1.131,4.842,43.638,.033,.024,17.713,0,frame)
 for(let i=-7;i<=7;i++)box('#a6a69e',0,4.842,43.638+i*1.191,8.378,.024,.033,0,frame)
 box('#c5c1b7',0,.038,43.616,8.486,.104,17.846,0,floor)
 for(let s of [-1,1])for(let j=0;j<2;j++){
   box(j?'#aba285':'#706857',s*(2.797+j*.096),.091,43.609,.044,.012,17.86,0,frame)
 }
 for(let j=0;j<10;j++)box('#ada899',0,.091,35.253+1.864*j,8.329,.012,.032,0,frame)
 impede(0,43.638,8.381,17.768,5.04,4.72)
 box('#476472',0,4.671,52.473,3.714,.704,.138,0,glass)
 for(const s of [-1,1]){
   for(const x of [1.851,2.958,4.114])box(iron,s*x,2.47,52.619,.102,4.706,.194,0,frame)
   for(const y of [.354,2.843,4.293])box(iron,s*3.03,y,52.62,2.249,.096,.161,0,frame)
   box('#b6996f',s*1.788,2.261,52.731,.168,4.116,.197,0,frame)
   box('#d5bea0',s*1.518,2.232,52.746,.088,4.042,.107,0,frame)
   box('#bfb397',s*2.387,.277,52.752,1.791,.187,.071,0,frame)
 }
 box('#bba478',0,4.38,52.716,3.608,.206,.224,0,frame)
 for(const s of [-1,1])box('#233450',s*2.867,1.288,52.797,2.671,.107,.038,0,frame)
 box('#392f29',0,4.688,52.733,4.684,.586,.337,0,frame)
 label('欢迎来到自动化学院',0,4.679,52.939,3.812,.411,'#ff7460',false)
 impede(0,52.716,3.608,.496,5.046,4.271)
 box('#ddceae',4.412,2.855,56.027,.953,2.553,.168,0,frame)
 label('自动化学院',4.412,2.84,56.124,.755,2.397,'#252525')
 box('#254a87',-4.413,2.42,56.009,.419,.214,.111,0,frame)
 box('#bcb5a7',0,.079,54.712,10.14,.202,5.084,0,stone)
 box('#99948c',0,.048,57.479,10.145,.121,.452,0,stone)
 box('#b4b0a7',0,.025,60.791,92,.082,7.766,0,floor)
 box('#d4a845',0,.079,58.614,89.826,.028,.383,0,stone)
 for(let s of [-1,1]){
   for(let i=0;i<5;i++)box('#89847a',s*(i*8.584+4.292),.069,60.824,.164,.026,7.713,0,stone)
 }
 function shrubs(x,z,w,d,h=.83){
   box('#8c8e7e',x,.121,z,w+.377,.242,d+.333,0,stone)
   box('#617533',x,h*.417+.219,z,w,h*.823,d,0,hedgeMat)
   for(let j=0;j<Math.ceil(w/2);j++){
     const a=(j+.5)/Math.ceil(w/2)-.5
     box(new T.Color('#586d31').multiplyScalar(.79+r()*.694),x+w*a,h*.863+.112,z,w/Math.ceil(w/2),.127+r()*.263,d*.921,0,hedgeMat)
   }
 }
 for(const s of [-1,1]){
   shrubs(27.746*s,55.65,32.114,1.278)
   for(let j=0;j<3;j++)tree(s*(16.531+11.167*j),56.164,6.887+r()*2.736,2)
   for(let j=0;j<2;j++){
     const x=s*11.049,z=-23.263+j*39.648
     box('#7c8053',x,.035,z,13.388,.098,19.632,0,hedgeMat)
     shrubs(x,z+8.845*s,12.81,1.122,.697)
     tree(x,z,10.33+2*r(),0)
     tree(x-3.127*s,z-6.287,6.122+r()*2,2)
     for(let k=0;k<2;k++)box(ash,x+1.3-2.6*k,.273,z-s*11.056,.368,.603,.73,0,stone)
     for(let k=0;k<4;k++)box('#8d6946',x,.641,z-s*11.056+(k-1.5)*.176,3.735,.105,.154,0,stone)
   }
 }
 box('#b6b2aa',0,.008,-3.758,43.952,.074,77.012,0,floor)
 // A long low western laboratory with a pair of cyan strip roof lanterns.
 // Keep the gap under the short connector open on both sides.
 mass(0,-97.1,40.8,66,21.606,'#97918a')
 mass(0,-59.05,35.7,10.1,19.48,ash,5.33)
 for(const s of [-1,1]){
   elevation(face(s*17.85,-59.05,s*q),9,2,3,{base:5.33,c:'#87837d'})
   elevation(face(s*20.4,-97.1,s*q),62.96,14,4,{step:5.23,ac:3,c:'#968f86'})
   for(let j=0;j<3;j++){
     const z=-69.6-j*23.66
     box('#8c867e',s*20.928,10.783,z,.656,21.566,.663)
     impede(s*20.928,z,.656,.663,21.566)
   }
 }
 elevation(face(0,-130.1,pi),37,8,4,{step:5.23,c:'#968f86'})
 for(const z of [-113.111,-80.632]){
   box('#6b7272',0,21.874,z,10,.54,28.87,0,frame)
   for(const s of [-1,1]){
     const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-s*.233)
     box('#59848a',s*2.227,22.624,z,4.686,.321,27.822,rot,glass)
     for(let j=0;j<10;j++)box('#839294',s*2.24,22.826,z+(j-4.5)*3.076,4.769,.181,.114,rot,frame)
     for(let j=0;j<2;j++)box('#899494',s*(.976+j*1.586),23.405-(.976+j*1.586)*.237,z,.134,.166,27.875,0,frame)
   }
   box('#acaaa1',0,23.412,z,.219,.167,27.895,0,frame)
 }
 for(const s of [-1,1]){
   box('#666760',s*32.97,top+.101,-.143,9.37,.181,79.342,0,stone)
   for(let j=0;j<15;j++){
     box('#545858',s*32.97,top+.218,-36.795+5.211*j,8.862,.139,4.981,0,frame)
   }
   mass(s*39.03,-47.83,9.83,9.758,top+2.683,ash,top+.07)
   box(iron,s*39.03,top+1.17,-42.909,1.385,2.36,.112,0,frame)
   for(let j=0;j<4;j++){
      const z=11.873+j*7.186
      box('#c4c4b7',s*25.494,top+.655,z,2.978,1.241,2.011,0,frame)
      put(pipe,'#687476',s*25.494,top+1.295,z,1.457,.088,1.457,0,frame)
   }
 }
 for(let {mat,shape,list} of batches.values()){
   const m=new T.InstancedMesh(shape,mat,list.length)
   list.forEach(([mx,c],j)=>{m.setMatrixAt(j,mx);m.setColorAt(j,c)})
   m.castShadow=mat!==glass;m.receiveShadow=true;m.computeBoundingSphere();site.add(m)
 }
}
