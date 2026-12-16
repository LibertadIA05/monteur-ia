// Bibliothèque de blocs animés du Monteur IA. Chaque bloc = une fonction (p, c) -> élément posé dans la zone haute,
// sous le titre du chapitre. Dépend de moteur.html : apparait, anime, doux, rebond, T, EVENEMENTS, fixe.
// Schémas seulement : aucun logo, aucun nom de client, aucun faux compteur. Les textes viennent du storyboard.
const ICO = {
  cv: (w = 60, c = "#1E293B") => `<svg viewBox="0 0 48 60" width="${w}" height="${w * 1.25}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"><rect x="3" y="3" width="42" height="54" rx="6" fill="#fff"/><circle cx="16" cy="18" r="6"/><path d="M27 15h12M27 22h9M10 33h28M10 41h28M10 49h18" stroke-linecap="round" stroke="#CBD5E1"/></svg>`,
  sablier: (w = 90, c = "#1E293B") => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6h36M14 58h36"/><path d="M19 6v8c0 6 5 11 13 18c8-7 13-12 13-18V6"/><path d="M19 58v-8c0-6 5-11 13-18c8 7 13 12 13 18v8"/><path d="M24 54c2-5 5-8 8-9c3 1 6 4 8 9z" fill="#F6742B" stroke="#F6742B" stroke-width="2"/></svg>`,  // tracé refait le 26/11/2026 : l'ancien se croisait au milieu (torsade)
  tel: (w = 70) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="18" y="6" width="28" height="52" rx="6"/><path d="M28 50h8"/></svg>`,
  facture: (w = 70) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"><path d="M14 6h36v52l-6-4-6 4-6-4-6 4-6-4-6 4z" fill="#fff"/><path d="M22 20h20M22 28h20M22 36h12" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/></svg>`,
  planning: (w = 70) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"><rect x="8" y="12" width="48" height="44" rx="6" fill="#fff"/><path d="M8 24h48M20 6v12M44 6v12"/><path d="M16 32h8M28 32h8M16 42h8M40 42h8" stroke="#F6742B" stroke-width="5" stroke-linecap="round"/></svg>`,
  enveloppe: (w = 80) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"><rect x="6" y="14" width="52" height="36" rx="5" fill="#fff"/><path d="M6 18l26 18 26-18"/></svg>`,
  horloge: (w = 150) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke-linecap="round"><circle cx="32" cy="32" r="26" stroke="#1E293B" stroke-width="4" fill="#fff"/><path class="aig" d="M32 32V14" stroke="#F6742B" stroke-width="5" style="transform-origin:32px 32px"/><circle cx="32" cy="32" r="3.5" fill="#1E293B"/></svg>`,
  personne: (w = 56, c = "#1E293B") => `<svg viewBox="0 0 48 48" width="${w}" height="${w}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"><circle cx="24" cy="16" r="8"/><path d="M8 42c2-9 8-14 16-14s14 5 16 14"/></svg>`,
  equipe: (w = 56) => `<div style="display:flex;gap:4px">${ICO.personne(w)}${ICO.personne(w)}${ICO.personne(w)}</div>`,
  coche: (w = 48) => `<svg viewBox="0 0 48 48" width="${w}" height="${w}"><circle cx="24" cy="24" r="22" fill="#F6742B"/><path d="M14 25l7 7 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  doc: (w = 120) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"><path d="M14 6h26l12 12v40H14z" fill="#fff"/><path d="M40 6v12h12"/><path d="M22 30h22M22 38h22M22 46h14" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/></svg>`,
  plume: (w = 84) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M50 8C30 10 18 26 14 50l8-6c4-10 12-18 22-22"/><path d="M14 50l-4 6"/></svg>`,
  loupe: (w = 70) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="5" stroke-linecap="round"><circle cx="27" cy="27" r="16"/><path d="M39 39l15 15"/></svg>`,
  euro: (w = 60) => `<svg viewBox="0 0 48 48" width="${w}" height="${w}"><circle cx="24" cy="24" r="21" fill="#F6742B"/><text x="24" y="33" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="26" fill="#fff">€</text></svg>`,
  cloche: (w = 90) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 44V30a16 16 0 0 1 32 0v14l5 6H11z" fill="#fff"/><path d="M27 54a5 5 0 0 0 10 0"/><path d="M8 8l48 48" stroke="#F6742B" stroke-width="5"/></svg>`,
  outil: (w = 90) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"><rect x="6" y="10" width="52" height="38" rx="6" fill="#fff"/><path d="M22 58h20M32 48v10"/><path d="M14 22h20M14 30h28M14 38h14" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/></svg>`,
  assiette: (w = 110) => `<svg viewBox="3 6 42 38" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="25" r="11"/><circle cx="24" cy="25" r="6"/><path d="M6 10v8a3 3 0 0 0 3 3v19M9 10v8M12 10v8a3 3 0 0 1-3 3"/><path d="M42 40V10c-3 2-4 6-4 11h4"/></svg>`,
  maison: (w = 110) => `<svg viewBox="0 0 48 48" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22 24 7l18 15"/><path d="M11 18v23h26V18"/><path d="M20 41V29h8v12"/></svg>`,
  cadenas: (w = 110) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path class="anse" d="M20 28v-8a12 12 0 0 1 24 0v8"/><rect x="12" y="28" width="40" height="30" rx="6" fill="#fff"/><circle cx="32" cy="42" r="4" fill="#1E293B"/></svg>`,
  ondes: (w = 70) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#F6742B" stroke-width="4" stroke-linecap="round"><path class="o1" d="M14 22a24 24 0 0 0 0 20"/><path class="o1" d="M50 22a24 24 0 0 1 0 20"/><path class="o2" d="M6 14a36 36 0 0 0 0 36"/><path class="o2" d="M58 14a36 36 0 0 1 0 36"/></svg>`,
  calendrier: (w = 96) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="12" width="48" height="44" rx="6" fill="#fff"/><path d="M8 24h48M20 6v12M44 6v12"/></svg>`,
  epingle: (w = 50) => `<svg viewBox="0 0 48 64" width="${w}" height="${w * 4 / 3}"><path d="M24 4C14 4 6 12 6 22c0 14 18 36 18 36s18-22 18-36C42 12 34 4 24 4z" fill="#F6742B"/><circle cx="24" cy="22" r="7" fill="#fff"/></svg>`,
};
// Couleur imposée (carte sombre : c = "#fff") : le trait ardoise prend la couleur et les fonds blancs des icônes à trait deviennent transparents, pour toutes les icônes, même celles qui ne prennent pas c (26/11/2026 : 20 icônes sur 22 restaient invisibles sur fond sombre).
const icone = (nom, w, c) => { const f = ICO[nom]; if (!f) throw new Error("icône inconnue : " + nom); const s = f(w, c); if (!c) return s; const t = s.split("#1E293B").join(c); return t.includes(`stroke="${c}"`) ? t.split('fill="#fff"').join('fill="none"') : t; };  // icônes pleines (euro, épingle) inchangées
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Titre : *mot* passe en orange, | saute une ligne.
const titreHtml = s => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\|/g, "<br>");
const D = (html, css = "", cls = "") => { const d = document.createElement("div"); if (cls) d.className = cls; d.style.cssText = css; d.innerHTML = html; return d; };
const puceH = (txt, c = "var(--o)", fs = 32) => `<span style="display:inline-block;background:${c};color:#fff;border-radius:14px;padding:8px 20px;font:600 ${fs}px/1.2 Poppins">${txt}</span>`;
const numH = n => `<span class="bd" style="flex:none;width:72px;height:72px;border-radius:36px;background:var(--o);color:#fff;display:flex;align-items:center;justify-content:center;font:700 38px Poppins">${n}</span>`;
const ST_FLEX = "display:flex;flex-direction:column;align-items:center;justify-content:center";

const BLOCS = {};
// Options d'apparition du bloc entier (le runner l'applique) : { dy, echelle }.
const BLOC_OPT = { etapes: { propre: true }, pastille: { dy: 12, echelle: .6 }, capture: { dy: 40, echelle: .94 }, compteur: { dy: 40 }, telephone: { dy: 40 } };

BLOCS.vide = () => null;

BLOCS.pastille = (p) => { const d = D(puceH(esc(p.texte), p.fond === "a" ? "var(--a)" : "var(--o)", p.taille || 32)); d.style.alignSelf = "flex-start"; return d; };

// Liste à pastilles numérotées (ou coches) : les emplacements sont vides, chaque ligne s'écrit quand elle est dite.
BLOCS.liste = (p, c) => {
  const coche = p.style === "coche", q0 = c.at(p.quand, c.debut);
  const box = D("", "padding:22px 34px", "carte");
  p.items.forEach((it, i) => {
    const tt = c.at(it.quand), larg = Math.min(660, 17 * it.texte.length);
    const badge = coche ? `<span class="bd" style="flex:none;width:72px;height:72px;border-radius:36px;background:var(--l);display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 48 48" width="44" height="44"><path d="M12 25l8 8 16-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>` : numH(i + 1);
    const row = D(`${badge}<div style="position:relative;flex:1;height:56px"><i class="v" style="position:absolute;left:0;top:16px;width:${larg}px;height:24px;border-radius:12px;background:var(--f)"></i><div class="lab x" style="position:absolute;left:0;top:0;font-size:40px;line-height:56px;white-space:nowrap">${esc(it.texte)}</div></div>`, "display:flex;align-items:center;gap:24px;padding:20px 0");
    box.append(row);
    const x = row.querySelector(".x"), v = row.querySelector(".v"), bd = row.querySelector(".bd");
    c.show(row, q0 + .15 + i * .12, { dy: 16 }); c.clic(tt);
    c.anime(t => { const q = doux((t - tt) / .25); x.style.opacity = q; x.style.transform = `translateX(${(1 - q) * -20}px)`; v.style.opacity = 1 - q;
      bd.style.background = t >= tt ? "var(--o)" : "var(--l)"; const s = (t - tt) / .35; bd.style.transform = s > 0 && s < 1 ? `scale(${1 + .2 * Math.sin(Math.PI * s)})` : "none"; });
  });
  return box;
};

