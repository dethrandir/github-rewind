import {days,total,active,streak,num,commits,user,year,period,peak} from './data.js'
export function poster(art,logo,gh){
 // Draw at double resolution for sharp text even on high-density screens.
 const a=document.createElement('canvas');a.width=1600;a.height=2000
 const g=a.getContext('2d');g.scale(2,2);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const text=(v,x,y,size,font='Space',color='#fff7e8',align='left')=>{
  g.fillStyle=color;g.textAlign=align;g.font=(font==='Arcade'?400:700)+' '+size+'px '+font;g.fillText(v,x,y)
 }
 const gold='#ffda54',light='#decdff',ink='#190e35'
 box(0,0,800,1000,ink)
 g.drawImage(art,-69,0,903,508)
 const fade=g.createLinearGradient(0,365,0,508)
 fade.addColorStop(0,'#190e3500');fade.addColorStop(1,ink)
 box(0,365,800,145,fade)
 g.save();g.translate(56,49);g.scale(36/gh[0],36/gh[1]);g.fillStyle='#fff';g.fill(new Path2D(gh[4]));g.restore()
 text('@'+user,104,76,Math.min(24,790/(user.length+1)),'Mono')
 for(let i=0;i<3;i++){
  const grid=['0110110','1111111','1111111','0111110','0011100','0001000']
  grid.forEach((line,y)=>[...line].forEach((b,x)=>{if(+b)box(614+i*45+x*5,53+y*5,5,5,y<2?'#ff92cb':'#ff4083')}))
 }
 g.drawImage(logo,46,129,429,205)
 text(num(total),57,555,Math.min(81,411/num(total).length),'Arcade',gold)
 text('katkı',493,553,52)
 box(58,597,684,3,'#56366f')
 ;[commits>0?[num(commits),'commit']:[num(peak.n),'günlük rekor'],[active,'aktif gün'],[streak.length+' gün','en uzun seri']].forEach(([val,l],i)=>{
   let x=161+i*239
   text(val,x,667,Math.min(45,307/String(val).length),'Space','#fff7e8','center')
   text(l,x,705,24,'Space',light,'center')
   if(i<2)box(x+119,629,2,80,'#56366f')
 })
 box(58,736,684,3,'#56366f')
 days.forEach(({date,n})=>{
   const d=new Date(date+'T00:00:00Z'),index=(d-Date.UTC(year,0,1))/86400000+new Date(Date.UTC(year,0,1)).getUTCDay()
   const k=n/peak.n*92;const color=n===0?'#3b285d':k<10?'#8043af':k<25?'#ca4cbf':k<50?'#fe709e':k<75?'#ff9159':gold
   box(57+Math.floor(index/7)*13,777+d.getUTCDay()*13,10,10,color)
 })
 text(period.toLocaleUpperCase('tr'),56,928,19,'Mono',light)
 text('GITHUB REWIND',743,928,16,'Arcade',gold,'right')
 // A two-colour, stepped foil border.
 for(let [d,size,color] of [[10,5,'#11071f'],[15,4,gold],[21,2,'#fff0bf']]){
   for(let i=0;i<4;i++){
    g.save();g.translate(i===1||i===2?800:0,i>=2?1000:0);g.scale(i===1||i===2?-1:1,i>=2?-1:1)
    box(d+14,d,401-d-14,size,color);box(d,d+14,size,501-d-14,color)
    box(d+7,d+7,7+size,size,color);box(d+7,d+7,size,7+size,color)
    g.restore()
   }
 }
 return a
}
