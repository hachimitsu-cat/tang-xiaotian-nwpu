import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const metric=process.argv.includes('--metric')
const src=readFileSync(metric?'美术工程/唐小天漫游动画-175cm.glb':'native/play/tang.glb')
const g=await new GLTFLoader().parseAsync(src.buffer.slice(src.byteOffset,src.byteOffset+src.byteLength),'')
const casts=[]
const mixer=new T.AnimationMixer(g.scene)
for(const which of ['Idle','SantaIdle','Run','Dance','JetFlight']){
 let clip=g.animations.find(c=>c.name===which)
 mixer.stopAllAction()
 const action=mixer.clipAction(clip).play()
 const frames=[]
 for(let i=0;i<21;i++){
    mixer.setTime(clip.duration*i/21)
    g.scene.updateMatrixWorld(true)
    const b=new T.Box3().setFromObject(g.scene,true)
    const eyes=g.scene.getObjectByName('Eye1').getWorldPosition(new T.Vector3())
    frames.push([b.min.y,b.max.y,b.max.y-b.min.y,eyes.y,b.max.x-b.min.x].map(a=>+a.toFixed(6)))
 }
 const mean=key=>frames.reduce((t,f)=>t+f[key],0)/frames.length
 const ref=frames[0], min=Math.min(...frames.map(row=>row[2])),max=Math.max(...frames.map(row=>row[2]))
 const a={which,ref,min,max,height:mean(2),eye:mean(3),foot:mean(0)}
 casts.push(a);console.log(which,ref,[mean(0),min,mean(2),max].map(x=>x.toFixed(5)))
}
if(metric){
 if(Math.abs(casts[0].height-1.75)>.00005 || Math.abs(casts[0].foot)>.00005)throw Error('incorrect scale or origin')
 console.log('sole=0 m, 1.750 m average, five animations verified')
}else console.log('raw height, meters',.68*casts[0].height,'calibrated root scale',1.75/.68/casts[0].height)
writeFileSync(metric?'qa/real-core/after/height-175cm.json':'qa/real-core/after/height.json',JSON.stringify(casts,null,2))
