// World 2: one big book. The red feather is the quill: it draws each picture, then the paint follows.
WORLDS.book={name:'Living book',scroll:false,mount(root,ctl){
 root.className='bookw';let cur=ctl.pos(),busy=false,raf=0,anim;
 let f='';for(let y=0;y<4;y++)for(let x=0;x<5;x++)f+=`<g transform="translate(${x*420+(y%2)*210-160} ${y*300-160}) rotate(${(x+y)%2?18:-12} 300 320) scale(.8)"><path d="${VANE}" fill="#c5203a"/></g>`;
 root.innerHTML=`<svg class="cloth" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${f}</svg><div class="book"><div class="pg lf"></div><div class="pg rt"></div></div>`;
 const bk=$('.book',root),lf=$('.lf',root),rt=$('.rt',root),tall=()=>innerWidth<=760;
 bk.insertAdjacentHTML('beforeend',`<svg class="quill" viewBox="80 180 420 290">${feather()}</svg>`);const q=$('.quill',root);
 const L=i=>art(SCENES[i].k,'ink'),T=i=>sign(SCENES[i]);
 function rest(){const b=bk.getBoundingClientRect(),w=q.getBoundingClientRect().width||150;q.style.transition='transform .8s';q.style.transform=tall()?`translate(${b.width-w*.95}px,${b.height*.4}px) rotate(-8deg)`:`translate(${b.width-w*.62}px,${b.height-w*.5}px) rotate(-24deg)`}
 function draw(){cancelAnimationFrame(raf);const s=$('svg.ink',lf),ln=$$('.line',s),ws=$$('.wash',s),h=$('.sign',rt);if(calm){rest();return}
  const len=ln.map(p=>p.getTotalLength()),sum=len.reduce((a,b)=>a+b,0),T=3400,t0=performance.now();ln.forEach((p,i)=>{p.style.strokeDasharray=len[i]+1;p.style.strokeDashoffset=len[i]+1});ws.forEach(w=>w.style.opacity=0);
  h.animate([{clipPath:'inset(-10% 100% -10% 0)'},{clipPath:'inset(-10% -5% -10% 0)'}],{duration:1500,easing:'ease-in-out'});q.style.transition='none';let k=0,base=0;
  const step=now=>{const u=Math.min(1,(now-t0)/T),at=sum*(u<.5?2*u*u:1-2*(1-u)**2);while(k<ln.length-1&&at>base+len[k]){fin(k);base+=len[k];k++}
   ln[k].style.strokeDashoffset=Math.max(0,len[k]-(at-base));const pt=ln[k].getPointAtLength(at-base).matrixTransform(s.getScreenCTM()),b=bk.getBoundingClientRect(),w=q.clientWidth||q.getBoundingClientRect().width;
   q.style.transformOrigin='3% 95%';q.style.transform=`translate(${pt.x-b.left-w*.03}px,${pt.y-b.top-w*.69*.95}px) rotate(${-10+Math.sin(now/90)*3}deg)`;
   if(u<1)raf=requestAnimationFrame(step);else{fin(k);ln.forEach(p=>p.style.strokeDasharray='none');rest()}};
  const fin=i=>{ln[i].style.strokeDashoffset=0;ws[i].style.opacity='';ws[i].animate([{opacity:0},{opacity:1}],{duration:700})};raf=requestAnimationFrame(step)}
 function show(i){lf.innerHTML=L(i);rt.innerHTML=T(i);draw()}
 async function flip(i){if(i===cur)return;const old=cur;cur=i;if(calm){show(i);return}cancelAnimationFrame(raf);anim?.finish();const fwd=i>old,x=tall();
  const le=document.createElement('div');le.className='leaf3';le.innerHTML=`<div class="pg rt">${T(fwd?old:i)}</div><div class="pg lf bk">${fwd?'':L(old)}</div>`;
  if(fwd)rt.innerHTML=T(i);else lf.innerHTML='';bk.append(le);
  const a=x?'rotateX(0deg)':'rotateY(0deg)',b=x?'rotateX(180deg)':'rotateY(-180deg)';anim=le.animate([{transform:fwd?a:b},{transform:fwd?b:a}],{duration:950,easing:'cubic-bezier(.45,.05,.3,1)'});
  await anim.finished.catch(()=>{});le.remove();if(cur===i)show(i)}
 let sx=null,wh=0;const pd=e=>sx=[e.clientX,e.clientY],pu=e=>{if(!sx)return;const dx=e.clientX-sx[0],dy=e.clientY-sx[1];sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))ctl.go(cur+(dx<0?1:-1))};
 const wl=e=>{if(performance.now()-wh<1100||Math.abs(e.deltaY)<8)return;wh=performance.now();ctl.go(cur+(e.deltaY>0?1:-1))};
 bk.style.touchAction='pan-y';bk.addEventListener('pointerdown',pd);bk.addEventListener('pointerup',pu);root.addEventListener('wheel',wl,{passive:true});
 lf.innerHTML='';rt.innerHTML=T(cur);const first=setTimeout(()=>show(cur),calm?0:700);
 root.onscene=flip;return ()=>{clearTimeout(first);cancelAnimationFrame(raf);root.onscene=null;root.removeEventListener('wheel',wl)}
}};
