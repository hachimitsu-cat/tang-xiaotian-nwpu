// 海天苑公寓。总平面结合俯视校正，外廊、楼梯、架空贯通口按各期独立构造。
import * as T from 'three'
import {southFrame} from './real-south-parts.js'
import {southStudio} from './round22-south.js'
export function residences(kit,blocks){
 const {add,tree}=kit,make=southFrame(kit),pi=Math.PI,E=pi/2
 const ivory='#d9d9d5',light='#e1e0dc',cream='#d5d3ca',tile='#c3c7c8',core='#a3b0b9',
       blue='#1f69a9',royal='#1865b0',frame='#434e55',stone='#687682',gold='#e5af42',
       F=4.82,H=6*F
 // A single instanced cutout replaces tens of thousands of individual pickets.
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#b9c8cc';ctx.fillRect(0,0,512,3)
 ctx.fillStyle='#64767e';ctx.fillRect(0,3,512,5);ctx.fillRect(0,119,512,5)
 for(let i=0;i<=20;i++){
   let x=Math.round(25.4*i)
   ctx.fillStyle='#475560';ctx.fillRect(x,6,i%5?4:6,116)
   ctx.fillStyle='#98a6a9';ctx.fillRect(x,6,1,115)
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const railMat=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,alphaTest:.4})
 const grille=new T.PlaneGeometry(1,1),hedgeShape=new T.IcosahedronGeometry(.5,1)
 function rail(f,u,y,v,w,h,tint='#f3f5f5'){
   const [x,z]=f.xy(u,v)
   add(grille,tint,x,y,z,w,h,1,f.angle,0,0,railMat)
 }
 function shades(f,u,y,v,w,h,n=8){
   f.block('#354852',u,y,v,w,h,.083,'metal')
   for(let i=0;i<n;i++)f.block('#788991',u,y+h*((i+.5)/n-.5),v+.053,w-.046,.061,.117,'metal',0,-.28)
 }
 function steps(f,u,v,w,n=4) {
   for(let i=0;i<n;i++){
     const h=.142*(n-i)
     f.block('#b7b6b0',u,h*.5,v+.223+i*.439,w+.83*i,h,.444)
     f.block('#767d7d',u,h-.068,v+.449+i*.439,w+.83*i,.03,.026)
   }
 }
 function door(f,u,v,w,h=4.5,base=.47,n=6){
   const B=f.block
   B('#223641',u,base+h/2,v,w,h,.28)
   for(let i=0;i<n;i++){
     let x=u+((i+.5)/n-.5)*w
     B(i%2?'#425d6a':'#607b89',x,base+h/2,v+.17,w/n-.113,h-.23,.071,'glass')
     B('#92a2a7',x-w/n*.5+.02,base+h/2,v+.239,.069,h,.094,'metal')
     if(i>0&&i<n-1)B('#cbd1d1',x+(i%2?-.36:.36)*w/n,base+1.52,v+.314,.056,1.13,.076,'metal')
   }
   B(frame,u,base+h*.744,v+.219,w,.135,.099,'metal')
 }
 function rooftop(f,w,d,phase) {
   const B=f.block
   B('#999fa0',0,H+.098,0,w-.12,.205,d-.27,'metal')
   for(let s of [-1,1]){
     const p=f.off(0,s*(d/2-.32),s<0?pi:0)
     B('#c9cacc',0,H+.434,s*(d/2-.39),w,.88,.72)
     B('#e3e3df',0,H+.923,s*(d/2-.39),w+.086,.104,.83)
     if(phase===1||phase===3){
       const n=Math.ceil(w/6.2)
       for(let k=0;k<n;k++)rail(p,w*((k+.5)/n-.5),H+1.48,-.06,w/n,1.15,'#a6aaac')
       B(frame,0,H+2.06,s*(d/2-.25),w,.072,.074,'metal')
     }
     B(ivory,s*(w/2-.33),H+.424,0,.66,.855,d)
   }
   if(w<24.5)return
   if(phase===4){
     // White service deck, standing seams and paired condenser banks.
     B('#d6d7d3',0,H+.255,0,w-9,.225,d-2)
     for(let u=6;u<w-6;u+=8.1)B('#7c9db3',u-w/2,H+.419,0,.326,.12,d-2,'metal')
     for(let z of [-3.2,2.5]){
       B('#858b8b',0,H+.59,z,w-18,.46,1.23)
       for(let u=-w/2+10;u<w/2-10;u+=3.2){
         if(Math.sin(u*4+z)<-.45)continue
         B('#bfc5c4',u,H+1.22,z,1.62,1.11,.91,'metal')
         B('#485a62',u,H+1.24,z+.486,1.29,.76,.087,'metal')
       }
     }
   } else if(w>39) {
     const n=Math.max(1,Math.floor((w-13)/8.33)),L=(w-13)/n
     B('#56606a',0,H+.518,-3.9,w-13,.724,.24,'metal')
     for(let i=0;i<n;i++){
       const u=((i+.5)/n-.5)*(w-13)
       B('#3a5268',u,H+1.64,-2.55,L-.153,.164,4.61,'glass',0,.417)
       B('#c5c5be',u,H+2.55,-4.87,L-.037,.49,.62,'metal')
       B('#a2adaf',u-L/2,H+1.37,-4.64,.129,2.4,.136,'metal')
       f.bar('#9da8ae',u-L/2,H+.46,-.52,u-L/2,H+2.491,-4.66,.152)
     }
   }
   if(w>63)for(const s of [-1,1]){
     const u=s*(w/2-4.34)
     B('#c7cac8',u,H+1.877,0,6.07,3.49,6.08)
     B('#929ba0',u,H+3.655,0,6.352,.21,6.33,'metal')
     B(ivory,u,H+3.794,0,6.44,.089,6.41)
     shades(f,u,H+1.83,3.095,2.81,1.72)
   }
 }
 // North face of No. 4. Read from the upper east corner in the handover
 // photo. Nine pairs of recessed balconies alternate with ventilation blades.
 const panels=[
   '000100100011001100',
   '100011001000110001',
   '011000100011001000',
   '100111001000000011',
   '001000110100110100'
 ]
 // The campus facilities article shows grey glass rails, black louvres
 // and steel drying rods opposite the terrace at No. 2. Keep the laundry
 // independent of the windows, with empty bays mixed in deterministically.
 function clothes(f,u,y,v,width,seed){
   const tones=['#e0ddd5','#28415d','#364055','#29313a','#334451','#d2d8d9','#735258','#73889a']
   const size=seed%4?1+seed%3:0
   f.block('#919ba0',u,y+3.873,v,width,.062,.074,'metal')
   if(!size)return
   for(let k=0;k<size;k++){
     const x=u+(k-(size-1)*.5)*.964,style=(seed+k*2)%3?'tee':'pants'
     const h=style==='tee'?1.092:1.422
     f.win(x,y+3.698-h*.5,v+.044,style==='tee'?.989:.777,h,tones[(seed+k*3)%tones.length],style)
   }
 }
 function corridor(f,w,phase,n,outer,seed=0,court=false){
   const B=f.block,modern=phase===4||phase===2,split=modern?1.69:1.12
   const L=(w-(n/2-1)*split)/n
   B(phase===4?stone:tile,0,F/2,-1.0,w,F,1.86)
   B(phase===2?'#cbc9b8':phase===4?'#b2c1c9':'#31597f',0,H/2,-1.932,w,H,.31)
   for(let k=1;k<=6;k++)B(k===6?light:ivory,0,k*F-.22,-.81,w+.095,.488,2.08)
   for(let j=0;j<=n;j++){
     const a=-w/2+j*L+Math.floor(j/2)*split
     if(j%2===0&&j>0&&j<n){
       const m=a-split*.5
       B(modern?'#394957':'#526877',m,H/2,-.371,split,H,.287,'metal')
       for(let k=0;k<6;k++){
         B(modern?'#4e5f69':'#354a5a',m,k*F+2.16,-.149,split-.2,3.68,.231,'metal')
         if(phase===2)f.win(m,k*F+2.16,-.011,split-.264,3.569,'#f1f2f3','louver')
         else if(modern)rail(f,m,k*F+2.16,-.017,split-.27,3.49,'#b1bfc7')
       }
       B(ivory,a-split,H/2,-.824,.412,H,2.12)
     }
     B(light,j===n?w/2:a,H/2,-.862,j===n||j===0?.727:.473,H,2.22)
     if(j===n)break
     const u=a+L/2,s=j%2?1:-1
     // Deep outer returns shade the balcony, with a coloured ceramic inner reveal.
     for(let t of [-1,1])B(phase===4?'#8097a6':phase===2?'#929995':'#7c8d99',u+t*(L/2-.245),16.741,-.882,.058,23.526,1.678)
     B(phase===4?'#475865':'#53616b',u,2.44,-.014,L-.571,2.87,.18,'glass')
     rail(f,u,2.457,.157,L-.55,2.9)
     B(phase===4?'#677683':'#b1b6b7',u,1.006,.191,L-.441,.185,.28)
     for(let k=1;k<6;k++){
       const y=F*k
       const colored=phase===4&&panels[5-k][(j+(outer?0:seed))%18]==='1'
       const solid=phase===4?colored:phase===2?!court&&j%3!==1:j%2===0
       const c=['#e3ebf0','#b7c5d1','#d0d9dc','#d1d5da','#a6b7bf'][(j*3+k*7+seed)%5]
       f.win(u+s*.25,y+2.56,-1.698,L*.68,2.872,c)
       B('#293f4d',u+s*.91,y+.622,-1.709,L*.308,1.12,.132,'glass')
       if(solid){
         B(colored?blue:ivory,u,y+.68,.084,L-.393,1.426,.423)
         B(colored?'#4c92c7':'#b8bfbd',u,y+1.411,.16,L-.317,.078,.389,'metal')
       }else if(phase===2){
         f.win(u,y+.814,.187,L-.426,1.487,'#e5ebef','glassRail')
         if(court)clothes(f,u,y,-.621,L-.537,j*3+k*7+seed)
       }else{
         rail(f,u,y+.812,.154,L-.384,1.54,'#bbc3c8')
         B(frame,u,y+1.568,.152,L-.412,.07,.083,'metal')
       }
       if((j+2*k+seed)%4!==0&&phase!==4)f.win(u-s*(L/2-.87),y+1.879,-1.637,1.048,.794,'#f6f6f3','cooler')
       if(!modern&&j%2===1)B('#8fa1b1',u+s*(L/2-.32),y+2.31,-.506,.073,4.51,.095,'metal')
     }
   }
 }
 function stair(f,d,phase,orient=0){
   const B=f.block
   B(phase===4?'#c8cacf':cream,0,H*.512,-1.52,d,H*1.024,3.06)
   B(phase===4?stone:'#9aa2a4',0,2.26,.053,d-.08,4.52,.168)
   if(phase===4&&orient===2){
     B('#2272ac',-.95,14.9,.229,2.724,29.81,.51,'metal')
     for(const [i,ch] of Array.from('海天苑4号楼').entries())f.label(ch,-.95,26.67-i*2.655,.504,2.12,2.32,gold)
     for(let k=0;k<6;k++)shades(f,-6.85,k*F+2.31,.163,1.59,3.65,7)
     B('#a0a8ac',3.45,16.85,.11,.196,24.68,.21)
   }else if(phase===4&&orient===1){
     B(royal,3.47,13.05,.097,3.59,26.09,.31)
     B('#314c60',-.91,15.21,.188,6.36,19.82,.5)
     for(let k=1;k<5;k++){
       const y=k*F+2.63
       B('#516979',-.91,y,1.65,6.71,3.79,3.431,'glass')
       for(let j=-2;j<=2;j++)B('#8fa0a3',-.91+j*1.316,y,3.395,.086,3.773,.109,'metal')
       B('#8c9fa8',-.91,y-2.18,1.69,7.12,.976,3.663,'metal')
       B('#4d636e',-.91,y+.749,3.426,6.71,.103,.119,'metal')
     }
     B('#acb7bb',-.91,24.923,1.57,7.091,1.46,3.483)
   }else if(phase===1&&orient===3){
     // Asymmetric end of No. 1. A quiet full-height stair wall to the
     // left of the portal, distinct from the blue balcony at the right.
     B('#d0cfc8',-.08,14.583,.161,d-.071,29.143,.235)
     B('#919796',0,.423,.288,d-.063,.782,.379)
     for(let k=0;k<6;k++){
       f.win(1.714,2.447+k*F,.373,1.819,1.813)
       B('#344046',1.711,2.414+k*F,.512,.095,1.792,.092,'metal')
     }
     B('#b6b9b4',0,H+.19,.234,d+.115,.248,.643)
     B('#d0ceca',-2.44,H+1.649,-2.778,7.981,3.211,6.404)
     B('#888f90',-2.44,H+3.294,-2.778,8.357,.204,6.793)
     shades(f,-2.447,H+1.871,.509,3.627,1.492,5)
   }else if(phase===1&&orient===1){
     B('#253b52',-.77,H/2,.061,6.53,H-1.21,.13)
     for(let k=1;k<6;k++){
       B('#21547f',-2.836,k*F+2.365,.219,1.38,4.44,.2)
       f.win(.197,k*F+2.438,.166,3.74,2.971)
       B(ivory,-.33,k*F+.711,.491,5.37,1.382,1.118)
     }
     B(blue,-.79,2.407,.216,6.48,4.79,.115)
     door(f,0,.287,4.17,3.97,.48,2)
     steps(f,0,.542,9.98)
   }else{
     for(let k=0;k<6;k++){
       f.win(1.91,k*F+2.372,.165,2.198,2.384)
       if(phase===3)B('#24629a',-4.689,k*F+2.362,.136,3.02,4.065,.364)
     }
     if(phase===3)B('#8f9fa5',-4.81,14.53,.322,.084,28.92,.095,'metal')
   }
 }
 function wing(f,w,d,phase,n,o={}){
   const B=f.block,ends=o.ends??[true,true],left=o.l??5.36,right=o.r??5.36
   f.hit(0,0,w,d,H+.95)
   B(phase===2?core:tile,0,H/2,0,w,H,d-3.95)
   B(phase===2?core:ivory,-w/2+left/2,H/2,0,left,H,d)
   B(phase===2?core:ivory,w/2-right/2,H/2,0,right,H,d)
   for(const s of [-1,1]){
     const j=s<0?0:1,fac=f.off((left-right)*.5,s*d/2,s<0?pi:0)
     corridor(fac,w-left-right,phase,n,s===o.out,o.seed??0,s===o.court)
     if(ends[j])stair(f.off(s*w/2,0,E*s),d,phase,o.stair?.[j]??0)
     const side=f.off(0,s*d/2,s<0?pi:0)
     for(const k of [-1,1]){
       const e=k*s===1?right:left,u=k*(w-e)*.5
       if(e>4.31&&phase!==4)for(let t=0;t<6;t++)side.win(u,t*F+2.57,.035,2.197,2.214)
       if(e>4.31&&phase===4&&k*s===1){
         side.block(blue,u-.24,13.39,.091,1.664,26.777,.25)
         for(let t=0;t<6;t++)side.win(u+1.33,t*F+2.277,.112,1.121,2.875)
       }
     }
   }
   rooftop(f,w,d,phase)
 }
 // Raised links stop at tower edges and leave grade-level crossings walkable.
 function link(f,w,d,bottom,top,blueEnds=false){
   if(d<.42)return
   const B=f.block
   B('#526d7c',0,(top+bottom)/2,0,w,top-bottom,d,'glass')
   f.hit(0,0,w,d,top+.38,bottom-.16)
   for(let y of [bottom,top])B(blueEnds?'#65859c':tile,0,y,0,w+.46,.48,d+.076)
   for(let s of [-1,1]){
     let face=f.off(s*(w/2+.035),0,s*E),n=Math.ceil(d/2.37)
     for(let i=0;i<=n;i++)face.block('#a9b3b7',d*(i/n-.5),(top+bottom)*.5,.027,.125,top-bottom,.193,'metal')
     for(let y=bottom+F;y<top-.5;y+=F)face.block('#8696a1',0,y,.11,d,.736,.21,'metal')
   }
 }
 function spine(x,z0,z1,w,d,levels,phase,open=true){
   const mid=(z0+z1)/2,L=(z1-z0-d)/2,h=F*levels
   const f=make(x,mid),B=f.block
   B(phase===2?core:'#c7caca',0,h/2,0,w,h,d)
   B('#a7acad',0,h+.142,0,w+.64,.346,d+.44,'metal')
   B('#c8cac8',0,h+.42,0,w+.15,.42,d+.36)
   B('#99a1a1',0,h+.707,0,w-1.14,.197,d-.921)
   f.hit(0,0,w,d,h+.762)
   const count=Math.max(3,Math.round((d-3)/3.58))
   for(let s of [-1,1]){
     const p=f.off(s*w/2,0,E*s)
     if(phase===2){
       const n=d>33?6:4,W=(d-2.682)/n
       p.block('#bdbfbd',0,h/2,.037,d-.432,h-.59,.23)
       for(let j=0;j<n;j++){
         const u=W*(j+.5-n/2)
         p.block('#d2d2ca',u+W/2-.124,h*.498,.499,.281,h-.335,.99)
         for(let k=0;k<levels;k++){
           const y=k*F
           p.block('#3c4d58',u,y+2.171,.196,W-.316,4,.264)
           p.win(u+.417,y+2.561,.384,W*.562,2.776,'#abbcca')
           if(j%2===0)p.win(u-W*.389,y+2.649,.571,.937,3.391,'#ffffff','louver')
           p.block('#b8bab6',u,y+.118,.486,W-.071,.462,.887)
           if((k+1)%2===0&&j%3!==0)p.block(ivory,u,y+.827,.876,W-.299,1.327,.277)
           else p.win(u,y+.998,1.006,W-.345,1.531,'#f2f5f5','glassRail')
           if(k>0&&s>0)clothes(p,u,y,.731,W*.763,18+j*7+k*5+n)
         }
       }
       p.block(core,0,h-.227,.574,d-.031,.594,1.073)
       for(let k of [-1,1])p.block('#c7c6c3',k*(d-.989)/2,h/2,.499,1.423,h,.976)
       p.hit(0,.464,d-.097,.987,h)
     }else if(!(phase===3&&s<0&&w>22))for(let j=0;j<count;j++){
       let u=(d-3)*((j+.5)/count-.5)
       for(let k=0;k<levels;k++)p.win(u,k*F+2.45,.047,2.381,2.62,j%2?'#bfcfd5':'#ebeff3')
       if(phase===2||phase===3)p.block('#adb6b9',u+1.531,h/2,.216,.197,h-.84,.489)
     }
     const side=f.off(0,s*d/2,s<0?pi:0)
     for(let i of [-1,1])for(let k=0;k<levels;k++){
       side.win(i*(w/2-2.838),k*F+2.616,.079,2.235,2.606)
     }
     const bridge=f.off(0,s*(d+L)/2)
     link(bridge,phase===4?5.29:4.13,L+.45,open?5.1:.34,h-.31,phase===4)
     if(phase===2)for(let t of [-1,1]){
       const g=bridge.off(2.174*t,0,t*E)
       for(let k=1;k<levels;k++){
         g.block('#b4b8b9',0,k*F+.184,.115,L,.974,.267)
         g.block('#61727b',0,k*F+2.89,.174,L,.138,.19,'metal')
       }
       g.block('#a1abaf',0,h+.519,.119,L,.133,.17,'metal')
       for(let j of [-1,1])g.block('#808c8d',j*L*.456,h+.199,.125,.119,.814,.139,'metal')
     }
   }
 }
 function rotunda(f,r,phase,scale=1){
   // Recessed lower entrance with transomed glass, projecting blades and
   // four top-hung lights. The roof is closed with short horizontal chords.
   const B=f.block,n=32,b=pi/n
   const R=r-.74,H1=4.87*scale,H2=10.83*scale
   B('#233947',0,H1/2,-1.98,(R-2)*2,H1,4.64)
   for(let i=0;i<n;i++){
     let a=(i-(n-1)/2)*b
     const p=f.off(0,0,a),M=p.block,width=2*R*Math.tan(b*.5)
     M('#1e3544',0,H1/2,R-2.63,width+.053,H1,.29,'glass')
     M('#4c6677',0,(H1+H2)/2,R,width+.054,H2-H1,.201,'glass')
     M('#414d57',0,H1+.478*(H2-H1),R+.147,width+.025,.106,.163,'metal')
     M('#3b4e57',0,H1+1.036,R+.129,width+.016,.096,.143,'metal')
     M(phase===3?'#864c33':'#657f93',-width*.493,(H1+H2)/2,R+.414,.186,H2-H1+.838,.706,'metal')
     M(cream,0,H1-.209,R-.366,width+.16,.873,2.98)
     M(cream,0,H2+.358,R-.531,width+.14,1.021,2.45)
     if(i%5===1)M(tile,0,H1/2,R-2.479,.632,H1,.72)
     if(i===8||i===14||i===19||i===24)M('#7793a5',0,H1+1.825,R+.476,width-.346,1.685,.099,'glass',0,-.332)
   }
   for(let i=0;i<12;i++){
     const l=(i+.5)/12,v=R*l,w=2*R*Math.sqrt(1-l*l)
     B('#a4aaaa',0,H2+.529,v,w,.73,R/12+.047)
     f.hit(0,v,Math.max(1.4,w-5.2),R/12+.1,H2+.836,v<R-3?0:H1-.579)
   }
 }
 // 4号楼. Handover photographs, 基建处 /1059/8633. The north parking
 // elevation differs from the south plaque. The east lobby is one storey.
 for(let i of [42,43]){
   const {x,z,w,d}=blocks[i]
   wing(make(x,z),w,d,4,18,{out:i===42?-1:1,l:4.21,r:i===42?9.32:3.89,stair:[0,i===42?1:2],seed:i===42?1:3})
 }
 spine(380.6,1576,1628,22.94,23.9,4,4)
 {
   const f=make(482.37,1597.5,E),B=f.block
   B('#c8cccb',0,2.78,-9.57,45.22,5.57,18.66)
   f.hit(0,-9.57,45.22,18.66,5.86)
   B('#bcbdbc',0,5.62,-9.51,45.66,.361,19.93)
   B('#edece7',0,5.118,-.211,45.85,1.128,1.893)
   B('#859397',0,5.793,.471,45.812,.16, .227,'metal')
   B(royal,-19.41,2.235,-.026,5.54,4.49,.534)
   for(const u of [-15,2,4.376,9.31,14.11,18.87])f.win(u,2.546,-.154,u<-9?1.37:3.618,3.86)
   for(let u of [6.692,11.652,16.43])B(blue,u,2.29,.014,.944,4.592,.61)
   door(f,-9.731,-.071,7.347,3.984,.524,4)
   B('#b3b5b5',-8.739,.328,1.447,15.76,.66,3.852)
   steps(f,-8.63,3.336,15.875)
   B('#9fa2a4',-19.197,.282,2.21,6.47,.347,2.08,'',0,0,.103)
   f.bar('#899395',-22.32,1.253,3.12,-16.23,1.98,3.12,.099)
   link(make(464,1624),5.471,8.16,.34,5.35,true)
 }
 // The northern handover photograph shows pale permeable parking bays
 // flanking small ornamental trees. The entire pad is outside the road mask.
 {
   const f=make(423.25,1519.265,-Math.atan2(6,144)),B=f.block,w=114.961
   B('#b3b9b3',0,.037,0,w,.127,8.453)
   B('#969f97',0,.123,.294,w-.449,.095,7.454)
   B('#79876d',0,.157,-4.778,w,.239,1.702)
   for(let v of [-5.61,-3.965])B('#b8bcb5',0,.222,v,w,.339,.146)
   for(let j=0;j<=28;j++){
     const u=(j-14)*4.003
     B('#d7d7cd',u,.186,.226,.149,.056,7.415)
     B('#eae9df',u,.208,3.858,.861,.048,.146)
     if(j===28)continue
     const X=u+2
     B(j%4?'#99a59c':'#a0a999',X,.181,.229,3.791,.041,7.19)
     for(const s of [-1,1]){
       B('#d2d4ca',X+s*1.419,.223,-3.343,.961,.075,.162)
       B('#777f7a',X+s*1.073,.334,-2.639,.948,.294,.357)
       B('#ded6a5',X+s*1.073,.494,-2.639,.591,.052,.307)
     }
   }
   for(let j=-6;j<=6;j++){
     const [x,z]=f.xy(8.437*j,-4.851)
     tree(x,z,4.558+.42*Math.sin(1.452*j),0)
   }
   const p=make(423.92,1555.703)
   p.block('#95a084',0,.099,0,99.511,.173,4.113)
   p.block('#bdbdb5',0,.166,-2.105,99.732,.312,.226)
   for(let j=-6;j<=6;j++){
     const [x,z]=p.xy(7.361*j,0)
     tree(x,z,3.316+.41*Math.cos(j*2),1)
   }
 }
 // 3号楼. A two-storey circular vestibule on the west face of the court.
 for(let i of [45,46]){
   const {x,z,w,d}=blocks[i]
   wing(make(x,z),w,d,3,22,{l:5.98,r:6.31,seed:i===45?4:3})
 }
 spine(544.78,1581,1635,24.13,27.31,5,3,false)
 spine(636.02,1581,1635,20.24,22.77,5,3)
 {
   const f=make(532.64,1608,-E)
   f.block('#bcbebe',-10.691,13.234,.718,6.24,26.48,1.74)
   for(let k=0;k<4;k++){
     for(let j=0;j<4;j++)f.win(-5.81+3.307*j,7.184+4.736*k,.032,2.427,2.693)
     f.block('#939c9c',-7.214+3.307*k,17.634,.286,.216,11.51,.576)
   }
   rotunda(f,13.48,3)
   door(f,0,10.53,8.414,3.791,.41,6)
   steps(f,0,10.916,8.718,3)
   // The dark sliding doors recede below the curved upper storey.
   for(let i=-4;i<=4;i++){
     const x=i*1.04
     f.block('#273b44',x,4.312,10.842,.061,.744,.168,'metal')
     f.block('#bdced1',x,3.837,10.897,1.043,.064,.108,'metal')
   }
   f.block('#626c6f',0,.138,13.135,19.612,.23,4.884)
   for(let i=-5;i<=5;i++)f.block('#aeadab',i*1.737,.273,13.11,1.691,.044,4.739)
   for(let s of [-1,1]){
     const g=f.off(s*8.726,10.412,s*.738)
     g.block('#949792',0,.242,1.04,6.966,.424,3.013)
     for(let j=-2;j<=2;j++){
       g.block('#7c8487',1.162*j,.868,1.938,.091,1.088,.091,'metal')
       g.block('#b4bbbc',1.162*j,1.393,1.936,1.192,.085,.108,'metal')
     }
   }

   for(let j=-2;j<=2;j++)rail(f,j*5.074,24.783,.087,5.085,1.265)
 }
 // 1号楼 B 座. Recessed double-height portal, four bays per upper floor.
 wing(make(445.4,1765.4),86.8,18,1,14,{stair:[0,1],seed:3})
 wing(make(442.5,1829),86.4,18,1,14,{stair:[0,3],seed:1})
 {
   const x=465.86,z=1797.21,f=make(x,z,E),B=f.block
   B(tile,0,12.68,-6.27,46.66,25.36,10.34)
   f.hit(0,-5.52,46.63,11.94,26.3)
   B('#c7c7c4',0,25.61,-5.59,46.84,.57,11.84)
   B(cream,0,23.135,.034,31.89,4.98,2.94)
   B(ivory,0,25.837,-.64,22.626,1.735,3.04)
   for(let s of [-1,1]){
     B(cream,s*14.89,11.226,-.253,2.579,22.443,2.996)
     B(light,s*11.831,11.226,-.012,1.078,22.443,2.912)
     B('#1d4059',s*12.975,11.37,-.923,1.414,19.49,.428,'glass')
     B('#939e9f',s*19.554,13.06,-.956,4.442,24.25,.515)
     B(ivory,s*17.374,12.856,-.536,.444,24.76,.841)
     for(let k=0;k<5;k++){
       const y=2.577+k*4.682
       f.win(s*19.588,y,-.596,3.265,2.327)
       if(k>0)B(ivory,s*12.984,.562+k*4.227,.143,1.741,.861,1.372)
     }
   }
   B('#184c79',0,10.544,-.945,23.231,20.622,.677)
   B('#273844',0,4.666,-.437,10.995,8.582,.578,'glass')
   for(let i=0;i<5;i++){
     const y=i*4.034,n=i<=1?2:4
     for(let j=0;j<n;j++){
       const u=n===2?(j?8.554:-8.554):(-8.554+j*5.705)
       f.win(u,y+2.638,-.506,3.59,2.125)
       if(i>0)B(cream,u,y+.664,.42,5.58,1.356,1.704)
       else rail(f,u,2.443,.35,5.1,3.326)
     }
   }
   for(let i of [-1,1])B(light,5.716*i,10.613,.7,.751,21.219,1.649)
   B(light,0,14.678,.65,.728,13.116,1.549)
   B('#657a83',0,4.429,-.024,10.761,.261,.689,'metal')
   door(f,0,-.078,10.832,3.864,.486,6)
   for(let i=-2;i<=2;i++)f.win(i*2.106,6.362,-.089,2.014,2.993)
   for(let i=-4;i<=4;i++)rail(f,i*4.779,26.986,-.683,4.79,1.28)
   f.label('海天苑1号楼',0,23.178,1.543,17.936,2.736,gold)
   B('#c4c3bc',0,.286,1.317,13.2,.572,3.16)
   steps(f,0,2.907,13.31)
   B('#b0b0ab',-11.44,.246,1.496,9.12,.217,2.41,'',0,0,.066)
   f.bar('#8e999a',-15.946,1.051,2.492,-6.892,1.703,2.492,.086)
   // Narrow path to the recessed main door, low hedges, cycle stands,
   // wall screens and openable sashes across the top gallery.
   const path=[[0,3.87],[.076,9.353],[-3.912,16.157],[-3.218,20.615],[1.78,29.447],[3.541,40.931],[4.591,52.64]]
   for(let k=1;k<path.length;k++){
     const [x0,z0]=path[k-1],[x1,z1]=path[k]
     const angle=Math.atan2(x1-x0,z1-z0)
     const p=f.off((x0+x1)/2,(z0+z1)/2,angle),len=Math.hypot(x1-x0,z1-z0)
     p.block('#c6c5bd',0,.075,0,4.509,.147,len+.99)
     for(let s of [-1,1])p.block('#858a84',s*2.205,.144,0,.187,.119,len+.556)
   }
   for(let s of [-1,1]){
     B('#b3baad',s*9.74,.134,5.489,9.72,.247,4.831)
     for(let k=-2;k<=2;k++){
       const a=s*9.737+k*1.422
       for(let i of [-1,1])B('#6a7c82',a+i*.491,.775,5.641,.097,1.131,.088,'metal')
       B('#94a09f',a,1.357,5.642,1.064,.092,.103,'metal')
     }
     B('#c3c3b9',s*14.011,.211,17.896,2.13,.362,13.616)
     for(let i=0;i<8;i++){
       const [a,b]=f.xy(s*14.021,12.104+i*1.597)
       add(hedgeShape,i%2?'#63764e':'#526238',a,.857,b,1.924,1.279,2.135,.41*i)
     }
   }
   for(let a of [-8.554,-2.849,2.849,8.554]){
     const n=a<0?-1:1
     for(let j=2;j<5;j++){
       const y=j*4.034+2.837
       B('#253c49',a+n*1.148,y,-.205,.91,1.919,.083,'glass',-.408*n)
       B('#858d83',a+n*1.594,y,-.03,.082,2.051,.076,'metal')
     }
   }
   for(let [x,z,a]of [[483.047,1819.998,pi],[483.7,1774.41,0]]){
     const b=make(x,z,a)
     for(let j=1;j<6;j++){
       b.block('#acaead',0,j*F+.155,1.187,6.321,.302,2.662)
       b.win(0,j*F+.987,2.589,6.08,1.508,'#d8e3e5','glassRail')
       b.block('#425970',0,j*F+2.407,.304,4.681,3.602,.54,'glass')
       b.block('#657884',0,j*F+2.397,.628,.172,3.718,.195,'metal')
     }
     for(let t of [-1,1])b.block(cream,t*3.092,16.685,1.266,.418,24.047,2.778)
   }
   const p=f.off(0,-11.44,pi)
   for(let s of [-1,1])for(let j=0;j<5;j++)for(let k=0;k<5;k++)p.win(s*(2.14+j*4.267),2.583+4.64*k,.095,2.52,2.688)
   // Three staggered western returns, connected above the path.
   for(let [x,z] of [[390.29,1750.91],[388.4,1796.82],[385.46,1841.5]])wing(make(x,z),24.34,18.15,1,4,{l:2.84,r:2.59,ends:[true,false],seed:2})
   link(make(402.28,1777.87),3.171,23.58,4.84,22.48)
   link(make(399.421,1813.24),3.258,17.26,4.84,22.48)
   link(make(399.11,1835.96,E),3.471,5.793,5.36,22.48)
   for(const [x,z]of [[496,1772],[484,1813],[487,1778],[502,1807]])tree(x,z,5,0)
 }
 // C and A have offset service annexes. The old 1832 m row was a second
 // copy of B and cut right through its southern return.
 wing(make(430.66,1700.1),98.66,18.71,1,16,{l:5.71,r:4.32,seed:4})
 wing(make(422.31,1897.69),101.31,18.92,1,16,{l:5.88,r:4.71,seed:7})
 for(const [x,z,z0,r] of [[493.92,1700.62,1728.16,1],[484.73,1898.23,1874.56,-1]]){
   const p=make(x-9.92,z,E)
   rotunda(p,8.697,1,.84)
   link(make(x-12.883,(z+z0)/2),3.41,Math.abs(z-z0)-14.247,5.173,19.2)
   p.block(cream,0,4.051,-2.27,14.073,8.08,5.741)
   p.hit(0,-2.27,14.073,5.741,8.73)
   wing(make(x-3.17,z0),39.88,17.91,1,6,{l:4.18,r:4.19,seed:r===1?8:6})
 }
 // 2号楼. Each of G/E/C turns twice. The southern wing A closes the court.
 function endTwo(f,w,d,name,west){
   const S=f.block
   S(core,0,H/2,0,w,H,d)
   f.hit(0,0,w,d,H+.84)
   for(let s of [-1,1]){
     const p=f.off(0,s*d/2,s<0?pi:0),B=p.block
     B('#93a2ac',0,2.29,.041,w,4.58,.163)
     const count=west?4:3
     for(let i=0;i<count;i++){
       const u=((i+.5)/count-.5)*(w-9.19)+s*(west?3.89:-3.89)
       for(let k=0;k<6;k++){
         p.win(u,2.45+k*F,.158,i===0?1.883:2.203,i===0?1.879:2.659,k%3?'#e0e7ee':'#b9c6d2')
         if(i>0&&i<count-1)B('#807676',u+1.826,2.92+k*F,.217,.257,.257,.241)
       }
       if(i===1)B('#b0bbbd',u-2.125,14.886,.13,.427,29.68,.361)
     }
     const x=s*(west?-1:1)*(w/2-4.728)
     B('#2c5274',x,14.749,.052,8.976,28.06,.305)
     for(let j of [-1,1])for(let k=1;k<6;k++){
       const u=x+j*2.281,y=k*F
       p.win(u,y+2.188,.289,2.27,2.69)
       B(j*s<0?blue:ivory,u,y+.427,.917,4.49,1.059,1.982)
       B(ivory,u-2.21,y+2.651,.72,.296,4.55,1.899)
       rail(p,u,y+1.201,1.803,4.242,.782)
     }
     B('#e0ded8',x,H-.321,1.044,9.34,.694,2.33)
     if((west&&s===1)||(!west&&s===-1)){
       door(p,x,.36,5.731,3.91,.406,4)
       B(blue,x+1.747,4.478,1.514,13.452,.72,3.37)
       B('#b5bab9',x-4.17,2.205,2.798,.519,4.428,.493)
       steps(p,x,.667,7.193,3)
     }
     if(name&&s===-1){
       B(core,5.18,28.925,.144,16.264,2.738,.473)
       p.label('海天苑2号楼',5.258,28.922,.498,14.627,2.364,gold)
     }
   }
   stair(f.off(west?-w/2:w/2,0,west?-E:E),d,2)
   rooftop(f,w,d,2)
   S(core,west?-5.61:5.61,H+.986,0,10.738,1.979,d)
 }
 for(let i=0;i<3;i++){
   const X=530.74-4.23*i,Z=1957.13+68.53*i
   endTwo(make(X+13.56,Z),27.12,16.42,false,true)
   const dx=54.314,dz=23.942,w=Math.hypot(dx,dz)+3.648,a=-Math.atan2(dz,dx)
   wing(make(X+27.12+dx/2,Z+dz/2,a),w,16.42,2,10,{l:1.249,r:1.254,ends:[false,false],seed:i*7,court:1})
   endTwo(make(X+97.554,Z+dz),32.24,16.42,i===0,false)
   if(i<2)spine(X+14.52,Z+8.198,Z+60.302,18.258,27.67,5,2)
 }
 spine(537.51,2102.46,2173.84,18.502,39.32,5,2)
 wing(make(580.12,2183.12,-.032),118.483,17.31,2,18,{l:10.35,r:8.73,seed:7,court:-1})
 // Shared drying terrace above an open service arcade, No. 2. The
 // published photo records the deck, planter and steel racks. Height,
 // seat within this court, and support pitch are an interpretation.
 {
   const f=make(566.23,2142.772),B=f.block,w=38.761,d=22.314
   B('#a4a39d',0,4.812,0,w,.81,d)
   B('#825f4c',0,5.24,0,w-.13,.137,d-.155)
   f.hit(0,0,w,d,5.356,4.377)
   for(let i=-29;i<=29;i++)B(i%3?'#92705d':'#a38168',i*.644,5.325,0,.608,.062,d-.196)
   for(let i=-2;i<=2;i++)for(let j of [-1,1]){
     const u=i*8.712,v=j*9.577
     B('#b6b5ae',u,2.251,v,.788,4.51,.849)
     f.hit(u,v,.788,.849,4.523)
     B('#818888',u,.383,v,.906,.766,.972)
     if(j<0)B('#aeadab',u,4.195,0,1.099,.689,20.319)
   }
   for(let s of [-1,1]){
     const k=f.off(0,s*(d-.33)*.5,s<0?pi:0)
     k.block('#abaca8',0,5.943,0,w,1.513,.341)
     k.block('#c1c1b8',0,6.737,0,w+.054,.115,.437)
     k.block('#999b96',0,5.458,0,w,.135,.462)
     for(let j=-6;j<=6;j++)k.block('#979790',j*3.077,5.942,0,.062,1.488,.373)
     const g=f.off(s*(w-.266)*.5,0,s*E)
     for(let j of [-1,1])g.block('#a5a8a8',j*8.391,5.943,0,5.384,1.513,.343)
     if(s>0)g.block('#b9b8b3',0,5.943,0,11.727,1.513,.342)
   }
   for(let j of [-1,0,1]){
     const v=j*6.038
     for(let i=-4;i<=4;i++){
       const u=i*3.593
       B('#cacdcb',u,6.855,v,.086,3.056,.089,'metal')
       B('#878a84',u,5.441,v,.389,.168,.362,'metal')
       B('#ccd2cf',u,8.203,v,.122,.136,1.517,'metal')
     }
     for(let t of [-1,1])B('#bac5c5',0,8.279,v+t*.689,28.975,.071,.074,'metal')
     B('#99a3a4',0,8.378,v,29.104,.081,.086,'metal')
   }
   for(let [u,v]of [[-12.714,3.432],[11.753,-3.263],[-4.946,-8.796],[4.947,4.223]]){
     const a=f.off(u,v)
     a.block('#80523a',0,6.279,0,2.384,.447,.883)
     a.block('#60543c',0,6.534,0,2.314,.134,.827)
     for(let t of [-1,1]){
       a.block('#67412b',t*1.13,5.931,0,.142,1.173,.963)
       for(let i=-3;i<=3;i++)a.block('#8c603d',i*.233,5.714,t*.229,.064,.952,.082,'',0,0,t*.782)
     }
     for(let i=-4;i<=4;i++){
       const [x,z]=a.xy(.231*i,.135*Math.cos(i*2.47))
       add(hedgeShape,i%2?'#4c5e39':'#637049',x,6.647+.036*Math.sin(3.213*i),z,.579,.345,.534,.46*i)
       if(i%3!==0){
         add(hedgeShape,i%2?'#d07b78':'#f1c1ad',x,6.847,z,.157,.112,.171,.343*i)
         add(hedgeShape,'#b36066',x+.096,6.786,z+.087,.106,.079,.121,.217*i)
       }
     }
   }
 }
 // The curved curb in front of No. 2 and the two drain inlets stop short of
 // the adjoining roadway. Keep the narrower planted edge at the eastern end.
 {
   const f=make(595.412,1952.281,pi)
   for(let i=0;i<17;i++){
     const a=(i-8)*.0347,p=f.off(Math.sin(a)*129.73,129.73*(Math.cos(a)-1),a)
     p.block('#bebdb6',0,.388,0,4.684,.737,.564)
     p.block('#d1d2cc',0,.819,0,4.697,.131,.664)
     p.block('#818f66',0,.283,-1.558,4.706,.55,2.616)
     p.block('#babab6',0,.301,-2.955,4.752,.615,.327)
     if(i===4||i===11)p.block('#536064',0,.079,.651,1.67,.076,.56,'metal')
   }
   const e=make(635.37,1969.614,pi)
   e.block('#aaaead',0,.136,0,18.641,.231,5.292)
   for(let i=-3;i<=3;i++)e.block('#717d80',i*2.552,.263,0,.059,.046,5.274)
 }
 // 5号楼 in late 2026. The construction office projects completion in
 // December 2027. Model the topped-out site, not the finished render.
 function works(f,w,d,index){
   const B=f.block
   const bays=Math.round(w/6.77),pitch=w/bays
   B('#a2988a',0,.182,0,w+.24,.363,d+.25)
   B('#787971',0,14.224,-.11,w-1.95,H-1.076,2.863)
   f.hit(0,0,w,d,H+.31)
   for(let j=0;j<=bays;j++){
     const u=j*pitch-w/2
     for(let s of [-1,1])B('#a69f92',u,H/2,(d/2-.634)*s,.686,H,.675)
     if(j===bays)break
     if(j%6===2)B('#a8a394',u+pitch/2,H/2,0,pitch,H,d-.81)
     for(let k=0;k<6;k++){
       const y=F*k
       if(k<3&&(j+k+index)%5!==1){
         B('#90887e',u+pitch/2,y+1.453,0,pitch-.713,2.968,d-2.29)
         B('#7d7166',u+pitch*.199,y+3.276,0,pitch*.26,2.618,d-2.321)
       }
     }
   }
   for(let k=1;k<=6;k++){
     B('#b5b0a5',0,k*F-.193,0,w+.661,.392,d+.454)
     B('#817e76',0,k*F-.638,0,w+.112,.514,d-.456)
   }
   for(let s of [-1,1]){
     const p=f.off(0,(d/2+.938)*s,s<0?pi:0),M=p.block
     for(let j=0;j<=bays*2;j++){
       const u=(j*.5-bays*.5)*pitch
       M('#7d817b',u,15.477,0,.102,30.99,.106,'metal')
       if(j<bays*2&&j%3===0){
         p.bar('#858c86',u,7.134,.087,u+pitch,16.91,.087,.151)
         p.bar('#858c86',u,16.91,.087,u+pitch,7.134,.087,.151)
       }
     }
     for(let k=0;k<9;k++)M(k===8?'#c89648':'#85867c',0,3.486*k+1.247,.091,w,.137,.151,'metal')
     for(let j=0;j<bays;j++){
       const u=((j+.5)/bays-.5)*w
       const h=F*((j+index)%6===0?1.21:2.31)
       M(j%3===0?'#56857a':'#427969',u,H+.927-h/2,-.167,pitch-.074,h,.113)
       M('#829995',u,H+.898,-.059,pitch,.127,.101)
       rail(p,u,H+1.54,-.143,pitch,1.222,'#d1ba89')
     }
     B('#a79e94',s*(w/2-4.68),H+.911,0,7.774,1.805,5.868)
   }
 }
 for(let [i,x,z,w] of [[0,433.82,1961.69,101.69],[1,437.95,2027.23,117.14],[2,434.29,2099.59,118.81],[3,429.54,2166.81,117.21]]){
   works(make(x,z),w,20.919,i)
 }
 // Low side wings under assembly, clearance for vehicle circulation.
 for(let [x,z,d] of [[393.63,1987.76,32.67],[472.08,1994.44,45.473],[388.76,2063.51,51.83],[382.44,2132.75,46.38],[467.72,2140.76,32.13]]){
   const f=make(x,z,E)
   for(let k=1;k<=3;k++)f.block('#a79e92',0,k*F,0,d,.55,15.746)
   for(let s of [-1,1])for(let i=0;i<=5;i++)f.block('#928c81',d*(i/5-.5),7.212,s*7.125,.591,14.49,.591)
   f.hit(0,0,d,15.08,14.78)
 }
 function hoarding(f,w){
   f.block('#718692',0,1.653,0,w,3.317,.234,'metal')
   f.block('#bdc4c3',0,3.326,0,w,.162,.331,'metal')
   f.block('#5b6a70',0,.307,0,w,.641,.39)
   let n=Math.ceil(w/4.729)
   for(let k=0;k<=n;k++)f.block('#a6b0b3',w*(k/n-.5),1.835,.129,.179,2.991,.171,'metal')
   f.hit(0,0,w,.41,3.45)
 }
 // The street and its sidewalk are not north-aligned. The old straight
 // fence crossed the walk at both ends and its gateway faced the end wall
 // of the second range. Open onto the actual gap between ranges 2 and 3.
 function fence(a,b,c,d){
   const f=make((a+c)/2,(b+d)/2,Math.atan2(b-d,c-a))
   hoarding(f,Math.hypot(c-a,d-b))
   return f
 }
 fence(498.22,1945.11,367.5,1941.94)
 fence(367.5,1941.94,367.5,2186.587)
 fence(367.5,2186.587,496.11,2186.587)
 fence(496.11,2186.587,498.22,2111)
 const f=fence(498.22,2111,498.22,2060)
 fence(498.22,2044,498.22,1945.11)
 f.label('海天苑学生宿舍（四期）',13,2,.32,18.51,2.21,'#e4eae9','#415c70')
 const gate=make(498.22,2052,E)
 for(const s of [-1,1]){
   const u=s*8.142
   gate.block('#50616a',u,2.792,0,.926,5.568,1.07,'metal')
   gate.block('#c3c9c5',u,5.639,0,1.104,.209,1.198)
   gate.block('#c78e40',u,.723,.01,1.112,1.442,1.221)
   for(let j=0;j<3;j++)gate.block('#363c3d',u,.213+.451*j,.011,1.137,.211,1.24)
   gate.hit(u,0,1.14,1.246,5.748)
   // Retracted gates do not occupy the entrance or project over the walk.
   gate.block('#404b50',s*11.436,1.81,-.581,6.53,3.612,.22,'metal')
   for(let i=0;i<11;i++)gate.block('#748895',s*(8.61+.544*i),1.964,-.742,.472,3.173,.142,'metal')
 }
 // Junction with the outer walk of source road 27. Its west edge is
 // x=502.46916-.040255*(z-2052). Stop at the sidewalk, below its top.
 const apron=make(502.46916,2052,-Math.atan(.040255))
 apron.block('#aaa69b',-3.146,.084,0,6.326,.172,13.891)
 for(let j of [-1,0,1])apron.block('#868781',-3.141,.173,j*3.436,6.26,.012,.058)
 const B=kit.box
 // Work-yard slabs and access track. No geometry is added to the asphalt.
 B('#938778',432,.011,2064.664,128.36,.046,242.61)
 for(const [x,z,w,d] of [[448.29,2050.72,97.62,8.94],[444.53,2078.19,90.34,9.14],[404.22,2064.405,9.71,18.43],[483.885,2064.405,9.5,18.43]]){
   B('#a7a293',x,.046,z,w,.048,d)
   const long=w>d
   for(let s of [-1,1]){
     B('#958f82',x+(long?0:s*2.37),.073,z+(long?s*2.372:0),long ? w : .527,.011,long ? .527 : d)
   }
 }
 for(let j=0;j<13;j++){
   B('#7f7c71',404.606+j*7.411,.08,2050.72,.075,.018,8.937)
   if(j<12)B('#858176',406.984+j*7.411,.08,2078.186,.075,.018,9.124)
 }
 for(let j=0;j<2;j++){
   const p=make(491.777+j*1.944,2050.72)
   p.block('#576166',0,.089,0,1.672,.102,8.91,'metal')
   for(let i=-6;i<=6;i++)p.block('#7a8583',0,.159,i*.666,1.61,.059,.219,'metal')
 }
 // Temporary plant is confined to the hoarding. Keep the yard access
 // clear between the two eastern fence segments.
 make(439,2061,-1.157).hit(0,0,7.82,7.82,.92)
 kit.wall(439,2061,3.76,3.76,54.8)
 for(const [x,z] of [[453.916,1948.19],[416.71,2040.73]]){
   kit.wall(x,z,6.41,4.59,33.5)
 }
 southStudio(kit.scene,[63,64,65,66])
}
