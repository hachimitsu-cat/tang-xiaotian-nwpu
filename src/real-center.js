import * as T from 'three'

// Shared details, in each hall's own coordinates. Roof heights are the tops
// of the structural slabs, not the copings. All pieces go through the site's
// instance batches so distant buildings retain the long bands but shed trim.
export function centerDetails({box,glass,direct}){
 const pi=Math.PI
 const X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1)
 const rot=(v,a)=>new T.Quaternion().setFromAxisAngle(v,a)
 const seam='#97988f',silver='#98a19e',slate='#646b6d',gasket='#3d484e'
 function lantern(x,z,h,w,d,n=6,color='#669199',rise=.217){
   // Two pitched glazed panes share a ridge. Crossbars are laid along
   // the slopes, avoiding the flat painted-blue roof patch seen from above.
   const a=Math.atan(rise),run=d*.5,mid=h+.398+run*rise*.5
   const slope=run/Math.cos(a)
   box('#696e70',x,h+.186,z,w+.568,.398,d+.546,0,direct)
   for(const s of [-1,1]){
     const q=rot(X,s*a)
     box(color,x,mid,z+s*d*.25,w,.166,slope,q,glass)
     box(silver,x,h+.448,z+s*run,w+.139,.224,.204,0,direct)
     for(let k=0;k<=n;k++){
       box(k===0||k===n?seam:silver,x+w*(k/n-.5),mid+.132,z+s*d*.25,.146,.183,slope+.079,q,direct)
     }
     box('#859b9b',x,mid+.134,z+s*d*.25,w,.139,.117,0,direct)
     // Lapped panels close the triangular space below a large ridge.
     for(let j=0;j<3;j++)box('#6d7878',x+s*(w*.5-.067),h+.412+rise*run*(j+.5)/6,z,.179,rise*run*(j+1)/3,d*(.826-j*.33),0,direct)
   }
   box('#b0b2a8',x,mid+run*rise*.5+.12,z,w+.136,.162,.262,0,direct)
 }
 function solar(x,z,h,w,d,n=8,rows=2,axis='x'){
   const along=axis==='x',pitch=w/n,run=d/rows,a=.177
   const tilt=rot(along?X:Z,along?a:-a)
   for(let j=0;j<rows;j++){
     const dz=(j+.5-rows*.5)*run
     const B=(c,u,v,t,width,height,depth,angle=0)=>box(c,x+(along?u:dz+t),h+v,z+(along?dz+t:u),along?width:depth,height,along?depth:width,angle,direct)
     B('#545859',0,.247,0,w+.17,.362,run-.14)
     B('#374954',0,.574,0,w,.126,run-.168,tilt)
     for(let k=0;k<=n;k++) B('#7a8583',w*(k/n-.5),.681,0,.061,.092,run-.113,tilt)
     for(let k of [-1,0,1])B('#65777b',0,.676-k*(run-.168)*.087,k*(run-.168)*.491,w+.025,.079,.061)
   }
 }
 function fanRack(x,z,h,n=3,along=true){
   const width=n*2.843+.213
   box('#686b67',x,h+.221,z,along?width:2.253,.413,along?2.253:width,0,direct)
   for(let j=0;j<n;j++){
      const u=2.84*(j+.5-n/2),X=x+(along?u:0),Z=z+(along?0:u)
      box('#b8b7aa',X,h+.888,Z,along?2.619:2.016,1.317,along?2.016:2.619,0,direct)
      box(slate,X,h+1.567,Z,1.781,.083,1.774,0,direct)
      for(let i=-2;i<=2;i++)box('#91938d',X+i*.332,h+1.617,Z,.116,.084,1.628,0,direct)
      for(let i=0;i<4;i++)box('#838580',X+(along?0:1.019),h+.588+i*.212,Z+(along?1.019:0),along?2.265:.123,.09,along?.123:2.265,0,direct)
   }
 }
 function ac(F,x,y,w=1.931,t=.314){
   F('#797c77',x,y,t+.294,w,1.022,.625,direct)
   F('#445256',x,y,t+.636,w-.09,.898,.085,direct)
   for(let j=0;j<4;j++)F('#8d999a',x,y+.208*(j-1.5),t+.715,w-.115,.061,.135,direct)
   F('#b5b4a9',x,y+.562,t+.334,w+.071,.109,.771,direct)
 }
 function facade(F,len,n,levels,o={}){
   const {x=0,base=0,step=4.61,air=0,depth=.571,infill='#979389',color='#334553',wide=.672,divider=1}=o
   const pitch=len/n,span=pitch*wide,ht=step*.617
   for(let j=0;j<=n;j++){
     const c=x+pitch*(j-n*.5)
     F(infill,c,base+levels*step/2,depth/2,pitch-span,step*levels,depth)
     if(j%4===2)F(slate,c,base+levels*step*.5,depth,.069,step*levels,.088,direct)
   }
   for(let k=0;k<levels;k++){
     const y=base+(k+.566)*step
     F(infill,x,y-step*.434,depth*.501,len,step*.274,depth)
     F(infill,x,y+step*.369,depth*.501,len,step*.131,depth)
     for(let i=0;i<n;i++){
       const u=x+(i+.5-n/2)*pitch
       const tone=.568+.762*((47*i+17*k+3*i*k)%67)/67
       F(new T.Color(color).multiplyScalar(tone),u,y,.068,span+.011,ht+.044,.109,glass)
       if(divider)F(gasket,u,y,.166,.092,ht,.114,direct)
       F('#4c5c62',u,y+.242*ht,.174,span,.089,.139,direct)
       F('#a5a299',u,y-ht*.5-.041,depth+.032,span+.193,.129,.245,direct)
       if(air&&k>0&&(i+1)%air===0)ac(F,u,y-ht*.55,Math.min(span-.053,2.177),depth)
     }
   }
 }
 function screens(F,x,y,w,h,depth=.326,n=6){
   F('#4d5554',x,y,depth,w,h,.123,direct)
   for(let i=0;i<n;i++)F('#929b9c',x,y+h*((i+.5)/n-.5),depth+.149,w+.031,.268*h/n,.219,direct)
   for(const s of [-1,1])F('#7b7c76',x+w*.496*s,y,depth+.16,.133,h+.08,.212,direct)
 }
 return {lantern,solar,fanRack,ac,facade,screens}
}
