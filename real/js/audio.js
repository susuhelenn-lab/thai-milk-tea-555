// 《泰奶 555》 sound: recorded clips from ./audio (Thai voices, music, effects).
// Nothing is faked with a synthesiser: a clip that is missing or not loaded yet is simply silent.
// Safe to call in any order, before unlock(), or where AudioContext does not exist.

import { prefs, onPref } from './prefs.js';
const BASE = './audio/';
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];

// file, volume, playback rate, options
const SFX = {
  cup: ['x_cup', .5], pour: ['x_pull', .4], milk: ['x_pull', .4, .88], cream: ['x_pull', .34, .8], lime: ['x_pull', .34, 1.3],
  pull: ['x_pull', .6], soda: ['x_soda', .5], ice: ['x_ice', .55], sugar: ['x_ice', .26, 1.5], pearl: ['x_ice', .34, .72], jelly: ['x_cup', .5, .72],
  pack: ['x_pack', .55], serve: ['x_cup', .5, .9], perfect: ['x_perfect', .5], combo: ['x_perfect', .38, 1.26], line: ['x_perfect', .24, 1.5],
  wrong: ['x_wrong', .45], fail: ['x_wrong', .3, .84], angry: ['x_angry', .6], coin: ['x_coin', .34], click: ['x_click', .3], trash: ['x_cup', .5, .64],
  hit: ['x_hit', .75], bonk: ['x_hit', .55, .8], splash: ['x_splash', .55], power: ['x_power', .55], laugh: ['x_laugh', .8], meow: ['x_meow', .5], bell: ['x_bell', .5],
  thunder: ['x_thunder', .8], tuk: ['x_tuk', .4], horn: ['x_horn', .4, 1, [0, .17]], farhorn: ['x_horn', .07, .8, [0, .2]]
};
const LOOPS = { pour: .5, rain: .42, crowd: .4, traffic: .34, moto: .3, sizzle: .3 };
const TRACKS = ['title', 'night0', 'night1', 'night2', 'ending', 'ride', 'mask'];
const MUSIC = .17, DUCKED = .4, VOICE = 1.25;

