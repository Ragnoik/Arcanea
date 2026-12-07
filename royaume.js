// Arcanéa — rangs Baron à Roi-Mage : Alchimie, Domaine, Conseil, Renaissance astrale et Constellations.
// Chargé avant le script principal : il expose ses crochets dans window.ARCX ; le script principal expose window.ARC.
window.ARCX = (() => {
const A = () => window.ARC;
const fmt = x => A().fmt(x);
const now = () => Date.now();
function st() {
  const s = A().S;
  s.alc = s.alc || { found: [], inv: {}, slots: [], brews: 0 };
  s.dom = s.dom || { grid: Array(20).fill(null), built: 0, pick: null };
  s.dec = s.dec || { done: {}, next: 0 };
  s.buffs = s.buffs || {};
  s.dust = s.dust || 0; s.dustTotal = s.dustTotal || 0; s.cons = s.cons || []; s.rebirths = s.rebirths || 0;
  return s;
}
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Style ---------- */
const css = document.createElement('style');
css.textContent = `
.rx-h{margin:4px 4px 10px;color:var(--dim);font-size:14px}
.rx-h b{color:var(--gold)}
.rx-slots{display:flex;gap:10px;justify-content:center;margin:6px 0 12px}
.rx-slot{width:64px;height:64px;border-radius:50%;border:2px dashed var(--line);background:#0b0920;display:grid;place-items:center;font:700 22px "Cinzel",serif;color:#110e27;cursor:pointer}
.rx-ings{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-bottom:10px}
.rx-ing{min-height:64px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 12px/1.2 "Nunito Sans",sans-serif;cursor:pointer;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:4px}
.rx-dot{width:22px;height:22px;border-radius:50%;display:block}
.rx-row{display:flex;justify-content:center;gap:8px;margin-bottom:14px;flex-wrap:wrap}
.rx-rec{cursor:pointer}
.rx-form{margin-top:4px!important;color:var(--ink)!important;font-size:13px}
.rx-f{white-space:nowrap;display:inline-flex;align-items:center;gap:4px}
.rx-sm{width:12px;height:12px}
.rx-say{text-align:center;color:var(--ink);font-style:italic;margin:0 8px 12px;min-height:1.4em}
.rx-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:4px 0 12px}
.rx-tile{aspect-ratio:1;border-radius:10px;border:1px solid var(--line);background:#16320f55;display:grid;place-items:center;cursor:pointer;color:#110e27;font:700 18px "Cinzel",serif;padding:0}
.rx-tile.sel{outline:2px solid var(--gold)}
.rx-pal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.rx-pal .item{grid-template-columns:36px 1fr;margin:0}
.rx-pal .item.on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}
.rx-pal .sig{width:36px;height:36px;font-size:15px}
.panel.rx-full{position:fixed;inset:0;z-index:7;margin:0;border-radius:0;border:0;max-height:none;padding-top:env(safe-area-inset-top);background:#0b0920}
.rx-full .list{max-height:none}
.rx-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 2px 10px}
.rx-top b{font:700 20px "Cinzel",serif;color:var(--ether)}
.rx-dec{padding:14px;background:var(--card);border:1px solid var(--gold);border-radius:14px;margin-bottom:10px}
.rx-dec h3{margin:0 0 4px;font:700 17px "Cinzel",serif;color:var(--gold)}
.rx-dec p{margin:0 0 12px}
.rx-dec .btn{width:100%;margin-bottom:8px;height:auto;padding:10px 12px;text-align:left}
.rx-dec .btn small{display:block;font-weight:400;color:var(--dim)}
.rx-list{font-size:14px;color:var(--dim);margin:0 4px}
.rx-list li{margin-bottom:4px}
`;
document.head.appendChild(css);

/* ---------- Alchimie (Baron) ---------- */
const ING = [
  ['mandragore', 'Mandragore', '#8fd18a'], ['plume', 'Plume de wyverne', '#9fb3ff'],
  ['poudre', 'Poudre de luciole', '#b9f3ff'], ['sel', 'Sel runique', '#e6e0ff'], ['larme', 'Larme de lune', '#5ad1f0']];
const REC = [
  { id: 'vigueur', k: 'mandragore+mandragore+sel', cd: 5, n: 'Élixir de vigueur', d: 'Production ×3 pendant 2 minutes', h: 'Une racine qui donne envie de travailler.' },
  { id: 'foudre', k: 'plume+poudre+poudre', cd: 3, n: 'Philtre de foudre', d: 'Toucher ×10 pendant 60 secondes', h: 'Ça crépite au bout des doigts.' },
  { id: 'etoile', k: 'larme+larme+larme', cd: 10, n: "Larme d'étoile", d: '10 minutes de production d’un coup', h: 'Pleurer trois fois de suite, ça soulage.' },
  { id: 'voyageur', k: 'larme+plume+sel', cd: 10, n: 'Onguent du voyageur', d: "L'expédition en cours rentre aussitôt", h: 'Pour des pieds qui volent.' },
  { id: 'cometes', k: 'larme+mandragore+poudre', cd: 5, n: 'Appel des comètes', d: 'Trois comètes traversent le ciel', h: 'Les lucioles adorent la lune.' },
  { id: 'relique', k: 'plume+sel+sel', cd: 15, n: 'Sceau des anciens', d: '+2 reliques', h: 'Le sel conserve tout, même le passé.' }];
const keyOf = a => [...a].sort().join('+');
function brewCost() { return Math.max(1e5, A().prod() * 60) * decAlc() * consAlc(); }
let say = '';
function renderAlc() {
  const s = st(), sl = s.alc.slots;
  const slots = [0, 1, 2].map(i => { const g = ING.find(x => x[0] === sl[i]); return `<button class="rx-slot" data-rx="unslot" data-i="${i}" style="${g ? `background:${g[2]};border-style:solid` : ''}" aria-label="${g ? esc(g[1]) : 'Emplacement vide'}">${g ? g[1][0] : ''}</button>`; }).join('');
  const ings = ING.map(g => `<button class="rx-ing" data-rx="ing" data-g="${g[0]}"><span class="rx-dot" style="background:${g[2]}"></span>${g[1]}</button>`).join('');
  const c = brewCost();
  const book = REC.map(r => { const f = s.alc.found.includes(r.id), q = s.alc.inv[r.id] || 0;
    const formula = f ? r.k.split('+').map(i => { const g = ING.find(x => x[0] === i); return `<span class="rx-f"><span class="rx-dot rx-sm" style="background:${g[2]}"></span>${g[1]}</span>`; }).join(' + ') : '';
    return `<div class="item${f ? ' rx-rec' : ''}" ${f ? `data-rx="prep" data-r="${r.id}"` : ''} style="${f ? '' : 'cursor:default;opacity:.6'}"><span class="sig" style="background:${f ? '#f2c66d' : '#3a3172'};color:${f ? '#110e27' : '#a9a1d6'}">${f ? '⚗' : '?'}</span><span><h3>${f ? r.n : 'Recette inconnue'}</h3><p>${f ? r.d + ' · digestion ' + r.cd + ' min' : r.h}</p>${f ? `<p class="rx-form">${formula}</p>` : ''}</span>${f ? (() => { const w = ((s.alc.cd || {})[r.id] || 0) - now(); return w > 0 ? `<button class="btn" disabled data-rxcd="${r.id}">${Math.ceil(w / 60000)} min</button>` : `<button class="btn" data-rx="drink" data-r="${r.id}" ${q ? '' : 'disabled'}>Boire (${q})</button>`; })() : '<span></span>'}</div>`; }).join('');
  return `<p class="rx-h">Choisis trois ingrédients, puis brasse. Touche une recette connue pour remettre ses ingrédients dans le chaudron. Après avoir bu un élixir, il faut le digérer avant d’en reboire. Chaque brassage coûte <b>${fmt(c)}</b> Éther. Recettes trouvées : <b>${s.alc.found.length}/${REC.length}</b>.</p>
  <div class="rx-slots">${slots}</div><div class="rx-ings">${ings}</div>
  <div class="rx-row"><button class="btn" data-rx="brew" ${sl.length === 3 && s.ether >= c ? '' : 'disabled'}>Brasser</button></div>
  <p class="rx-say">${esc(say)}</p>${book}`;
}
function brew() {
  const s = st(), c = brewCost(); if (s.alc.slots.length < 3 || s.ether < c) return;
  s.ether -= c; s.alc.brews++;
  const k = keyOf(s.alc.slots), r = REC.find(x => x.k === k);
  if (r) {
    s.alc.inv[r.id] = (s.alc.inv[r.id] || 0) + 1;
    if (!s.alc.found.includes(r.id)) { s.alc.found.push(r.id); A().toast('Recette découverte !', r.n); A().story('recette'); say = 'Une odeur inoubliable : ' + r.n + ' !'; }
    else say = 'Une fiole de ' + r.n + ' de plus.';
  } else {
    let best = 0; REC.filter(x => !s.alc.found.includes(x.id)).forEach(x => { const a = x.k.split('+'), b = [...s.alc.slots]; let m = 0; a.forEach(i => { const j = b.indexOf(i); if (j > -1) { m++; b.splice(j, 1); } }); best = Math.max(best, m); });
    say = ['Une soupe tiède. Hulda la trouve « pas mal ».', 'Le chaudron frémit : un ingrédient semble juste.', 'Ça bouillonne fort : deux ingrédients sur trois semblent justes !'][best] || 'Rien ne se passe.';
  }
  s.alc.slots = [];
}
function drink(id) {
  const s = st(); if (!s.alc.inv[id]) return; const t = now(); s.alc.cd = s.alc.cd || {};
  if ((s.alc.cd[id] || 0) > t) return;
  s.alc.inv[id]--; s.alc.cd[id] = t + REC.find(r => r.id === id).cd * 60000;
  if (id === 'vigueur') s.buffs.vigueur = t + 120000;
  if (id === 'foudre') s.buffs.foudre = t + 60000;
  if (id === 'etoile') A().gain(A().prod() * 600);
  if (id === 'voyageur') { if (s.exp) s.exp.end = t; }
  if (id === 'cometes') { A().spawnComet(); setTimeout(() => A().spawnComet(), 1500); setTimeout(() => A().spawnComet(), 3000); }
  if (id === 'relique') s.relics += 2;
  A().toast(REC.find(r => r.id === id).n, REC.find(r => r.id === id).d);
}

/* ---------- Domaine (Comte) ---------- */
const BLD = [
  { id: 'ferme', n: 'Ferme', l: 'F', col: '#c9a25a', d: '+4 % de production, +3 % par moulin voisin' },
  { id: 'moulin', n: 'Moulin', l: 'M', col: '#e6e0ff', d: '+2 % de production, +3 % par ferme voisine' },
  { id: 'maison', n: 'Maisons', l: 'H', col: '#e0846b', d: '+2 % de production, +2 % par maison voisine' },
  { id: 'biblio', n: 'Bibliothèque', l: 'B', col: '#c79bff', d: 'Toucher +30 %, +30 % si une tour est voisine' },
  { id: 'tour', n: 'Tour de guet', l: 'T', col: '#9fb3ff', d: 'Comètes 12 % plus fréquentes' },
  { id: 'temple', n: 'Temple des étoiles', l: 'E', col: '#f2c66d', d: '+3 % de production par bâtiment voisin' }];
const nb = i => { const r = Math.floor(i / 5), c = i % 5, o = []; if (r > 0) o.push(i - 5); if (r < 3) o.push(i + 5); if (c > 0) o.push(i - 1); if (c < 4) o.push(i + 1); return o; };
function domStats() {
  const g = st().dom.grid; let p = 0, t = 0, cm = 1;
  g.forEach((b, i) => { if (!b) return; const n = nb(i).map(j => g[j]);
    const cnt = id => n.filter(x => x === id).length;
    if (b === 'ferme') p += 4 + 3 * cnt('moulin');
    if (b === 'moulin') p += 2 + 3 * cnt('ferme');
    if (b === 'maison') p += 2 + 2 * cnt('maison');
    if (b === 'biblio') t += 30 + (cnt('tour') ? 30 : 0);
    if (b === 'tour') cm *= .88;
    if (b === 'temple') p += 3 * n.filter(Boolean).length; });
  return { p, t, cm: Math.max(.35, cm) };
}
const bldCost = () => 1e8 * 1.6 ** st().dom.built * (has('batisseur') ? .5 : 1);
function renderDom() {
  const s = st(), d = s.dom, ds = domStats(), c = bldCost();
  const grid = d.grid.map((b, i) => { const B = BLD.find(x => x.id === b); return `<button class="rx-tile" data-rx="tile" data-i="${i}" style="${B ? `background:${B.col}` : ''}" aria-label="${B ? B.n : 'Terrain libre'}">${B ? B.l : ''}</button>`; }).join('');
  const pal = BLD.map(b => `<button class="item${d.pick === b.id ? ' on' : ''}" data-rx="pick" data-b="${b.id}"><span class="sig" style="background:${b.col}">${b.l}</span><span><h3>${b.n}</h3><p>${b.d}</p></span></button>`).join('');
  return `<div class="rx-top"><button class="btn" data-rx="close">← Retour au cristal</button><b data-rxe="1">${fmt(s.ether)}</b></div><p class="rx-h">Choisis un bâtiment, puis touche un terrain libre. Prochain bâtiment : <b>${fmt(c)}</b> Éther. Bonus du domaine : <b>+${Math.round(ds.p)} %</b> de production, <b>+${ds.t} %</b> au toucher.</p>
  <div class="rx-grid">${grid}</div><div class="rx-pal">${pal}</div>
  <p class="rx-h" style="margin-top:12px">Le voisinage compte : place les moulins contre les fermes, les maisons ensemble, la bibliothèque près d'une tour.</p>`;
}
function tile(i) {
  const s = st(), d = s.dom; if (d.grid[i] || !d.pick) return;
  const c = bldCost(); if (s.ether < c) { A().toast('Pas assez d’Éther', 'Il faut ' + fmt(c) + ' Éther.'); return; }
  s.ether -= c; d.grid[i] = d.pick; d.built++;
  if (d.built === 1) A().story('premierbatiment');
}

/* ---------- Conseil (Duc) ---------- */
const DEC = [
  { id: 'fete', w: 'hu', n: 'La fête des moissons', q: "Le peuple réclame une fête. Les greniers, eux, réclament du grain.", o: [['Organiser la fête', 'Production +15 %', { p: 15 }], ['Remplir les greniers', 'Toucher +50 %', { t: 50 }]] },
  { id: 'routes', w: 'ga', n: 'Les routes du royaume', q: "Nos héros perdent des jours dans la boue. Que faisons-nous ?", o: [['Paver les routes', 'Expéditions 25 % plus courtes', { e: .75 }], ['Recruter des éclaireurs', '+3 reliques tout de suite', { r: 3 }]] },
  { id: 'academie', w: 'or', n: "L'académie de magie", q: "Une académie, quelle idée magnifique ! Pour tout le monde… ou pour les mages ?", o: [['Ouverte au peuple', 'Production +10 %', { p: 10 }], ['Réservée aux mages', 'Alchimie 50 % moins chère', { a: .5 }]] },
  { id: 'lanternes', w: 'pip', n: 'La nuit des lucioles', q: "Les lucioles veulent une nuit rien qu'à elles ! S'il te plaît !", o: [['Allumer des lanternes partout', 'Comètes 20 % plus fréquentes', { c: .8 }], ['Éteindre tout pour elles', 'Production +8 %', { p: 8 }]] },
  { id: 'tournoi', w: 'ga', n: 'Le grand tournoi', q: "Un tournoi attirerait les meilleurs chevaliers du pays.", o: [['Organiser le tournoi', 'Toucher +100 %', { t: 100 }], ['Entraîner la garde', 'Expéditions 25 % plus courtes', { e: .75 }]] },
  { id: 'impots', w: 'hu', n: 'Les impôts', q: "Les gens paient en navets. J'ai trop de navets. Personne n'a besoin d'autant de navets.", o: [['Baisser les impôts', 'Production +12 %', { p: 12 }], ['Échanger les navets', '+2 reliques tout de suite', { r: 2 }]] },
  { id: 'plumenoire', w: 'ly', n: 'La plume noire', q: "La plume du Mange-Étoiles est toujours là. Elle me glace.", o: [["La brûler dans l'éther", 'Production +20 %', { p: 20 }], ["L'étudier en secret", '+5 reliques tout de suite', { r: 5 }]] }];
const DEC_DELAY = 180000;
function decEff(k, base, op) { const d = st().dec.done; let v = base; DEC.forEach(x => { const i = d[x.id]; if (i === undefined) return; const e = x.o[i][2]; if (e[k] !== undefined) v = op(v, e[k]); }); return v; }
const decP = () => decEff('p', 0, (a, b) => a + b), decT = () => decEff('t', 0, (a, b) => a + b);
const decE = () => decEff('e', 1, (a, b) => a * b), decC = () => decEff('c', 1, (a, b) => a * b), decAlc = () => decEff('a', 1, (a, b) => a * b);
const curDec = () => DEC.find(x => st().dec.done[x.id] === undefined);
function renderCon() {
  const s = st(), d = curDec(), wait = s.dec.next - now();
  const past = DEC.filter(x => s.dec.done[x.id] !== undefined).map(x => `<li><b style="color:var(--ink)">${x.n}</b> : ${x.o[s.dec.done[x.id]][0]} (${x.o[s.dec.done[x.id]][1]})</li>`).join('');
  let top;
  if (!d) top = '<p class="empty">Le Conseil n’a plus rien à proposer pour l’instant. Le royaume tourne rond.</p>';
  else if (wait > 0) top = `<p class="empty">Le Conseil se réunira de nouveau dans <b data-rxw="1">${Math.ceil(wait / 1000)} s</b>.</p>`;
  else { const W = A().WHO[d.w]; top = `<div class="rx-dec"><h3>${d.n}</h3><p><b style="color:${W[1]}">${W[0]} :</b> « ${esc(d.q)} »</p>${d.o.map((o, i) => `<button class="btn" data-rx="decide" data-i="${i}">${o[0]}<small>${o[1]}</small></button>`).join('')}</div>`; }
  return top + (past ? `<p class="rx-h">Décrets déjà pris :</p><ul class="rx-list">${past}</ul>` : '');
}
function decide(i) {
  const s = st(), d = curDec(); if (!d || s.dec.next > now()) return;
  s.dec.done[d.id] = i; s.dec.next = now() + DEC_DELAY;
  const e = d.o[i][2]; if (e.r) s.relics += e.r;
  A().toast('Décret : ' + d.o[i][0], d.o[i][1]);
  if (Object.keys(s.dec.done).length === 1) A().story('decret');
}

/* ---------- Renaissance et Constellations (Roi-Mage) ---------- */
const CONS = [
  { id: 'laboureur', n: 'Le Laboureur', c: 3, d: 'Toucher ×3' },
  { id: 'essaim', n: "L'Essaim", c: 5, d: 'Chaque partie commence avec 10 Lucioles et 5 Gnomes' },
  { id: 'cavalier', n: 'Le Cavalier', c: 8, d: 'Expéditions deux fois plus courtes' },
  { id: 'alchimiste', n: "L'Alchimiste", c: 10, d: 'Les recettes découvertes restent connues, alchimie 30 % moins chère' },
  { id: 'batisseur', n: 'Le Bâtisseur', c: 15, d: 'Bâtiments 50 % moins chers' },
  { id: 'couronne', n: 'La Couronne', c: 25, d: 'Production ×2' }];
const has = id => (st().cons || []).includes(id);
const consAlc = () => has('alchimiste') ? .7 : 1;
const dustGain = () => Math.floor(Math.cbrt(A().S.total / 1e9));
let armed = 0;
function renderCst() {
  const s = st(), g = dustGain();
  const nodes = CONS.map(c => { const ok = s.cons.includes(c.id); return `<button class="item${ok || s.dust >= c.c ? '' : ' no'}" data-rx="cons" data-c="${c.id}" ${ok ? 'disabled' : ''}><span class="sig" style="background:${ok ? '#f2c66d' : '#2a2160'};color:${ok ? '#110e27' : 'var(--gold)'}">✦</span><span><h3>${c.n}</h3><p>${c.d}</p></span><span class="cost">${ok ? 'Allumée' : c.c + ' ✦'}</span></button>`; }).join('');
  return `<p class="rx-h">Poussière d'étoile : <b>${s.dust} ✦</b>. Chaque grain non dépensé ajoute 2 % à la production. Renaissances : <b>${s.rebirths}</b>.</p>
  <div class="rx-dec"><h3>Renaissance astrale</h3><p>Tout recommence depuis le champ : Éther, familiers, runes, rangs, domaine et conseil. Tu gardes la poussière d'étoile, les constellations, les succès et les chroniques.</p><button class="btn" data-rx="rebirth" ${g > 0 ? '' : 'disabled'}>${Date.now() - armed < 4000 ? 'Toucher encore pour confirmer' : 'Renaître et gagner ' + g + ' ✦'}</button></div>
  <p class="rx-h">Constellations à rallumer :</p>${nodes}`;
}
function rebirth() {
  if (Date.now() - armed > 4000) { armed = Date.now(); return; }
  const o = st(), g = dustGain(); if (g < 1) return;
  const n = A().FRESH();
  Object.assign(n, { ach: o.ach, seen: o.seen, dust: o.dust + g, dustTotal: o.dustTotal + g, cons: o.cons, rebirths: o.rebirths + 1, taps: o.taps, comets: o.comets, bought: o.bought, exps: o.exps });
  n.alc = { found: o.cons.includes('alchimiste') ? o.alc.found : [], inv: {}, slots: [], brews: o.alc.brews };
  if (o.cons.includes('essaim')) n.own = { luciole: 10, gnome: 5 };
  A().S = n; A().tab = 'fam'; armed = 0;
  A().story('renaissance');
  A().save();
}
function lightCons(id) { const s = st(), c = CONS.find(x => x.id === id); if (!c || s.cons.includes(id) || s.dust < c.c) return; s.dust -= c.c; s.cons.push(id); A().toast('Constellation rallumée', c.n + ' : ' + c.d); }

/* ---------- Histoire ---------- */
const STORY = {
  baron: { t: 'Le chaudron de Hulda', l: [['or', "Baron ! Il te faut un laboratoire digne de ce nom."], ['hu', "Mon chaudron à soupe fera l'affaire."], ['or', "…Ce chaudron a déjà vu de la magie. Je le sens."], ['ly', "Mélange trois ingrédients. Certaines combinaisons réveillent les recettes de la Tour. Les autres… font de la soupe."]] },
  recette: { t: 'Première recette', l: [['hu', "Ça sent… la victoire ? Ou le chou."], ['or', "C'est une recette du Grimoire de la Tour ! Le chaudron s'en souviendra."]] },
  comte: { t: "Les terres de l'Est", l: [['ga', "Le Conseil des Anciens te confie les terres de l'Est. Des champs, des collines… et beaucoup de place."], ['hu', "Enfin de la place pour mes navets."], ['ly', "Chaque bâtiment compte, mais leur voisinage aussi. Un moulin aime les fermes, une bibliothèque aime les tours."]] },
  premierbatiment: { t: 'Première pierre', l: [['pip', "Une maison pour les lucioles ? Non ? C'est pour les gens ? Bon."], ['nar', "Au loin, de nouveaux toits apparaissent sur la colline."]] },
  duc: { t: 'Le Conseil', l: [['ga', "Duc ! Il te faut un conseil. Moi pour la guerre, Hulda pour le peuple, Orvin pour la magie."], ['pip', "Et moi ? Et moi ?"], ['ga', "…Pip pour le moral."], ['ly', "Je sens mes forces revenir. Bientôt, je pourrai sortir du cristal."], ['nar', "Pour la première fois, une silhouette lumineuse se dessine dans le cristal."]] },
  decret: { t: 'Premier décret', l: [['ga', "Le peuple a entendu ton décret. On en parle jusque dans les tavernes."], ['or', "Gouverner, c'est choisir. Et le plus souvent, regretter un peu."]] },
  roi: { t: 'Le couronnement', l: [['nar', "La dernière étoile de la couronne céleste se rallume. Tout le royaume lève la tête."], ['ga', "Selon la vieille loi… Vive le Roi-Mage !"], ['hu', "Je l'ai connu quand il labourait mon champ !"], ['ly', "Merci. Grâce à toi, je suis libre."], ['nar', "Lysandre sort du cristal… et une ombre immense masque la lune."], ['mg', "Tant de lumière… Merci de l'avoir rassemblée pour moi."], ['ly', "Le Mange-Étoiles ! Il se nourrit des étoiles qu'on rallume. Il n'y a qu'un moyen : la Renaissance astrale. Tout recommencer, avec la poussière d'étoile, et revenir plus fort."], ['or', "…Je connais cette voix."], ['nar', "À suivre…"]] },
  renaissance: { t: 'Un air de déjà-vu', l: [['nar', "Le soir où ta charrue a heurté quelque chose de dur… tu as comme un souvenir."], ['ly', "Tu te souviens de moi ? Cette fois, on ira plus vite."], ['hu', "Encore un caillou qui parle ? J'ai l'impression d'avoir déjà vécu ça."]] }
};

/* ---------- Royaume à l'écran ---------- */
const HOUSES = [[150, 62], [164, 60], [178, 61], [124, 64], [192, 63], [110, 66], [206, 64], [138, 61], [220, 62], [96, 67]];
function kingdom(R) {
  const s = st(), it = [];
  if (R >= 5) it.push(['k-manoir', '<g><rect x="200" y="54" width="34" height="22" fill="#6d5a8f"/><path d="M196 56 L217 40 L238 56Z" fill="#3b2f63"/><rect x="214" y="64" width="7" height="12" fill="#2a2342"/><rect x="204" y="60" width="5" height="5" fill="#ffd77a"/><rect x="225" y="60" width="5" height="5" fill="#ffd77a"/></g>']);
  const hs = Math.min(s.dom.built, HOUSES.length);
  for (let i = 0; i < hs; i++) { const [x, y] = HOUSES[i]; it.push(['k-h' + i, `<g><rect x="${x}" y="${y}" width="9" height="7" fill="#b07a5a"/><path d="M${x - 1} ${y + 1} L${x + 4.5} ${y - 4} L${x + 10} ${y + 1}Z" fill="#7a3b3b"/><rect x="${x + 3}" y="${y + 2}" width="2.5" height="2.5" fill="#ffd77a"/></g>`]); }
  if (R >= 7) it.push(['k-lanternes', '<g>' + [60, 90, 120, 150, 180].map((x, i) => `<circle cx="${x + 4}" cy="${58 - (i % 2) * 3}" r="1.6" fill="#ffb347" class="tw" style="animation-delay:${i * .4}s"/>`).join('') + '</g>']);
  if (R >= 8) it.push(['k-chateau', '<g><rect x="120" y="30" width="44" height="30" fill="#8a84b8"/><rect x="114" y="20" width="12" height="40" fill="#9b95c9"/><rect x="158" y="20" width="12" height="40" fill="#9b95c9"/><path d="M112 22 L120 8 L128 22Z" fill="#f2c66d"/><path d="M156 22 L164 8 L172 22Z" fill="#f2c66d"/><rect x="136" y="44" width="12" height="16" rx="6" fill="#2a2342"/><circle cx="142" cy="36" r="3" fill="#7ce8ff" class="tw"/></g>']);
  const stars = 3 * (s.cons.length + (R >= 8 ? 1 : 0));
  for (let i = 0; i < Math.min(stars, 24); i++) it.push(['k-s' + i, `<circle cx="${20 + (i * 53) % 360}" cy="${6 + (i * 17) % 22}" r="1.3" fill="#fff8d0" class="tw" style="animation-delay:${(i * .29) % 2.6}s"/>`]);
  return it;
}

/* ---------- Crochets ---------- */
const buff = k => (st().buffs[k] || 0) > now();
return {
  STORY,
  WHO: { mg: ['Le Mange-Étoiles', '#4a3f80', '?'] },
  mul() { const s = st(); return (1 + (domStats().p + decP()) / 100) * (1 + .02 * s.dust) * (has('couronne') ? 2 : 1) * (buff('vigueur') ? 3 : 1); },
  tapMul() { return (1 + (domStats().t + decT()) / 100) * (has('laboureur') ? 3 : 1) * (buff('foudre') ? 10 : 1); },
  expMul() { return decE() * (has('cavalier') ? .5 : 1); },
  cometMul() { return domStats().cm * decC(); },
  boost() { const s = st(), o = []; if (buff('vigueur')) o.push('Vigueur ×3 · ' + Math.ceil((s.buffs.vigueur - now()) / 1000) + ' s'); if (buff('foudre')) o.push('Foudre ×10 · ' + Math.ceil((s.buffs.foudre - now()) / 1000) + ' s'); return o.join(' · '); },
  tabs(t, R) { if (R >= 5) t.push(['alc', 'Alchimie']); if (R >= 6) t.push(['dom', 'Domaine']); if (R >= 7) t.push(['con', 'Conseil']); if (R >= 8 || st().rebirths) t.push(['cst', 'Constellations']); return t; },
  render(tab) { st(); const pn = document.getElementById('panel'); if (pn) pn.classList.toggle('rx-full', tab === 'dom'); if (tab === 'alc') return renderAlc(); if (tab === 'dom') return renderDom(); if (tab === 'con') return renderCon(); if (tab === 'cst') return renderCst(); return null; },
  click(e) {
    const b = e.target.closest('[data-rx]'); if (!b) return false; const s = st(), a = b.dataset.rx;
    if (a === 'ing' && s.alc.slots.length < 3) s.alc.slots.push(b.dataset.g);
    if (a === 'unslot') s.alc.slots.splice(+b.dataset.i, 1);
    if (a === 'brew') brew();
    if (a === 'drink') drink(b.dataset.r);
    if (a === 'prep') { const r = REC.find(x => x.id === b.dataset.r); s.alc.slots = r.k.split('+'); say = 'Ingrédients prêts pour : ' + r.n + '. Il n\u2019y a plus qu\u2019à brasser.'; }
    if (a === 'pick') s.dom.pick = s.dom.pick === b.dataset.b ? null : b.dataset.b;
    if (a === 'tile') tile(+b.dataset.i);
    if (a === 'close') A().tab = 'fam';
    if (a === 'decide') decide(+b.dataset.i);
    if (a === 'rebirth') rebirth();
    if (a === 'cons') lightCons(b.dataset.c);
    A().build(); return true;
  },
  rank(R) { const T = { 5: ['alc', 'baron'], 6: ['dom', 'comte'], 7: ['con', 'duc'], 8: ['cst', 'roi'] }[R]; if (T) { A().tab = T[0]; A().story(T[1]); } },
  scene(R) { return kingdom(R); },
  tick() { const e = document.querySelector('[data-rxe]'); if (e) e.textContent = fmt(A().S.ether) + ' Éther'; const cdb = document.querySelector('[data-rxcd]'); if (cdb && ((st().alc.cd || {})[cdb.dataset.rxcd] || 0) <= now()) A().build(); const w = document.querySelector('[data-rxw]'); if (w) { const t = st().dec.next - now(); if (t <= 0) A().build(); else w.textContent = Math.ceil(t / 1000) + ' s'; } },
  catchup(R) { return [['baron', R >= 5], ['comte', R >= 6], ['duc', R >= 7], ['roi', R >= 8], ['renaissance', st().rebirths > 0]]; }
};
})();
