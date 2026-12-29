// Rebuild from a checkout, independently of the campus bake. Invoke with
// node modeling/tang-run.mjs --build --render --verify
// Add --statue only to update src/statue-mesh.json. Existing files are replaced.
import {existsSync,readdirSync,mkdirSync,readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const root=fileURLToPath(new URL('../',import.meta.url))
const qa=join(root,'qa','real-hero')
const tmp=join(qa,'temp')
mkdirSync(tmp,{recursive:true})
const options=new Set(process.argv.slice(2))
const valid=['--build','--render','--verify','--statue']
for(const o of options)if(!valid.includes(o))throw new Error('Unknown option '+o)
if(!options.size)options.add('--verify')
const installed=join(root,'native-tools','blender')
const folder=existsSync(installed)?readdirSync(installed)
  .find(n=>existsSync(join(installed,n,'blender.exe'))):null
const blender=process.env.BLENDER_PATH||(folder?join(installed,folder,'blender.exe'):'blender')
const env={...process.env,TEMP:tmp,TMP:tmp,TMPDIR:tmp,BLENDER_USER_RESOURCES:join(qa,'blender-cache')}
function run(program,...argv) {
  const r=spawnSync(program,argv,{cwd:root,env,windowsHide:true,stdio:'inherit'})
  if(r.error)throw r.error
  if(r.status!==0)throw Error(program+' failed with status '+r.status)
}
const node=n=>run(process.execPath,join('modeling',n))
const studio=(n,...opt)=>run(blender,'--background','--factory-startup','--threads',process.env.BLENDER_THREADS||'8',
    '--python-exit-code','1','--python',join('modeling',n),'--',...opt)
const build=options.has('--build'),statue=options.has('--statue')
const raw=join(qa,'source.json')
if(build||statue||!existsSync(raw))node('tang-source.mjs')
if(build||statue)studio('tang.py',...[...options].filter(k=>k==='--build'||k==='--statue'))
if(options.has('--verify')){
  const source=JSON.parse(readFileSync(raw,'utf8'))
  const hash=createHash('sha256').update(readFileSync(resolve(root,'src/tang.js'))).digest('hex')
  if(source.sha256!==hash)throw Error('src/tang.js differs from the extracted mesh. Build again before verification.')
  studio('tang-test.py')
  studio('tang-roundtrip.py')
  node('tang-glb-test.mjs')
  if(statue||existsSync(join(root,'src','statue-mesh.json')))node('tang-pack-test.mjs')
}
if(options.has('--render')){
  studio('tang-render.py')
  node('tang-boards.mjs')
}
console.log('TANG_DONE',...options)

