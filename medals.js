import {t} from './locale.js'
const pixels={
 star:['....a....','...aaa...','...aba...','aaabbbaaa','.abbbbba.','..abbba..','..abbba..','.abb.bba.','.a.....a.'],
 heart:['.aa...aa.','abba.aaba','acbbbbbbb','abbbbbbbb','.abbbbba.','..abbba..','...aba...','....a....'],
 moon:['...aaa...','..aba....','.aba...c.','aaba..ccc','aaba...c.','aabba....','.abbaa..a','..abbbba.','...aaaa..'],
 bolt:['.....aaa.','....abb..','...abb...','..abb....','.aaaaaaa.','....abb..','...aba...','..aba....','.aa......'],
 gem:['..aaaaa..','.acbbaba.','acbbabbba','aaaaaaaaa','.abbbbba.','..abbba..','...aba...','....a....'],
 crown:['....a....','a..aba..a','aa.aba.aa','ababb b aba'.replaceAll(' ',''),'abbbbb bba'.replaceAll(' ',''),'.abcbcba.','.aaaaaaa.'],
 sun:['....a....','.a.....a.','...aaa...','..abbba..','a.ab bba.a'.replaceAll(' ',''),'..abbba..','...aaa...','.a.....a.','....a....'],
 flame:['....a....','....aa...','...aba...','.a.abb a..'.replace(' ',''),'.aaabbba.','.abbcbba.','.abcccca.','..accca..','...aaa...'],
 trophy:['.aaaaaaa.','a.abbb a.a'.replace(' ',''),'a.abbba.a','.aaabaa a.'.replace(' ',''),'...aaa...','....a....','...aba...','..aaaaa..'],
 code:['.....a...','..a..a.a.','.a..a...a','a...a...a','.a..a..a.','..aa..a..','...a.....'],
 leaf:['......aaa','...aaabba','..abbbaba','.abbbabba','.abbabb a.'.replace(' ',''),'.ababba..','..aaaa...','.a.......','a........'],
 rocket:['......aaa','....aabba','...abccba','..abbcba.','.aabbba..','...aba...','.b..a....','bb.......']
}
const themes={heart:['#ffacd2','#ff428f'],flame:['#ff785a','#ffd24e'],gem:['#92fbff','#30bce5'],moon:['#d0acff','#975ce6'],code:['#76f1dd','#3acca7'],leaf:['#9afca3','#31c09f']}
export function stamp(g,icon,x,y,size){
 const [a,b]=themes[icon]||['#fff6af','#ffb42d']
 const rows=pixels[icon]||pixels.star
 rows.forEach((line,j)=>[...line].forEach((v,i)=>{
  if(v=='.')return
  g.fillStyle=v==='a'?a:v==='b'?b:'#fff'
  g.fillRect(x+i*size,y+j*size,size,size)
 }))
}
export function medal(badge,more=null){
 const el=document.createElement(more===null?'div':'button')
 el.className='medal'
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=36
 stamp(canvas.getContext('2d'),badge.icon,0,0,4)
 const desc=document.createElement('span'),label=document.createElement('strong')
 label.textContent=badge.title
 if(more!==null){
  const hint=document.createElement('small')
  hint.textContent=more?' +'+more+' ›':' ›'
  label.append(hint)
  el.title=t('Rozetleri gör','View badges')
 }
 desc.append(label,document.createTextNode(badge.message))
 el.append(canvas,desc)
 return el
}
