// Each world: mount(root, give) draws it and returns a clean-up. give() hands over its feather piece. root.solve() is the "Show me" shortcut.
const WORLDS={};
const cap=(t,p)=>`<div class="cap"><h2>${t}</h2><p>${p}</p><button class="hint">Show me</button></div>`;
const loop=f=>{let r,t0=performance.now();const g=t=>{f((t-t0)/1000);r=requestAnimationFrame(g)};if(calm)f(0);else r=requestAnimationFrame(g);return ()=>cancelAnimationFrame(r)};
const flute=(c1,c2)=>{let s='';for(let i=0;i<7;i++)s+=`<path d="M${i*15-1} 0H${i*15+16}C${i*15+13} 50 ${i*15+18} 80 ${i*15+15} 100H${i*15}C${i*15+3} 70 ${i*15-3} 40 ${i*15-1} 0Z" fill="${i%2?c1:c2}"/>`;return `<svg viewBox="0 0 105 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`};
// a wide, low-resolution canvas: everything on it becomes chunky pixels
function lowres(root,u,draw){const c=document.createElement('canvas');c.className='low';root.prepend(c);const x=c.getContext('2d'),fit=()=>{c.width=Math.ceil(root.clientWidth/u);c.height=Math.ceil(root.clientHeight/u)};fit();addEventListener('resize',fit);const stop=loop(t=>draw(x,c.width,c.height,t));return ()=>{stop();removeEventListener('resize',fit)}}
const block=(x,X,Y,s,[a,b,c])=>{const h=s/2;x.fillStyle=a;for(let i=0;i<s;i++){const w=(Math.min(i,s-1-i)+1)*2;x.fillRect(X-w,Y+i,w*2,1)}for(let i=0;i<s;i++){const y=Y+h+(i>>1)+1;x.fillStyle=b;x.fillRect(X-s+i,y,1,s);x.fillStyle=c;x.fillRect(X+s-1-i,y,1,s)}};

