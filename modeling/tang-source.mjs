// Read-only bridge between the live Three.js model and Blender. No browser,
// photographs or scene-wide export are needed. See tang.py for the inverse axes.
import * as T from 'three'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {makeTang,animateTang} from '../src/tang.js'
const dir=new URL('../qa/real-hero/',import.meta.url)
mkdirSync(dir,{recursive:true})
const source=new URL('../src/tang.js',import.meta.url)
const tang=makeTang(),model=tang.model
const raw=new Map(),collect=[],geometry=[],materials=[],meshKeys=new Map(),matKeys=new Map()
model.traverse(node=>{if(node.isGroup)raw.set(node.name,node)})
const labels={
 Spine:['航天服外壳','颈圈内衬','颈圈边带','颈圈镶条','颈圈锁扣','腰带包边','腰带','扣环','扣芯','纵向管线','胸章底座','胸章外壳','指示灯','右胸蓝线','右胸滚边','左胸蓝线','左胸滚边'],
 Head:['脸部','后发','发冠','鬓发 R','刘海 01','刘海 02','刘海 03','鬓发 L','头顶翘发','眉毛 R','镜腿 R','铰链 R','眉毛 L','镜腿 L','铰链 L','鼻桥','鼻尖','嘴角'],
 Ear:['外耳','耳甲','耳屏'],Eye:['巩膜','虹膜边缘','虹膜','虹膜渐层','瞳孔','主高光','副高光','上睑线','上睑'],
 Glasses:['镜框'],SantaHat:['帽身','绒边',...Array.from({length:32},(_,i)=>'绒边 '+String(i+1).padStart(2,'0')),'帽球'],
 Shoulder:['上臂','上臂宽带','上臂细带'],Patch:['臂章底边','臂章滚条','臂章','主星','星 1','星 2','星 3','星 4'],
 Elbow:['前臂','肘部条带','腕带上','腕带下','掌根','食指','中指','无名指','小指','拇指','指节 1','指节 2','指节 3','指节 4'],
 Hip:['大腿'],Knee:['小腿','膝上缝','护膝','膝下缝','护膝锁扣','靴面','鞋底','鞋底滚边'],
 Helmet:['盔体','视窗密封圈','曲面视窗','反光条','颈部密封环','锁紧镶边'],
 Jetpack:['背包','背包舱盖','仪表槽','状态灯'],Thruster:['引擎舱','喷口','隔热环','尾焰'],Wing:['翼根','翼面','翼梢']}
