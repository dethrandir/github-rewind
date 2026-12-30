import {build} from 'esbuild'
import {copyFileSync,rmSync,mkdirSync,readFileSync as read,writeFileSync as write} from 'node:fs'
const str=p=>read(p,'utf8')
const uri=(p,t)=>'data:'+t+';base64,'+read(p).toString('base64')
let fonts='', licenses=''
for (const [name,dir,f,w] of [['Arcade','@fontsource/press-start-2p','press-start-2p','400'],['Mono','@fontsource/space-mono','space-mono','700'],['Space','@fontsource-variable/space-grotesk','space-grotesk','wght']]){
 licenses+=str('node_modules/'+dir+'/LICENSE')
 for(const s of ['latin','latin-ext'])fonts+='@font-face{font-family:'+name+';font-weight:'+(w=='wght'?'300 700':w)+';src:url('+uri('node_modules/'+dir+'/files/'+f+'-'+s+'-'+w+'-normal.woff2','font/woff2')+');'+(s=='latin-ext'?'unicode-range:U+0100-024F,U+1E00-1EFF;':'')+'}'
}
licenses+=str('node_modules/three/LICENSE')+str('node_modules/@fortawesome/free-brands-svg-icons/LICENSE.txt')
rmSync('dist',{recursive:true,force:true});mkdirSync('dist',{recursive:true})
const result=await build({entryPoints:['app.js'],outdir:'dist',bundle:true,assetNames:'[name]-[hash]',entryNames:'rewind-[hash]',minify:true,metafile:true,target:'es2022',loader:{'.png':'file','.mp3':'file'}})
const js=Object.keys(result.metafile.outputs).find(k=>k.endsWith('.js'))
write('dist/index.html',str('shell.html').replace('/*CSS*/',()=>fonts+str('style.css')).replace('<script>/*JS*/</script>','<script src="./'+js.slice(5)+'"></script>').replace('<!--COPY-->','<!-- GitHub mark from Font Awesome Brands. See notices.txt -->'))
write('dist/notices.txt',licenses)

copyFileSync('dusk.png','dist/dusk.png')