// 1. The novel: a pixel book, typed as you read
WORLDS.novel={mount(root,give){
 const night=['#0c1230','#121a40','#18224f'],B=Array.from({length:15},(_,i)=>({x:Math.random(),y:Math.random(),s:[8,12,16][i%3],v:.012+.006*(i%3),q:i%6===0}));
 const stop=lowres(root,4,(x,w,h,t)=>{night.forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,h*i/3|0,w,h/3+1|0)});x.fillStyle='#8f92c4';for(let i=0;i<60;i++)if((i*7+(t*2|0))%23)x.fillRect((i*73.7)%w|0,(i*41.3)%h|0,1,1);
  for(const b of B)block(x,b.x*w|0,((b.y+t*b.v)%1.2-.1)*h|0,b.s,b.q?['#c9374a','#8f1027','#6d0b1d']:['#3c4a80','#2b376a','#222c58'])});
 const wide=()=>innerWidth>760,P=[
  ['','<b>The novel</b>\nChapter one begins on this page. It should feel like a book you found in a chest, at the bottom of a cave, with someone\'s name still on it.'],
  [`<div class="recipe">${icon(ICON.quill,4)}<i>+</i>${icon(ICON.ink,4)}<i>+</i>${icon(ICON.moon,4)}<i>=</i>${icon(ICON.book,4)}</div>`,'One quill, one jar of ink, and a night to spend on it.\nThat is the recipe for a chapter. A new one is added every month, until the last page.'],
  ['','The story goes here, in English. About sixty words fit on a page, so a chapter becomes a small stack of pages, and you turn them one at a time.'],
  ['','Someone left something between these pages.\nIt is red.']];
 root.insertAdjacentHTML('beforeend',`<div class="mc"><div class="tome"><canvas class="low" aria-hidden="true"></canvas><div class="leaves"></div></div><div class="mcb"><button class="stone" id="bp">Back</button><button class="stone" id="bn">Turn the page</button></div></div>`);
 const tome=$('.tome',root),cv=$('canvas',tome),lv=$('.leaves',root);let at=0,ty=0,gone=false;
 function bind(){const u=4,w=cv.width=Math.floor(tome.clientWidth/u),h=cv.height=Math.floor(tome.clientHeight/u),x=cv.getContext('2d'),R=rng(9),f=(c,...a)=>{x.fillStyle=c;x.fillRect(...a)};
  f('#2b060e',1,0,w-2,h);f('#2b060e',0,1,w,h-2);f('#7d1226',1,1,w-2,h-2);f('#a3142b',2,1,w-4,1);f('#5a0a1a',2,h-3,w-4,2);for(let i=0;i<w*h/60;i++)f(R()<.5?'#8f1a30':'#6c0e20',1+R()*(w-2)|0,1+R()*(h-2)|0,2,1);
  const page=(X,W2,l)=>{f('#c9a992',X-1,4,W2+2,h-8);f('#e9d3bd',X,4,W2,h-8);for(let k=0;k<3;k++)f(k%2?'#d9bea6':'#fff8ea',l?X+k:X+W2-1-k,5+k,1,h-10-k*2);f('#fffaf0',l?X+3:X,5,W2-3,h-10);for(let i=0;i<26;i++)f('#f6e8d4',X+4+R()*(W2-12)|0,6+R()*(h-14)|0,2+R()*4|0,1);for(let i=0;i<7;i++)f('#e9d3bd',X+R()*W2|0,R()<.5?5:h-6,2,1)};
  if(wide()){const m=w>>1;page(4,m-6,true);page(m+2,m-6,false);f('#5a0a1a',m-2,2,4,h-4);f('#a3142b',m-1,2,1,h-4);for(let y=7;y<h-8;y+=6){f(C.r,m-5,y,1,3);f(C.r,m-4,y+2,1,1);f(C.r,m+4,y,1,3);f(C.r,m+3,y+2,1,1)}}
  else{page(4,w-8,false);for(let y=7;y<h-8;y+=6){f(C.r,6,y,1,3);f(C.r,7,y+2,1,1)}}}
 function show(){clearInterval(ty);const n=wide()?2:1;at-=at%n;const L=P.slice(at,at+n);
  lv.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;lv.innerHTML=L.map(([pre,t],i)=>`<div class="leaf"><span class="no">Page ${at+i+1} of ${P.length}</span>${pre}<p class="sr">${t.replace(/<\/?b>/g,'')}</p><p class="type" aria-hidden="true"></p>${at+i===3?`<div class="caught">${gone?'':pieceBtn(0)}</div>`:''}</div>`).join('');
  const T=L.map(l=>l[1]),E=$$('.type',lv);let k=calm?1e4:0;const paint=()=>{let left=k;T.forEach((t,i)=>{const plain=t.replace(/<\/?b>/g,''),c=plain.slice(0,Math.max(0,left)),nl=t.startsWith('<b>')?plain.indexOf('\n'):-1;E[i].textContent='';if(nl>0){const b=document.createElement('b');b.textContent=c.slice(0,nl);E[i].append(b,c.slice(nl))}else E[i].textContent=c;if(left>=0&&left<plain.length)E[i].append('_');left-=plain.length});return left<0};
  paint();if(!calm)ty=setInterval(()=>{k+=2;if(k%10===0)Sound.play([12,15,19][k/10%3],.018,'chip');if(!paint())clearInterval(ty)},28);
  root.done=()=>{k=1e4;paint();clearInterval(ty)};$('#bp',root).disabled=at===0;$('#bn',root).disabled=at+n>=P.length;const pc=$('.piece',lv);if(pc)pc.onclick=()=>{gone=true;give(pc)}}
 const turn=d=>{const n=wide()?2:1;if(at+d*n<0||at+d*n>=P.length)return;at+=d*n;Sound.play(d>0?7:3,.1);if(!calm)tome.animate([{transform:'scaleX(.985)'},{transform:'none'}],{duration:140,easing:'steps(2)'});show()};
 $('#bp',root).onclick=()=>turn(-1);$('#bn',root).onclick=()=>turn(1);lv.onclick=e=>{if(!e.target.closest('button'))root.done?.()};
 const key=e=>{if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)};addEventListener('keydown',key);let lw=innerWidth;const rs=()=>{if(innerWidth!==lw){lw=innerWidth;bind();show()}};addEventListener('resize',rs);
 bind();show();return ()=>{stop();clearInterval(ty);removeEventListener('keydown',key);removeEventListener('resize',rs)}
}};