const side=g=>g.endsWith('-1')||g.endsWith('_R')?'.R':g.endsWith('1')||g.endsWith('_L')?'.L':''
const kind=g=>g.replace(/(-?1|_[LR])$/,'')
function bin(a,type){const v=new type(a);return Buffer.from(v.buffer).toString('base64')}
function geo(g){
 if(!meshKeys.has(g)){
   const p=g.attributes.position.array,ind=g.index?.array??Array.from({length:p.length/3},(_,i)=>i)
   assert([...p].every(Number.isFinite));assert(ind.length%3===0)
   meshKeys.set(g,geometry.length)
   geometry.push({type:g.type,position:bin(p,Float32Array),ind:bin(ind,Uint32Array),n:p.length/3})
 }
 return meshKeys.get(g)
}
function mat(m){
 if(!matKeys.has(m)){
   matKeys.set(m,materials.length)
   materials.push({color:m.color.getHexString(),rough:m.roughness??.29,metal:m.metalness??0,trim:m===tang.trim,glow:m.isMeshBasicMaterial||false})
 }
 return matKeys.get(m)
}
// Each synthetic control has a pivot and an axis in its natural source space.
// Rigid pieces follow their parent exactly until the artist turns these controls.
const joints=[]
function joint(name,parent,group,from,to,set){
  joints.push({name,parent,group,from,to,set})
}
joint('Root','','TangXiaotian',[0,0,0],[0,.33,0],'Root')
joint('Spine','Root','Spine',[0,0,0],[0,.885,0],'Body')
joint('Head','Spine','Head',[0,-.722,0],[0,.65,0],'Body')
joint('Specs','Head','Head',[0,.063,.018],[0,.063,.866],'Face')
joint('Helmet','Spine','Helmet',[0,0,0],[0,.325,0],'Gear')
joint('Santa','Head','SantaHat',[0,.61,0],[0,1.07,0],'Gear')
joint('Pack','Spine','Jetpack',[0,-.27,0],[0,.287,0],'Gear')
for(const [s,r] of [[-1,'R'],[1,'L']]){
 const a='.'+r,e='Elbow_'+r
 joint('Eye'+a,'Head','Eye'+s,[0,-.13,0],[0,.13,0],'Face')
 joint('Gaze'+a,'Eye'+a,'Eye'+s,[0,.009,.047],[0,.009,.203],'Face')
 joint('Arm'+a,'Spine','Shoulder_'+r,[0,0,0],[0,-.452,0],'Arms')
 joint('Forearm'+a,'Arm'+a,e,[0,0,0],[0,-.378,0],'Arms')
 joint('Hand'+a,'Forearm'+a,e,[0,-.378,0],[0,-.598,0],'Hands')
 joint('Thumb'+a,'Hand'+a,e,[-s*.045,-.512,.043],[-s*.045,-.434,.432],'Hands')
 joint('Fingers'+a,'Hand'+a,e,[0,-.424,.041],[0,-.664,.088],'Hands')
 joint('Thigh'+a,'Spine','Hip_'+r,[0,0,0],[0,-.431,0],'Legs')
 joint('Shin'+a,'Thigh'+a,'Knee_'+r,[0,0,0],[0,-.444,0],'Legs')
 joint('Foot'+a,'Shin'+a,'Knee_'+r,[0,-.444,0],[0,-.56,.323],'Legs')
 joint('Jet'+a,'Pack','Thruster'+s,[0,.233,0],[0,-.244,0],'Gear')
 joint('Wing'+a,'Jet'+a,'Wing'+s,[0,0,0],[s*1.773,0,.198],'Gear')
 joint('Flame'+a,'Jet'+a,'Plume'+s,[0,0,0],[0,-.72,0],'Gear')
 raw.set('Plume'+s,tang.fires[s<0?0:1])
}
function member(k,a,i){
 if(k==='Head'){
   if([10,11,13,14,15].includes(i))return ['Specs','Specs']
   return ['Head',i>=1&&i<=8?'Hair':'Head']
 }
 if(k==='Eye')return [i>=1&&i<=6?'Gaze'+a:'Eye'+a,'Eyes']
 if(k==='Glasses')return ['Specs','Specs']
 if(k==='Ear')return ['Head','Head']
 if(k==='Shoulder'||k==='Patch')return ['Arm'+a,'Arms']
 if(k==='Elbow')return [(i<4?'Forearm':i===4?'Hand':i===9?'Thumb':'Fingers')+a,i<4?'Arms':'Hands']
 if(k==='Hip')return ['Thigh'+a,'Legs']
 if(k==='Knee')return [(i<5?'Shin':'Foot')+a,'Legs']
 if(k==='Jetpack')return ['Pack','Pack']
 if(k==='Thruster')return [(i===3?'Flame':'Jet')+a,i===3?'Boost':'Pack']
 if(k==='Wing')return ['Wing'+a,'Boost']
 if(k==='SantaHat')return ['Santa','Santa']
 return [k,k]
}
model.updateMatrixWorld(true)
const byName=new Set()
for(const [g,node] of raw){
 if(!node.isGroup)continue
 let i=0
 for(let m of node.children.filter(o=>o.isMesh)){
   const k=kind(g),a=side(g),[bone,layer]=member(k,a,i)
   const name=labels[k][i]+a
   assert(name&&!byName.has(name),'duplicate '+name);byName.add(name)
   collect.push({name,bone,layer,group:g,ordinal:i,geo:geo(m.geometry),mat:mat(m.material),matrix:m.matrixWorld.toArray()})
   i++
 }
}
assert.equal(collect.length,180)
assert(collect.every(m=>joints.some(j=>j.name===m.bone)))
const poses=[]
function pose(name,t,speed,fly=false,dance=false,hat=false,extra=()=>{}){
 animateTang(tang,t,speed,fly,dance,false)
 tang.hat.visible=hat;extra()
 model.updateMatrixWorld(true)
 const world=Object.fromEntries([...raw.keys()].map(n=>[n,raw.get(n).matrixWorld.toArray()]))
 const visible=Object.fromEntries([['Santa',hat],['Helmet',tang.helmet.visible],['Pack',tang.pack.visible],['Boost',fly]])
 poses.push({name,world,visible})
}
pose('游戏原姿',0,0)
pose('轻装 · 问候',.35,0,false,false,false,()=>{
   tang.helmet.visible=false
   tang.arms[1].rotation.set(-.19,0,.317);tang.elbows[1].rotation.set(-.287,0,0)
})
pose('奔跑',.097,1)
pose('飞行',.836,.72,true)
pose('鬼畜舞步',.423,0,false,true)
pose('节日帽',.887,0,false,false,true)
// Pose from supplied reference #4. Keep the original rig untouched at frame 121.
pose('雕像 · 点赞',0,0,false,false,false,()=>{
  tang.head.rotation.set(-.017,.031,.021)
  tang.arms[0].rotation.set(-.673264,0,-.606377)
  tang.elbows[0].rotation.set(-.92646,-.680031,.56198)
})
const info={source:'src/tang.js',sha256:createHash('sha256').update(readFileSync(source)).digest('hex'),three:T.REVISION,
  geometry,materials,meshes:collect,joints,poses}
writeFileSync(new URL('source.json',dir),JSON.stringify(info))
console.log('TANG_EXTRACT',collect.length,'parts',joints.length,'joints',geometry.length,'geometries',poses.length,'poses',info.sha256)
