import test from 'node:test'
import assert from 'node:assert/strict'
import {shootingStar,intervalMs} from './meteor.js'

function position(w,h,t){
 let core
 const ctx={
  save(){},restore(){},
  fillRect(x,y){
   if(this.fillStyle==='#fff')core={x,y}
  }
 }
 shootingStar(ctx,w,h,t)
 return core
}
test('meteor crosses the sky down and left, disappears and returns on another path',()=>{
 for(const [w,h] of [[1366,768],[390,844],[320,568]]){
  const a=position(w,h,250),b=position(w,h,1100)
  assert(a.x>b.x&&a.y<b.y)
  assert(b.x>0&&b.y<h)
  assert(!position(w,h,-1))
  assert(!position(w,h,1800))
  assert.notDeepEqual(position(w,h,intervalMs+250),a)
 }
})