// 2. Film: a paper theatre. The clapper opens the curtain and the film runs
WORLDS.film={mount(root,give){
 let val='';for(let i=0;i<12;i++)val+=`<path d="M${i*100} 0h100v34a50 44 0 0 1 -100 0Z" fill="${i%2?C.r:C.k}"/>`;
 const seats=Array.from({length:11},(_,i)=>`<path d="M${i*120-40} 160V72a48 46 0 0 1 96 0V160Z" fill="${i%2?'#35102b':C.d}"/>`).join('');
 const hills=(y,a,c,s)=>{let d=`M0 400`;for(let x=0;x<=1920;x+=16)d+=`L${x} ${(y-a*(Math.sin(x*.011+s*2)+.5*Math.sin(x*.023+s))).toFixed(1)}`;d+='L1920 400';return `<path d="${d}V400Z" fill="${c}"/>`};
 root.innerHTML=`<div class="wall"></div><svg class="film" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A short paper film: a red feather crosses the desert"><rect width="640" height="400" fill="${C.w}"/><g class="reel" opacity="0"><rect width="640" height="400" fill="#7d2a5c"/><circle class="moon" cx="470" cy="330" r="62" fill="${C.m}"/><g class="h1">${hills(280,40,C.p,1)}</g><g class="h2">${hills(318,34,C.r,2)}</g><g class="h3">${hills(362,22,C.d,0)}</g><g class="fly"><svg x="-60" y="-40" width="130" height="90" viewBox="80 180 420 290">${feather()}</svg></g></g><g class="count"><circle cx="320" cy="200" r="120" fill="none" stroke="${C.d}" stroke-width="6"/><circle cx="320" cy="200" r="100" fill="none" stroke="${C.d}" stroke-width="3"/><path d="M0 200H640M320 0V400" stroke="${C.d}" stroke-width="2"/><text x="320" y="242" text-anchor="middle" font-family="Rakkas" font-size="130" fill="${C.d}">3</text></g><text class="fin" x="320" y="215" text-anchor="middle" font-family="Rakkas" font-size="46" fill="${C.w}" opacity="0">The first film goes here</text></svg>
  <div class="cur l">${flute(C.r,C.k)}</div><div class="cur r">${flute(C.k,C.r)}</div><svg class="val" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true">${val}</svg><svg class="seats" viewBox="0 0 1200 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${seats}</svg>
  <button class="clap" aria-label="Snap the clapper to start the film"><svg viewBox="0 0 200 170" aria-hidden="true"><g class="arm"><path d="M10 52L186 18l6 26L16 78Z" fill="${C.w}"/><path d="M38 47l22 22 26-5-22-22ZM92 36l22 22 26-5-22-22ZM146 26l20 20 24-5-8-22Z" fill="${C.d}"/></g><path d="M12 78h180v84H12Z" fill="${C.t}"/><path d="M12 78h180v20H12Z" fill="${C.w}"/><path d="M34 78l20 20h26L60 78ZM88 78l20 20h26l-20-20ZM142 78l20 20h26l-20-20Z" fill="${C.d}"/><path d="M28 116h148v5H28ZM28 138h92v5H28Z" fill="${C.s}"/></svg></button>
  ${cap('Film','The house is full and the lights are waiting for you. Snap the clapper.')}<div class="drop"></div>`;
 const f=$('.film',root),q=s=>$(s,f);let stop=()=>{},run=0,tm=[];
 function roll(){if(run)return;run=1;Sound.play(-12,.3,'chip');$('.arm',root).classList.add('snap');root.classList.add('open');$('.clap',root).disabled=true;
  if(calm){q('.count').remove();q('.reel').setAttribute('opacity',1);q('.fin').setAttribute('opacity',1);return drop()}
  [2,1].forEach((n,i)=>tm.push(setTimeout(()=>{q('.count text').textContent=n;Sound.play(12,.08,'chip')},1900+i*750)));
  tm.push(setTimeout(()=>{q('.count').setAttribute('opacity',0);q('.reel').setAttribute('opacity',1);stop=loop(t=>{const u=Math.min(1,t/7);[['.h1',90],['.h2',190],['.h3',380]].forEach(([s,v])=>q(s).setAttribute('transform',`translate(${-u*v*2} 0)`));q('.moon').setAttribute('cy',330-u*230);q('.fly').setAttribute('transform',`translate(${120+u*300+Math.sin(t*1.3)*30} ${190+Math.sin(t*1.9)*46-u*20}) rotate(${Math.sin(t*1.9+1)*18})`);if(u>.8)q('.fin').setAttribute('opacity',(u-.8)*5)})},3400));tm.push(setTimeout(drop,10200))}
 function drop(){const d=$('.drop',root);if(d.firstChild)return;d.innerHTML=pieceBtn(1);const p=d.firstChild;if(!calm)p.animate([{transform:'translateY(-45vh) rotate(-160deg)'},{transform:'none'}],{duration:1500,easing:'cubic-bezier(.3,.4,.3,1)'});p.onclick=()=>give(p)}
 $('.clap',root).onclick=roll;root.solve=()=>{roll();drop()};return ()=>{stop();tm.forEach(clearTimeout)}
}};

