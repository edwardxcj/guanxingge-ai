import {celestialMap} from './engraving.mjs'
import * as T from 'three'

const tau=Math.PI*2
const vertexShader=`
varying vec3 pos;
varying vec3 normalV;
varying vec3 localP;
varying vec2 st;
void main(){
 vec4 p=vec4(position,1.);
 vec3 n=normal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 n=mat3(instanceMatrix)*n;
 #endif
 pos=(modelMatrix*p).xyz;
 localP=p.xyz;
 st=uv;
 normalV=normalize(normalMatrix*n);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`

// Reflected strip lights and dark flags give each turned edge a narrow
// highlight beside a broader warm reflection. Work in linear intensities.
const studio=`
varying vec3 pos;
varying vec3 normalV;
varying vec3 localP;
varying vec2 st;
uniform float age;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
 vec3 u=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 u+=dot(u,u.yzx+33.33);
 return fract((u.x+u.y)*u.z);
}
float lamp(vec3 dir,vec3 aim,vec3 along,float u,float v,float blur){
 vec3 a=normalize(aim);
 vec3 side=normalize(cross(a,along));
 float x=abs(dot(dir,cross(a,side)));
 float y=abs(dot(dir,side));
 return smoothstep(.12,.35,dot(a,dir))*(1.-smoothstep(u-blur,u+blur,x))*(1.-smoothstep(v-blur,v+blur,y));
}
float reflection(vec3 R,vec3 at,float blur){
 vec3 d=normalize(R+at*vec3(.48,.61,.27));
 float strip=lamp(d,vec3(-.55,.72,.33),vec3(.9,.5,0.),.53,.138,blur);
 float rim=lamp(d,vec3(.75,-.45,-.5),vec3(.83,1.,0.),.57,.104,blur*.77);
 float rim2=lamp(d,vec3(-.28,.61,-.86),vec3(1.,.44,0.),.63,.04,blur*.82);
 float pool=pow(sat(dot(d,normalize(vec3(.18,.42,.9)))),6.);
 float post=lamp(d,vec3(-.93,-.3,-.18),vec3(-.4,1.,0.),.6,.092,blur);
 return 2.8*strip+2.45*rim+1.2*rim2+.67*pool+.96*post;
}
vec3 finish(vec3 L){
 vec3 shoulder=mix(max(L,vec3(0.)),1.-.36*exp(-max(L-.64,0.)*2.77),step(.64,L));
 return pow(shoulder,vec3(.46));
}
`
const metalShader=studio+`
uniform sampler2D heavens;
uniform vec3 alloy;
uniform float polish;
uniform float brush;
uniform float obsidian;
uniform float banding;
uniform float depthLight;
void main(){
 vec3 n=normalize(normalV);
 vec3 eye=normalize(cameraPosition-pos);
 float rad=length(localP.xy);
 float grain=hash(floor(vec2(rad,localP.z)*12200.))-.5;
 float streak=sin(rad*3100.+localP.z*2140.)*.4+grain;
 float x=pos.x,y=pos.y,z=pos.z;
 vec3 view=reflect(-eye,n);
 float fresnel=pow(1.-sat(dot(eye,n)),3.);
 float key=sat(dot(n,normalize(vec3(-.45,.76,.64))));
 float highlight=exp(-sq((x*.79+y*.62-.24*sin(age*.42)-.15)*4.6))+
 .66*exp(-sq((x*.84+y*.54+.71)*7.));
 // Branch before the lighting passes. Obsidian needs only its own
 // reflection, not the two multi-lamp passes for brushed metal.
 vec3 L;
 if(obsidian<.5){
  vec3 ray=normalize(view+brush*.017*streak*vec3(.1,1.,.3));
  float s=reflection(ray,pos,.025+.175*(1.-polish));
  // Broad, nearly front-facing plates catch less of the overhead softbox.
  s*=1.-.73*smoothstep(.63,.99,n.z)*(.47+.53*brush);
  float falloff=.6+.4*sat(.6+y*.22-x*.3);
  float edge=.17+.83*sat(.6+n.y*.5);
  float keyBand=.5+.5*sin(3.7*x+2.4*y+.5*cos(age*.34));
  float S=reflection(normalize(ray+pos*vec3(.4,.28,.2)),pos,.38);
  float room=.018+.082*key+.045*keyBand+.072*pow(sat(ray.y+.35),3.);
  // A moving reflection runs across the brushed flats as the cage turns.
  float qlight=x*.797+y*.55+.165*sin(age*.43);
  float cut=exp(-sq((qlight+.31)*9.4))+.84*exp(-sq((qlight-.62)*11.));
  float sliver=exp(-sq((qlight+.355)*33.))+.91*exp(-sq((qlight-.585)*54.));
  float shape=pow(max(.0,.5+.5*cos(4.1*atan(y,x)+.38*sin(age*.63))),6.);
  float bevelLight=.45+.55*abs(n.y);
  float wave=(.19+cut*.38+sliver*.29+shape*.29);
  float intensity=.35+1.25*depthLight;
  float broad=.006+(.6*room+S*.21+.135*highlight+.29*fresnel)*wave*1.15;
  broad+=intensity*(.56*cut+.4*sliver+.26*shape)*bevelLight;

  L=alloy*(broad+1.12*s)*(.38+.62*edge);
  L*=.4+.74*falloff;
  L+=vec3(1.,.92,.8)*(.055*sq(s)+.11*fresnel*highlight+.053*sliver);
  L*=depthLight*(1.+brush*.23*streak);
  L *= (.48 + .52*smoothstep(-.76,.02,z)) * vec3(1.,.91,.94);
  L *= .56 + .50 * smoothstep(.01, .46, max(keyBand*.20, s+cut*.40+shape*.30));
  L += vec3(1.,.90,.75)*.12*pow(sat(s*.6),3.);
  L+=alloy*pow(sat(dot(ray,normalize(vec3(-.87,.25,.15)))),45.)*.59;
  if(banding>.5){
   float lat=localP.z*2020.+sin(440.*localP.z)*.35;
   L*=.78+.22*sin(lat)+.19*sin(lat*.37);
  }
 }else{
  // A black mirror with a natural grazing reflection and an equatorial
  // reflection of the brass cage. Reflected bands stay in world space.
  vec3 R=view;
  float v=dot(normalize(vec3(-.32+.055*sin(age*.39),.85,.38+.052*cos(age*.53))),R);
  float lines=exp(-sq((v+.32)*110.))+.52*exp(-sq((v+.38)*78.));
  float arc=exp(-sq((v+.13)*16.))*smoothstep(-.5,.75,R.x);
  float spots=pow(max(0.,dot(R,normalize(vec3(-.61,.49,.61)))),43.);
  float keybox=lamp(R,vec3(-.714,.594,.12),vec3(.66,.68,.21),.488,.157,.208);
  float rim=lamp(R,vec3(.523,-.36,-.838),vec3(.65,1.,0.),.57,.032,.062);
  float crown=lamp(R,vec3(-.25,.61,-.86),vec3(1.,.44,0.),.46,.033,.04);
  float spec=pow(sat(dot(R,normalize(vec3(-.61,.56,.57)))),26.);
  vec3 ink=texture2D(heavens,st).rgb;
  float stars=.86*ink.g*ink.g + .12*ink.r;
  float etched=ink.r*(.42+.52*key+.23*highlight);
  vec3 shell=vec3(.00083,.00062,.00058)*(.74+1.3*key+.5*grain+.27*streak);
  L=shell+vec3(1.,.63,.29)*(.041*lines+.014*arc+.031*fresnel+.004*spots);
  L+=vec3(1.,.961,.923)*(.44*keybox+.035*rim+.32*crown+spec*.51+sq(fresnel)*.15);
  L+=vec3(1.,.407,.104)*(etched*.87+stars*1.04)+vec3(1.,.73,.38)*ink.b*1.16;
 }
 gl_FragColor=vec4(finish(L),1.);
}`
const faceShader=studio+`
uniform sampler2D dial;
void main(){
 vec2 uv=st;
 vec4 f=texture2D(dial,uv);
 vec3 n=normalize(normalV);
 vec3 v=normalize(cameraPosition-pos);
 float spec=dot(reflect(-v,n),normalize(vec3(.52,-.73,-.41)));
 float graze=pow(sat(spec),22.);
 float l=pos.x*.79+pos.y*.56;
 float band=exp(-sq((l-.32*sin(.36*age)-.17)*3.9));
 float side=exp(-sq((l+.66)*6.8));
 float light=.52+.42*band+.3*side+.14*graze;
 float gold=smoothstep(.145,.65,f.r);
 float detail=hash(floor(uv*2900.))-.5;
 float depth=smoothstep(.575,.61,length(localP.xy));
 float occl=(.5+.5*depth)*(.72+.28*smoothstep(.0,.035,1.-length(localP.xy)));
 float warm=exp(-sq((l+.24*sin(age*.43)+.31)*5.6))+.67*exp(-sq((l+.19*sin(age*.43)-.62)*6.));
 vec3 enamel=f.rgb*(.41+.44*light)+vec3(.1,.094,.086)*(.08+band*.23+warm*.78)+detail*.032;
 vec3 gilt=f.rgb*(.68+light*.27)+vec3(.29,.24,.19)*(band*.3+warm);
 vec3 tone=mix(enamel,gilt,gold);
 tone*=.78+.22*smoothstep(.42,.86,length(pos.xy));
 gl_FragColor=vec4(max(tone*occl,vec3(0.)),1.);
}`

