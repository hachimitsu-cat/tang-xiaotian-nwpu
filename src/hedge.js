// A reusable patch of Chinese boxwood. Nested shoots break up the top and
// sides of a clipped hedge. The dark core is still visible through the gaps.
import * as T from 'three'
let texture,material
export function boxwood(){
 if(material)return material
 let state=36967
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296
 const c=document.createElement('canvas')
 c.width=c.height=512
 const a=c.getContext('2d')
 function leaf(x,y,angle,length,w,light,tone){
   const hue=74+tone*30
   a.save()
   a.translate(x,y);a.rotate(angle)
   a.beginPath();a.moveTo(0,0)
   a.bezierCurveTo(length*.19,-w*.84,length*.76,-w,length,0)
   a.bezierCurveTo(length*.84,w*.7,length*.32,w*.92,0,0)
   a.fillStyle='hsl('+hue+' 39% '+light+'%)';a.fill()
   a.beginPath();a.moveTo(0,0)
   a.quadraticCurveTo(length*.51,-.13*w,length,0)
   a.bezierCurveTo(length*.77,-w*.77,length*.24,-w*.9,0,0)
   a.fillStyle='hsl('+hue+' 37% '+(light*1.18+1.4)+'%)';a.fill()
   if(light>30){
     a.strokeStyle='rgba(230,233,154,.34)';a.lineWidth=.66
     a.beginPath();a.moveTo(2,0);a.lineTo(length*.78,-.12*w);a.stroke()
   }
   a.restore()
 }
 // Near the outline, individual pairs of leaves project from a slender stem.
 for(let i=0;i<236;i++){
    const t=rnd()*Math.PI*2,d=Math.sqrt(rnd())*.957
    const y=277+Math.sin(t)*d*174,x=256+Math.cos(t)*d*177
    const b=12.5+(1-y/504)*12.5+(i/236)*6.4
    const dir=-1.57+(x-256)/190*.91+(rnd()-.5)*1.84
    let px=x,py=y
    const hue=rnd()*.81
    a.beginPath();a.moveTo(px,py)
    const points=[]
    for(let j=0;j<5;j++){
       let a0=dir+Math.sin(j*.98+i)*.33
       px+=(7+6*rnd())*Math.cos(a0);py+=(9+6*rnd())*Math.sin(a0)
       a.lineTo(px,py);points.push([px,py,a0])
    }
    a.strokeStyle='#484429';a.lineWidth=1.97;a.stroke()
    for(let [x,y,ang] of points)for(let s of [-1,1]){
       const size=12.+rnd()*14.
       leaf(x,y,ang+s*(.57+.9*rnd()),size,size*(.34+rnd()*.153),b+11*rnd()-4,hue+.19*rnd())
    }
    leaf(px,py,dir,15+rnd()*5,6,b+10,hue)
 }
 texture=new T.CanvasTexture(c)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 material=new T.MeshLambertMaterial({map:texture,side:T.DoubleSide,alphaTest:.42})
 material.customProgramCacheKey=()=> 'boxwood-foliage'
 return material
}
// A shallow bend across the spray keeps highlights from flashing at glancing angles.
export function tuftGeometry(){
 const geom=new T.PlaneGeometry(1,1,2,2),p=geom.attributes.position,n=geom.attributes.normal
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i)
   p.setZ(i,.051-.214*(x*x+y*y))
   const v=new T.Vector3(.68*x,.81+y*.42,.78).normalize()
   n.setXYZ(i,v.x,v.y,v.z)
 }
 return geom
}