// 3. Pictures: a darkroom under a red lamp. Touch a print and it develops
WORLDS.pictures={mount(root,give){
 const pic=[`<rect width="200" height="240" fill="#ffc9b8"/><circle cx="100" cy="120" r="46" fill="${C.m}"/><path d="M0 128H200V240H0Z" fill="${C.t}"/><path d="M70 128h60l-12 14h20l-26 16h18l-30 20-30-20h18l-26-16h20Z" fill="#ffd77a"/><path d="M20 196q20-14 40 0t40 0 40 0 40 0 40 0v44H20Z" fill="#0b6f72"/>`,
  `<rect width="200" height="240" fill="${C.s}"/><path d="M0 190C60 160 120 170 200 186V240H0Z" fill="${C.o}"/><path d="M96 214C104 170 98 130 112 92L122 94C112 134 118 172 112 214Z" fill="${C.d}"/>${[-100,-60,-20,22,62,102].map((a,i)=>`<path transform="translate(117 94) rotate(${a})" d="M0 0C-14-22-9-50 0-68C9-50 13-22 0 0Z" fill="${i%2?C.t:'#0b6f72'}"/>`).join('')}`,
  `<rect width="200" height="240" fill="${C.m}"/><path d="M0 240V120h52V84h40v156ZM150 240V60h50v180Z" fill="${C.r}"/><path d="M92 240v-90h58v90Z" fill="${C.k}"/><path d="M12 140h12v20H12ZM34 140h12v20H34ZM62 104h10v18H62ZM162 82h12v20h-12ZM182 82h12v20h-12ZM162 124h12v20h-12Z" fill="#ffd77a"/><path d="M60 84C100 110 130 90 172 60" stroke="${C.d}" stroke-width="2" fill="none"/>${[86,112,138].map((x,i)=>`<path d="M${x} ${[97,97,83][i]}l16-3 -2 26 -14 2Z" fill="${[C.w,C.t,C.p][i]}"/>`).join('')}`];
 root.innerHTML=`<svg class="lamp" viewBox="0 0 400 420" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path d="M200 70L-160 420H560Z" fill="#ff3d4d" opacity=".16"/><path d="M200 70L20 420H380Z" fill="#ff3d4d" opacity=".16"/><path d="M198 0h4v46h-4Z" fill="#14020a"/><path d="M160 72a40 34 0 0 1 80 0Z" fill="#14020a"/><path d="M178 72h44a22 18 0 0 1 -44 0Z" fill="#ff8f8f"/></svg>
  <div class="line">${pic.map((p,i)=>`<button class="print" style="--a:${[-3,2,-2][i]}deg" aria-label="Develop print ${i+1}"><i></i><svg viewBox="0 0 200 240" aria-hidden="true">${p}</svg></button>`).join('')}</div>
  <svg class="bench" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 60H1200V200H0Z" fill="#1c030d"/><path d="M330 18h540l-24 62H354Z" fill="#7a0f22"/><path d="M350 26h500l-12 34H362Z" fill="#c51d34"/><path d="M420 40q40-10 80 0t80 0 80 0 80 0" stroke="#ff8f8f" stroke-width="3" fill="none"/><path d="M160 60V-10h50v70ZM230 60V14h36v46Z" fill="#4a0a1c"/></svg>
  ${cap('Pictures','Three sheets of paper, still blank. Touch them and give them a second in the red light.')}<div class="drop"></div>`;
 let n=0;const dev=b=>{if(b.classList.contains('dev'))return;b.classList.add('dev');b.setAttribute('aria-label','Developed picture');Sound.play([7,12,15][n],.14,'bell');if(++n===3)later(()=>{const d=$('.drop',root);d.innerHTML=pieceBtn(2);d.firstChild.onclick=()=>give(d.firstChild)},1700)};
 $$('.print',root).forEach(b=>b.onclick=()=>dev(b));root.solve=()=>$$('.print',root).forEach(dev);return ()=>{}
}};

