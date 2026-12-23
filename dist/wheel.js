// Natal wheel. Symbols are paths so they remain monochrome and printable across platforms.
(() => {
  'use strict';
  const signs = [
    'M-8-1C-20-11-1-22 0 0Q1-18 10-12Q17-7 8-1M0 0V13',
    'M-13-12Q-10-4 0-4T13-12M0-4A8.5 8.5 0 1 0 .01-4Z',
    'M-11-12Q0-8 11-12M-11 12Q0 8 11 12M-6-10Q-4 0-6 10M6-10Q4 0 6 10',
    'M13-6C6-12-12-11-12-3A4.6 4.6 0 1 0-3-3Q-4-8-10-7M-13 6C-6 12 12 11 12 3A4.6 4.6 0 1 0 3 3Q4 8 10 7',
    'M-6 1A5 5 0 1 0-6 11A5 5 0 1 0-6 1M-2 3C-3-2-11-12 0-13C12-14 9-2 6 5C3 13 9 15 13 8',
    'M-14-10Q-11-13-10-7V8M-10-5C-10-13-3-14-3-6V8M-3-5C-3-13 4-14 4-6V3Q4 12 13 12M4 2Q12-10 12 0Q12 9 0 13',
    'M-14 10H14M-14 4H-5C-15-3-7-11 0-11S15-3 5 4H14',
    'M-14-10Q-11-13-10-7V9M-10-5C-10-13-3-14-3-6V9M-3-5C-3-13 4-14 4-6V4Q4 11 13 9M9 5L14 9 10 13',
    'M-11 11L11-11M0-11H11V0M-10-4L4 10',
    'M-14-9Q-10-15-7-6L-2 8C1 17 15 13 13 4C11-3 4-1-1 6M-2 8Q2-5 4-12Q8-11 10-13M-2 8Q-4 13-8 13',
    'M-14-2L-7-7-6-2 2-7 3-2 13-8M-14 8L-7 3-6 8 2 3 3 8 13 2',
    'M-10-12Q1 0-10 12M10-12Q-1 0 10 12M-12 0H12'
  ];
  globalThis.signPaths=signs;
  const planets = {
    Sun:'M0-11.5A11.5 11.5 0 1 0 .01-11.5ZM0-2.1A2.1 2.1 0 1 0 .01-2.1Z',
    Moon:'M6-12A12.6 12.6 0 1 0 6 12C-5 7-5-7 6-12Z',
    Mercury:'M-7-13Q0-2 7-13M0-7.5A6.3 6.3 0 1 0 .01-7.5ZM0 5V13M-5 9H5',
    Venus:'M0-12A7.9 7.9 0 1 0 .01-12ZM0 4V13M-5.5 9H5.5',
    Mars:'M2-2A8.2 8.2 0 1 0 2.01-1.99ZM2-2L12-12M3-12H12V-3',
    Jupiter:'M-10-5C-13-15 5-14-2-4Q-5 0-11 4H12M6-12V12',
    Saturn:'M-10-8H1M-5-13V6C-5-5 12-7 6 3C2 10 3 14 9 11',
    Uranus:'M0 4A4.5 4.5 0 1 0 .01 4ZM0 4V-12M-9-4H9M-12-11Q-6-4-12 4M12-11Q6-4 12 4',
    Neptune:'M-11-9Q-11 1 0 1T11-9M-14-6L-11-11-8-6M8-6L11-11 14-6M0-12V13M-5 7H5',
    Pluto:'M0-13A4.3 4.3 0 1 0 .01-13ZM-9-7Q-8 2 0 2T9-7M0 2V13M-6 8H6'
  };
  const metal = '#efcc91', night = '#0c172b';
  const elements = ['#ffad98','#96d1b8','#f1cf8d','#99bffa'];
  const turn = v => (v%360+360)%360;
  const round = v => +v.toFixed(3);
  const at = (angle,r) => {
    const a=angle*Math.PI/180;
    return [round(r*Math.cos(a)), round(r*Math.sin(a))];
  };
  const arc = (angle,r) => 'M'+at(angle+30,r)+'A'+r+' '+r+' 0 0 0 '+at(angle,r);
  const segment=(a,r,b,s)=>'M'+at(a,r)+'L'+at(b,s);
  const ring = (r,col,alpha,width=1,fill='none') =>
    '<circle r="'+r+'" fill="'+fill+'" stroke="'+col+'" stroke-opacity="'+alpha+'" stroke-width="'+width+'"/>';
  const path=(d,color,width,opacity=1)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" opacity="'+opacity+'"/>';
  const group=(a,r,content)=>'<g transform="translate('+at(a,r)+')">'+content+'</g>';
  const label=(a,r,t,c,size,weight=500)=>
    group(a,r,'<text y="'+round(size*.35)+'" fill="'+c+'" font-family="Arial, sans-serif" font-weight="'+weight+'" font-size="'+size+'">'+t+'</text>');
  const dot=(a,r,rad,fill,outline='none')=>group(a,r,'<circle r="'+rad+'" fill="'+fill+'" stroke="'+outline+'" stroke-width="1.1"/>');
  const gem=(a,r,size,color)=>group(a,r,'<path transform="rotate('+round(a)+') scale('+size+')" fill="'+color+'" d="M-1 0L0-.62 1 0 0 .62Z"/>');
  const title=str=>'<title>'+String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</title>';

  // Cut at the largest empty arc; isotonic regression then gives the least-squares
  // adjustment subject to minimum label spacing. Do not move measured positions.
  function space(items,gap) {
    const order=items.slice().sort((a,b)=>a.angle-b.angle);
    let cut=0,largest=-1;
    order.forEach((v,i)=>{
      const delta=v.angle-order[(i+order.length-1)%order.length].angle+(i===0?360:0);
      if(delta>largest){cut=i;largest=delta;}
    });
    const opened=order.slice(cut).concat(order.slice(0,cut));
    const runs=[];
    opened.forEach((p,i)=>{
      const angle=p.angle+(i>=order.length-cut?360:0);
      runs.push({value:angle-i*gap,n:1});
      while (runs.length>1 && runs.at(-1).value<runs.at(-2).value){
        const x=runs.pop(),y=runs.pop();
        runs.push({value:(x.value*x.n+y.value*y.n)/(x.n+y.n), n:x.n+y.n});
      }
    });
    let i=0;
    for(const run of runs)for(let j=0;j<run.n;j++,i++)opened[i].label=run.value+i*gap;
  }

  globalThis.wheel = function wheel(chart){
    const {asc,mc,aspects}=chart;
    const angle = lon => turn(180+asc-lon);
    const items = chart.planets.map(p=>({...p,angle:angle(p.lon)}));
    space(items,15);
    const axes=[{t:'ASC',angle:180,lon:asc},{t:'MC',angle:angle(mc),lon:mc}];
    space(axes,12);
    let ground='',scale='',division='',aspectLines='',pins='',houses='',marks='',angles='';
    ground+=ring(288,metal,.85,1.2,night)+ring(283.5,metal,.4,.8);
    ground+=ring(243,metal,.7,1)+ring(224,metal,.65,1)+ring(220,metal,.3,.75);
    ground+=ring(149,metal,.58,1,'#111f35')+ring(119,metal,.63,1,'#081428')+ring(114,metal,.34,.8);
    for(let i=0;i<12;i++){
      const a=angle(i*30), mid=a-15, color=elements[i%4];
      const house=1+((i-Math.floor(asc/30)+12)%12);
      ground+=path(arc(a-30,263),color,39,.09)+path(arc(a-30,281.5),color,2.3,.7);
      division+=path(segment(a,119,a,224),metal,.88,.42)+path(segment(a,243,a,284),metal,1,.65)+gem(a,286,4,metal);
      marks+='<g>'+title(Astro.signs[i])+group(mid,263,'<path stroke="'+color+'" stroke-width="2.25" d="'+signs[i]+'"/>')+'</g>';
      houses+=dot(mid,134,12,'#111f35')+label(mid,134,house,house===1?'#fff1bd':'#e5cfad',17,house===1?700:500);
    }
    for(const step of [1,5,10,30]){
      let d='';
      for(let i=0;i<360;i++){
        if ((i%30===0?30:i%10===0?10:i%5===0?5:1)!==step)continue;
        d+=segment(angle(i),243,angle(i),step===30?224:step===10?228:step===5?232:237);
      }
      scale+=path(d,metal,step===1?.85:step===30?1.8:1.25,step===1?.55:.93);
    }
    for(const {t,angle:a,label:b,lon} of axes){
      const main=t==='ASC';
      const c=main?'#ffdc93':'#f5e2b9';
      division+=path(segment(a+180,242,a,242),c,main?1.3:1,main?.65:.5);
      angles+=gem(a+180,286,5,c)+gem(a,286,6,c)+path(segment(a,293,b,297),c,1.4,.88);
      angles+='<g>'+title((main?'上升点 ':'天顶 ')+Astro.format(lon))+label(b,308,t,c,16,700)+'</g>';
    }
    const byName = Object.fromEntries(items.map(p=>[p.name,p]));
    for(const aspect of aspects){
      const {degree,orb,a,b}=aspect;
      const x=byName[a], y=byName[b];
      const c=degree===0?'#f5d28b':degree===180||degree===90?'#ff827d':'#74b1ff';
      const weight=1-Math.min(1,orb/({0:8,60:4,90:6,120:6,180:8})[degree]);
      aspectLines+='<g>'+title(a+' · '+aspect.name+' · '+b+'　容许度 '+orb.toFixed(2)+'°')+
        path(segment(x.angle,114,y.angle,114),c,degree===0?3:1.35+weight*.7,.56+weight*.4)+'</g>';
    }
    for(const p of items){
      const a=p.angle, b=p.label;
      const c=p.key==='Sun'?'#ffd37a':p.key==='Moon'?'#dbeaff':'#f9dfb2';
      // Radial markers on the scale show the true longitude even in a stellium.
      pins+=path(segment(a,114,a,149),c,.9,.44);
      const shift=turn(b-a+180)-180;
      const bend=(r1,r2)=>{
        const steps=Math.max(1,Math.ceil(Math.abs(shift)/2));
        let d='M'+at(a,r1);
        for(let n=1;n<=steps;n++){
          const t=n/steps;
          d+='L'+at(a+shift*t, r1+(r2-r1)*t);
        }
        return d+'L'+at(b,185);
      };
      pins+=path(bend(149,166)+bend(224,204),c,1.25,.8);
      pins+=dot(a,114,3.5,c,night)+dot(a,224,3.5,c,night);
      let symbol=ring(18,metal,.34,.8,night)+'<path d="'+planets[p.key]+'" stroke="'+c+'" stroke-width="2.25"/>';
      if(p.key==='Sun')symbol+='<circle r="2.5" fill="'+c+'"/>';
      if(p.retro)symbol+='<text x="15" y="-10" fill="#ffaf94" font-size="12" font-family="Arial, sans-serif" font-weight="700" stroke="'+night+'" stroke-width="3" paint-order="stroke">R</text>';
      marks+='<g>'+title(p.name+'　'+Astro.format(p.lon)+'　第'+p.house+'宫'+(p.retro?'　逆行':''))+group(b,185,symbol)+'</g>';
    }
    const description=items.map(p=>p.name+' '+Astro.format(p.lon)+' 第'+p.house+'宫'+(p.retro?' 逆行':'')).join('，');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-332 -332 664 664" width="100%" role="img" aria-label="本命星盘，回归黄道，整宫制" fill="none" text-anchor="middle" stroke-linecap="round" stroke-linejoin="round" style="display:block;width:100%;height:auto;letter-spacing:normal;font-variant-emoji:text">'+
      '<desc>'+description+'</desc>'+ground+division+scale+aspectLines+pins+houses+marks+angles+'</svg>';
  };
})();
