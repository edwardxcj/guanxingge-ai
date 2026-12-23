// The engraving is drawn in dial coordinates. One radius is 1000 units.
// All contours, including the astrological signs, are paths so the artwork
// needs neither a symbol font nor a network request.
const tau = 2 * Math.PI;
const signs = [
  'M0 21C0 -42 -36 -19 -18 -4M0 21C0 -42 36 -19 18 -4',
  'M-21 -18Q-14 -16 -12 -9Q0 4 12 -9Q14 -16 21 -18M0 -3A12 12 0 1 1 -.01 -3',
  'M-17 -18Q0 -10 17 -18M-17 18Q0 10 17 18M-8 -15V15M8 -15V15',
  'M-18 -5C-14 -17 10 -19 19 -9M18 5C14 17 -10 19 -19 9M-18 -5a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M18 5a6 6 0 1 0 -12 0a6 6 0 1 0 12 0',
  'M-5 5a7 7 0 1 1 -14 0a7 7 0 1 1 14 0M-5 5C-24 -28 19 -27 12 -5Q0 26 19 12',
  'M-21 -16Q-15 -20 -15 -11V12M-15 -9Q-6 -23 -6 -10V12M-6 -9Q3 -23 3 -11V6Q4 17 17 19M3 0Q17 -21 17 -5Q17 13 -1 19',
  'M-20 15H20M-20 6H-6C-26 -22 26 -22 6 6H20',
  'M-21 -15Q-15 -18 -15 -10V12M-15 -9Q-6 -23 -6 -10V12M-6 -9Q3 -23 3 -11V8Q5 20 21 12L14 9M21 12L17 19',
  'M-16 17L16 -16H1M16 -16V-1M-16 -2L3 17',
  'M-21 -16Q-14 -21 -14 -11V10M-14 -9Q-4 -25 -3 -10L1 4C6 24 26 9 16 1Q11 -4 2 4L-11 19',
  'M-21 0L-10 -10L-7 -3L4 -13L8 -6L20 -16M-21 15L-10 5L-7 12L4 2L8 9L20 -1',
  'M-15 -17Q4 0 -15 17M15 -17Q-4 0 15 17M-17 0H17'
];

// Small ornamental asterisms, not a navigational sky projection.
const sky = [
  [[-124,14,-60,-7,38,-24,95,-10,113,18]],
  [[-120,-18,-49,2,-7,24,19,9,32,-11,115,-29],[-94,26,-7,24,95,20]],
  [[-119,-30,-82,-12,-19,-7,58,-26,101,-14],[-117,8,-73,24,-17,15,51,13,116,29],[-82,-12,-73,24],[58,-26,51,13]],
  [[-103,26,-41,3,0,-6,43,-24,119,-10],[0,-6,21,16,79,27]],
  [[-116,14,-75,-14,4,4,50,24,-116,14],[4,4,28,-21,76,-27,110,-6,90,13,50,24]],
  [[-126,5,-88,-12,-45,-7,-11,-29,37,-3,97,-17],[-45,-7,2,18,37,-3,63,16,118,26]],
  [[-118,14,-69,-2,0,-27,70,-5,116,23],[-69,-2,-20,28,70,-5]],
  [[-120,-24,-88,-8,-62,17,-10,28,30,15,50,-18,88,-26,116,-7,101,18,76,9]],
  [[-112,-16,-61,-8,-27,-30,22,-17,46,16,-32,27,-61,-8],[22,-17,93,-26,110,6,46,16]],
  [[-113,-24,-38,-12,27,2,110,-23,59,19,5,31,-57,9,-113,-24]],
  [[-122,15,-75,22,-39,-15,8,3,43,-25,88,-13,121,-23],[-39,-15,-60,-26],[8,3,34,23,85,18]],
  [[-129,26,-80,-3,-50,-28,-26,-19,-46,-4,-80,-3],[-129,26,-26,24,61,8,82,-13,116,1,99,21,61,8]]
];


