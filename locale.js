export let lang='tr'
export function setLang(value){lang=value==='en'?'en':'tr'}
export const t=(tr,en)=>lang==='en'?en:tr
export const locale=()=>t('tr-TR','en-US')
export const plural=(n,s)=>s+(n===1?'':'s')
export const contributions=n=>t('katkı',plural(n,'contribution'))
export const monthsEN='January February March April May June July August September October November December'.split(' ')
