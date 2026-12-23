'use strict'
const fmts=new Map()
const zoneLocal=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'
const zones=[...new Set([zoneLocal,'Asia/Shanghai','UTC',...Cities.map(c=>c[1]),...(Intl.supportedValuesOf?.('timeZone')||[])])]
function stamp(ms,zone=zoneLocal){
 if(!fmts.has(zone))fmts.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}))
 let parts=Object.fromEntries(fmts.get(zone).formatToParts(ms).map(p=>[p.type,p.value]))
 let date=parts.year+'-'+parts.month+'-'+parts.day, time=parts.hour+':'+parts.minute+':'+parts.second
 return {date,time,offset:Date.parse(date+'T'+time+'Z')-1000*Math.floor(ms/1000)}
}
// Try all UTC offsets on either side of the date. Missing wall times have no match.
function instants(date,time,zone){
 if(!/^\d{4}-\d\d-\d\d$/.test(date)||!/^\d\d:\d\d(:\d\d)?$/.test(time))throw Error('请输入完整的公历日期与时间。')
 if(time.length===5)time+=':00'
 const value=Date.parse(date+'T'+time+'Z')
 if(!Number.isFinite(value)||new Date(value).toISOString().slice(0,19)!==date+'T'+time||date<'1900-01-01'||date>'2100-12-31')throw Error('日期或时间无效，支持 1900 至 2100 年。')
 let offsets=new Set([-2,-1,0,1,2].map(d=>stamp(value+d*86400000,zone).offset))
 let dates=[...offsets].map(o=>value-o).filter(ms=>{let x=stamp(ms,zone);return x.date===date&&x.time===time}).sort((a,b)=>a-b)
 if(!dates.length)throw Error('该时区在此刻跳过了这段时间，可能正值夏令时切换。请核对当地钟表时间。')
 return dates
}
function fmtOff(ms){
 const n=Math.abs(ms)/1000, part=i=>String(Math.floor(i)).padStart(2,'0')
 return 'UTC'+(ms<0?'−':'+')+part(n/3600)+':'+part(n/60%60)+(n%60?':'+part(n%60):'')
}
function nowForm(zone=zoneLocal,city=Cities.find(c=>c[1]===zone)){
 let {date,time}=stamp(Date.now(),zone)
 return {date,time:time.slice(0,5),city:city?.[0]||'自定义',lat:city?.[2]??'',lon:city?.[3]??'',zone,late:true,tag:''}
}
function moon(ms){
 const time=new Date(ms)
 let phase=Astronomy.MoonPhase(time), illum=Astronomy.Illumination('Moon',time).phase_fraction
 let name=['新月','娥眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月'][Math.round(phase/45)%8]
 let sun=Astro.format(Astronomy.Ecliptic(Astronomy.GeoVector('Sun',time,true)).elon)
 let moon=Astro.format(Astronomy.Ecliptic(Astronomy.GeoVector('Moon',time,true)).elon)
 return {name,phase,illum,sun,moon}
}
// Apparent solar time = 12 h + local hour angle of the apparent Sun.
// Pick the solar date nearest to mean solar time at the given longitude.
function solarClock(ms,lon){
 const A=Astronomy,t=A.MakeTime(new Date(ms))
 let ra=A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(t),A.GeoVector('Sun',t,true))).ra
 let apparent=(12+A.SiderealTime(t)+lon/15-ra)*3600000
 let mean=ms+lon*240000
 let wall=apparent+Math.round((mean-apparent)/86400000)*86400000
 return stamp(Math.round(wall/1000)*1000,'UTC')
}
