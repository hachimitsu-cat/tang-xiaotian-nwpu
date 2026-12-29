// Reusable facade profiles. All dimensions in scene metres. +V faces the viewer.
// The native batcher reads 'finish' from individual vertices, preserving separate
// recess / aluminium / reflective glazing even in a single instanced sash.
import * as T from 'three'

function profile(draw) {
  const p=[],c=[],f=[],idx=[]
  function quad(color,id,a,b,d,e) {
    const i=p.length/3, rgb=new T.Color(color)
    p.push(...a,...b,...d,...e)
    for(let k=0;k<4;k++){c.push(rgb.r,rgb.g,rgb.b);f.push(id)}
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function face(color,id,u,y,v,w,h){
    quad(color,id,[u-w/2,y-h/2,v],[u+w/2,y-h/2,v],[u+w/2,y+h/2,v],[u-w/2,y+h/2,v])
  }
  draw(face,quad)
  const g=new T.BufferGeometry()
  for(const [key,data,n] of [['position',p,3],['color',c,3],['finish',f,1]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

let profiles
function details(){
  if(profiles)return profiles
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  const win=profile((F,Q)=>{
    F('#22343d',6,0,0,.022,1,1)
    F('#637a87',1,-.218,0,.034,.509,.953)
    F('#4e6677',1,.253,0,.034,.43,.953)
    F('#869499',6,.037,0,.066,.021,.963)
    F('#354d5c',6,0,.23,.069,.965,.023)
    F('#859695',6,0,.224,.073,.965,.009)
    F('#4b5a60',6,0,-.488,.098,1.036,.04)
    Q('#a1a6a3',6,[-.518,-.468,.098],[.518,-.468,.098],[.518,-.468,0],[-.518,-.468,0])
  })
  const cooler=profile((F,Q)=>{
    F('#cbc9bf',6,0,0,.39,1,1)
    F('#697573',6,-.077,0,.408,.7,.79)
    for(let i=-2;i<=2;i++)F('#b3bbb7',6,-.077,.139*i,.418,.7,.048)
    F('#648e9a',6,.36,.283,.409,.152,.087)
    Q('#e0ded0',6,[-.5,.5,.39],[.5,.5,.39],[.5,.5,0],[-.5,.5,0])
    Q('#777f7f',6,[.5,-.5,.39],[.5,-.5,0],[.5,.5,0],[.5,.5,.39])
    Q('#a7a69d',6,[-.5,-.5,0],[-.5,-.5,.39],[-.5,.5,.39],[-.5,.5,0])
    Q('#484e4c',6,[-.5,-.5,0],[.5,-.5,0],[.5,-.5,.39],[-.5,-.5,.39])
  })
  // Punched aluminium screen and a two-piece glass balustrade. Keep all
  // the slats and panel joints in a single instanced profile per opening.
  const louver=profile((F,Q)=>{
    F('#27353d',6,0,0,.016,1,1)
    for(let j=0;j<18;j++){
      const y=(j+.5)/18-.5
      Q('#586069',6,[-.466,y-.012,.072],[.466,y-.012,.072],[.466,y+.013,.036],[-.466,y+.013,.036])
    }
    for(let s of [-1,1])F('#8c9394',6,s*.488,0,.082,.024,1)
  })
  const glassRail=profile((F,Q)=>{
    F('#74919f',1,0,-.175,.014,.997,.637)
    for(let u of [-.491,0,.491])F('#a2abad',6,u,0,.032,.019,.995)
    F('#8d9a9d',6,0,.413,.056,1,.063)
    F('#d5d8d7',6,0,.465,.062,1,.042)
    F('#65777b',6,0,-.458,.041,1,.07)
    Q('#dadeda',6,[-.5,.5,.069],[.5,.5,.069],[.5,.5,-.02],[-.5,.5,-.02])
  })
  const tee=profile((F,Q)=>{
    F('#fafbfa',4,0,-.021,.027,.606,.919)
    F('#c5c8c8',4,0,.361,.055,.29,.153)
    for(let s of [-1,1]){
      const a=.265*s,b=.504*s
      let vs=[[a,.155,.047],[b,.083,.018],[b,.337,.006],[a,.44,.036]]
      Q('#dfdfde',4,...(s===1?vs:vs.reverse()))
    }
    F('#b4baba',4,-.105,-.092,.055,.08,.651)
  })
  const pants=profile(F=>{
    F('#dadede',4,0,.344,.031,.796,.312)
    for(let s of [-1,1]){
      F('#f1f1ef',4,s*.218,-.123,.033,.359,.731)
      F('#b9bfbd',4,s*.154,-.127,.049,.08,.716)
    }
  })
  const glass=new T.MeshLambertMaterial(),metal=new T.MeshLambertMaterial()
  glass.customProgramCacheKey=()=> 'south-reflective-glass'
  metal.customProgramCacheKey=()=> 'south-frames'
  return profiles={win,cooler,louver,glassRail,tee,pants,mat,glass,metal}
}

// Frame origin lies on the face. A positive yaw turns the face towards east.
export function southFrame({box,wall,add,cube,sign,rod}) {
  const P=details()
  return function frame(x,z,angle=0) {
    const ca=Math.cos(angle),sa=Math.sin(angle)
    const xy=(u,v)=>[x+u*ca+v*sa,z+v*ca-u*sa]
    function block(c,u,y,v,w,h,d,finish='',yaw=0,pitch=0,roll=0){
      const [X,Z]=xy(u,v)
      if(P[finish])add(cube,c,X,y,Z,w,h,d,angle+yaw,pitch,roll,P[finish])
      else box(c,X,y,Z,w,h,d,angle+yaw,pitch,roll)
    }
    function win(u,y,v,w,h,c='#ffffff',style='win',a=0){
      const [X,Z]=xy(u,v)
      add(P[style],c,X,y,Z,w,h,1,angle+a,0,0,P.mat)
    }
    function hit(u,v,w,d,h,lo=0){
      const [X,Z]=xy(u,v)
      const ax=Math.abs(ca),az=Math.abs(sa)
      if(Math.min(ax,az)<.00001)wall(X,Z,w*ax+d*az,d*ax+w*az,h,lo)
      else{
        // Cover oblique wings with short, overlapping cross-sections.
        const n=Math.ceil(w/2.7)
        for(let i=0;i<n;i++){
          const [a,b]=xy(u+((i+.5)/n-.5)*w,v)
          const bw=w/n
          wall(a,b,bw*ax+d*az,bw*az+d*ax,h,lo)
        }
      }
    }
    function off(u,v,a=0){return frame(...xy(u,v),angle+a)}
    function label(str,u,y,v,w,h,c,bg=null,font){
      const [X,Z]=xy(u,v)
      return sign(str,X,y,Z,w,h,angle,c,bg,font)
    }
    function bar(c,u1,y1,v1,u2,y2,v2,r) {
      const [xa,za]=xy(u1,v1),[xb,zb]=xy(u2,v2)
      rod(c,[xa,y1,za],[xb,y2,zb],r)
    }
    return {block,win,hit,off,label,bar,xy,angle}
  }
}
