// Pixel art source. Work on a four-pixel grid aligned with the painted rooftop.
// Each exposure has its own head, ear, eyelid, shoulder, typing and tail poses.
// No source image is sampled. The browser plays the finished RGBA sheet.
import { PNG } from 'pngjs'
import {writeFileSync} from 'node:fs'
import {layout} from './layout.js'
const {x:X,y:Y,w,h,columns}=layout
const sheet=new PNG({width:w*columns,height:h*6})
const ink='100621',edge='080316',fur='1b0b30',violet='32104c',rose='ff6689',peach='ffac73',gold='ffac0e',dark='773007',shine='ffec88'
let frame,dx,dy
const colorCache={}
function dot(x,y,c){
 const xx=x+dx,yy=y+dy
 if(xx<0||xx>=w||yy<0||yy>=h) return
 const address=((Math.floor(frame/columns)*h+yy)*sheet.width+(frame%columns)*w+xx)*4
 const n=colorCache[c]??=parseInt(c,16)
 sheet.data[address]=(n>>16)&255;sheet.data[address+1]=(n>>8)&255
 sheet.data[address+2]=n&255;sheet.data[address+3]=255
}
const rx=x=>Math.round((x-X)/4),ry=y=>Math.round((y-Y)/4)
function oval(c,x,y,a,b=a){
 for(let j=ry(y-b);j<=ry(y+b);j++){
  const d=(j*4+Y-y)/b
  if(Math.abs(d)>1)continue
  const r=Math.sqrt(1-d*d)*a
  for(let k=Math.ceil((x-X-r)/4);k<=(x-X+r)/4;k++)dot(k,j,c)
 }
}
function path(c,r,...points){
 for(let i=2;i<points.length;i+=2){
  const [x,y,u,v]=points.slice(i-2,i+2),len=Math.ceil(Math.hypot(u-x,v-y)/2)||1
  for(let t=0;t<=len;t++){
   const xx=x+(u-x)*t/len,yy=y+(v-y)*t/len
   if(r<2.5)dot(rx(xx),ry(yy),c)
   else oval(c,xx,yy,r)
  }
 }
}
function poly(c,...points){
 let ys=points.filter((_,k)=>k%2)
 for(let j=ry(Math.min(...ys));j<=ry(Math.max(...ys));j++){
  const y=j*4+Y+.02,cuts=[]
  for(let k=0;k<points.length;k+=2){
   const a=points[k],b=points[k+1],d=points[(k+2)%points.length],e=points[(k+3)%points.length]
   if((b<=y)!=(e<=y))cuts.push((a+(d-a)*(y-b)/(e-b)-X)/4)
  }
  cuts.sort((a,b)=>a-b)
  for(let i=0;i<cuts.length;i+=2)for(let x=Math.ceil(cuts[i]);x<cuts[i+1];x++)dot(x,j,c)
 }
}
function shape(c,p,r=5,stroke=edge){
 path(stroke,r,...p,p[0],p[1]);poly(c,...p)
}
function tail(s){
 const p=[]
 for(let k=0;k<=36;k++){
  const t=k/36,v=1-t
  p.push(1416*v**3+3*1490*v*v*t+3*(1336+s)*v*t*t+(1357+s)*t**3,
    715*v**3+3*797*v*v*t+3*795*v*t*t+(871-s*.25)*t**3)
 }
 path(edge,24,...p);path('18092d',19,...p)
 path(ink,15,...p.map((v,k)=>v+(k%2?3:4)))
 path('4d175c',2,...p.slice(34,66).map((v,k)=>v-(k%2?10:13)))
}
function torso(b,hand){
 dx=0;dy=0
 oval(edge,1343,747,100,14)
 shape(ink,[1256,704,1316,664,1424,693,1437,733,1394,752,1267,752,1252,738])
 poly('30103f',1256,721,1260,706,1298,707,1321,732,1280,718)
 path(rose,2,1252,738,1252,719,1263,704)
 // Far paw behind the sleeve.
 shape(fur,[1219,696-hand*3,1224,679-hand*3,1264,662,1311,667,1306,703,1250,690,1230,700])
 path(rose,3,1219,689-hand*3,1227,674-hand*3,1260,660)
 path('4dddf7',2,1224,698-hand*3,1236,698-hand*3)
 // Hoodie and ribbed hem. The neck extends well inside the hood at every pose.
 shape('ed7c08',[1300,581+b,1409,568+b,1440,621,1458,688,1462,719,1427,722,1384,748,1343,739,1300,701,1270,677])
 poly(gold,1300,582+b,1415,593,1444,659,1450,696,1418,690,1390,704,1344,697,1373,713,1316,714,1290,670)
 poly('ffbf25',1348,623,1426,634,1437,675,1410,660,1416,679,1369,656)
 poly('b44809',1345,642,1407,658,1440,644,1450,686,1437,671,1400,665,1381,657)
 poly(dark,1324,708,1362,667,1348,697,1401,688,1360,705,1390,707,1342,716)
 path(dark,3,1328,719,1378,732,1424,712,1456,712)
 path(shine,2,1348,731,1377,738)
 // Front paw holds the front edge of the keyboard.
 shape(fur,[1234,708+hand*4,1240,692+hand*4,1285,675,1300,701,1262,706,1248,714+hand*4])
 path('38afe2',2,1234,711+hand*4,1244,712+hand*4)
 path('5d2868',3,1239,696+hand*4,1264,684)
 shape(gold,[1266,675+hand*3,1286,644+b,1302,615+b,1338,612+b,1350,639+b,1356,670,1341,692,1312,708+hand*3,1267,699+hand*3])
 poly('e97306',1302,695+hand*3,1330,685,1344,666,1331,633,1350,651,1350,667,1338,688,1310,704+hand*3,1270,697+hand*3)
 path(shine,4,1264,687+hand*3,1271,668,1285,657,1293,634)
 path(dark,2,1315,640,1327,655,1325,679)
 path('ce5c06',2,1280,679,1280,695+hand*3)
}
function face(p){
 const {x,y,ear,eye,smile}=p
 dx=x;dy=y
 // Dark neck behind the head and in front of the shoulders.
 oval(ink,1360,562,81,61)
 // The far ear flattens during a scratch.
 const right=[1340,442,1376+ear*3,392+ear*6,1394+ear*4,385+ear*6,1407+ear*4,394+ear*7,1427+ear*2,456]
 shape(rose,right,5,'fe427c')
 poly(ink,1344,442,1380+ear*3,395+ear*6,1395+ear*4,391+ear*6,1405+ear*3,402+ear*7,1424,454)
 poly('411449',1373,430,1393+ear*3,401+ear*6,1406+ear*3,432)
 // Far headphone.
 oval(edge,1435,524,29,47);oval('5a27a9',1434,520,24,40)
 oval('251044',1433,535,24,34)
 path('aa52f3',2,1448,491,1458,507,1458,534)
 oval(rose,1329,512,108,94)
 oval(edge,1331,512,104,90)
 oval(fur,1336,502,97,79)
 poly(ink,1241,477,1237-ear*4,411+ear*6,1248-ear*4,399+ear*6,1263-ear*4,401+ear*6,1318,438,1325,478,1286,585,1245,577,1224,559,1227,510)
 path(rose,4,1243,476,1236-ear*4,417+ear*6,1246-ear*4,399+ear*6,1263-ear*4,403+ear*6,1306,429)
 path(peach,2,1238-ear*4,438+ear*6,1236-ear*4,413+ear*6,1247-ear*4,401+ear*6)
 poly('401542',1253,456,1248-ear*4,412+ear*6,1289,437,1267,435,1272,446)
 poly('240e39',1348,471,1400,457,1426,490,1434,527,1428,552,1408,562,1381,554,1363,571,1327,558)
 path('a32b95',2,1423,477,1434,508,1435,538)
 // Cheek and whiskers change when the eye closes.
 path(peach,3,1227,514,1219,547,1224,566,1243,589,1278,602)
 if(eye){path(shine,2,1230,543,1236,536-smile*2,1243,540)}
 else{oval('ffe7ac',1238,538,5,14);path('fffbee',2,1239,528,1239,541)}
 if(smile)path(rose,3,1233,551,1240,551)
 path(peach,2,1187,544-smile*4,1200,544-smile*4,1216,548)
 path(peach,2,1191,573,1205,565,1222,564)
 path(rose,2,1206,592+smile*4,1216,579,1227,574)
 // Curved segmented headband, cushion, shell and LED ring.
 const band=[1288,497,1300,469,1325,446,1353,434,1383,433,1411,440,1431,458,1437,478]
 path(edge,17,...band);path('51229b',12,...band)
 path('9652ec',5,1291,484,1310,455,1338,436,1363,429,1394,430,1417,439,1435,457)
 path('cd8aff',2,1311,452,1331,438,1358,428,1380,428)
 path('45e7ff',3,1286,480,1306,486)
 path('40caff',2,1290,472,1311,479)
 oval(edge,1294,541,46,48);oval('371464',1291,537,43,44)
 oval('6930bd',1288,536,37,42);oval('26104f',1284,543,37,39)
 oval('9249e7',1280,540,33,40);oval('39166c',1279,542,30,37)
 oval(p.led?'90fff3':'32dfff',1279,542,26,32)
 oval('4a2499',1276,544,23,26);oval('311865',1271,547,19,23)
 path('d68aff',2,1251,518,1260,508,1272,503)
 path('c5ffff',2,1266,515,1278,512,1287,514)
}
function hood(b){
 dx=0;dy=0
 shape(gold,[1276,630+b,1284,605+b,1315,585+b,1350,575+b,1377,571+b,1432,570+b,1448,588+b,1443,601+b,1450,624+b,1437,648+b,1401,657+b,1362,638+b,1332,618+b,1302,617+b,1284,640+b])
 poly('f47c09',1316,605+b,1356,584+b,1423,573+b,1440,583+b,1426,617+b,1381,619+b,1403,629+b,1442,612+b,1430,641+b,1403,648+b,1359,626+b)
 poly('ac3e09',1354,597+b,1382,595+b,1393,585+b,1429,583+b,1435,598+b,1424,612+b,1390,609+b)
 path('773007',3,1310,611+b,1339,612+b,1388,640+b,1426,645+b,1438,638+b)
 path(shine,4,1279,628+b,1287,607+b,1321,585+b,1342,581+b)
 path('ffd549',2,1358,575+b,1404,574+b)
}
// x, y, ear fold, blink, smile, collar displacement, keystroke, tail swing
const poses=[
 [0,0,0,0,0,0,0,0],[0,0,0,0,0,0,1,4],[0,-1,0,0,0,-2,0,9],
 [1,-1,0,0,0,-4,0,13],[1,-2,0,0,0,-4,-1,16],[1,-2,0,0,0,-5,0,18],
 [1,-2,1,0,0,-5,1,18],[1,-1,2,0,0,-4,0,16],[0,-1,0,0,0,-2,-1,13],
 [0,0,0,0,0,0,0,9],[0,1,0,1,0,2,1,5],[-1,1,0,0,0,3,0,1],
 [-1,1,0,0,0,3,1,-4],[-1,1,0,0,0,2,0,-8],[-1,0,0,0,0,0,0,-12],
 [-1,-1,0,0,0,-2,1,-15],[0,-1,0,0,0,-3,0,-17],[0,-2,0,0,0,-5,-1,-18],
 [0,-2,0,0,0,-5,1,-18],[0,-1,0,0,0,-4,0,-16],[0,-1,0,0,0,-3,-1,-14],
 [0,0,0,0,0,-1,0,-11],[0,0,0,0,0,0,-1,-7],[0,0,0,0,0,0,0,-4],
 // Scratch: ears go wide, cheek lifts and the paws pause. Relax back to frame 0.
 [0,1,1,1,0,2,1,-1],[0,2,2,1,1,4,1,6],[1,1,3,1,1,3,0,14],
 [2,-1,3,1,1,-3,0,21],[2,-3,3,1,1,-6,0,27],[2,-4,3,1,1,-8,0,29],
 [1,-4,2,1,1,-8,0,26],[0,-3,2,1,1,-6,0,20],[-1,-2,1,1,1,-4,0,12],
 [-1,-1,1,1,0,-2,0,6],[0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,0]
]
for(const [i,[x,y,ear,eye,smile,b,hand,swing]] of poses.entries()){
 frame=i;dx=0;dy=0
 tail(swing);torso(b,hand);face({x,y,ear,eye,smile,led:i%6<3});hood(b)
 if(i>24&&i<35){
  const heart=['011101110','122212221','123222221','122222221','012222210','001222100','000121000','000010000']
  const zoom=i===25||i===34?1:2
  const rise=[0,2,5,8,11,14,16,18,20,21][i-25]
  heart.forEach((line,row)=>[...line].forEach((v,j)=>{
   if(v==='0')return
   for(let a=0;a<zoom;a++)for(let b=0;b<zoom;b++)dot(12+(j-4)*zoom+a,37-rise+row*zoom+b,['',edge,'ffda49','fffde9'][v])
  }))
 }
}
writeFileSync(new URL('cat.png',import.meta.url),PNG.sync.write(sheet))