function child(parent,z=0){
 const p=new T.Group()
 p.position.z=z
 parent.add(p)
 return p
}
function mesh(parent,geometry,material,z=0){
 const obj=new T.Mesh(geometry,material)
 obj.position.z=z
 parent.add(obj)
 return obj
}
// A turned profile has a solid wall, a two-step chamfer, a flat land and
// the corresponding inside bevel. This avoids relying on wireframe circles.
function collar(parent,material,r,w,z,h,bevel,steps=208){
 const a=r-w/2,b=r+w/2,s=h/2,d=Math.min(w*.32,h*.33,bevel??.0026)
 const shape=[[a+d,-s],[b-d,-s],[b-.27*d,-s+.23*d],[b,-s+d],[b,s-d],
  [b-.27*d,s-.23*d],[b-d,s],[a+d,s],[a+.27*d,s-.23*d],[a,s-d],
  [a,-s+d],[a+.27*d,-s+.23*d],[a+d,-s]]
 const geo=new T.LatheGeometry(shape.map(([x,y])=>new T.Vector2(x,y)),steps)
 geo.rotateX(Math.PI/2)
 return mesh(parent,geo,material,z)
}
function wire(parent,material,r,width,z,segments=160){
 return mesh(parent,new T.TorusGeometry(r,width,8,segments),material,z)
}
function radial(parent,mat,count,r,z,geo,offset=0){
 const o=new T.InstancedMesh(geo,mat,count)
 const m=new T.Matrix4()
 for(let i=0;i<count;i++){
  const a=offset+tau*i/count
  m.makeRotationZ(a);m.setPosition(r*Math.cos(a),r*Math.sin(a),z)
  o.setMatrixAt(i,m)
 }
 parent.add(o)
 return o
}
function plate(parent,mat,r,h,z,n=120){
 const geo=new T.CylinderGeometry(r,r,h,n)
 geo.rotateX(Math.PI/2)
 return mesh(parent,geo,mat,z)
}
function ball(parent,mat,r,z,n=40){return mesh(parent,new T.SphereGeometry(r,n,n*.65|0),mat,z)}

