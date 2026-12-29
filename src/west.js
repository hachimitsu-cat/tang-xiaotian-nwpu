// West Teaching Building D. Southwest corner reconstructed from the
// School of Electronics and Information photograph. Back rooms are inferred.
import * as T from 'three'
import {centerDetails} from './real-center.js'
export function west({scene,wall,box,sign,tree,rod}){
 const stone='#9c907f',ledge='#b7aa94',joint='#756b5f',fr='#517986',shade='#203039',cream='#e3ddce'
 const glass=new T.MeshLambertMaterial(),direct=new T.MeshLambertMaterial(),green=new T.MeshLambertMaterial()
 glass.customProgramCacheKey=()=> 'school-wings-glazing'
 direct.customProgramCacheKey=()=> 'teaching-frames'
 green.customProgramCacheKey=()=> 'west-roof-leaves'
 const detailBox=(c,x,y,z,w,h,d,rot=0,m=direct)=>typeof rot==='number'
    ?box(c,x,y,z,w,h,d,rot,0,0,m)
    :box(c,x,y,z,w,h,d,0,0,0,m,rot)
 const detail=centerDetails({box:detailBox,glass,direct})
 const X=911.5,Z=932.5,H=27.6
 // A solid core is behind an 86 cm reveal and a double-height grid.
 // A centred inset leaves both the northern and eastern sash planes
 // in front of the backing. The old east wall concealed all glass there.
 box(stone,949,H*.5,905,72.91,H,52.91)
 wall(949,905,75,55,H+.7)
 const paint=['#34566a','#284756','#365162','#294556','#345268']
 function elevation(i,len){
   let a=i*Math.PI/2,s=Math.sin(a),c=Math.cos(a)
   const u0=[X,X+75,X+75,X][i],v0=[Z,Z,Z-55,Z-55][i]
   const b=(color,q,h,d,w,t,m,mat)=>box(color,u0+q*c+d*s,h,v0-q*s+d*c,w,t,m,a,0,0,mat)
   const band=(l,r,y,t,m=.95,z=-.37,color=stone)=>b(color,(l+r)*.5,y,z,r-l,t,m)
   function solid(l,r,h=H,col=stone){
     band(l,r,h*.5,h,1.28,-.52,col)
     // Narrow vertical terracotta tile joints catch the shadow under the coping.
     for(let u=l+.48;u<r;u+=.482)b('#887d6f',u,h*.5,.127,.017,h,.014)
     for(let y of [4.6,9,13.4,17.9,22.1,26.56])if(y<h)band(l,r,y,.04,.036,.14,'#807666')
   }
   function voidBay(l,r,lo,hi,n,doors=false){
     const w=(r-l)/n,height=hi-lo
     band(l,r,lo+.1,.22,1.49,-.39,ledge)
     band(l,r,hi-.1,.2,1.47,-.52,joint)
     band(l,r,(lo+hi)/2,height,.18,-.83,shade)
     for(let k=0;k<n;k++){
       let u=l+w*k
       b(paint[(k+Math.floor(l+lo))%5],u+w*.5,(lo+hi)*.5,-.727,w-.14,height-.33,.087,glass)
       b('#29434c',u+w*.5,hi-.39,-.666,w-.08,.54,.059,glass)
       if(!doors&&k%3===1)b(fr,u+w*.5,(lo+hi)*.5+.146,-.556,w-.012,.115,.125,direct)
       b(fr,u+.041,(lo+hi)/2,-.658,.115,height,.136)
       if(k%3!==1&&!doors)b('#799698',u+w*.5,hi-height*.66,-.62,w,.051,.053)
       if(doors)b('#b5b9b6',u+.19,lo+1.81,-.39,.097,1.22,.175)
     }
     band(l,r,hi-1.98,.122,.155,-.62,fr)
     if(!doors){
       for(let h of [lo+.59,lo+.99,lo+1.39])band(l,r,h,.059,.064,-.06,'#728992')
       for(let k=0;k<=n;k++)b('#49616c',l+(r-l)*k/n,lo+.771,-.04,.074,1.38,.078)
     }
   }
   band(0,len,1,.67,1.47,-.53,joint)
   band(0,len,H-1.87,3.74,1.34,-.52,stone)
   band(-.16,len+.16,H+.051,.214,1.52,-.56,ledge)
   band(0,len,8.5,1.02,1.27,-.59,cream)
   band(0,len,16.7,1.23,1.27,-.59,cream)
   solid(0,.88);solid(len-.91,len)
   const left=(i===0||i===3)
   if(left){
    const l=i===0?.87:len-2.64
    for(let j=0;j<3;j++)voidBay(l,l+1.77,.12+8.5*j,8+8.05*j,1)
    if(i===0)solid(2.64,9.8)
    else solid(len-9.8,len-2.64)
   }
   let start=i===0?9.8:.9,end=i===3?len-9.8:len-.92,N=i%2===0?8:6,D=(end-start)/N
   for(let k=0;k<N;k++){
     let l=start+D*k,r=l+D,door=i===0&&k>=1&&k<=3
     if(i===0&&k===0){solid(l+3.62,r);r=l+3.62}
     const pier=door?.62:1.13
     for(let j=0;j<3;j++){
       let lo=[.25,9.04,17.26][j],hi=[7.99,16.09,23.88][j]
       if(!door&&j===0){band(l,r,.83,1.64,1.25,-.53,stone);lo=1.64}
       voidBay(l,r-pier,lo,hi,Math.max(2,Math.round((r-pier-l)/1.71)),door&&j===0)
     }
     solid(r-pier,r)
   }
   if(i===0){
    for(let j=0;j<4;j++){
     const letter='教学西楼'[j]
     sign(letter,X+4.64,25.04-2.02*j,Z+.23,1.86,1.91,0,'#554734',null)
     sign(letter,X+4.52,25.16-2.02*j,Z+.255,1.86,1.91,0,'#fbfaf0',null)
    }
    sign('D',X+4.86,16.79,Z+.26,3,3.24,0,'#ffbd48',null,'Georgia')
    sign('座',X+7,16.45,Z+.26,1.94,1.96,0,'#ffc34e',null)
    let L=17.17,R=42.7
    for(const y of [7.7,16.52]){
     band(L,R,y,.84,4.34,1.5,cream);band(L,R,y-.51,.19,4.12,1.53,joint)
     for(let c=L;c<R;c+=2.31)b('#adb2ad',c,y+.06,3.72,.054,.86,.12)
    }
    for(let u of [L+.68,R-.68]){
     b(ledge,u,7.99,2.47,1.15,16.1,1.29)
     b('#acada6',u,.87,2.47,1.32,1.67,1.43)
    }
    for(let j=0;j<4;j++)band(L-1,R+1,.071+j*.135,.143,6.86-j*.73,2.9-.33*j,'#aaa7a0')
    band(18,41.6,5.26,.3,1.1,-.16,fr)
   }
 }
 for(let i=0;i<4;i++)elevation(i,i%2?55:75)
 box('#787b7a',949,H+.074,905,73,.124,53)
 for(const s of [-1,1]){
  box('#c2bbac',949,H+.32,905+27.15*s,75,.63,.49)
  box('#c2bbac',949+37.2*s,H+.32,905,.54,.63,55)
 }
 // New-student aerial, northeast view. Mixed roof beds on a tiled grid
 // with a narrow service walk and a pale blue, raised central cover.
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   const c=['#80824d','#777747','#8a8849','#74774c','#89864e'][(i*3+j*7+2)%5]
   const x=918.656+12.141*i,z=884.911+13.463*j
   detailBox(c,x,H+.183,z,11.793,.126,12.996,0,green)
   detailBox('#b8b4a5',x,H+.227,z+6.553,12.174,.079,.228)
   detailBox('#b0ada0',x+5.922,H+.243,z,.218,.096,13.213)
 }
 box('#aaa598',949.217,H+.281,904.921,3.334,.182,52.711)
 box('#9e9b90',949.235,H+.288,905.757,72.417,.181,2.284)
 box('#4f7581',939.832,H+1.07,904.355,20.871,1.598,11.922)
 detail.lantern(939.832,904.355,H+1.805,20.964,11.926,8,'#4c93ad',.104)
 for(const s of [-1,1]){
   const x=945.807+s*8.162,z=904.604+s*12.083
   detail.fanRack(x,z,H+.34,4)
   for(let k=0;k<3;k++)detailBox('#b3b5ae',x+5.19,H+.914,z-k*.352,.197,.207,7.251)
 }
 box('#b8b3a7',970.781,H+1.611,919.69,6.529,2.664,6.113)
 box('#888d86',970.783,H+2.98,919.69,7.074,.183,6.555)
 detailBox('#5e6669',970.306,H+1.368,922.816,1.792,2.357,.221)
 box('#aaa49b',931.587,H+1.56,917.583,7.741,2.483,4.467)
 box('#797d77',931.587,H+2.884,917.583,7.991,.178,4.753)
 for(let i=0;i<7;i++)detailBox('#505a57',931.587,H+.818+i*.237,919.88,6.789,.116,.188)
 // The east bay carries a pale entrance with circular glazing above the doors.
 // Cut the oculus through the projecting frame to show the actual reveal.
 const q=Math.PI/2
 for(const s of [-1,1]){
   const x=s>0?986.5:911.5,z=s>0?913.6:906
   const front=(c,u,y,v,w,h,d,m)=>detailBox(c,x+s*v,y,z-s*u,w,h,d,s*q,m)
   const width=s>0?13.452:10.388
   for(const side of [-1,1]){
     const dx=(width*.5-1.227)*side
     front(ledge,dx,3.497,2.298,2.454,6.995,4.609)
     wall(x+s*2.298,z-s*dx,4.609,2.454,6.995)
     front(joint,dx,.571,2.276,2.568,1.143,4.796)
   }
   front('#1e3f51',0,3.432,.248,width-4.757,6.824,.187,glass)
   for(let j=-2;j<=2;j++)front('#638492',j*(width-4.975)/5,3.355,.397,.118,6.651,.169)
   for(let j=0;j<3;j++)front(fr,0,2.887+j*1.444,.433,width-4.888,.114,.166)
   front('#a49e90',0,6.957,2.512,width+.317,.359,5.241)
   wall(x+s*2.513,z,5.241,width+.317,7.158,6.777)
   for(let i=-2;i<=2;i++)front('#efe6ce',i*1.16,6.722,2.676,.443,.076,.442)
   for(let j=0;j<3;j++)front('#a4a093',0,.069+j*.131,3.169-j*.34,width+.924,.149,6.538-j*.677)
   if(s<0)continue
   const R=3.054,Y=12.084
   const shape=new T.Shape()
   shape.moveTo(-width/2,-5.04);shape.lineTo(width/2,-5.04)
   shape.lineTo(width/2,5.04);shape.lineTo(-width/2,5.04);shape.closePath()
   const cut=new T.Path();cut.absarc(0,0,R,0,Math.PI*2,true);shape.holes.push(cut)
   const stoneFace=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:3.918,bevelEnabled:false,curveSegments:16}),new T.MeshLambertMaterial({color:'#c7c1b3'}))
   stoneFace.rotation.y=q;stoneFace.position.set(x+.237,Y,z);stoneFace.castShadow=true;stoneFace.receiveShadow=true;scene.add(stoneFace)
   front('#31505c',0,Y,.171,7.784,8.272,.163,glass)
   for(let j=-2;j<=2;j++)for(const flip of [-1,1]){
     const len=2*Math.sqrt(R*R-(j*1.06)**2)
     front('#667b81',flip>0?1.06*j:0,Y+(flip>0?0:1.06*j),.873,flip>0?.112:len,flip>0?len:.112,.143)
   }
   const bezel=new T.Mesh(new T.TorusGeometry(R,.162,6,32),new T.MeshLambertMaterial({color:'#89897f'}))
   bezel.rotation.y=q;bezel.position.set(x+4.137,Y,z);bezel.castShadow=true;scene.add(bezel)
   front('#ded6c5',0,Y+5.117,2.228,width+.335,.203,4.722)
   front('#707577',0,6.017,4.719,9.115,.484,.182)
   wall(x+2.289,z,4.492,width,17.291,7.036)
 }
 // The slim core on the north face projects through the blue window bands.
 box('#adac9e',942.173,10.657,876.632,6.148,21.314,2.129)
 wall(942.173,876.632,6.148,2.129,21.314)
 for(let j=0;j<9;j++)detailBox('#767a72',939.585+j*.644,10.726,875.546,.108,21.421,.131)
 detailBox('#6f655b',942.173,21.452,876.479,6.459,.331,2.663)
 for(const [x,z] of [[912.2,931.7],[985,879]]){
    rod('#495157',[x,H,z],[x,H+4.15,z],.062)
    for(let j of [-1,1]){
     rod('#4e5557',[x-1.55,H+3.48,z+1.55*j],[x+1.55,H+3.48,z-1.55*j],.054)
     rod('#4e5557',[x,H+1.57,z],[x+1.42*j,H+3.48,z-1.42],.048)
    }
 }
 // Tree grates flush with the pavers and welded bicycle stands.
 for(const [x,z]of [[908,930],[912,954],[924,940],[943,940],[961,940],[968,940],[980,951],[895,928],[955,966]]){
  box('#494338',x,.032,z,3.62,.067,3.62)
  for(let j of [-1,1]){
   box('#bab9b2',x+1.94*j,.12,z,.247,.26,4.14)
   box('#bab9b2',x,.12,z+j*1.94,3.63,.26,.247)
   for(let k=0;k<15;k++){
    box('#424a49',x+1.23*j,.098,z+(k-7)*.231,1.148,.085,.135)
    box('#424a49',x+(k-7)*.082,.108,z+1.23*j,.053,.082,1.129)
   }
  }
 }
 for(const [x,n]of [[911,13],[943,19],[966,9]])for(let i=0;i<n;i++){
   const X=x+i*1.32
   for(let k of [-1,1]){
    rod('#707c82',[X,.08,936.2+k*.51],[X,1.11,936.2+k*.36],.071)
    box('#868989',X,.066,936.2+k*.51,.31,.12,.36)
   }
   rod('#797f84',[X,1.11,935.84],[X,1.11,936.56],.071)
   box('#cfccbb',X,.015,938.3,1.268,.033,.084)
 }
 for(const x of [928.74,953.73]){
   for(let j=0;j<4;j++){
     rod('#767777',[x-.37,.05,937.64-j*.42],[x-.37,1.26+j*.149,937.64-j*.42],.076)
   }
   rod('#606a6d',[x-.37,1.26,937.64],[x-.37,1.712,936.38],.106)
 }
 for(let i=0;i<3;i++){
   const u=936.12+i*1.91
   for(let s of [-1,1]){
    let x=u+s*.213
    rod('#bdc0bd',[x,1.38,932.23],[x,3.06,932.23],.102)
    for(let y of [1.51,2.93])rod('#878e8e',[x,y,932.23],[x,y,931.86],.09)
   }
 }
 for(let [x,z,h]of [[908,930,16],[912,954,11],[924,940,13],[943,940,14],[961,940,12],[968,940,18],[980,951,13],[895,928,16],[955,966,17]])tree(x,z,h,0)
}
