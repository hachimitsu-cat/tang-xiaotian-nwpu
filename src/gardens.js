import {plantSprig} from './trees.js'
// Small-scale planting shared by the roundabout, divided roads and college plaza.
// Irregular cores, leaf clusters and the visible edge of the foliage take light in 3D.
import * as T from 'three'
import {textures} from './surfaces.js'
let seed=43251
const u=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296,pi=Math.PI
export function gardens({add,rod}){
 const crown=new T.IcosahedronGeometry(.5,2),stone=new T.IcosahedronGeometry(.5,2)
 // Perturb coincident vertices identically so the stones stay watertight.
 for(let geom of [stone,crown]){
  const p=geom.attributes.position
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   let n=Math.sin(9*x+8*z+5*y)*.057+Math.cos(27*z-17*x+23*y)*.047
   if(geom===stone)n+=.165*Math.cos(4*y-5*z)+.12*Math.sin(8*x+3*y+6*z)
   const q=v=>Math.sign(v)*.5*Math.pow(2*Math.abs(v),geom===stone?.755:.838)*(1+n)
   p.setXYZ(i,q(x),q(y),q(z))
  }
  geom.computeVertexNormals()
 }
 const surface=new T.MeshLambertMaterial()
 const needles=new T.MeshLambertMaterial({map:plantSprig(3),alphaTest:.23,side:T.DoubleSide})
 const panel=new T.PlaneGeometry(1,1)
 const grit=new T.MeshLambertMaterial()
 grit.customProgramCacheKey=()=> 'granite-boulders'
 grit.onBeforeCompile=s=>{
   s.uniforms.matter={value:textures.masonry};s.uniforms.pebbles={value:textures.cracks}
   s.vertexShader='varying vec3 pt; varying float vert;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     pt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vert=position.y+.5;`)
   s.fragmentShader='uniform sampler2D matter,pebbles;varying vec3 pt;varying float vert;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 p=vec2(pt.x+pt.y*.37,pt.z-pt.y*.77);
     float g=texture2D(matter,p/.8).g;
     float v=texture2D(pebbles,p*vec2(.48,1.68)).g;
     float m=texture2D(pebbles,p.yx*.64).g;
     float l=texture2D(matter,p*4.).r;
     float k=fract(36.32*fract(dot(floor(p*225.),vec2(.24439,.81573))));
     float occl=smoothstep(.217,.94,vert);
     diffuseColor.rgb*=mix(.42,1.21,occl)*(.4+g*1.44)*clamp(.39+v*2.6,.26,1.45)*clamp(.61+m*2.25,.38,1.45)*clamp(.32+l*1.11+.39*k,.2,1.8);`)
 }
 surface.customProgramCacheKey=()=> 'ornamental-foliage'
 surface.onBeforeCompile=s=>{
  s.uniforms.leaves={value:textures.grass};s.uniforms.rockTex={value:textures.masonry}
  s.vertexShader='varying vec3 posM;varying float depthY;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   posM=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;depthY=position.y+.5;`)
  s.fragmentShader='uniform sampler2D leaves,rockTex;varying vec3 posM; varying float depthY;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 uvG=vec2(posM.x+.77*posM.z,posM.y+.66*posM.z);
    float grass=texture2D(leaves,uvG/1.34).g;
    float smoothGrain=texture2D(rockTex,uvG/2.67).r;
    float heightTint=smoothstep(0.,1.,depthY);
    bool rock=diffuseColor.r>.23&&diffuseColor.b>.15;
    diffuseColor.rgb*=rock?(.6+smoothGrain*.98)*(.45+heightTint*.72):
       (.28+.93*heightTint)*(.18+grass*1.97)*(.58+1.2*smoothGrain);
  `)
 }
 const shrub=(x,y,z,w,h,d,color='#6e8b39',angle=0)=>{
  add(crown,color,x,y,z,w,h,d,angle,0,0,surface)
 }
 const rock=(x,z,w,h,d,a=0)=>add(stone,'#c9c8be',x,.15+h*.26,z,w,h,d,a,.08-u()*.16,.22-u()*.44,grit)
 function pine(x,z,f=1){
   let point=(dx,y,dz)=>[x+f*dx,.16+y*f,z+f*dz]
   let v=point(0,0,0)
   for(let j=0;j<6;j++){
    const h=.85+j*.764,a=j*2.436+x,dx=Math.sin(a)*.22,dz=Math.cos(a)*.26
    const p=point(dx,h,dz)
    rod('#635444',v,p,(.3-j*.034)*f);v=p
    for(let k=0;k<3;k++){
      const b=a+k*2.0944,r=(1.91-.28*j)*(.62+u()*.53)
      const l=point(Math.sin(b)*r,h+.39+u()*.29,Math.cos(b)*r)
      rod('#5b4833',p,l,(.104-.008*j)*f)
      const scale=f*(1.15-j*.095)
      shrub(l[0],l[1],l[2],scale*1.75,.41*f,scale*1.72,'#345234',a)
      for(let i=0;i<8;i++){
        const alpha=pi*i*.25+u()*.73
        add(panel,'#f4ffef',l[0]+.53*scale*Math.sin(alpha),l[1]+f*(u()*.265-.047),l[2]+.51*scale*Math.cos(alpha),
         scale*(1.87+u()*.81),f*(.89+.42*u()),1,alpha,1.065-u()*.91,u()*.44-.24,needles)
      }
    }
   }
 }
 function island(x,z){
   for(let i=0;i<7;i++){
    let d=i===0?0:3.22,a=i*pi/3,px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d
    shrub(px,.615,pz,4.9,1.3,4.9,'#688438')
    for(let k=0;k<12;k++)shrub(px+1.89*Math.cos(k*pi/6),.68+u()*.15,pz+1.89*Math.sin(k*pi/6),1.18+u()*.31,.99,1.31,'#77983f',k)
   }
 }
 return {shrub,rock,pine,island}
}
