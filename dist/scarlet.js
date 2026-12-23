'use strict'
// Lacquer. A small software rasterizer maps a periodic relief onto the visible
// hemisphere. Object coordinates turn under the fixed key and rim lights.
;(()=>{
 const {PI,sin,cos,sqrt,exp,min,max,abs,round}=Math,tau=2*PI
 const W=1024,H=512,mask=W-1
 function surface(n){
  const el=document.createElement('canvas')
  el.width=el.height=n
  return el
 }
 // Dry brush ridges and mineral grains at different scales. Extra texel
 // at the end of each row lets us filter across the longitude seam.
 function cinnabar(){
  let seed=24713
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296-.5
  const h=new Float32Array(W*H),relief=new Float32Array((W+1)*H)
  for(const [sx,sy,gain] of [[64,24,23],[32,12,19],[12,8,15],[12,3,12],[4,2,9],[2,1,6]]){
   const cols=W/sx|0,grid=new Float32Array(cols*(Math.ceil(H/sy)+1))
   for(let i=0;i<grid.length;i++)grid[i]=rnd()
   for(let j=0;j<H;j++){
    const iy=j/sy|0,q=j/sy-iy,v=q*q*(3-2*q),row=iy*cols
    for(let i=0;i<W;i++){
     const x=i*cols/W,ix=x|0,p=x-ix,u=p*p*(3-2*p)
     const l=row+ix,r=ix===cols-1?row:l+1
     const a=grid[l]*(1-v)+grid[l+cols]*v,b=grid[r]*(1-v)+grid[r+cols]*v
     h[i+j*W]+=gain*(a+(b-a)*u)
    }
   }
  }
  for(let j=0;j<H;j++){
   const a=j*W,row=j*(W+1)
   for(let i=0;i<W;i++){
    const bump=h[i+a]-h[((i-1)&mask)+max(0,a-W)]
    relief[row+i]=h[i+a]*.77+bump*1.35+rnd()*9
   }
   relief[row+W]=relief[row]
  }
  return relief
 }
 // Angular lookup avoids atan2 in the inner loop during tilt gestures.
 const angles=Float32Array.from({length:2049},(_,i)=>Math.atan2(i,2048-i)*W/tau)
 function body(n,texture){
  const el=surface(n),g=el.getContext('2d'),frame=g.createImageData(n,n),data=frame.data
  const ink=new Float32Array(n*n*4),coords=new Float32Array(n*n*3),span=new Uint32Array(n*2)
  const east=new Float32Array(n*n),row=new Int32Array(n*n),lat=new Float32Array(n*n)
  for(let j=0;j<n;j++){
   const y=(j+.5)*2/n-1,dx=sqrt(1-y*y),lo=max(0,Math.floor((1-dx)*n*.5))
   span[j*2]=j*n+lo;span[j*2+1]=j*n+n-lo
   for(let i=lo;i<n-lo;i++){
    const x=(i+.5)*2/n-1,d=1-x*x-y*y,z=sqrt(max(0,d)),k=i+n*j,l=k*4
    coords[k*3]=x*.959+y*.283
    coords[k*3+1]=y*.959-x*.283
    coords[k*3+2]=z
    const a=(x-.49)*.80+(y+.67)*.60,b=(x-.49)*.60-(y+.67)*.80
    const core=exp(-a*a*66-b*b*272),shine=exp(-a*a*11-b*b*31)
    const rim=(1-z)**5,edge=exp(-((z-.13)**2)*355)*max(0,x*.43-y*.86)
    const light=core*107+shine*53+edge*53
    const warm=max(0,.51*x-.77*y+.38*z)
    ink[l]=max(50,51+z*78+32*x-51*y+25*y*y)+rim*(20-13*x)+light*.68
    ink[l+1]=1.3+warm**4*10+light
    ink[l+2]=warm**5*3.5+light*.905
    ink[l+3]=.79+.45*warm+shine*.67+core*1.8
    data[l+3]=max(0,min(255,255*(d*n*.25+.5)))
   }
  }
  let tilt=NaN,last=NaN
  return (turn,pitch)=>{
   if(tilt===pitch&&turn===last)return el
   last=turn
   if(tilt!==pitch){
    tilt=pitch
    const s=sin(pitch),c=cos(pitch)
    for(let j=0;j<n;j++){
     for(let k=span[j*2],end=span[j*2+1];k<end;k++){
      const x=coords[k*3],y=coords[k*3+1],z=coords[k*3+2],w=z*c+y*s
      let lon=angles[round(2048*abs(x)/(abs(x)+abs(w)+1e-10))]
      if(w<0)lon=W*.5-lon
      east[k]=x<0?W-lon:lon
      const v=(y*c-z*s+1)*.4999*(H-1),r=v|0
      row[k]=r*(W+1);lat[k]=v-r
     }
    }
   }
   const offset=2*W-(turn%tau)*W/tau
   for(let j=0;j<n;j++){
    for(let k=span[j*2],end=span[j*2+1];k<end;k++){
     const u=east[k]+offset,i=u|0,p=row[k]+(i&mask),q=u-i,v=lat[k],l=k*4
     const low=texture[p]+(texture[p+1]-texture[p])*q
     const high=texture[p+W+1]+(texture[p+W+2]-texture[p+W+1])*q
     const flake=(low+(high-low)*v)*ink[l+3]
     data[l]=ink[l]+flake
     data[l+1]=ink[l+1]+flake*(.082+.006*ink[l+1])
     data[l+2]=ink[l+2]+flake*(.035+.007*ink[l+2])
    }
   }
   g.putImageData(frame,0,0)
   return el
  }
 }
 function satellite(){
  const el=surface(96),g=el.getContext('2d'),img=g.createImageData(96,96),buf=img.data
  for(let j=0;j<96;j++)for(let i=0;i<96;i++){
   const x=(i-47.5)/48,y=(j-47.5)/48,d=1-x*x-y*y
   if(d<=0)continue
   const z=sqrt(d),p=(i+j*96)*4
   const key=max(0,x*.39-y*.61+z*.69)**20
   const spot=max(0,-.63*x-.6*y+.49*z)**48
   const rim=max(0,1-z)**2
   const band=exp(-((x*x*.52+y*.72-.38)**2)*39)
   const gold=.39-y*.41+.19*cos(4*z)+band*.41+rim*.45
   const white=key+spot*.98+.18*rim
   buf[p]=56+gold*208+white*290;buf[p+1]=13+gold*159+white*278
   buf[p+2]=2+gold*65+white*240;buf[p+3]=255*min(1,d*28)
  }
  g.putImageData(img,0,0)
  return el
 }
 // Two circles in tilted planes. Positive z is the half toward the eye.
 // Resolve the rotated basis into the projected ellipse and its depth.
 function orbit(r,inclination,angle,x,y,yaw,pitch){
  const a=cos(angle),b=sin(angle),s=sin(inclination),c=cos(inclination)
  const h=cos(yaw),v=sin(yaw),j=cos(pitch),k=sin(pitch)
  const ux=a*h,uy=b*j+a*v*k,uz=b*k-a*v*j
  const vx=-b*c*h+s*v,vy=a*c*j-(b*c*v+s*h)*k,vz=a*c*k+(b*c*v+s*h)*j
  const phi=Math.atan2(-uz,vz),u=cos(phi),w=sin(phi)
  const rx=ux*u+vx*w,ry=uy*u+vy*w,beta=rx*(vy*u-uy*w)-ry*(vx*u-ux*w)
  return {x,y,r,theta:Math.atan2(ry,rx),b:r*beta,phi}
 }
 function metal(ctx,ring,front,fine,weight){
  const {x,y,r,theta,b}=ring
  ctx.save();ctx.translate(x,y);ctx.rotate(theta)
  const stroke=ctx.createLinearGradient(-r,0,r,0)
  for(const [p,c] of [[0,'#e1a44b'],[.025,'#ffc062'],[.11,'#96501c'],[.16,'#ffde94'],[.24,'#985717'],[.39,'#e4b668'],[.54,'#ffefaf'],[.69,'#fac874'],[.76,'#ae691e'],[.89,'#fff6de'],[.98,'#ffd681'],[1,'#b67126']])stroke.addColorStop(p,c)
  ctx.beginPath()
  const start=front?0:PI
  ctx.ellipse(0,0,r,abs(b),0,start,start+PI,b<0)
  ctx.globalAlpha=(front?1:.78)*(fine?.75:1)
  ctx.lineCap='round'
  ctx.lineWidth=(fine?1.07:front?2.13:1.4)*weight
  ctx.strokeStyle=stroke;ctx.stroke()
  if(front&&!fine){
   ctx.lineWidth=.68*weight;ctx.strokeStyle='#fff7d0c4';ctx.stroke()
  }
  ctx.restore()
 }
 function mount(host){
  const canvas=surface(1),ctx=canvas.getContext('2d',{alpha:true})
  if(!ctx)return {draw(){},dispose(){}}
  canvas.setAttribute('aria-hidden','true')
  canvas.style.cssText='position:absolute;left:-1%;top:-45%;width:102%;height:190%;pointer-events:none'
  host.appendChild(canvas)
  let tex=cinnabar(),bead=satellite(),sphere,diameter=0
  function draw(t=0,yaw=0,pitch=0){
   if(!tex)return
   const h=host.clientHeight||host.clientWidth*.5
   if(!h)return
   const n=min(760,max(192,round(h*max(1.35,min(2.6,window.devicePixelRatio||1)))))
   if(diameter!==n){
    diameter=n;canvas.width=round(n*2.04);canvas.height=round(n*1.90)
    sphere=body(min(n,660),tex)
   }
   const lean=pitch*.55,turn=yaw*.52
   const outer=orbit(342.6,1.352,-.272+.041*sin(t*.19),21.55,-7.95,turn,lean+.039*sin(t*.13))
   const inner=orbit(311.5,1.234,-.598-.054*sin(t*.17),14.87,-7.47,turn*.81,lean-.061*sin(t*.21))
   const weight=max(1,min(2.4,365/h))
   const q=1.376-t*.27-outer.phi
   const a=cos(q)*outer.r,b=sin(q)*outer.b,st=sin(outer.theta),ct=cos(outer.theta)
   const x=outer.x+a*ct-b*st,y=outer.y+a*st+b*ct
   const radius=10.4+1.25*sin(q)
   const beadPass=()=>{
    const g=ctx.createRadialGradient(x,y,0,x,y,radius*3)
    g.addColorStop(0,'#ffc1518c');g.addColorStop(1,'#f9aa4200')
    ctx.fillStyle=g;ctx.fillRect(x-radius*3,y-radius*3,radius*6,radius*6)
    ctx.drawImage(bead,x-radius,y-radius,radius*2,radius*2)
   }
   ctx.setTransform(1,0,0,1,0,0)
   ctx.clearRect(0,0,canvas.width,canvas.height)
   ctx.setTransform(n/380,0,0,n/380,canvas.width*.5,canvas.height*.5)
   metal(ctx,inner,false,true,weight);metal(ctx,outer,false,false,weight)
   if(sin(q)<0)beadPass()
   ctx.drawImage(sphere(t*.063+yaw,pitch),-190,-190,380,380)
   metal(ctx,inner,true,true,weight);metal(ctx,outer,true,false,weight)
   if(sin(q)>=0)beadPass()
  }
  function dispose(){
   canvas.remove();canvas.width=canvas.height=1
   tex=bead=sphere=null
  }
  return {draw,dispose}
 }
 window.GXScarlet={mount}
})()
