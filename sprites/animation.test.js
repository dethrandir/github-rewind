import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PNG} from 'pngjs'
import {layout,exposure,idle,pet} from './layout.js'

test('contact area between head and collar stays solid in every exposure',()=>{
 const sheet=PNG.sync.read(readFileSync(new URL('cat.png',import.meta.url)))
 const {x,y,w,h,columns}=layout
 assert.equal(sheet.width,columns*w)
 assert.equal(sheet.height,h*(idle+pet)/columns)
 for(let i=0;i<idle+pet;i++){
  for(let u=1308;u<1416;u+=4)for(let v=536;v<=624;v+=4){
   const px=(i%columns)*w+(u-x)/4
   const py=Math.floor(i/columns)*h+(v-y)/4
   assert.equal(sheet.data[4*(py*sheet.width+px)+3],255,'frame '+i)
  }
 }
})
test('repeated petting always returns to the complete repeating idle loop',()=>{
 for(const last of [0,80,190,2800,10350]){
  assert.equal(exposure(last,last),idle)
  assert.equal(exposure(last+1259,last),idle+pet-1)
  for(let n=0;n<idle*3;n++)assert.equal(exposure(last+1260+n*148,last),n%idle)
 }
})
