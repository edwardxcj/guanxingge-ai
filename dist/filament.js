;(()=>{
 const {sin,cos,min,max,PI}=Math,TAU=PI*2
 const W=1672,H=941,L=418
 function stops(g,colors){
  for(const [offset,col] of colors)g.addColorStop(offset,col)
  return g
 }
 function mount(host){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:true})
  if(!ctx)return {draw(){},dispose(){}}
  canvas.setAttribute('aria-hidden','true')
  canvas.style.cssText='position:absolute;left:-25%;top:0;width:125%;height:100%;pointer-events:none'
  host.appendChild(canvas)
  let live=true
  function disc(x,y,r,color){
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()
  }
  function glow(x,y,r,color){
   disc(x,y,r,stops(ctx.createRadialGradient(x,y,0,x,y,r),[[0,color],[1,color.slice(0,7)+'00']]))
  }
  function stroke(color,width){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  // The thread passes under the two upright brass supports in paper.jpg.
  const uprights=new Path2D(
   'M-418 0H1672V941H-418Z '+
   'M957 193C955 351 1019 574 1074 717L1110 705C1056 570 989 341 991 193Z '+
   'M1576 195C1483 317 1390 461 1337 595Q1315 601 1307 651L1313 660L1264 854H1362L1399 710'+
   'L1412 720Q1424 735 1439 728L1461 747Q1508 749 1507 709Q1505 673 1468 682Q1448 675 1442 638'+
   'Q1439 608 1421 596C1469 465 1579 311 1669 195Z'
  )
  // The small satellite also slips behind the wide lower rim and the equator.
  const rim=new Path2D('M820 136H1540V478Q1460 558 1307 629C1150 708 967 754 820 762Z')
  const belt=new Path2D('M820 136H1540V855H820Z M828 642Q1117 455 1464 386L1464 417Q1136 481 828 687Z')
  const outside=new Path2D()
  outside.rect(820,136,720,720);outside.moveTo(1430,504);outside.arc(1170,504,260,0,TAU)
  function orbit(t,yaw,pitch){
   // Orthographic projection of a circular orbit. Resolve its basis into
   // the line of nodes and depth so only the rear half is masked by the globe.
   const angle=-.36+.044*sin(.21*t),inc=1.19+.065*sin(.13*t)
   const a=cos(angle),b=sin(angle),c=cos(inc),s=sin(inc)
   const h=cos(yaw),v=sin(yaw),j=cos(pitch),k=sin(pitch)
   const ux=a*h,uy=b*j+a*v*k,uz=b*k-a*v*j
   const vx=-b*c*h+s*v,vy=a*c*j-(b*c*v+s*h)*k,vz=a*c*k+(b*c*v+s*h)*j
   const phi=Math.atan2(-uz,vz),u=cos(phi),w=sin(phi)
   const rx=ux*u+vx*w,ry=uy*u+vy*w,beta=rx*vy*u-rx*uy*w-ry*vx*u+ry*ux*w
   const r=320,rotation=Math.atan2(ry,rx),q=1.49-.285*t-phi
   const light=stops(ctx.createLinearGradient(861,504,1480,504),[
    [0,'#8a4a1580'],[.19,'#f5c075b3'],[.4,'#b27b3f94'],[.66,'#ffe8abc9'],[1,'#b06c2590']
   ])
   ctx.save();ctx.clip(rim);ctx.clip(belt,'evenodd')
   for(const front of [false,true]){
    ctx.save()
    if(!front){ctx.clip(outside,'evenodd');ctx.globalAlpha=.78}
    const start=front?0:PI
    ctx.beginPath();ctx.ellipse(1170,504,r,Math.abs(r*beta),rotation,start,start+PI,beta<0)
    stroke(light,front?1.05:.88)
    if(front===(sin(q)>=0)){
     const z=sin(q)*Math.hypot(uz,vz)
     const x=1170+r*(rx*cos(q)-ry*beta*sin(q)),y=504+r*(ry*cos(q)+rx*beta*sin(q))
     const size=4.6+z*1.25
     glow(x,y,23,'#ffbd549e')
     disc(x,y,size,stops(ctx.createRadialGradient(x-1.45,y-2,0,x,y,size),[
      [0,'#ffffff'],[.25,'#fff7bf'],[.48,'#fdd280'],[.82,'#884007'],[1,'#fee69f']
     ]))
     glow(x-1.45,y-2,3.8,'#fffbe4')
    }
    ctx.restore()
   }
   ctx.restore()
  }
  function pearl(x,y,angle){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle)
   // A doubled silk loop and lacquer bead, with light from the upper left.
   ctx.beginPath()
   ctx.moveTo(-1.7,17);ctx.bezierCurveTo(-1.5,8,-4,-4,0,-2)
   ctx.bezierCurveTo(4,-3,1,7,1.7,17);ctx.closePath()
   stroke('#830c03',2.5);stroke('#e43418',1.2)
   for(let i=0;i<3;i++){
    const y=5+i*2
    ctx.beginPath();ctx.moveTo(-2.4,y);ctx.lineTo(2.6,y-1)
    stroke('#a61004',2.25);stroke('#f0532d',.66)
   }
   disc(0,14,3,'#932108');disc(-1,12.7,1,'#fddcab')
   ctx.translate(0,31);ctx.rotate(-angle)
   glow(1,4,22,'#290600b5')
   disc(0,0,15.4,stops(ctx.createRadialGradient(-5,-7,0,0,0,15.4),[
    [0,'#ffd5a1'],[.17,'#e65e30'],[.39,'#b5250c'],[.62,'#861301'],[.91,'#480c06'],[1,'#a34c2e']
   ]))
   const shade=stops(ctx.createLinearGradient(0,-15,0,15),[
    [0,'#ec976397'],[.47,'#cd391e39'],[.55,'#3706006e'],[.83,'#27030091'],[1,'#ef905561']
   ])
   disc(0,0,15,shade)
   glow(-5.4,-7.8,7,'#ffdab3');disc(-5.4,-7.8,2.15,'#fffbe1');disc(.5,-9,1,'#ffc49d')
   ctx.beginPath();ctx.arc(0,0,14.25,3.8,5.84);stroke('#ffa87487',.85)
   ctx.restore()
  }
  function thread(t,yaw,pitch,origin){
   const start=origin||{x:-L,y:321}
   const x=1185+13*sin(.49*t)+48*sin(yaw)
   const shift=origin?(origin.y-417)*.12-(origin.x-174)*.024:0
   const y=min(626-.42*(x-1185),581+shift+pitch*25+3*sin(.87*t))
   const slope=(y-start.y)/max(x-start.x,1)
   const right=y+max(-.016,min(.29,slope+.011))*(W-x)
   const silk=stops(ctx.createLinearGradient(start.x,start.y,W,right),[
    [0,'#b81007'],[.21,'#df1609'],[.4,'#930b03'],[.57,'#d51c0c'],[.71,'#ff2311'],[.8,'#e61d0b'],[1,'#94120a']
   ])
   ctx.beginPath();ctx.moveTo(start.x,start.y)
   ctx.quadraticCurveTo((start.x+x)/2,(start.y+y)/2-5+1.4*sin(.98*t),x,y)
   ctx.quadraticCurveTo((W+x)/2,(right+y)/2-2,W,right)
   stroke('#3e060532',3.45);stroke(silk,2.25)
   stroke('#ff714952',.58)
   pearl(x,y,.054*sin(1.42*t)+.15*sin(yaw)+.06*pitch)
   if(origin){
    glow(start.x,start.y+2,17,'#ad1b1339')
    disc(start.x,start.y,8.85,'#ab1209')
   }
  }
  function glint(x,y,angle,strength){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle)
   ctx.globalAlpha=strength
   glow(0,0,29,'#ffe1a88d')
   ctx.scale(1,.17);glow(0,0,57,'#ffefc7dc')
   ctx.scale(1,.47);glow(0,0,35,'#ffffef')
   ctx.restore()
  }
  function draw(t=0,yaw=0,pitch=0,origin=null){
   if(!live)return
   const width=host.clientWidth
   if(!width)return
   const w=min(3200,Math.round(width*1.25*min(window.devicePixelRatio||1,2.5)))
   const h=Math.round(w*H/(W+L))
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.setTransform(w/(W+L),0,0,h/H,w/5,0)
   ctx.clearRect(-L-1,-1,W+L+2,H+2)
   const p=202+174*sin(.46*t+yaw+.63),d=229+192*sin(.31*t-yaw+pitch)
   glint(1046+p,515-.453*p+.00035*p*p,Math.atan(-.453+.0007*p),.84+.16*sin(.85*t))
   glint(860+d,761-.072*d-.00048*d*d,Math.atan(-.072-.00096*d),.74+.22*cos(.6*t))
   ctx.save();ctx.clip(uprights,'evenodd')
   orbit(t,yaw*.75,pitch*.68)
   thread(t,yaw,pitch,origin)
   ctx.restore()
  }
  return {draw,dispose(){live=false;canvas.remove();canvas.width=canvas.height=1}}
 }
 window.GXFilament={mount}
})()
