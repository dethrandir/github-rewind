// Keep the head and tail on the same pixel lattice. The trailing light
// follows past positions of the head, then thins to individual embers.
export const flightMs=1450
export const intervalMs=5100

export function shootingStar(ctx,w,h,elapsed){
 const pass=Math.floor(elapsed/intervalMs)
 const progress=(elapsed-pass*intervalMs)/flightMs
 if(elapsed<0||progress>1)return
 const narrow=w<=h
 const px=Math.max(2,Math.round(Math.min(w/460,h/275)))
 const variant=pass%3
 // On phones keep the streak inside the strip between the header and title.
 const sx=narrow?[.71,.65,.75][variant]:[.73,.66,.76][variant]
 const startY=narrow?h*.035+42:h*[.014,.006,.025][variant]
 const length=(narrow?.53:.29)*w
 const fall=narrow?Math.max(24,h*.091-38):h*.204
 const x0=Math.round(sx*w/px),y0=Math.round(startY/px)
 const steps=Math.round(length/px)
 const slope=fall/length
 const head=Math.round(progress*steps)
 const trail=Math.floor(steps*.32)
 const light=Math.min(1,progress*8,(1-progress)*5)
 const x=x0-head,y=y0+Math.round(head*slope)
 ctx.save()
 const pixel=(u,v,color,a,width=1,height=1)=>{
  ctx.globalAlpha=light*a
  ctx.fillStyle=color
  ctx.fillRect(u*px,v*px,width*px,height*px)
 }
 for(let k=Math.min(head,trail);k>0;k--){
  const b=1-k/trail
  const u=x+k,v=y0+Math.round((head-k)*slope)
  if(b>.4||k%4!==0){
   pixel(u,v-1,'#ff6cbc',b*.34,1,3)
   pixel(u,v,b>.76?'#fff4b3':b>.42?'#ff98cb':'#da80ff',Math.sqrt(b))
  }
  if((head-k)%7===0&&k>4){
   const side=(head-k)%2===0?1:-1
   pixel(u,v+side*Math.ceil(k/trail*4),'#ffe1ac',b*.9)
  }
 }
 // A four-point spark, with a stepped coral halo and white-hot centre.
 const twinkle=Math.floor(progress*12)%3===1?3:2
 pixel(x-3,y-3,'#ff69bf',.12,7,7)
 pixel(x-2,y-2,'#ff6491',.34,5,5)
 pixel(x-1,y-1,'#ffbc87',.95,3,3)
 pixel(x-twinkle,y,'#ffe5b2',1,twinkle*2+1)
 pixel(x,y-twinkle,'#fff1c2',1,1,twinkle*2+1)
 pixel(x,y,'#fff',1)
 ctx.restore()
}
