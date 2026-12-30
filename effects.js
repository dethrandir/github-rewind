import {shootingStar} from './meteor.js'
// Time-based particles drawn independently from the image and scene camera.
export function atmosphere(canvas,reduced){
 const c=canvas.getContext('2d')
 let w,h,frame=0,firstFrame
 let seed=2026
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const stars=Array.from({length:104},()=>[random(),random(),random(),random()])
 const dust=Array.from({length:31},()=>[random(),random(),random(),random()])
 let confetti=[]
 const palette=['#ff76bd','#ffda54','#62f6dd','#cc95ff','#ff9140']
 function burst(x,y,n=42){
  if(reduced)return
  for(let j=0;j<n;j++){
   let a=random()*Math.PI*2,v=1+random()*6
   confetti.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,col:palette[j%5],life:1})
  }
 }
 function draw(t,i){
  if(canvas.width!==innerWidth||canvas.height!==innerHeight){
    canvas.width=w=innerWidth;canvas.height=h=innerHeight
  }
  if(reduced)t=0
  const dt=Math.min(2,(t-frame)/16.67);frame=t
  c.clearRect(0,0,w,h)
  c.fillStyle='#fff5d8'
  for(const [x,y,k,f] of stars){
   let y1=y*h*(i?.93:.57),x1=x*w
   const z=(.5+.5*Math.sin(t*.001*(1+f)+40*k))**3
   c.globalAlpha=(.1+z*.87)*(i?.74:1)
   let s=k>.82?2:1
   c.fillRect(x1,y1,s,s)
   if(z>.4&&k>.82){c.fillRect(x1-2*s,y1,5*s,s);c.fillRect(x1,y1-2*s,s,5*s)}
  }
  firstFrame??=t
  if(!reduced)shootingStar(c,w,h,t-firstFrame-440)
  if(!reduced)for(const [x,y,k,f] of dust){
   const v=(y+t*.000035*(1+f))%1,s=k>.6?3:2
   const u=Math.round((x+.036*Math.sin(v*7+k*8))*w),b=Math.round(h*(1-v))
   c.fillStyle=k>.5?'#ffa2db':'#ffe17c';c.globalAlpha=Math.sin(Math.PI*v)*.8
   c.fillRect(u,b,s*2,s);c.fillRect(u+s,b-s,s,s)
  }
  for(const p of confetti){
   c.fillStyle=p.col;c.globalAlpha=Math.min(1,p.life*2)
   c.fillRect(p.x,p.y,6,6)
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.14*dt;p.life-=.012*dt
  }
  confetti=confetti.filter(p=>p.life>0);c.globalAlpha=1
 }
 return {draw,burst}
}
