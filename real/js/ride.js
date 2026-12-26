// Ride chapter: pillion passenger or food courier through a gridlocked evening.
import { calm as isCalm, prefs, buzz } from './prefs.js';
import { createRideScene, LANE, COLS, CHUNK, XING } from './ride-scene.js';
import { T, HOW, BEAST, SURPRISE, HAIL, NAV, BRO, CROSS, SOUL, GOOD, DUCKOK, BONK, NEAR, CHAT, TIPS, HIT, SHOO, DOORS, LEARN, SHORT, ORDERS, STOP, END, GHOST as SPOOK, ARC, FEEL, MOODW, pick } from './ride-text.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const SVG = (d, v = '0 0 48 48') => `<svg viewBox="${v}" aria-hidden="true">${d}</svg>`;
/* painted metal and lacquer: one set of gradients in the overlay, used by every icon */
const DEFS = '<svg width="0" height="0" aria-hidden="true" class="defs"><defs><linearGradient id="r-au" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fff6cf"/><stop offset=".32" stop-color="#f3c766"/><stop offset=".62" stop-color="#c98a2c"/><stop offset=".8" stop-color="#f0c266"/><stop offset="1" stop-color="#8f5a16"/></linearGradient><linearGradient id="r-lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ee6a42"/><stop offset=".45" stop-color="#b8351b"/><stop offset="1" stop-color="#6d170a"/></linearGradient><radialGradient id="r-st" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#c3cace"/><stop offset="1" stop-color="#59636b"/></radialGradient><radialGradient id="r-bk" cx=".36" cy=".28" r=".9"><stop offset="0" stop-color="#6d6a68"/><stop offset=".5" stop-color="#26221f"/><stop offset="1" stop-color="#0c0a09"/></radialGradient><radialGradient id="r-sp" cx=".42" cy=".34" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#c9ecf5"/><stop offset="1" stop-color="#5fa5c4"/></radialGradient></defs></svg>';
const ARW = 'M43 17 24.500 16.500 26.500 6 4 24l22.500 18-2-10.500L43 31q-5-7 0-14z', photo = n => `<u class="ph" style="--c:${n % 7};--r:${n / 7 | 0}"></u>`;
const I = {
  left: SVG(`<path d="${ARW}" fill="url(#r-au)" stroke="#4c1208" stroke-width="2" stroke-linejoin="round"/><path d="M23 12.500 9 24" stroke="#fffbe6" stroke-width="2" stroke-linecap="round" opacity=".85"/>`),
  duck: SVG('<path d="M6 26C5 12 14 4 25 4s19 8 18 21l-3 3H24l-3 6H9q-2.500-3-3-8z" fill="url(#r-lq)" stroke="#4c1208" stroke-width="1.5"/><path d="M24 28l2-9 17 1 0 5-3 3z" fill="url(#r-bk)"/><path d="M12 13q5-6 12-6" stroke="#ffd9b8" stroke-width="2.600" stroke-linecap="round" fill="none"/><path d="M6 24q8-3 19-4" stroke="url(#r-au)" stroke-width="2.400" fill="none"/><path d="M30 31v6h-6l9 9 9-9h-6v-6z" fill="url(#r-au)" stroke="#4c1208" stroke-width="1.3" stroke-linejoin="round"/>'),
  lean: SVG(`<path d="${ARW}" transform="translate(0 9) scale(.6)" fill="url(#r-au)" stroke="#4c1208" stroke-width="2.500"/><path d="${ARW}" transform="translate(48 9) scale(-.6 .6)" fill="url(#r-au)" stroke="#4c1208" stroke-width="2.500"/>`),
  horn: SVG('<path d="M14 20q12-1 24-13 4 17 0 34Q26 29 14 28z" fill="url(#r-au)" stroke="#5c3410" stroke-width="1.3"/><ellipse cx="38.500" cy="24" rx="4.200" ry="17" fill="#5c3410"/><ellipse cx="39.300" cy="24" rx="2.600" ry="14" fill="#2a1608"/><rect x="12" y="19" width="5" height="10" rx="1.6" fill="url(#r-au)" stroke="#5c3410"/><ellipse cx="7.500" cy="24" rx="6.500" ry="8" fill="url(#r-bk)"/><path d="M18 21.500q9-2 16-8" stroke="#fffbe6" stroke-width="1.8" stroke-linecap="round" fill="none"/>'),
  brake: SVG('<circle cx="23" cy="25" r="19" fill="url(#r-st)" stroke="#39424a"/><circle cx="23" cy="25" r="8" fill="url(#r-bk)"/><circle cx="23" cy="25" r="3" fill="url(#r-st)"/>' + [...Array(10)].map((_, i) => `<circle cx="${23 + Math.cos(i * .628) * 13.500}" cy="${25 + Math.sin(i * .628) * 13.500}" r="1.700" fill="#2a3035"/>`).join('') + '<path d="M31 3q14 5 15 20l-8 2Q37 14 28 11z" fill="url(#r-lq)" stroke="#4c1208" stroke-width="1.3"/><path d="M33 7q8 4 9.500 12" stroke="#ffc9a8" stroke-width="1.6" stroke-linecap="round" fill="none"/>'),
  soul: SVG('<path d="M24 3c10 0 16 8 16 18 0 9 3 13 2 21-3 4-6-2-9 0s-5 4-9 1-6 1-9 0-6 2-8-2c-1-7 3-11 3-20C10 11 14 3 24 3z" fill="url(#r-sp)" stroke="#e8fbff" stroke-width="1.2"/><path d="M15 21q3-3 6 0M27 21q3-3 6 0M20 28q4 4 8 0" stroke="#24506a" stroke-width="2" stroke-linecap="round" fill="none"/><ellipse cx="14" cy="26" rx="2.500" ry="1.500" fill="#ff9f9a" opacity=".7"/><ellipse cx="34" cy="26" rx="2.500" ry="1.500" fill="#ff9f9a" opacity=".7"/>'),
  heart: SVG('<path d="M24 43C10 33 4 26 4 17 4 9 10 5 15 5c4 0 7 2 9 6 2-4 5-6 9-6 5 0 11 4 11 12 0 9-6 16-20 26z" fill="url(#r-lq)" stroke="#f3cf82" stroke-width="2"/><path d="M10 17q0-7 6-7.500" stroke="#ffd6bd" stroke-width="2.600" stroke-linecap="round" fill="none"/>'),
  tea: photo(0), ice: photo(13),
  star: SVG('<path d="m24 3 6.300 13.600L45 18.400 34.200 28.600 37 43.500 24 36.200 11 43.500l2.800-14.900L3 18.400l14.700-1.800z" fill="url(#r-au)" stroke="#6d3c0e" stroke-width="1.2" stroke-linejoin="round"/>'),
  pause: SVG('<rect x="11" y="8" width="10" height="32" rx="3" fill="url(#r-au)"/><rect x="27" y="8" width="10" height="32" rx="3" fill="url(#r-au)"/>'),
};
I.steer = I.lean;
const FINGER = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19 27V9.500a3.500 3.500 0 0 1 7 0V21l10.500 2.300a4 4 0 0 1 3.100 4.400L38 39.500a5 5 0 0 1-5 4.500H23.500a6 6 0 0 1-4.600-2.200L9.500 30.500a3.300 3.300 0 0 1 4.800-4.500z" fill="#fff" stroke="#101317" stroke-width="2.500" stroke-linejoin="round"/></svg>';
const GHOST = `<svg viewBox="0 0 200 240" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef4ff" stop-opacity=".8"/><stop offset=".55" stop-color="#cfdcf5" stop-opacity=".46"/><stop offset="1" stop-color="#cfdcf5" stop-opacity="0"/></linearGradient><filter id="rb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter></defs><g filter="url(#rb)"><path d="M100 14c27 0 46 20 46 48 0 20-8 38-21 48v13c34 7 60 24 66 52 4 18 5 40 5 65H4c0-25 1-47 5-65 6-28 32-45 66-52v-13C62 100 54 82 54 62c0-28 19-48 46-48z" fill="url(#rg)" transform="translate(9 -7)" opacity=".5"/><path d="M100 14c27 0 46 20 46 48 0 20-8 38-21 48v13c34 7 60 24 66 52 4 18 5 40 5 65H4c0-25 1-47 5-65 6-28 32-45 66-52v-13C62 100 54 82 54 62c0-28 19-48 46-48z" fill="url(#rg)"/><path d="M56 54c2-26 20-40 44-40s42 14 44 40c-26-10-62-10-88 0z" fill="#fff" opacity=".28"/><path d="M78 66q8-5 16 0M108 66q8-5 16 0M92 92q9 5 18 0" stroke="#2b3448" stroke-opacity=".4" stroke-width="4" fill="none"/></g></svg>`;

/* road sound: recorded engine, traffic and horn from audio.js; silent when they are missing */
function roadSound(audio) {
  const call = (f, ...a) => { try { audio?.[f]?.(...a); } catch { /* sound is optional */ } }, play = n => () => call('sfx', n);
  return {
    engine: (v, on) => { call('loop', 'moto', !!on); call('loop', 'traffic', !!on); if (on) call('loopRate', 'moto', .72 + Math.min(24, v) * .028); },
    horn: play('horn'), farHorn: play('farhorn'), whistle() { }, whoosh: play('whoosh'), skid: play('skid'), bonk: play('bonk'), boing: play('whoosh'), soul() { }, snap: play('click'),
    close() { call('loop', 'moto', false); call('loop', 'traffic', false); },
  };
}

