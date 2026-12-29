import * as T from 'three'

// Angular backdrop with a soft transition where the field is fully fogged.
// South (+Z, towards the Qinling range) has the tallest peaks.
let dome,environment
function texture(data,w,h,tileY) {
  const t=new T.DataTexture(data,w,h,T.RGBAFormat)
  t.wrapS=T.RepeatWrapping
  t.wrapT=tileY?T.RepeatWrapping:T.ClampToEdgeWrapping
  t.minFilter=tileY?T.LinearMipmapLinearFilter:T.LinearFilter
  t.magFilter=T.LinearFilter
  t.generateMipmaps=tileY
  t.needsUpdate=true
  return t
}
function bake() {
  let seed=412
  const noise=new Uint8Array(512*512*4)
  for(let i=0;i<noise.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    noise[i]=seed>>>24
  }
  function sample(x,y) {
    const i=Math.floor(x),j=Math.floor(y)
    let u=x-i,v=y-j
    u=u*u*(3-2*u);v=v*v*(3-2*v)
    // One angular revolution spans 32 lattice cells at the base frequency.
    const a=(i&31)*4,b=((i+1)&31)*4,m=(j&511)*2048,n=((j+1)&511)*2048
    return (((1-u)*noise[m+a]+u*noise[m+b])*(1-v)+((1-u)*noise[n+a]+u*noise[n+b])*v)/255
  }
  const N=4096,H=288,steps=150
  const atlas=new Uint8Array(N*H*4),ridge=new Float32Array(N),last=new Float32Array(N)
  const seen=new Uint16Array(N),relief=new Float32Array(N),coast=new Float32Array(N)
  for(let i=0;i<N;i++) {
    const a=(i/N-.5)*Math.PI*2
    const south=Math.sin(a),qinling=Math.pow(Math.max(0,(south+.24)/1.24),1.18)
    relief[i]=.006+.159*qinling+.009*qinling*Math.cos(a*7)
    coast[i]=.003+qinling*(.022+.008*Math.cos(a*8)+.005*Math.sin(a*23))
  }
  // Near-to-far heightfield projection. Save each exposed slope's distance,
  // diffuse light and valley haze so the same panorama works at three times.
  for (let j=0;j<steps;j++){
    const d=j/(steps-1),y=d*6.6
    for(let i=0;i<N;i++){
      const a=i*32/N
      const fold=sample(a,y+32)*.35+sample(a*2,y*2)*.14
      const u=a+fold
      let h=sample(u,y)*.425+sample(u*2,y*1.8)*.23+sample(u*4,y*4)*.155
      h+=sample(u*8,y*8)*.073+sample(u*16,y*16)*.04+sample(u*32,y*32)*.025
      h+=sample(u*64,y*64)*.012+sample(u*128,y*128)*.006
      const range=coast[i]*Math.min(1,d*5)+Math.max(.008,relief[i])*(.04+.97*d)
      ridge[i]=(range*(.46+h*1.08)-.011*(1-d)+.004*Math.cos(y*4)+.0013*(noise[(i+j*487)&65535]/255-.5))*H/.36
    }
    for(let i=0;i<N;i++){
      const height=Math.min(H,Math.round(ridge[i]))
      if(height<=seen[i])continue
      const slope=(ridge[(i+1)%N]-ridge[(i+N-1)%N])*.36
      const facing=(ridge[i]-last[i])*.145
      const light=.51+(.38*slope+.26-.17*facing)/Math.sqrt(1+slope*slope+facing*facing)
      for(let k=seen[i];k<height;k++){
        const idx=(k*N+i)*4
        atlas[idx]=255*d
        atlas[idx+1]=Math.min(255,255*light)
        atlas[idx+2]=noise[(i*179+k*547)&65535]
        atlas[idx+3]=255
      }
      seen[i]=height
    }
    last.set(ridge)
  }
  return [texture(noise,512,512,true),texture(atlas,N,H,false)]
}

