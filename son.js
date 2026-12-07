// Ambiance sonore d'Arcanéa : tout est synthétisé en direct (Web Audio), aucun fichier son.
// Musique douce en boucle + bruitages. Démarre au premier toucher (règle des navigateurs mobiles).
(() => {
const KEY = 'arcanea-son';
const pref = { music: 1, sfx: 1 };
try { Object.assign(pref, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const savePref = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) {} };

let ctx = null, out, musicG, sfxG, dryG, echo, taps = [], step = 0, nextT = 0, ci = 0, loop = 0, lastTap = 0;
const hz = m => 440 * 2 ** ((m - 69) / 12);
const MV = .42, SV = .55;

function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
  out = ctx.createGain(); out.gain.value = .9; out.connect(comp);
  // écho doux, façon grande salle de pierre
  echo = ctx.createDelay(1.5); echo.delayTime.value = .42;
  const fb = ctx.createGain(); fb.gain.value = .42;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
  const wet = ctx.createGain(); wet.gain.value = .32;
  echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(wet); wet.connect(out);
  musicG = ctx.createGain(); musicG.gain.value = pref.music ? MV : 0; musicG.connect(out); musicG.connect(echo);
  sfxG = ctx.createGain(); sfxG.gain.value = pref.sfx ? SV : 0; sfxG.connect(out); sfxG.connect(echo);
  // le toucher du cristal passe à sec (sans écho) pour ne pas s'accumuler en rafale
  dryG = ctx.createGain(); dryG.gain.value = pref.sfx ? SV : 0; dryG.connect(out);
  return true;
}

// Cloche cristalline : fondamentale + partiel inharmonique, décroissance exponentielle
function bell(m, t, vol, dest, decay = 1.6) {
  const g = ctx.createGain(); g.connect(dest);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  [[1, 1], [2.76, .28], [5.4, .08]].forEach(([r, a]) => {
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = 'sine'; o.frequency.value = hz(m) * r; og.gain.value = a;
    o.connect(og); og.connect(g); o.start(t); o.stop(t + decay + .05);
  });
}
// Nappe : triangles légèrement désaccordées, filtrées, attaque et fin lentes
function pad(notes, t, dur) {
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 650; f.Q.value = .4;
  const g = ctx.createGain(); f.connect(g); g.connect(musicG);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.055, t + 2.5);
  g.gain.setValueAtTime(.055, t + dur - .5); g.gain.linearRampToValueAtTime(0.0001, t + dur + 2.5);
  notes.forEach((m, i) => [-6, 6].forEach(dt => {
    const o = ctx.createOscillator(); o.type = i ? 'triangle' : 'sine';
    o.frequency.value = hz(m); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + dur + 2.6);
  }));
}
function blip(f0, f1, t, dur, vol, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(sfxG); o.start(t); o.stop(t + dur + .02);
}

// Musique : la mineur rêveur, 4 accords de 8 s, mélodie de cloches pentatonique au hasard
const CH = [[45, 57, 60, 64, 71], [41, 57, 60, 65, 69], [48, 55, 60, 64, 67], [43, 55, 59, 62, 67]];
const PENTA = [69, 72, 74, 76, 79, 81, 84, 86, 88];
const pick = a => a[Math.floor(Math.random() * a.length)];
function schedule() {
  if (!ctx || ctx.state !== 'running' || !pref.music) return;
  if (nextT < ctx.currentTime) nextT = ctx.currentTime + .1;
  while (nextT < ctx.currentTime + 3) {
    pad(CH[ci % 4], nextT, 8);
    for (let k = 0; k < 4; k++) if (Math.random() < .5) bell(pick(PENTA), nextT + k * 2 + Math.random() * .6, .05, musicG, 2.4);
    nextT += 8; ci++;
  }
}
function startLoop() { if (!loop) { loop = setInterval(schedule, 1000); schedule(); } }

function unlock() {
  if (!init()) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  startLoop();
}
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().then(() => { nextT = 0; schedule(); }).catch(() => {});
});

