// An original score made in the browser. One slow tune travels the whole way; each world plays it on its own instrument.
const Sound=(()=>{let ac,out,wet,timer,next=0,step=0,on=false,world='gate';
 // D minor on the road, D major once the feather is whole
 const CH=[[0,3,7,10],[-4,0,3,8],[-2,2,5,10],[-5,0,3,7]],MAJ=[[0,4,7,11],[-3,0,4,9],[5,9,12,16],[-5,2,7,11]];
 const TUNE=[12,,15,14,12,,10,,7,,10,12,,,,,8,,12,10,8,,7,,3,,7,8,,,,,10,,14,12,10,,9,,5,,9,10,,,,,7,,10,8,7,,3,,2,,3,0,,,,];
 const W={gate:{t:.34,v:'soft',mel:0,bass:0},novel:{t:.3,v:'pluck',mel:1,bass:1},film:{t:.25,v:'reed',mel:1,bass:1,waltz:1},pictures:{t:.38,v:'soft',mel:.5,bass:1},music:{t:.3,v:'soft',mel:0,bass:1},shelf:{t:.28,v:'bell',mel:1,bass:0},craft:{t:.24,v:'chip',mel:1,bass:1},end:{t:.24,v:'pluck',mel:1,bass:1,maj:1}};
 const hz=n=>146.83*2**(n/12);
 function note(n,t,d,v,g){const o=ac.createOscillator(),e=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=v==='chip'?2600:v==='bell'?5000:v==='reed'?1500:1900;
  o.type={pluck:'triangle',reed:'sawtooth',soft:'sine',bell:'sine',chip:'square'}[v];o.frequency.value=hz(n)*(v==='bell'?2:1);const a=v==='soft'?.09:.012,G=g*({reed:.35,chip:.22,bell:.7}[v]||1);
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(G,t+a);e.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(f).connect(e).connect(out);o.start(t);o.stop(t+d+.05);
  if(v==='pluck'||v==='bell'){const q=ac.createOscillator(),h=ac.createGain();q.type='sine';q.frequency.value=o.frequency.value*(v==='bell'?2.76:2);h.gain.setValueAtTime(G*.3,t);h.gain.exponentialRampToValueAtTime(.0005,t+d*.35);q.connect(h).connect(out);q.start(t);q.stop(t+d*.4)}}
 function tick(){const w=W[world];while(next<ac.currentTime+.35){const s=step%64,bar=(s>>4),c=(w.maj?MAJ:CH)[bar],b=s%16;
   if(b===0)c.forEach((n,i)=>note(n,next,w.t*17,'soft',.035+(i?0:.02)));
   if(w.bass&&(w.waltz?b%6===0:b%8===0))note(c[0]-12,next,w.t*5,'soft',.11);
   if(b%4===2||w.waltz&&b%6===2)note(c[(b>>1)%4]+12,next,1.6,w.v==='reed'?'pluck':w.v,.045);
   const m=TUNE[s];if(m!=null&&(w.mel===1||w.mel&&s%4===0))note(m+(w.maj?({3:1,8:1,10:1,15:1}[m]||0):0),next,w.t*4.5,w.v,.12);
   next+=w.t;step++}}
 function boot(){if(ac)return;ac=new (window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=.9;const d=ac.createDelay(1),fb=ac.createGain();wet=ac.createGain();d.delayTime.value=.37;fb.gain.value=.34;wet.gain.value=.3;const lim=ac.createDynamicsCompressor();out.connect(lim);out.connect(d);d.connect(fb).connect(d);d.connect(wet).connect(lim);lim.connect(ac.destination)}
 return {get on(){return on},set(v){on=v;try{if(v){boot();ac.resume();next=ac.currentTime+.1;clearInterval(timer);timer=setInterval(tick,90)}else{clearInterval(timer);ac?.suspend()}}catch(e){on=false}},
  go(w){world=w},play(n,g=.2,v='pluck'){if(on&&ac)note(n,ac.currentTime+.01,1.9,v,g)},found(){[0,7,12,15,19].forEach((n,i)=>setTimeout(()=>this.play(n+12,.12,'bell'),i*85))}}})();
document.addEventListener('visibilitychange',()=>{if(Sound.on||Sound._p){if(document.hidden){Sound._p=Sound.on;Sound.set(false)}else if(Sound._p){Sound._p=false;Sound.set(true)}}});
