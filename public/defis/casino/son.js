// Tous les sons sont fabriqués ici. Trois volumes : voix, effets, ambiance.
window.SON=(()=>{
let c,nb,cur,amb=[];const bus={},vol={voix:.9,effets:.7,ambiance:.5}
const on=()=>{
  if(c){c.resume();return}
  const K=window.AudioContext||window.webkitAudioContext;if(!K)return
  c=new K();const lim=c.createDynamicsCompressor();lim.threshold.value=-10;lim.connect(c.destination)
  for(const k in vol){bus[k]=c.createGain();bus[k].gain.value=vol[k];bus[k].connect(lim)}
}
const noise=()=>{if(!nb){nb=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=c.createBufferSource();s.buffer=nb;s.loop=true;return s}
const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
const tone=(hz,{at=0,d=.5,v=.12,a=.01,type='sine',to}={})=>{const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+a+d);env(g,t,a,v,d);o.connect(g).connect(bus.effets);o.start(t);o.stop(t+a+d+.1)}
const hiss=(hz,{at=0,d=.2,v=.1,a=.005,q=1,to}={})=>{const t=c.currentTime+at,s=noise(),b=c.createBiquadFilter(),g=c.createGain();b.type='bandpass';b.frequency.setValueAtTime(hz,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+a+d);b.Q.value=q;env(g,t,a,v,d);s.connect(b).connect(g).connect(bus.effets);s.start(t,Math.random()*2);s.stop(t+a+d+.1)}
const rep=(n,gap,fn)=>{for(let i=0;i<n;i++)fn(i*gap*(1+Math.random()*.15),i)}
const FX={
  pas:()=>rep(3,.46,t=>{tone(78,{at:t,d:.12,v:.16,to:45});hiss(850,{at:t,d:.05,v:.05})}),
  horloge:i=>{hiss(i?1700:2300,{d:.03,v:.13,q:9});tone(i?410:520,{d:.04,v:.03})},
  tic:()=>hiss(3400,{d:.018,v:.11,q:7}),
  papier:()=>rep(4,.06,t=>hiss(2600+Math.random()*1800,{at:t,d:.09,v:.07})),
  imprimante:()=>rep(12,.085,t=>hiss(1500,{at:t,d:.05,v:.06,q:5})),
  tiroir:()=>{hiss(420,{d:.4,v:.14,a:.12});tone(105,{at:.44,d:.13,v:.2,to:60})},
  verre:()=>{tone(2093,{d:.9,v:.04});tone(3140,{d:.5,v:.022})},
  pieces:()=>rep(4,.08,t=>tone(2500+Math.random()*1100,{at:t,d:.16,v:.04,type:'triangle'})),
  moteur:()=>{hiss(170,{d:1,v:.2,a:.2,to:310});tone(90,{d:.1,v:.2,to:50})},
  ping:()=>tone(880,{d:.75,v:.07}),
  appel:()=>rep(2,.5,t=>{tone(523,{at:t,d:.17,v:.06});tone(659,{at:t+.15,d:.23,v:.06})}),
  vent:()=>hiss(390,{d:1.8,v:.11,a:.8}),
  clavier:()=>rep(9,.085,t=>hiss(2100,{at:t,d:.025,v:.11,q:3})),
  photo:()=>rep(3,.22,t=>{hiss(3000,{at:t,d:.03,v:.11});hiss(1400,{at:t+.055,d:.04,v:.08})}),
  echo:()=>rep(6,.2,(t,i)=>tone(330-i*16,{at:t,d:.23,v:.08/(i+1),type:'triangle'})),
  vagues:()=>hiss(480,{d:1.7,v:.16,a:.9}),
  bois:()=>tone(140,{d:.14,v:.22,to:70}),
  plume:()=>rep(6,.1,t=>hiss(4200,{at:t,d:.08,v:.03,a:.03})),
  cire:()=>{tone(86,{d:.2,v:.3,to:44});hiss(340,{d:.14,v:.12})},
  porte:()=>{tone(50,{d:1.8,v:.27,a:.3,to:37});hiss(230,{d:1.4,v:.08,a:.3})},
  glitch:()=>{rep(15,.085,t=>hiss(500+Math.random()*2400,{at:t,d:.04,v:.065}));tone(62,{d:2.2,v:.14,a:.5})},
  rendu:()=>[392,494,587,784].forEach((x,i)=>tone(x,{at:i*.13,d:1.8,v:.075})),
  cran:i=>tone(262*2**(i*2/12),{d:1.5,v:.1,a:.04}),
  spot:()=>{hiss(1800,{d:.025,v:.2});tone(100,{d:.1,v:.1})},
  cloche:()=>{tone(220,{d:5,v:.1});tone(528,{d:3.4,v:.035})}
}
const AMB={eau:[[260,.07,.11],[900,.013,.23]],hall:[[120,.06,.05],[420,.012,.09]],vie:[[300,.05,.07],[1500,.009,.3]],sante:[[190,.025,.04]],sante2:[[2700,.004,.15]],ia:[[95,.13,.02],[210,.05,.03]],climat:[[430,.065,.13],[200,.06,.09]],hasards:[[500,.013,.06]],bureau:[[160,.015,.04]]}
AMB.revele=AMB.bureau;AMB.fin=AMB.eau
// un vrai enregistrement dans sounds/ remplace le son fabriqué du même nom (liste : medias.js)
const files=new Set(window.MEDIAS?.sounds||[]),bufs=new Map()
const buffer=n=>{if(!bufs.has(n))bufs.set(n,fetch(`sounds/${n}.mp3`).then(r=>{if(!r.ok)throw new Error(`${n} : ${r.status}`);return r.arrayBuffer()}).then(b=>c.decodeAudioData(b)).catch(e=>{console.warn('Son illisible, remplacé :',e.message);files.delete(n);return null}));return bufs.get(n)}
const play=(b,{out,loop=false,v=1,rate=1})=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=loop;s.playbackRate.value=rate;g.gain.value=v;s.connect(g).connect(out);s.start();return{s,g}}
function fx(k,x){
  if(!c)return
  const n='fx-'+k;if(!files.has(n)){FX[k]?.(x);return}
  const t=c.currentTime;void buffer(n).then(b=>{if(!b)FX[k]?.(x);else if(c.currentTime-t<1.5)play(b,{out:bus.effets,rate:k==='cran'?2**((x||0)*2/12):1})})
}
let want=''
// les musiques passent devant les bruits de salle
const MUSIQUE={hall:1.3,revele:1.8,fin:1.8}
function ambiance(k){
  want=k;if(!c)return
  const t=c.currentTime;amb.forEach(a=>{a.g.gain.setTargetAtTime(0,t,.6);a.o?.stop(t+3.5);a.s.stop(t+3.5)});amb=[]
  const n='amb-'+k;if(files.has(n)){void buffer(n).then(b=>{if(want!==k)return;if(!b)return ambiance(k);const a=play(b,{out:bus.ambiance,loop:true,v:0});a.g.gain.setTargetAtTime(MUSIQUE[k]||1,c.currentTime,1.2);amb=[a]});return}
  amb=(AMB[k]||[]).map(([hz,v,r])=>{const s=noise(),b=c.createBiquadFilter(),g=c.createGain(),o=c.createOscillator(),m=c.createGain();b.type='lowpass';b.frequency.value=hz;g.gain.value=0;g.gain.setTargetAtTime(v*2,t,1.2);o.frequency.value=r;m.gain.value=v*.8;o.connect(m).connect(g.gain);o.start();s.connect(b).connect(g).connect(bus.ambiance);s.start();return{s,g,o}})
}
return{on,vol,ambiance,fx,set(k,v){vol[k]=v;if(c)bus[k].gain.setTargetAtTime(v,c.currentTime,.05);if(cur&&k==='voix')cur.volume=v},voice(id){cur?.pause();cur=new Audio(`voices/${id}.mp3`);cur.volume=vol.voix;return cur},hush(){cur?.pause();cur=null}}})()
