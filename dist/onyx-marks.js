'use strict'
// Each drawing uses the same scale as the navigation artwork. Keep the
// metal grain local to each piece, including the individual compass facets.
const GXOnyxMarks = (() => {
  let serial = 0
  const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('')
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`
  const turn = (degrees, body) => group(`rotate(${degrees})`,body)
  const ink = '#0c0907', light = '#ffebc9', mid = '#d8a966', bronze = '#85532c'
  const gold = 'url(#@gold)', edge = 'url(#@edge)', glass = 'url(#@glass)', pearl = 'url(#@pearl)'
  const path = (d,fill='none',stroke=edge,w=1.4) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const solid = (d,fill=gold) => path(d,fill,'none')
  const dot = (x,y,r,fill=pearl) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
  const ring = (r,w=1,stroke=edge,fill='none') =>
    `<circle r="${r}" stroke="${stroke}" stroke-width="${w}" fill="${fill}"/>`
  const compass = (r,width,ratio=.78) => repeat(8,i => {
    const h = i%2 ? r*ratio : r
    const b = i%2 ? width*.72 : width
    return turn(i*45,
      solid(`M0 -${h} ${b} -${b} 0 0 -${b} -${b}Z`,bronze)+
      solid(`M0 -${h} 0 0 -${b} -${b}Z`,i%2 ? gold : light)+
      solid(`M0 -${h} ${b} -${b} 0 -${b*.65}Z`,i%2 ? mid : gold))
  }) + dot(0,0,width*.55)
  const spark = (x,y,size) => group(`translate(${x} ${y}) scale(${size})`,
    solid('M0-5 1-1 4 0 1 1 0 5-1 1-4 0-1-1Z',light))

  const brand = ring(37.8,1.1)+ring(33.4,.8)+ring(30,.5,bronze)+
    repeat(12,i=>turn(i*30,
      path('M0-39V-31M-4.6-37.3l.3 2M4.6-37.3l-.3 2','none',mid,1)+dot(0,-35.5,1.45)))+
    repeat(4,i=>turn(i*90,
      path('M-3.3-36 0-44 3.3-36 0-31Z',gold,mid,.65)+dot(0,-36,1.4,light)+
      turn(45,path('M0-41V-28','none',mid,.95)+dot(0,-36,1.3))))+
    ring(10,.75,bronze)+compass(31.8,5.1,.88)+dot(0,0,2.25)

  function blossom(x,y,s,angle) {
    const petal = path('M0 1C-2-2-6-5-4.3-9Q-3-12 0-11.5Q4-12 4.8-8C5.8-4 2-2 0 1Z',gold,light,.56)+
      solid('M0 0Q-4-5-3-8Q-1-7 0-2L2.6-7Q2-2 0 0',bronze)+
      path('M0-1V-7','none',light,.68)+dot(0,-6.5,.8,light)
    return group(`translate(${x} ${y}) scale(${s}) rotate(${angle})`,
      repeat(5,i=>turn(i*72,petal))+dot(0,0,3.6,'#704220')+
      repeat(8,i=>turn(i*45,dot(0,-3.8,.86,light)))+dot(0,0,1.8))
  }
  const meihua =
    path('M-46 39C-34 33-36 24-27 20Q-22 18-24 3L-20 8-21 17Q-3 14 4 7Q17 1 26-9L37-25 42-34 38-23 30-10Q26-3 12 5Q9 12-8 17C-24 20-30 25-39 40Z',gold,mid,.8)+
    path('M-44 39Q-36 30-32 25T-11 17M-32 27L-33 15M-21 12L-22-19M-19 3Q-10-7-7-18M-14 18Q-9 24-5 19M6 8Q18 16 26 11M14 12L19 21M22-4L18-20M29-10L35-10M36-22L43-24','none',edge,1.35)+
    path('M-44 36Q-33 22-27 21L-15 17M9 6Q28-5 34-19','none',light,.84)+
    blossom(-22,-5,1.03,-8)+blossom(5,6,.86,14)+blossom(18,-16,.52,-24)+blossom(21,12,.4,28)+
    [[-33,16,2],[-22,-20,2.1],[-8,-17,2],[19,20,1.7],[18,-23,1.8],[35,-10,3.3],[30,-23,2.3],[40,-25,1.65],[41,-34,2.8],[37,-29,1.7],[26,11,1.9]].map(([x,y,r])=>dot(x,y,r)).join('')

  // Six lines, ordered from the top of the hexagram.
  const bar = (x,y,width) => group(`translate(${x} ${y})`,
    solid(`M0-2H${width}V2H0Z`,gold)+path(`M0 1.8V-2H${width}`,'none',light,.72)+
    path(`M0 2H${width}`,'none',bronze,.72))
  const yi = repeat(6,i=>{
    const y = (i-2.5)*9.6
    return i%2 ? bar(-29,y,58) : bar(-29,y,25.8)+bar(3.2,y,25.8)
  })

  const astro =
    path('M-12 42Q-2 40-2 36V28H2V36Q2 40 12 42V43H-12Z',gold,mid,.8)+
    path('M-8 42H8M0 30V38','none',light,.75)+dot(0,30,3.2)+
    group('translate(0 -6)',
      turn(-11,path('M-41 0C-41-15 41-15 41 0','none',gold,3.6))+
      ring(32.5,2)+ring(29,.95)+
      '<g fill="none" stroke="url(#@edge)" stroke-width="1.4"><ellipse rx="15" ry="31"/><ellipse rx="29" ry="11" transform="rotate(-36)"/><ellipse rx="30" ry="18" transform="rotate(28)"/></g>'+
      path('M0-34V34M-31-3Q0-20 31-3M-31 4Q0 20 31 4','none',edge,1.4)+
      dot(0,-33,3)+dot(13,-13,2.2)+dot(-16,6,2.1)+dot(0,0,3.5)+
      turn(-11,path('M-41 0C-41 15 41 15 41 0','none','#2d1b10',6)+
        path('M-41 0C-41 15 41 15 41 0','none',gold,4.4)+
        path('M-41-1C-41 13 41 13 41-1','none',light,.94)))

  const dice = path('M0-35 31-19 31 16 0 35-31 16-31-19Z',glass,edge,1.8)+
    solid('M0-35 31-19H-31Z','#b09571')+solid('M0-35 11-17H-11Z','#554332')+
    solid('M-31-19-11-17-22 0Z','#69594e')+solid('M31-19 11-17 22 0Z','#48372b')+
    path('M-31-19-11-17 0-35 11-17 31-19 22 0 31 16 10 20 0 35-10 20-31 16-22 0Z M-11-17H11L22 0 10 20H-10L-22 0Z','none',edge,1.65)+
    path('M-31-19 0-35 31-19M-11-17H11','none',light,1)+
    [[0,-24],[-21,-12],[21,-12],[-22,11],[22,11],[0,25],[-12,-6],[12,-6],[10,12],[-10,12]].map(([x,y])=>dot(x,y,1.15)).join('')+
    compass(11,2.15,.74)

  const card = sun => {
    const face = '<rect x="-18" y="-29" width="36" height="58" rx="3" fill="url(#@glass)" stroke="url(#@edge)" stroke-width="1.9"/>'+
      path('M-15-20Q-10-20-10-26H10Q10-20 15-20V20Q10 20 10 26H-10Q-10 20-15 20Z','none',mid,.8)+
      [-1,1].map(sign=>group(`scale(1 ${sign})`,spark(0,-20,.62)+dot(-13.4,-24,1.5)+dot(13.4,-24,1.5)+dot(-8,-14,1)+dot(9,-11,.95))).join('')
    return face+(sun ?
      repeat(8,i=>turn(i*45,solid('M-1-4 0-16 1-4Z')+turn(22.5,solid('M-1-4 0-10 1-4Z',mid))))+ring(5,1.2,mid,ink)+dot(0,0,3.8) :
      solid('M4-9A9.5 9.5 0 1 0 8 6A8.3 8.3 0 0 1 4-9Z')+spark(4,-2,.7))
  }
  const tarot = [-1,1].map(sign=>group(`scale(${sign} 1) translate(-29 4) rotate(-18) scale(.95)`,card(false))).join('')+group('translate(0 -2)',card(true))

  const octagon = 'M-15-36H15L36-15V15L15 36H-15L-36 15V-15Z'
  const qimen = path(octagon,ink,gold,3.8)+group('scale(.91)',path(octagon,'none',mid,1.1))+
    repeat(8,i=>turn(i*45,
      dot(0,-36,1.05,ink)+
      path('M6.5-15 12.8-31','none',bronze,.9)+
      repeat(3,j=>group(`translate(0 ${-21-j*4.4})`,
        solid([7,6,2,4,0,1,5,3][i] & (1<<j) ? 'M-7-1.15H7V1.15H-7Z' : 'M-7-1.15H-1.45V1.15H-7ZM1.45-1.15H7V1.15H1.45Z')))))+
    ring(14,1.2,edge,ink)+solid('M0-14A14 14 0 0 1 0 14A7 7 0 0 1 0 0A7 7 0 0 0 0-14Z')+
    dot(0,-7,2.45)+dot(0,7,2.45,ink)

  function stops(colors) {
    return colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')
  }
  const defs = `<defs>
    <linearGradient id="@gold" x2="32%" y2="100%">${stops([light,'#edcca0','#b9844f','#f7d7a4','#ad733a'])}</linearGradient>
    <linearGradient id="@edge" gradientUnits="userSpaceOnUse" x1="-12" y1="-36" x2="13" y2="36">${stops([light,'#cc9659','#f7dcb1','#b27b45','#ecc492','#935a2c'])}</linearGradient>
    <linearGradient id="@glass" x2="40%" y2="100%">${stops(['#514132','#161310','#060504','#20170e'])}</linearGradient>
    <radialGradient id="@pearl" cx="35%" cy="25%" r="80%">${stops(['#fff6df','#f5d098','#b97b3d','#78411e'])}</radialGradient>
  </defs>`
  const marks = {meihua,yi,astro,dice,tarot,qimen,brand}
  return {
    icon(id) {
      if (!Object.prototype.hasOwnProperty.call(marks,id)) return ''
      const view = id === 'brand' ? '-46 -46 92 92' : '-56 -46 112 92'
      const svg = `<svg class="${id==='brand'?'crest':'engraving'}" viewBox="${view}" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${defs}${marks[id]}</svg>`
      return svg.replace(/@/g, 'gxOnyx'+(++serial)+'-')
    }
  }
})()