// 4. Music: birds on strings. Sweep across them to play
WORLDS.music={mount(root,give){
 const N=[-5,0,3,7,10,12,15],col=[C.d,C.k,C.r,'#c13f74',C.t,'#0b6f72',C.d];root.innerHTML=`<canvas class="full"></canvas><div class="pegs">${N.map((_,i)=>`<button aria-label="Pluck string ${i+1}"></button>`).join('')}</div>${cap('Music','Seven strings, and a bird on each one. Run your finger across them.')}<div class="drop"></div>`;
 const c=$('canvas',root),x=c.getContext('2d'),amp=N.map(()=>0),tt=N.map(()=>0),hop=N.map(()=>0),bx=[.72,.46,.84,.58,.34,.76,.52];let W,H,D,plays=0,py=null,T=0;
 const fit=()=>{D=Math.min(2,devicePixelRatio);W=root.clientWidth;H=root.clientHeight;c.width=W*D;c.height=H*D;draw(T)},Y=i=>H*(.4+i*.066);
 function pluck(i){amp[i]=1;tt[i]=T;hop[i]=1;Sound.play(N[i]+12,.26);if(calm)draw(T);if(++plays===9)out()}
 function out(){const d=$('.drop',root);if(d.firstChild)return;d.innerHTML=pieceBtn(3);const p=d.firstChild;if(!calm)p.animate([{transform:'translate(18vw,-40vh) rotate(120deg)'},{transform:'none'}],{duration:1400,easing:'cubic-bezier(.3,.4,.3,1)'});p.onclick=()=>give(p)}
 function draw(t){T=t;x.setTransform(D,0,0,D,0,0);x.fillStyle='#ffc247';x.fillRect(0,0,W,H);const r=Math.min(W,H)*.34;[['#ff9d3f',1.32],['#f4683a',1.0],['#ffe19a',.7]].forEach(([f,k])=>{x.fillStyle=f;x.beginPath();x.arc(W*.6,H*.55,r*k,0,7);x.fill()});
  x.fillStyle=C.p;x.beginPath();x.moveTo(0,H);x.lineTo(0,H*.86);for(let i=0;i<=8;i++)x.quadraticCurveTo(W*(i+.5)/8,H*(.86-(i%3)*.025),W*(i+1)/8,H*.87);x.lineTo(W,H);x.fill();
  N.forEach((_,i)=>{const e=calm?0:Math.exp(-(t-tt[i])*1.9)*amp[i],y=Y(i),a=e*24*Math.sin(t*46);x.strokeStyle=col[i];x.lineWidth=4.4-i*.42;x.beginPath();x.moveTo(-5,y);x.quadraticCurveTo(W*bx[i],y+a*2,W+5,y);x.stroke();
   const B=W*bx[i],h=calm?0:Math.max(0,Math.sin(Math.min(1,(t-tt[i])*1.7)*Math.PI))*hop[i]*46,s=Math.max(.6,Math.min(1,W/1100)),w=h>3?Math.sin(t*34)*.9:0;x.save();x.translate(B,y-2-h);x.scale(s*(i%2?-1:1),s);x.fillStyle=col[(i+3)%7];
   x.beginPath();x.moveTo(-34,-6);x.lineTo(-14,-16);x.bezierCurveTo(-10,-36,12,-40,20,-30);x.lineTo(32,-26);x.lineTo(21,-22);x.bezierCurveTo(20,-6,2,0,-8,-3);x.fill();x.fillStyle=C.w;x.beginPath();x.moveTo(-10,-18);x.quadraticCurveTo(4,-26+w*22,12,-16);x.quadraticCurveTo(0,-4,-10,-18);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(14,-28,2.6,0,7);x.fill();x.restore()})}
 const mv=e=>{const y=e.clientY;if(py!=null&&(e.pointerType==='mouse'||e.buttons))N.forEach((_,i)=>{const q=Y(i);if((py<q&&y>=q)||(py>q&&y<=q))pluck(i)});py=y};c.addEventListener('pointerdown',e=>{py=e.clientY;let b=0;N.forEach((_,i)=>{if(Math.abs(Y(i)-py)<Math.abs(Y(b)-py))b=i});pluck(b)});c.addEventListener('pointermove',mv);c.addEventListener('pointerleave',()=>py=null);
 $$('.pegs button',root).forEach((b,i)=>b.onclick=()=>pluck(i));fit();addEventListener('resize',fit);const stop=loop(draw);root.solve=()=>{N.forEach((_,i)=>later(()=>pluck(i),i*110));out()};return ()=>{stop();removeEventListener('resize',fit)}
}};

