'use strict'
// Hand-drawn goldsmith's marks. Use the same engraving on the index and on the tool itself.
const GXMarks=(()=>{
 const plate=GXOnyxMarks.icon
 const word=()=>plate('brand')+'<span>观星阁</span>'
 const records=()=>'<button class="history" type="button" data-act="go:records" aria-label="我的记录" title="我的记录">'+
  vector('<path stroke-width="1.3" d="M5 20.8V3.4h14v17.4l-7-4.6Z"/>'+sparkle(12,9.5,.42))+'<span>我的记录</span></button>'
 const sound=()=>'<svg aria-hidden="true" class="wave" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round">'+
  [3,8,15,10,19,8,3].map((n,i)=>'<path d="M'+(1+i*5)+' '+(12-n/2)+'v'+n+'"/>').join('')+'</svg>'
 const orbit='<svg class="crossing" aria-hidden="true" viewBox="0 0 390 46" fill="none">'+
  '<defs><linearGradient id="thread"><stop stop-color="#b37e39" stop-opacity=".3"/><stop offset=".19" stop-color="#dfb671"/><stop offset=".57" stop-color="#fff4ce"/><stop offset=".94" stop-color="#d4a365"/></linearGradient></defs>'+
  '<path fill="url(#thread)" d="M0 37C117 17 245 42 370 22C260 44 106 19 0 37Z"/>'+
  '<path fill="#ffcd84" d="m369 0 1.8 18 10-8-8 10.2L391 22l-18.2 1.8 8 10.2-10-8-1.8 19-1.9-19-10 8 8-10.2L347 22l18.1-1.8-8-10.2 10 8Z"/>'+
  '<path fill="#fff6d9" d="m369 9 1.5 11.5L381 22l-10.5 1.5L369 35l-1.5-11.5L357 22l10.5-1.5Z"/></svg>'
 return {word,plate,sound,records,orbit}
})()
