'use strict'
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const icon=(id)=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 clock:'<path d="M3 4v5h5M3 9a9.3 9.3 0 1 1 0 6M12 7v5l3.5 2"/>',
 date:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M7 3v4M17 3v4M7 14h2m3 0h1m3 0h1M7 17h2m3 0h1"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 moon:'<path d="M20.8 14A9 9 0 1 1 10 3.2 8.2 8.2 0 0 0 20.8 14Z"/><path d="m17 2 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>',
 spark:'<path d="M10 4C9 11 8 12 2 13c6 1 7 2 8 8 1-6 2-7 8-8-6-1-7-2-8-9ZM18 2v6M15 5h6m-2 12v4m-2-2h4"/>',
 compass:'<circle cx="12" cy="12" r="8.4"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M7 17l3-7 7-3-3 7Z"/><circle cx="12" cy="12" r=".7"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 book:'<path d="M3 4q6-1 9 2 3-3 9-2v15q-6-1-9 2-3-3-9-2ZM12 6v15M6 8h3M6 12h3M15 8h3M15 12h3"/>',
 save:'<path d="M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-4Z"/>',
 check:'<path d="m4 13 5 5L21 6"/>',
 bin:'<path d="M3 6h18M6 6l1 15h10l1-15M10 10v7m4-7v7M9 6V3h6v3"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>',
 print:'<path d="M6 8V3h12v5M5 17H2V8h20v9h-3M6 14h12v7H6zM17 11h1"/>',
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>'
})[id]+'</svg>'
const group=(angle,content)=>'<g transform="rotate('+angle+')">'+content+'</g>'
const ring=(r,extra='')=>'<circle r="'+r+'" '+extra+'/>'
const starPath='M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z'
const sparkle=(x,y,s,c='currentColor')=>'<path fill="'+c+'" stroke="none" transform="translate('+x+' '+y+') scale('+s+')" d="'+starPath+'"/>'
const logo='<svg viewBox="-32 -32 64 64" fill="none" stroke="currentColor" aria-hidden="true">'+ring(23)+ring(19,'stroke-width=".7"')+list(8,i=>group(i*45,'<path d="M0-30 4-9 0-4-4-9Z" '+(i%2?'transform="scale(.72)"':'')+'/><path fill="currentColor" d="M0-29 0-5-3-9Z" '+(i%2?'transform="scale(.72)"':'')+'/>'))+list(8,i=>group(i*45+22.5,'<circle cy="-23" r="1.4" fill="currentColor"/>'))+ring(3,'fill="currentColor"')+'</svg>'
const ticks=(r,n,step=6,l=5)=>list(n,i=>group(i*360/n,'<path opacity="'+(i%step?.6:1)+'" stroke-width="'+(i%step?.55:1.2)+'" d="M0 '+(-r)+'v'+(i%step?l*.45:l)+'"/>'))
const taiji=(c,b='#0d192d')=>'<g transform="scale(1)" fill="'+b+'" stroke="'+c+'">'+ring(27)+'<path fill="'+c+'" d="M0-27a27 27 0 0 0 0 54 13.5 13.5 0 0 0 0-27 13.5 13.5 0 0 1 0-27"/><circle cy="-13.5" r="4.2" fill="'+c+'"/><circle cy="13.5" r="4.2" stroke="none"/></g>'
const bagua=(r,w,g)=>list(8,i=>group(i*45,Yi.trigrams[i].lines.map((v,k)=>'<path d="M-'+w/2+' '+(-r-k*g)+'h'+(v?w:(w-3)/2+'m3 0h'+(w-3)/2)+'"/>').join('')))
function art(type,color){
 let id='g'+type,ink='url(#'+id+')',c='rgb('+color+')',inside=''
 if(type===0){
   inside=ring(46)+ring(43)+ticks(43,120,10,7)+ring(34)+ring(31,'stroke-width=".5"')+list(12,i=>group(30*i,'<path d="M0-46v12"/><circle cy="-34" r="1.45" fill="'+c+'"/>'))+
   '<path d="M0-34 29.44 17H-29.44ZM0 34 29.44-17H-29.44ZM-34 0 0 34 34 0 0-34Z" stroke-width=".95"/>'+ring(16)+ring(12)+sparkle(0,0,1.2,c)+list(4,i=>group(90*i,sparkle(0,-46,.69,c)))
 }else if(type===1){
   inside='<g transform="rotate(-12)">'+list(4,i=>'<g transform="translate('+(-28.5+i*19)+' 0)"><rect x="-8" y="-33" rx="2.4" width="16" height="66" stroke-width="1.5" fill="'+c+'" fill-opacity=".095"/><path stroke-width=".8" d="M-8-27H8M-8 27H8M-8-23H8M-8 23H8M-8 0H8"/><text fill="'+c+'" stroke="none" font-size="12" text-anchor="middle" font-family="serif" y="-7">'+'甲丙戊庚'[i]+'</text><text fill="'+c+'" stroke="none" font-size="12" text-anchor="middle" font-family="serif" y="16">'+'子寅辰申'[i]+'</text><path d="M-2-30H2M-2 30H2"/></g>')+'<path d="M-42-25H42M-42 25H42" stroke-width="2"/></g>'+sparkle(34,-35,.77,c)+sparkle(-34,36,.6,c)
 }else if(type===2){
   inside=ring(47,'stroke-dasharray="2 5" stroke-width=".7"')+[[0,-16,10],[-18,10,-14],[16,15,21]].map(([x,y,a])=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+ring(23,'stroke-width="2" fill="#102333"')+ring(20)+ring(17,'stroke-dasharray="1 2.3"')+'<rect x="-6" y="-6" width="12" height="12"/>'+list(4,i=>group(90*i,'<path stroke-width="1.5" d="M-5-14h10m-9 3h8m-8 2h3m2 0h3"/>'))+'</g>').join('')+sparkle(28,-21,.82,c)
 }else if(type===3){
   inside=ring(47)+ring(44)+ticks(44,96,12,5)+ring(38)+ring(26)+'<g stroke-width="1.7">'+bagua(29,16,3)+'</g>'+ring(24)+list(8,i=>group(i*45+22.5,'<path d="M0-47v21"/>'))+group(45,'<path d="M-16-16H16V16H-16ZM-5.33-16V16M5.33-16V16M-16-5.33H16M-16 5.33H16"/>')+sparkle(0,0,.65,c)+list(4,i=>group(i*90,sparkle(0,-46,.54,c)))
 }else if(type===4){
   inside=ring(48,'stroke-width=".75"')+ring(45,'stroke-dasharray=".7 2.5"')+ring(31)+'<g stroke-width="2.5">'+bagua(35,20,3.7)+'</g>'+taiji(ink)
 }else {
   let pts=[[-33,-24],[-11,-16],[10,-30],[37,-24],[31,-10],[8,6],[17,29],[-10,34],[-30,12],[-11,-16]]
   inside=ring(45,'stroke-width=".65"')+ring(40,'stroke-dasharray=".8 3"')+group(55,'<ellipse rx="16" ry="53" stroke-width=".65"/>')+'<polyline points="'+pts.join(' ')+'"/><path d="M-11-16 8 6-30 12M10-30 8 6"/>'+pts.slice(0,-1).map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i%2?3:2)+'" fill="'+c+'"/>'+sparkle(x,y,i%2?.84:.55,'#fff3db')).join('')
 }
 return '<svg viewBox="-57 -57 114 114" fill="none" class="art" aria-hidden="true" stroke="'+ink+'" stroke-width="1.25"><defs><linearGradient id="'+id+'" x1="-38" x2="38" y1="-40" y2="34" gradientUnits="userSpaceOnUse"><stop stop-color="'+c+'"/><stop offset=".47" stop-color="#fff3dd"/><stop offset=".72" stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient></defs>'+inside+'</svg>'
}
function dust(i){
 let seed=i+73, rand=()=> (seed=seed*16807%2147483647)/2147483647
 return '<svg viewBox="0 0 200 214" preserveAspectRatio="none" class="dust" aria-hidden="true">'+list(85,()=>'<circle cx="'+rand()*200+'" cy="'+rand()*143+'" r="'+(.22+.8*rand())+'" opacity="'+rand()*.69+'" fill="currentColor"/>')+list(7,j=>sparkle(j%2?12+rand()*36:152+rand()*36,12+rand()*104,.16+rand()*.31))+'<g opacity=".21" stroke="currentColor" stroke-width=".7" fill="none">'+list(6,j=>'<path d="M-4 '+(182+j*4)+' Q38 '+(198+j*8)+' 80 '+(206+j*3)+'T208 '+(183+j*3)+'"/>')+'</g></svg>'
}
// Twelve signs in zodiac order, using the same paths as the calculated chart.
function zodiacBand(){
 return '<svg class="skyLayer" viewBox="0 0 2172 724" aria-hidden="true"><defs><linearGradient id="band" x1="0" y1="0" x2="0.36" y2="1"><stop stop-color="#071122"/><stop offset="1" stop-color="#182338"/></linearGradient></defs><g fill="none" stroke="#e6b765" transform="translate(1507 302)">'+ring(205,'stroke="url(#band)" stroke-width="53"')+ring(178,'opacity=".68"')+ring(231,'opacity=".72"')+list(12,i=>group(i*30+15,'<path d="M0-179v-52" opacity=".6"/><circle cy="-179" r="2" fill="#ffe0a4"/>')+group(i*30,'<g transform="translate(0 -205) rotate('+(-i*30)+')"><path stroke="#ffdc8d" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" d="'+signPaths[i]+'"/></g>'))+'</g></svg>'
}
