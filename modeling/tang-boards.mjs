// Typeset proof sheets from the finished, unmodified Cycles camera renders.
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const qa=new URL('../qa/real-hero/',import.meta.url)
const out=new URL('../美术工程/',import.meta.url)
const defs=[
  ['多角度预览','角色定妆','01',2480,1616],
  ['造型一览','七组姿势','02',2480,2020],
  ['三视图','正交视图','03',2480,1240]
]
const names=[['portrait','雕像姿势'],['front','正面'],['side','左侧'],['back','背面'],['face','面部与眼镜'],['details','航天服与头盔'],
 ['light','轻装问候'],['run','奔跑'],['jet','飞行装备'],['dance','鬼畜舞步'],['santa','节日帽'],['idle','游戏原姿'],
 ['front-ortho','正视图'],['side-ortho','左视图'],['back-ortho','后视图']]
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 for(const [i,[file,heading,index,w,h]]of defs.entries()){
   if(process.argv.length>2&&!process.argv.slice(2).includes(index))continue
   const indices=[[0,1,2,3,4,5],[0,6,7,8,9,10,11],[12,13,14]][i]
   const items=indices.map(n=>{
     const [id,name]=names[n],src=id==='portrait'?new URL('唐小天定妆.png',out):new URL((id.endsWith('-ortho')||id==='jet'||id==='dance'?'proof-':'')+id+'.png',qa)
     const b=readFileSync(src)
     assert.equal(b.readUint32BE(0),0x89504e47)
     return {id,name,src:'data:image/png;base64,'+b.toString('base64')}
   })
   const url=await page.evaluate(async({items,index,w,h,heading})=>{
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    const a=c.getContext('2d')
    a.imageSmoothingEnabled=true
    a.imageSmoothingQuality='high'
    for(const o of items){
        o.img=new Image();o.img.src=o.src;await o.img.decode()
    }
    const navy='#152942',muted='#53687b',ice='#eaf0f4',warm='#c68543',gold='#e3b271',line='#b7c6d2'
    function rect(x,y,w,h,col){a.fillStyle=col;a.fillRect(x,y,w,h)}
    function text(str,x,y,size,color=navy,bold=600,align='left',font='Microsoft YaHei'){
        a.textAlign=align;a.textBaseline='middle';a.font=bold+' '+size+'px "'+font+'", "Microsoft YaHei", sans-serif';a.fillStyle=color;a.fillText(str,x,y)
    }
    function path(ps,fill){
        a.fillStyle=fill;a.beginPath()
        for(const [k,p]of ps.entries())a[k?'lineTo':'moveTo'](...p)
        a.closePath();a.fill()
    }
    rect(0,0,w,h,ice)
    rect(0,0,w,140,navy)
    path([[63,75],[159,33],[118,105],[109,76]],gold)
    path([[68,83],[104,84],[108,104]],'#90b1ca')
    path([[109,76],[159,33],[104,84]],'#edf5fb')
    text('唐小天漫游西工大',193,70,51,'#f8fff9',700)
    rect(681,45,2,50,'#66829d')
    text(heading,728,71,39,'#ccdce9',500)
    text('BLENDER  4.5    /    CYCLES',w-244,73,30,'#b9d0df',500,'right','Bahnschrift')
    rect(w-203,44,2,52,'#66829d')
    text(index,w-64,73,54,gold,600,'right','Bahnschrift')
    function picture(i,x,y,w,h){
        const image=items[i].img
        const s=Math.min(w/image.width,h/image.height)
        let iw=Math.round(image.width*s),ih=Math.round(image.height*s)
        a.drawImage(image,Math.round(x+(w-iw)/2),Math.round(y+(h-ih)/2),iw,ih)
    }
    function cap(i,x,y,label,desc='',width=0){
        rect(x,y-13,4,26,warm)
        text(label,x+23,y+1,27,muted,600,'left','Bahnschrift')
        text(items[i].name,x+(index==='02'?111:82),y+1,30,navy,600)
        if(desc)text(desc,x+width,y+1,25,muted,500,'right')
    }
    function footer(left,right){
        rect(64,h-79,w-128,1,line)
        text(left,64,h-38,25,muted,400)
        text(right,w-64,h-38,25,muted,500,'right')
    }
    if(index==='01'){
        picture(0,64,183,978,1257)
        cap(0,64,1480,'01','右手点赞，左臂夹持头盔',978)
        const x=1066,W=1350,step=457
        for(let k=0;k<3;k++){
            const xx=x+k*step
            picture(k+1,xx,183,436,562)
            cap(k+1,xx,782,'0'+(k+2))
        }
        for(let k=0;k<2;k++){
            const xx=x+k*686
            picture(k+4,xx,853,664,541)
            cap(k+4,xx,1434,'0'+(k+5))
        }
        footer('180 个独立分件     /     33 个控制骨     /     11 个相机机位','唐小天     ·     角色美术')
    }else if(index==='02'){
        const x=64,y=180
        const upper=[['001',0],['021',1],['041',2]]
        for(let k=0;k<3;k++){
            const left=x+792*k
            picture(k,left,y,768,990)
            cap(k,left,1207,upper[k][0])
        }
        const widths=[794,496,496,496],labels=['061','081','101','121']
        let left=64
        for(let k=0;k<4;k++){
            picture(3+k,left,1263,widths[k],645)
            cap(3+k,left,1937,labels[k])
            left+=widths[k]+23
        }
        rect(0,1970,w,50,navy)
        text('数字对应 Blender 时间轴的帧号。切换到标记帧即可查看造型。',64,1995,23,'#dce7ef',400)
        text('静态姿势',w-64,1995,23,'#dce7ef',400,'right')
    }else{
        for(let k=0;k<3;k++){
            const x=64+k*792
            picture(k,x,176,768,910)
            cap(k,x,1121,'0'+(k+1))
        }
        footer('同一比例的正交投影     /     原点位于双脚之间','唐小天     ·     第 1 帧')
    }
    return c.toDataURL('image/png')
   },{items,index,w,h,heading})
   const data=Buffer.from(url.split(',')[1],'base64')
   assert.equal(data.readUint32BE(16),w);assert.equal(data.readUint32BE(20),h)
   writeFileSync(new URL('唐小天'+file+'.png',out),data)
   console.log('TANG_PREVIEW',file,w,h,data.length)
 }
}finally{await browser.close()}