// 5. The shelf: one spine does not belong
WORLDS.shelf={mount(root,give){
 const R=rng(31),cs=[C.m,C.w,C.o,C.p,C.s,'#4fae7b','#ffd77a'];let red=false,id=0;const row=j=>{let h='',w=0;while(w<1500){const b=26+R()*34|0,tall=62+R()*34|0,isRed=!red&&j===1&&w>innerWidth*(innerWidth>760?.6:.42);if(isRed)red=true;id++;
   if(!isRed&&R()<.055){h+=`<svg class="thing" viewBox="0 0 90 100" aria-hidden="true">${R()<.5?`<path d="M24 100V72h42v28Z" fill="${C.o}"/>${[-50,-18,16,48].map(a=>`<path transform="translate(45 74) rotate(${a})" d="M0 0C-14-20-8-48 0-62C8-48 14-20 0 0Z" fill="#4fae7b"/>`).join('')}`:`<circle cx="45" cy="58" r="42" fill="${C.w}"/>${[0,2.1,4.2].map(a=>`<circle cx="${45+Math.cos(a)*22}" cy="${58+Math.sin(a)*22}" r="9" fill="${C.d}"/>`).join('')}`}</svg>`;w+=90;continue}
   h+=isRed?`<button class="spine red" style="width:52px;height:96%" aria-label="A red book, pushed half out"></button>`:`<button class="spine" style="width:${b}px;height:${tall}%;background:${cs[R()*cs.length|0]};--s:${20+R()*30|0}%" aria-label="Book ${id}"${id%5?' tabindex="-1"':''}></button>`;w+=isRed?52:b}return `<div class="row">${h}</div>`};
 root.innerHTML=`<div class="case">${[0,1,2].map(row).join('')}</div>${cap('The shelf','The books and films I go back to will stand here. One of them has been touched recently.')}<div class="drop"></div>`;
 const take=()=>{const b=$('.spine.red',root);if(b.classList.contains('out'))return;b.classList.add('out');Sound.play(12,.2,'bell');later(()=>{const d=$('.drop',root);d.innerHTML=pieceBtn(4);d.firstChild.onclick=()=>give(d.firstChild)},700)};
 $('.case',root).onclick=e=>{const b=e.target.closest('.spine');if(!b)return;if(b.classList.contains('red'))return take();Sound.play([0,3,7,10,12,15,19][Math.random()*7|0]+12,.1,'bell');b.classList.add('tip');setTimeout(()=>b.classList.remove('tip'),700)};root.solve=take;return ()=>{}
}};