// Cartes qui s'empilent (ou en ligne) : icône, texte, sous-texte ; la carte peut sonner, tourner, être accentuée ou sombre.
BLOCS.cartes = (p, c) => {
  const ligne = p.dispo === "ligne", q0 = c.at(p.quand, c.debut);
  const w = D("", `display:flex;flex-direction:${ligne ? "row" : "column"};gap:22px`);
  p.items.forEach((it, i) => {
    const t = c.at(it.quand, q0 + i * .15), sombre = !!it.sombre;
    const card = D(`${it.icone ? `<div class="ic" style="flex:none">${icone(it.icone, 88, sombre ? "#fff" : undefined)}</div>` : ""}<div style="flex:1;min-width:0"><div class="lab" style="font-size:46px;${sombre ? "color:#fff" : ""}">${esc(it.texte)}</div>${it.soustexte ? `<div class="pet st" style="font-size:34px;${sombre ? "color:#94A3B8" : ""}">${esc(it.soustexte)}</div>` : ""}</div>`,
      `display:flex;align-items:center;gap:28px;padding:34px 40px;${ligne ? "flex:1;flex-direction:column;text-align:center;" : ""}${sombre ? "background:var(--a);" : ""}${it.accent ? "border:5px solid var(--o);" : ""}`, "carte");
    w.append(card);
    c.show(card, t, { dy: 20, echelle: it.accent ? .7 : .96 }); if (it.clic) c.clic(t);
    const ic = card.querySelector(".ic");
    if (it.sonne && ic) c.anime(tt => { ic.style.transform = tt >= t ? `rotate(${12 * Math.sin((tt - t) * 30) * Math.max(0, 1 - (tt - t) / 1.4)}deg)` : "none"; });
    if (it.tourne && ic) c.anime(tt => { ic.style.transform = `rotate(${180 * doux((tt - t - .4) / .5)}deg)`; });
    if (it.soustexte && it.soustexte_quand) c.show(card.querySelector(".st"), c.at(it.soustexte_quand), { dy: 12 });
  });
  return w;
};