const ok = () => ctx && ctx.state === 'running' && pref.sfx;
const now = () => ctx.currentTime + .01;
const SND = {
  // Toucher : petit « plic » doux qui monte la gamme ; plus on tape vite, plus il est discret et espacé
  tap() {
    if (!ok()) return; const t = performance.now();
    taps = taps.filter(x => t - x < 1000); taps.push(t);
    const r = taps.length; if (t - lastTap < (r > 6 ? 160 : 90)) return; lastTap = t;
    step = (step + (Math.random() < .7 ? 1 : -1) + PENTA.length) % PENTA.length;
    const vol = .05 / (1 + Math.max(0, r - 2) * .45), at = now(), m = PENTA[step];
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .006); g.gain.exponentialRampToValueAtTime(0.0001, at + .22);
    o.connect(g); g.connect(dryG); o.start(at); o.stop(at + .25);
  },
  buy() { if (!ok()) return; const t = now(); [76, 81, 88].forEach((m, i) => bell(m, t + i * .07, .11, sfxG, .7)); },
  rank() { if (!ok()) return; const t = now(); [57, 64, 69, 73, 76, 81].forEach((m, i) => bell(m, t + i * .12, .13, sfxG, 2.5)); },
  ach() { if (!ok()) return; const t = now(); [84, 88, 91, 96, 100].forEach((m, i) => bell(m, t + i * .06, .07, sfxG, 1)); },
  toast() { if (!ok()) return; const t = now(); bell(79, t, .08, sfxG, 1); bell(84, t + .1, .08, sfxG, 1.2); },
  comet() { if (!ok()) return; blip(500, 1600, now(), .9, .05, 'triangle'); },
  talk() { if (!ok()) return; blip(420, 560, now(), .09, .05); },
  pet() { if (!ok()) return; const t = now(); blip(700, 1100, t, .12, .07); blip(900, 1400, t + .12, .14, .06); },
};
window.SND = SND;

// Boutons musique / bruitages dans l'en-tête
const css = document.createElement('style');
css.textContent = `.snd{display:flex;gap:6px}.snd button{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:#ffffff0d;color:var(--gold);display:grid;place-items:center;cursor:pointer;padding:0}
.snd button[aria-pressed=false]{color:var(--dim);opacity:.55}.snd button[aria-pressed=false] .x{display:inline}.snd .x{display:none}.snd svg{width:22px;height:22px}
.snd button:focus-visible{outline:2px solid var(--ether);outline-offset:2px}`;
document.head.appendChild(css);
const box = document.createElement('div'); box.className = 'snd';
const X = '<path class="x" d="M3 3 L21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
box.innerHTML = `<button data-s="music" aria-label="Musique"><svg viewBox="0 0 24 24" fill="none"><path d="M9 18 V5 l10 -2 v13" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.6" fill="currentColor"/><circle cx="16.5" cy="16" r="2.6" fill="currentColor"/>${X}</svg></button>`
 + `<button data-s="sfx" aria-label="Bruitages"><svg viewBox="0 0 24 24" fill="none"><path d="M4 9 h4 l5 -4 v14 l-5 -4 h-4Z" fill="currentColor"/><path d="M16 9 q2 3 0 6 M18.5 6.5 q4 5.5 0 11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>${X}</svg></button>`;
const sync = () => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!pref[b.dataset.s]));
box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.s; pref[k] = pref[k] ? 0 : 1; savePref(); sync();
  if (ctx) {
    (k === 'music' ? [musicG] : [sfxG, dryG]).forEach(g => g.gain.setTargetAtTime(pref[k] ? (k === 'music' ? MV : SV) : 0, ctx.currentTime, .25));
    if (k === 'music' && pref.music) { nextT = 0; schedule(); }
    if (k === 'sfx' && pref.sfx) SND.toast();
  }
});
sync();
const head = document.querySelector('header');
if (head) head.appendChild(box);
})();