// All five cogs are built from the same eleven parts. Batch identical parts
// across pivots, including each tooth on the existing radial instances.
function cogTrain(parent,prototype){
 const pivots=Array.from({length:5},(_,i)=>{
  const a=tau*i/5-.52
  return {x:.43*Math.cos(a),y:.43*Math.sin(a),matrix:new T.Matrix4()}
 })
 const batches=prototype.children.map(part=>{
  part.updateMatrix()
  const local=Array.from({length:part.isInstancedMesh?part.count:1},(_,i)=>{
   const m=new T.Matrix4()
   if(part.isInstancedMesh)part.getMatrixAt(i,m)
   return m.premultiply(part.matrix)
  })
  const batch=new T.InstancedMesh(part.geometry,part.material,local.length*pivots.length)
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  // The teeth stay within .11 of their pivot at radius .43.
  batch.boundingSphere=new T.Sphere(new T.Vector3(),.56)
  parent.add(batch)
  if(part.isInstancedMesh)part.dispose()
  return {batch,local}
 })
 const out=new T.Matrix4()
 let previous
 return turn=>{
  if(previous===turn)return
  previous=turn
  for(let i=0;i<pivots.length;i++){
   const {x,y,matrix}=pivots[i]
   matrix.makeRotationZ(turn*5+i*.1).setPosition(x,y,-.001)
  }
  for(const {batch,local} of batches){
   let index=0
   for(const pivot of pivots)for(const part of local){
    batch.setMatrixAt(index++,out.multiplyMatrices(pivot.matrix,part))
   }
   batch.instanceMatrix.needsUpdate=true
  }
 }
}