// Compteur : un grand nombre qui monte jusqu'à sa valeur.
BLOCS.compteur = (p, c) => {
  const q0 = c.at(p.quand, c.debut), dur = p.duree || .9;
  const d = D(`${p.icone ? icone(p.icone, 110) : ""}<div class="n" style="font:700 170px/1 Poppins;color:var(--o)">0${esc(p.suffixe || "")}</div><div class="lab">${esc(p.legende)}</div>${p.soustexte ? `<div class="pet">${esc(p.soustexte)}</div>` : ""}`,
    `${ST_FLEX};gap:10px;padding:36px;text-align:center`, "carte");
  const n = d.querySelector(".n");
  c.anime(t => { n.textContent = Math.round(p.valeur * doux((t - q0 + .2) / dur)) + (p.suffixe || ""); });
  return d;
};

// Barre d'étapes (1, 2, 3…) : l'étape en cours s'orange, les faites se remplissent ; épingle « on en est là » optionnelle ;
// persistante : reste en haut de l'écran jusqu'à la fin.
BLOCS.etapes = (p, c) => {
  const n = p.etapes.length, ts = p.etapes.map(e => c.at(e.quand)), q0 = c.at(p.quand, ts[0] - .3);
  const row = D(p.etapes.map((e, i) => `<div class="et" style="flex:1;min-width:0;height:82px;border-radius:41px;border:4px solid var(--l);background:#fff;display:flex;align-items:center;justify-content:center;gap:10px;font:600 31px Poppins;color:var(--g);white-space:nowrap"><b style="font:700 31px Poppins">${i + 1}</b>${esc(e.texte)}</div>`).join(""), "display:flex;gap:14px;position:relative");
  const et = [...row.querySelectorAll(".et")];
  if (p.persistante) { const f = fixe(""); row.style.cssText += ";position:absolute;left:72px;right:72px;top:52px"; f.append(row); window.BARRE_ACTIVE = true; }
  c.show(row, q0, { dy: -30, clic: !!p.clic }); et.forEach((e, i) => apparait(e, q0 + .12 * i, { dy: -20, echelle: .8 }));
  ts.forEach((t, i) => i && c.clic(t));
  const anim = fn => p.persistante ? anime(fn) : c.anime(fn);
  anim(t => {
    et.forEach((e, i) => { const a = ts[i], b = i + 1 < n ? ts[i + 1] : 1e9, fait = t >= b, cour = t >= a && t < b;
      e.style.borderColor = fait || cour ? "var(--o)" : "var(--l)"; e.style.background = fait ? "var(--o)" : "#fff"; e.style.color = fait ? "#fff" : cour ? "var(--a)" : "var(--g)";
      if (cour) e.style.transform = `scale(${1 + .07 * rebond((t - a) / .35)})`; });
  });
  if (p.epingle && !p.persistante) {
    row.style.marginBottom = "70px";
    const pin = D(icone("epingle", 44), "position:absolute;top:92px;left:0;opacity:0");
    row.append(pin);
    c.anime(t => { let k = -1; ts.forEach((x, i) => { if (t >= x) k = i; }); if (k < 0) { pin.style.opacity = 0; return; }
      const ctr = i => et[i].offsetLeft + et[i].offsetWidth / 2, from = k ? ctr(k - 1) : ctr(0), x = from + (ctr(k) - from) * doux((t - ts[k]) / .4);
      pin.style.opacity = 1; pin.style.transform = `translateX(${x - 22}px)`; });
  }
  return p.persistante ? null : row;
};

