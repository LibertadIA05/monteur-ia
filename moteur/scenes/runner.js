// Lit le storyboard (JSON) et monte les chapitres : un titre, puis des blocs de blocs.js dans la zone haute.
// repere("phrase#1@+0.3") : temps d'une phrase dite (2e occurrence, décalée de 0,3 s).
function repere(ref){
  const m=/^(.*?)(?:#(\d+))?(?:@([+-]?\d+(?:\.\d+)?))?$/.exec(String(ref).trim());
  return T(m[1].trim(),+(m[2]||0))+(+(m[3]||0));
}
function monterStoryboard(sb){
  // Pictogrammes dessinés pour la vidéo (28/11/2026) : « icones » du storyboard, trait ardoise #1E293B (recoloré sur carte sombre).
  Object.entries(sb.icones||{}).forEach(([k,svg])=>{ICO[k]=(w=90)=>svg.replace('<svg',`<svg width="${w}" height="${w}"`)});
  depuis(0);window.BARRE_ACTIVE=false;window.CAPTURES=[];
  // Zone haute plus courte que l'ancienne (1150) : les blocs sont réduits (K), le titre un peu aussi.
  const K=TL.haut>=1150?1:TL.haut/1150;window.ZK=K;
  const chs=sb.chapitres,debuts=chs.map((ch,i)=>i===0?0:repere(ch.debut));
  chs.forEach((ch,i)=>{
    const a=debuts[i],b=i+1<chs.length?debuts[i+1]:TL.fin;
    if(ch.impact??i>0)chapitre(a);
    const taille=Math.round((ch.titre_taille||80)*(K<1?Math.max(K,.9):1)),h=`<h1 style="font-size:${taille}px">${titreHtml(ch.titre)}</h1>`;
    const h2=ch.titre_ensuite?`<h1 style="font-size:${taille}px;opacity:0">${titreHtml(ch.titre_ensuite.texte)}</h1>`:"";
    const s=scene(a,b,`<div class="titrebox">${h}${h2}</div><div class="zone"></div>`),zone=s.querySelector(".zone");
    if(K<1){s.style.paddingTop=Math.round(120*K)+'px';zone.style.transformOrigin='0 0';zone.style.transform=`scale(${K})`;zone.style.width=(936/K)+'px';zone.style.marginTop='30px'}
    const c={a,b,scene:s,zone,debut:a+.12,K,W:936/K,
      at:(ref,def)=>ref==null?def:repere(ref),
      show:(el,t,o)=>apparait(el,t,o||{}),
      clic:t=>EVENEMENTS.clics.push(t),
      anime:fn=>anime(t=>{if(t>=a&&t<b)fn(t)})};
    if(ch.titre_ensuite){const [t1,t2]=s.querySelectorAll(".titrebox h1"),tq=repere(ch.titre_ensuite.quand);
      c.anime(t=>{const q=doux((t-tq+.1)/.25);t1.style.opacity=1-q;t2.style.opacity=q;t2.style.transform=`translateY(${(1-q)*20}px)`})}
    (ch.blocs||[]).forEach(bp=>{
      const f=BLOCS[bp.bloc];if(!f)throw new Error("bloc inconnu : "+bp.bloc);
      const el=f(bp,c,zone),o=BLOC_OPT[bp.bloc]||{};
      if(el){el.classList.add("bloc");zone.append(el);
        if(!o.propre)c.show(el,c.at(bp.quand,c.debut),{dy:o.dy??30,echelle:o.echelle??.96,clic:!!bp.clic})}
    });
    if(ch.trou){const t=ch.trou;trou(t.de?repere(t.de):a-.05,repere(t.jusqua),{rx:t.rx,ry:t.ry,cx:t.cx})}
    if(window.BARRE_ACTIVE)s.style.paddingTop=Math.round(190*K)+"px";
  });
  if(sb.impact_fin!==false)chapitre(TL.fin);
  if(sb.calendrier_hook)calendrierHook(sb.calendrier_hook);
}
// Page de calendrier avec la date de la vidéo, posée sur le hook en plein écran (demande de Martin du 04/12/2026).
// Elle tombe en place à 0,12 s ; si « precedent » est donné, la page de la veille se détache et laisse la date du jour ;
// elle disparaît avec le hook (fin du premier moment plein écran, sinon à 4 s).
function calendrierHook(o){
  const page=(n,js)=>`<div class="page"><div class="mois">${o.mois}</div><div class="num">${n}</div><div class="js">${js||""}</div></div>`;
  const el=document.createElement("div");el.id="calhook";
  el.innerHTML=page(o.numero,o.jour_semaine)+(o.precedent?page(o.precedent,o.precedent_semaine).replace('class="page"','class="page veille"'):"")+'<div class="anneaux"><i></i><i></i></div>';
  document.body.insertBefore(el,$("#balai"));
  const p0=(TL.pleins||[]).find(([a])=>a<=.05),a=.12,b=p0?p0[1]:Math.min(4,TL.fin),veille=el.querySelector(".veille");
  anime(t=>{const vu=IMG(t)>=IMG(a)&&IMG(t)<IMG(b);el.style.display=vu?"block":"none";if(!vu)return;
    const p=bridage((t-a)/.5);el.style.opacity=doux(p/.4);el.style.transform=`translateY(${(1-doux(p))*-120}px) rotate(-5deg) scale(${.7+.3*rebond(p)})`;
    if(veille){const q=doux((t-a-.8)/.55);veille.style.opacity=1-q;veille.style.transform=`translate(${q*70}px,${q*420}px) rotate(${q*32}deg)`}})
}
// Images des captures d'écran : posées avant chaque rendu (async, rendre() reste synchrone).
async function chargerCaptures(t){
  for(const k of (window.CAPTURES||[])){
    if(t<k.a||t>=k.b)continue;
    let i=Math.floor((t-k.q0)*30);
    i=k.n>1?(k.boucle?((i%k.n)+k.n)%k.n:Math.min(Math.max(i,0),k.n-1)):0;
    const src=k.n>1?k.url+String(i+1).padStart(5,"0")+k.ext:k.url;
    if(k.img.dataset.s!==src){k.img.dataset.s=src;k.img.src=src;try{await k.img.decode()}catch(e){}}
  }
}
// Contrôle de débordement : pour chaque chapitre, tout est à l'écran juste avant sa fin ; on relève ce qui sort du cadre
// (bords à 20 px, bas de la zone haute à haut-40 px) ou de sa carte.
function visible(e,racine){for(let x=e;x&&x!==racine;x=x.parentElement){const cs=getComputedStyle(x);if(+cs.opacity<.05||cs.display==='none')return false}return true}
function verifierDebordements(){
  const rep=[];let n=0;
  for(const r of RENDUS){if(!r.scene)continue;n++;
    window.SANS_PLEIN=true;rendre(Math.max(r.a+.1,r.b-.25));
    for(const e of r.scene.querySelectorAll("*")){
      if(e.closest(".vue")&&!e.classList.contains("vue"))continue;
      if(!visible(e,r.scene))continue;
      const q=e.getBoundingClientRect();if(!q.width||!q.height)continue;
      const nom=((e.textContent||'').trim()||String(e.getAttribute('class')||e.tagName)).slice(0,28);
      if(q.right>1080-20||q.left<20)rep.push(`chapitre ${n} : « ${nom} » sort du cadre sur le côté (${Math.round(q.left)}–${Math.round(q.right)} px)`);
      else if(q.bottom>TL.haut-40&&!e.querySelector("*"))rep.push(`chapitre ${n} : « ${nom} » dépasse le bas de la zone haute (${Math.round(q.bottom)} px, limite ${TL.haut-40})`);
      const carte=e.parentElement&&e.parentElement.closest(".carte");
      if(carte&&!e.children.length&&e.textContent.trim()){const k=carte.getBoundingClientRect();
        if(q.right>k.right-8)rep.push(`chapitre ${n} : « ${nom} » déborde de sa carte (${Math.round(q.right-k.right)} px)`)}
    }
  }
  window.SANS_PLEIN=false;rendre(0);return [...new Set(rep)];
}