export function createRide({ THREE, renderer, uiRoot, audio, getLang }) {
  let S = null, lang = getLang?.() || 'zh', calm = false;
  try { document.fonts?.load('700 40px Mitr', 'ปาดไว 55'); } catch { /* optional */ }
  const tr = l => l == null ? '' : typeof l === 'string' ? l : l[lang] ?? l.zh;
  const sfx = n => { try { audio?.sfx?.(n); } catch { /* optional */ } };
  const api = { active: false, start, update, render, resize, stop, setPaused, setLang, get debug() { return S; }, get still() { return !!S?.paused; }, get idle() { return S?.mode === 'howto'; }, back() { if (S) setPaused(!S.paused); } };

  /* ---------- route ---------- */
  const lx = i => (i - 1) * LANE;
  function makeRoute(role, gh) {
    const H = [], sw = [], stops = []; let lane = 1;
    const swap = (s, to) => { const d = to ?? (lane === 1 ? (Math.random() < .5 ? 0 : 2) : 1); if (d === lane) return; const a = lane; lane = d; sw.push({ s, a, b: d }); H.push({ kind: 'arrow', s: s, x: (lx(a) + lx(d)) / 2, dir: Math.sign(d - a), deco: 1 }, { kind: 'blocker', s: s + 11, x: lx(a), hw: .95, deco: role === 'passenger' ? 1 : 0 }); };
    const put = (kind, s, o = {}) => { const side = o.side || ((BEAST[kind] && -Math.sign(lx(lane))) || (Math.random() < .5 ? -1 : 1)); H.push({ kind, s, side, lane: lx(o.lane ?? lane), ...o }); };
    const X = []; // crossroads: the light runs out, and someone in the side street does not wait
    const cross4 = (kind, n) => { const c = Math.ceil((s + 16 - XING) / CHUNK) * CHUNK + XING, side = Math.random() < .5 ? -1 : 1; X.push(c); put('xlight', c + 8, { deco: 1, x: 0, c }); put(kind, c, { side, lane: lx(lane) }); 
      H.push({ kind: 'xfire', s: c - 9.5, x: -side * 8.1, side: -side, deco: 1 }); H.push(n % 2 ? { kind: 'xpop', s: c + 9, x: side * 6.6, side, deco: 1 } : { kind: 'xpail', s: c + 8.5, x: side * 5.6, side, deco: 1 }); s = c + 26; };
    // what the road throws in differs every time: ? is one street surprise, @ one animal with the right of way
    const deck = (a, d = []) => () => { if (!d.length) d.push(...[...a].sort(() => Math.random() - .5)); return d.pop(); }, any = deck(SURPRISE), animal = deck(Object.keys(BEAST)), deal = l => l.map(k => k === '?' ? any() : k === '@' ? animal() : k);
    const hail = (...at) => at.forEach((d, n) => { while (X.some(c => Math.abs(d - c) < 24)) d += 8; H.push({ kind: 'hail', s: d, x: -8.95, n, deco: 1 }); }); // the lady in white, twice
    const spook = k => { // room for one restless neighbour; the asking ones need empty road to be answered on
      if (k === 'hitch') { for (const d of [s - 54, s - 24]) { let e = d; while (X.some(c => Math.abs(e - c) < 17)) e += 4; if (e < s - 8 && e > 16) H.push({ kind: 'hail', s: e, x: 8.8, n: d === s - 54 ? 0 : 1, deco: 1, gh: k }); } H.push({ kind: 'gsit', s: s, deco: 1, gh: k }); s += 58; }
      else if (k === 'tani') { H.push({ kind: 'gstani', s: s + 20, x: 8.95, deco: 1, gh: k }); s += 46; }
      else { s += 6; put('gs' + k, s, k === 'arm' ? { gh: k, side: 1 } : { gh: k }); s += 34; } };
    let s = 42;
    if (role === 'passenger') {
      const plan = deal(['door', 'sw', '?', 'xswarm', 'plank', 'dog', 'sw', 'chat', '?', '@', 'xbus', 'door', 'sw', '?', 'vendor', 'chat', 'sign', '@', 'xcart', 'scooter', 'sw', '?', 'door', 'cop', '?', '@', 'plank', 'sw', 'xbus']);
      plan.splice(6, 0, ...gh.slice(0, 1).map(g => 'g:' + g)); if (gh[1]) plan.splice(17, 0, 'g:' + gh[1]);
      for (const k of plan) { if (k[1] === ':') spook(k.slice(2)); else if (k[0] === 'x') cross4(k, X.length); else if (k === 'sw') { swap(s + 3); s += 36; } else if (k === 'chat') { H.push({ kind: 'chat', s: s - 14, deco: 1 }); s += 22; } else if (k === 'cop') { put('cop', s - 8, { side: -1, deco: 1 }); s += 14; } else if (BEAST[k]) { put(k, s + 8); s += 46; } else { put(k, s); s += 32; } }
      if (!gh.length) hail(130, s * .52); return { H, sw, stops, X, end: s + 24 };
    }
    const keys = ['gate', 'car', Math.random() < .5 ? 'baby' : 'guard']; s = 40; const zone = { s: 0, e: 0, kind: null };
    const run = list => { for (const k of deal(list)) { if (k[1] === ':') spook(k.slice(2)); else if (k[0] === 'x') cross4(k, X.length); else if (k === 'sw') { swap(s + 4); s += 35; } else if (k === 'cop') { put('cop', s - 6, { side: -1, deco: 1 }); s += 10; } else if (BEAST[k]) { put(k, s + 10); s += 36; } else { put(k, s); s += 21; } } };
    const bay = i => { while (lane !== 0) { swap(s + 4, lane - 1); s += 33; } const b = { s: s + 18, key: keys[i], i }; stops.push(b); H.push({ kind: 'pad', s: b.s, x: lx(0), deco: 1 }); s = b.s + 34; };
    run(['door', '?', 'sw', 'dog', '?', 'xswarm', '@', ...gh.slice(0, 1).map(g => 'g:' + g), 'vendor']); bay(0);
    zone.s = stops[0].s + 12; zone.e = zone.s + 92; s = zone.e + 26; lane = 1; run(['?', 'sw', 'door', 'xbus', '@', 'cop', '?']); bay(1);
    lane = 0; run(['scooter', 'sw', '?', 'door', ...gh.slice(1, 2).map(g => 'g:' + g), 'xcart', '@', '?', 'xbus']); bay(2);
    if (!gh.length) hail(stops[0].s - 60, stops[1].s - 50); return { H, sw, stops, X, zone, end: 1e9 };
  }
  const EDGE = .78; // how far off the middle of the gap the handlebar still clears the cars
  // open road between x limits at distance s
  function bounds(s) {
    const z = S.route.zone; if (z?.kind && s >= z.s - 1 && s < z.e) return [-1.15, 1.15];
    // a crossing opens as soon as its cars are gone and closes gently, so steering never meets an invisible wall
    let c4 = 0; for (const c of S.route.X) c4 = Math.max(c4, smooth(c - 12, c - 9.5, s) * (1 - smooth(c + 5, c + 11.5, s))); let lane = 1; if (z && s >= z.e) lane = 1; else if (z && s >= z.s) lane = 1;
    for (const w of S.route.sw) { if (z && w.s < z.s && s >= z.s) continue; if (s > w.s + 10) lane = w.b; else if (s > w.s - 9) { const k = smooth(w.s + 3, w.s + 10, s), a = mix(lx(w.a), lx(w.b), k); return [Math.min(a, lx(w.b)) - EDGE, Math.max(a, lx(w.b)) + EDGE]; } else break; } // miss the arrow and the gap still walks you over before the cars close up
    const w = mix(EDGE, 3.1, c4); return [Math.max(-5.4, lx(lane) - w), Math.min(5.4, lx(lane) + w)];
  }
  const ROOM = { door: [5.2, 5.2], fisher: [5, 5], tuk: [5, 22], hail: [16, 3], gsfloat: [9, 7], cop: [16, 3], monkey: [5.2, 5.2], dog: [5.2, 5.2], runcart: [6, 28], balloon: [5, 24], karaoke: [5.2, 5.2], liver: [5.2, 5.2], hens: [5.2, 5.2], duckring: [5.2, 5.2] }; // metres kept clear before and after, in the column where it happens
  function free(c, s) { // no car in this slot
    const x = COLS[c], z = S.route.zone; for (const q of S.route.X) if (Math.abs(s - q) < (c === 0 || c === 3 ? 13.5 : 12)) return true;
    for (const b of S.route.beasts ||= S.hz.filter(h => BEAST[h.kind]).map(h => h.s)) if (Math.abs(s - b) < 6) return true; // everyone stops for an animal
    for (const a of S.route.arms ||= S.hz.filter(h => h.gh && h.kind !== 'gsit' && h.kind !== 'gsfloat')) if (s > a.s - (a.kind === 'gsarm' ? 15 : 19) && s < a.s + 6 && x > S.x + .6 && (a.kind !== 'gsarm' || x > a.lane - 1)) return true; // nobody waits next to a ghost, so you can see her
    if (s < 7 && (c === 1 || c === 2)) return true; // room to practise in
    for (const r of S.route.room ||= S.hz.filter(h => ROOM[h.kind]).map(h => ({ s: h.s, x: h.kind === 'cop' ? -7.7 : h.kind === 'dog' ? h.lane + h.side * LANE / 2 : h.x ?? h.lane + (h.side || 0) * LANE / 2, k: ROOM[h.kind] }))) if (s > r.s - r.k[0] && s < r.s + r.k[1] && Math.abs(x - clamp(r.x, -6.3, 6.3)) < 1.5) return true;
    for (const w of S.route.sw) if (Math.abs(s - w.s) < 10.5 && x > Math.min(lx(w.a), lx(w.b)) && x < Math.max(lx(w.a), lx(w.b))) return true;
    if (z && s > z.s - 6 && s < z.s + 2 && !z.kind) return true;
    for (const b of S.route.stops) if (c === 0 && Math.abs(s - b.s) < 9) return true;
    return S.role === 'passenger' && s > S.route.end - 8 && s < S.route.end + 20 && c < 2;
  }
  function path(s) { // the line Moto brother takes
    let x = lx(1); for (const w of S.route.sw) x = mix(x, lx(w.b), smooth(w.s - 8, w.s + 8, s));
    for (const h of S.hz) if (h.side && !h.deco && !BEAST[h.kind] && !['plank', 'sign', 'gsarm'].includes(h.kind)) { const d = Math.abs(s - h.s); if (d < 14) x -= h.side * .74 * (1 - smooth(1.5, 14, d)); }
    return x;
  }

  /* ---------- overlay ---------- */
  const el = (cls, html = '', parent = S.ui.root, tag = 'div') => { const d = document.createElement(tag); d.className = cls; d.innerHTML = html; parent.append(d); return d; };
  function button(cls, html, parent, fn) { const b = el('rb ' + cls, html, parent, 'button'); b.type = 'button'; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', e => { e.stopPropagation(); b.blur(); fn(); }); return b; }
  function buildUI() {
    const U = S.ui = {}; U.root = document.createElement('div'); U.root.className = `ride ${S.role}${calm ? ' calm' : ''}`; uiRoot.append(U.root); el('defbox', DEFS);
    U.lens = el('lens'); U.top = el('top'); U.app = el('app', '', U.top); U.cash = el('cash', '', U.top); U.sys = el('sys', '', U.top);
    U.pause = button('mini', I.pause, U.sys, () => setPaused(true)); U.skip = button('skip', '', U.sys, skip);
    U.meters = el('meters'); U.hint = el('hint'); U.say = el('say'); U.cueL = el('cue l', I.left); U.cueR = el('cue r', I.left); U.pops = el('pops'); U.ctl = el('ctl'); U.card = el('layer');
    if (S.role === 'driver') {
      U.brake = button('brake', '', U.ctl, () => { }); const on = b => e => { e.stopPropagation?.(); S.brakeBtn = b; U.brake.classList.toggle('on', b); if (b) did('brake'); };
      U.brake.addEventListener('pointerdown', on(true)); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) U.brake.addEventListener(n, on(false));
      U.horn = button('horn', '', U.ctl, () => { }); U.horn.addEventListener('pointerdown', e => { e.stopPropagation(); horn(); });
    } else { U.duck = button('duckb', '', U.ctl, () => { }); U.duck.addEventListener('pointerdown', e => { e.stopPropagation(); duck(); }); }
    label();
  }
  function label() {
    const U = S.ui; U.root.lang = lang === 'th' ? 'th' : 'zh-Hant'; U.skip.textContent = tr(T.skip); U.pause.setAttribute('aria-label', tr(T.pause));
    if (U.brake) { U.brake.innerHTML = I.brake + `<b>${tr(T.brake)}</b>`; U.horn.innerHTML = I.horn + `<b>${tr(T.horn)}</b>`; } else U.duck.innerHTML = I.duck + `<b>${tr(T.duck)}</b>`;
    const o = S.order; U.app.innerHTML = `<div class="logo">${tr(T.app)}</div><div class="eta"><i>${tr(T.etaLabel)}</i><b>${tr(T.eta)}</b></div><p>${o ? `<em>${tr(T.drop).replace('{n}', o.i + 1)}</em> ${tr(ORDERS[o.key].addr)}<small>${tr(ORDERS[o.key].note)}</small>` : tr(NAV[S.nav % NAV.length])}</p>`;
    U.meters.innerHTML = `<div class="mir"><div class="glass"></div><div class="plate"><b>${tr(S.arc.name)}</b><i></i></div></div><div class="bars">${(S.role === 'driver' ? ['heart', 'tea', 'ice'] : ['soul']).map(k => `<div class="m ${k}">${I[k]}<span><i></i></span></div>`).join('')}</div><div class="think"></div>`;
    U.glass = U.meters.querySelector('.glass'); U.mood = U.meters.querySelector('.plate i'); U.think = U.meters.querySelector('.think'); U.bars = [...U.meters.querySelectorAll('.bars span i')]; S.hudKey = S.moodK = ''; S.fitT = 0; if (S.fe?.x && S.thinkT > 0) think(S.fe.x, S.thinkT);
  }
  function hud() {
    const U = S.ui, k = `${S.money | 0}|${S.combo}|${S.tea | 0}|${S.ice | 0}|${S.soul | 0}|${S.mood | 0}`; if (k === S.hudKey) return; S.hudKey = k;
    U.cash.innerHTML = `<b>฿${S.money | 0}</b>${S.combo > 1 ? `<i>${tr(T.combo)} ×${S.combo}</i>` : ''}`;
    (S.role === 'driver' ? [S.mood, S.tea, S.ice] : [S.soul]).forEach((v, i) => { U.bars[i].style.transform = `scaleX(${clamp(v / 100, 0, 1)})`; U.bars[i].parentNode.parentNode.classList.toggle('low', v < 35); });
  }
  /* recorded voices: says the line if there is a clip, after whatever "me" is saying; returns seconds until it ends */
  function talk(text, who = 'street', wait = 0) {
    const d = audio?.lineSec?.(text?.th) || 0; if (!S || !d) return 0; if (who === 'me') { S.meT = d; S.vq = []; } else if (who !== 'soul') wait = Math.max(wait, S.meT || 0);
    if (wait > 0) S.vq.push({ t: wait, fn: () => audio.line(text.th, who) }); else audio.line(text.th, who); return wait + d;
  }
  const heard = (text, who) => { talk(text, who); return text; };
  /** the steering cue always keeps its row; banners and small captions stack below it and below each other */
  function rows() {
    const U = S.ui, H = U.pops.offsetHeight, o = U.pops.offsetTop, h = U.hint, put = []; if (h.classList.contains('on')) put.push([h.offsetLeft - h.offsetWidth / 2, h.offsetLeft + h.offsetWidth / 2, h.offsetTop - o, h.offsetTop - o + h.offsetHeight]);
    for (const d of U.pops.children) { const w = d.offsetWidth / 2, k = d.offsetHeight / 2, x = d.offsetLeft; let y = d._y * H; for (const [l, r, a, b] of put.sort((p, q) => p[2] - q[2])) if (x - w < r && x + w > l && y - k < b + 8 && y + k > a - 8) y = b + 10 + k; d.style.top = y + 'px'; put.push([x - w, x + w, y - k, y + k]); }
  }
  function pop(text, cls = 'good', x = 50, y = 42) { const U = S.ui; while (U.pops.children.length > 3) U.pops.firstChild.remove(); const d = el('pop ' + cls, '', U.pops); d.textContent = tr(text); d._y = y / 100; d.style.left = x + '%'; rows(); const sec = talk(text, text === HIT.walker ? 'me' : cls === 'soul' ? 'soul' : 'street'); if (sec > 1) d.style.animationDuration = sec + .4 + 's'; d.addEventListener('animationend', () => d.remove()); return sec; }
  function say(text, sec = 2.6, who = 'moto') { S.ui.say.textContent = tr(text); S.ui.say.classList.add('on'); const d = talk(text, who || 'street'); sec = Math.max(sec, d && d + .4); S.sayT = sec; S.talk = d || sec * .7; }
  function bro(text, sec, must) { // a remark never cuts off the one before: it waits a moment, or is skipped
    if (S.ask) return false; if (S.sayT <= 0 && !S.vq.length) { say(text, sec); return true; } if (S.vq.length || (!must && S.sayT > 2.2)) return false;
    S.vq.push({ t: S.sayT + .02, fn: () => say(text, sec) }); return true;
  }
  function hint(text, sec = 1.8) { S.ui.hint.textContent = tr(text); S.ui.hint.classList.add('on'); S.hintT = sec; rows(); }
  function lens(kind, sec = 1) { const d = el('splat ' + kind, kind === 'cloth' ? '<svg viewBox="0 0 200 180"><defs><linearGradient id="rc" x1="0" x2="1" y2=".2"><stop offset="0" stop-color="#5d3440"/><stop offset=".22" stop-color="#93606c"/><stop offset=".36" stop-color="#6b3f4b"/><stop offset=".55" stop-color="#a06c78"/><stop offset=".7" stop-color="#714450"/><stop offset="1" stop-color="#4d2a35"/></linearGradient></defs><path d="M62 10c14 12 62 12 76 0l44 22 14 48-30 10-8-22c-4 34-2 66 4 100-40 10-84 10-124 0 6-34 8-66 4-100l-8 22-30-10 14-48z" fill="url(#rc)"/><path d="M62 10c14 14 62 14 76 0M42 68c8 40 6 70 0 98M158 68c-8 40-6 70 0 98" stroke="#2c151d" stroke-opacity=".45" stroke-width="2.500" fill="none"/></svg>' : '<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice"><g><path d="M62 96c30-34 84-12 78 22-3 18-16 20-18 44-1 16 4 44-8 46-13 1-10-30-13-48-3-16-12-12-26-18-24-10-28-32-13-46z"/><path d="M286 58c24-18 62-4 56 22-4 16-14 14-16 34-2 20 2 70-9 71-12 0-8-46-11-66-2-16-10-12-18-20-12-12-14-32-2-41z"/><path d="M318 430c22-20 60-4 52 24-5 16-18 16-20 32-2 18 2 40-8 41-11 0-8-26-11-40-3-12-12-10-18-20-8-14-6-28 5-37z"/><path d="M34 452c16-14 46-6 42 16-3 14-12 12-14 28-1 14 1 30-7 30-9 0-6-20-9-30-2-10-9-8-14-16-6-10-6-20 2-28z"/><circle cx="186" cy="112" r="13"/><circle cx="212" cy="140" r="7"/><circle cx="250" cy="250" r="9"/><circle cx="92" cy="560" r="10"/><circle cx="282" cy="574" r="12"/><circle cx="36" cy="270" r="8"/><circle cx="366" cy="300" r="10"/></g></svg>', S.ui.lens); d.style.animationDuration = sec + 's'; d.addEventListener('animationend', () => d.remove()); }
  /* ---------- the inner life of the back seat ---------- */
  function think(text, sec = 5.2) { const t = S.ui.think; t.textContent = tr(text); t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); S.thinkT = sec; }
  function feel(id, delta = 0, sec = 3.6) { // the face always reacts; words only when the last ones have had time to be read
    const [k, pool] = FEEL[id] || [id], now = S.t, w = !!pool; S.mood = clamp(S.mood + delta, 5, 100); const big = id.startsWith('g_'); if (S.fe && S.fe.big && S.fe.t > .8 && !big) return; S.fe = { k, t: sec, big };
    if (w && (big || (now - (S.said.any ?? -9) > 4.500 && now - (S.said[id] ?? -99) > 16))) { S.said.any = S.said[id] = now; S.said['n' + id] = (S.said['n' + id] ?? (Math.random() * pool.length | 0)) + 1; S.fe.x = pool[S.said['n' + id] % pool.length]; think(S.fe.x); }
  }
  function inner(dt) {
    const E = S.arc, n = E.b.length, st = S.route.stops, i = S.stopI, drv = S.role === 'driver', from = drv ? (i ? st[i - 1].s : 0) : 0, to = drv ? (st[i]?.s ?? from + 1) : S.route.end, p = clamp(((S.dist - from) / (to - from) + (drv ? i : 0)) / (drv ? st.length : 1), 0, .999), on = S.mode === 'ride' || S.mode === 'arrive';
    if (S.fe && (S.fe.t -= dt) <= 0) S.fe = null; if ((S.thinkT -= dt) <= 0) S.ui.think.classList.remove('on');
    const at = p * n | 0; if (on && !S.fe && !S.ask && S.thinkT <= .4 && at > S.beat) { S.beat++; if (at > S.beat) S.beat = at; const [k, x] = E.b[S.beat]; S.base = k; S.said.any = S.t; think(x, 6); }
    const k = S.fe?.k || (S.ghostly > 0 ? 'cold' : S.base); if (k !== S.moodK) { S.moodK = k; S.ui.mood.textContent = tr(MOODW[k]); S.ui.meters.dataset.k = k; }
    S.ghostly = Math.max(0, (S.ghostly || 0) - dt); if ((S.fitT -= dt) <= 0) { S.fitT = .5; const b = S.ui.glass.getBoundingClientRect(); S.glass = b.width ? b : null; } S.mirror.fit(on && !S.done ? S.glass : null);
    S.mirror.act(dt, S.time, { k, talk: S.role === 'passenger' && S.meT > 0, roll: S.roll, shake: calm ? 0 : S.shake });
  }
  const met = k => { if (S.metG[k]) return; S.metG[k] = 1; try { localStorage.setItem('tea555r.ride.ghosts', (+localStorage.getItem('tea555r.ride.ghosts') || 0) + 1); } catch { /* next time, then */ } };
  function haunts(look) { // the first ride always brings the lady in white, then the others take turns
    let n = 0; try { n = +localStorage.getItem('tea555r.ride.ghosts') || 0; } catch { /* first time */ } const all = ['hitch', 'arm', 'float', 'tani'], k = !n ? 1 : look === 'ghost' ? 2 : Math.random() < .45 ? 1 : 0; return [...Array(k)].map((_, i) => all[(n + i) % 4]);
  }
  function chatGhost(Q, id) { // she asks, you answer, she pays
    S.slowAsk = .2; S.ui.hint.classList.remove('on', 'big'); for (const q of [S.ui.cueL, S.ui.cueR]) q.classList.remove('on'); S.cueKey = ''; S.talk = 0; ask(Q.q, Q.o.map(o => o.t), 5, i => { S.slowAsk = 0; S.mirror.ghost && (S.mirror.ghost = 2); say(Q.o[i].r, 3, 'nak'); S.money += 20; S.combo++; S.best = Math.max(S.best, S.combo); S.payT = Math.max(2.200, S.sayT + .1); S.pay = { Q, id }; }, 0, 'nak');
  }
  function paid(dt) {
    if (S.payT > 0 && (S.payT -= dt) <= 0) { const { Q, id } = S.pay; pop(Q.pay, 'cross', 50, 24); sfx('coin'); feel(id === 'hitch' ? 'g_pay' : 'g_tani', 12, 4.500); if (S.role === 'passenger') S.soul = Math.min(100, S.soul + 6); if (id === 'hitch') { S.byeT = 2.300; if (S.role === 'passenger') bro(BRO.paid, 2.600, true); else say(Q.bye, 2.600, 'nak'); } }
    if (S.byeT > 0 && (S.byeT -= dt) <= 0) { S.mirror.ghost = 0; S.snd.whoosh(); S.W.burst(S.x, 1.500, -S.dist + .3, ['#c9f2ee', '#ffffff'], 14, 3, .8); }
  }
  function ask(q, opts, sec, cb, fallback = 0, who = 'moto') {
    const U = S.ui; S.vq = []; talk(q, q === SHORT.q ? 'me' : who); U.card.innerHTML = ''; U.card.className = 'layer ask on'; const c = el('choice pan p-say', `<h3>${tr(q)}</h3><div class="bar"><i></i></div>`, U.card);
    const done = i => { if (!S.ask) return; S.ask = null; U.card.className = 'layer'; U.card.innerHTML = ''; sfx('click'); talk(opts[i], 'me'); cb(i); };
    opts.forEach((o, i) => button('opt', `<kbd>${i + 1}</kbd><span>${tr(o)}</span>`, c, () => done(i))); S.ask = { t: sec, max: sec, done, fallback, bar: c.querySelector('.bar i'), n: opts.length };
  }

  /* ---------- lifecycle ---------- */
  function start({ role = 'passenger', story = false, text = null, look = '', onDone } = {}) {
    if (S) stop(); lang = getLang?.() || lang; calm = isCalm();
    const arcs = Object.keys(ARC).filter(k => ARC[k].role === role), turn = 'tea555r.ride.arc.' + role; let an = 0; try { an = +localStorage.getItem(turn) || 0; localStorage.setItem(turn, an + 1); } catch { /* same story again */ }
    S = { arc: ARC[arcs[an % arcs.length]], beat: -1, base: 'nervous', mood: 55, thinkT: 0, said: {}, metG: {}, fitT: 0, payT: 0, byeT: 0, gaze: 0, lean: 0, role, story, text: text || {}, onDone, mode: 'howto', t: 0, time: 0, dist: 0, v: 0, x: 0, vx: 0, roll: 0, ts: 1, slow: 0, steer: 0, keys: {}, ptr: null, duckT: 0, duck: 0, money: 0, soul: 100, tea: 100, ice: 100, combo: 0, best: 0, miss: 0, near: 0, hz: [], live: [], yaw: 0, shake: 0, hop: 0, pitch: 0, nav: 0, navT: 7, stars: [], order: null, stopI: 0, talk: 0, sayT: 0, hintT: 0, seen: {}, kick: 0, poseT: 9, hornCd: 0, scrapeT: 0, farT: 2, drops: 0, chatI: 0, phoneT: 0, boost: 0, meT: 0, vq: [] };
    S.snd = roadSound(audio); S.W = createRideScene(THREE, role); if (look === 'ghost') haunt(S.W.scene); const gh = haunts(look); if (gh.length) audio?.want?.(['ghost']); S.base = S.arc.b[0][0]; S.mirror = S.W.makeMirror(S.arc.who); S.route = makeRoute(role, gh); S.W.setCross(S.route.X.map(c => Math.round((c - XING) / CHUNK))); S.hz = S.route.H.sort((a, b) => a.s - b.s);
    if (role === 'driver') S.order = S.route.stops[0]; buildUI(); bind(true); api.active = true; resize(); S.x = lx(1); try { audio?.music?.('ride'); } catch { /* optional */ }
    const h = { ...HOW[role], ...(text ? { title: text.title, story: text.story } : {}) }, c = S.ui.card; c.className = 'layer how on';
    const card = el('card pan p-vest', `<em class="role">${tr(T[role])}</em><h2>${tr(h.title)}</h2><p>${tr(h.story)}</p><ul>${h.rows.map(([i, t]) => `<li>${I[i]}<span>${tr(t)}</span></li>`).join('')}</ul><small>${tr(h.keys)}</small>`, c);
    const known = taught(role); button('go', `<span>${tr(known ? T.go : LEARN.first)}</span><i></i>`, card, known ? go : practice); button('ghosty', tr(known ? LEARN.again : LEARN.skip), card, known ? practice : go); S.ui.root.classList.add('wait');
    place(0); S.W.updateCars(0, 0, free, 0); try { const q = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); renderer.setRenderTarget(q); renderer.compile(S.W.scene, S.W.camera); renderer.setRenderTarget(null); q.dispose(); } catch { renderer.setRenderTarget(null); } // same output as the HDR pass, so nothing compiles twice
  }
  /* ---------- practice: do each move once, standing still, before the road opens ---------- */
  const taught = (r, v) => { try { if (v) localStorage.setItem('tea555r.ride.' + r, '1'); return localStorage.getItem('tea555r.ride.' + r); } catch { return null; } };
  function practice() {
    if (!S || S.mode !== 'howto') return; S.mode = 'practice'; S.keys = {}; S.ptr = null; S.tapT = 0; const U = S.ui, c = U.card; c.onclick = null; c.className = 'layer'; c.innerHTML = ''; U.root.classList.remove('wait'); U.root.classList.add('learn');
    U.learn = el('lesson'); S.L = { t0: performance.now(), i: -1, wait: 0, steps: S.role === 'driver' ? ['l', 'r', 'brake', 'horn'] : ['l', 'r', 'duck'] }; button('mini skip', tr(LEARN.skip), U.learn, leave); lesson();
  }
  function lesson() {
    const P = S.L, U = S.ui; P.i++; P.ok = 0; P.wait = 0; const k = P.steps[P.i]; if (!k) { P.end = 1; P.wait = 1.1; }
    U.learn.querySelector('.zone')?.remove(); U.learn.querySelector('.tell')?.remove(); U.brake?.classList.toggle('now', k === 'brake'); U.horn?.classList.toggle('now', k === 'horn'); U.duck?.classList.toggle('now', k === 'duck');
    const D = k ? LEARN[k] : LEARN.done, side = k === 'l' || k === 'r'; if (side) el('zone ' + k, `<i>${I.left}</i>`, U.learn); if (k) (side ? U.learn.querySelector('.zone') : U[k]).append(Object.assign(document.createElement('span'), { className: 'finger', innerHTML: FINGER }));
    el('tell pan p-vest', `<small>${P.steps.map((_, i) => `<i class="${i < P.i ? 'ok' : i === P.i ? 'on' : ''}"></i>`).join('')}</small><h2>${tr(D.t)}</h2><p>${tr(matchMedia('(pointer:coarse)').matches ? D.touch : D.keys)}</p>`, U.learn); if (k) sfx('line');
  }
  function did(k) { const P = S?.L; if (!P || S.mode !== 'practice' || P.ok || P.steps[P.i] !== k) return; P.ok = 1; P.wait = .75; sfx('combo'); const t = S.ui.learn.querySelector('.tell'); t.classList.add('good'); t.querySelector('h2').textContent = tr(LEARN.good); for (const f of S.ui.root.querySelectorAll('.finger')) f.remove(); }
  function practising(dt) {
    const P = S.L, s = clamp((S.keys.r ? 1 : 0) - (S.keys.l ? 1 : 0) + (S.ptr?.v || 0) || ((S.tapT -= dt) > 0 ? S.tap : 0), -1, 1), drv = S.role === 'driver'; S.lean = mix(S.lean || 0, s, 1 - Math.exp(-dt * 14)); S.brake = drv && (S.keys.d || S.brakeBtn) ? 1 : 0;
    S.vx = mix(S.vx, s * 3.4, 1 - Math.exp(-dt * 14)); S.x = clamp(S.x + S.vx * dt, lx(1) - .7, lx(1) + .7); if (!s) S.x = mix(S.x, lx(1), 1 - Math.exp(-dt * 3)); S.roll = mix(S.roll, -S.vx * .05 - (drv ? 0 : S.lean * .16), 1 - Math.exp(-dt * 9)); S.duckT = Math.max(0, S.duckT - dt); S.duck = mix(S.duck, S.duckT > 0 ? 1 : 0, 1 - Math.exp(-dt * 15));
    if (s < -.4) did('l'); if (s > .4) did('r'); if (S.brake) did('brake'); if (S.duckT > 0) did('duck'); if (P.wait > 0 && (P.wait -= dt) <= 0) P.end ? leave() : lesson();
  }
  function leave() { if (!S || S.mode !== 'practice') return; taught(S.role, 1); const U = S.ui; U.learn.remove(); U.root.classList.remove('learn'); for (const f of U.root.querySelectorAll('.finger')) f.remove(); for (const b of [U.brake, U.horn, U.duck]) b?.classList.remove('now', 'on'); S.keys = {}; S.ptr = null; S.brakeBtn = false; S.tapT = 0; S.vx = 0; S.x = lx(1); S.L = null; S.mode = 'howto'; go(); }
  function go() { if (!S || S.mode !== 'howto') return; taught(S.role, 1); S.mode = 'ride'; const c = S.ui.card; c.onclick = null; c.className = 'layer'; c.innerHTML = ''; S.ui.root.classList.remove('wait'); sfx('tuk'); S.snd.horn(); if (S.role === 'passenger') say(S.text.start || BRO.start, 3); else pop(T.go); }
  function haunt(s) { s.fog.color.set('#23403a'); s.fog.density = .034; s.background.set('#1b322e'); for (const o of s.children) { if (o.isHemisphereLight) { o.color.set('#6f9a98'); o.groundColor.set('#22302a'); } else if (o.isDirectionalLight) o.color.set('#9fc4bd'); else if (o.renderOrder === -10) o.material.color.setRGB(1.5, 4.4, 3.8); } } // three in the morning: same street, colder and foggier
  function stop() { if (!S) return; bind(false); S.snd.close(); S.ui.root.remove(); S.W.dispose(); S = null; api.active = false; }
  function finish(res) { const cb = S?.onDone; if (!S || S.done) return; S.done = true; stop(); cb?.(res); }
  function skip() { finish({ money: 0, heart: 0, perfect: false, skipped: true }); }
  function setPaused(b) {
    if (!S || S.mode === 'result' || !!S.paused === !!b) return; S.paused = !!b; S.keys = {}; S.ptr = null; S.brakeBtn = false; S.snd.engine(0, false);
    S.ui.pauseCard?.remove(); S.ui.pauseCard = null; if (b) { const l = S.ui.pauseCard = el('layer pausec on'); const c = el('card pan p-rest', `<h2>${tr(T.paused)}</h2>`, l); button('go', `<span>${tr(T.resume)}</span>`, c, () => setPaused(false)); button('ghosty', tr(T.skip), c, skip); }
  }
  function setLang(l) { lang = l; if (S) label(); }
  function resize() {
    if (!S) return; S.fitT = 0; const w = innerWidth, h = innerHeight, c = S.W.camera, tall = w < h; c.aspect = w / h; S.fov = tall ? 78 : 62; S.tall = tall; c.fov = S.fov; c.updateProjectionMatrix();
    const s = renderer.getSize(new THREE.Vector2()); if (Math.abs(s.x - w) > 1 || Math.abs(s.y - h) > 1) renderer.setSize(w, h, false);
  }

  /* ---------- input ---------- */
  const key = (e, d) => {
    if (!S) return; const k = /^(Digit|Numpad)\d$/.test(e.code) ? e.code.slice(-1) : /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : (e.key || '').toLowerCase(); if (k === 'escape') { if (d && !e.repeat) setPaused(!S.paused); e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (S.paused || e.metaKey || e.ctrlKey) return; const n = { a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r', s: 'd', arrowdown: 'd', ' ': 'd' }[k]; if (n) { S.keys[n] = d; if (d && !e.repeat && n !== 'd' && moving()) tap(n === 'l' ? -1 : 1); if (k !== 'a' && k !== 's' && k !== 'd') e.preventDefault(); }
    if (!d || e.repeat) return;
    const fb = S.mode === 'howto' && (k === ' ' || k === 'enter') && e.target.closest?.('.how button'); if (fb) { e.preventDefault(); return fb.click(); }
    if (S.mode === 'howto' && (k === ' ' || k === 'enter')) { e.preventDefault(); return taught(S.role) ? go() : practice(); }
    if (S.ask && +k >= 1 && +k <= S.ask.n) return S.ask.done(+k - 1);
    if (S.photo && (k === ' ' || k === 'enter')) { e.preventDefault(); return S.photo.snap(); }
    if (n === 'd') { if (S.role === 'passenger') duck(); else did('brake'); } if ((k === 'h' || k === 'w') && S.role === 'driver') horn();
  };
  const kd = e => key(e, true), ku = e => key(e, false);
  const tap = v => { S.tap = v; S.tapT = .2; }; // even the shortest tap steers for a fifth of a second
  const moving = () => S.mode === 'ride' || S.mode === 'practice';
  const pd = e => { if (!S || S.paused || !moving() || S.mode === 'practice' && performance.now() - S.L.t0 < 400) return; tap(e.clientX < innerWidth / 2 ? -1 : 1); S.ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, v: e.clientX < innerWidth / 2 ? -1 : 1, hold: 1 }; };
  const pm = e => { const p = S?.ptr; if (!p || p.id !== e.pointerId) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (S.role === 'passenger' && dy > 38 && dy > Math.abs(dx) * 1.2) { duck(); S.tapT = 0; p.y = e.clientY; p.v = 0; p.ducked = 1; } else if (!p.ducked && Math.abs(dx) > 12) { p.drag = 1; S.tapT = 0; p.v = clamp(dx / 30, -1, 1); if (Math.abs(dx) > 34) p.x = e.clientX - Math.sign(dx) * 34; } };
  const pu = e => { if (S?.ptr?.id === e.pointerId) S.ptr = null; }, blur = () => { if (S) { S.keys = {}; S.ptr = null; S.brakeBtn = false; } };
  function bind(on) { const f = on ? 'addEventListener' : 'removeEventListener', r = S.ui.root; window[f]('keydown', kd, true); window[f]('keyup', ku, true); window[f]('blur', blur); window[f]('pointerup', pu); window[f]('pointercancel', pu); r[f]('pointerdown', pd); r[f]('pointermove', pm); }
  function duck() { if (moving() && S.duckT <= .25) { S.duckT = .95; S.snd.whoosh(); } }
  function horn() {
    if (!S || S.paused || !moving() || S.hornCd > 0) return; S.hornCd = .35; did('horn'); S.snd.horn(); S.hop = 1; S.ui.horn?.classList.remove('hit'); void S.ui.horn?.offsetWidth; S.ui.horn?.classList.add('hit');
    for (const h of S.live) { const g = h.s - S.dist; if (h.shoo || g < 1 || g > 34 || Math.abs((h.x ?? h.lane) - S.x) > 3.4 || !SHOO[h.kind]) continue; if (BEAST[h.kind] || ['scooter', 'fridge', 'fisher', 'durian', 'runcart', 'balloon', 'karaoke', 'duckring'].includes(h.kind)) { if (!h.said) { h.said = 1; pop(SHOO[h.kind], 'plain', 50, 34); } continue; } h.shoo = 1; if (h.kind === 'cop') { S.snd.whistle(); pop(SHOO.cop, 'plain', 34, 34); continue; } pop(SHOO[h.kind], 'plain', 50, 34); S.money += 1; sfx('click'); }
    const c = S.live.find(h => h.kind === 'cop' && h.s - S.dist > 0 && h.s - S.dist < 34); if (c && !c.w) { c.w = 1; setTimeout(() => S && S.snd.whistle(), 250); }
  }

  /* ---------- obstacles ---------- */
  const SWARM = [-7, -5, -2.9, 2.9, 5, 7]; // bikes nose to tail, with one gap in the middle
  const HW = { door: .5, mirror: .28, tuk: .62, vendor: .3, dog: .42, lizard: 1.6, buffalo: 1.35, elephant: 1.75, fridge: .5, durian: .5, monkey: .35, fisher: .72, runcart: .46, balloon: .42, karaoke: .36, liver: .32, hens: .3, duckring: .6, puddle: .62, pothole: .42, scooter: .32, stool: .34, laundry: .5, walker: .3, blocker: .95, xbus: 5.25, gsarm: .5, gsfloat: .42, xswarm: 0, xcart: 1.1 };
  function spawn(h) {
    const o = h.o = S.W.take(h.kind); h.on = 1; h.t = 0; S.live.push(h); h.x ??= h.lane; o.position.set(h.x, 0, -h.s);
    if (h.kind === 'arrow') o.rotation.z = h.dir < 0 ? Math.PI : 0; if (h.kind === 'arrow' && h.dir < 0) o.position.y = .1;
    if (h.kind === 'door') h.sudden ??= (S.doorN = (S.doorN || 0) + 1) % 2 === 0; // every other door flies open at the last moment
    if (h.kind === 'gstani') { o.position.y = .2; o.rotation.y = -.75; } if (h.kind === 'blocker') o.rotation.y = .9; if (h.kind === 'cop') { o.position.x = -7.7; o.userData.p.rotation.y = .5; }
    if (h.kind === 'mirror') { h.x = h.lane + h.side * .95; o.position.x = h.x; o.scale.x = h.side; }
    if (h.kind === 'puddle' || h.kind === 'pothole' || h.kind === 'stool') { h.x = h.lane + h.side * .42; o.position.x = h.x; }
    if (h.kind === 'laundry') { h.x = h.lane + h.side * .5; o.position.x = h.lane; o.userData.c.position.x = h.side > 0 ? .25 : -.85; o.userData.c.visible = true; o.scale.y = 1; }
    if (h.kind === 'dog') { h.x = h.lane + h.side * .28; o.rotation.set(1.42, 0, 0); o.position.y = .1; h.yaw = h.side > 0 ? 0 : .25; }
    if (o.userData.setFace) { o.userData.setFace(h.kind === 'vendor' ? 'grin' : 'cool'); o.position.y = 0; }
  }
  function move(h, dt) {
    const o = h.o, g = h.s - S.dist, t = S.time, on = S.mode === 'ride'; h.t += dt;
    switch (h.kind) {
      case 'door': { const s = h.side; if (!h.hp) h.hp = 1; h.open = mix(h.open || 0, h.shoo ? 0 : h.sudden ? +(g < 18) : smooth(30, 15, g), Math.min(1, dt * (h.sudden ? 20 : 12))); if (h.open > .5 && !h.snd) { h.snd = 1; S.snd.bonk(); if (h.sudden) { S.kick = 1; feel('scared', 0, 1.600); S.shake = Math.max(S.shake, .3); pop(pick(DOORS), 'cross', 50, 24); } } o.userData.leg.visible = !!h.sudden && h.open > .35; o.userData.leg.position.x = mix(-.5, 0, h.open); o.position.set(h.lane + s * 1.2, 0, -h.s - .55); o.scale.x = s; o.userData.p.rotation.y = -h.open * 1.25; h.x = h.lane + s * 1.2 - s * h.open * .55; h.hw = h.open > .4 ? .46 : 0; h.off = h.open < .4; break; }
      case 'tuk': { const k = smooth(32, 13, g); h.x = h.lane + h.side * mix(2.1, .72, k); h.s += 2.6 * dt * on; o.position.set(h.x, Math.abs(Math.sin(t * 20)) * .02, -h.s); o.rotation.y = h.side * (.5 * Math.sin(k * Math.PI)); if (g < 26 && !h.snd) { h.snd = 1; S.snd.farHorn(); } break; }
      case 'vendor': case 'walker': { const k = smooth(36, 8, g), to = h.shoo ? h.side * 1.5 : h.side * .55; h.x = mix(h.x, h.lane + (h.shoo ? to : mix(-h.side * .95, to, k)), Math.min(1, dt * (h.shoo ? 7 : 5))); o.position.set(h.x, Math.abs(Math.sin(h.t * (h.shoo ? 15 : 7))) * .07, -h.s); o.rotation.y = h.side * .7; o.userData.arm.rotation.z = h.shoo || h.hit ? 2.7 : .5 + Math.sin(t * 6) * .25; if ((h.shoo || h.hit) && !h.f) { h.f = 1; o.userData.setFace('shock'); } h.off = h.shoo && Math.abs(h.x - h.lane) > 1; break; }
      case 'dog': { if (h.shoo || h.hit) { h.run = (h.run || 0) + dt; h.x += h.side * 5 * dt * (h.run < .6); h.off = h.run > .15; o.rotation.set(1.42 * Math.max(0, 1 - h.run * 9), h.yaw, 0); o.position.y = Math.abs(Math.sin(h.run * 16)) * .25; } o.position.x = h.x; o.position.z = -h.s; o.userData.t.rotation.z = Math.sin(t * (h.run ? 9 : 2.2)) * (h.run ? .5 : .16); break; } // fast asleep on its side until someone honks
      case 'lizard': case 'buffalo': case 'elephant': { // walks out, stops dead in the lane to look at you, then takes its time
        const B = BEAST[h.kind], u = o.userData, m = h.side, t1 = B.from / B.v; if (g < B.see[S.role === 'driver' ? 1 : 0]) h.walk = (h.walk || 0) + dt; const w = h.walk || 0, stare = w > t1 && w < t1 + B.stop, w2 = Math.min(w, t1) + Math.max(0, w - t1 - B.stop), go = w && !stare;
        h.look = mix(h.look || 0, stare ? 1 : 0, 1 - Math.exp(-dt * 6)); h.x = h.lane + m * (B.from - w2 * B.v); h.clear = w2 * B.v > B.from + (HW[h.kind] + .75) || w > 12; const st = go ? w2 * B.step : 0;
        o.position.set(h.x, Math.abs(Math.sin(st)) * .025, -h.s); o.rotation.y = (m > 0 ? Math.PI : 0) + m * h.look * (h.kind === 'lizard' ? .75 : .12); o.rotation.z = Math.sin(st) * .02; u.t.rotation.y = Math.sin(t * (stare ? 3 : 6)) * .4;
        if (u.h) { u.h.rotation.y = m * h.look * 1.05; u.h.rotation.z = Math.sin(st * .5) * .05 - h.look * .06 + Math.sin(t * 5) * .025 * h.look; u.l.forEach((q, i) => { q.rotation.z = go ? Math.sin(st + (i % 3 ? Math.PI : 0)) * .34 : 0; }); if (u.b) u.b.rotation.y = Math.sin(t * 1.7) * .8; if (u.k) u.k.rotation.z = h.look * (.95 + Math.sin(t * 4) * .15) + Math.sin(t * 2) * .08; if (u.e) u.e.forEach((q, i) => { q.rotation.y = (i ? -1 : 1) * (.25 + h.look * .75 + Math.sin(t * 2.6) * .22); }); } if (u.tongue) u.tongue.scale.x = .35 + Math.max(0, Math.sin(t * 9)) * (stare ? 1.6 : .7);
        if (w && !h.snd) { h.snd = 1; if (S.role === 'driver') S.snd.farHorn(); } if (stare && (!h.stare || (h.kind === 'elephant' && !h.sip && g < 6.8))) { h.stare = 1; h.sip = h.kind === 'elephant' && g < 6.8; if (h.sip && S.role === 'driver') { S.tea = Math.max(0, S.tea - 5); S.swing = 1; } feel(h.kind, 5, 4.200); if (B.cry) sfx(B.cry); pop(h.kind === 'elephant' && !h.sip ? B.far : B.stare, 'cross', 50, 24); } break; }
      case 'scooter': { if (g < 60 && on) h.s -= 4.5 * dt; h.x = h.lane + h.side * .52 + Math.sin(h.t * 5) * .05; o.position.set(h.x, 0, -h.s); o.rotation.z = Math.sin(h.t * 5) * .12; o.userData.p.userData.arm.rotation.z = 2.6 + Math.sin(t * 12) * .3; if (g < 30 && !h.snd) { h.snd = 1; S.snd.farHorn(); } break; }
      case 'fridge': { if (g < 40 && on) h.s += 2.4 * dt; h.x = h.lane + h.side * .52 + Math.sin(h.t * 3) * .08; o.position.set(h.x, 0, -h.s); o.rotation.z = Math.sin(h.t * 3) * .1; break; }
      case 'durian': { if (g < 36 && on) h.s -= 3 * dt; h.x = h.lane + h.side * (S.role === 'driver' ? .5 : .8); o.position.set(h.x, 0, -h.s); o.userData.d.forEach((q, i) => { q.position.y = .21 + Math.abs(Math.sin(t * (5 + i) + i)) * .22; q.rotation.x = t * 7 + i * 2; }); break; }
      case 'monkey': { const run = h.shoo || h.hit, k = smooth(26, 11, g); if (run) h.run = (h.run || 0) + dt; h.x = run ? h.x + h.side * 5 * dt : h.lane + h.side * mix(1.9, S.role === 'driver' ? .45 : .75, k); h.off = h.run > .15; o.position.set(h.x, Math.abs(Math.sin(h.t * 8)) * (run || (k > 0 && k < 1) ? .35 : .04), -h.s); o.rotation.y = run ? h.side * 1.4 : -h.side * .3 * k; o.userData.t.rotation.z = Math.sin(t * 5) * .4; o.userData.a.rotation.x = -k * 1.5 + Math.sin(t * 10) * .2 * k; if (h.hit) o.userData.c.visible = true; break; }
      case 'fisher': { h.x = h.lane + h.side * .5; o.position.set(h.x, 0, -h.s); const p = o.userData.p; p.position.x = h.side * 1.15; p.rotation.y = -h.side * .9; if (h.hit && !h.f) { h.f = 1; p.userData.setFace('shock'); } p.userData.arm.rotation.x = -.25 + Math.sin(t * 2) * .06 - (h.hit ? .8 : 0); break; }
      case 'runcart': { const k = smooth(38, 20, g), u = o.userData; if (g < 40 && on) h.s += 2.5 * dt; h.x = h.lane + h.side * (mix(2.1, .72, k) + Math.sin(h.t * 2.2) * .07 + bump(h, 3.5, g, dt)); o.position.set(h.x, 0, -h.s); o.rotation.y = Math.sin(h.t * 2.2) * .07; u.c.rotation.z = Math.sin(t * 13) * .012; u.c.position.y = Math.abs(Math.sin(t * 11)) * .012; u.p.position.y = Math.abs(Math.sin(t * 9)) * .1; u.p.position.x = Math.sin(t * 4.5) * .08; u.p.rotation.z = Math.sin(t * 9) * .06; u.p.userData.arm.rotation.z = 2.5 + Math.sin(t * 9) * .3; u.st.forEach((q, i) => { const w = (t * .6 + i / 3) % 1; q.position.set(Math.sin(w * 5 + i) * .08, w * .7, .4 + w * .5); q.scale.setScalar(.4 + w * .8); }); if (g < 30 && !h.snd) { h.snd = 1; feel('runcart', 3, 3); } break; }
      case 'balloon': { const u = o.userData, up = Math.max(0, Math.sin(h.t * 2.6)); if (g < 40 && on) h.s += 2.2 * dt; h.x = h.lane + h.side * (.62 + bump(h, 2.6, g, dt)) + Math.sin(h.t * 1.7) * .1; o.position.set(h.x, 0, -h.s); u.i.position.y = up * up * .2; u.i.rotation.x = -up * .07; u.i.rotation.z = Math.sin(h.t * 1.7) * .1; if (g < 30 && !h.snd) { h.snd = 1; feel('balloon', 3, 3); } if (h.hit && !h.f) { h.f = 1; S.W.burst(h.x, 2.6, -h.s, ['#e8344a', '#ffc21f', '#2f8fe0', '#ff6fae'], 24, 6, 2); } break; }
      case 'karaoke': { const u = o.userData, a = t * 5.2; h.x = h.lane + h.side * .58; o.position.set(h.x, 0, -h.s); u.box.position.set(h.side * .86, Math.max(0, Math.sin(a * 2)) * .015, -.25); u.box.rotation.y = -h.side * .25; u.p.rotation.set(0, -h.side * .3 + Math.sin(a * .5) * .3, Math.sin(a) * .05); u.p.position.y = Math.abs(Math.sin(a)) * .035; u.p.userData.arm.rotation.z = 2.35 + Math.sin(a) * .35; u.leds.forEach((q, i) => { q.visible = Math.floor(t * 7 + i * 1.7) % 3 > 0; }); if (g < 32 && !h.snd) { h.snd = 1; sfx('combo'); feel('karaoke', 4, 3); } if (g < 26 && on && (h.nt = (h.nt || 0) - dt) < 0) { h.nt = .35; S.W.burst(h.x + h.side * .86, 1.5, -h.s, ['#ff5a9a', '#ffd23e', '#33d6ff'], 3, 2, 1.8); } break; }
      case 'liver': { const u = o.userData, k = h.shoo || h.hit ? (h.k = Math.min(1, (h.k || 0) + dt * 3.4)) : 0; h.x = h.lane + h.side * mix(.5, 1.15, k); o.position.set(h.x, 0, -h.s); u.tri.position.set(h.side * .78, 0, .62); u.tri.rotation.y = -h.side * 2.25; u.p.rotation.y = h.side * (k ? .1 : .62) + Math.sin(t * 1.6) * .1; u.p.rotation.z = Math.sin(t * 2.4) * .035; u.p.position.y = k > 0 && k < 1 ? Math.sin(k * Math.PI) * .12 : 0; u.p.userData.arm.rotation.z = 2.5 + Math.sin(t * 8) * .35; h.off = k > .6 && !h.hit; if (g < 30 && !h.snd) { h.snd = 1; sfx('click'); feel('liver', 2, 3); } if ((h.shoo || h.hit) && !h.f) { h.f = 1; u.p.userData.setFace('shock'); } break; }
      case 'hens': { const u = o.userData, run = h.shoo || h.hit, k = smooth(34, 12, g); if (run) h.run = (h.run || 0) + dt; const m = h.side, w = h.run || 0, x = mix(2.5, S.role === 'driver' ? .28 : .5, k), go = k > 0 && k < 1; h.x = h.lane + m * (x + w * 3.2); h.off = w > .2; o.position.set(h.lane, 0, -h.s); u.a.position.set(m * (x + Math.min(w, 1) * 3.2), Math.abs(Math.sin(h.t * (run ? 15 : 7))) * (run ? .3 : go ? .05 : .01), 0); u.a.rotation.y = run ? m * 1.5 : -m * Math.PI / 2 + Math.sin(t * 2) * .12; u.a.rotation.z = Math.sin(h.t * 9) * (go ? .07 : .02);
        u.c.forEach((q, i) => { const f = Math.min(w, 1), a = i * 1.3 - 2.2; q.position.set(m * (x + .5 + i * .27) + m * f * (1.6 + i * .35), Math.abs(Math.sin(h.t * 10 + i)) * (run ? .22 : go ? .06 : .02), Math.sin(i * 1.9) * .05 + f * Math.sin(a) * 1.6); q.rotation.y = run ? m * 1.5 - a * .4 : -m * Math.PI / 2 + Math.sin(t * 3 + i * 2) * .18; }); if (g < 30 && !h.snd) { h.snd = 1; feel('hens', 4, 3); } if (run && !h.f) { h.f = 1; S.W.burst(h.x, .6, -h.s, ['#f2cf4a', '#ffffff', '#b06a2c'], 16, 4, 1.6); } break; }
      case 'duckring': { const u = o.userData; h.x = h.lane + h.side * .72; o.position.set(h.x, 0, -h.s); u.f.position.set(Math.sin(t * .9) * .05, Math.sin(t * 1.8) * .025, 0); u.f.rotation.set(Math.sin(t * 1.5) * .04, -h.side * .45 + Math.sin(t * .5) * .35, Math.sin(t * 1.8) * .05); u.p.userData.arm.rotation.set(-1.1 + Math.sin(t * 1.2) * .15, 0, .25); if (h.hit && !h.f) { h.f = 1; u.p.userData.setFace('shock'); } if (g < 30 && !h.snd) { h.snd = 1; feel('duckring', 4, 3); } break; }
      case 'hail': { o.position.set(h.x, .3 + Math.sin(t * 1.6) * .06, -h.s); o.rotation.y = -Math.atan2(h.x - S.x, Math.max(2, g)) * .8; o.userData.arm.rotation.z = 2.5 + Math.sin(t * 5) * .35; if (g < 34 && !h.snd) { h.snd = 1; pop(HAIL[h.n], 'plain', h.x < 0 ? 28 : 72, 34); if (h.gh) feel('g_see', 0, 3); if (h.n && S.role === 'passenger') bro(BRO.hail, 2.6, true); } break; }
      case 'gstani': { o.position.y = .24 + Math.sin(t * 1.5) * .03; const ar = o.userData.arm; ar.rotation.z = S.pay ? .1 : 2.4 + Math.sin(t * 4.500) * .3; if (g < 46 && !h.snd) { h.snd = 1; met('tani'); pop(SPOOK.tani.call, 'plain', 70, 34); if (S.role === 'passenger') bro(BRO.tani, 2.600, true); } if (g < 14 && !h.asked && S.mode === 'ride') { h.asked = 1; S.ghostly = 4; o.userData.setFace('grin'); chatGhost(SPOOK.tani, 'tani'); } break; }
      case 'gsit': { if (g < 1 && !h.snd && S.mode === 'ride') { h.snd = 1; met('hitch'); S.mirror.ghost = 1; S.hop = .6; S.shake = Math.max(S.shake, .35); S.snd.whoosh(); pop(SPOOK.hitch.sit, 'cross', 50, 24); feel('g_sit', -4, 5); S.sitT = 1.700; } break; }
      case 'gsarm': { const k = smooth(38, 17, g), ps = S.role === 'passenger', to = h.lane + h.side * (ps ? -.95 : .55), kerb = h.side * 9.05; o.userData.reach(kerb, mix(kerb - h.side, to, k), h.side, t); o.position.set(0, 0, -h.s); h.x = to; if (g < 40 && !h.snd) { h.snd = 1; met('arm'); say(SPOOK.arm.call, 2.800, 'nak'); feel('g_arm', 0, 4); } break; }
      case 'gsfloat': { h.x = h.lane + h.side * (S.role === 'driver' ? .5 : 1.05); if (h.hit || h.done) h.up = (h.up || 0) + dt; o.position.set(h.x, (S.role === 'driver' ? 1.28 : 1.95) + Math.sin(t * 2.200) * .07 + (h.up || 0) * .5, -h.s); o.userData.h.rotation.set(Math.sin(t * 1.900) * .06, Math.sin(t * .9) * .3 - h.side * .25, Math.sin(t * 1.300) * .09); o.userData.lights.forEach((q, i) => { q.rotation.set(Math.sin(t * 2.100 + i) * .16, 0, Math.sin(t * 1.700 + i * 2) * .14); }); if (g < 40 && !h.snd) { h.snd = 1; met('float'); feel('g_float', 0, 4.200); } break; }
      case 'cop': { const a = o.userData.p.userData.arm; o.userData.p.rotation.y = .5 + Math.sin(t * 4) * .55; o.userData.p.position.y = .42 + Math.abs(Math.sin(t * 4)) * .1; a.rotation.z = 2.2 + Math.sin(t * 8) * .6; if (g < 24 && !h.snd) { h.snd = 1; S.snd.whistle(); pop(SHOO.cop, 'plain', 28, 36); if (S.role === 'passenger') bro(BRO.cop, 2.6, true); } break; }
      case 'xlight': { const c = h.c - S.dist, n = c > 40 ? 3 : c > 28 ? 2 : c > 16 ? 1 : 0, u = o.userData; if (n !== h.n) { h.n = n; u.d.forEach((q, i) => { q.visible = i === n; }); u.g.visible = n > 1; u.a.visible = n === 1; u.r.visible = !n; if (c < 52) sfx('click'); }
        if (c < 52 && !h.snd) { h.snd = 1; pop(S.role === 'driver' ? CROSS.slow : CROSS.go, 'cross', 50, 24); S.snd.farHorn(); feel('green', 0, 3); } if (c < 30 && !h.go) { h.go = 1; S.kick = 1; S.snd.farHorn(); setTimeout(() => S && S.snd.farHorn(), 320); } break; }
      case 'xbus': case 'xswarm': case 'xcart': { // timed to meet the bike in the middle: their tail passes as you arrive
        const m = h.side, U = { xbus: 8.5, xswarm: 7.5, xcart: 5 }[h.kind], end = h.lane + m * { xbus: 4.75, xswarm: 1.5, xcart: .75 }[h.kind];
        if (S.role === 'passenger') h.x = end + m * (h.kind === 'xbus' ? 1.1 : h.kind === 'xswarm' ? -1.3 : 1.7) - m * U * g / 13.5; else { if (g < 32) { h.T ??= 31 / (S.v + 1); h.run = (h.run || 0) + dt; } h.x = end - m * U * ((h.T || 2.2) - (h.run || 0)); }
        o.position.set(h.x, 0, -h.s); h.off = Math.abs(h.x - h.lane) > 13; if (g < 30 && !h.snd) { h.snd = 1; h.kind === 'xbus' ? S.snd.horn() : h.kind === 'xswarm' ? sfx('tuk') : S.snd.skid(); }
        if (h.kind === 'xbus') { o.children[0].rotation.set(0, -m * Math.PI / 2, Math.sin(t * 9) * .008); if (g < 12 && !h.sk) { h.sk = 1; S.snd.skid(); S.shake = Math.max(S.shake, .35); } }
        else if (h.kind === 'xswarm') o.userData.b.forEach((b, i) => { b.position.set(m * SWARM[i], 0, Math.sin(i * 2.3) * 1.5); b.rotation.set(0, m * Math.PI / 2, 0); b.children[0].rotation.z = Math.sin(t * 5 + i * 2) * .09; });
        else { o.rotation.y = m * Math.PI / 2; o.userData.c.rotation.set(Math.sin(t * 11) * .05, 0, Math.sin(t * 7) * .07); o.userData.p.position.set(0, Math.abs(Math.sin(t * 13)) * .08, -1.3); o.userData.p.rotation.y = 0; if (g < 24 && (h.drop = (h.drop || 0) - dt) < 0) { h.drop = .16; S.W.burst(h.x, 1.6, -h.s, ['#e8821e', '#f2a02e', '#7a9a2e'], 3, 3, 4); } }
        break; }
      case 'xfire': { const k = smooth(34, 9, g), big = .55 + k * 1.5; o.rotation.y = h.side > 0 ? Math.PI : 0; o.userData.f.forEach((q, i) => { const p = (t * 1.5 + i * .37) % 1, w = (.3 + .55 * Math.sin(Math.PI * (.25 + p * .72))) * big * (.8 + (i % 3) * .2); q.scale.set(w * (i % 2 ? 1 : -1), w * 1.9, 1); q.position.set(1 + Math.sin(i * 2.4 + t * 4) * .14 * big, .9 + w * .7 + p * big * .55, .1 + Math.cos(i * 1.9) * .1); q.rotation.set(0, -o.rotation.y, Math.sin(i * 3.1 + t * 6) * .22); }); if (g < 13 && !h.snd) { h.snd = 1; S.snd.whoosh(); sfx('soda'); S.W.burst(h.x * .9, 2.4, -h.s, ['#ffd27a', '#ff8a2a', '#ffb347'], 16, 5, 1.6); el('heat ' + (h.x < 0 ? 'l' : 'r')).addEventListener('animationend', e => e.target.remove()); feel('fire', 3); pop(CROSS.fire, 'plain', h.x < 0 ? 28 : 72, 58); } break; }
      case 'xpail': { o.rotation.y = -h.side * .7; const k = smooth(20, 9, g); o.userData.b.rotation.x = .3 + k * 1.3; o.userData.b.position.z = .4 + k * .06; if (g < 9 && !h.snd) { h.snd = 1; sfx('splash'); S.W.burst(h.x * .7, 1.6, -h.s, ['#9fd4ff', '#ffffff', '#cfeaff'], 24, 5, 2.4); setTimeout(() => { if (S) { lens('water', 1.3); feel('splash', -2); pop(CROSS.pail, 'plain', 50, 34); } }, 260); if (S.role === 'driver') S.ice = Math.min(100, S.ice + 4); } break; }
      case 'xpop': { if (g < 26 && (h.drop = (h.drop || 0) - dt) < 0) { h.drop = .13; h.n = (h.n || 0) + 1; S.W.burst(h.x, 2.2 + Math.random() * 2.4, -h.s, ['#fff1c0', '#ffb347', '#ff5a36'], 5, 2, 1.5); sfx('click'); if (h.n === 2) pop(CROSS.pop, 'plain', h.x < 0 ? 28 : 72, 56); if (h.n % 5 === 1) S.snd.bonk(); } break; }
      case 'sign': o.rotation.z = Math.sin(t * 1.8) * .05; break; case 'plank': o.position.x = h.lane + Math.sin(t * 1.6) * .15; break;
      case 'laundry': o.userData.c.rotation.z = Math.sin(t * 2 + h.s) * .04; break;
      case 'blocker': case 'stool': if (h.hit) { h.k = (h.k || 0) + dt; o.position.y = Math.max(0, h.k * 8 - h.k * h.k * 11); o.rotation.x = h.k * 5 * (h.kind === 'stool'); if (h.kind === 'blocker') o.position.x -= dt * 5 * Math.sign(S.x - h.x || 1) * (h.k < .7); } break;
      case 'pad': o.position.y = Math.sin(t * 5) * .02; break; case 'arrow': o.visible = Math.sin(t * 9) > -.6; break;
    }
  }
  function cross(h) { // the bike reaches the obstacle
    if (h.kind === 'chat' || h.kind === 'gsit') return; h.done = 1; const B = BEAST[h.kind]; if (B && (S.role === 'passenger' || Math.abs(S.x - h.x) > HW[h.kind] + .22)) { S.combo++; S.best = Math.max(S.best, S.combo); S.money += 9; if (S.role === 'passenger') S.soul = Math.min(100, S.soul + 5); sfx('combo'); return pop(tr(B.far && !h.sip ? B.bye : B.win) + ' +฿9', 'good', 50, 42); }
    if (h.deco || S.role === 'passenger') return; const spk = h.gh && SPOOK[h.gh]?.win; if (spk && Math.abs(S.x - h.x) - HW[h.kind] - .22 >= 0) { S.combo++; S.best = Math.max(S.best, S.combo); S.money += 6; sfx('combo'); feel('warm', 6, 3); return pop(tr(spk) + ' +฿6', 'good', 50, 42); }
    const big = CROSS.win[h.kind]; if (h.off) { if (big) pop(CROSS.wait, 'plain', 50, 40); return; }
    const d = h.kind === 'xswarm' ? Math.min(...SWARM.map(q => Math.abs(S.x - h.x - h.side * q))) - .8 - .2 : Math.abs(S.x - h.x) - (h.hw || HW[h.kind]) - .22;
    if (big && d >= 0) { if (d > 2.6) return pop(CROSS.wait, 'plain', 50, 40); S.combo++; S.best = Math.max(S.best, S.combo); S.money += 6; S.kick = 1; slowmo(.55); S.snd.whoosh(); sfx('combo'); feel('over', 6); return pop(tr(big) + ' +฿6', 'good', 50, 42); }
    if (d < 0) return hit(h); if (d > .75) return;
    S.combo++; S.best = Math.max(S.best, S.combo); S.near++; const ex = d < .16, m = (ex ? 3 : 1) + Math.min(2, S.combo / 4 | 0); S.money += m; S.snd.whoosh(); if (ex) { slowmo(.45); S.kick = 1; } if (S.combo % 5 === 0) sfx('combo'); if (S.combo === 6 || S.combo === 14) feel('combo', 8); else if (ex) feel('near', 1, 2.200); else S.mood = Math.min(100, S.mood + 1); pop(tr(ex ? heard(pick(NEAR), 'me') : T.combo) + ` +฿${m}`, ex ? 'good' : 'plain', S.x > h.x ? 36 : 64, 46);
  }
  function bump(h, need, g, dt) { // things that roll ahead of you get nudged on, never ridden through
    if (S.role !== 'driver') return 0; const over = Math.abs(S.x - h.x) < HW[h.kind] + .3; if (!h.done && !h.hit && g < need && g > 0 && over) { h.done = 1; hit(h); h.k = 0; }
    if (!h.hit) return 0; h.k = Math.min(1, (h.k || 0) + dt * 1.3); if (over || h.k < .7) h.s = Math.max(h.s, S.dist + need - .1); return h.k * h.k * (3 - 2 * h.k) * 1.05; }
  function hit(h) {
    if (h.gh) { h.hit = 1; S.combo = 0; S.shake = .4; lens('water', .9); S.snd.whoosh(); if (h.kind === 'gsfloat') S.ice = Math.min(100, S.ice + 10); h.o.userData.setFace?.('grin'); feel('laugh', 2, 3); return pop(HIT[h.kind], 'plain', 50, 38); } // nobody ever crashed into a ghost
    feel(h.kind === 'laundry' ? 'laundry' : 'hit', h.kind === 'laundry' ? 2 : -9);
    h.hit = 1; S.combo = 0; S.miss++; const mild = h.kind === 'puddle' || h.kind === 'fisher' || h.kind === 'duckring', soft = h.kind === 'laundry'; spill({ puddle: 5, fisher: 5, duckring: 5, hens: 3, pothole: 9, laundry: 5, stool: 6, blocker: 8 }[h.kind] ?? 11);
    S.v *= mild || soft ? .8 : .45; S.shake = mild ? .5 : 1; S.hop = 1; if (!mild && !soft) S.vx = Math.sign(S.x - h.x || 1) * 3.5; pop(HIT[h.kind], 'bad', 50, 38); S.snd.bonk(); sfx(mild ? 'splash' : 'hit');
    const z = -h.s; if (mild) { lens('water', 1.2); S.W.burst(S.x, .3, z, ['#9fd4ff', '#ffffff'], 18, 6, 1.4); } else if (soft) { lens('cloth', 1.15); h.o.userData.c.visible = false; } else S.W.burst(S.x, 1, z, h.kind === 'vendor' ? ['#ffffff', '#ffd23e', '#ff4f6f'] : ['#ffd23e', '#ff7fa8', '#F26B1D'], 14, 5);
  }
  function spill(n) { S.tea = Math.max(0, S.tea - n); S.swing = 1; lens('teas', .9); S.W.burst(S.x, 1, -S.dist - 1, ['#F26B1D', '#ffb46b'], 8, 4); }
  function slowmo(sec) { S.slow = Math.max(S.slow, sec); }
  function loseSoul(n, text) { feel('wrong', -9); S.combo = 0; S.miss++; S.soul = Math.max(4, S.soul - n * (prefs.easy ? .5 : 1)); buzz(60); S.shake = 1; S.snd.soul(); sfx('fail'); pop(text, 'bad', 50, 36); pop(pick(SOUL), 'soul', 50, 45); const g = el('ghost', GHOST, S.ui.root); g.addEventListener('animationend', e => { if (e.target === g) g.remove(); }); }
  function winSoul(text) { S.combo++; S.best = Math.max(S.best, S.combo); S.soul = Math.min(100, S.soul + 3); S.money += 2 + (S.combo > 5); S.snd.whoosh(); if (S.combo % 5 === 0) sfx('combo'); else sfx('click'); if (S.combo === 6 || S.combo === 14) feel('combo', 8); else feel(S.combo % 2 ? 'laugh' : 'happy', 3, 1.500); pop(text, 'good', 50, 44); }

  /* ---------- passenger prompts ---------- */
  function cues(steer) {
    const U = S.ui; let show = 0, dk = false;
    const list = S.cue ||= [...S.route.sw.map(w => ({ s: w.s - 1, dir: Math.sign(w.b - w.a), k: 'sw' })), ...S.hz.filter(h => !h.deco && !BEAST[h.kind]).map(h => ({ h, s: h.s, dir: ['plank', 'sign', 'gsarm'].includes(h.kind) ? 0 : -h.side, k: h.kind }))].sort((a, b) => a.s - b.s);
    for (const c of list) {
      if (c.done) continue; const g = (c.h ? c.h.s : c.s) - S.dist; if (g > 27) { if (g > 60) break; continue; }
      if (!c.told) { c.told = 1; if (!S.seen[c.k] && g > 10 && bro(BRO[c.k], 2.4)) S.seen[c.k] = 1; }
      if (c.dir) { if (g < 24) { show = c.dir; if (steer * c.dir > .3) { c.ok = 1; c.bad = 0; } else if (steer * c.dir < -.3) { c.bad = 1; c.ok = 0; } } } else if (g < 20) dk = true;
      if (g <= .2) { c.done = 1; if (c.dir) c.ok ? (winSoul(SPOOK[c.h?.gh]?.win || CROSS.win[c.k] || pick(GOOD)), c.k[0] === 'x' && feel('over', 6), c.k[0] === 'x' && (slowmo(.6), S.kick = 1, S.soul = Math.min(100, S.soul + 4)), S.combo % 3 === 2 && (slowmo(.35), S.kick = 1)) : loseSoul(c.k[0] === 'x' ? 16 : c.h?.gh ? 6 : 11, c.k[0] === 'x' || c.h?.gh ? HIT[c.k] : T.wrong); else if (S.duck > .45) { winSoul(SPOOK[c.h?.gh]?.win || pick(DUCKOK)); slowmo(.4); } else if (c.h?.gh) loseSoul(5, HIT[c.k]); else { loseSoul(13, pick(BONK)); S.snd.bonk(); } }
      break;
    }
    const key = show + (dk ? 'd' : ''); if (key !== S.cueKey) { S.cueKey = key; U.cueL.classList.toggle('on', show < 0); U.cueR.classList.toggle('on', show > 0); U.duck.classList.toggle('now', dk); U.hint.classList.toggle('big', !!(show || dk)); if (show || dk) { hint(dk ? T.duckNow : show < 0 ? T.left : T.right, 9); sfx('click'); } else S.hintT = 0; }
  }

  /* ---------- deliveries ---------- */
  function handStart() {
    const b = S.order, spec = ORDERS[b.key]; S.mode = 'hand'; S.v = 0; S.photo = null; S.ui.root.classList.add('hand'); S.handT = 0; S.handGo = false; S.snd.engine(0, true);
    if (!spec.o) { hint(spec.ask, 9); S.ui.hint.classList.add('big'); } else { S.hintT = 0; say(spec.note, 1.6, null); }
  }
  function handAsk() {
    const b = S.order, spec = ORDERS[b.key], set = S.set.userData, U = S.ui;
    if (b.key === 'gate') {
      U.card.className = 'layer people on'; U.card.innerHTML = ''; S.tags = set.people.map((p, i) => button('tag', String(i + 1), U.card, () => done(i)));
      const done = i => { if (!S.ask) return; S.ask = null; S.tags = null; U.card.className = 'layer'; U.card.innerHTML = ''; handEnd(i === set.right, set.people[i]); }; S.ask = { t: 5.5, max: 5.5, done, fallback: (set.right + 1) % 3, n: 3 };
    } else if (b.key === 'car') {
      U.card.className = 'layer photo on'; U.card.innerHTML = '<div class="frame"><i></i><i></i><i></i><i></i></div>'; S.photo = { t: 0, snap: () => { if (!S.photo) return; const ok = S.photo.h > .68; S.photo = null; S.snd.snap(); U.card.className = 'layer'; U.card.innerHTML = ''; el('flash').addEventListener('animationend', e => e.target.remove()); handEnd(ok, set.star); } }; button('shut', `<i></i><b>${tr(T.shutter)}</b>`, U.card, () => S.photo?.snap());
    } else { const flip = Math.random() < .5, o = flip ? [spec.o[1], spec.o[0]] : spec.o; ask(spec.ask, o, 5.5, i => handEnd((i === 0) !== flip, set.star), flip ? 0 : 1); }
  }
  function handEnd(ok, person) {
    const b = S.order, spec = ORDERS[b.key]; S.mode = 'stars'; S.starT = 0; S.ui.hint.classList.remove('on', 'big'); S.hintT = 0; person.userData.setFace(ok ? 'grin' : b.key === 'baby' ? 'shock' : 'grump'); S.after = ok ? 'good' : 'bad'; S.happy = ok ? person : null; S.hold = pop(ok ? spec.good : spec.bad, ok ? 'good' : 'bad', 50, 30) + .3; sfx(ok ? 'perfect' : 'wrong');
    if (ok) S.W.burst(person.position.x, 2, person.position.z + S.set.position.z, ['#ff7fa8', '#ffd23e', '#fff'], 16, 5);
    let n = 5; if (!ok) n--; if (b.over) n--; if (S.tea < 70) n--; if (S.tea < 35) n--; if (S.ice < 22) n--; n = Math.max(1, n); S.stars.push(n); const tip = n * 5; S.money += tip;
    const rev = !ok ? spec.rev : S.tea < 35 ? STOP.low : S.ice < 22 ? STOP.warm : spec.rev5; S.W.R.bags[b.i].visible = false; S.drops++;
    S.later = () => { const c = S.ui.card; c.className = 'layer rate on'; c.innerHTML = ''; el('card rate pan p-say', `<div class="st">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'y' : ''}" style="animation-delay:${i * .09}s">${I.star}</i>`).join('')}</div><p>${tr(rev)}</p><b>${tr(T.tip)} +฿${tip}</b>`, c); sfx('coin'); };
  }
  function nextLeg() {
    S.ui.card.className = 'layer'; S.ui.card.innerHTML = ''; S.ui.root.classList.remove('hand'); S.happy = null; const i = ++S.stopI;
    if (i >= S.route.stops.length) return result(); S.order = S.route.stops[i]; label();
    const go2 = () => { S.mode = 'ride'; S.fitT = 0; S.leave = S.route.stops[i - 1].s; sfx('tuk'); if (S.after) { feel(S.after, S.after === 'good' ? 8 : -2, 4); S.after = null; } };
    if (i === 1) { S.mode = 'pick'; ask(SHORT.q, SHORT.o.map(o => o.t), 6, k => { const z = S.route.zone; S.pendZone = SHORT.o[k].z; go2(); S.keys = {}; }); } else go2();
  }
  function enterZone() {
    const z = S.route.zone; z.kind = S.pendZone; S.W.setZone(z.kind, z.s); wipe(); if (z.kind === 'soi') feel('soi', 4, 4); S.x = 0; S.vx = 0; const L = z.kind === 'soi' ? ['laundry', 'stool', 'laundry', 'dog', 'laundry', 'laundry'] : ['stool', 'walker', 'pothole', 'stool', 'walker', 'stool']; let side = 1;
    L.forEach((k, i) => { S.hz.push({ kind: k, s: z.s + 15 + i * 13, side: side = -side, lane: 0 }); }); S.hz.sort((a, b) => a.s - b.s); hint(SHORT.o[z.kind === 'soi' ? 0 : 1].t, 2);
  }
  function wipe() { const w = el('wipe'); w.addEventListener('animationend', () => w.remove()); S.snd.whoosh(); }

  /* ---------- result ---------- */
  function result() {
    S.mode = 'result'; S.snd.engine(0, false); const E = END[S.role], drv = S.role === 'driver', avg = drv ? S.stars.reduce((a, b) => a + b, 0) / Math.max(1, S.stars.length) : 0;
    const perfect = drv ? avg === 5 : S.miss === 0, money = Math.round(clamp(drv ? S.money : S.money + (perfect ? 20 : 0), 0, drv ? 120 : 80)), heart = Math.round(clamp(drv ? (avg - 2.5) * 6 : (S.soul - 40) / 4, -10, 15)), line = E.lines.find(([v]) => (drv ? avg : S.soul) >= v)[1];
    const face = (() => { try { S.mirror.act(9, S.time, { k: S.mood > 34 ? 'laugh' : 'warm', shake: 0, roll: 0 }); return S.mirror.snap(renderer); } catch { return ''; } })(), last = S.arc.end;
    S.res = { money, heart, perfect, skipped: false, avg, soul: S.soul, best: S.best }; const c = S.ui.card; S.ui.root.classList.add('wait'); c.className = 'layer end on'; c.innerHTML = ''; sfx(perfect ? 'perfect' : 'serve');
    const card = el('card pan p-win', `<em class="role">${tr(T.app)} · ${tr(T.eta)}</em><h2>${tr(E.title)}</h2>${drv ? `<div class="st">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(avg) ? 'y' : ''}" style="animation-delay:${i * .12}s">${I.star}</i>`).join('')}</div>` : `<div class="bigsoul" style="--s:${S.soul / 100}">${I.soul}<b>${Math.round(S.soul)}%</b></div>`}<div class="last">${face ? `<img src="${face}" alt="">` : ''}<div><b>${tr(S.arc.name)}</b><p>${tr(last[0])}</p><p class="joke">${tr(last[1])}</p></div></div><p class="sum">${tr(line)}</p><dl><div><dt>${tr(T.rideMoney)}</dt><dd>฿${money}</dd></div><div><dt>${tr(T.combo)}</dt><dd>×${S.best}</dd></div></dl><small>${tr(E.sub)}</small>`, c); talk(E.sub, 'phone', 1);
    button('go', `<span>${tr(T.cont)}</span>`, card, () => finish(S.res));
  }

  /* ---------- frame ---------- */
  function phone() { // navigation on the handlebar phone, drawn in 256 x 440 units
    const t = S.W.R.phoneTex; if (!t) return; const cv = t.userData.c, c = cv.getContext('2d'), w = 256, h = 440, F = S.W.A.FONT; c.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0); c.fillStyle = '#171d24'; c.fillRect(0, 0, w, h);
    const o = S.dist * 5 % 90, nx = S.route.sw.find(q => q.s + 8 > S.dist), dir = nx && nx.s - S.dist < 48 ? Math.sign(nx.b - nx.a) : 0; c.save(); c.translate(128, 318); c.transform(1, 0, 0, .86, 0, 0); c.fillStyle = '#1f2831'; for (let i = -5; i < 3; i++) for (const x of [-124, -70, 34, 88]) c.fillRect(x, i * 90 + o + 12, 40, 62); c.strokeStyle = '#33414d'; c.lineWidth = 7; for (let i = -5; i < 3; i++) { c.beginPath(); c.moveTo(-200, i * 90 + o); c.lineTo(200, i * 90 + o); c.stroke(); } c.lineWidth = 40; c.strokeStyle = '#3c4a57'; c.beginPath(); c.moveTo(0, 200); c.lineTo(0, -400); c.stroke();
    c.lineCap = c.lineJoin = 'round'; for (const [k, l] of [['#7d1d17', 17], ['#e8483a', 11]]) { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -100); c.lineTo(dir * 70, -160); c.lineTo(dir * 70, -330); c.stroke(); } c.fillStyle = 'rgba(90,160,255,.25)'; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill(); c.fillStyle = '#2f7df0'; c.beginPath(); c.moveTo(0, -12); c.lineTo(10, 10); c.lineTo(0, 5); c.lineTo(-10, 10); c.fill(); c.restore();
    c.fillStyle = '#0d5f4c'; c.fillRect(0, 0, w, 92); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; const on = !dir || Math.sin(S.time * 9) > -.3; if (on) { c.beginPath(); c.moveTo(44, 74); c.lineTo(44, 50); c.lineTo(44 + dir * 18, dir ? 36 : 30); c.moveTo(44 + dir * 18 - (dir ? dir * 14 : 12), dir ? 26 : 38); c.lineTo(44 + dir * 20, dir ? 35 : 24); c.lineTo(44 + dir * 18 + (dir ? -dir * 8 : 12), dir ? 50 : 38); c.stroke(); } c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = `700 34px ${F}`; c.fillText(nx ? Math.max(0, Math.round((nx.s - S.dist) / 5) * 5) + ' ม.' : 'ตรงไป', 88, 46); c.font = `500 19px ${F}`; c.fillStyle = '#bfe5da'; c.fillText('ปาดไว นำทาง', 88, 74);
    c.fillStyle = '#10151b'; c.fillRect(0, 356, w, 84); c.fillStyle = '#ff6a55'; c.font = `700 38px ${F}`; c.fillText(tr(T.eta), 18, 402); c.fillStyle = '#9aa6b0'; c.font = `500 17px ${F}`; c.fillText('555 ม. · รถติดมาก', 18, 428); t.needsUpdate = true;
  }
  const v3 = new THREE.Vector3();
  function place(dt) {
    const W = S.W, b = W.bike, r = calm ? .3 : 1, hand = S.mode === 'hand' || S.mode === 'stars', c = W.camera, drv = S.role === 'driver', moving = S.mode === 'ride' || S.mode === 'arrive', jig = (moving ? S.v * .0008 : .003) * r;
    S.shake = Math.max(0, S.shake - dt * 2.2); const sh = S.shake * S.shake * r; b.position.set(S.x, Math.abs(Math.sin(S.time * 13)) * jig * 1.4, -S.dist); b.rotation.set(0, -S.vx * .012 * r, S.roll * r + Math.sin(S.time * 40) * sh * .05);
    S.yaw = mix(S.yaw, hand ? 1.56 : 0, 1 - Math.exp(-dt * 6)); const y = S.yaw / 1.56, port = S.tall; W.sun.position.x = mix(-4, 7, y); W.rig.position.y = -y * .55;
    if (drv) { c.position.set(y * (port ? 1.0 : .7), mix(port ? 1.62 : 1.54, 1.5, y), mix(port ? .28 : .16, 0, y)); c.rotation.x = mix(port ? -.22 : -.2, port ? -.04 : .04, y); W.rig.scale.set(port ? .88 : 1, 1, 1); }
    else { const d = S.duck; c.position.set(S.lean * .2, 1.79 - d * .62, (port ? .52 : .36) - d * .05); c.rotation.x = -.13 - d * .12; W.rig.scale.set(port ? .86 : 1, 1, 1); }
    c.rotation.x += Math.sin(S.time * 31) * sh * .03; { const h = !hand && S.live.find(q => (q.kind === 'gstani' || (q.kind === 'hail' && q.gh) || q.kind === 'gsarm') && q.s - S.dist > 1 && q.s - S.dist < 30), to = h ? clamp(Math.atan2(S.x - (h.kind === 'gsarm' ? mix(h.lane, h.side * 9, .4) : h.x), h.s - S.dist) * (S.ask ? .7 : .36), -.5, .5) : 0; S.gaze = mix(S.gaze, calm ? to * .5 : to, 1 - Math.exp(-dt * 3)); } c.rotation.y = S.yaw + S.gaze; c.rotation.z = -S.roll * .45 * r;
    S.kick = Math.max(0, S.kick - dt * 1.6); const f = S.fov + ((moving ? (S.v - 9) * .7 : 0) + S.kick * 10) * (calm ? .3 : 1) * (1 - y) - y * (port ? 2 : 14); c.fov = mix(c.fov, f, Math.min(1, dt * 6)); c.updateProjectionMatrix();
    const R = W.R; if (drv) { S.swing = Math.max(0, (S.swing || 0) - dt); R.bags.forEach((g, i) => { g.rotation.z = -S.roll * 1.3 + Math.sin(S.time * 7 + i) * (.06 + S.swing * .5); g.rotation.x = Math.sin(S.time * 5.3 + i * 2) * .07 - S.brake * .35; }); R.needle.rotation.z = 2.1 - S.v * .22 + Math.sin(S.time * 30) * .08; }
    else { S.talk = Math.max(0, S.talk - dt); const tk = S.talk > 0 ? 1 : 0; S.hy = mix(S.hy || 0, tk * .85, Math.min(1, dt * 6)); R.head.rotation.set(tk * Math.sin(S.time * 14) * .06, S.hy, -S.roll * .5); R.bro.rotation.z = -S.roll * .12; const p = R.pose; for (const k in R.arms) R.arms[k].visible = k === p; if (p !== 'bar') { const a = R.arms[p], u = p === 'phone' ? 2.15 : 2.0 + Math.sin(S.time * 3) * .25; a.rotation.set(u, 0, p === 'phone' ? .12 : .3); } }
  }
  function ride(dt, rdt) {
    const s = clamp((S.keys.r ? 1 : 0) - (S.keys.l ? 1 : 0) + (S.ptr?.v || 0) || ((S.tapT = (S.tapT || 0) - rdt) > 0 ? S.tap : 0), -1, 1); S.steer = s; S.lean = mix(S.lean || 0, s, 1 - Math.exp(-rdt * 18)); const drv = S.role === 'driver'; S.brake = drv && (S.keys.d || S.brakeBtn) ? 1 : 0;
    if (drv) {
      const b = S.order, g = b.s - S.dist; const near4 = S.route.X.some(c => c - S.dist < 34 && c - S.dist > -10); let tv = 13.3 + Math.min(2, S.combo * .22) + near4 * 1.3;
      if (!S.brake && g < 7 && g > -7 && S.x > -5.2) tv = 9; if (S.brake) { tv = 0; if (S.v > 9 && !S.sk) { S.sk = 1; S.snd.skid(); } } else S.sk = 0;
      S.v += clamp(tv - S.v, -(S.brake ? 19 : 6) * dt, 9 * dt); if (S.brake && S.v < 1.5 && Math.abs(g) >= 7.2 && !S.live.some(h => BEAST[h.kind] && !h.done && !h.clear && h.s - S.dist < 20)) S.v = Math.max(S.v, 1.2);
      if (g < 44 && !b.told) { b.told = 1; hint(T.stopHere, 3.4); S.ui.hint.classList.add('big'); S.ui.brake.classList.add('now'); sfx('line'); }
      if (g < 42 && !S.set) { S.set = S.W.STOPS[b.key](); S.set.position.z = -b.s; S.W.scene.add(S.set); }
      if (g < 7.2 && (S.v < 1.6 || g < -6.6)) { b.over = g < -6.6; S.ui.brake.classList.remove('now'); S.brakeBtn = false; S.ui.brake.classList.remove('on'); if (b.over) { S.snd.skid(); S.shake = .8; } S.ui.pops.innerHTML = ''; pop(b.over ? STOP.over : STOP.good, b.over ? 'bad' : 'good', 50, 36); if (!b.over) { S.money += 2; sfx('serve'); } return handStart(); }
      S.vx = mix(S.vx, s * (near4 ? 7.4 : 6.2), 1 - Math.exp(-rdt * (s ? 17 : 13))); const [lo, hi] = bounds(S.dist + .6); S.scrapeT -= dt; if (S.x < lo + .01) S.vx = Math.max(S.vx, 0); if (S.x > hi - .01) S.vx = Math.min(S.vx, 0); S.x += S.vx * mix(dt, rdt, .6); // leaning on a car does not push you into it
      if (S.x < lo || S.x > hi) { const over = S.x < lo ? lo - S.x : S.x - hi; S.x += clamp((clamp(S.x, lo, hi) - S.x) * (1 - Math.exp(-dt * 13)), -8 * dt, 8 * dt); if (over > .07 && s && !S.route.X.some(c => Math.abs(S.dist - c) < 13) && S.scrapeT <= 0 && S.v > 5 && over < 1) { S.scrapeT = 1.6; S.combo = 0; S.tea = Math.max(0, S.tea - 2); S.shake = .45; S.snd.skid(); pop(HIT.scrape, 'bad', S.x < lo ? 30 : 70, 50); S.W.burst(S.x + Math.sign(S.x - lo) * .5, 1, -S.dist - .6, ['#ffe36b', '#fff'], 10, 3); } }
      S.roll = mix(S.roll, -S.vx * .05, 1 - Math.exp(-dt * 8)); S.ice = Math.max(0, S.ice - dt * .6);
      const z = S.route.zone; if (S.stopI === 1) { if (!z.kind && S.dist > z.s - 3) enterZone(); else if (z.kind && !z.out && S.dist > z.e) { z.out = 1; S.W.setZone(null); wipe(); S.x = 0; pop(SHORT.done, 'plain', 50, 36); } }
      for (const h of S.live) if (!h.deco && !h.tip && h.s - S.dist < 30) { h.tip = 1; if (!S.seen[h.kind] && TIPS[h.kind]) { S.seen[h.kind] = 1; hint(TIPS[h.kind], 2.1); } } for (const w of S.route.sw) if (!w.tip && w.s - S.dist < 32 && w.s > S.dist) { w.tip = 1; hint(TIPS.sw, 1.7); S.ui[w.b > w.a ? 'cueR' : 'cueL'].classList.add('on'); S.cueOff = 1.5; }
    } else {
const lz = S.live.find(h => BEAST[h.kind] && !h.done), wait = lz && lz.s - S.dist < 18 && !lz.clear; if (lz && lz.s - S.dist < 22 && !lz.say) { lz.say = 1; bro(BRO[lz.kind], 3); S.snd.skid(); }
      const left = S.route.end - S.dist, tv = left < 15 ? Math.max(0, left * .8) : wait ? Math.max(0, (lz.s - S.dist - BEAST[lz.kind].gap) * 1.1) : 12.6 + Math.min(1.6, S.combo * .12) + S.boost + S.route.X.some(c => c - S.dist < 46 && c - S.dist > -12) * 3.2; S.v += clamp(tv - S.v, -17 * dt, 8 * dt);
      const x0 = path(S.dist), x1 = path(S.dist + 3); S.vx = mix(S.vx, (x1 - x0) / 3 * S.v, 1 - Math.exp(-dt * 10)); S.x = x0; S.roll = mix(S.roll, -S.vx * .075 - S.lean * .13 + (S.shake > .2 ? Math.sin(S.time * 17) * .12 * S.shake : 0), 1 - Math.exp(-dt * 9));
      S.duckT = Math.max(0, S.duckT - rdt); if (S.keys.d && S.duckT < .3 && S.duckT > 0) S.duckT = .3; S.duck = mix(S.duck, S.duckT > 0 ? 1 : 0, 1 - Math.exp(-rdt * 15)); if (!S.ask) cues(s);
      if ((S.poseT -= dt) <= 0 && (S.W.R.pose !== 'bar' || (S.sayT <= 0 && !S.vq.length && !S.ask))) { const R = S.W.R; if (R.pose === 'bar') { const p = ['skewer', 'phone', 'tea'][S.poseI = ((S.poseI ?? -1) + 1) % 3]; R.pose = p; S.poseT = 4.2; if (S.sayT <= 0 && !S.endSay) bro(BRO[p], 2.8); } else { R.pose = 'bar'; S.poseT = 8; } }
      const ch = S.hz.find(h => h.kind === 'chat' && !h.done); if (ch && S.dist > ch.s && (S.sayT <= 0 || S.dist > ch.s + 14)) { ch.done = 1; const Q = S.text.chat || CHAT, q = Q[S.chatI++ % Q.length]; S.talk = 4; S.ui.hint.classList.remove('on'); S.slowAsk = 1; ask(q.q, q.o.map(o => o.t), 4.5, i => { const o = q.o[i]; S.slowAsk = 0; S.soul = clamp(S.soul + o.soul, 4, 100); if (o.boost) S.boost = 1; say(o.r, 3); S.kick = 1; }); }
      if (left < 60 && !S.arch) { S.arch = S.W.take('arch'); S.arch.position.set(0, 0, -S.route.end - 5); } if (left < 22 && !S.endSay && bro(S.text.end || BRO.end, 3, true)) S.endSay = 1; if (left < .6) { S.mode = 'fin'; S.finT = 0; }
    }
    S.dist += S.v * dt;
  }
  function update(dt) {
    if (!S || S.paused) return; dt = Math.min(dt, .05); S.t += dt; const U = S.ui;
    if (S.ask) { const a = S.ask; a.t -= dt; if (a.bar) a.bar.style.transform = `scaleX(${Math.max(0, a.t / a.max)})`; if (a.t <= 0) a.done(a.fallback); if (!S) return; }
    S.slow = Math.max(0, S.slow - dt); S.ts = mix(S.ts, S.slowAsk ? (S.slowAsk < 1 ? S.slowAsk : .3) : S.slow > 0 ? .34 : 1, Math.min(1, dt * 14)); U.root.classList.toggle('slow', S.ts < .6); const w = dt * S.ts; S.time += w;
    S.meT = Math.max(0, (S.meT || 0) - dt); for (const q of S.vq) q.t -= dt; const due = S.vq.findIndex(q => q.t <= 0); if (due >= 0) S.vq.splice(due, 1)[0].fn(); S.hop = Math.max(0, S.hop - dt * 1.7); S.hornCd -= dt; if ((S.sayT -= dt) <= 0) U.say.classList.remove('on'); if ((S.hintT -= dt) <= 0) U.hint.classList.remove('on', 'big'); if (S.cueOff > 0 && (S.cueOff -= dt) <= 0) { U.cueL.classList.remove('on'); U.cueR.classList.remove('on'); }
    if (S.mode === 'howto') { S.warm ??= [...new Set(S.hz.map(h => h.kind))].filter(k => S.W.MAKE[k]); const k = S.warm.pop(); if (k) S.W.give(k, S.W.take(k)); } // build one obstacle a frame while the player reads
    else if (S.mode === 'practice') practising(dt);
    else if (S.mode === 'ride') ride(w, dt);
    else if (S.mode === 'fin') { if ((S.finT += dt) > 1.2) result(); }
    else if (S.mode === 'hand' || S.mode === 'stars') {
      S.handT += dt; const b = S.order, e = 1 - Math.exp(-dt * 5); S.dist = mix(S.dist, b.s, e); S.x = mix(S.x, lx(0), e); S.vx = S.roll = 0; S.v = 0; S.brake = 0; if (S.tea > 0) S.ice = Math.max(0, S.ice - dt * .4);
      if (S.handT > .75 && !S.handGo) { S.handGo = true; handAsk(); }
      const ps = S.set.userData.people; ps.forEach((p, i) => { if (b.key === 'gate') p.userData.arm.rotation.z = 2.75 + Math.sin(S.time * 7 + i * 2) * .25; if (S.happy === p) { p.position.y = (b.key === 'car' ? .62 : .14) + Math.abs(Math.sin(S.time * 9)) * .22; } });
      if (S.photo) { const P = S.photo; P.t += dt; P.h = .5 + .5 * Math.sin(P.t * 2.9 - 1.6) * (.8 + .2 * Math.sin(P.t * 1.3)); const p = ps[0]; p.position.y = -.3 + P.h * 1.0; p.userData.setFace(P.h > .68 ? 'grin' : P.h > .35 ? 'shock' : 'sleepy'); U.card.firstChild?.classList.toggle('ok', P.h > .68); if (P.t > 6) P.snap(); }
      if (S.tags) S.W.bike.updateMatrixWorld(true), S.tags.forEach((t, i) => { const p = ps[i]; p.getWorldPosition(v3); v3.y = .75; v3.project(S.W.camera); t.style.left = (v3.x * .5 + .5) * 100 + '%'; t.style.top = (.5 - v3.y * .5) * 100 + '%'; });
      if (S.mode === 'stars') { S.starT += dt; if (S.starT > 1.1 && S.later) { S.later(); S.later = null; } if (S.starT > Math.max(3.5, S.hold || 0)) nextLeg(); }
    }
    if (!S) return; paid(dt); if (S.sitT > 0 && (S.sitT -= dt) <= 0 && S.mode === 'ride') chatGhost(SPOOK.hitch, 'hitch');
    for (const h of S.hz) { if (!h.on && h.kind !== 'chat' && h.kind !== 'gsit' && h.s - S.dist < (h.kind === 'pad' || h.kind === 'arrow' ? 80 : 68) && h.s > S.dist - 2 && (h.kind === 'pad' || S.mode !== 'howto' && S.mode !== 'practice')) spawn(h); if (h.s - S.dist > 90) break; }
    for (let i = S.live.length - 1; i >= 0; i--) { const h = S.live[i]; move(h, w); if (!h.done && h.s - S.dist < .75) cross(h); if (h.s < S.dist - (h.kind === 'pad' ? 9 : 3)) { S.W.give(h.kind, h.o); h.o = null; S.live.splice(i, 1); } }
    if (S.set && S.dist > -S.set.position.z + 12) { S.W.scene.remove(S.set); S.set = null; }
    const z = S.route.zone, inZ = !!(z?.kind && !z.out); const own = S.live.filter(h => h.kind === 'door').map(h => ({ x: h.lane + h.side * LANE / 2, s: h.s - .3 })); S.W.updateCars(S.dist, S.time, free, S.hop, own); for (const h of S.hz) if (h.kind === 'gsit' && !h.snd) move(h, 0); place(dt); inner(dt); S.W.update(w, S.time, S.dist, S.mode === 'ride' ? S.v : 0, { calm, zone: inZ });
    S.snd.engine(S.mode === 'ride' ? S.v * (S.slowAsk ? .5 : 1) : 0, S.mode !== 'result'); if ((S.farT -= dt) <= 0) { S.farT = 1.5 + Math.random() * 3; if (S.mode !== 'result') S.snd.farHorn(); }
    if (!S.order && (S.navT -= dt) <= 0 && (S.mode !== 'ride' || (S.sayT <= 0 && !S.ask && !S.vq.length && !S.endSay))) { S.navT = 9; S.nav++; if (S.mode === 'ride') S.sayT = talk(NAV[S.nav % NAV.length], 'nav'); U.app.querySelector('p').textContent = tr(NAV[S.nav % NAV.length]); } if ((S.phoneT -= dt) <= 0) { S.phoneT = .2; phone(); } hud();
  }
  function render() {
    if (!S) return; const tm = renderer.toneMapping, ex = renderer.toneMappingExposure, sm = renderer.shadowMap.enabled, ac = renderer.autoClear; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35; renderer.shadowMap.enabled = false; renderer.autoClear = true; renderer.render(S.W.scene, S.W.camera); renderer.toneMapping = tm; renderer.toneMappingExposure = ex; renderer.shadowMap.enabled = sm; renderer.autoClear = ac;
  }
  return api;
}