// Téléphone qui sonne (il vibre, des ondes pulsent), avec une bulle de texte optionnelle.
BLOCS.telephone = (p, c) => {
  const q0 = c.at(p.quand, c.debut), s0 = c.at(p.sonne, q0), s1 = c.at(p.jusqua, c.b);
  const card = D(`<div class="ph" style="display:flex;align-items:center;transform:scale(1.5);margin:40px 0 30px">${ICO.tel(110)}${ICO.ondes(80)}</div>
    ${p.bulle ? `<div class="bu" style="background:var(--a);color:#fff;border-radius:28px 28px 28px 6px;padding:20px 34px;font:700 44px/1.15 Poppins">${esc(p.bulle)}</div>` : ""}
    ${p.legende ? `<div class="lab">${esc(p.legende)}</div>` : ""}`, `${ST_FLEX};gap:22px;padding:30px`, "carte");
  const ph = card.querySelector(".ph"), ondes = [...card.querySelectorAll(".o1,.o2")];
  c.anime(t => { const on = t >= s0 && t < s1; ondes.forEach((o, i) => o.style.opacity = on ? .35 + .65 * Math.abs(Math.sin((t - s0) * 4 + (i > 1 ? 1 : 0))) : .2);
    ph.firstElementChild.style.transform = on ? `rotate(${6 * Math.sin((t - s0) * 28)}deg)` : "none"; });
  c.clic(s0);
  const bu = card.querySelector(".bu"); if (bu) { const tb = c.at(p.bulle_quand, s0 + .5); apparait(bu, tb, { dy: 20, echelle: .7 }); c.clic(tb); }
  return card;
};

