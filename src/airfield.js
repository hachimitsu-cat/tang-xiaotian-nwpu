// Public, non-operational museum displays. Plan units, north = -Z.
// The installation photos, school visit photographs and the updated orthophoto
// agree on the four lawns, diagonal paths, adjacent helicopter and northeast bay.
// The coordinates and bearings below are visual estimates for a walkable game.
export const plane = Object.freeze({x:1193,z:2517,yaw:-1.032})
export const planePoint=(a,b)=>{
  const {x,z,yaw}=plane, c=Math.cos(yaw),s=Math.sin(yaw)
  return [x+c*a+s*b,z-s*a+c*b]
}
export const exhibits=[
  [[1041,2492,8],[1165,2480,6],[1164,2495,7],[1141,2537,10],[1123,2549,14],[1051,2547,9]],
  [[1177,2459,6],[1253,2473,6],[1246,2488,5],[1215,2549,8],[1170,2548,24],[1157,2535,14],[1174,2498,6]],
  [[1060,2560,10],[1120,2561,4],[1080,2633,5],[1070,2626,6]],
  [[1136,2561,4],[1209,2562,7],[1156,2655,6],[1089,2651,7]]
]
export const apronEdge=[[1032,2485],[1162,2471],[1167,2451],[1184,2451],[1269,2468],[1160,2660],[1063,2655],[1044,2562],[978,2559],[978,2545],[1038,2546]]
export function roundEdges(poly,n=7){
 const ps=[]
 for(let i=0;i<poly.length;i++){
   let [x,z,r]=poly[i], [a,b]=poly[(i+poly.length-1)%poly.length], [u,v]=poly[(i+1)%poly.length]
   let d1=Math.min(.48,r/Math.hypot(x-a,z-b)),d2=Math.min(.48,r/Math.hypot(x-u,z-v))
   for(let j=0;j<=n;j++){
     let p=(1-j/n)**2*d1,q=(j/n)**2*d2
     ps.push([x+p*(a-x)+q*(u-x),z+p*(b-z)+q*(v-z)])
   }
 }
 return ps
}
export function galleryGround({slab,box,post,tube,local,set,trees,add,wall}){
 local()
 // Cream concrete and narrow poured slabs. No extra isolated plot on the south.
 set(7)
 slab('#c0bfba',apronEdge,.041,.045)
 const strip=(c,x,z,a,b,w,h,y=.091)=>box(c,(x+a)/2,y,(z+b)/2,w,h,Math.hypot(a-x,b-z),0,Math.atan2(a-x,b-z))
 for(let i=0;i<43;i++){
    const x=984+i*5.55,z=2551+(x-1040)*.025
    strip('#979792',x+.17,z-6.1,x-.17,z+6.1,.037,.009)
 }
 for(let i=0;i<2;i++){
   const d=3.6*i-1.8
   strip('#f5f3ee',1052,2551+d,1217,2555.4+d,.136,.009)
 }
 strip('#f2f3ea',1146,2545,1169,2498,.135,.011)
 strip('#f2f3ea',1169,2498,1172,2462,.135,.011)
 strip('#f2f3ea',1128,2561,1083,2640,.135,.011)
 for(const [id,corners] of exhibits.entries()){
    const edge=roundEdges(corners)
    set(3)
    slab(id===1?'#759544':'#78924a',edge,.087,.036)
    set(7)
    // Cast edge, segmented kerbs and restrained steel stanchions.
    let until=1.1,last=null
    for(let j=0;j<edge.length;j++){
      const [x,z]=edge[j],[a,b]=edge[(j+1)%edge.length],l=Math.hypot(a-x,b-z)
      if(l<.001)continue
      const n=Math.max(1,Math.round(l/2.25))
      for(let k=0;k<n;k++){
        const t=k/n,u=(k+.992)/n
        strip((k+j)%5?'#aba9a1':'#b6b6b1',x+(a-x)*t,z+(b-z)*t,x+(a-x)*u,z+(b-z)*u,.31,.058,.12)
      }
      while(until<=l){
        const u=until/l,xx=x+(a-x)*u,zz=z+(b-z)*u
        const rail=id===1?zz>2490:Math.abs(zz-2555)<13
        if(rail){
          set(2)
          post('#92979a',xx,.829,zz,.061,1.392)
          post('#64686d',xx,.194,zz,.255,.083)
          post('#c2bfc0',xx,1.536,zz,.095,.077)
          if(last&&Math.hypot(last[0]-xx,last[1]-zz)<5.6){
            set(7)
            tube('#972a26',[[last[0],1.41,last[1]],[(last[0]+xx)*.5,1.283,(last[1]+zz)*.5],[xx,1.41,zz]],.044)
          }
        }
        last=rail?[xx,zz]:null;until+=4.96
      }
      until-=l
    }
 }
 // A light wave canopy is visible to the right in the frontal school photo.
 local(1238,0,2529,-.518)
 for(let j=0;j<3;j++){
   let z0=-17+j*11.33
   for(let side of [-1,1]){
     set(2)
     post('#afb0ad',side*3.39,2.35,z0+.05,.136,4.6)
     post('#8f9191',side*3.39,.32,z0+.05,.304,.56)
     const line=[]
     for(let i=0;i<=12;i++)line.push([side*3.46,4.28+1.24*Math.sin(i*Math.PI/12),z0+i*11.33/12])
     tube('#d5d7d8',line,.102)
   }
   set(6)
   for(let i=0;i<12;i++){
     let z=z0+(i+.5)*11.33/12
     let y=4.345+1.24*Math.sin((i+.5)*Math.PI/12)
     let a=-Math.atan(1.24*Math.PI/11.33*Math.cos((i+.5)*Math.PI/12))
     box('#e0e0da',0,y,z,8.71,.087,.949/Math.cos(a),a)
     if(i%4===0)box('#afb6b7',0,y-.132,z,8.05,.18,.151,a)
   }
 }
 local()
 // Trees at the back of the lawns only. Other placement is clipped in world.js.
 for(let i=trees.length-1;i>=0;i--){
   let {x,z}=trees[i]
   if(x>=1021&&x<1258&&z>=2461&&z<2657)trees.splice(i,1)
 }
 for(let i=0;i<19;i++){
   let x=1042+i*10.7,z=2469-(x-1042)*.129+2*Math.sin(i*1.64)
   if(x>1160&&x<1190)continue
   trees.push({x,z,h:7.8+1.98*Math.cos(i*5.324),style:i%4?0:2})
 }
 set(6)
}

