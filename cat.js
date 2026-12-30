import background from './skyline.png'

// Pixel coordinates in the 1672 x 941 painting. The collar stays in front
// of the head pivot. The uncovered skyline comes from a separate clean plate.
const head=new Path2D('M1180 542H1200L1217 540L1220 504L1237 475L1232 415L1238 397L1254 394L1290 412L1306 423L1325 415L1352 414L1376 382L1401 381L1417 406L1425 433L1443 450L1446 478L1466 502V550L1451 568L1434 575H1366L1333 586L1285 608L1256 603L1223 585L1199 601L1197 588L1215 568L1182 580Z')
const collar=new Path2D('M1268 634L1280 612L1298 601L1316 588L1335 580L1357 574L1361 570L1433 570L1452 584L1454 643Z')
export function mascot(art,canvas,reduced){
 const bg=new Image(),c=canvas.getContext('2d')
 bg.src=background
 canvas.width=340;canvas.height=310
 const place=()=>{
   const r=art.getBoundingClientRect(),css=getComputedStyle(art)
   const [u,v]=css.objectPosition.split(' ').map(a=>parseFloat(a)/100)
   const s=Math.max(r.width/1672,r.height/941)
   Object.assign(canvas.style,{left:r.x+(r.width-s*1672)*u+1150*s+'px',top:r.y+(r.height-s*941)*v+348*s+'px',width:340*s+'px',height:310*s+'px'})
 }
 new ResizeObserver(place).observe(art)
 addEventListener('resize',place)
 let last=0,tap=-5000,loaded=false
 Promise.all([bg.decode(),art.decode()]).then(()=>{loaded=true;place()}).catch(()=>canvas.hidden=true)
 function paint(img,path){
   c.save();c.clip(path);c.drawImage(img,0,0);c.restore()
 }
 return {pet(){tap=performance.now()},draw(now){
   if(reduced||!loaded||now-last<65)return
   last=now
   const t=now/1000,phase=Math.sin(t*1.85),p=Math.min(1,(now-tap)/1100)
   const lift=Math.sin(p*Math.PI),nod=.029*phase+.012*Math.sin(3.7*t)-.115*lift
   c.resetTransform();c.clearRect(0,0,340,310);c.translate(-1150,-348)
   c.imageSmoothingEnabled=false
   paint(bg,head)
   c.save()
   c.translate(1356,585);c.rotate(nod);c.translate(-1356,-585+Math.round(phase*3-lift*5))
   paint(art,head)
   c.globalCompositeOperation='lighter'
   c.globalAlpha=.28+.22*phase
   c.strokeStyle='#37ffff';c.lineWidth=4
   c.beginPath();c.ellipse(1280,542,24,29,0,-2,.95);c.stroke()
   c.restore()
   paint(art,collar)
   if(p<1){
    c.globalAlpha=Math.min(1,4*(1-p))
    const heart=['011101110','122212221','123222221','122222221','012222210','001222100','000121000','000010000']
    heart.forEach((r,y)=>[...r].forEach((b,x)=>{
     if(+b){c.fillStyle=['','#210932','#ffdb54','#fff9da'][b];c.fillRect(1170+x*6,444+y*6-Math.round(83*p),6,6)}
    }))
   }
 }}
}
