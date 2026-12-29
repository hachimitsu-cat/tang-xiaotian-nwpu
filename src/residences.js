// Centre, dimensions and link side are shared with the geometry builder.
export const courts=[
  // code, centre, wing dimensions, position of the transverse block,
  // suite balconies, roof array extent, stair core offset, roof equipment.
  ['星天苑 H 座',440,254,137,55,0,false,0,0,1],
  ['星天苑 G 座',877,272,87,56,1,false,35,-12,2],
  ['星天苑 F 座',589,371,86,58,-1,false,38,9,1],
  ['星天苑 E 座',895,382,87,58,1,false,39,-8,0],
  ['星天苑 D 座',598,489,86,58,-1,false,30,12,2],
  ['星天苑 C 座',904,490,88,58,1,false,38,-9,1],
  ['星天苑 B 座',599,599,113,58,-1,true,38,22,0],
  ['星天苑 A 座',906,610,111,57,1,true,44,-21,3],
  ['云天苑 F 座',1226,289,109,57,-1,true,32,16,2],
  ['云天苑 E 座',1379,257,110,58,1,true,31,-17,1],
  ['云天苑 D 座',1236,396,86,57,-1,false,31,14,0],
  ['云天苑 C 座',1383,374,88,57,1,false,28,-14,3],
  ['云天苑 B 座',1236,499,85,57,-1,false,32,13,2],
  ['云天苑 A 座',1382,481,86,56,1,false,26,-13,1]
 ]

// Bounds of each building and the approach to the link. Coordinates are
// west, north, east, south. The G ramp stretches farther than a normal porch.
export const placeAreas=courts.flatMap(([name,x,z,w,d,side])=>{
 const front=x-side*w/2
 const rects=[[name,x-w/2-5,z-d/2-11,x+w/2+5,z+d/2+11]]
 if(name==='星天苑 G 座')rects.push([name,785.48,z-10.2,835.96,z+10.2])
 else if(side)rects.push([name,front-(side>0?22:0),z-16,front+(side<0?22:0),z+16])
 return rects
})
export const localResidence=(x,z)=>placeAreas.find(([,west,north,east,south])=>x>=west&&z>=north&&x<=east&&z<=south)?.[0]
