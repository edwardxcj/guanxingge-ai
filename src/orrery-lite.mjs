// Software orrery. Dimensions below are in thousandths of the plate radius.
// Local Y points down the plate, and Z is height above it. The transformed
// Z axis points towards the viewer. The controller owns the frame clock.
const {sin,cos,PI,sqrt,exp,abs,max,min}=Math, TAU=PI*2
const saturate=x=>max(0,min(1,x))
const brass=['#1d1009','#51301a','#99613a','#d2985d','#fcd495','#fff7de']
const metal=Array.from({length:256},(_,i)=>{
  const p=i/255*(brass.length-1),a=p|0,b=min(brass.length-1,a+1)
  const ch=n=>[a,b].map(k=>parseInt(brass[k].slice(n,n+2),16))
  return 'rgb('+[1,3,5].map(n=>{const [x,y]=ch(n);return Math.round(x+(p-a)*(y-x))}).join(',')+')'
})
const gold=k=>metal[Math.round(255*saturate(k))]
function grad(g,stops){
  for(const [p,c] of stops)g.addColorStop(p,c)
  return g
}
function gleam(c,r){
  return grad(c.createLinearGradient(-r,-r*.27,r,r*.16),[
    [0,'#382012'],[.05,'#955e36'],[.132,'#ffd99d'],[.16,'#fff7df'],
    [.203,'#b27542'],[.264,'#55321d'],[.34,'#24140c'],[.49,'#a66b39'],
    [.56,'#ffe4b3'],[.595,'#fff9e8'],[.64,'#ce8749'],[.73,'#57311b'],
    [.83,'#dca86d'],[.92,'#ffdda1'],[.98,'#835027'],[1,'#30180e']
  ])
}
function glow(c,x,y,r,light){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba(255,250,217,'+light+')')
  g.addColorStop(.19,'rgba(255,212,141,'+light*.43+')')
  g.addColorStop(1,'rgba(252,166,80,0)')
  c.fillStyle=g
  c.fillRect(x-r,y-r,2*r,2*r)
}
function circle(c,x,y,r,fill,width=0){
  c.beginPath();c.arc(x,y,r,0,TAU)
  if(width){c.lineWidth=width;c.strokeStyle=fill;c.stroke()}
  else{c.fillStyle=fill;c.fill()}
}
function stamp(c,img,x,y,r){c.drawImage(img,x-r,y-r,2*r,2*r)}
function texture(size,painter){
  const img=typeof document!=='undefined'?document.createElement('canvas'):new OffscreenCanvas(size,size)
  img.width=img.height=size
  const c=img.getContext('2d')
  if(!c)throw new Error('Canvas unavailable')
  painter(c,size)
  return img
}

// Reflection of two elongated studio lights and the bright horizontal rims.
// The black lens and the turned brass planets use the same environment.
function marble(kind){
  const stone=kind===0
  return texture(stone?640:128,(c,n)=>{
    const img=c.createImageData(n,n),out=img.data
    let seed=68291
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=2*(i+.5)/n-1,y=2*(j+.5)/n-1,d=x*x+y*y
      if(d>=1)continue
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const grit=seed/4294967296-.5
      const z=sqrt(1-d),lat=y*.945+x*.29-z*.205
      const rib=kind===2?max(0,cos(lat*28))**8:0
      const u=2*z*x,v=2*z*y+rib*.115,w=2*z*z-1
      const rim=(1-z)**2
      const key=exp(-((u*.77+v*.62+.893)**2)*220-((v+.57)**2)*3.9)*saturate(-w*4)
      const strip=exp(-((v*.29+u-.89)**2)*133-((x-.653)**2)*14)*saturate((w+.34)*5)
      const caustic=exp(-((v-.52)**2)*108)*max(0,-w+.065)
      let white,warm
      if(stone){
        const edge=exp(-((z-.18)**2)*900)*max(0,-.58*x-.66*y)
        const rings=exp(-((sin(14*lat)-.13)**2)*96)*saturate(y*3)*max(.1,.7+cos(6*u))
        const reflection=exp(-((lat-.28)**2)*2600)+.34*exp(-((lat-.42)**2)*350)
        // Soft box on the upper left, with a narrow gilded rim on the dark side.
        const box=exp(-((x*.39+y*.92+.695)**2)*108-((x*.92-y*.39+.12)**2)*6)
        warm=.013+grit*.014+rim*.13+edge*.45+.23*caustic+.17*rings+.16*reflection
        white=.33*key+box*.87+.14*strip+edge*.44+rim*.09+.035*(1-y)**3*max(0,-x)
      }else{
        const deep=exp(-((v-.36)**2)*13)
        warm=(.36-.195*v+.15*cos(8*v+3*u)+.46*caustic-.255*deep+.5*rim)*(1-.54*rib)+grit*.035
        white=.88*max(0,-x*.45-y*.61+z*.65)**12+key+strip*.82+rim*.19
      }
      const k=4*(j*n+i)
      out[k]=warm*238+white*268+3
      out[k+1]=warm*166+white*255+2
      out[k+2]=warm*84+white*239+2
      out[k+3]=255*saturate((1-d)*n*.25)
    }
    c.putImageData(img,0,0)
  })
}

