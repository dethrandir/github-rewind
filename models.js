import * as T from 'three'
import {days,months,num,date,peak,topMonth} from './data.js'
import {t,monthsEN,contributions} from './locale.js'
const names=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']
const art={
3:[
'          rr          ',
'         rorr         ',
'         roor         ',
'        rooorr        ',
'        roooyor       ',
'   r   rooyyyor       ',
'  rr  rooyyyyoor   r  ',
' ror  roywyyyyoor rr  ',
' roorrroywyyyyoor ror ',
'roooorooyyyyyyyoorroor',
'rooooooyyywwyyyooyyoor',
'rooyoooyywwwyyyyyyyoor',
'royyyyyywwwwyyyyyyyorr',
'royyyyyywwwwwywwyyyorr',
'royywwywwwwwwwwwyyyoor',
' roywwwwwwwwwwwwyyyor ',
' royywwwwwwwwwwwyyyor ',
'  royywwwwwwwwwyyyor  ',
'   roywwwwwwwwwyyor   ',
'    royyywwwyyyyor    ',
'     rrooyyyyyoor     ',
'       rrrooorrr      '],
4:[
'    yyyyyyyyyyyyyyyy    ',
'    wwwwwwwwwwwwwwwy    ',
'yyyywooyyyyyyyyyyooyyyyy',
'yoooowyyyyyyyyyyyyooyooy',
'yo  ywyyyyyyyyyyyyooy  y',
'yo  ywyyyyydyyyyyyooy  y',
'yo  ywyyyydddyyyyyooy  y',
' oy ywyydddddddyyyooy yo',
'  oyyooyydddddyyyyooyyo ',
'   ooyoyyddyddyyyyooyo  ',
'    ooyoyyyyyyyyyooyo   ',
'      yyyyyyyyyyyoo     ',
'       oyyyyyyyyoo      ',
'        ooyyyyooo       ',
'          oyyo          ',
'          oyyo          ',
'         oyyyyo         ',
'       oyyyyyyyyy       ',
'      dddddddddddd      ',
'     vvvvvvvvvvvvvv     ',
'     vvyyyyyyyyyyvv     ',
'     vvyooyyyyooyvv     ',
'     vvvvvvvvvvvvvv     ',
'    dddddddddddddddd    '],
5:[
'  cccccccc              ',
' cwwwwwwwcc             ',
' ccccccccccccccccccccc  ',
' cvvvvvvvvvvvvvvvvvvvc  ',
' cvwwwwwwwwwwwwwwwwwvc  ',
' cvwpppppppppppppppwvc  ',
' cwwwwwwwwwwwwwwwwwwwwc ',
'cccccccccccccccccccccccc',
'cwttttttttttttttttttttvc',
'cwttttttttttttttttttttvc',
'cwtttttttwttttwtttttttvc',
'cwttttttwwttttwwttttttvc',
'cwtttttwwttttttwwtttttvc',
'cwttttttwwttttwwttttttvc',
'cwtttttttwttttwtttttttvc',
'cwttttttttttttttttttttvc',
'ctvvvvvvvvvvvvvvvvvvvvvc',
' cccccccccccccccccccccc '],
6:[
'       pppppppppp       ',
'     ppwwwwwwwwwppp     ',
'    pppllllllllllppp    ',
'   ppllllllllllllllpp   ',
'  pplllwwwwlllllllllpp  ',
' pplllwwwwwwlllllllllpp ',
' pwlllwwoowwllllllllllp ',
'pwllllwwoowwlllllllllllp',
'pwlllllwwwwllllllllllllp',
'pwllllllwwwllllllllllllp',
'pwllllllwwwwlllllllllllp',
'pwllllllwwlwwwllwwwwlllp',
'pwllllllwwllwwwwwwwwwllp',
'pwllllllwwllllwwwoowwllp',
'pwllllllwwlllllwwwwwwllp',
'pwlllllwwwwlllllwwwwlllp',
'pwllllwwoowwlllllllllllp',
' pllllwwoowwllllllllllp ',
' pplllwwwwwwlllllllllpp ',
'  pplllwwwwlllllllllpp  ',
'   ppllllllllllllllpp   ',
'    ppllllllllllllpp    ',
'     pppllllllllppp     ',
'       pppppppppp       ']
}
const colors={r:'#f33265',o:'#ff812d',y:'#ffce38',w:'#fff9db',d:'#ad4a2b',v:'#6741bb',c:'#79f8ff',t:'#399aee',p:'#ca91ff',l:'#8c4bfc'}
const paint=(x,y,z,sx,sy,sz,col,idx=-1)=>({x,y,z,sx,sy,sz,col,idx})
function geometry(i){
 const list=[], box=(...a)=>list.push(paint(...a))
 if(i===1){
   days.forEach(({n},idx)=>{
     const cols=Math.min(27,Math.ceil(Math.sqrt(days.length*1.9))),x=(idx%cols)-(cols-1)/2,z=Math.floor(idx/cols)-(Math.ceil(days.length/cols)-1)/2,h=.32+Math.pow(n/peak.n,.7)*7.7
     const k=n/peak.n*92;const col=n===0?'#5d438e':k<10?'#8d6df3':k<25?'#39b8fa':k<50?'#36eacf':k<75?'#aeffc5':'#ffd558'
     box(x,h/2-1.8,z,.89,h,.89,col,idx)
   })
 }else if(i===2){
   months.slice(0,+days.at(-1).date.slice(5,7)).forEach((m,j)=>{
     let h=.68+m/months[topMonth]*14,x=(j-(+days.at(-1).date.slice(5,7)-1)/2)*2.4
     box(x,h/2-5,0,2.04,h,2.2,j===topMonth?'#ffad32':j>5?'#de49ae':'#755ecf',j)
     box(x,h-4.93,0,2.04,.2,2.2,j===topMonth?'#fffaab':'#ffabf0',j)
     for(let k=1;k<h-.23;k+=.91)for(let l=-1;l<=1;l++){
       if((k*5+j*3+l*11)%7<2)continue
       box(x+l*.54,k-5,1.12,.28,.37,.05,j===topMonth?'#fff5ad':'#ffceee',j)
     }
   })
 }else{
   const sprite=art[i], w=Math.max(...sprite.map(l=>l.length)),h=sprite.length
   sprite.forEach((line,y)=>[...line].forEach((ch,x)=>{
     if(ch===' ')return
     const z=ch==='w'?.64:ch==='y'||ch==='p'?.26:0
     box(x-w/2+.5,h/2-y-.5,z/2,1.004,1.004,3+z,colors[ch])
   }))
 }
 return list
}
export function scene(host,info,reduced){
 const camera=new T.OrthographicCamera(-18,18,15,-15,.1,200),space=new T.Scene()
 camera.position.set(0,0,65)
 let render=null,canvas,ctx
 const el=document.createElement('canvas')
 if(el.getContext('webgl2',{antialias:true,alpha:true})){
   render=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true})
   render.setPixelRatio(Math.min(2,devicePixelRatio))
 }else{ctx=el.getContext('2d')}
 host.append(canvas=el)
 canvas.setAttribute('aria-hidden','true')
 const cube=new T.BoxGeometry(),normal=cube.attributes.normal
 const shade=[]
 for(let j=0;j<normal.count;j++){
   const c=normal.getY(j)>.5?1.38:normal.getZ(j)>.5?1:normal.getX(j)>.5?.58:.38
   shade.push(c,c,c)
 }
 cube.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 const material=new T.MeshBasicMaterial({vertexColors:true})
 const mesh=new T.InstancedMesh(cube,material,600)
 mesh.frustumCulled=false
 space.add(mesh)
 const temp=new T.Object3D(),rgb=new T.Color(),ray=new T.Raycaster()
 let idx=0,list=[],start=0,rot=0,drag,hover=-1,caption='',ticking=false,ratio=1,base=1,ready=false
 const size=()=>{
  if(!idx||!host.clientWidth)return
  const w=host.clientWidth,h=host.clientHeight
  ratio=w/h
  const minH=[0,24,23,29,30,26,30][idx],minW=[0,32,31,27,29,29,29][idx]
  base=Math.max(minW/ratio,minH)/2
  Object.assign(camera,{left:-base*ratio,right:base*ratio,top:base,bottom:-base})
  camera.updateProjectionMatrix()
  if(render)render.setSize(w,h,false)
  else {canvas.width=w*2;canvas.height=h*2}
  ready=false;draw(performance.now())
 }
 new ResizeObserver(size).observe(host)
 function set(n,label){
  idx=n;caption=label;info.textContent=label;rot=0;drag=null;hover=-1;start=performance.now()
  if(!n)return
  list=geometry(n);mesh.count=list.length;mesh.boundingSphere=null
  host.style.cursor=idx<3?'crosshair':'grab'
  size()
 }
 function draw(now){
  if(!idx||!host.clientWidth)return
  const t=reduced?2:Math.max(0,(now-start)/1000),phase=reduced?0:t
  if(!ready){
   list.forEach((b,k)=>{
    const d=Math.min(1,Math.max(0,(t-(idx<3?b.idx/(idx===1?days.length:12)*.45:(12-b.y)/75))/.8))
    const s=1-(1-d)**4
    temp.position.set(b.x,idx===1?(b.y+1.8)*s-1.8:idx===2?(b.y+5)*s-5:b.y-(1-s)*5,b.z)
    temp.scale.set(b.sx*(idx<3?1:s),Math.max(.001,b.sy*s),b.sz)
    temp.updateMatrix();mesh.setMatrixAt(k,temp.matrix)
    mesh.setColorAt(k,rgb.set(hover===b.idx&&hover>=0?'#fffbd4':b.col))
   })
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
   ready=t>=1.3;mesh.boundingSphere=null
  }
  const angle=idx===1?.63:idx===2?.18:-.16
  mesh.rotation.set(angle,rot+(idx===1?-.39:idx===2?-.21:-.32)+Math.sin(phase*.93)*(idx<3?.045:.26)+(idx>2?1.6*Math.exp(-t*6):0),idx>2?.075*Math.sin(phase*1.23):0,'XYZ')
  mesh.position.y=idx===1?.45:idx===2?-1:Math.sin(phase*1.85)*.65
  if(render)render.render(space,camera)
  else{
   const scale=canvas.height/(2*base)
   ctx.clearRect(0,0,canvas.width,canvas.height)
   for(const b of list){
    ctx.fillStyle=b.idx===hover&&hover>=0?'#fff':b.col
    ctx.fillRect(canvas.width/2+(b.x-b.sx/2)*scale,canvas.height/2+(-b.y-b.sy/2+(idx===1?b.z*.97:0))*scale,b.sx*scale,b.sy*scale)
   }
  }
 }
 function inspect(e){
  if(!idx||idx>2||!render)return
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.x)/r.width*2-1,1-(e.clientY-r.y)/r.height*2),camera)
  const hit=ray.intersectObject(mesh)[0]
  const j=hit?list[hit.instanceId].idx:-1
  if(j===hover)return
  hover=j;ready=false
  info.textContent=j<0?caption:idx===1?date(days[j].date)+' · '+num(days[j].n)+' '+contributions(days[j].n):t(names,monthsEN)[j]+' · '+num(months[j])+' '+contributions(months[j])
  draw(performance.now())
 }
 canvas.onpointerdown=e=>{
  if(!idx)return
  if(idx<=2){inspect(e);return}
  if(render){drag={x:e.clientX,rot};canvas.setPointerCapture(e.pointerId);host.style.cursor='grabbing'}
 }
 canvas.onpointermove=e=>{
  if(drag){rot=drag.rot+(e.clientX-drag.x)*.012;draw(performance.now())}
  else if(!ticking&&idx<=2){ticking=true;requestAnimationFrame(()=>{inspect(e);ticking=false})}
 }
 canvas.onlostpointercapture=()=>{drag=null;host.style.cursor='grab'}
 canvas.onpointerleave=e=>{if(e.pointerType==='mouse'){hover=-1;ready=false;info.textContent=caption;draw(performance.now())}}
 return {set,draw}
}
