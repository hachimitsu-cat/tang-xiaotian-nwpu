// Include inspectable game-local paths alongside each freely shared release.
import fs from 'node:fs'
import {eastX,eastWidth,eastStart,eastEnd} from '../src/street-axis.js'
const title='唐小天漫游西工大',src='native/data/info.json'
const base=title+'-转发包/地图数据/'
fs.mkdirSync(base,{recursive:true})
const {roads,water,stops}=JSON.parse(fs.readFileSync(src))
const data={
 version:'2.2.0',
 attribution:'Map data © OpenStreetMap contributors, modified for the game',
 license:'https://opendatacommons.org/licenses/odbl/1-0/',
 context:'Game-local approximation. Not surveyed coordinates. Do not use for navigation.',
 planarUnitMeters:.68, north:'-Z',east:'+X',
 roads,water,stops,
 eastStreet:{name:'东门外道路',w:eastWidth,ps:[eastX(eastStart),eastStart,eastX(eastEnd),eastEnd]}
}
fs.writeFileSync(base+'campus.json',JSON.stringify(data,null,1)+'\n')
for(const n of ['circulation.js','street-axis.js'])fs.copyFileSync('src/'+n,base+n)
fs.writeFileSync(base+'地图说明.txt',`《唐小天漫游西工大》地图数据

campus.json 包含校内道路、水面轮廓、地标和校门外侧道路。坐标来自游戏平面，以东为 X 正向，以北为 Z 负向。游戏长度单位约为 0.68 米。道路 ps 字段为交替排列的 X、Z 折线坐标，w 表示路宽。water 中的各段是同一坐标系下的多边形。
circulation.js 与 street-axis.js 是游戏绘制道路使用的脚本，包含道路编号、通行宽度和校门外侧道路的近似走向。资料结合公开地图、校方照片和游戏通行需要做了调整，不能用于实际导航。

Map data © OpenStreetMap contributors
https://www.openstreetmap.org/copyright
本目录的衍生地图数据库以开放数据库许可协议 1.0 提供。
https://opendatacommons.org/licenses/odbl/1-0/
`)
console.log(roads.length,water.length,stops.length)