// Reusable pierced gear sprites. A dark, offset duplicate supplies the flanks.
function cog(teeth,spokes){
  return texture(teeth>36?536:248,(c,n)=>{
    c.translate(n/2,n/2);c.scale(n/204,n/204)
    const metal=gleam(c,103)
    const path=()=>{
      c.beginPath()
      for(let i=0;i<teeth;i++)for(const [t,r] of [[0,91],[.13,100],[.52,100],[.66,91]]){
        const a=TAU*(i+t)/teeth;c.lineTo(r*cos(a),r*sin(a))
      }
      c.closePath()
      c.moveTo(73,0);c.arc(0,0,73,0,TAU,true)
    }
    c.strokeStyle='#29180e';c.lineWidth=1
    path();c.fillStyle=metal;c.fill();c.stroke()
    for(let i=0;i<spokes;i++){
      c.rotate(TAU/spokes)
      c.fillStyle=i%2?'#d9a972':'#bd8754'
      c.fillRect(-4,10,8,66)
      c.fillStyle='#ffebb9';c.fillRect(-4,10,1.3,66)
      c.fillStyle='#694426';c.fillRect(2,10,2,66)
    }
    circle(c,0,0,75,'#ffdc97',1.6)
    circle(c,0,0,84,'#462c19',.85)
    circle(c,0,0,24,metal)
    circle(c,0,0,21,'#ffe7b8',1.2)
    circle(c,0,0,12,'#281204')
  })
}
function wheels(c,gears,bulb,ct,st,t,turn){
  const places=[]
  for(let i=0;i<10;i++){
    const a=TAU*i/10-turn*.25
    places.push([314*cos(a),314*sin(a),98,1,t*.54+a*3.25])
    if(i%2===0)places.push([482*cos(a+.31),482*sin(a+.31),68,1,-t*.39])
  }
  places.push([0,0,224,0,-t*.24])
  for(const z of [-42,-25]){
    c.save();c.translate(0,-st*z);c.scale(1,ct)
    for(const [x,y,r,id,a] of places){
      c.save();c.translate(x,y);c.rotate(a)
      stamp(c,gears[id],0,0,r*1.02)
      c.restore()
    }
    if(z===-42)circle(c,0,0,587,'rgba(12,5,0,.79)')
    c.restore()
  }
  for(const [x,y,r] of places)stamp(c,bulb,x,y*ct+st*18,r*.116)
}
function ringBody(c,r,top,thick,ct,st,metal,edge,bevel){
  const y=-top*st,b=y+thick*st
  c.beginPath()
  c.ellipse(0,y,r,r*ct,0,0,PI)
  c.ellipse(0,b,r,r*ct,0,PI,0,true)
  c.closePath()
  c.fillStyle=metal;c.fill()
  if(edge){
    c.lineWidth=bevel;c.strokeStyle=edge
    c.beginPath();c.ellipse(0,y,r,r*ct,0,0,PI);c.stroke()
    c.lineWidth=max(.95,bevel*.44)
    c.beginPath();c.ellipse(0,b,r,r*ct,0,0,PI);c.stroke()
  }
}
function deck(c,face,gears,bulb,ct,st,t,angle){
  const goldBand=gleam(c,1000),smoke=gleam(c,1120)
  ringBody(c,978,-48,38,ct,st,'#170e09',smoke,4)
  ringBody(c,984,-60,8,ct,st,smoke,'#2d1809',1.7)
  ringBody(c,990,-25,31,ct,st,goldBand,'#f4c783',2.5)
  ringBody(c,994,-18,21,ct,st,'#1f130b',smoke,3)
  ringBody(c,1000,0,21,ct,st,goldBand,'#fff2c8',2)
  c.save()
  c.scale(1,ct)
  circle(c,0,0,999,'#120e0a')
  const cavity=grad(c.createRadialGradient(0,0,180,0,0,584),[[0,'#050403'],[.68,'#23150c'],[1,'#050301']])
  circle(c,0,0,588,cavity)
  c.restore()
  wheels(c,gears,bulb,ct,st,t,angle)
  c.save();c.scale(1,ct)
  c.save();c.rotate(-angle)
  c.drawImage(face,-1000,-1000,2000,2000)
  c.restore()
  // Reflections anchored to the camera, independent of the engraving's motion.
  const off=sin(t*.48)*86
  const brush=grad(c.createLinearGradient(-960+off,175,1000+off,-101),[
    [0,'#00000066'],[.13,'#fbcc862a'],[.22,'#fff5d738'],[.39,'#29150940'],
    [.59,'#00000033'],[.73,'#ffe4ad21'],[.87,'#ffffff08'],[1,'#00000080']
  ])
  circle(c,0,0,780,brush,404)
  for(const [r,w,v] of [[987,24,goldBand],[992,2.3,'#ffedbc'],[983,2,'#472613'],[973,5,'#221209'],[966,4,smoke],[600,3,smoke],[582,16,goldBand],[574,3,'#ffcd87']])circle(c,0,0,r,v,w)
  c.save();c.rotate(-angle)
  for(let i=0;i<48;i++){
    c.rotate(TAU/48)
    c.fillStyle='#261306';c.fillRect(-1.25,977,2.5,12)
    if(i%4===0){
      c.fillStyle='#fff4c7';c.fillRect(-4,982,8,4)
    }
  }
  c.restore()
  const spoke=grad(c.createLinearGradient(0,-13,0,13),[[0,'#ffe6b0'],[.13,'#835122'],[.3,'#eaba7a'],[.84,'#643915'],[1,'#231104']])
  c.rotate(-angle)
  for(let i=0;i<10;i++){
    c.rotate(TAU/10)
    c.fillStyle='#100900dc';c.fillRect(123,-1,456,24)
    c.fillStyle=spoke;c.fillRect(123,-13,456,26)
    c.fillStyle='#4b250c';c.fillRect(164,-2,397,3.6)
    circle(c,544,0,25,'#8e5c31');circle(c,544,0,21,'#ffd8a0',2.6)
  }
  c.restore()
  for(let i=0;i<10;i++){
    const a=i*TAU/10-angle
    stamp(c,bulb,544*cos(a),544*ct*sin(a)-8*st,14)
  }
  // Lathed pedestal and central jewel setting.
  for(const [r,y,w,h] of [[455,16,12,12],[432,22,10,5],[264,22,16,14],[220,34,18,10],[182,48,16,11]]){
    const m=gleam(c,r)
    ringBody(c,r,y,w,ct,st,m,'#341a0d',2)
    c.save();c.translate(0,-st*y);c.scale(1,ct)
    circle(c,0,0,r-h/2,m,h)
    circle(c,0,0,r,'#ffdfae',1.6)
    c.restore()
  }
}

