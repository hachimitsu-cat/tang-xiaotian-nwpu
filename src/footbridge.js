import {boxwood,tuftGeometry} from './hedge.js'
// Qizhen Lake pedestrian crossings. The southern of the two is the red
// steel bridge in the maintenance portfolio (2025, article 112058).
// Width and fence spacing are modelled estimates from pedestrians and rails.
export function footbridge({box,rod,wall,trees,stone,add}){
 const leaves=boxwood(),spray=tuftGeometry()
 const ax=1101,az=903,bx=1123,bz=898.5,L=Math.hypot(bx-ax,bz-az)
 const yaw=Math.atan2(az-bz,bx-ax),c=Math.cos(yaw),s=Math.sin(yaw)
 const at=(d,h,v)=>[ax+c*d+v*s,h,az-s*d+v*c]
 const part=(col,d,y,v,l,h,w)=>box(col,...at(d,y,v),l,h,w,yaw)
 const post='#344141',cap='#505151'
 part('#685953',L*.5,.087,0,L,.216,4.94)
 part('#d65547',L*.5,.199,0,L+.09,.036,4.879)
 for(let sign of [-1,1]){
    const v=2.378*sign
    part('#444446',L*.5,.047,v,L+.19,.35,.15)
    part('#853726',L*.5,.202,v,L+.05,.036,.22)
    for(let i=0;i<=8;i++){
       const d=i*L/8
       part(post,d,.984,v,.151,1.577,.158)
       part('#292d2d',d,.237,v,.307,.08,.325)
       part(cap,d,1.751,v,.178,.126,.185)
       const [x,,z]=at(d,0,v);wall(x,z,.173,.173,1.807)
       for(let u of [-.092,.092])for(let b of [-.107,.107])
          part('#888c85',d+u,.281,v+b,.04,.02,.04)
    }
    rod(post,at(-.047,1.797,v),at(L+.047,1.797,v),.089)
    for(let k=0;k<5;k++)rod('#9e9a89',at(.011,.493+k*.219,v),at(L-.011,.493+k*.219,v),.0123)
    for(let b of [-.137,L+.137])part('#d0c6b4',b,.174,v,.261,.149,.28)
    // Separate stems and leaf clusters give the hedge a transparent underside.
    const rnd=k=>.5+.5*Math.sin(k*31.773+sign*4.19)
    for(let i=0;i<26;i++){
       const d=L+.32+i*.224,h=.786+.038*Math.sin(i*.44),v=sign*(3.526+.085*rnd(i))
       const start=at(d,.035,v)
       for(let j=0;j<3;j++){
         const t=3*i+j
         const u=v+(j-1)*.253-.12+.229*rnd(11*t),k=d+.173*rnd(19*t)
         rod('#554b37',start,at(k,h-.16,u),.031+.014*rnd(6*t))
         // Solid branch core is deliberately smaller than the crown.
         add(stone,j===1?'#29351c':'#344524',...at(k,h*.61,u),.298,h*.43,.345,t*.852)
         for(let q=0;q<3;q++){
           const s=3*t+q+5,b=rnd(5*s)
           const py=q===2?h*.91+.038*b:h*.682+.041*b
           const x=k-.068+.136*rnd(3*s),z=u+(j-1)*.052-.129+.258*rnd(11*s)
           add(spray,q===2?'#fffae7':'#d8dfc9',...at(x,py,z),.517+.37*b,.544+.198*rnd(2*s),.69,yaw+.17*t+q*1.27,q===2?-1.32:.3*rnd(s),.267*(rnd(2*s)-.5),leaves)
         }
       }
    }
 }
 // Land-side block-paving and the slim coping on both abutments.
 for(let d of [0,L]){
    part('#cbc6b5',d,.199,0,.175,.038,4.78)
    part(post,d,.056,0,.134,.093,4.97)
 }
 for(const [x,z,h]of [[1092.6,894.3,15.73],[1095.2,911,16.33],[1081,899.6,18.3],[1080,914.9,15.91],[1091,914.6,17.8],[1079,893.6,15.9],[1093,922.3,18],[1081,918.7,13.4],[1096,882.9,16.2],[1138.33,914.43,15.43],[1134.1,883.7,16],[1122.2,873.6,17.8]]){
   if(trees.some(t=>(t.x-x)**2+(t.z-z)**2<11.56))continue
   trees.push({x,z,h,style:4})
 }
 // Narrow, light-coloured northern crossing. Rail design isn't resolved.
 const d=Math.hypot(23,1.5),a=Math.atan2(1.5,23)
 for(let i=0;i<18;i++){
    const t=(i+.5)/18
    box(i%2?'#a5a6a0':'#a6a69d',1083+23*t,.151,782-1.5*t,d/18-.016,.109,3.48,a)
 }
}