// 6. Minecraft: put the feather back together on a crafting table
WORLDS.craft={mount(root,give,ctx){
 const tw=[['#63c08a','#b9552c','#8f3a1f'],['#ffd77a','#e08a1e','#b9650f']],stop=lowres(root,5,(x,w,h,t)=>{['#58b7d6','#86cfe0','#bfe0e2','#ffd9b8','#ffb39a'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,h*i*.15|0,w,h)});x.fillStyle='#fff1c4';x.fillRect(w*.74|0,h*.12|0,14,14);x.fillStyle='#fff';for(let i=0;i<5;i++){const X=((i*53+t*2.2)%(w+40))-30|0,Y=h*(.08+.07*(i%3))|0;x.fillRect(X,Y,22,4);x.fillRect(X+5,Y-3,11,3)}
   const s=14;for(let r=0;r*s/2<h*.45;r++)for(let i=-1;i<w/(s*2)+1;i++){const X=i*s*2+(r%2)*s,n=Math.sin(X*.045+1)+Math.sin(X*.021+r*.55),Y=(h*.63|0)+r*s/2-(n>.7?s:0)-(n>1.35?s:0);block(x,X,Y,s,(i*5+r*3)%13===0?tw[1]:tw[0])}});
 root.insertAdjacentHTML('beforeend',`<div class="mc"><div class="table"><h2>Crafting</h2><div class="bench2"><div class="grid" aria-label="Crafting grid">${'<i></i>'.repeat(9)}<img class="ghost" src="${GHOST}" alt=""><div class="put"></div></div><svg class="arrow" viewBox="0 0 11 8" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 3h6V1h1v1h1v1h1v1h1v1H9v1H8v1H7v1H6V6H0Z" fill="#8a5a5f"/></svg><div class="result"></div></div><p class="tip2"></p><div class="inv"></div></div></div>`);
 const inv=$('.inv',root),tip=$('.tip2',root),put=new Set();const say=()=>tip.textContent=put.size<6?(ctx.has.size<6?`You have ${ctx.has.size} of 6 pieces. The last one was under the table all along.`:'Place the pieces to make the feather whole.'):'It is whole again.';
 function place(k){if(put.has(k))return;put.add(k);Sound.play([0,3,7,10,12,15][put.size-1]+12,.16,'chip');$('.put',root).insertAdjacentHTML('beforeend',`<img src="${PLACED[k]}" alt="">`);const b=$(`[data-p="${k}"]`,inv);b.disabled=true;b.innerHTML='';say();if(put.size===6){const r=$('.result',root);r.innerHTML=`<button aria-label="Take the red feather"><img src="${FULL}" alt=""></button>`;r.firstChild.onclick=()=>ctx.finish();r.classList.add('ready');Sound.found();r.firstChild.focus({preventScroll:true})}}
 function fill(){inv.innerHTML=ORDER.map((_,k)=>ctx.has.has(k)?`<button data-p="${k}" aria-label="Place the piece from ${NAMES[ORDER[k]]}"><img src="${PIECE[k]}" alt=""></button>`:`<span></span>`).join('');$$('button',inv).forEach(b=>{const k=+b.dataset.p;if(put.has(k)){b.disabled=true;b.innerHTML=''}b.onclick=()=>place(k)});say()}
 ctx.has.add(5);ctx.bag();fill();root.solve=()=>ORDER.forEach((_,k)=>{ctx.has.add(k)});return stop
}};
