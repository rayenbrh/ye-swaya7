// La page du défi All in : elle reçoit le nom, le mode calme et les volumes du musée, puis ouvre la table.
window.demanderIA=(()=>{let off=location.protocol==='file:';return async(task,input)=>{
  if(off)return null
  const c=new AbortController(),t=setTimeout(()=>c.abort(),9000)
  try{const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({task,input}),signal:c.signal});if(!r.ok){if(r.status!==502)off=true;return null}return await r.json()}
  catch(e){off=true;console.info('IA en ligne absente, règles locales :',e.message);return null}finally{clearTimeout(t)}
}})()
const ANNEES=[
 {
  "title": "La tache verte",
  "text": "Un soir de 2007, une institutrice classe des galaxies en ligne. Une tache verte n’entre dans aucune case. Elle porte son nom.",
  "year": "2007"
 },
 {
  "title": "Un statut, puis un message",
  "text": "Été 2009. Deux amis affichent un statut près de votre nom : « au sport ». L’iPhone reçoit les notifications. Les gens se répondent.",
  "year": "2009"
 },
 {
  "title": "L’appli que personne n’ouvrait",
  "text": "2010. Dans Burbn, on ne fait qu’une chose : partager une photo. Systrom et Krieger enlèvent le reste. Le 6 octobre, ça s’appelle Instagram.",
  "year": "2010"
 },
 {
  "title": "Deux cartes de jeu vidéo",
  "text": "Toronto, 2012. Deux cartes graphiques achetées pour jouer. Cinq jours de calcul, à la maison. AlexNet apprend à voir.",
  "year": "2012"
 }
]
function h(tag,p={},...kids){const e=document.createElement(tag);for(const k in p){const v=p[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else if(k==='style')e.style.cssText=v;else if(k in e&&k!=='list')e[k]=v;else e.setAttribute(k,v)}e.append(...kids.flat().filter(x=>x!=null&&x!==false));return e}
const btn=(t,fn,c='lnk')=>h('button',{type:'button',class:c,onclick:fn},t)
addEventListener('pointerdown',()=>SON.on(),{once:true});addEventListener('keydown',()=>SON.on(),{once:true})
MUSEE_LIEN.pret(d=>{
  for(const k of['voix','effets','ambiance'])if(d.volumes)SON.set(k,d.volumes[k])
  document.documentElement.classList.toggle('calm',!!d.calm)
  const jeu=DEFIS.casino({h,btn,calm:!!d.calm,visitor:()=>d.name||'Visiteur'},()=>MUSEE_LIEN.fini('reussi'),{past:{objects:ANNEES}})
  document.querySelector('.slot').append(jeu);window.casino=jeu;jeu.querySelector('button')?.focus()
})
