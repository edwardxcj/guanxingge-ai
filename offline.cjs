const fs=require('node:fs')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const cache={}
function assets(f){
 return cache[f]??='data:'+(f.endsWith('.jpg')?'image/jpeg':f.endsWith('.png')?'image/png':f.endsWith('.woff2')?'font/woff2':'font/ttf')+';base64,'+fs.readFileSync('dist/'+f).toString('base64')
}
const output=process.argv[2]||'观星阁-曜石金轮离线版.html'
let site=read('index.html').replace('href="compass.svg"', 'href="data:image/svg+xml;base64,'+Buffer.from(read('compass.svg')).toString('base64')+'"').replace(/<link rel="preload"[^>]+>/g,'').replace('<body>','<body data-host="static">')
site=site.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+read(f).replace(/url\(([-.a-z0-9]+\.(?:jpg|png|ttf|woff2))\)/gi,(_,im)=>'url('+assets(im)+')')+'</style>')
site=site.replace(/<script src="([^"]+)"(?: defer)?><\/script>/g,(_,f)=>'<script>\n'+read(f).replace(/(["'])calibre\.jpg\1/g,()=>JSON.stringify(assets('calibre.jpg'))) + '\n</script>')
site=site.replace('</body>',()=>'<script type="text/plain" id="licenses">'+['lunar-LICENSE.txt','brush-OFL.txt','Wen-OFL.txt','Cormorant-OFL.txt','Onyx-OFL.txt','three-LICENSE.txt','area-LICENSE.txt','opencc-LICENSE.txt','places-SOURCES.txt'].map(read).join('\n')+'</script></body>')
fs.writeFileSync(output,site)