// Planning : une grille jours x lignes, des cases qui s'allument quand elles sont dites.
BLOCS.planning = (p, c) => {
  const cols = p.jours ? p.jours.length : 5, lignes = p.lignes || 3;
  const card = D(`${p.legende ? `<div class="lab" style="margin-bottom:14px">${esc(p.legende)}</div>` : ""}
    ${p.jours ? `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px;margin-bottom:10px">${p.jours.map(j => `<div class="pet" style="text-align:center;font-weight:600">${esc(j)}</div>`).join("")}</div>` : ""}
    <div class="gr" style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px">${Array.from({ length: cols * lignes }, () => `<i style="height:96px;border-radius:12px;background:var(--f)"></i>`).join("")}</div>`, "padding:28px 34px", "carte");
  const cases = [...card.querySelectorAll(".gr i")];
  p.cases.forEach(k => { const t = c.at(k.quand), e = cases[k.ligne * cols + k.col]; if (!e) return; k._t = t; k._e = e; });
  c.anime(t => cases.forEach(e => e.style.background = "var(--f)") || p.cases.forEach(k => { if (k._e && t >= k._t) k._e.style.background = k.accent ? "var(--o)" : "var(--l)"; }));
  p.cases.forEach((k, i) => { if (!i) c.clic(k._t); });
  return card;
};

// Calendrier : « defile » (un libellé qui roule, ex. une durée) ou « annee » (une rangée de mois qui se remplit).
BLOCS.calendrier = (p, c) => {
  const q0 = c.at(p.quand, c.debut);
  if (p.mode === "annee") {
    const n = p.mois || 12;
    const card = D(`<div style="display:grid;grid-template-columns:repeat(${n},1fr);gap:10px">${Array.from({ length: n }, () => `<div style="height:150px;border-radius:12px;background:var(--f);display:flex;align-items:flex-end;justify-content:center;padding-bottom:16px"><i class="mo" style="width:26px;height:26px;border-radius:13px;background:var(--o)"></i></div>`).join("")}</div>${p.legende ? `<div class="pet" style="margin-top:14px">${esc(p.legende)}</div>` : ""}`, "padding:28px 34px", "carte");
    const mo = [...card.querySelectorAll(".mo")], tp = c.at(p.points, q0); c.clic(tp);
    c.anime(t => mo.forEach((m, i) => m.style.transform = `scale(${doux((t - tp - i * .05) / .2)})`));
    return card;
  }
  if (!p.defile || !p.defile.length) throw new Error("calendrier (defile) : liste « defile » requise");
  const ts = p.defile.map(d => c.at(d.quand));
  const card = D(`${ICO.calendrier(96)}<div style="flex:1"><div class="win" style="position:relative;height:80px;overflow:hidden">${p.defile.map(d => `<div class="it" style="position:absolute;left:0;top:0;font:700 56px/80px Poppins;color:var(--o);white-space:nowrap;opacity:0">${esc(d.texte)}</div>`).join("")}</div>${p.legende ? `<div class="pet">${esc(p.legende)}</div>` : ""}</div>`, "display:flex;align-items:center;gap:28px;padding:20px 28px", "carte");
  const it = [...card.querySelectorAll(".it")];
  c.anime(t => it.forEach((e, i) => { const entre = doux((t - ts[i]) / .3), sort = i + 1 < ts.length ? doux((t - ts[i + 1]) / .3) : 0;
    e.style.opacity = t < ts[i] ? 0 : entre * (1 - sort); e.style.transform = `translateY(${(1 - entre) * 60 - sort * 60}px)`; }));
  ts.forEach(t => c.clic(t));
  return card;
};

// Cadenas : deux cartes reliées par un lien en pointillés ; le cadenas se pose sur le lien, puis s'ouvre et le lien devient plein.
BLOCS.cadenas = (p, c) => {
  const q0 = c.at(p.quand, c.debut), pose = c.at(p.pose, q0 + .2), ouvre = c.at(p.ouvre);
  const carte = o => `<div class="carte" style="width:320px;height:380px;${ST_FLEX};gap:12px;flex:none">${o.icone ? icone(o.icone, 90) : ""}<div class="lab" style="font-size:34px;text-align:center">${esc(o.texte)}</div></div>`;
  const pointille = "repeating-linear-gradient(90deg,var(--l) 0 18px,transparent 18px 30px)";
  const w = D(`<div style="display:flex;align-items:center">${carte(p.gauche)}<div class="lien" style="position:relative;flex:1;height:16px;background:${pointille}"><div class="cd" style="position:absolute;left:50%;top:50%;margin:-72px 0 0 -55px">${ICO.cadenas(110)}</div></div>${carte(p.droite)}</div>
    ${p.etiquette ? `<div class="et" style="margin-top:22px">${puceH(esc(p.etiquette.texte), p.etiquette.fond === "a" ? "var(--a)" : "var(--o)")}</div>` : ""}`);
  const cd = w.querySelector(".cd"), anse = w.querySelector(".anse"), lien = w.querySelector(".lien");
  apparait(cd, pose, { clic: true, echelle: .5 });
  c.anime(t => { anse.style.transform = `translateY(${-9 * doux((t - ouvre) / .3)}px)`; lien.style.background = t >= ouvre ? "var(--o)" : pointille; });
  c.clic(ouvre);
  if (p.etiquette) c.show(w.querySelector(".et"), c.at(p.etiquette.quand, pose + .3), { dy: 16, echelle: .8 });
  return w;
};

// Frise : une ligne avec des jalons ; un pion (icône) avance du départ à l'arrivée, puis peut quitter la ligne.
BLOCS.frise = (p, c) => {
  const q0 = c.at(p.quand, c.debut), dep = c.at(p.depart), arr = c.at(p.arrivee), sor = p.sortie ? c.at(p.sortie) : null, n = p.jalons.length;
  const X0 = 40, L = (c.W || 936) - 160;
  const card = D(`<div style="position:relative;height:330px"><div style="position:absolute;left:${X0}px;width:${L}px;top:170px;height:8px;border-radius:4px;background:var(--f)"></div><div class="bar" style="position:absolute;left:${X0}px;top:170px;height:8px;border-radius:4px;background:var(--o);width:0"></div>
    ${p.jalons.map((j, i) => `<div class="jl" style="position:absolute;left:${X0 + (i + 1) / (n + 1) * L}px;top:156px;width:0"><i class="tk" style="position:absolute;left:-3px;top:0;width:6px;height:36px;border-radius:3px;background:var(--l)"></i><span class="jt" style="position:absolute;left:0;top:50px;transform:translateX(-50%);font:600 32px Poppins;color:var(--g);white-space:nowrap">${esc(j.texte)}</span></div>`).join("")}
    <div class="pion" style="position:absolute;left:${X0 - 56}px;top:40px">${icone(p.pion || "cv", 112)}</div></div>`, "padding:34px 40px 20px", "carte");
  const pion = card.querySelector(".pion"), bar = card.querySelector(".bar"), jl = [...card.querySelectorAll(".jl")];
  c.anime(t => { const m = doux((t - dep - .2) / Math.max(arr + .6 - dep, .8)), q = sor ? doux((t - sor) / .5) : 0, x = m * L * .95 + q * 120;
    pion.style.transform = `translateX(${x}px) translateY(${q * -20}px)`; pion.style.opacity = 1 - q; bar.style.width = (m * L * .95) + "px";
    jl.forEach((j, i) => { const on = t >= dep && m * L * .95 >= (i + 1) / (n + 1) * L - 20; j.querySelector(".jt").style.color = on ? "var(--o)" : "var(--g)"; j.querySelector(".tk").style.background = on ? "var(--o)" : "var(--l)"; }); });
  if (sor) c.clic(sor);
  return card;
};

// Grille d'icônes qui tombent une à une jusqu'au repère, puis un supplément en orange.
BLOCS.grille_icones = (p, c) => {
  const cols = p.colonnes || 10, GW = (c.W || 936) - 68, nb = p.nombre, sup = p.supplement || 0, fin = c.at(p.jusqua), q0 = c.at(p.quand, c.debut), ts = c.at(p.supplement_quand, fin + .5);
  const card = D(`<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:22px 10px">${Array.from({ length: nb + sup }, (_, i) => `<div class="gi" style="display:flex;justify-content:center">${icone(p.icone || "cv", Math.floor((GW - (cols - 1) * 10) / cols * .8), i < nb ? "#1E293B" : "#F6742B")}</div>`).join("")}</div>`, "padding:30px 34px", "carte");
  const gi = [...card.querySelectorAll(".gi")];
  c.anime(t => gi.forEach((e, i) => { const t0 = i < nb ? q0 + .1 + i * (fin - q0 - .1) / nb : ts + (i - nb) * .3, q = doux((t - t0) / .22);
    e.style.opacity = t < t0 ? 0 : q; e.style.transform = `translateY(${(1 - q) * -40}px)`; }));
  if (sup) c.clic(ts);
  return card;
};

// Comparaison : deux cartes face à face ; la première est barrée, la seconde s'impose (accent orange).
BLOCS.comparaison = (p, c) => {
  const q0 = c.at(p.quand, c.debut), g = p.gauche, d = p.droite;
  const w = D(`<div class="carte cg" style="flex:1;height:540px;${ST_FLEX};gap:24px;position:relative">${g.icone ? icone(g.icone, 100) : ""}<div class="lab" style="font-size:58px;color:var(--g)">${esc(g.texte)}</div>${g.soustexte ? `<div class="pet st">${esc(g.soustexte)}</div>` : ""}<div class="bar" style="position:absolute;left:40px;top:42%;height:10px;width:0;background:var(--o);border-radius:5px"></div></div>
    <div class="carte cd" style="flex:1;height:540px;${ST_FLEX};gap:24px;border:5px solid var(--o)">${d.icone ? icone(d.icone, 150) : ""}<div class="lab" style="font-size:58px">${esc(d.texte)}</div></div>`, "display:flex;gap:30px");
  const cg = w.querySelector(".cg"), cd = w.querySelector(".cd"), bar = w.querySelector(".bar"), aig = w.querySelector(".aig");
  const tg = c.at(g.quand, q0), td = c.at(d.quand, tg + 1), tb = g.barre ? c.at(g.barre) : null;
  apparait(cg, tg, { dy: 30 }); apparait(cd, td, { clic: true, echelle: .7 });
  if (g.soustexte) apparait(w.querySelector(".st"), c.at(g.soustexte_quand, tg + .3), { dy: 12 });
  c.anime(t => { if (tb !== null) bar.style.width = (doux((t - tb) / .3) * (cg.offsetWidth - 80)) + "px"; if (aig) aig.style.transform = `rotate(${Math.max(0, t - td) * 240}deg)`; });
  return w;
};

// Flux : des éléments partent de la source, rétrécissent et disparaissent dans la cible, dont l'anneau se remplit.
BLOCS.flux = (p, c) => {
  const q0 = c.at(p.quand, c.debut), ts = p.elements.map(e => c.at(e.quand)), an = c.at(p.anneau, ts[0]), anf = c.at(p.anneau_fin, an + 1.4);
  const W = c.W || 936, cible = p.cible;
  const w = D(`<div class="carte" style="position:absolute;left:0;top:0;width:360px;height:480px;${ST_FLEX};gap:18px">${p.source.icone ? icone(p.source.icone, 120) : ""}<div class="lab">${esc(p.source.texte)}</div></div>
    <div class="carte" style="position:absolute;right:0;top:0;width:360px;height:480px;${ST_FLEX};gap:18px"><div style="position:relative;width:170px;height:170px;display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 170 170" width="170" height="170" style="position:absolute;inset:0"><circle cx="85" cy="85" r="76" fill="none" stroke="#F1F5F9" stroke-width="12"/><circle class="an" cx="85" cy="85" r="76" fill="none" stroke="#F6742B" stroke-width="12" stroke-linecap="round" transform="rotate(-90 85 85)" stroke-dasharray="478" stroke-dashoffset="478"/></svg>${cible.icone ? icone(cible.icone, 90) : ""}</div><div class="lab">${esc(cible.texte)}</div>${cible.soustexte ? `<div class="pet st">${esc(cible.soustexte)}</div>` : ""}</div>
    ${p.elements.map((e, i) => `<div class="carte chip" style="position:absolute;left:290px;top:${70 + i * 110}px;padding:16px 26px;font:600 30px Poppins;color:var(--a);white-space:nowrap;opacity:0">${esc(e.texte)}</div>`).join("")}`, "position:relative;height:480px");
  const chips = [...w.querySelectorAll(".chip")], ring = w.querySelector(".an");
  chips.forEach((d, i) => { const t0 = ts[i]; if (i === 0) c.clic(t0);
    c.anime(t => { const a = doux((t - t0) / .25), m = doux((t - t0 - .35) / .8), dx = W - 180 - 290 - d.offsetWidth / 2, dy = 150 - (70 + i * 110) - d.offsetHeight / 2;
      d.style.opacity = t < t0 ? 0 : a * (1 - doux((m - .7) / .3)); d.style.transform = `translate(${m * dx}px,${m * dy}px) scale(${1 - .6 * m})`; }); });
  c.anime(t => ring.style.strokeDashoffset = 478 * (1 - doux((t - an) / (anf - an))));
  if (cible.soustexte) { const s = w.querySelector(".st"); apparait(s, c.at(cible.soustexte_quand, anf), { dy: 20 }); c.clic(c.at(cible.soustexte_quand, anf)); }
  return w;
};

// Jauge : une barre qui monte puis s'arrête loin du bout (illustration, aucun chiffre).
BLOCS.jauge = (p, c) => {
  const q0 = c.at(p.quand, c.debut), tj = c.at(p.jauge_quand, q0 + .6), r = p.remplissage ?? .34;
  const card = D(`<div style="display:flex;align-items:center;gap:28px">${p.icone ? icone(p.icone, 110) : ""}<div style="flex:1"><div class="lab">${esc(p.titre)}</div>${p.pastille ? `<div class="pa" style="margin-top:12px">${puceH(esc(p.pastille.texte))}</div>` : ""}</div></div>
    <div class="jj" style="margin-top:40px"><div style="display:flex;justify-content:space-between" class="pet"><span>${esc(p.gauche || "")}</span><span style="color:var(--a);font-weight:600">${esc(p.droite || "")}</span></div>
    <div style="height:30px;border-radius:15px;background:var(--f);margin-top:14px;overflow:hidden"><div class="bj" style="height:100%;width:0;background:var(--o);border-radius:15px"></div></div></div>`, "padding:36px 40px", "carte");
  const bj = card.querySelector(".bj"); apparait(card.querySelector(".jj"), tj - .3, { dy: 16 });
  if (p.pastille) apparait(card.querySelector(".pa"), c.at(p.pastille.quand, q0 + .3), { clic: true, echelle: .6 });
  c.anime(t => bj.style.width = (r * 100 * doux((t - tj) / .8)) + "%");
  return card;
};

// Fiche : une fiche avec une rubrique dont les champs s'éclairent quand ils sont dits, et un tampon (ex. VIDE) à la fin.
BLOCS.fiche = (p, c) => {
  const q0 = c.at(p.quand, c.debut), ts = p.champs.map(x => c.at(x.quand));
  const card = D(`<div style="display:flex;align-items:center;gap:24px;padding:24px 36px;background:var(--f)">${ICO.personne(60, "#64748B")}<div style="flex:1"><div class="lab" style="font-size:36px">${esc(p.titre)}</div><div style="display:flex;gap:12px;margin-top:10px"><i style="width:180px;height:16px;border-radius:8px;background:var(--l)"></i><i style="width:120px;height:16px;border-radius:8px;background:var(--l)"></i></div></div>${p.etiquette ? `<div class="eti">${puceH(esc(p.etiquette.texte), "var(--a)", 26)}</div>` : ""}</div>
    <div class="zr" style="margin:24px 30px 28px;border:4px solid transparent;border-radius:20px;padding:18px 26px"><div class="lab" style="font-size:36px;margin-bottom:8px">${esc(p.rubrique)}</div>
    ${p.champs.map(x => `<div class="r" style="display:flex;align-items:center;justify-content:space-between;padding:14px 0;border-top:3px solid var(--f)"><div class="pet" style="color:var(--t)">${esc(x.texte)}</div><div class="bx" style="width:330px;height:48px;border:3px dashed var(--l);border-radius:10px"></div></div>`).join("")}</div>
    ${p.tampon ? `<div class="tp" style="position:absolute;right:50px;bottom:60px;border:8px solid var(--o);border-radius:18px;padding:6px 30px;font:700 80px/1.1 Poppins;color:var(--o);background:rgba(255,255,255,.88);opacity:0">${esc(p.tampon.texte)}</div>` : ""}`, "padding:0;overflow:hidden;position:relative", "carte");
  if (p.etiquette) c.show(card.querySelector(".eti"), c.at(p.etiquette.quand, q0 + .2), { echelle: .6 });
  const zr = card.querySelector(".zr"), tr = c.at(p.rubrique_quand, ts[0] - .2), rows = [...card.querySelectorAll(".r")]; c.clic(tr);
  c.anime(t => { zr.style.borderColor = t >= tr ? "var(--o)" : "transparent";
    rows.forEach((r, i) => { const on = t >= ts[i]; r.querySelector(".bx").style.borderColor = on ? "var(--o)" : "var(--l)"; r.querySelector(".pet").style.color = on ? "var(--a)" : "var(--t)"; }); });
  if (p.tampon) { const tt = c.at(p.tampon.quand), tp = card.querySelector(".tp"); c.clic(tt + .25);
    c.anime(t => { const q = bridage((t - tt - .25) / .25); tp.style.opacity = t < tt + .25 ? 0 : 1; tp.style.transform = `rotate(-8deg) scale(${t < tt + .25 ? 1.6 : 1.6 - .6 * rebond(q)})`; }); }
  return card;
};

// Capture : une capture d'écran (vidéo mp4 ou image) de NOS démos (données fictives) dans une carte blanche.
// Les images sont extraites par monter.py (p._url, p._n, p._w, p._h) ; chargerCaptures(t) pose l'image du bon instant.
BLOCS.capture = (p, c) => {
  const q0 = c.at(p.quand, c.debut), K = c.K || 1, maxW = Math.floor(936 / K) - 28, maxH = (p.hauteur || (TL.haut >= 1150 ? 760 : TL.haut - 420)) / K;
  const s = Math.min(maxW / p._w, maxH / p._h), dw = Math.round(p._w * s), dh = Math.round(p._h * s);
  const bandeau = p.bandeau ? (typeof p.bandeau === "string" ? p.bandeau : "Démo · données fictives") : "";
  const card = D(`${bandeau ? `<div class="bnd" style="align-self:flex-start;background:var(--a);color:#fff;border-radius:10px;padding:4px 16px;font:600 24px/1.4 Poppins;margin-bottom:12px">${esc(bandeau)}</div>` : ""}
    <div class="vue" style="width:${dw}px;height:${dh}px;overflow:hidden;border-radius:14px;position:relative;background:#F1F5F9"><img class="cap" style="position:absolute;left:0;top:0;width:${dw}px;height:${dh}px;transform-origin:0 0;display:block"></div>`,
    "padding:14px;align-self:center;display:flex;flex-direction:column;align-items:flex-start", "carte");
  const img = card.querySelector(".cap");
  (window.CAPTURES = window.CAPTURES || []).push({ img, a: c.a, b: c.b, q0, n: p._n, url: p._url, ext: p._ext, boucle: !!p.boucle });
  if (p.zoom) { const z = p.zoom, S = 1 / z.largeur, zq = c.at(z.quand, q0 + 1), zj = z.jusqua ? c.at(z.jusqua) : null; c.clic(zq);
    c.anime(t => { const g = doux((t - zq) / .8) * (zj === null ? 1 : 1 - doux((t - zj) / .6));
      img.style.transform = `translate(${-g * z.x * dw * S}px,${-g * z.y * dh * S}px) scale(${1 + (S - 1) * g})`; }); }
  return card;
};

// Porte de sortie : code JavaScript libre. Reçoit (c, zone, p) ; ajoute ses éléments à zone (ou à c.scene) et utilise
// c.show(el, t, opts), c.anime(fn), c.clic(t), c.at("phrase"), T(), ICO, icone(), D(), esc().
BLOCS.js = (p, c, zone) => { new Function("c", "zone", "p", p.code)(c, zone, p); return null; };
