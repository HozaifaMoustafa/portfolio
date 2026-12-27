// World 1: a theatre of cut paper. Scrolling moves the layers at different speeds; set pieces fold up like a pop-up book.
WORLDS.paper={name:'Paper theatre',scroll:true,mount(root,ctl){
 root.className='paper';const n=SCENES.length;let W,H,lay=[],p=0,raf,t0=performance.now(),mx=0,my=0;
 const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 function ridge(seed,w,h,top,step,rough){const r=rng(seed);let x=-step,d=`M${-step} ${h+20}L${-step} ${top}`,y=top;while(x<w+step){const nx=x+step*(.7+r()*.6),ny=top+(r()-.5)*2*rough;d+=`C${x+(nx-x)*.5} ${y} ${x+(nx-x)*.5} ${ny} ${nx} ${ny}`;x=nx;y=ny}return d+`V${h+20}Z`}
 function build(){W=innerWidth;H=root.clientHeight||innerHeight;
  const L=[[.12,.62,C.p,.09,11,.42],[.25,.7,'#ee5a72',.07,29,.34],[.42,.77,C.r,.06,47,.3],[.62,.835,C.t,.018,83,.12]];
  const layer=([rate,top,col,rough,seed,step],i)=>{const w=W*(1+(n-1)*rate)+40,d=ridge(seed,w,H,H*top,Math.max(120,W*step),H*rough);let x='';
   if(i===3)for(const k of[1,2])x+=`<path d="${ridge(seed+k*7,w,H,H*(top+.035*k),Math.max(90,W*.09),H*.012)}" fill="${k%2?'#27a3a3':'#0b6f72'}"/>`;
   return `<div class="lay" data-r="${rate}"><svg width="${w}" height="${H}"><path d="${d}" fill="#4a1236" opacity=".22" transform="translate(0 -7)"/><path d="${d}" fill="${col}"/>${i===3?x:''}</svg></div>`};
  const fw=W*(1+(n-1)*1.25)+80,front=ridge(91,fw,H,H*.905,Math.max(140,W*.22),H*.022);
  const cloud=(x,y,s,c)=>`<svg class="hang" data-c="${s}" style="left:${x}%;width:${s}px;height:${y+s*.45}px" viewBox="0 0 ${s} ${y+s*.45}"><path d="M${s*.5} 0V${y+9}" stroke="#4a1236" stroke-width="1.6" opacity=".5"/><path transform="translate(0 ${y}) scale(${s/100})" d="M12 40C-6 40 -2 20 14 22C16 4 40 0 48 14C62 4 82 12 80 26C98 24 100 40 86 40Z" fill="${c}"/></svg>`;
  const flute=(c1,c2)=>{let s='';for(let i=0;i<7;i++)s+=`<path d="M${i*15-1} 0H${i*15+16}C${i*15+13} 50 ${i*15+18} 80 ${i*15+15} 100H${i*15}C${i*15+3} 70 ${i*15-3} 40 ${i*15-1} 0Z" fill="${i%2?c1:c2}"/>`;return `<svg viewBox="0 0 105 100" preserveAspectRatio="none">${s}</svg>`};
  const palm=`<svg class="palm" viewBox="-90 -240 190 245" aria-hidden="true"><path d="M-6 0C-2 -60 -4 -110 4 -150L12 -150C8 -100 8 -50 10 0Z" fill="${C.d}"/>${[-105,-68,-30,8,46,84].map((q,k)=>`<path transform="translate(8 -148) rotate(${q})" d="M0 0C-18 -30 -11 -64 0 -86C11 -64 16 -30 0 0Z" fill="${k%2?C.t:'#0b6f72'}"/>`).join('')}</svg>`;
  let val='';for(let i=0;i<12;i++)val+=`<path d="M${i*100} 0h100v34a50 44 0 0 1 -100 0Z" fill="${i%2?C.r:C.k}"/>`;
  root.innerHTML=`<div class="sky"></div><svg class="hang" id="sun" style="left:62%;width:${H*.34}px;height:${H*.52}px" viewBox="0 0 200 306"><path d="M100 0V110" stroke="#4a1236" stroke-width="1.6" opacity=".5"/>${[96,74,50].map((r,i)=>`<path d="${O(100,206,r)}" fill="${[C.o,C.m,'#ffd77a'][i]}"/>`).join('')}</svg>
   ${cloud(14,70,170,C.w)}${cloud(44,120,120,'#ffe3df')}${cloud(82,96,190,C.w)}${L.map(layer).join('')}
   <svg class="wing" viewBox="80 180 420 290">${feather()}</svg>
   <div class="sets">${SCENES.map((s,i)=>`<section class="set" style="left:${i*100}vw" aria-label="${s.en}">${sign(s)}${i%2?palm:''}${art(s.k,'cut')}</section>`).join('')}</div>
   <div class="lay" data-r="1.25"><svg width="${fw}" height="${H}"><path d="${front}" fill="${C.d}"/></svg></div>
   <canvas class="grain"></canvas>
   <div class="curtain l">${flute(C.r,C.k)}</div><div class="curtain r">${flute(C.k,C.r)}</div><svg class="val" viewBox="0 0 1200 80">${val}</svg>`;
  lay=$$('.lay',root);const g=$('.grain',root),c=g.getContext('2d');g.width=240;g.height=240;const im=c.createImageData(240,240);for(let i=0;i<im.data.length;i+=4){const v=Math.random()<.5?255:60;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=Math.random()*20}c.putImageData(im,0,0);root.style.setProperty('--g',0);g.outerHTML=`<div class="grain" style="background:url(${g.toDataURL()})"></div>`;
  $('.val',root).style.height=Math.min(74,H*.08)+'px';$('.val',root).setAttribute('preserveAspectRatio','none')}
 const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return `rgb(${x.map((v,i)=>v+(y[i]-v)*t|0)})`};
 function frame(now){const want=ctl.pos();p+=(want-p)*(calm?1:.12);const t=(now-t0)/1000,i=Math.min(n-2,p|0),f=p-i;
  $('.sky',root).style.background=mix(SCENES[i].sky,SCENES[i+1].sky,Math.min(1,Math.max(0,(f-.25)*2)));
  for(const l of lay)l.style.transform=`translate3d(${-p*W*l.dataset.r-10}px,${calm?0:my*6*l.dataset.r}px,0)`;
  $('.sets',root).style.transform=`translate3d(${-p*W}px,0,0)`;
  $$('.set',root).forEach((s,j)=>{const d=Math.min(1,Math.abs(j-p)),vis=Math.abs(j-p)<.97;s.style.visibility=vis?'visible':'hidden';if(!vis)return;
   const e=Math.max(0,d-.12)/.88;s.lastElementChild.style.transform=calm?'':`rotateX(${-e*88}deg)`;s.firstElementChild.style.transform=calm?'':`rotate(${((p-j)*7).toFixed(2)}deg)`});
  if(!calm){$$('.hang',root).forEach((h,j)=>h.style.transform=`translateX(${-p*W*(j?.05+.03*j:.03)}px) rotate(${Math.sin(t*.7+j*1.7)*(j?2.4:1.2)}deg)`);
   const v=want-p,x=W*(.5+Math.sin(t*.45)*.36+mx*.05),y=H*(.2+Math.sin(t*.9)*.055);$('.wing',root).style.transform=`translate3d(${x}px,${y}px,0) rotate(${Math.sin(t*.9+1)*14+v*40}deg)`}
  else $('.wing',root).style.transform=`translate(${W*.46}px,${H*.14}px)`;
  raf=requestAnimationFrame(frame)}
 const mm=e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5};
 let lw=innerWidth;const rs=()=>{if(innerWidth!==lw||Math.abs(innerHeight-H)>140){lw=innerWidth;build();part(0)}};
 function part(ms){const a=[$('.curtain.l',root),$('.curtain.r',root)];const end=innerWidth<760?.05:.1;a.forEach((c,i)=>{c.style.transform=`scaleX(${end})`;if(ms&&!calm)c.animate([{transform:'scaleX(1)'},{transform:`scaleX(${end})`}],{duration:ms,delay:450,fill:'backwards',easing:'cubic-bezier(.7,0,.2,1)'})})}
 build();part(1500);p=ctl.pos();addEventListener('pointermove',mm);addEventListener('resize',rs);raf=requestAnimationFrame(frame);
 return ()=>{cancelAnimationFrame(raf);removeEventListener('pointermove',mm);removeEventListener('resize',rs)}
}};
