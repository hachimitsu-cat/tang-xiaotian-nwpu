import fs from 'node:fs'
for(const path of fs.readdirSync('native/data',{recursive:true})){
 if(!path.endsWith('.import'))continue
 const filename='native/data/'+path
 const old=fs.readFileSync(filename,'utf8')
 let s=old.replace('mipmaps/generate=false','mipmaps/generate=true').replace('detect_3d/compress_to=1','detect_3d/compress_to=0')
 if(path==='floor.jpg.import')s=s.replace('process/size_limit=0','process/size_limit=4096')
 if(path.startsWith('art')&&!/t(49|55|195|36)\./.test(path))s=s.replace('process/size_limit=0','process/size_limit=1024')
 if(s!==old)fs.writeFileSync(filename,s)
}