// Amber enamel and raised gilt. +Y on the face points at the foot of the screen.
export function dialFace(size=2048){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const c=canvas.getContext('2d')
 c.setTransform(size/2000,0,0,size/2000,size/2,size/2)
 const circle=(r,x=0,y=0)=>{c.beginPath();c.arc(x,y,r,0,tau)}
 const ring=(r,color,w)=>{circle(r);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 const stud=(x,y,r,col)=>{circle(r,x,y);c.fillStyle=col;c.fill()}
 const rand=seeded(37005)
 circle(999);c.arc(0,0,578,0,tau,true);c.fillStyle='#0b0909';c.fill()
 const g=c.createRadialGradient(0,0,600,0,0,998)
 for(const [x,s] of [[0,'#3e281c'],[.25,'#17100d'],[.27,'#100f0f'],[.69,'#100d0c'],[.78,'#130e0b'],[1,'#251915']])g.addColorStop(x,s)
 circle(998);c.arc(0,0,583,0,tau,true);c.fillStyle=g;c.fill()
 for(let j=0;j<2600;j++){
  const a=tau*rand(),r=592+382*rand()
  stud(Math.sin(a)*r,Math.cos(a)*r,rand()*1.4+.25,j%4===1?'#e5b97480':'#cf94632c')
 }
 for(let i=0;i<12;i++){
  c.save()
  c.rotate(tau*(i+6.5)/12)
  const glyph=new Path2D(signs[i])
  c.save()
  c.translate(0,782)
  c.scale(2.25,2.25)
  c.lineJoin='round';c.lineCap='round'
  for(const [t,width,col] of [[1.8,5.7,'#080403'],[.9,4.8,'#965c35'],[0,3.8,'#e7bf90'],[-.6,1.5,'#fff3d7']]){
    c.save();c.translate(0,t);c.strokeStyle=col;c.lineWidth=width;c.stroke(glyph);c.restore()
  }
  c.restore()
  c.save();c.translate(0,640)
  c.strokeStyle='#cb9461';c.lineWidth=1.2
  for (const chain of sky[i]){
   for(let j=0;j<chain.length;j+=2){
    const x=chain[j],y=chain[j+1]-x*x/1280
    if(j)line(chain[j-2],chain[j-1]-chain[j-2]**2/1280,x,y)
    stud(x,y,2.1+rand()*1.8,'#eec495')
   }
  }
  c.restore()
  c.rotate(tau/24)
  c.strokeStyle='#e3b380';c.lineWidth=1.72;line(0,696,0,874)
  for(const d of [696,724,777,828,874]){
   c.save();c.translate(0,d);c.scale(1,d===777?1.8:1);c.rotate(Math.PI/4);c.fillStyle='#ffdaa4';c.fillRect(-2.8,-2.8,5.6,5.6);c.restore()
  }
  c.restore()
 }
 for(const r of [595,677,687,690,696,865,873,925,934,971,981])ring(r,'#c79863',r===690||r===873?4.2:1.6)
 for(let j=0;j<360;j++){
  c.save();c.rotate(tau*j/360)
  for(const r of [600,878,936]){
   c.lineWidth=j%5===0?2.3:1.22;c.strokeStyle=j%5===0?'#ffe4b6':'#a87c4a'
   line(0,r,0,r+(j%10===0?28:j%5===0?20:10))
  }
  if(j%10===0)stud(0,917,3,'#d3a773')
  c.restore()
 }
 return canvas
}

function seeded(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}

// Equirectangular atlas for the rotating obsidian sphere. Two channels hold
// gold inlay and stellar cores. Cylindrical wrapping keeps the seam invisible.
export function celestialMap(size=3072){
 const canvas=document.createElement('canvas'),w=3072,h=w/2
 canvas.width=size;canvas.height=size/2
 const c=canvas.getContext('2d'),rand=seeded(7401)
 c.scale(size/w,size/w)
 c.fillStyle='#000';c.fillRect(0,0,w,h)
 function line(a,b,weight,ink){
  c.beginPath();c.lineWidth=weight;c.strokeStyle=ink;c.moveTo(...a);c.lineTo(...b);c.stroke()
 }
 function dot(x,y,r,ink){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=ink;c.fill()
 }
 function draw(x,y,r){
  const g=c.createRadialGradient(x,y,0,x,y,r*3.6)
  g.addColorStop(0,'#ffffef');g.addColorStop(.18,'#fe970c');g.addColorStop(.35,'#701d00');g.addColorStop(1,'#00000000')
  dot(x,y,r*3.6,g);dot(x,y,r,'#ffc580');dot(x+.22*r,y-.26*r,.54*r,'#fffffc')
  if(r>4){
   for(let k=0;k<8;k++){
    const a=k*tau/8,arm=r*(k%2?2.3:5.8)
    line([x,y],[x+arm*Math.cos(a),y+arm*Math.sin(a)],k%2?.93:1.35,'#ffc4a2')
   }
  }
 }
 for(let y=0;y<h;y+=h/9)line([0,y],[w,y],1.05,'#803e00')
 for(let i=0;i<18;i++){
  const x=i*w/18
  line([x,0],[x,h],.97,'#803e00')
  for(let j=1;j<9;j++)draw(x,j*h/9,rand()*1.9+1.1)
 }
 for(let k=0;k<3300;k++)dot(w*rand(),h*rand(),rand()**3*1.9+.41,rand()<.72?'#642900':'#ffb742')
 for(let j=0;j<5;j++){
  const cells=[]
  for(let i=0;i<14;i++){
   const x=w*(i+.5)/14,y=(j+.5)*h/5
   const path=[[x-84+rand()*30,y-50+rand()*95],[x-24+rand()*30,y+rand()*106-50],[x+13+rand()*35,y-96+rand()*54],[x+43+rand()*47,y-58+rand()*158],[x+19-rand()*108,y+41+rand()*62]]
   if(i===3&&j===2){path[1]=[821,724];path[3]=[856,850]}
   cells.push(path)
  }
  for(const [i,nodes] of cells.entries()){
   for(const [a,b] of [[0,1],[1,2],[1,3],[3,4]])line(nodes[a],nodes[b],1.46,'#cb7008')
   if(rand()<.6)line(nodes[0],nodes[4],1.13,'#914400')
   if(i&&rand()<.55)line(cells[i-1][3],nodes[0],1.23,'#883600')
   for(const [k,[x,y]] of nodes.entries())draw(x,y,i===3&&j===2&&k===1?8:rand()**2*4+1.7)
  }
 }
 return canvas
}
