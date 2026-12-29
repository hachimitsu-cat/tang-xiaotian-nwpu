// The open foreground, sloping sides, stone revetment and the mixed stands
// flanking the southern inlet are visible in the ground and aerial photos.
// No additional footbridge or island is inferred from the tourist map.
export function qizhenBank({polygon,trees,box,add,stone,near,roads,contains}){
 let seed=20111017
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const range=(a,b)=>a+(b-a)*random()
 const color=['#898475','#aaa590','#817e70','#b6af9c','#959286','#67685e','#998f83']
 const colorOf=()=>color[Math.floor(random()*color.length)]
 const space=(x,z,pad)=>!roads.some(r=>near(r,x,z,pad))
 for(let i=0;i<polygon.length;i+=2){
    const ax=polygon[i],az=polygon[i+1],bx=polygon[(i+2)%polygon.length],bz=polygon[(i+3)%polygon.length]
    if(Math.max(az,bz)<964)continue
    const length=Math.hypot(bx-ax,bz-az),angle=Math.atan2(bx-ax,bz-az),dx=(bx-ax)/length,dz=(bz-az)/length
    // The reading-room side has its own travertine retaining wall.
    const inner=ax>=1105&&ax<=1237&&az>=1173&&az<=1305&&bx<=1237
    if(inner)continue
    const n=Math.ceil(length/2.1)
    for(let j=0;j<n;j++){
      const t=(j+.5)*length/n,x=ax+t*dx,z=az+t*dz
      if(!space(x,z,.58)||x>1225&&z>1198&&z<1234)continue
      const urban=z<1300
      if(urban){
        box('#756f65',x,.11,z,.95,.395,length/n+.096,angle)
        box(colorOf(),x,.338,z,1.085,.143,length/n-.014,angle)
      }else{
        box('#7e7969',x,.041,z,1.56,.321,length/n+.125,angle)
        for(let k=0;k<3;k++){
          const h=range(.18,.45),v=range(-.58,.64),u=range(-.87,.87)
          add(stone,colorOf(),x+v*dz+u*dx,.071,z-v*dx+u*dz,range(.43,.79),h,range(.48,.87),angle+range(-1.,1.),range(-.32,.32))
        }
      }
    }
 }
 function tree(x,z,h,style=0,buffer=5.5){
   if(!space(x,z,1.58)||contains(x,z,polygon)||trees.some(t=>(t.x-x)**2+(t.z-z)**2<buffer**2))return
   if(x>=1105&&x<=1235&&z>1171&&z<1306)return
   trees.push({x,z,h,style})
 }
 // Keep the window between the willows open from the south bank.
 for(const [x,z]of [[1119,1349],[1134,1358],[1153,1378],[1175,1401],[1191,1428],[1239,1372],[1251,1354],[1246,1334],[1250,1315],[1264,1289],[1281,1257],[1281,1243],[1279,1159],[1254,1136]]){
    tree(x,z,range(12,19),4,4.5)
 }
 for(const [x,z,w,d] of [[1073,1360,57,41],[1150,1397,53,58],[1267,1336,49,67],[1304,1317,47,69],[1272,1137,47,43],[1110,985,29,62]]){
    for(let i=0;i<45;i++){
       const X=x+range(-.5,.5)*w,Z=z+range(-.5,.5)*d
       const tall=random()>.45
       tree(X,Z,tall?range(10,23):range(4,9),random()<.28?3:random()<.36?2:0,tall?6.2:4.17)
    }
 }
 for(let i=0;i<11;i++){
    const x=1138+i*10.65,z=1473-.00142*(x-1148)**2
    tree(x,z,range(14,23),i%4===2?0:2,5.6)
 }
}
