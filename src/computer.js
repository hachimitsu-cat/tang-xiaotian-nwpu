// School of Computer Science. The west entrance is the local +Z elevation.
// Local +X points south. The light limestone box and the open portal are
// intentionally asymmetric, as in the photographs of the west approach.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {venueFinish} from './stadium.js'

export function computer(scene,wall,trees=[]){
 const X=1478.4,Z=930.5,pi=Math.PI,tau=2*pi
 const root=new T.Group();root.name='计算机学院';root.rotation.y=-pi/2
 root.position.set(X,0,Z);scene.add(root)
 const geo=[],tr=new T.Object3D(),cube=new T.BoxGeometry()
 const granite='#9e9e9a',sand='#ebe9e2',deep='#3a4044',steel='#aaaeb0',white='#f5f4ee',glass='#365166'
 function add(g,k,c,x,y,z,w=1,h=1,d=1,ax=0,ay=0,az=0){
   const part=g.index?g.toNonIndexed():g.clone()
   tr.position.set(x,y,z);tr.rotation.set(ax,ay,az,'YXZ');tr.scale.set(w,h,d);tr.updateMatrix()
   part.applyMatrix4(tr.matrix);part.deleteAttribute('uv')
   const col=new T.Color(c),n=part.attributes.position.count,cs=new Float32Array(n*3)
   for(let i=0;i<n;i++)col.toArray(cs,i*3)
   part.setAttribute('color',new T.BufferAttribute(cs,3));part.setAttribute('finish',new T.BufferAttribute(new Float32Array(n).fill(k),1));geo.push(part)
 }
 // Reuse one unit cell per finish. This avoids expanding every mullion
 // and condenser to 36 duplicate vertices in the native geometry export.
 const pools=new Map(),helper=new T.Object3D()
 function box(k,c,x,y,z,w,h,d,ax=0,ay=0,az=0){
   const type=k===1?'glass':k===2?'frames':k===4?'paving':k===5?'leaves':'stone'
   if(!pools.has(type))pools.set(type,[])
   helper.position.set(x,y,z);helper.rotation.set(ax,ay,az,'YXZ');helper.scale.set(w,h,d);helper.updateMatrix()
   pools.get(type).push([helper.matrix.clone(),new T.Color(c)])
 }
 function commit(){
   for(const [type,list] of pools){
     const material=new T.MeshLambertMaterial()
     material.customProgramCacheKey=()=> 'computer-'+type
     const batch=new T.InstancedMesh(cube,material,list.length)
     list.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
     batch.castShadow=type!=='glass';batch.receiveShadow=true;batch.computeBoundingSphere()
     root.add(batch)
   }
 }
 const cylinder=(k,c,x,y,z,r,h,top=r,n=12)=>add(new T.CylinderGeometry(top,r,h,n),k,c,x,y,z)
 const obstacle=(x,z,w,d,h,lo=0)=>wall(X-z,Z+x,d,w,h,lo)
 function letters(x,y,z,w,h,reverse=false){
   const c=document.createElement('canvas');c.width=1536;c.height=248
   const a=c.getContext('2d'),gold=a.createLinearGradient(0,8,0,229)
   gold.addColorStop(0,'#fff3b5');gold.addColorStop(.23,'#f9d472');gold.addColorStop(.42,'#fac43c');gold.addColorStop(.84,'#ce8319');gold.addColorStop(1,'#f4cc72')
   a.textAlign='center';a.textBaseline='middle';a.font='bold 211px "STKaiti","KaiTi","Microsoft YaHei"'
   ;[...'计算机学院'].forEach((ch,i)=>{
     a.save()
     const u=154+i*307
     a.fillStyle='#633810';a.shadowColor='#211300d8';a.shadowBlur=11;a.shadowOffsetX=6;a.shadowOffsetY=11
     a.fillText(ch,u+6,133);a.restore();a.fillStyle=gold;a.fillText(ch,u,123)
   })
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))
   m.position.set(x,y,z);m.rotation.y=reverse?pi:0;root.add(m)
 }
 // Granite courses and painted edge reveals are independent of reflections.
 function glassUnit(x,y,z,w,h,front=1,blind=false){
   box(7,'#2b3437',x,y,z,w,h,.21)
   box(1,blind?'#888981':glass,x,y,z+.122*front,w-.21,h-.19,.052)
   box(2,'#414849',x,y+h*.238,z+.18*front,w,.073,.076)
   box(2,'#444947',x,y,z+.179*front,.072,h,.082)
   box(7,'#6a7072',x,y-h*.51,z+.286*front,w+.04,.098,.47)
   if(blind)for(let j=0;j<8;j++)box(2,'#c0beb2',x,y+h*(.39-j*.064),z+.165*front,w-.244,.032,.031)
 }
 function air(x,y,z,f){
   box(7,'#7b7769',x,y-.497,z,1.39,.102,.86)
   box(7,'#e2dfcf',x,y,z,1.32,.936,.59)
   add(new T.CylinderGeometry(.386,.386,.04,14),7,'#606769',x-.17,y,z+f*.31,1,1,1,pi/2)
   for(let j=-3;j<=3;j++)box(2,'#d6d4cb',x-.17,y+j*.082,z+f*.35,.635,.036,.038)
   box(2,'#af6545',x+.445,y+.252,z+f*.307,.244,.09,.025)
 }
 // The aerial shows an L at the north of the courtyard, a separate
 // south hall and two narrow links. Keep the open side of the court.
 box(0,granite,-5.23,15.666,-8.48,46.46,31.332,14.9)
 obstacle(-5.23,-8.48,46.46,14.9,31.33)
 box(0,'#706a61',-8.81,13.67,-84.956,42.38,27.34,15.852)
 obstacle(-8.81,-84.956,42.38,15.852,27.34)
 {
   const s=-1,height=29.41
   box(0,'#8b877e',s*21.17,height*.5,-46.05,17.8,height,63.56)
   box(2,'#c4c9c8',s*21.17,height+.072,-46.05,17.98,.179,63.58)
   obstacle(s*21.17,-46.05,17.8,63.56,height+.19)
   for(let j=0;j<5;j++){
     let y=3.2+j*5.37
     for(let b=0;b<11;b++){
       let z=-17.73-b*5.426
       box(7,'#434742',s*30.08,y,z,.11,3.51,4.29)
       box(1,(b+j)%4?'#293c44':'#5e6971',s*30.16,y,z,.083,3.31,4.04)
       box(2,'#596061',s*30.27,y,z,.09,3.47,.111)
       box(2,'#5f6361',s*30.28,y+.77,z,.112,.094,4.13)
       box(2,'#c2bfae',s*30.36,y-1.79,z,.59,.12,4.34)
       box(1,'#385468',s*12.19,y,z,.135,3.18,3.94)
       if((b+j*2)%3===0)box(7,'#dad4ca',s*30.52,y-1.32,z-.89,.87,.86,1.3)
     }
   }
 }
 // The west facade: glazed ground floor, four courses of recessed balconies
 // and five finely proportioned jambs. The roof beam bridges a real void.
 box(0,'#a6a39c',-.67,29.64,-6.63,57.15,3.61,14.4)
 box(0,'#96968d',26.36,14.13,-.18,2.25,28.26,1.74)
 obstacle(26.36,-.18,2.25,1.74,31.45)
 obstacle(22.62,-6.63,10.1,14.4,31.45,27.84)
 box(2,steel,-.68,31.525,-6.64,57.43,.201,14.44)
 for(let j=0;j<123;j++)box(2,'#938e85',-28.66+j*.459,29.664,.604,.012,3.498,.019)
 letters(-14.7,29.73,.671,16.83,3.04)
 for(let k=0;k<4;k++)box(0,'#888987',-16.39+k*8.33,14.086,-.035,1.014,27.85,1.27)
 box(0,'#93908b',13.67,14.05,-.129,9.49,28.01,1.462)
 for(let j=0;j<5;j++){
   const y=3.02+j*5.49
   for(let i=0;i<4;i++)glassUnit(10.71+i*1.951,y,.65,1.062,3.762)
   for(let b=0;b<3;b++){
     let x=-12.21+b*8.33
     box(7,deep,x,y,-.943,7.34,5.14,.18)
     for(let s of [-1,1])glassUnit(x+s*1.82,y+.38,-.784,3.19,3.612,1,(j+b*2+s)%4===0)
     box(0,sand,x,y-2.202,-.081,7.316,1.107,1.186)
     box(2,'#757165',x,y-1.604,.214,7.452,.12,.788)
     for(let s of [-1,1])box(7,'#888574',x+s*2.163,y-1.237,.363,.042,.694,.057)
     box(7,'#828076',x,y-.883,.374,7.33,.046,.057)
     if((b+j)%3===1&&j>0)air(x+2.73,y-1.137,.095,1)
   }
   if(j===1||j===3)air(16.84,y-1.61,1,1)
 }
 // Perforated limestone screen over the recessed foyer, matching the
 // alternating stone panels and two windows at the corner.
 box(0,'#e5e2d8',-22.78,16.177,-3.31,11.98,21.531,13.68)
 box(0,'#f9f8f2',-22.78,5.39,-3.38,12.03,.24,13.77)
 for(let j=0;j<6;j++){
   const y=13.53+j*2.28
   for(let i=0;i<4;i++)box(7,'#4f5353',-24.79+i*2.284,y,3.568,.321,.337,.123)
   for(let i=0;i<4;i++)box(7,'#515553',-28.812,y,-.562-i*2.31,.119,.339,.327)
 }
 for(let y of [16.14,21.56]){
   glassUnit(-26.809,y,3.593,1.852,4.083)
   box(7,deep,-28.839,y,1.35,.17,4.24,1.673)
   box(1,glass,-28.996,y,1.35,.17,4.024,1.566)
   box(2,steel,-29.106,y,1.35,.061,4.031,.064)
 }
 for(let u of [-27.67,-17.6])box(0,'#bfbbb3',u,2.673,2.599,.86,5.35,.917)
 for(let i=0;i<5;i++){
   let x=-26.82+2*i
   glassUnit(x,2.55,-.719,1.993,4.86)
   box(2,'#bbc3c4',x+.251,2.097,-.477,.065,1.27,.073)
 }
 for(let i=0;i<4;i++){
   box(0,'#c4bcb6',-22.77,.37-i*.091,4.4+i*.851,12.67,.734-i*.189,.853)
   obstacle(-22.77,4.4+i*.851,12.67,.853,.735-i*.184)
 }
 for(let x of [-25.6,-19.34]){box(7,'#4d5557',x,1.31,3.72,1.092,1.688,.133,.22);box(7,'#e8ddbb',x,1.31,3.83,.908,1.462,.106,.22)}
 // Courtyard facades and recessed windows facing the garden.
 for(let j=0;j<5;j++)for(let b=0;b<6;b++){
   let x=-13.27+b*5.3,y=2.88+j*5.15
   if(b<5)glassUnit(x,y,-76.908,4.28,3.17)
   glassUnit(x,y,-16.013,4.28,3.31,-1)
 }
 // The east approach has an asymmetric run of recessed balconies beside
 // a round stair. Frames, deep returns, rails and the off-white spandrels
 // were measured from the university's oblique view rather than repeated
 // from the west facade.
 const ash='#665f58',lintel='#746f66',basalt='#484640',tile='#b9ab9a'
 box(0,lintel,-8.81,28.832,-86.683,42.414,3.16,19.415)
 box(7,'#4f4b45',-8.81,27.247,-94.632,42.393,.147,3.479)
 box(7,'#867f74',-8.81,30.429,-86.69,42.624,.173,19.609)
 obstacle(-8.81,-94.637,42.453,3.557,30.504,27.179)
 letters(4.378,28.882,-96.482,11.713,2.271,true)
 // Wider piers interrupt the slender uprights on either side of the
 // middle pair. The two dark wells by the stair have no cream rail.
 const piers=[[11.427,1.911],[7.889,.71],[3.251,.779],[-1.513,.52],[-4.784,.646],[-8.928,1.034],[-11.512,1.775],[-14.816,.6],[-17.676,.869],[-29.401,1.206]]
 for(const [u,w] of piers){
   box(0,ash,u,13.637,-94.59,w,27.274,3.614)
   box(7,'#3b3a38',u,1.054,-94.611,w+.032,2.108,3.657)
   obstacle(u,-94.58,w,3.626,27.356)
   for(let k=0;k<5;k++){
      const h=5.424*k+4.855
      box(2,'#393632',u,h,-96.406,w,.057,.051)
      if(w>2)box(2,'#92887b',u-w*.477,h-2.382,-96.416,.069,4.84,.062)
   }
 }
 for(let b=0;b<8;b++){
   const A=piers[b],B=piers[b+1],a=A[0]-A[1]/2,c=B[0]+B[1]/2
   const x=(a+c)/2,w=a-c,well=b>=6,narrow=b===0||b===5
   const depth=well?-92.95:-94.973
   for(let j=0;j<5;j++){
      const base=j*5.424,y=base+2.772
      box(7,well?'#393835':'#544e48',x,y,-92.979,w-.011,5.379,.179)
      for(let s of [-1,1])box(7,'#413c37',x+s*(w*.5-.072),y,-94.412,.139,5.376,2.946)
      if(!well){
         box(0,'#5e574f',x,y,-93.91,w-.032,5.373,2.038)
         const nw=w*(narrow?.738:b===2?.873:.901)
         glassUnit(x,y+.198,depth,nw,3.614,-1,(j*3+b*2)%5===1)
         if(!narrow&&nw>2.36){
            for(let t of [-1,1])box(2,'#424541',x+t*nw*.274,y+.246,depth-.226,.099,3.663,.118)
            if((j+b)%4===0){
               const sx=x+.217*nw
               box(2,'#9e9b8c',sx,y+.32,depth-.194,.532,3.016,.047)
               for(let i=0;i<10;i++)box(2,'#c9beaa',sx,y-.853+.266*i,depth-.232,.507,.051,.057)
            }
         }
      }else{
         glassUnit(x,y+.377,depth-.124,w-.493,3.829,-1)
      }
      // A real slab at every level produces the shadow over the next bay.
      box(7,'#716859',x,base+.138,-94.467,w+.012,.371,3.208)
      box(0,'#cec4b4',x,base+.585,-95.801,w,1.159,.523)
      box(2,'#736d60',x,base+1.196,-95.821,w,.082,.617)
      if(j>0&&!well){
         box(2,'#454b48',x,base+2.072,-95.802,w,.115,.139)
         for(let i of [-1,1]){
            const t=x+i*(w/2-.137)
            box(2,'#606059',t,base+1.646,-95.798,.073,.836,.099)
            if(!narrow)box(2,'#62625c',t-i*.179*w,base+1.646,-95.798,.063,.836,.088)
         }
         if(!narrow){
            const t=x+(b%2?.31:-.31)*w
            box(1,'#445455',t,base+1.635,-95.69,w*.308,.782,.063)
            for(let i=0;i<5;i++)box(2,'#727873',t,base+1.343+.151*i,-95.749,w*.305,.042,.058)
         }
         if((b===1&&j===3)||(b===2&&j===4)||(b===4&&j===4)||(b===3&&j===1)||(b===2&&j===2)){
            const t=x+(b===1?.136:-.213)*w
            air(t,base+1.742,-95.937,-1)
            box(2,'#aea99b',t+.526,base+1.32,-95.03,.077,.073,1.548)
            box(2,'#bbb9a7',t+.539,base+1.454,-95.714,.076,.497,.101)
         }
      }
   }
   obstacle(x,-95.819,w,.587,1.236)
 }
 // Recessed slit windows in a cylindrical shell. Stone panels stop at
 // each opening, with the inner glazing and louvres set back from the rim.
 // The odd flights shift by half a bay, clearly visible above the trees.
 const sx=-22.789,sz=-92.398,rad=6.683,arc=tau/9
 cylinder(7,'#383938',sx,13.609,sz,6.077,27.218,6.077,48)
 const shell=(finish,color,h,y,a,span,count=6,r=rad)=>{
   add(new T.CylinderGeometry(r,r,h,count,1,true,a,span),finish,color,sx,y,sz)
 }
 const radial=(material,color,angle,r,u,y,w,h,d)=>{
   box(material,color,sx+Math.sin(angle)*r+Math.cos(angle)*u,y,
       sz+Math.cos(angle)*r-Math.sin(angle)*u,w,h,d,0,angle)
 }
 for(let k=0;k<5;k++){
   const y=k*5.424+2.874,offset=.028+(k%2?.5:0)*arc
   shell(0,tile,k?1.502:.925,k?y-2.711:.462,0,tau,60)
   shell(7,'#856f61',.038,y-1.943,0,tau,60,rad+.008)
   for(let n=1;n<=7;n++){
      const a=n*arc+offset,span=.105
      shell(0,tile,3.923,y,a+span/2,arc-span,7)
      for(let t of [-1,1]){
         radial(7,'#65584e',a,6.379,t*.352,y,.074,3.932,.636)
         radial(7,'#6e6259',a,6.377,0,y+t*1.922,.674,.092,.641)
      }
      radial(1,'#30424b',a,6.133,0,y,.682,3.832,.082)
      for(let h of [-1.112,.881])radial(2,'#4d5554',a,6.224,0,y+h,.678,.081,.117)
      if(k===2||k===4)for(let j=0;j<5;j++)radial(2,'#868783',a,6.253,0,y-1.752+.133*j,.582,.051,.103)
      for(let i=1;i<=3;i++)radial(2,'#938378',a+i*arc/4,rad+.007,0,y-.165,.028,5.384,.037)
   }
 }
 shell(0,tile,.714,26.888,0,tau,60)
 cylinder(7,'#70665d',sx,27.144,sz,rad+.078,.153,rad+.078,48)
 // Stepped collision bands fit the arc and leave the adjacent road clear.
 for(let i=-4;i<=4;i++){
    const x=i*1.426,span=Math.sqrt(rad**2-x*x)
    obstacle(sx+x,sz-span*.5,1.457,span,27.218)
 }
 for(let b=0;b<4;b++){
   let x=-16+11*b
   box(2,steel,x,31.566,-9,4.51,1.76,2.93)
   box(7,'#788585',x,32.56,-9,3.65,.23,2.38)
 }
 // East side return and inset hanging gallery over the passage. A narrow
 // glazed strip in the orthophoto links the dark-roof hall to this corner.
 for(let n=0;n<2;n++){
    const x=n?-30.066:12.429,sg=n?-1:1
    for(let j=0;j<5;j++){
       const h=2.891+j*5.339
       box(7,'#5e5650',x,h,-90.742,.496,5.336,8.071)
       for(let i=0;i<3;i++){
          const z=-79.193-3.11*i
          box(1,'#334952',x+.142*sg,h,z,.227,3.361,1.968)
          box(7,'#b1a89c',x+.253*sg,h-1.768,z,.542,.172,2.208)
          box(2,'#6f706b',x+.289*sg,h+.768,z,.108,.071,1.971)
       }
       box(7,'#867c71',x+.338*sg,h+2.317,-85.04,.296,.216,15.945)
    }
 }
 box(7,'#666760',21.19,13.258,-81.931,17.808,14.901,5.61)
 box(7,'#818381',21.19,20.893,-81.931,17.847,.347,5.933)
 obstacle(21.193,-81.931,17.852,5.915,21.064,5.808)
 for(let s of [-1,1]){
    const z=-81.931-2.781*s
    for(let k=0;k<4;k++){
       const y=7.814+3.648*k
       box(1,'#394951',21.17,y,z,17.789,3.126,.181)
       box(0,'#8b877e',21.17,y-1.801,z,17.745,.496,.641)
    }
    for(let i=0;i<9;i++)box(2,'#848888',13.091+2.049*i,13.261,z-s*.174,.141,14.902,.181)
 }
 // Exposed side of the west slab above the corner arcade.
 for(let j=0;j<5;j++){
   const y=2.891+5.398*j
   for(let i=0;i<3;i++){
      const z=-3.634-4.636*i
      box(7,'#575b58',18.042,y,z,.203,3.978,3.042)
      box(1,'#3e5863',18.166,y,z,.086,3.811,2.867)
      box(2,'#646963',18.268,y+.851,z,.147,.102,3.021)
      box(2,'#525952',18.264,y,z,.148,3.816,.093)
      box(7,'#b3b0a7',18.254,y-2.064,z,.722,.237,3.177)
   }
   box(7,'#918e84',18.181,y+2.32,-8.611,.456,.332,14.501)
 }
 for(let k=0;k<4;k++){
    const z=-2.458-4.125*k
    box(7,'#756f68',18.336,14.054,z,.361,27.923,.479)
    box(2,'#98958d',18.516,14.131,z,.104,27.717,.081)
 }
 obstacle(18.221,-8.472,.575,14.856,27.824)
 // The west connection is slender. Keep a real route on both sides of
 // the low canopy between the entry pier and the teaching wing.
 box(7,'#929086',25.498,6.378,-20.376,4.788,.403,13.825)
 box(1,'#48616b',25.498,6.634,-20.376,4.429,.164,13.618)
 obstacle(25.498,-20.376,4.801,13.866,6.763,6.169)
 for(let t of [-1,1]){
   box(7,'#b6b4ab',25.498+2.298*t,6.559,-20.376,.235,.624,13.944)
   for(let v of [-14.231,-24.73]){
      box(7,'#7e786e',25.498+2.124*t,3.132,v,.388,6.264,.492)
      obstacle(25.498+2.124*t,v,.388,.492,6.264)
   }
 }
 for(let j=0;j<8;j++)box(2,'#94948e',25.498,6.774,-14.239-1.761*j,4.414,.16,.134)
 box(7,'#949188',29.032,6.471,-26.146,3.424,.497,3.981)
 obstacle(29.032,-26.146,3.424,3.981,6.719,6.221)
 // South hall. The east elevation is set back eight units. Its deep
 // central aperture and the pale projecting stair are visible at left
 // in the same photograph as the round stair.
 const cap='#78766e',center=-56.283,half=30.039
 box(0,'#726d64',43.313,10.66,center,26.736,21.32,half*2)
 obstacle(43.313,center,26.736,half*2,21.32)
 box(7,'#686d66',43.32,21.399,center,26.777,.174,half*2+.194)
 for(const s of [-1,1]){
    box(7,cap,43.319+s*13.198,21.772,center,.354,.737,half*2+.226)
    box(7,cap,43.318,21.772,center+s*(half-.102),26.298,.737,.362)
    const z=center+s*(half+.057)
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
       const x=32.92+5.086*i
       glassUnit(x,2.815+j*5.198,z+s*.089,i===0||i===4?1.362:4.336,3.276,s)
       box(7,'#aca89a',x,.544+j*5.198,z+s*.588,4.589,1.161,.318)
    }
    for(let i=0;i<6;i++)box(7,cap,30.357+i*5.086,10.528,z+s*.627,.693,21.062,1.291)
    box(0,'#746e62',43.311,20.469,z+s*.631,26.727,2.234,1.343)
    obstacle(43.311,z+s*.604,26.727,1.389,21.628)
 }
 for(let x of [35.048,51.717])box(0,'#6c665e',x,10.013,-86.959,2.526,20.026,1.586)
 box(0,'#bcb3a3',49.03,10.856,-88.445,8.136,10.702,3.517)
 box(7,'#aea696',49.034,16.294,-88.46,8.393,.252,3.748)
 obstacle(49.03,-88.455,8.234,3.568,16.431,5.505)
 for(let j=0;j<6;j++)for(let k=0;k<3;k++)box(7,'#605e58',47.19+1.716*k,6.628+1.67*j,-90.213,.307,.34,.125)
 for(let i=0;i<12;i++){
   const z=-28.705-i*4.978
   for(let j=0;j<4;j++){
     const y=2.91+5.13*j
     for(const s of [-1,1]){
       const x=43.313+s*13.409
       box(1,(i+j)%4?'#324650':'#4d5d68',x,y,z,.169,3.366,3.915)
       box(2,deep,x+.134*s,y,z,.179,3.354,.098)
       box(2,'#767a77',x+.145*s,y+.882,z,.146,.087,3.924)
       box(2,'#aaa89a',x+.281*s,y-1.781,z,.728,.137,4.278)
     }
   }
   for(let s of [-1,1])box(7,cap,43.313+s*13.735,10.439,z+2.34,.82,20.88,.811)
 }
 for(const z of [-66.368,-42.188]){
   box(7,'#535a5a',43.612,21.654,z,7.53,.465,20.211)
   for(let s of [-1,1]){
     box(1,'#54828e',43.612+s*1.784,22.221,z,3.811,.208,19.811,0,0,-s*.187)
     for(let i=0;i<8;i++)box(2,'#9a9d91',43.612+s*1.784,22.384,z+(i-3.5)*2.848,3.849,.213,.113,0,0,-s*.187)
   }
   box(2,'#999b90',43.612,22.744,z,.249,.171,20)
   obstacle(43.612,z,7.53,20.211,22.74,21.31)
 }
 box(0,'#85837c',41.491,22.768,-81.572,10.464,2.724,6.867)
 box(7,'#727772',41.491,24.193,-81.572,10.832,.197,7.237)
 for(let i=0;i<7;i++)box(2,'#545c5a',41.49,21.884+i*.232,-78.075,7.362,.078,.183)
 obstacle(41.491,-81.572,10.832,7.237,24.295,21.3)
 // The planted inner court now reaches the covered path. Slender stone
 // expansion joints, a centre lawn and low seats surround the through route.
 box(4,'#a7a59a',21.037,.032,-50.21,17.839,.076,66.458)
 box(4,'#aaa99e',31.616,.031,-19.664,24.86,.076,13.166)
 box(7,'#877f73',20.43,.212,-53.139,11.911,.391,32.728)
 box(5,'#4e692e',20.43,.419,-53.139,11.466,.113,32.249)
 obstacle(20.43,-53.139,11.911,32.728,.478)
 for(let i=0;i<5;i++){
    const z=-40.714-6.352*i
    trees.push({x:X-z,z:Z+20.566,h:6.863+(i%2)*1.393,style:i%3})
 }
 for(let i=0;i<12;i++)box(2,'#918f83',20.429,.079,-26.17-i*4.116,16.723,.019,.064)
 for(let x of [15.842,25.076]){
    box(7,'#b0a697',x,.466,-36.232,2.524,.817,.743)
    box(7,'#88877e',x,.944,-36.232,2.823,.144,.911)
    obstacle(x,-36.232,2.788,.886,1.01)
 }
 // The perforated west screen runs down towards the recessed entrance.
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   box(7,'#515553',-24.79+i*2.284,7.142+j*2.178,3.568,.317,.346,.114)
   box(7,'#555c59',-28.812,7.142+j*2.178,-.562-i*2.31,.119,.336,.333)
 }
 for(const u of [-27.67,-17.6])obstacle(u,2.599,.86,.917,5.35)
 obstacle(-22.78,1.283,11.983,4.455,26.942,5.272)
 for(let i=0;i<8;i++){
   const x=-26.892+i*1.244
   box(2,steel,x,5.182,1.826,.065,.103,3.016)
 }
 box(2,'#4f5a5a',-22.721,4.293,-.508,10.433,.667,.257)
 for(let i=0;i<3;i++)box(2,'#ece5d4',-25.791+i*3.02,5.109,2.437,.508,.094,.366)
 // Courtyard pavement, column recesses and two shaded planting beds.
 box(4,'#adaaa2',0,.038,-46.223,24.542,.086,60.724)
 for(let s of [-1,1]){
   box(7,'#8f8f83',6.151*s,.229,-49.415,6.054,.44,23.531)
   box(5,'#59644a',6.151*s,.453,-49.415,5.725,.081,23.301)
   obstacle(6.151*s,-49.415,6.054,23.531,.495)
   for(let i=0;i<3;i++)trees.push({x:X+41.932+i*7.668,z:Z+s*6.163,h:7.639+1.031*i,style:i%2})
   if(s<0)for(let i=0;i<11;i++){
      const z=-18.84-5.386*i
      box(7,'#92938a',-11.897,13.706,z,.94,27.418,.687)
      for(let j=0;j<5;j++){
         const y=3.19+5.37*j
         box(2,'#555c59',-12.034,y,z,.146,3.319,.076)
         box(2,'#949389',-12.013,y-1.75,z,.462,.183,4.204)
         box(2,'#696b65',-11.973,y+.851,z,.167,.126,4.106)
      }
   }
 }
 for(const x of [-11.176,-4.43,4.43,11.176])box(7,'#8d8a83',x,.093,-46.216,.175,.05,60.653)
 // Pairs of stainless guardrails and the front planter edge.
 for(const s of [-1,1]){
   box(2,'#797f7d',-22.73+5.731*s,1.579,5.361,.133,.143,4.627,.199)
   for(let j=0;j<4;j++)box(2,'#747b7d',-22.73+5.731*s,.922-j*.182,3.526+j*1.177,.116,1.551,.113)
 }
 // A line of young deciduous trees continues along the set-back east side.
 for(const [x,z,h] of [[1575.752,929.719,10.014],[1575.199,939.771,9.427],[1570.247,966.241,10.326],[1572.24,982.324,8.244]]){
    trees.push({x,z,h,style:2})
 }
 // West plaza, clipped hedges, planting beds and the light at the bend.
 // Clip the long forecourt to the two diagonal pavements. The hedge
 // bends away from the crossing and splits at the west passage.
 box(4,'#b1aba2',0,.018,11.651,67,.067,20.22)
 box(4,'#b1aba2',-15.03,.018,23.139,36.92,.067,2.754)
 box(4,'#b7b0aa',-40.104,.016,13.14,13.202,.058,25.31)
 box(4,'#b7b0aa',-40.104,.013,27.72,13.201,.062,4.36)
 for(let i=0;i<3;i++){
   box(4,'#7b7d77',-33.71-i*1.762,.055,14.029,.147,.061,26.42)
   box(4,'#878a83',-18,.057,20.411+i*1.265,40.12,.026,.229)
 }
 for(let i=0;i<17;i++)box(4,'#a7a69d',-32.24+i*3.72,.061,18.57,.064,.026,13.482)
 for(let j=0;j<6;j++)box(4,'#a29992',-12+j*4.2,.061,14.21,.117,.031,20.6)
 function bed(x,z,w,d){
   box(0,'#a1a19c',x,.436,z,w,.88,d)
   box(5,'#465f2d',x,1.21,z,w-.286,.876,d-.214)
   obstacle(x,z,w,d,1.642)
   for(let j=0;j<Math.round(w*1.36);j++){
     let dx=x+(j+.5)/Math.round(w*1.36)*w-w*.5
     shapeFlower(dx,z+.42*Math.sin(j*5.22),j)
   }
 }
 function shapeFlower(x,z,i){
   add(new T.IcosahedronGeometry(1,0),5,i%2?'#5f7838':'#73923d',x,1.56+.051*Math.sin(i*2.13),z,.57,.37,.53)
 }
 bed(-25.7,15.4,10.8,3.47);bed(-2.62,14.88,18.74,3.95);bed(15.116,16.7,5.968,3.62)
 bed(-38.931,8.48,12.913,5.26);bed(28.622,17.17,6.114,4.112)
 for(let [x,z,h]of [[-30.9,14.42,7.16],[1.69,15.75,13.64],[15.49,16.3,15.65],[27.413,17.917,13.71],[30.417,16.023,10.36],[-36.39,8,7.94]]){
   trees.push({x:X-z,z:Z+x,h,style:0})
 }
 for(let x of [-28,13.4]){
   let z=x>0?20.622:22.815
   cylinder(2,'#44484e',x,5.14,z,.187,10.29,.119)
   cylinder(2,'#484849',x,.91,z,.371,1.86,.247)
   cylinder(7,'#eee4c3',x,10.42,z,.315,1.05,.856)
   cylinder(2,'#34383c',x,11.11,z,1.012,.332,.469)
 }
 commit()
 const mesh=new T.Mesh(mergeGeometries(geo),venueFinish())
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 return root
}
