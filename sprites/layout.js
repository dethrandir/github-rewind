export const layout={x:1136,y:300,w:100,h:156,columns:6}
export const idle=24,pet=12
export function exposure(now,tappedAt){
 const elapsed=now-tappedAt
 if(elapsed>=0&&elapsed<pet*105)return idle+Math.floor(elapsed/105)
 return Math.floor((Number.isFinite(tappedAt)?Math.max(0,elapsed-pet*105):now)/148)%idle
}
