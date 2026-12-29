// 军工素质教育实践中心：以校方实景的三角折板、入口整片玻璃、
// 绿化屋面和四片不等大的折线翼馆为依据。步行主轴贯通玻璃门厅。
import * as T from 'three'
export function gallery({root,local,box,post,slab,label,contact,wall,set}){
 const pi=Math.PI,ivory='#e5e8e7',white='#f0f0ec',zinc='#8da0ab',edge='#c5cdd0',
       dark='#303f49',glass='#31505c',frame='#77878e'
 const axis=x=>2544.34+(x-824)*.031
 const P=(x,v)=>[x,axis(x)+v]
 const path=ps=>ps.map(([x,v])=>P(x,v))
 const move=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 function bar(a,b,y,h,d,c,finish=2){
   const [x0,z0]=a,[x1,z1]=b
   set(finish)
   box(c,(x0+x1)/2,y,(z0+z1)/2,Math.hypot(x1-x0,z1-z0)+.032,h,d,0,-Math.atan2(z1-z0,x1-x0))
 }
 function trim(ps,y,h,d,c){
   for(let i=0;i<ps.length;i++)bar(ps[i],ps[(i+1)%ps.length],y,h,d,c)
 }
 function curtain(a,b,lo,hi,n=6,m=4){
   const h=hi-lo
   bar(a,b,(lo+hi)/2,h,.248,glass,1)
   for(let i=0;i<=n;i++){
     const [x,z]=move(a,b,i/n)
     set(2);box('#8d9fa8',x,(lo+hi)/2,z,.127,h,.363)
   }
   for(let i=1;i<m;i++)bar(a,b,lo+h*i/m,.121,.381,frame)
 }
 // Side faces are physically folded, not drawn on a flat wall. Offset UVs
 // retain the diagonal rows of holes on the perforated aluminium screens.
 const pos=[],col=[],uv=[]
 function triangle(a,b,c,tone,side=0){
   const C=new T.Color(tone),k=1.09
   for(const [x,y,z,t]of[a,b,c]){
     pos.push(x,y,z);col.push(C.r,C.g,C.b)
     uv.push(t*k+side,y*k)
   }
 }
 function skin(a,b,h,normal,spacing=2.73){
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(L/spacing)),w=L/n
   const dx=normal*(b[1]-a[1])/L,dz=normal*(a[0]-b[0])/L
   function at(i,y,v){
     let [x,z]=move(a,b,i/n)
     return [x+dx*v,y,z+dz*v,i*w]
   }
   for(let i=0;i<n;i++){
     // The near arris changes side from top to bottom.
     const A=at(i,.39,.17),B=at(i+1,.39,.17),C=at(i+1,h,.17),D=at(i,h,.17)
     const E=at(i+.076,.39,1.19),F=at(i+.91,h,1.19)
     triangle(A,E,D,'#748897');triangle(E,F,D,'#d3dcde')
     triangle(E,B,F,'#a7b5bc');triangle(B,C,F,'#70818b')
     triangle(D,F,C,ivory);triangle(A,B,E,frame)
   }
   bar(a,b,.232,.429,.452,dark)
   for(let j=1;j<4;j++){
     const [x0,y0,z0]=at(0,h*j/4,.283),[x1,,z1]=at(n,h*j/4,.283)
     bar([x0,z0],[x1,z1],y0,.067,.159,zinc)
   }
 }
 function closeSkin(){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=128
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#fafaf9';ctx.fillRect(0,0,128,128)
   for(let i=0;i<10;i++)for(let j=0;j<10;j++){
     ctx.beginPath();ctx.fillStyle='#788791'
     ctx.arc((j+.25+(i%2)*.5)*12.8,(i+.5)*12.8,2.897,0,pi*2)
     ctx.fill()
   }
   const map=new T.CanvasTexture(canvas)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.computeVertexNormals()
   const m=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.46,metalness:.19})
   m.customProgramCacheKey=()=> 'gallery-frames'
   const mesh=new T.Mesh(g,m)
   mesh.name='实践中心 · 折面穿孔铝板';mesh.receiveShadow=true;mesh.castShadow=true
   root.add(mesh)
 }
 function footprint(ps,h,lo=0){
   // Follow the acute wing tips with short slices instead of an enclosing box.
   const ys=ps.map(p=>p[1]),min=Math.min(...ys),max=Math.max(...ys),n=Math.ceil((max-min)/3.4),d=(max-min)/n
   for(let j=0;j<n;j++){
     const z=min+d*(j+.5),xs=[]
     for(let i=0;i<ps.length;i++){
       const [x0,z0]=ps[i],[x1,z1]=ps[(i+1)%ps.length]
       if((z0<=z)!==(z1<=z))xs.push(x0+(x1-x0)*(z-z0)/(z1-z0))
     }
     xs.sort((a,b)=>a-b)
     for(let k=0;k+1<xs.length;k+=2)wall((xs[k]+xs[k+1])/2,z,xs[k+1]-xs[k]+.63,d+.073,h,lo)
   }
 }
 local()
 set(7)
 // Only the building's own forecourt. Open-air aprons start at x=1039.
 slab('#d0ceca',path([[821,-8.6],[1039,-8.6],[1039,8.6],[821,8.6]]),.021,.064)
 for(let i=0;i<36;i++){
   const x=823.6+i*6.063
   bar(P(x,-8.52),P(x,8.52),.088,.012,.032,'#9f9c96',7)
 }
 // Roofs are not mirror copies. The north-west roof is almost entirely
 // planted, while the south-west one includes the large silver plant deck.
 const roofs=[
   {s:-1,e:false,h:15.27,ps:[[850,-73],[899,-57],[949,-36],[948,-15],[877,-13]]},
   {s:1,e:false,h:15.27,ps:[[827,81],[883,75],[936,65],[947,34],[939,15],[858,16]]},
   {s:-1,e:true,h:17.62,ps:[[970,-20],[989,-49],[1031,-40],[1035,-14],[982,-14]]},
   {s:1,e:true,h:17.62,ps:[[974,24],[987,14],[1040,14],[1058,84],[979,65],[968,42]]}
 ]
 for(const {ps,h,e,s}of roofs){
   const pts=path(ps)
   set(2);slab('#aab7bf',pts,.018,h);footprint(pts,h+1.348)
   const cen=pts.reduce(([x,z],[X,Z])=>[x+X/pts.length,z+Z/pts.length],[0,0])
   const out=pts.map(p=>move(cen,p,e?1.06:1.035))
   const inset=pts.map(p=>move(cen,p,.938))
   set(2);slab('#8c9ca4',out,h,.531);slab(ivory,out,h+.529,.711)
   trim(out,h+1.25,.334,.415,white)
   trim(pts,h+1.33,.342,.164,zinc)
   set(e?2:5);slab(e?'#d3dadd':'#758258',inset,h+1.247,.138)
   trim(inset,h+1.454,.278,.424,'#c6c9c3')
   for(let i=0;i<pts.length;i++){
     const a=pts[i],b=pts[(i+1)%pts.length]
     const mid=move(a,b,.5),outward=(mid[0]-cen[0])*(b[1]-a[1])-(mid[1]-cen[1])*(b[0]-a[0])
     const inner=Math.max(Math.abs(a[1]-axis(a[0])),Math.abs(b[1]-axis(b[0])))<26
     if(inner){
       // Long garden-facing clerestory, behind the roof edge.
       const dx=(b[1]-a[1]),dz=(a[0]-b[0]),k=Math.sign(outward)*.237/Math.hypot(dx,dz)
       const shift=p=>[p[0]+dx*k,p[1]+dz*k]
       curtain(shift(a),shift(b),2.268,h-.983,Math.ceil(Math.hypot(dx,dz)/3.24),3)
       bar(shift(a),shift(b),h-.779,.685,1.39,edge)
     }else skin(a,b,h,Math.sign(outward),e?2.39:2.749)
   }
   if(e){
     // Narrow standing seams calculated by slicing the actual roof polygon.
     for(let x=980;x<1056;x+=2.931){
       const zs=[]
       for(let j=0;j<inset.length;j++){
         const [x0,z0]=inset[j],[x1,z1]=inset[(j+1)%inset.length]
         if((x0<x)!==(x1<x))zs.push(z0+(z1-z0)*(x-x0)/(x1-x0))
       }
       if(zs.length===2)box('#b1bcc3',x,h+1.422,(zs[0]+zs[1])/2,.075,.092,Math.abs(zs[1]-zs[0]))
     }
   }else{
     const strip=path(s<0?[[873,-51],[893,-44],[934,-27],[938,-19],[882,-19]]:[[859,58],[882,57],[919,53],[930,38],[918,25],[871,28]])
     trim(strip,h+1.468,.115,1.138,'#c4bdb0')
     if(s>0){
       set(2);slab('#c8d0d2',path([[883,63],[934,57],[939,39],[887,37]]),h+1.47,.304)
       for(let k=0;k<5;k++){
         let x=900+3.116*k,z=axis(x)+47.23
         box('#9eaeb5',x,h+2.393,z,2.292,1.307,5.212)
         for(let r of [-1,1])post('#556971',x,h+3.121,z+r*1.15,.852,.22)
       }
     }
   }
 }
 closeSkin()
 // Six-sided light well and glazed bridge arms. The open centre exposes the
 // sky rather than filling the courtyard with a single solid roof slab.
 const ring=path([[935,0],[947,-20.45],[970.7,-20.45],[982.6,0],[970.7,20.45],[947,20.45]])
 const inner=ring.map(p=>move(P(958.86,0),p,.667))
 const outer=ring.map(p=>move(P(958.86,0),p,1.135))
 for(let i=0;i<6;i++){
   const j=(i+1)%6
   const roof=[outer[i],outer[j],inner[j],inner[i]]
   const support=[ring[i],ring[j],inner[j],inner[i]]
   set(2);slab(ivory,roof,15.431,1.026);slab('#b7c3c7',roof,16.459,.261)
   slab('#9daead',support,7.696,.679)
   curtain(ring[i],ring[j],8.306,15.731,7,3)
   curtain(inner[i],inner[j],8.324,15.39,6,2)
   footprint(support,16.81,7.685)
   const [x,z]=move(inner[i],outer[i],.51)
   if(Math.abs(z-axis(x))>10.46){
     post('#afbdc0',x,3.867,z,.736,7.746)
     wall(x,z,1.44,1.44,7.796)
   }
 }
 trim(inner,16.929,.683,.37,edge);trim(outer,16.923,.521,.614,ivory)
 for(let s of [-1,1]){
   const a=P(933,s*32.33),b=P(983.69,s*30.418),c=P(983.3,s*16),d=P(935.29,s*16.62)
   set(2);slab(white,[a,b,c,d],15.455,1.038);slab('#b5c0c4',[a,b,c,d],16.499,.197)
   curtain(a,b,.17,15.519,16,4)
   curtain(c,d,.17,15.519,16,4)
   footprint([a,b,c,d],16.65)
 }
 // Deep opening behind the folded eastern fascia.
 const south=1040,north=1035,gate=1028.47,Z=axis(gate)
 const roof=path([[1009,-17],[1035,-18],[1042,18],[1009,17]])
 set(2);slab('#b8c5ca',roof,17.59,.58);slab(ivory,roof,18.16,.76)
 trim(roof,18.984,.245,.28,white)
 const canopy=path([[1022,-43],[1037,-47],[1045,21],[1064,91],[1048,84],[1030,18]])
 set(2);slab('#8c9da5',canopy,17.718,.42);slab('#d6dddd',canopy,18.143,.973)
 trim(canopy,19.124,.172,.311,white)
 const portal=path([[1012,-15.27],[gate,-15.27],[gate,15.27],[1012,15.27]])
 set(1);slab('#223942',portal,8.36,9.487)
 set(2);slab('#adb9bc',portal,8.014,.44)
 footprint(portal,18.99,7.998)
 curtain([gate+.21,Z-15.55],[gate+.21,Z+15.55],8.369,17.797,15,4)
 curtain([1011.83,Z+15.71],[1011.83,Z-15.71],8.373,17.771,15,4)
 for(let s of [-1,1]){
   const x=s>0?south:north
   const zz=Z+s*14.139
   bar([gate,zz],[x,zz],13.189,9.028,.929,'#8598a0')
   const mid=Z+s*11.834
   set(1);box('#203d46',1020.19,4.18,mid,16.31,8.37,6.926)
   wall(1020.19,mid,16.31,6.926,8.448)
   set(2);box(edge,1031.868,4.846,mid,7.982,.291,7.199)
   box('#324a57',1031.868,5.033,mid,7.927,.092,7.184)
   for(let k=-2;k<=2;k++){
     const z=mid+k*1.398
     set(1);box(k%2?'#4c6976':'#284c5e',gate+.176,2.371,z,.224,4.524,1.326)
     set(2);box('#aab8ba',gate+.308,2.371,z-.668,.127,4.53,.079)
     box('#849596',gate+.323,3.583,z,.082,.087,1.409)
     post('#e1e2db',gate+.441,1.775,z+.437,.049,1.115)
   }
   for(let j=-1;j<=1;j+=2)post('#b1c1c4',1034.735,2.325,mid+j*3.15,.131,4.658)
   for(let k=0;k<=5;k++){
     let x=1013.094+k*2.679,z=Z+s*6.715
     box('#506069',x,7.981,z,1.172,.104,.358)
     box('#f7eccd',x,7.93,z,1.038,.067,.294)
   }
   contact(1031.08,mid,15.173,8.541,.42)
 }
 // Lettering is kept on the glazed lintel. Avoid an invented English subtitle.
 label('军 工 素 质 教 育 实 践 中 心',gate+.579,14.232,Z,26.788,2.238,pi*.5,ivory,'',true)
 set(2)
}
