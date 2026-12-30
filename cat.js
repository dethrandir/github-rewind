import sheetUrl from './sprites/cat.png'
import {layout,exposure} from './sprites/layout.js'

export function mascot(art,canvas,reduced){
 const {x,y,w,h,columns}=layout
 const sprite=new Image(),c=canvas.getContext('2d')
 canvas.width=w;canvas.height=h
 c.imageSmoothingEnabled=false
 let tap=-Infinity,frame=-1,loaded=false
 function place(){
   const r=art.getBoundingClientRect()
   const [u,v]=getComputedStyle(art).objectPosition.split(' ').map(a=>parseFloat(a)/100)
   const s=Math.max(r.width/1672,r.height/941)
   Object.assign(canvas.style,{left:r.x+(r.width-s*1672)*u+x*s+'px',top:r.y+(r.height-s*941)*v+y*s+'px',width:w*4*s+'px',height:h*4*s+'px'})
 }
 function draw(now){
   if(!loaded)return
   const next=reduced?0:exposure(now,tap)
   if(next===frame)return
   frame=next
   c.clearRect(0,0,w,h)
   c.drawImage(sprite,(frame%columns)*w,Math.floor(frame/columns)*h,w,h,0,0,w,h)
 }
 sprite.onload=()=>{loaded=true;place();draw(performance.now())}
 sprite.src=sheetUrl
 new ResizeObserver(place).observe(art)
 addEventListener('resize',place)
 return {sprite,draw,pet(){tap=performance.now();draw(tap)}}
}