const vertexShader=`
varying vec3 vRay;
uniform float uDistance;
void main(){
  vRay=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  // Fade in at the edge of the fog, instead of leaving a blank sky-coloured
  // band between the distant ground and the mountain feet in aerial views.
  vec4 horizon=projectionMatrix*vec4(0.,0.,-uDistance,1.);
  gl_Position=vec4(p.xy,p.w*min(1.,horizon.z/horizon.w),p.w);
}`
const fragmentShader=`
uniform float uTime,uMode,uDistance;
uniform bool uFast;
uniform vec3 uFog;
uniform sampler2D noiseMap,ranges;
varying vec3 vRay;
float randomField(vec2 p) {
  vec2 f=fract(p);
  vec2 uv=(floor(p)+f*f*(3.-2.*f)+.5)/512.;
  return texture2D(noiseMap,uv).r;
}
float billow(vec2 uv){
  mat2 turn=mat2(1.68,1.22,-1.22,1.68);
  float val=.5*randomField(uv);
  uv=turn*uv;val+=.265*randomField(uv);
  uv=turn*uv;val+=.135*randomField(uv);
  if(uFast)return val/.9;
  uv=turn*uv;val+=.067*randomField(uv);
  uv=turn*uv;val+=.033*randomField(uv);
  return val;
}
// The plain between campus and the Qinling foothills. Project several
// settlements at their own depths so roofs stay on the land during flight.
vec3 settlement(vec3 base, float u, float slope, float distanceM, float strip, float dusk){
  float coord=u*strip;
  float zone=floor(coord/7.);
  vec4 district=texture2D(noiseMap,(vec2(zone,strip)+.5)/512.);
  vec4 lot=texture2D(noiseMap,(vec2(floor(coord),strip+173.)+.5)/512.);
  float y=slope*distanceM*(.92+.16*district.a+.02*lot.b)+max(2.,cameraPosition.y);
  if(y < -4.||y>76.)return base;
  float w=fract(coord);
  float tall=smoothstep(.63,.84,district.g);
  float roof=(.68+.36*lot.g)*mix(5.+11.*district.b,22.+33.*district.b,tall);
  float side=.42+.33*lot.r;
  float gap=abs(w-.5)-(.35+.11*district.b);
  float edge=max(max(y-roof,-y),gap*22.);
  float pixel=distanceM*.00064;
  float alpha=(1.-smoothstep(-pixel,pixel,edge))*step(lot.b,.13+district.g*.89);
  float face=1.-smoothstep(side-.03,side+.03,w);
  float value=.335+.19*lot.g+.28*face;
  float floors=smoothstep(.32,.5,fract(y/3.8));
  value-=.16*floors*smoothstep(.22,.37,fract(w*5.));
  value+=.16*smoothstep(roof-2.6,roof-.8,y);
  vec3 facade=vec3(value)*vec3(1.01,1.,.98);
  facade=mix(facade,vec3(.97,.81,.7)*value,dusk);
  if(uMode>1.5)facade=facade*vec3(.15,.23,.38)+vec3(.47,.29,.058)*floors*step(.86,lot.a);
  // Lines of uneven treetops break up the feet of the apartment blocks.
  float crown=5.+lot.a*10.+4.*randomField(vec2(coord*6.,strip));
  float tree=(1.-smoothstep(crown-pixel,crown+pixel,y))*smoothstep(-3.,1.,y);
  vec3 treeCol=vec3(.179,.264,.192)+.082*lot.r;
  if(uMode>1.5) treeCol*=vec3(.18,.24,.58);
  float air=.435+.124*smoothstep(1700.,5000.,distanceM);
  base=mix(base,mix(facade,uFog,air),alpha);
  return mix(base,mix(treeCol,uFog,air),tree*smoothstep(.13,.47,district.r));
}
void main(){
  vec3 d=normalize(vRay);
  bool dusk=uMode>.5&&uMode<1.5;
  bool night=uMode>1.5;
  vec3 haze=night||dusk?uFog:vec3(.616,.716,.819);
  float opacity=1.;
  vec3 zenith=night?vec3(.027,.06,.153):dusk?vec3(.312,.339,.665):vec3(.166,.36,.64);
  vec3 mid=night?vec3(.102,.169,.329):dusk?vec3(.945,.605,.535):vec3(.322,.566,.817);
  float altitude=max(0.,d.y);
  vec3 sky=mix(haze,mid,1.-exp(-altitude*6.6));
  sky=mix(sky,zenith,smoothstep(.12,.93,altitude));
  vec3 sun=normalize(dusk?vec3(-.97,.213,.269):night?vec3(-.87,.439,-.312):vec3(.96,1.22,1.14));
  float ang=length(sun-d);
  if(night){
    vec2 coord=d.xz/(.05+altitude)*380.;
    vec4 star=texture2D(noiseMap,(floor(coord)+.5)/512.);
    float shine=1.-smoothstep(.025,.393,length(fract(coord)-.5));
    sky+=step(.988,star.r)*shine*(.76+.21*sin(5.*uTime+star.g*27.))*smoothstep(.12,.38,altitude);
    sky+=vec3(.27,.4,.55)*exp(-ang*7.);
  } else {
    sky+=vec3(1.,.84,.57)*exp(-ang*(dusk?3.2:2.5))*(dusk?.43:.25);
    sky+=vec3(1.,.97,.88)*(.68*exp(-ang*17.)+.085*exp(-ang*5.));
  }
  sky=mix(sky,night?vec3(.96,.98,1.):vec3(1.,1.,.89),1.-smoothstep(.014,.016,ang));
  if(altitude>.032){
    // Ray through a thin cloud layer. A warped optical depth and an offset
    // sample in the sunlight direction give each bank a soft shadowed base.
    vec2 uv=d.xz/(altitude+.235)*2.54+vec2(22.5,52.7)+vec2(.009,.002)*uTime;
    float low=billow(.618*uv+vec2(98.,13.));
    uv+=vec2(low,randomField(uv*.46))*.49;
    float mass=billow(uv);
    float detail=billow(uv*4.1+vec2(1.,.02*uTime));
    float density=.72*mass+.23*low+.19*detail-.07;
    float path=billow(uv+normalize(sun.xz)*.19-uv*.022);
    float alpha=smoothstep(.498,.69,density)*smoothstep(.036,.166,altitude);
    float brightness=clamp(.63+(mass-path)*2.27+(detail-.45)*.51,0.,1.);
    vec3 under=night?vec3(.092,.151,.245):dusk?vec3(.61,.42,.528):vec3(.69,.742,.829);
    vec3 lit=night?vec3(.388,.477,.605):dusk?vec3(1.,.865,.693):vec3(1.024,1.01,.984);
    vec3 cloud=mix(under,lit,brightness);
    cloud+=vec3(.124,.114,.098)*(1.-alpha)*exp(-ang*2.6);
    sky=mix(sky,cloud,alpha*(night?.59:.88));
    if(!uFast){
      float wisps=smoothstep(.57,.78,billow(uv*vec2(.82,2.9)+31.));
      sky=mix(sky,lit,wisps*.17*smoothstep(.05,.44,altitude));
    }
  }
  // Correct for the flight altitude using the slope of the view ray.
  // Foothills are closer than the high ridges. Interpolate their apparent
  // height instead of stretching the lowest pixel row down to the terrain.
  float slope=d.y/max(.01,length(d.xz));
  float height=max(2.,cameraPosition.y);
  float u=atan(d.z,d.x)/6.28318530718+.5;
  float basin=4850.+1200.*(randomField(vec2(u*63.,31.))-.5);
  float abovePlain=slope+height/basin;
  float h=max(0.,abovePlain)/(1.+height*.00123);
  if(h<.362){
    vec4 ridge=texture2D(ranges,vec2(u,clamp(h/.36,.002,.998)));
    ridge.rgb/=max(.001,ridge.a);
    float layer=ridge.r;
    float light=ridge.g-.61+(ridge.b-.5)*.164;
    vec3 nearCol=night?vec3(.061,.115,.202):dusk?vec3(.285,.26,.425):vec3(.205,.34,.35);
    vec3 farCol=night?vec3(.187,.255,.395):dusk?vec3(.727,.511,.54):vec3(.428,.547,.675);
    vec3 mountain=mix(nearCol,farCol,layer)+light*vec3(.26,.26,.22)*(1.-layer*.56)*(night?.28:1.);
    float plain=1.-smoothstep(-.17,.39,d.z);
    float mist=.16*exp(-h*41.)+.062+.14*layer+.46*plain;
    mountain=mix(mountain,haze,mist);
    sky=mix(sky,mountain,ridge.a*mix(.97,.64,plain));
    if(abovePlain<.055){
      float land=1.-smoothstep(-.002,.002,abovePlain);
      float range=height/max(.00001,-d.y);
      vec2 parcels=(cameraPosition.xz+min(range,basin)*d.xz)*vec2(.011,.016);
      parcels+=.52*randomField(parcels*.37);
      vec4 crop=texture2D(noiseMap,(floor(parcels)+.5)/512.);
      float leaves=randomField(parcels*9.);
      float copse=randomField(parcels*1.8);
      vec3 field=mix(vec3(.24,.328,.245),vec3(.514,.574,.331),crop.b);
      field+=.115*(leaves-.46)-.099*copse;
      float streets=smoothstep(.935,.998,max(fract(parcels.x),fract(parcels.y)));
      field=mix(field,vec3(.76,.747,.692),streets*.22);
      if(night)field*=vec3(.114,.234,.4);
      float aerial=.63-.21*smoothstep(1360.,3150.,range)+.13*smoothstep(3700.,4800.,range);
      sky=mix(sky,mix(field,uFog,aerial),land);
      sky=settlement(sky,u,slope,4280.,1463.,dusk?1.:0.);
      sky=settlement(sky,u,slope,3180.,1021.,dusk?1.:0.);
      sky=settlement(sky,u,slope,2360.,663.,dusk?1.:0.);
      sky=settlement(sky,u,slope,1830.,498.,dusk?1.:0.);
    }
    // Feather the real, fogged surroundings across the procedural plain.
    // Use view-space depth, including the off-axis rays at wide FOV.
    float viewDepth=height*max(.01,-(mat3(viewMatrix)*d).z)/max(.00001,-d.y);
    opacity=smoothstep(uDistance,1930.,viewDepth);
  }
  sky+=(fract(dot(gl_FragCoord.xy,vec2(.75487767,.56984029)))-.5)*.003;
  gl_FragColor=sRGBTransferEOTF(vec4(clamp(sky,0.,1.),opacity));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
export function createSky(scene){
  environment=scene
  const [noise,ranges]=bake()
  const uniforms={noiseMap:{value:noise},ranges:{value:ranges},uTime:{value:0},uMode:{value:0},uFast:{value:false},uDistance:{value:1640},uFog:{value:new T.Color(0x90a9b9).convertLinearToSRGB()}}
  const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.BackSide,depthWrite:false,transparent:true})
  dome=new T.Mesh(new T.SphereGeometry(1,24,16),mat)
  dome.frustumCulled=false
  dome.renderOrder=-999
  if(window.__DESKTOP__)dome.onBeforeRender=(_renderer,_scene,camera)=>{
    const {quality,detailed,reflection}=camera.userData
    uniforms.uFast.value=!!reflection||(!detailed&&quality<2)
  }
  scene.add(dome)
}
export function updateSky(cam,t,daylight){
  const u=dome.material.uniforms
  if(environment.fog)u.uFog.value.copy(environment.fog.color).convertLinearToSRGB()
  u.uTime.value=t;u.uMode.value=daylight
  u.uDistance.value=1640-495*T.MathUtils.smoothstep(cam.position.y,12,110)
}
