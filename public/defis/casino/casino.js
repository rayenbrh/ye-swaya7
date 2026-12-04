// All in : une année manque dans la roue. Sa chance est de 0 %, jusqu'au bon geste.
window.DEFIS=window.DEFIS||{}
DEFIS.casino=({h,btn,M,visitor,calm},end,r)=>{
const Y=Array.from({length:21},(_,i)=>2006+i),ORDER=[2026,2013,2018,2009,2022,2015,2006,2019,2012,2025,2008,2017,2010,2021,2014,2007,2024,2011,2020,2023,2016],SEG=Math.PI*2/21,col=k=>ORDER[k]===2026?'vert':k%2?'rouge':'noir'
const C={
  2007:['Elle a regardé ce que tout le monde aurait essuyé.','Ce n’est pas une saleté. Regardez le tapis.','Une petite tache verte, sur le feutre. Touchez-la.'],
  2009:['Un mot sous un nom, et les amis répondent.','Votre étiquette a une ligne vide.','Écrivez ce que vous faites, sous votre nom.'],
  2010:['Ils avaient tout. Ils n’ont gardé qu’une chose.','Cinq jetons sur le tapis. C’est quatre de trop.','Retirez les jetons, jusqu’à n’en garder qu’un.'],
  2012:['On les avait achetées pour jouer. Elles ont appris à voir.','Elles vont par deux. Retournez les cartes.','Gardez visibles les deux cartes graphiques, et elles seules.']
}
let level,year,ok,spins,stage,bet,ang=0,ball=null,busy=false,seen=[],t0=0,timer
const cv=h('canvas',{width:1000,height:1000,class:'roue','aria-hidden':'true'}),g=cv.getContext('2d'),wheel=document.createElement('canvas');wheel.width=wheel.height=1000
function disc(){
  const w=wheel.getContext('2d');w.clearRect(0,0,1000,1000);w.save();w.translate(500,500)
  const ring=(r,c)=>{w.fillStyle=c;w.beginPath();w.arc(0,0,r,0,7);w.fill()},gr=(a,b,...q)=>{const k=w.createRadialGradient(0,0,a,0,0,b);q.forEach((c,i)=>k.addColorStop(i/(q.length-1),c));return k}
  ring(402,'#a8752f');ring(396,'#1b0f08')
  ORDER.forEach((y,k)=>{const a=k*SEG-Math.PI/2,miss=y===year;w.fillStyle=miss?(ok?'#ffbf69':'#030303'):{vert:'#17583f',rouge:'#86231c',noir:'#15161a'}[col(k)];w.beginPath();w.moveTo(0,0);w.arc(0,0,392,a-SEG/2,a+SEG/2);w.fill();w.strokeStyle='#c99a4b';w.lineWidth=3;w.stroke()
    if(!miss||ok){w.save();w.rotate(a+Math.PI/2);w.fillStyle=miss?'#2a1706':'#f1e6cf';w.font='34px Titre,serif';w.textAlign='center';w.fillText(y,0,-346);w.restore()}})
  w.strokeStyle='#c99a4b';w.lineWidth=4;w.beginPath();w.arc(0,0,318,0,7);w.stroke();ring(236,gr(40,236,'#7a4c29','#4a2a15','#24130a'));w.strokeStyle='#c99a4b';w.stroke()
  for(let k=0;k<8;k++){w.save();w.rotate(k*Math.PI/4);w.fillStyle='rgba(255,215,150,.10)';w.beginPath();w.moveTo(0,0);w.lineTo(-18,-232);w.lineTo(18,-232);w.fill();w.restore()}
  for(let k=0;k<4;k++){w.save();w.rotate(k*Math.PI/2);w.fillStyle='#d8a654';w.beginPath();w.roundRect(-7,-132,14,132,7);w.fill();w.beginPath();w.arc(0,-134,15,0,7);w.fill();w.restore()}
  ring(54,gr(4,54,'#fff0c4','#d29b45','#6d4517'));w.restore();table3d?.maj()
}
function draw(){
  g.clearRect(0,0,1000,1000);g.save();g.translate(500,500);let k=g.createRadialGradient(0,0,380,0,0,495);k.addColorStop(0,'#1a0e07');k.addColorStop(.35,'#5a351c');k.addColorStop(.75,'#8a5a33');k.addColorStop(1,'#2a160b');g.fillStyle=k;g.beginPath();g.arc(0,0,492,0,7);g.fill();g.strokeStyle='#d6a552';g.lineWidth=5;g.stroke()
  for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4+.2);g.fillStyle='#d9ab5e';g.beginPath();g.moveTo(0,-462);g.lineTo(9,-442);g.lineTo(0,-422);g.lineTo(-9,-442);g.fill();g.restore()}
  g.rotate(ang);g.drawImage(wheel,-500,-500)
  if(ball){const x=Math.cos(ball.a-Math.PI/2)*ball.r,y=Math.sin(ball.a-Math.PI/2)*ball.r;g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.arc(x+5,y+7,15,0,7);g.fill();k=g.createRadialGradient(x-5,y-5,1,x,y,16);k.addColorStop(0,'#fff');k.addColorStop(1,'#b9b2a4');g.fillStyle=k;g.beginPath();g.arc(x,y,15,0,7);g.fill()}
  g.restore()
}
// la table 3D de l'équipe (defis/roulette) ; la roue plate reste si elle ne vient pas
let table3d=null
const cv3=h('canvas',{class:'table3d','aria-hidden':'true'})
async function ouvrir3d(){
  if(location.protocol==='file:')return
  try{const m=await import('../roulette/table.js');await document.fonts?.load('34px Titre');if(!box.isConnected)return;table3d=m.creer(cv3,wheel,{calme:calm,tic:()=>SON.fx('tic')});table3d.maj();box.classList.add('en3d')}
  catch(e){console.info('Table 3D absente, roue plate :',e.message);cv3.remove()}
}
const said=h('p',{class:'dit','aria-live':'polite'}),clue=h('p',{class:'indice'}),odds=h('strong',{}),table=h('div',{class:'tapis'}),go=btn('Lancer la bille',()=>void spin(),'lnk fort'),bets=h('div',{class:'mises',role:'radiogroup','aria-label':'Votre pari'}),side=h('div',{class:'cote'}),box=h('div',{class:'plein casino'},cv3,h('div',{class:'roue-boite'},cv),side)
const setOdds=()=>{odds.textContent=ok?'100 %':'0 %';odds.className=ok?'plein-pot':''}
const hint=()=>clue.textContent=C[year][stage]
function done(){if(ok)return;ok=true;SON.fx('rendu');disc();draw();setOdds();said.textContent='Voilà. La chance, ça se prépare.';clue.textContent='Lancez la bille. Elle sait où aller.';table.querySelectorAll('.montre').forEach(e=>e.classList.remove('montre'));table.classList.add('trouve');go.focus()}
// la table : quatre gestes possibles, un seul compte ce soir
function lay(){
  const nom=visitor(),st=h('input',{maxLength:28,placeholder:'…',autocomplete:'off','aria-label':'La ligne sous votre nom',onchange:e=>{if(e.target.value.trim()){SON.fx('plume');year===2009?done():said.textContent=`« ${e.target.value.trim()} ». Je suis content pour vous.`}}})
  const stain=h('button',{type:'button',class:'tache','aria-label':'Une petite tache verte sur le tapis',onclick:()=>{SON.fx('verre');year===2007?done():said.textContent='Ne touchez pas, ça tache. Enfin, pas ce soir.'}})
  const chips=h('div',{class:'jetons','aria-label':'Cinq jetons'});let n=5;const chip=()=>h('button',{type:'button','aria-label':'Retirer ce jeton',onclick:e=>{if(n<=1){said.textContent='Gardez-en un. On ne sait jamais.';return}n--;SON.fx('pieces');e.currentTarget.remove();if(n===1)year===2010?done():said.textContent='Un seul jeton. Sobre. Ce n’est pas l’idée de ce soir.'}});chips.append(...Array.from({length:5},chip))
  const K=[['♥','Dame'],['▦','Carte graphique'],['♠','Sept'],['▦','Carte graphique'],['♦','Roi']],up=new Set(),cards=h('div',{class:'cartes','aria-label':'Cinq cartes retournées'});K.forEach(([s,t],k)=>cards.append(h('button',{type:'button','aria-pressed':'false','aria-label':`Carte ${k+1}, face cachée`,onclick:e=>{const b=e.currentTarget,o=!up.has(k);o?up.add(k):up.delete(k);b.className=o?'face':'';b.setAttribute('aria-pressed',o);b.setAttribute('aria-label',o?t:`Carte ${k+1}, face cachée`);b.replaceChildren(...(o?[h('b',{},s),h('span',{},t)]:[]));SON.fx('papier');if(up.size===2&&up.has(1)&&up.has(3))year===2012?done():said.textContent='Une belle paire. Pour une autre année.'}})))
  table.className='tapis';table.replaceChildren(h('label',{class:'nom'},h('span',{},nom),st),chips,cards,stain)
}
const target=()=>table.querySelector({2007:'.tache',2009:'.nom',2010:'.jetons',2012:'.cartes'}[year])
function help(){if(ok||level==='difficile'||stage>=2)return;stage++;hint();SON.fx('papier');if(stage===2&&level==='facile')target().classList.add('montre')}
async function spin(){
  if(busy)return;busy=true;go.disabled=true;spins++;box.scrollTo({top:0,behavior:calm?'auto':'smooth'});SON.fx('moteur')
  const pool=ORDER.map((y,k)=>k).filter(k=>ORDER[k]!==year),k=ok?ORDER.indexOf(year):pool[Math.floor(Math.random()*pool.length)],a1=k*SEG,a0=a1+Math.PI*2*(calm?1:7),w0=ang,D=calm?900:4600,s=performance.now();let tk=-1
  if(table3d)await table3d.lancer(ORDER[k]);else await new Promise(res=>{(function f(now){if(!box.isConnected)return res();const u=Math.min(1,(now-s)/D),e=1-(1-u)**3;ang=w0+e*4.2;const d=Math.max(0,(u-.62)/.38),b=d>0&&d<1?Math.abs(Math.sin(d*Math.PI*3.5))*(1-d)*46:0;ball={a:a0+(a1-a0)*e,r:438-(438-286)*Math.min(1,d*1.5)+b};const q=Math.floor(ball.a/SEG);if(q!==tk){tk=q;if(u<.97)SON.fx('tic')}draw();u<1?requestAnimationFrame(f):res()})(s)})
  if(!box.isConnected)return;const y=ORDER[k],c=col(k);SON.fx('bois');busy=false;go.disabled=false
  if(ok)return win()
  const won=bet&&(bet===c||bet===(y%2?'impair':'pair')),out=`${y}${c==='vert'?'':', '+c}`
  said.textContent=`${out}. `+(!bet?['Joli. Mais ce n’est pas elle.','La bille a sauté par-dessus le trou. Vous avez vu ?','Encore une année que tout le monde connaît.'][spins%3]:won?'Vous aviez raison. Ça ne change rien. C’est le principe.':'Perdu. Rassurez-vous, vous n’aviez rien misé.')
  if(level!=='difficile')help()
  const ia=await demanderIA('croupier',{level,spin:Math.min(999,spins),hintStage:level==='difficile'?0:Math.min(3,stage+1),lastBet:bet||null,outcome:`${y} ${c}`,actionDone:ok,clue:C[year][stage]});if(ia&&box.isConnected&&!ok&&!busy){said.textContent=ia.remark;if(ia.hint)clue.textContent=ia.hint}
}
function win(){
  clearInterval(timer);seen.push(year);SON.fx('cloche');const o=r.past.objects.find(o=>o.year===String(year)),left=Object.keys(C).map(Number).filter(y=>!seen.includes(y)),b=btn('Ouvrir la porte de 2046',()=>end('reussi'),'lnk fort')
  side.replaceChildren(h('div',{class:'gagne'},h('p',{class:'an'},year),h('h2',{},o.title),h('p',{class:'say'},o.text),h('p',{class:'aide'},`Sans votre geste, cette année n’avait aucune chance de sortir. Trouvée en ${spins} lancer${spins>1?'s':''}.`),h('div',{class:'row'},b,left.length>0&&btn('Chercher une autre année',()=>round(left)))));b.focus()
}
function round(pool=Object.keys(C).map(Number)){
  year=pool[Math.floor(Math.random()*pool.length)];ok=false;spins=0;stage=0;bet=null;ball=null;t0=performance.now();disc();draw();setOdds();hint();said.textContent='Une année manque dans la roue. Regardez le trou.'
  bets.replaceChildren(...['rouge','noir','pair','impair'].map(t=>h('label',{class:t},h('input',{type:'radio',name:'mise',onchange:()=>{bet=t;SON.fx('pieces')}}),t)));lay()
  side.replaceChildren(said,h('p',{class:'chance'},'Chance de tomber sur l’année cachée : ',odds),clue,table,h('div',{class:'row'},go,bets));go.disabled=false;go.focus({preventScroll:true});box.scrollTop=0
  clearInterval(timer);if(level==='facile')timer=setInterval(()=>{if(!box.isConnected)return clearInterval(timer);if(!busy)help()},22000)
}
const choose=l=>{level=l;SON.fx('pieces');round()}
year=2012;ok=false;disc();draw();document.fonts?.load('34px Titre').then(()=>{disc();draw()})
side.append(h('h2',{},'All in'),h('p',{class:'say'},'Une année a disparu de la roue. Le hasard ne la rendra pas tout seul. Trouvez le geste.'),h('div',{class:'opts'},[['facile','Facile','Le croupier vous aide si vous traînez'],['moyen','Moyen','L’indice s’éclaircit à chaque lancer'],['difficile','Difficile','Un indice. Débrouillez-vous']].map(([k,t,d])=>h('button',{type:'button',onclick:()=>choose(k)},t,h('small',{},d)))),h('p',{class:'aide'},'Aucun argent. Ici, la maison veut que vous gagniez.'))
setTimeout(ouvrir3d,0)
box._test={get en3d(){return!!table3d},get year(){return year},get ok(){return ok},table,done}
return box
}
