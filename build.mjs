import {build} from 'esbuild'
import fs from 'node:fs'
const out=await build({entryPoints:['src/game.js'],bundle:true,loader:{'.jpg':'dataurl'},write:false,minify:true,target:'es2020',legalComments:'none'})
let html=fs.readFileSync('src/index.html','utf8').replace('/* STYLE */',()=>fs.readFileSync('src/style.css','utf8')).replace('/* GAME */',()=>out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
html+='\n<!--\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n'+fs.readFileSync('native/CAMPUS_CREDITS.txt','utf8')+'\n-->'
fs.writeFileSync('唐小天漫游西工大.html',html)
console.log('Built offline game',html.length)
