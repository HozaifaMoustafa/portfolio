{
const names=Object.keys(WORLDS),world=$('#world'),scene=$('#scene');let live=null,off=null,at=0;
$('#mark').innerHTML=`<path class="f" d="${VANE}"/><path d="${SHAFT}" fill="#f4efe2"/><path d="M201 180L209 458M401 168L409 446" stroke="#f4efe2" stroke-width="16" stroke-linecap="round"/>${[[201,180],[209,458],[401,168],[409,446]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="26" fill="#f4efe2"/>`).join('')}`;
const arch='M20 220V100a80 80 0 0 1 160 0V220Z',peek={
 paper:`<path d="${arch}" fill="${C.p}"/><circle cx="118" cy="88" r="30" fill="${C.m}"/><path d="M20 150C60 120 90 150 120 140S160 120 180 132V220H20Z" fill="${C.r}"/><path d="M20 184C60 168 110 190 180 172V220H20Z" fill="${C.t}"/>`,
 book:`<path d="${arch}" fill="#b3162f"/><path d="M100 178C80 162 52 162 34 170V112C54 104 80 106 100 122C120 106 146 104 166 112V170C148 162 120 162 100 178Z" fill="#fff"/><g transform="translate(52 30) scale(.24)">${feather(C.r,C.d)}</g>`,
 islands:`<path d="${arch}" fill="#ffb9ae"/><circle cx="70" cy="80" r="20" fill="#fff0c9"/><path d="M52 128h96l-34 48c-8 10-20 10-28 0Z" fill="${C.o}"/><path d="M48 118h104v14H48Z" fill="${C.g}"/><path d="M84 92l16-24 16 24v26H84Z" fill="${C.r}"/><path d="M20 200c24-20 40 4 60-6s50-12 100 4v22H20Z" fill="#fff"/>`};
$('#doors').innerHTML=names.map(k=>`<button data-w="${k}"><svg viewBox="10 10 180 212" aria-hidden="true"><path d="M12 220V100a88 88 0 0 1 176 0V220Z" fill="#f4efe2"/>${peek[k]}<path class="leaf" d="${arch}" fill="#2a2f57"/></svg>${WORLDS[k].name}</button>`).join('');
$('#tabs').innerHTML=names.map(k=>`<button data-w="${k}">${WORLDS[k].name.split(' ').pop().replace(/^./,c=>c.toUpperCase())}</button>`).join('');
const n=SCENES.length,ctl={
 pos:()=>live&&WORLDS[live].scroll?Math.min(n-1,Math.max(0,scrollY/innerHeight)):at,
 go(i){i=Math.min(n-1,Math.max(0,i));if(WORLDS[live].scroll)scrollTo({top:i*innerHeight,behavior:calm?'auto':'smooth'});else{at=i;scene.onscene?.(i);label()}}};
let shown=-1;function label(){const i=Math.round(ctl.pos());if(i===shown)return;shown=i;at=i;$('#where').textContent=SCENES[i].en;$('#prev').style.visibility=i?'visible':'hidden';$('#next').style.visibility=i<n-1?'visible':'hidden'}
addEventListener('scroll',()=>live&&WORLDS[live].scroll&&label(),{passive:true});
function enter(k,from){if(live===k)return;const first=!live;off?.();off=null;scene.innerHTML='';scene.className='';scene.onscene=null;live=k;
 $('#portal').hidden=true;world.hidden=$('#bar').hidden=$('#steps').hidden=false;document.body.style.height=WORLDS[k].scroll?`${n*100}vh`:'100vh';scrollTo(0,WORLDS[k].scroll?at*innerHeight:0);
 off=WORLDS[k].mount(scene,ctl);shown=-1;label();$$('#tabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.w===k));document.title=WORLDS[k].name;
 if(from&&!calm){$('#portal').hidden=false;$('#portal').style.cssText='position:fixed;inset:0';world.animate([{clipPath:`circle(0 at ${from[0]}px ${from[1]}px)`},{clipPath:`circle(150vmax at ${from[0]}px ${from[1]}px)`}],{duration:1100,easing:'cubic-bezier(.7,0,.3,1)'}).finished.then(()=>{$('#portal').hidden=true;$('#portal').style.cssText=''})}
 if(first)world.focus({preventScroll:true})}
function leave(){off?.();off=null;live=null;at=0;scene.innerHTML='';world.hidden=$('#bar').hidden=$('#steps').hidden=true;$('#portal').hidden=false;document.body.style.height='';document.body.classList.remove('hot');document.title='Red feather worlds';scrollTo(0,0)}
const route=()=>{const k=location.hash.slice(1);if(WORLDS[k])enter(k);else if(live)leave()};
const setHash=k=>{try{history.pushState(null,'',k?'#'+k:location.pathname+location.search)}catch{}};
$('#doors').onclick=e=>{const b=e.target.closest('button');if(!b||live)return;document.body.classList.add('hot');const r=b.getBoundingClientRect(),c=[r.left+r.width/2,r.top+r.height*.5];setTimeout(()=>{enter(b.dataset.w,c);setHash(b.dataset.w)},calm?0:650)};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){enter(b.dataset.w);setHash(b.dataset.w)}};
$('#back').onclick=()=>{leave();setHash('');$('#doors button').focus()};
$('#prev').onclick=()=>ctl.go(Math.round(ctl.pos())-1);$('#next').onclick=()=>ctl.go(Math.round(ctl.pos())+1);
addEventListener('keydown',e=>{if(!live||$('#reader').open)return;if(e.key==='ArrowRight')ctl.go(Math.round(ctl.pos())+1);if(e.key==='ArrowLeft')ctl.go(Math.round(ctl.pos())-1)});
scene.addEventListener('click',e=>{const b=e.target.closest('[data-act]'),s=e.target.closest('svg.play');const k=b?.dataset.act||s?.dataset.k;if(!k)return;if(scene.toy)scene.toy(k);else toy(k,s||$(`svg.play[data-k="${k}"]`,scene))});
$('#en').onclick=()=>lang('en');$('#ar').onclick=()=>lang('ar');$('#rx').onclick=()=>$('#reader').close();$('#reader').onclick=e=>{if(e.target.id==='reader')e.target.close()};
addEventListener('hashchange',route);addEventListener('popstate',route);
const cv=$('#stars');function sky(){const w=cv.width=cv.clientWidth*2,h=cv.height=cv.clientHeight*2,c=cv.getContext('2d');for(let i=0;i<w*h/16000;i++){c.globalAlpha=rnd(.25,.9);c.fillStyle=Math.random()<.12?'#d9c7a0':'#8f92c4';c.beginPath();c.arc(rnd(0,w),rnd(0,h),rnd(.8,3),0,7);c.fill()}}
sky();addEventListener('resize',()=>!live&&sky());route();
}
