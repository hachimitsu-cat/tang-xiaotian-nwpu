import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync,statSync} from 'node:fs'
import {inflateRawSync,crc32} from 'node:zlib'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const run=promisify(execFile)
const base='native-tools/',url='https://godot-releases.nbg1.your-objectstorage.com/4.5.1-stable/Godot_v4.5.1-stable_export_templates.tpz'
const b=read(base+'urls-end.zip')
mkdirSync(base+'templates',{recursive:true})
const jobs=[]
for(let i=0;i<b.length-45;i++)if(b.readUInt32LE(i)==0x02014b50){
 const f=b.toString('utf8',i+46,i+46+b.readUInt16LE(i+28))
 if(!/^templates\/(android_release.apk|windows_release_x86_64(_console)?.exe)$/.test(f))continue
 const start=b.readUInt32LE(i+42),length=b.readUInt32LE(i+20),hash=b.readUInt32LE(i+16),chunks=[]
 for(let j=0;j<length+222;j+=4194304){
   const begin=start+j,end=Math.min(begin+4194303,start+length+221),part=base+'segment'+begin
   chunks.push(part)
   jobs.push(async()=>{
    if(!existsSync(part)||statSync(part).size!==end-begin+1){
      await run('curl.exe',['--retry','3','-LsSf','--max-time','100','--range',begin+'-'+end,'-o',part,url])
    }
    if(statSync(part).size!==end-begin+1) throw Error('unexpected range '+part+' '+statSync(part).size)
    console.log('retrieved',part)
    if(chunks.every(c=>existsSync(c))&&chunks.reduce((s,c)=>s+statSync(c).size,0)===length+222){
       const buf=Buffer.concat(chunks.map(c=>read(c)))
       const p=30+buf.readUInt16LE(26)+buf.readUInt16LE(28)
       const data=inflateRawSync(buf.subarray(p,p+length))
       if(crc32(data)!==hash)throw Error('CRC mismatch')
       write(base+f,data);console.log('Extracted',f,data.length)
    }
   })
 }
}
jobs.reverse()
await Promise.all(Array.from({length:6},async()=>{while(jobs.length)await jobs.shift()()}))
