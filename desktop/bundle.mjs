import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
const out='desktop/build',read=f=>readFileSync(f,'utf8')
mkdirSync(out,{recursive:true})
const result=await build({entryPoints:{campus:'src/game.js'},bundle:true,minify:true,target:'es2020',
 loader:{'.jpg':'file'},assetNames:'[name]-[hash]',outdir:out,metafile:true,legalComments:'none',
 banner:{js:'window.__DESKTOP__=true;'}})
let html=read('src/index.html').replace('/* STYLE */',()=>read('src/style.css'))
 .replace('<script>/* GAME */</script>','<script src="campus.js"></script>')
 .replace('<body>','<body class="windows">')
 .replace('<div><b>唐小天漫游西工大</b>', '<div><img alt="" src="tang.png" width="106" height="106" style="display:block;margin:0 auto 17px"><b>唐小天漫游西工大</b>')
writeFileSync(out+'/index.html',html)
writeFileSync(out+'/tang.png',readFileSync('desktop/tang.png'))
writeFileSync(out+'/notices.txt',read('node_modules/three/LICENSE')+'\nWebView2\n'+read('desktop/vendor/sdk/LICENSE.txt')+'\n'+read('desktop/vendor/sdk/NOTICE.txt')+'\nTextures from Poly Haven (CC0). https://polyhaven.com/\n'+read('native/CAMPUS_CREDITS.txt'))
writeFileSync(out+'/files.txt',['index.html','tang.png','notices.txt',...Object.keys(result.metafile.outputs).map(f=>f.split(/[\\/]/).at(-1))].join('\n'))
console.log('Desktop resources prepared')