export function createAudio() {
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  const wanted = []; let ctx = null, master, musicBus, duck, sfxBus, voiceBus, muffle, loopBus, noiseBuf, book = null, opened = null;
  let muted = false, song = null, track = null, duckEnd = 0, shoutT = 0, lastShout = -1;
  const want = new Set(), covered = new Set(), live = {}, rates = {}, lastPlay = {}, speaking = new Map();
  const bytes = new Map(), decoded = new Map(), queue = []; let busy = 0;

  const safe = (fn, or) => (...a) => { try { return fn(...a) ?? or; } catch { return or; } }; // sound must never break the game
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const ready = () => ctx && !muted && ctx.state === 'running';

  function build() {
    ctx = new AC({ latencyHint: 'interactive' });
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .2; lim.connect(ctx.destination);
    master = gain(muted ? 0 : .9, lim); duck = gain(1, master); musicBus = gain(MUSIC * prefs.music, duck);
    loopBus = gain(prefs.fx, duck); sfxBus = gain(prefs.fx, master); voiceBus = gain(VOICE * prefs.voice, master);
    onPref((k, v) => { const set = (n, x) => n.gain.setTargetAtTime(x, ctx.currentTime, .03); if (k === 'music') set(musicBus, MUSIC * v); else if (k === 'voice') set(voiceBus, VOICE * v); else if (k === 'fx') { set(sfxBus, v); set(loopBus, v); } });
    muffle = ctx.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 1900; muffle.connect(gain(1.25, voiceBus)); // inside the elephant suit
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    document.addEventListener('visibilitychange', safe(() => { (document.hidden ? ctx.suspend() : ctx.resume())?.catch?.(() => {}); }));
  }

  /* ---------- files: keep the small encoded bytes, decode when needed ---------- */
  function fetchBytes(file) {
    const k = book?.packs?.[file]; if (k) return fetchBytes(k[0]).then(b => b && b.slice(k[1], k[1] + k[2]));
    if (!bytes.has(file)) bytes.set(file, fetch(BASE + file).then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (!b) bytes.delete(file); return b; }, () => { bytes.delete(file); return null; }));
    return bytes.get(file);
  }
  function load(file) {
    if (decoded.has(file)) { const p = decoded.get(file); decoded.delete(file); decoded.set(file, p); return p; }
    const p = fetchBytes(file).then(b => b && ctx.decodeAudioData(b.slice(0))).catch(() => null).then(b => { if (!b) decoded.delete(file); return b; });
    decoded.set(file, p);
    if (file.startsWith('v/')) { const old = [...decoded.keys()].filter(k => k.startsWith('v/')); if (old.length > 40) decoded.delete(old[0]); }
    return p;
  }
  function preload(files) { for (const f of new Set(files.map(f => book.packs?.[f]?.[0] || f))) if (!bytes.has(f) && !queue.includes(f)) queue.push(f); pump(); }
  function pump() { while (busy < 3 && queue.length) { busy++; fetchBytes(queue.shift()).then(() => { busy--; pump(); }); } }
  const voiceFiles = who => Object.values(book.lines).map(e => e[0]).filter(f => f.slice(2).replace(/\d*_.*/, '') === who);
  function open() {
    return opened ||= fetch(BASE + 'voices.json').then(r => r.ok ? r.json() : null).then(b => {
      if (!b) { opened = null; return; }
      book = b; startSong(); syncLoops(); preloadRide();
      for (const k in b.sfx) load(b.sfx[k][0]);
      preload([...b.shouts.map(e => e[0]), ...wanted.filter(f => Object.values(b.packs).some(k => k[0] === f))]);
      setInterval(safe(street), 1000);
    }).catch(() => { opened = null; });
  }

  function source(buf, { vol = 1, rate = 1, to = sfxBus, at = 0, pan = 0 }) {
    const s = ctx.createBufferSource(), g = gain(vol); s.buffer = buf; s.playbackRate.value = rate; s.connect(g);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(to); } else g.connect(to);
    s.start(ctx.currentTime + at); s.out = g; return s;
  }
  function duckFor(sec) {
    const p = duck.gain, t = ctx.currentTime; duckEnd = Math.max(duckEnd, t + sec);
    p.cancelScheduledValues(t); p.setTargetAtTime(DUCKED, t, .06); p.setTargetAtTime(1, duckEnd, .35);
  }
  function preloadRide() { if (song === 'ride' && book) preload(['p_ride.mp3']); }
  function fadeOut(s, tau = .05) { const t = ctx.currentTime; s.out.gain.cancelScheduledValues(t); s.out.gain.setTargetAtTime(0, t, tau); s.stop(t + tau * 7); }

  /* ---------- endless files: each holds loop + a copy of its edges, so the seam is inaudible ---------- */
  async function endless(name, to, vol, fade) {
    const [file, a, b] = book.loops[name], h = { dead: false }; h.stop = () => { h.dead = true; if (h.s) fadeOut(h.s, fade); };
    load(file).then(safe(buf => {
      if (!buf || h.dead) return;
      const s = h.s = ctx.createBufferSource(), g = s.out = gain(0, to), t = ctx.currentTime;
      s.buffer = buf; s.loop = true; s.loopStart = a; s.loopEnd = b; s.connect(g); s.start(t, a); g.gain.setTargetAtTime(vol, t, fade); h.ready?.(s);
    }));
    return h;
  }
  function startSong() {
    if (!book) return;
    const old = track; track = null; if (old) old.then(h => h.stop());
    for (const k of [...decoded.keys()]) if (k.startsWith('m_') && k !== `m_${song}.mp3`) decoded.delete(k); // decoded music is big
    if (song) track = endless('m_' + song, musicBus, 1, .35);
  }
  function syncLoops() {
    if (!book) return;
    for (const n in LOOPS) {
      if (want.has(n) && !live[n]) { const tau = n === 'pour' ? .03 : .3; live[n] = endless('s_' + n, n === 'pour' ? sfxBus : loopBus, LOOPS[n], tau).then(h => { h.ready = s => { s.playbackRate.value = rates[n] ?? 1; }; return h; }); }
      else if (!want.has(n) && live[n]) { live[n].then(h => h.stop()); delete live[n]; }
    }
  }

  /* ---------- people ---------- */
  function speak(entry, who) {
    if (!entry || !ready()) return 0;
    const [file, dur] = entry, asked = ctx.currentTime, token = {}; hush(who); speaking.set(who, token);
    while (speaking.size > 2) hush(speaking.keys().next().value);
    load(file).then(safe(buf => {
      if (!buf || speaking.get(who) !== token || !ready() || ctx.currentTime - asked > 1.6) { if (speaking.get(who) === token) speaking.delete(who); return; }
      const s = token.s = source(buf, { to: who === 'elephant' || covered.has(who) ? muffle : voiceBus }); duckFor(buf.duration);
      s.onended = () => { if (speaking.get(who) === token) speaking.delete(who); };
    }));
    return dur;
  }
  function hush(who) { const v = speaking.get(who); speaking.delete(who); if (v?.s) fadeOut(v.s, .02); }
  function street() { // vendors calling from somewhere down the market
    if (!want.has('crowd') || !ready() || speaking.size || !book.shouts.length) return;
    if (shoutT-- > 0) return; shoutT = rnd(11, 20) | 0;
    let i; do i = Math.random() * book.shouts.length | 0; while (i === lastShout && book.shouts.length > 1); lastShout = i;
    load(book.shouts[i][0]).then(safe(b => { if (b && ready() && want.has('crowd')) source(b, { vol: rnd(.16, .24), pan: pick([-1, 1]) * rnd(.6, .9), to: loopBus }); }));
  }
  function air(f, f2, len, v) { // soft breath of wind: slipper in flight, near miss, skid
    const t = ctx.currentTime, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = gain(0, sfxBus); s.buffer = noiseBuf; s.loop = true; b.type = 'bandpass'; b.Q.value = .8;
    b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .35); g.gain.linearRampToValueAtTime(0, t + len); s.connect(b); b.connect(g); s.start(t, Math.random()); s.stop(t + len);
  }
  function moo(k = 1, n = 1.5) { // a water buffalo with an opinion; higher and shorter, an elephant
    const t = ctx.currentTime, g = gain(0, sfxBus), o = ctx.createOscillator(), o2 = ctx.createOscillator(), w = ctx.createOscillator(), wg = gain(3, o.frequency); o.type = 'sawtooth'; o2.type = 'triangle'; w.frequency.value = 5; w.connect(wg); wg.connect(o2.frequency);
    for (const q of [o, o2]) { q.frequency.setValueAtTime(92 * k, t); q.frequency.linearRampToValueAtTime(138 * k, t + n * .23); q.frequency.linearRampToValueAtTime(126 * k, t + n * .63); q.frequency.linearRampToValueAtTime(82 * k, t + n); }
    for (const [f0, f1, Q, v] of (k > 1 ? [[900, 1700, 2, .4], [2400, 3000, 4, .2]] : [[240, 520, 3, .5], [700, 980, 5, .16]])) { const b = ctx.createBiquadFilter(), k = gain(v, g); b.type = 'bandpass'; b.Q.value = Q; b.frequency.setValueAtTime(f0, t); b.frequency.linearRampToValueAtTime(f1, t + .5); b.frequency.linearRampToValueAtTime(f0, t + n); o.connect(b); o2.connect(b); b.connect(k); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .22); g.gain.setValueAtTime(.9, t + n * .66); g.gain.linearRampToValueAtTime(0, t + n); for (const q of [o, o2, w]) { q.start(t); q.stop(t + n + .05); }
  }
  const tone = (type, f0, f1, t, len, v, to = sfxBus) => { const o = ctx.createOscillator(), g = gain(0, to); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.02, len * .2)); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); o.start(t); o.stop(t + len + .02); return o; };
  const DEEP = { // made on the spot, nothing to download: a drum, a heartbeat, a bad lamp, a voice from the canal, a neck
    boom: t => { tone('sine', 120, 34, t, .9, .9); tone('triangle', 190, 60, t, .22, .35); air(300, 90, .4, .25); },
    heart: t => { tone('sine', 74, 40, t, .16, .8); tone('sine', 62, 36, t + .17, .18, .55); },
    buzz: t => { for (const d of [0, .09, .24]) tone('square', 100, 98, t + d, .06, .05); },
    woo: t => { for (const [f, d] of [[392, 0], [396, .02]]) { const o = tone('sine', f, f * .62, t + d, 1.9, .12), l = ctx.createOscillator(), a = gain(9, o.frequency); l.frequency.value = 5.2; l.connect(a); l.start(t); l.stop(t + 2); } air(500, 260, 1.8, .07); },
    creak: t => { for (let i = 0; i < 9; i++) tone('sawtooth', 150 + i * 16, 120 + i * 14, t + i * .055 + Math.random() * .02, .05, .06); }
  };
  const AIR = { wind: [260, 900, 1.6, .2], slipper: [500, 1500, .3, .22], whoosh: [400, 1600, .3, .2], skid: [1500, 600, .35, .14] };
  const bare = t => String(t ?? '').trim().replace(/^(พี่)?แบงค์\s*[:：]\s*/, '');

  return {
    get muted() { return muted; },
    unlock: safe(() => {
      if (!AC) return;
      if (!ctx) build();
      open(); if (ctx.state !== 'running' && !document.hidden) ctx.resume()?.catch?.(() => {});
    }),
    setMuted: safe(b => { muted = !!b; if (ctx) { master.gain.setTargetAtTime(muted ? 0 : .9, ctx.currentTime, .03); if (muted) for (const w of [...speaking.keys()]) hush(w); } }),
    /** 'title' | 'night0' | 'night1' | 'night2' | 'ending' | 'ride' | null */
    music: safe(mode => { const m = TRACKS.includes(mode) ? mode : null; if (m === song) return; song = m; if (ctx) { startSong(); preloadRide(); } }),
    sfx: safe(name => {
      if (!ready()) return; const now = ctx.currentTime;
      if (now - (lastPlay[name] ?? -1) < .05) return; lastPlay[name] = now;
      if (DEEP[name]) return void DEEP[name](now);
      if (name === 'moo') return void moo(); if (name === 'trumpet') return void moo(5.2, 1.1);
      if (AIR[name]) return void air(...AIR[name]);
      const d = SFX[name]; if (!d || !book) return; const [f, vol, rate = 1, times = [0]] = d;
      load(book.sfx[f][0]).then(safe(b => { if (b && ready() && ctx.currentTime - now < .4) for (const at of times) source(b, { vol, rate: rate * rnd(.97, 1.03), at, pan: name === 'farhorn' ? rnd(-.9, .9) : 0 }); }));
      if (name === 'laugh') duckFor(1.6);
    }),
    /** 'pour' | 'rain' | 'crowd' | 'traffic' | 'moto' */
    loop: safe((name, on) => { if (want.has(name) === !!on) return; if (on) want.add(name); else want.delete(name); if (ctx) syncLoops(); }),
    loopRate: safe((name, r) => { rates[name] = r; live[name]?.then(h => { if (h.s) h.s.playbackRate.setTargetAtTime(r, ctx.currentTime, .12); }); }),
    /** Plays the recording of an exact Thai line from data.js. Returns its length in seconds, 0 if there is none. */
    line: safe((th, who = 'x') => { if (!book) return 0; const e = book.lines[th] || book.lines[bare(th)]; return speak(e, who); }, 0),
    /** Seconds line() would take, 0 if it would stay silent. */
    lineSec: safe(th => ready() && book ? (book.lines[th] || book.lines[bare(th)])?.[1] || 0 : 0, 0),
    /** Plays "one <drink> please" in that customer's voice. Returns seconds, 0 if there is none. */
    want: safe(names => { for (const n of names) if (!wanted.includes('p_' + n + '.mp3')) wanted.push('p_' + n + '.mp3'); if (book) { const have = new Set(Object.values(book.packs).map(k => k[0])); preload(wanted.filter(f => have.has(f))); } }), // only the voices the next stage needs
    order: safe((type, drink) => { if (!book) return 0; preload(voiceFiles(type)); return speak(book.orders[type]?.[drink], type); }, 0),
    /** who is speaking through a mask: 'moto', 'king'... */
    cover: safe((who, on = true) => { if (on) covered.add(who); else if (who) covered.delete(who); else covered.clear(); }),
    voice() { /* kept for callers: people without a recording stay quiet */ }
  };
}