const add=(p,v,s)=>[p[0]+v[0]*s,p[1]+v[1]*s,p[2]+v[2]*s]
const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i]
const camera=(x,y,h,c,s)=>[x,y*c-h*s,y*s+h*c]
function quad(c,a,b,d,e,fill,edge){
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1])
  c.closePath();c.fillStyle=fill;c.fill()
  c.lineWidth=.83;c.strokeStyle=edge||fill;c.stroke()
}
function line(c,a,b,width,color){
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
// Rectangular-section solid bands. Each slice has a radial wall and a
// flat face. The visible pair changes with the projected surface normals.
function band(queue,origin,u,v,r,w,d,start,sweep,count,engraved){
  const normal=cross(u,v)
  const n=normal.map(x=>normal[2]<0?-x:x)
  let prev
  for(let i=0;i<=count;i++){
    const a=start+i*sweep/count,co=cos(a),si=sin(a)
    const dir=[u[0]*co+v[0]*si,u[1]*co+v[1]*si,u[2]*co+v[2]*si]
    const p=add(origin,dir,r)
    const top=add(p,n,d/2)
    const out=add(top,dir,w/2),inside=add(top,dir,-w/2)
    const part={p,out,inside,dir}
    if(prev){
      const outer=dir[2]+prev.dir[2]>0
      const side1=outer?prev.out:prev.inside,side2=outer?out:inside
      const lower1=add(side1,n,-d),lower2=add(side2,n,-d)
      const l=dir[0]*-.55-dir[1]*.81
      const sheen=.52+.22*l+.37*max(0,cos(a*3-.95))**10+.28*max(0,sin(a*5))**14
      const wall=.26+(outer?l:-l)*.26+.57*max(0,cos(4*a+.1))**10
      queue.push({z:(p[2]+prev.p[2])/2,prev,part,side1,side2,lower1,lower2,sheen,wall,engraved:engraved?i:0})
    }
    prev=part
  }
}
function facet(c,f){
  const {side1,side2,lower1,lower2,sheen,wall,prev:a,part:b,engraved:i}=f
  quad(c,lower1,lower2,side2,side1,gold(wall))
  line(c,lower1,lower2,1.8,gold(wall+.3))
  line(c,add(lower1,side1.map((x,k)=>x-lower1[k]),.18),add(lower2,side2.map((x,k)=>x-lower2[k]),.18),1.45,gold(wall*.46))
  quad(c,a.out,b.out,b.inside,a.inside,gold(sheen))
  line(c,a.out,b.out,2.3,gold(sheen+.35))
  line(c,a.inside,b.inside,1.8,gold(sheen+.21))
  if(i){
    const len=i%6===0?.74:i%2===0?.45:.25
    const vec=b.inside.map((x,k)=>x-b.out[k])
    line(c,add(b.out,vec,.1),add(b.out,vec,len),i%6===0?2.3:1.25,'#40200ac9')
  }
}
function orbit(queue,origin,u,v,r,angle,beads,weight){
  const point=a=>add(add(origin,u,r*cos(a)),v,r*sin(a))
  for(let i=0;i<32;i++){
    const a=i*TAU/32
    const points=[point(a),point(a+TAU/128),point(a+2*TAU/128),point(a+3*TAU/128),point(a+4*TAU/128)]
    const shine=.52+.31*cos(a+.85)+.24*sin(a*4)
    queue.push({z:points[2][2],points,weight,shine})
  }
  for(const [offset,size,kind] of beads){
    const p=point(angle+offset)
    queue.push({z:p[2]+r*.11,p,size,kind})
  }
}
function track(c,p){
  const pts=p.points
  c.beginPath();c.moveTo(pts[0][0],pts[0][1])
  for(let j=1;j<pts.length;j++)c.lineTo(pts[j][0],pts[j][1])
  c.strokeStyle='#281407';c.lineWidth=p.weight*1.35;c.stroke()
  c.strokeStyle=gold(p.shine);c.lineWidth=p.weight;c.stroke()
  c.strokeStyle=gold(p.shine+.22);c.lineWidth=p.weight*.48;c.stroke()
}
const globeRadius=274, globeHeight=274
function assembly(c,balls,ct,st,t,turn){
  const pt=(x,y,h)=>camera(x,y,h,ct,st)
  const q=[],center=pt(0,0,globeHeight)
  const plane=(a,i)=>[pt(cos(a),sin(a),0),pt(-sin(a)*cos(i),cos(a)*cos(i),sin(i))]
  // Pivoted meridian and independent engraved equatorial band.
  const node=1.93-turn*.77
  const foot=pt(0,0,27)
  const horizontal=pt(cos(node),sin(node),0)
  // Keep the moving meridian clear of the raised globe, including its pole.
  const arch=586
  band(q,foot,horizontal,pt(0,0,1),arch,20,26,0,PI,84,false)
  for(const k of [-1,1]){
    const p=add(foot,horizontal,arch*k)
    q.push({p,z:p[2]+18,size:29,kind:1})
  }
  const equator=plane(.04+turn*.55,-.52)
  band(q,center,...equator,394,23,14,t*.32,TAU,144,true)
  orbit(q,center,...plane(2.17-turn*.37,.72),507,-turn*1.9+1.16,[[0,46,1],[3.52,27,1]],8.6)
  orbit(q,center,...plane(-.09+turn*.32,-.24),694,t*.175-1.08,[[0,53,2],[4.57,28,1]],4.25)
  q.push({p:center,z:center[2],kind:0,size:globeRadius})
  q.sort((a,b)=>a.z-b.z)
  for(const p of q){
    if(p.points)track(c,p)
    else if(p.prev)facet(c,p)
    else{
      const [x,y]=p.p,r=p.size
      stamp(c,balls[p.kind],x,y,r)
      if(p.kind===0){
        starAtlas(c,x,y,r,ct,st,turn,t)
      }else{
        glow(c,x-.44*r,y-.57*r,r*.70,.51)
        circle(c,x,y,r-.9,'#f1c38f70',1.45)
      }
    }
  }
}
// Precompute unit vectors, not a flat decal. Only the two camera rotations
// and a horizon test are needed per vertex while the globe is moving.
function chart(){
  const grid=[],figures=[],stars=[],dust=[]
  let seed=8719
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const sphere=(lon,lat)=>[sin(lon)*cos(lat),cos(lon)*cos(lat),sin(lat)]
  const curve=(n,point)=>Array.from({length:n+1},(_,j)=>point(j/n))
  const step=TAU/8
  for(let j=0;j<8;j++){
    const a=.42+j*step
    grid.push(curve(44,s=>sphere(a,PI*(s-.5))))
    for(const b of [-.75,-.25,.25,.75,1.25]){
      stars.push([...sphere(a,b),j%2===0&&b===.75?6:2.1])
    }
  }
  for(const b of [-1.25,-.75,-.25,.25,.75,1.25]){
    grid.push(curve(88,s=>sphere(s*TAU,b)))
  }
  // Place irregular star chains between the meridians. Normalize each
  // interpolated chord to keep the engraved arcs on the curved surface.
  for(let j=0;j<8;j++)for(let k=0;k<3;k++){
    const a=.42+j*step,b=.75-k*.62
    const points=[sphere(a,b)]
    for(let i=1;i<=5;i++){
      const v=sphere(a+step*i/6,b+(random()-.52)*.51)
      stars.push([...v,1.65+random()*2.65])
      points.push(v)
    }
    points.push(sphere(a+step,b))
    const branch=[points[2],sphere(a+.25,b+.38),sphere(a+.47,b+.42)]
    stars.push([...branch[1],3.7],[...branch[2],2.1])
    for(const chain of [points,branch]){
      const path=[chain[0]]
      for(let i=1;i<chain.length;i++){
        const [x,y,z]=chain[i-1],[u,v,w]=chain[i]
        for(let l=1;l<=4;l++){
          const p=x+(u-x)*l/4,q=y+(v-y)*l/4,h=z+(w-z)*l/4
          const inv=1/sqrt(p*p+q*q+h*h)
          path.push([p*inv,q*inv,h*inv])
        }
      }
      figures.push(path)
    }
  }
  for(let i=0;i<880;i++){
    dust.push([...sphere(random()*TAU,Math.asin(random()*2-1)),.7+2.1*random()**3])
  }
  return {grid,figures,stars,dust}
}
const atlas=chart()
function starAtlas(c,x,y,r,ct,st,turn,t){
  const co=cos(turn),si=sin(turn)
  c.save();c.translate(x,y)
  c.beginPath();c.arc(0,0,r-.6,0,TAU);c.clip()
  function trace(paths,width,color){
    c.beginPath()
    for(const path of paths){
      let px=0,py=0,pz=0
      for(let j=0;j<path.length;j++){
        const [u,v,h]=path[j],d=v*co-u*si
        const a=r*(u*co+v*si),b=r*(d*ct-h*st),z=d*st+h*ct
        if(j===0){
          if(z>0)c.moveTo(a,b)
        }else if((pz>0)!==(z>0)){
          const k=pz/(pz-z),ix=px+(a-px)*k,iy=py+(b-py)*k
          if(z>0){c.moveTo(ix,iy);c.lineTo(a,b)}
          else c.lineTo(ix,iy)
        }else if(z>0)c.lineTo(a,b)
        px=a;py=b;pz=z
      }
    }
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  trace(atlas.grid,1.2,'#ffc57999')
  trace(atlas.figures,1.45,'#e4a854c9')
  c.fillStyle='#ffce7baf'
  for(const [u,v,h,size] of atlas.dust){
    const d=v*co-u*si,z=d*st+h*ct
    if(z<=0)continue
    c.fillRect(r*(u*co+v*si),r*(d*ct-h*st),size,size)
  }
  for(const [u,v,h,size] of atlas.stars){
    const d=v*co-u*si,z=d*st+h*ct
    if(z<=0)continue
    const a=r*(u*co+v*si),b=r*(d*ct-h*st),s=size*(.47+.53*z)
    if(size>4.2){
      const len=s*(size>5?6.9:3.2)*(1+.105*sin(t*1.7+u*9))
      glow(c,a,b,len*1.23,.78)
      c.save();c.translate(a,b);c.rotate(.27)
      c.beginPath()
      for(let i=0;i<16;i++){
        const m=i%2?s*.57:i%4?len*.44:len
        c.lineTo(m*cos(i*PI/8),m*sin(i*PI/8))
      }
      c.closePath();c.fillStyle='#ffdda2';c.fill();c.restore()
    }
    circle(c,a,b,s,'#c18444')
    circle(c,a-s*.16,b-s*.18,s*.66,'#fff2c5')
  }
  const shade=grad(c.createRadialGradient(0,0,r*.55,0,0,r),[
    [0,'#0b060000'],[.64,'#0b060031'],[.96,'#160b026b'],[1,'#dfa15c2a']
  ])
  circle(c,0,0,r,shade)
  c.restore()
}

export function liteDial(canvas,face){
  const c=canvas.getContext('2d')
  let disposed=false
  const balls=[],gears=[]
  function dispose(){
    if(disposed)return
    disposed=true
    for(const tex of [...balls,...gears])tex.width=tex.height=1
    balls.length=gears.length=0
  }
  if(!c)throw Error('Canvas unavailable')
  try{
    for(let i=0;i<3;i++)balls.push(marble(i))
    gears.push(cog(56,10),cog(24,6))
  }catch(err){dispose();throw err}
  function draw({cx,cy,r,time=0,turn=0,tilt=.98,roll=.42}={}){
    if(disposed||!canvas.width||!canvas.height)return
    c.save()
    try{
      c.setTransform(1,0,0,1,0,0)
      c.globalCompositeOperation='source-over';c.globalAlpha=1
      c.fillStyle='#000';c.fillRect(0,0,canvas.width,canvas.height)
      if(!(r>0)||![cx,cy,r,time,turn,tilt,roll].every(Number.isFinite))return
      const ct=max(.045,cos(tilt)),st=sin(tilt)
      c.translate(cx,cy);c.rotate(-roll);c.scale(r/1000,r/1000)
      c.imageSmoothingEnabled=true;c.lineJoin='round'
      deck(c,face,gears,balls[1],ct,st,time,turn)
      assembly(c,balls,ct,st,time,turn)
      glow(c,-768,-ct*624,120,.26)
      glow(c,212,ct*958,100,.34)
    }finally{c.restore()}
  }
  return {draw,dispose}
}
