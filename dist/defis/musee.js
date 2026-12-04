// Le lien entre un défi et le musée. Ouvert seul, un défi marche normalement.
const dedans=parent!==window&&new URLSearchParams(location.search).has('musee')
window.MUSEE_LIEN={dedans,
  // prêt : la première image est là. Le musée répond avec le nom, le mode calme et les volumes.
  pret(suite){
    if(!dedans)return
    let parti=false;const go=d=>{if(!parti){parti=true;suite(d)}}
    addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data?.type==='start')go(e.data)})
    parent.postMessage({type:'ready'},location.origin);setTimeout(()=>go({}),1500)
  },
  fini(resultat){if(dedans)parent.postMessage({type:'complete',resultat},location.origin);else location.href='../../../index.html'}}