function sparkleMap(){
 const el=document.createElement('canvas')
 el.width=el.height=128
 const ctx=el.getContext('2d')
 const g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [p,a] of [[0,1],[.037,.92],[.09,.47],[.19,.19],[.45,.062],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(el)
}
function addGlint(node,texture,x,y,z,diameter,intensity=1){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,color:0xffc87e,opacity:intensity,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 sprite.position.set(x,y,z)
 sprite.scale.setScalar(diameter)
 node.add(sprite)
 return sprite
}
function constellations(scene,map){
 const starGeo=new T.BufferGeometry(),positions=[],colors=[]
 let seed=71
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<540;i++){
  const a=rand()*tau,r=.4+rand()*1.48,v=(.1+.86*rand()**3)
  positions.push(Math.cos(a)*r,Math.sin(a)*r*.8,(rand()-.65)*1.34)
  colors.push(v,v*.65,v*.28)
 }
 starGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 starGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const stars=new T.Points(starGeo,new T.PointsMaterial({map,size:.085,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.63}))
 scene.add(stars)
 return stars
}

export function createOrrery(canvas,face){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'})
 if(!gl)throw Error('WebGL2 unavailable')
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false})
 renderer.setClearColor(0x020202)
 renderer.debug.onShaderError=(_,program,vs,fs)=>{
  console.error(gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs))
  throw Error(gl.getProgramInfoLog(program))
 }
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(20,1,.5,18)
 const range=10.8
 camera.position.z=range
 const age={value:0}
 const narrow=window.matchMedia?.('(max-width: 600px)')?.matches
 const heavenAtlas=new T.CanvasTexture(celestialMap(narrow?2048:3072))
 heavenAtlas.wrapS=T.RepeatWrapping
 heavenAtlas.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
 const metal=(alloy,polish=.73,brush=.8,depthLight=1,obsidian=0,banding=0)=>new T.ShaderMaterial({
  vertexShader,fragmentShader:metalShader,
  uniforms:{age,heavens:{value:heavenAtlas},alloy:{value:new T.Vector3(...alloy)},polish:{value:polish},brush:{value:brush},
   depthLight:{value:depthLight},obsidian:{value:obsidian},banding:{value:banding}}
 })
 const gold=metal([1,.562,.245]),champagne=metal([1,.696,.397],.83,.43),
  oldGold=metal([.72,.327,.128],.55,1,.69),steel=metal([.15,.099,.078],.81,.92,.67),
  core=metal([1,.8,.6],1,0,1,1),bronze=metal([.69,.36,.165],.8,.9,1,0,1),
  dark=metal([.055,.038,.024],.52,.2,.38),black=metal([.018,.015,.012],.49,.3,.16)
 const atlas=new T.CanvasTexture(face)
 atlas.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 const diskMat=new T.ShaderMaterial({vertexShader,fragmentShader:faceShader,uniforms:{age,dial:{value:atlas}}})
 const flare=sparkleMap()
 const sky=constellations(scene,flare);sky.material.opacity=.14
 const rig=child(scene),body=child(rig),wheel=child(body),gears=child(body),spider=child(body),frame=child(body)
 // Black case, exposed champagne chamfers and a recessed brushed channel.
 plate(body,black,1.018,.064,-.079,208)
 collar(body,steel,1.014,.059,-.065,.047,.014)
 collar(body,oldGold,1.039,.007,-.059,.014)
 collar(body,dark,.985,.062,-.036,.035)
 collar(body,gold,.999,.014,-.026,.016)
 collar(wheel,gold,.9975,.036,-.006,.043,.0056)
 collar(wheel,oldGold,.993,.012,.0155,.0017)
 wire(wheel,champagne,1.011,.0018,.012)
 wire(wheel,champagne,.983,.002,.014)
 radial(wheel,dark,180,.993,.0167,new T.BoxGeometry(.007,.0016,.0012))
 // The recess contains a photo-textured base, with cut metal gearing
 // above it. Only the annular openings expose this layer.
 const movement=child(body)
 const underlay=new T.TextureLoader().load('calibre.jpg',()=>{
  if(disposed)return
  calibre.visible=true;api.onTexture?.()
 })
 underlay.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 underlay.colorSpace=T.SRGBColorSpace
 const calibre=mesh(movement,new T.CircleGeometry(.972,208),new T.MeshBasicMaterial({map:underlay,color:0xc6c3c2}),-.026)
 calibre.visible=false
 collar(wheel,gold,.953,.043,-.003,.031,.004)
 wire(wheel,champagne,.971,.002,.014)
 radial(movement,oldGold,72,.91,-.019,new T.BoxGeometry(.098,.009,.012))
 radial(movement,gold,18,.912,-.009,new T.SphereGeometry(.011,16,10))
 collar(wheel,gold,.872,.022,.008,.024,.003)
 wire(wheel,champagne,.864,.002,.019)
 const dialRing=new T.RingGeometry(.67,.863,256)
 // RingGeometry normalizes texture coordinates to the outer rim.
 // Keep the atlas registered to the full instrument instead.
 const uv=dialRing.attributes.uv,xy=dialRing.attributes.position
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+.5*xy.getX(i),.5+.5*xy.getY(i))
 mesh(wheel,dialRing,diskMat,.007)
 wire(wheel,gold,.932,.0018,.009)
 wire(wheel,oldGold,.695,.0015,.009)
 collar(wheel,champagne,.671,.024,.009,.024,.003)
 radial(wheel,oldGold,240,.674,.021,new T.BoxGeometry(.012,.0017,.0012))
 radial(wheel,champagne,48,.963,.009,new T.SphereGeometry(.0037,8,6))
 collar(wheel,gold,.588,.012,.002,.024,.003)
 wire(wheel,champagne,.577,.0023,.015)
 radial(wheel,steel,48,.59,.014,new T.SphereGeometry(.004,10,6))
 // Under the face is a separate mechanism. The toothed wheels and brushed
 // bridges each rotate around their own pivot.
 collar(gears,oldGold,.533,.048,-.034,.021)
 wire(gears,champagne,.547,.003,-.023)
 radial(gears,gold,112,.552,-.023,new T.BoxGeometry(.028,.012,.021))
 radial(gears,oldGold,14,.35,-.03,new T.BoxGeometry(.36,.018,.014))
 collar(gears,steel,.366,.04,-.03,.046)
 collar(gears,champagne,.351,.007,-.005,.008)
 const jewels=metal([.63,.015,.082],.92,.1,1.12)
 const cog=new T.Group()
 collar(cog,gold,.083,.012,0,.012,.001,72)
 radial(cog,oldGold,42,.041,.005,new T.BoxGeometry(.008,.0026,.009))
 wire(cog,champagne,.088,.0019,.006,72)
 radial(cog,champagne,30,.097,.0004,new T.BoxGeometry(.012,.008,.011))
 radial(cog,champagne,6,.047,.008,new T.BoxGeometry(.064,.007,.008))
 plate(cog,champagne,.024,.018,0,24)
 wire(cog,champagne,.069,.002,.007,64)
 wire(cog,gold,.037,.002,.006,48)
 collar(cog,champagne,.026,.007,.013,.006,.001,36)
 ball(cog,jewels,.012,.014,22)
 radial(cog,steel,6,.063,.009,new T.SphereGeometry(.0038,8,6))
 const spinCogs=cogTrain(gears,cog)
 collar(spider,gold,.51,.022,.027,.026,.003)
 wire(spider,champagne,.503,.002,.042)
 radial(spider,gold,8,.37,.025,new T.BoxGeometry(.275,.012,.012))
 radial(spider,champagne,8,.37,.032,new T.BoxGeometry(.24,.003,.003))
 radial(spider,oldGold,12,.51,.045,new T.CylinderGeometry(.017,.017,.014,16).rotateX(Math.PI/2))
 radial(spider,champagne,12,.51,.053,new T.SphereGeometry(.009,16,8))
 collar(spider,steel,.264,.059,.02,.073,.01)
 collar(spider,gold,.279,.013,.061,.024)
 radial(spider,champagne,60,.259,.057,new T.BoxGeometry(.018,.006,.014))
 collar(frame,champagne,.225,.024,.071,.041)
 collar(frame,oldGold,.203,.032,.081,.02)
 plate(frame,dark,.2,.036,.065)
 collar(frame,gold,.173,.025,.095,.029)
 radial(frame,champagne,72,.167,.113,new T.BoxGeometry(.011,.003,.014))
 const pivot=child(body,.301)
 const gem=ball(pivot,core,.291,0,116)
 // Let depth testing reject costly fragments hidden behind the globe.
 pivot.renderOrder=-1
 // The engraved meridian stands on pivots at opposite ends of the cage.
 const cradle=child(frame,.039),meridian=child(cradle)
 meridian.rotation.x=Math.PI/2
 collar(meridian,gold,.698,.014,0,.019,.0025)
 wire(meridian,champagne,.704,.0016,.009)
 wire(meridian,champagne,.704,.0016,-.009)
 wire(meridian,steel,.704,.0012,0)
 radial(meridian,oldGold,120,.705,0,new T.BoxGeometry(.0017,.0019,.014))
 radial(cradle,champagne,2,.696,0,new T.SphereGeometry(.028,28,20))
 const equator=child(pivot,.043)
 collar(equator,champagne,.564,.021,0,.009,.0016)
 wire(equator,gold,.575,.0015,.004)
 wire(equator,oldGold,.553,.0015,.004)
 radial(equator,oldGold,270,.563,.005,new T.BoxGeometry(.009,.0013,.001))
 radial(equator,gold,18,.563,.005,new T.BoxGeometry(.016,.002,.001))
 const outer=child(body,.018)
 outer.rotation.x=.235
 outer.rotation.y=-.55
 collar(outer,oldGold,1.065,.032,0,.03,.003)
 wire(outer,champagne,1.079,.003,.015)
 wire(outer,gold,1.049,.003,.015)
 radial(outer,steel,256,1.067,.015,new T.BoxGeometry(.012,.003,.002))
 // Match the principal star in the equirectangular atlas. Mount the flare
 // just above the stone so the bright core never floats between stars.
 const principal=new T.Vector3().setFromSphericalCoords(.293,Math.PI*724/1536,tau*821/3072-Math.PI/2)
 const glintAtStar=(width,strength)=>addGlint(gem,flare,principal.x,principal.y,principal.z,width,strength)
 const jewelLight=glintAtStar(.21,1.5)
 const rays=[0,1,2,3].map(j=>{
  const s=glintAtStar(.04,1.45)
  s.material.rotation=.15+j*Math.PI/4
  s.scale.set(.008,j%2?.158:.25,1)
  return s
 })
 const glints=[
  addGlint(wheel,flare,.014,-.993,.029,.26),
  addGlint(wheel,flare,-.844,.528,.03,.24),
  addGlint(wheel,flare,.952,.29,.03,.17),
  addGlint(wheel,flare,.716,-.696,.024,.175,.9),
  addGlint(spider,flare,-.51,0,.056,.16,.9),
  addGlint(meridian,flare,.266,.645,.013,.19),
  addGlint(equator,flare,-.534,.181,.007,.14)
 ]
 // The short luminous arcs are children of each orbit, so the back
 // of a trail is occluded when it passes behind the jewel or a bridge.
 const tailMaterial=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  side:T.DoubleSide,blending:T.AdditiveBlending})
 function trail(axis,radius,direction){
  const position=[],color=[],indices=[]
  const count=64
  for(let j=0;j<=count;j++){
   const u=j/count
   const a=-direction*(u*.92+.025)
   const power=(1-u)**2
   const half=.0031+.0011*power
   for(const h of [-half,half]){
    position.push((radius+h)*Math.cos(a),(radius+h)*Math.sin(a),.0024)
    color.push(.79*power,.4*power,.125*power)
   }
   const i=2*j
   if(j)indices.push(i-2,i-1,i,i,i-1,i+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(indices)
  mesh(axis,g,tailMaterial)
 }
 const tracks=[]
 function track(radius,height,tilt,precession,phase,speed,r,mat,halo){
  const plane=child(body,height),rail=child(plane)
  plane.rotation.z=precession;rail.rotation.x=tilt
  if(radius>.56&&radius<.74){
   collar(rail,gold,radius,.015,0,.01,.0014)
   wire(rail,champagne,radius+.007,.0016,.005,192)
   radial(rail,oldGold,224,radius,.0055,new T.BoxGeometry(.008,.00145,.001))
  }else wire(rail,champagne,radius,.00225,0,192)
  const axis=child(rail),hub=child(axis)
  hub.position.x=radius
  if(radius<.5)trail(axis,radius,Math.sign(speed))
  const satellite=ball(hub,mat,r,0,48)
  satellite.rotation.y=.21
  if(halo){
   wire(hub,champagne,r*1.3,.00165,0,80)
   wire(hub,oldGold,r*1.47,.00115,0,80)
  }
  for(const v of [-1,1]){
   const fastener=ball(hub,gold,.007,0,14)
   fastener.position.y=v*(r+.004)
  }
  const glow=addGlint(hub,flare,0,0,0,r*5.1,.72)
  tracks.push({plane,axis,satellite,glow,phase,speed,precession})
 }
 track(.604,.314,-.33,-1.43,4.29,.185,.063,gold,false)
 track(.797,.259,-.21,.27,1.57,-.186,.042,bronze,false)
 track(.478,.293,.166,-.48,-1.01,.31,.034,gold,false)
 track(.423,.319,.34,1.86,.79,-.38,.021,champagne,false)

 function resize(w,h){renderer.setSize(w,h,false)}
 function draw({cx,cy,r,time,turn,tilt,roll}){
  const w=canvas.width,h=canvas.height
  // An asymmetric frustum keeps the optical axis on the black stone, even
  // when the navigation leaves only the right part of the viewport free.
  const px=camera.near/(range*r)
  camera.projectionMatrix.makePerspective(-cx*px,(w-cx)*px,cy*px,(cy-h)*px,camera.near,camera.far)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  age.value=time
  rig.rotation.z=roll
  body.rotation.x=-tilt
  wheel.rotation.z=turn
  gears.rotation.z=-.68*turn
  spider.rotation.z=1.54*turn
  spinCogs(turn)
  frame.rotation.z=-.43*turn
  movement.rotation.z=.27*turn
  outer.rotation.z=.32*turn
  gem.rotation.set(.751+.06*Math.sin(time*.34),1.34*turn,.15,'XYZ')
  jewelLight.material.opacity=1.14+.52*Math.cos(time*.99)
  for(const ray of rays)ray.material.opacity=1.23+.75*Math.cos(.99*time)
  cradle.rotation.z=.91+.22*Math.sin(.24*time)+.79*turn
  equator.rotation.z=-1.66*turn
  equator.rotation.x=-.205+.095*Math.sin(.31*time)
  equator.rotation.y=-.35*Math.cos(.27*time)
  tracks.forEach(({axis,plane,phase,precession,speed,satellite,glow},i)=>{
   plane.rotation.z=precession+turn*.33
   axis.rotation.z=phase+speed*time+.33*turn
   satellite.rotation.z=time*(.3+i*.06)
   glow.material.opacity=.68+.36*Math.cos(time*1.64+phase)
  })
  glints.forEach((s,i)=>{s.material.opacity=.38+Math.pow(Math.max(0,Math.sin(.99*time+2.21*i+.8)),9)*2.44})
  sky.rotation.z=turn*.22
  sky.rotation.x=.06*Math.sin(time*.38)
  renderer.render(scene,camera)
 }
 function dispose(){
  if(disposed)return
  disposed=true
  api.onTexture=null
  const resources=new Set([flare,atlas,underlay,heavenAtlas])
  scene.traverse(o=>{
   if(o.geometry&&!o.isSprite)resources.add(o.geometry)
   if(o.material)resources.add(o.material)
   if(o.isInstancedMesh)o.dispose()
  })
  for(const res of resources)res.dispose()
  renderer.dispose()
 }
 let disposed=false
 const api={draw,resize,dispose}
 return api
}
