import * as DATA from './data.js';
import { createWorld } from './world.js';
import { createCharacters } from './characters.js';
import { createUI } from './ui.js';
import { createAudio } from './audio.js';
import { createRide } from './ride.js';
import { createPost } from './post.js';
import { store, prefs, buzz, onPref } from './prefs.js';
import { STAGES, FREE, createStages, label, met, lineInfo, isLast } from './stages.js';
import { lucky, TEXT as LUCK } from './lucky.js';
import { CUSTOMERS as SIDE, ENDINGS as SIDE_END } from './lines.js';
import { CUSTOMERS as FEST, ENDINGS as FEST_END, TELLS, WORDS } from './fest.js';
import { createSnacks } from './snack.js';
import { createFoe, FOES } from './boss.js';

const D = { ...DATA, CUSTOMERS: { ...DATA.CUSTOMERS, ...SIDE, ...FEST }, ENDINGS: [...DATA.ENDINGS, ...SIDE_END, ...FEST_END], HELP: [...DATA.HELP,
  { zh: '看上面的點單，照順序點下面的按鈕，點一下就好。點錯了按退回。叫 Bank 哥沒反應？再按一次就丟拖鞋。', th: 'ดูออเดอร์ด้านบน แล้วแตะปุ่มด้านล่างตามลำดับ แตะครั้งเดียวพอ แตะผิดกดย้อนกลับ เรียกพี่แบงค์แล้วเงียบ? กดอีกทีรองเท้าลอยไปเอง' },
  { zh: '鍵盤：1～4 選材料、空白鍵拉茶和交杯、R 做小吃、Backspace 退回、F 叫 Bank、X 倒掉、A／D 轉頭、Esc 暫停。', th: 'คีย์บอร์ด: 1-4 เลือกส่วนผสม, Space ชักชาและส่งแก้ว, R ทำของกิน, Backspace ย้อนกลับ, F เรียกแบงค์, X เททิ้ง, A/D หัน, Esc พัก' }] };
D.TUTORIAL = { ...DATA.TUTORIAL, take: { zh: '有客人！點一下客人接單。', th: 'ลูกค้ามาแล้ว! แตะที่ลูกค้าเพื่อรับออเดอร์' } };
const NIGHT_LEN = 210, GOAL = 1555;
const SPAWN = [17, 14, 11.5], DECAY = [.07, .11, .14];
const BASES = ['tea', 'green', 'coffee', 'sala'], MIXES = ['milk', 'lime', 'soda'], TOPS = ['pearl', 'jelly', 'cream'];
const DEV = location.hash === '#dev';
const rand = (a, b) => a + Math.random() * (b - a), pickOne = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const canvas = document.getElementById('scene');
const world = createWorld(canvas);
const { THREE, camera } = world;
const post = createPost(world.renderer);
const chars = createCharacters(world);
const audio = createAudio();
let lang = store.get('lang', 'zh');
const tr = l => l == null ? '' : typeof l === 'string' ? l : (l[lang] ?? l.zh);
const unlocked = new Set(store.get('endings', []));

let phase = 'title', G = null, speed = 1, clock = 0;
let yaw = 0, pitch = -.12, tYaw = 0, tPitch = -.12;
let custId = 0;

const ride = createRide({ THREE, renderer: world.renderer, uiRoot: document.getElementById('ui'), audio, getLang: () => lang });
function startRide(role, story, then, o = {}) {
  phase = 'ride'; ui.hudVisible(false); ui.rain(false);
  ride.start({ role, story, ...o, onDone(res) { ride.stop(); world.resize(); then(res || {}); } });
}
const ui = createUI(document.getElementById('ui'), D, {
  start(skip) { audio.unlock(); ui.hideTitle(); if (skip) playStage(stages.next()); else goMap(); },
  selectOrder(id) { const c = G?.customers.find(c => c.id === id); if (!c || phase !== 'play') return; const turn = G.active !== c; G.active = c; refreshOrders(); guide(); aim(c.char.headPos(), !!tall); if (turn && !c.char.anim) c.char.play('wave'); const o = wanted(); if (o) ui.flash(o[stage()]); },
  ride(role) { audio.unlock(); ui.hideTitle(); startRide(role, false, goTitle); },
  callBank, laugh: press5, trash: trashCup,
  sfx: n => audio.sfx(n),
  pause: () => setPause(true), resume: () => setPause(false),
  home: () => goMap(),
  setLang(l) { lang = l; store.set('lang', l); document.documentElement.lang = l === 'th' ? 'th' : 'zh-Hant'; ui.setLang(l); ride.setLang(l); if (G && phase === 'play') { refreshOrders(); guide(false); } },
  setSound(on) { audio.setMuted(!on); store.set('sound', on); },
  reset() { store.reset(); location.reload(); }
});
const stages = createStages(document.getElementById('ui'), { store, getLang: () => lang, sfx: n => audio.sfx(n), onPlay: playStage, onTitle: goTitle });
document.documentElement.lang = lang === 'th' ? 'th' : 'zh-Hant'; ui.setLang(lang);
audio.setMuted(!store.get('sound', true));

/* ---------- flow ---------- */
function goTitle() {
  cleanup(); G = null; phase = 'title';
  world.setFest(false); world.setNight(8); world.setWeather('clear'); world.setPower(true); world.setShrine(true); world.setCup(null);
  ui.hudVisible(false); ui.rain(false); ui.blackout(false); ui.pause(false);
  stages.close(); ui.showTitle({ unlocked: [...unlocked] });
  audio.music('title'); look(0, -.08);
  chars.bank.play('hammock'); chars.cat.play('sit');
  greeter = chars.spawn('office', new world.THREE.Vector3(0, 0, -2.2), { variant: 1 }); greeter.play('wai').setMood('happy');
}
let greeter = null; // someone greets you with a wai on the title screen
function cleanup() { foe.clear(); eye = null; greeter?.remove(); greeter = null; snacks.clear();
  stages.idle(); audio.cover(null, false); chars.bank.away = false;
  if (!G) return;
  G.customers.forEach(c => { ui.clearBubble('c' + c.id); c.char.remove(); }); ui.clearBubbles(); G.cast = [];
  G.extras.forEach(c => c.remove());
  G.customers = []; G.extras = [];
  ui.choice(null); ui.setOrders([]); ui.setHint(null); ui.pickLevel(null, null); ui.pullMeter({ active: false }); ui.packMeter({ active: false });
  ui.live({ active: false }); ui.clearBubble('grandma'); ui.setCupInfo(null);
  ['pour', 'rain', 'crowd'].forEach(n => audio.loop(n, false));
  world.pour(null); world.setPull(false, 0); world.highlight(null);
}
function goMap(i) {
  cleanup(); G = null; phase = 'map'; ui.pause(false); ui.hideTitle(); ui.closeChat(); ui.hudVisible(false); ui.rain(false); ui.blackout(false);
  world.setFest(false); world.setNight(0); world.setWeather('clear'); world.setPower(true); world.setCup(null); chars.bank.play('hammock'); chars.cat.play('sit'); look(0, -.08);
  audio.music('title'); if (STAGES[i]?.endless) i = undefined; stages.map(i); { const f = folkOf(STAGES[i ?? stages.next()]); chars.tidy(f); chars.want(f); } // only who the next stage needs: small downloads
}
const folkOf = S => !S || S.ride ? [] : [...(S.folk || pool(S.night)), S.boss, ...(S.finale?.cast || []).map(c => c[0])].filter(Boolean);
function playStage(i) {
  cleanup(); // nobody from the last stage may still be standing there
  const S = STAGES[i], past = stages.story(i);
  G = { night: 0, t: 0, heart: 100, rating: 5, combo: 0, best: 0, bankT: 0, bankCall: 0, slipper: 0, catT: 0, laughT: 0, fives: [], customers: [], extras: [], cup: null, active: null, taught: { first: i !== 1 && stages.done(1) }, ...past, base: { ...past }, nightMoney: 0, stage: S, si: i };
  audio.want([S.line, ...(S.ride ? ['ride', 'moto'] : ['bank', ...folkOf(S), ...(i === 7 ? ['grandma'] : [])])].filter(Boolean));
  if (S.ride) return startRide(S.ride, true, res => { G.ride = { soul: res.soul ?? 0, best: res.best ?? 0, avg: res.avg ?? 0, skipped: !!res.skipped }; G.money += G.sMoney = Math.round(res.money || 0); phase = 'result'; stages.result(i, G, { lines: S.end }); }, { text: S.text, look: S.look });
  startNight(S.night);
}
function startNight(n) {
  const S = G.stage, N = S.line ? { drinks: S.drinks || Object.keys(D.DRINKS).filter(k => k !== 'redsoda'), weather: S.weather, chat: S.chat } : D.NIGHTS[n]; chars.want(folkOf(S));
  Object.assign(G, { N, night: n, t: G.stage.from, spawnT: 1.5, customers: [], extras: [], cup: null, active: null, wave: 0, boss: null, bossDone: 0, sRight: 0, sBest: 0, sSpot: 0, sAngry: 0, end: G.stage.to, events: (S.line ? S.events : D.EVENTS.filter(e => e.night === n && e.at >= S.from && e.at < S.to)).map(e => ({ ...e })).sort((a, b) => a.at - b.at), nightMoney: 0, nightServed: 0, dark: false, rushT: 0, live: null, pull: null, hold: null, grandma: null, glimpse: !!S.line, cast: [], fin: false, wantShrine: !S.line && n === 2 && !G.flags.shrine, bankBusy: 0, bankDone: false, idleT: 12, over: false });
  phase = 'overlay'; look(0, -.12);
  world.setFest(!!S.fest); snacks.start(S); chars.bank.away = !!S.noBank; world.setNight(S.look ?? n); world.setWeather(N.weather); world.setPower(true); world.setShrine(!!S.line || n === 0 || !!G.flags.shrine); world.setCup(null); ui.blackout(false);
  ui.setCupInfo(null); ui.rain(N.weather === 'rain'); ui.hudVisible(false);
  chars.bank.play('hammock'); chars.cat.play('sit'); foe.gloom(S.line === 'ghost');
  audio.music(tune()); if (S.mask) for (const w in TELLS) audio.cover(w);
  const card = () => stages.intro(G.si, () => {
    phase = 'play'; ui.hudVisible(true); hud(); guide(); audio.loop('crowd', true); audio.loop('rain', N.weather === 'rain'); if (document.hidden && !DEV) setPause(true);
  });
  if (S.from || !N.chat || stages.done(G.si)) card(); else ui.showChat(N.chat, card);
}
const tune = () => G.stage.fest ? 'mask' : 'night' + G.night;
function endNight() {
  if (G.over) return; G.over = true; phase = 'overlay';
  cleanup(); G.cup = null; world.setCup(null); world.setPower(true); ui.blackout(false); ui.hudVisible(false); audio.sfx('line');
  settle(); phase = 'result';
  const i = G.si; stages.result(i, G, { lines: G.stage.end || (G.stage.to === NIGHT_LEN ? D.NIGHTS[G.night].end : []), last: isLast(i) && finish });
}
// what this stage alone added, so replaying one never counts twice
function settle() { const b = G.base; G.sServed = G.served - b.served; G.sComplaints = G.complaints - b.complaints; G.sCat = G.cat - b.cat; G.sLaughs = G.laughs - b.laughs; G.sWork = G.bankWork - b.bankWork; }
const acc = () => G.served ? G.right / G.served : 0;
function finish() {
  Object.assign(G, stages.story(G.si, true), { flags: G.flags }); const side = lineInfo(G.si).end; if (side) return ending(side(G.flags)); // this run's choices decide the ending, not an older one's
  const f = G.flags;
  const rich = G.money >= GOAL;
  ending(f.grandma ? 'grandma' : rich && f.onAir >= 3 ? 'viral' : rich && acc() >= .9 && G.complaints <= 3 ? 'king' : G.cat >= 12 ? 'cat' : G.bankWork >= 240 ? 'bank' : rich ? 'rent' : 'chain');
}
function ending(id) {
  if (phase === 'ending') return;
  const i = G.si; phase = 'ending'; cleanup(); ui.hudVisible(false); ui.blackout(false); ui.rain(false);
  const isNew = !unlocked.has(id); unlocked.add(id); store.set('endings', [...unlocked]);
  audio.music('ending');
  ui.showEnding({ ending: D.ENDINGS.find(e => e.id === id), isNew, unlocked: [...unlocked], stats: { money: G.money, goal: G.stage?.line ? 555 : GOAL, served: G.served, rating: G.rating, accuracy: acc(), laughs: G.laughs, bankWork: Math.round(G.bankWork), cat: G.cat } }, { retry: () => id === 'beach' || id === 'home' ? playStage(i) : goMap(), home: () => goMap() });
}
let before = 'play';
function setPause(b) {
  if (phase === 'ride') return ride.setPaused(b);
  if (b && (phase === 'play' || phase === 'choice')) { before = phase; phase = 'pause'; release(); audio.loop('crowd', false); audio.loop('sizzle', false); ui.pause(true); }
  else if (!b && phase === 'pause') { phase = before; if (!G.fin && !G.grandma) audio.loop('crowd', true); ui.pause(false); }
}

/* ---------- helpers ---------- */
let tall = innerHeight > innerWidth * 1.3 ? .075 : 0, fit = tall, fitTo = tall, fitT = 0; addEventListener('resize', () => { tall = innerHeight > innerWidth * 1.3 ? .075 : 0; fitTo = tall; fitT = 0; }); // upright phones: lift the view so the order slip clears the guest's face
function look(y, p) { tYaw = y; tPitch = p; }
function aim(v, force) {
  const s = project(v);
  if (!force && s.front && Math.abs(s.nx) < .5 && s.ny < .55 && s.ny > -.72) return;
  const dx = v.x, dz = v.z, y = Math.atan2(-dx, -dz), d = Math.hypot(dx, dz);
  let dy = y - tYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  look(tYaw + dy, clamp(Math.atan2(v.y - 1.6, d) * .75, -.6, .25));
}
let glT = 0, glB = null; // a quick look at the grill, then back to wherever the player was facing
function glance(id) { const s = world.stations['snack_' + id], g = G; if (!s) return; const { y, p } = glB ??= { y: tYaw, p: tPitch }; clearTimeout(glT); aim(s.look, true); tYaw = clamp(tYaw, y - .7, y + .7); if (tall) tPitch = -.42; const a = tYaw, b = tPitch; glT = setTimeout(() => { glB = null; if (G === g && tYaw === a && tPitch === b) look(y, p); }, 1000); }
const tmp = new THREE.Vector3(), dir = new THREE.Vector3();
function project(v) {
  tmp.copy(v).sub(camera.position); camera.getWorldDirection(dir);
  const front = tmp.dot(dir) > .05;
  tmp.copy(v).project(camera);
  return { front, nx: tmp.x, ny: tmp.y, x: (tmp.x + 1) / 2 * innerWidth, y: (1 - tmp.y) / 2 * innerHeight };
}
function floatAt(v, text, kind) { const s = project(v); if (s.front) ui.floatText(text, s.x, s.y, kind); }
function speak(line, who, sec) { const d = audio.line?.(line?.th ?? '', who) || 0; if (!d) audio.voice(who, sec); return d; }
const nameOf = who => who === 'bank' ? 'Bank' : who === 'boss' ? { zh: '鳳姐', th: 'เจ๊หงส์' } : who === 'cat' ? { zh: '阿橘', th: 'ส้ม' } : who === 'me' ? { zh: '我', th: 'ฉัน' } : D.CUSTOMERS[who]?.name;
function say(who, line, sec = 3.2, voice = who) {
  const name = nameOf(who);
  let text = tr(line), tag = tr(name); const m = text.match(/^(Bank|แบงค์|พี่แบงค์)\s*[：:]\s*/);
  if (/^[（(]/.test(text)) tag = ''; else if (m) { text = text.slice(m[0].length); tag = 'Bank'; who = voice = 'bank'; }
  const d = /^[（(]/.test(text) ? 0 : speak(line, voice, Math.min(sec, 1.6)); sec = Math.max(sec, d + .6);
  ui.subtitle(tag, text, sec);
  if (who === 'bank') chars.bank.talk(sec * .7);
}
const chest = c => { const v = c.char.headPos(); v.y -= .3; return v; };
const above = c => { const v = c.char.headPos(); v.y += .34; return v; };
function bubble(c, line, sec = 3.5, ordering) {
  const d = ordering ? audio.order?.(c.type, c.order.drink) || 0 : 0; if (!d) sec = Math.max(sec, speak(line, c.type, 1) + .5);
  const s = project(above(c)); c.bubbleT = sec;
  ui.bubble('c' + c.id, tr(line).replace('{drink}', c.order ? tr(D.DRINKS[c.order.drink].name) : ''), s.x, s.y, sec, project(chest(c)).y);
  c.char.talk(Math.min(3, sec * .6)); return sec;
}
function heart(d) { G.heart = clamp(G.heart + d, 0, 100); }
function money(d, v) { G.money = Math.max(0, G.money + d); G.nightMoney += d; if (v) floatAt(v, (d > 0 ? '+' : '') + d + ' ฿', d > 0 ? 'money' : 'bad'); if (d > 0) audio.sfx('coin'); }
function rate(d) { G.rating = clamp(Math.round((G.rating + d) * 100) / 100, 1, 5); }
function hud() { ui.hud({ money: G.money, goal: G.stage.endless ? 0 : G.stage.line ? 555 : GOAL, heart: G.heart, rating: G.rating, served: G.served, timeLeft: G.stage.endless ? G.t : Math.max(0, G.end - G.t), timeTotal: G.stage.endless ? 0 : G.end - G.stage.from, night: G.night, tag: G.stage.endless ? { zh: `還能氣走 ${Math.max(0, 3 - G.sAngry)} 位`, th: `โกรธหนีได้อีก ${Math.max(0, 3 - G.sAngry)} คน` } : label(G.si), combo: G.combo, laughReady: G.laughT <= 0, bankReady: G.bankCall <= 0 });
  G.sCat = G.cat - G.base.cat; stages.play(G.si, G, G.boss);
  if (!G.cleared && met(G.stage.goals[0], G)) { G.cleared = true; ui.toast(stages.ok(), 'good'); audio.sfx('combo'); }
}

/* ---------- customers ---------- */
const foe = createFoe({ root: document.getElementById('ui'), tr, audio, camera, G: () => G, bubble, say, aim, toast: (t, k) => ui.toast(t, k), money, heart, above, buzz, shake: k => world.shake(k), burst: (k, v) => world.burst(k, v), chars,
  spill() { if (!G.cup) return; release(); stopPull(); setCup(null); audio.sfx('splash'); ui.pickLevel(null, null); guide(); } });
const snacks = createSnacks({ world, audio, ui, tr, G: () => G, money, heart, above, buzz, glance, playing: () => phase === 'play', known: () => stages.vet() });
const FOLK = ['auntie', 'moto', 'influencer', 'tourist', 'office', 'student'];
const pool = n => n === 2 ? [...FOLK, 'kid', 'kid', 'elephant'] : FOLK;
function newOrder() { const N = G.N; return { drink: pickOne(N.drinks), sweet: pickOne([0, 50, 100, 100, 150]), ice: pickOne(['none', 'less', 'normal', 'normal']), topping: Math.random() < .35 + G.night * .12 ? pickOne(TOPS) : 'none', pack: Math.random() < .5 ? 'bag' : 'lid' }; }
const ONE = ['boss', 'nak', 'pret', 'kuman', 'king']; // there is only one of each: the earlier visit is cleared before they come back
const alone = type => { if (ONE.includes(type)) for (const c of G.extras.filter(c => c.type === type)) { G.extras.splice(G.extras.indexOf(c), 1); c.remove(); } };
function spawnCustomer() {
  if (G.customers.length >= 7) return;
  const all = (G.stage.folk || pool(G.night)).filter(t => t !== G.stage.boss && !(ONE.includes(t) && G.customers.some(c => c.type === t))); if (!all.length) return;
  const recent = G.customers.map(c => c.type);
  const opts = all.filter(t => !recent.includes(t)), type = pickOne(opts.length ? opts : all);
  const first = G.night === 0 && !G.taught.first;
  const order = first
    ? { drink: 'thaitea', sweet: 50, ice: 'normal', topping: 'pearl', pack: 'lid' }
    : newOrder();
  G.taught.first = true; alone(type);
  const at = new THREE.Vector3(Math.random() < .5 ? -6 : 6, 0, -8.5);
  const m = disguise(type);
  const c = { id: ++custId, type, order, ...m, char: chars.spawn(type, at, m), state: 'queue', slot: -1, patience: D.CUSTOMERS[type].patience * [1.75, 1.45, 1.25][G.night] * (first ? 2 : 1) * (G.stage.endless ? Math.max(.62, 1.05 - G.t / 700) : 1) * (prefs.easy ? 1.8 : 1), nag: rand(9, 14) };
  c.max = c.patience; if (!first) snacks.want(c); if (m.ghost) c.char.eyes(G.dark ? 1 : G.stage.mask.eyes); G.customers.push(c); arrange();
}
/* the mask festival: anyone may be under there. Never three of a kind in a row, so nobody can win by always pressing the same button */
function disguise(type) {
  const M = G.stage.mask; if (!M || !TELLS[type]) return {};
  const run = G.kinds ||= [], used = G.customers.map(c => c.mask), n = run.length; let ghost = Math.random() < .48; if (n > 1 && run[n - 1] === run[n - 2]) ghost = !run[n - 1]; run.push(ghost);
  const free = [0, 1, 2, 3].filter(k => !used.includes(k)), T = TELLS[type];
  return { mask: pickOne(free.length ? free : [0, 1, 2, 3]), ghost, tell: pickOne(ghost ? T.ghost : Math.random() < M.lie ? T.fake : T.human) };
}
const waist = c => { const v = c.char.headPos(); v.y -= .72; v.x += .1; return v; };
/** a masked guest moves: a living one clanks, a ghost does not */
function jingle(c, asked) {
  const loud = c.type !== 'king' && (!c.ghost || G.stage.mask.bells); if (c.type !== 'king') { c.char.ring(loud); c.char.kick('hry', c.id % 2 ? 1.6 : -1.6); }
  if (loud) { audio.sfx('bell'); floatAt(chest(c), tr(WORDS.ding), 'good'); } else if (asked) floatAt(chest(c), tr(WORDS.hush), 'plain');
}
function poke(c) { if (c.pokeT > G.t) return; c.pokeT = G.t + .8; jingle(c, true); if (c.tell && c.state === 'ordered' && !(c.bubbleT > 0)) bubble(c, c.tell, 3); }
const stare = () => G.customers.forEach(c => { if (c.ghost) c.char.eyes(G.dark ? 1 : G.stage.mask.eyes); });
function parade() { // villagers in masks dance past behind the queue; they are only passing
  const own = G, side = Math.random() < .5 ? -1 : 1, who = G.stage.folk.filter(t => !G.customers.some(c => c.type === t)); audio.sfx('bell');
  for (let i = 0; i < Math.min(3, who.length); i++) { const p = chars.spawn(who[i], new THREE.Vector3(side * (7.5 + i * 1.5), 0, -4.25 - (i % 2) * .3), { mask: (i + custId) % 4 }); G.extras.push(p);
    p.moveTo(new THREE.Vector3(-side * 8.5, 0, p.group.position.z), 1.15 + i * .04, () => { const k = own.extras.indexOf(p); if (k >= 0) { own.extras.splice(k, 1); p.remove(); } }); (G.march ||= []).push(p); }
}
function spawnBoss() {
  const type = G.stage.boss; if (type === 'king') audio.cover('king');
  const c = { id: ++custId, type, order: newOrder(), char: chars.spawn(type, new THREE.Vector3(0, 0, -8.5), { variant: 1, ...(type === 'king' && { mask: 4 }) }), state: 'queue', slot: -1, patience: 105, nag: 12 };
  c.max = c.patience; G.boss = c; if (FOES[type]) foe.enter(c); else stages.bossIn(); audio.sfx('thunder'); world.shake(.35);
  G.customers.filter(x => x.state === 'queue').forEach(x => leave(x, 'neutral')); G.customers.unshift(c);
  const at = G.customers.filter(x => x.slot >= 0); // no free place at the counter: someone steps back in line for the boss
  if (at.length >= 3) { const y = at.find(x => x !== G.active && !x.cook && x.slot === 1) || at.find(x => x !== G.active && !x.cook) || at.find(x => x !== G.active), mid = at.find(x => x.slot === 1);
    if (mid !== y && mid.state !== 'walk') { mid.slot = y.slot; mid.char.moveTo(world.slots[mid.slot], 2.6, () => mid.char.face(camera.position)); }
    y.slot = -1; y.state = 'queue'; ui.clearBubble('c' + y.id); refreshOrders(); }
  arrange();
}
function arrange() {
  const used = new Set(G.customers.filter(c => c.slot >= 0).map(c => c.slot));
  let qi = 0;
  for (const c of G.customers) {
    if (c.state !== 'queue') continue;
    const free = [1, 0, 2].find(s => !used.has(s) && !(G.grandma && s === 1));
    if (free !== undefined) {
      used.add(free); c.slot = free; c.state = 'walk';
      c.char.moveTo(world.slots[free], 2.6, () => {
        if (c.state !== 'walk') return; c.state = 'wait'; c.char.face(camera.position); c.char.play('wave');
        c.auto = 1.3; if (c.mask != null) jingle(c);
      });
    } else c.char.moveTo(world.queueSpot(qi++), 2.2, () => c.char.face(camera.position));
  }
}
function takeOrder(c) {
  if (c.state !== 'wait') return;
  c.state = 'ordered'; c.patience = Math.min(c.max, c.patience + 8);
  const d = bubble(c, pickOne(D.CUSTOMERS[c.type].order), 3.5, true); audio.sfx('click'); if (c.tell) c.tellT = d + .5;
  if (!G.active) G.active = c;
  refreshOrders(); guide();
}
function refreshOrders() {
  ui.setOrders(G.customers.filter(c => c.state === 'ordered').map(c => ({ id: c.id, ...c.order, type: c.mask != null ? 'm' + c.mask : c.type === 'king' ? 'm4' : c.type, patience: clamp(c.patience / c.max, 0, 1), active: c === G.active })));
}
function leave(c, mood) {
  c.state = 'gone'; c.slot = -1; c.char.setMood(mood);
  const i = G.customers.indexOf(c); if (i >= 0) G.customers.splice(i, 1);
  G.extras.push(c.char); (G.going ||= []).push(c);
  const ex = c.char, g = G;
  setTimeout(() => { if (G !== g || !g.extras.includes(ex)) return; ex.moveTo(new THREE.Vector3(rand(0, 1) < .5 ? -7 : 7, 0, -6), 2.8, () => { const k = g.extras.indexOf(ex); if (k >= 0) { g.extras.splice(k, 1); ex.remove(); } }); }, mood === 'angry' ? 500 : 1900);
  if (G.active === c) { G.active = G.customers.find(x => x.state === 'ordered') || null; if (tall && G.active) setTimeout(() => { if (G === g && G.active) aim(G.active.char.headPos()); }, 900); } // upright phones: turn to whoever is next
  arrange(); refreshOrders(); guide();
}
function check(o, k) {
  const d = D.DRINKS[o.drink], bad = [];
  if (k.base !== d.base || (k.mix || 'none') !== d.mix) bad.push('drink');
  if ((k.sweet ?? 0) !== o.sweet) bad.push('sweet');
  if ((k.ice || 'none') !== o.ice) bad.push('ice');
  if ((k.topping || 'none') !== o.topping) bad.push('topping');
  if (k.pack !== o.pack) bad.push('pack');
  return bad;
}
function serve(c, guess) {
  if (G.grandma && c === G.grandma) return serveGrandma();
  if (c.state !== 'ordered') return takeOrder(c);
  if (!G.cup) { G.active = c; refreshOrders(); if (c.mask != null || c.type === 'king') poke(c); return guide(); }
  if (c.mask != null && (!guess || !G.cup.pack)) { G.active = c; refreshOrders(); poke(c); return guide(); } // who is it? the two buttons ask
  if (!G.cup.pack) { G.active = c; refreshOrders(); audio.sfx('fail'); return guide(); }
  const bad = check(c.order, G.cup), price = D.DRINKS[c.order.drink].price, v = c.char.headPos(), C = D.CUSTOMERS[c.type];
  const other = bad.length && G.customers.find(x => x !== c && x.state === 'ordered' && !check(x.order, G.cup).length);
  if (other) return serve(other);
  audio.sfx('serve'); G.served++; G.nightServed++; const fast = !bad.length && foe.paid(c);
  const { perfect, pack, topping } = G.cup, g = G, hex = D.DRINKS[c.order.drink].color; if (c === G.boss && G.bossDone) c.char.setDrink?.(null); world.giveCup(() => c.char.handPos(), () => { if (G !== g || !c.char.group.parent || (bad.length && c.state !== 'gone')) return; c.char.setDrink?.(hex, pack, topping); if (!bad.length) c.char.play(pickOne(['jump', 'dance', 'sip', 'sip'])); }); setCup(null); c.char.play('take');
  if (!bad.length) {
    buzz(18); G.right++; G.sRight++; G.combo++; G.best = Math.max(G.best, G.combo); G.sBest = Math.max(G.sBest, G.combo);
    const seen = guess ? (guess === 'ghost') === !!c.ghost : null, T = TELLS[c.type];
    const luck = lucky(c.order, D.DRINKS), tip = (seen ? 15 : 0) + (Math.round(clamp(c.patience / c.max, 0, 1) * 14) + (perfect ? 6 : 0) + Math.min(G.combo, 8) * 2) * (luck ? 2 : 1) * (fast ? 2 : 1);
    const mv = above(c); mv.x += .42; if (seen !== false) money(price + tip, mv); if (seen) G.sSpot++; heart(4); rate(.04); world.burst('money', v); world.burst('heart', v);
    audio.sfx(G.combo > 2 ? 'combo' : 'perfect');
    bubble(c, seen === false ? (c.ghost ? T.cash : T.free) : seen && c.ghost ? T.thanks : pickOne(C.happy), 2.6);
    if (seen === false) ui.toast(tr(c.ghost ? WORDS.leaf : WORDS.free), 'bad'); else if (seen) { ui.toast(`${tr(WORDS.hit)} +฿15`, 'good'); if (c.ghost) world.burst('star', v); } else if (luck) { ui.toast(tr(LUCK.hit) + ' +฿' + tip, 'good'); world.burst('star', v); } else if (G.combo > 2) ui.toast(tr(D.UI.combo) + ' ×' + G.combo, 'good');
    if (c === G.boss && ++G.bossDone < 3) { c.order = newOrder(); c.patience = Math.min(c.max, c.patience + 14); G.active = c; refreshOrders(); bubble(c, pickOne(C.order), 3.5, true); foe.cup(); foe.more(c, G.bossDone === 1 ? 30 : 26, true); }
    else if (again(c)) { c.more = true; c.order = newOrder(); c.patience = Math.min(c.max, c.patience + c.max * .4); G.active = c; refreshOrders(); bubble(c, pickOne(MORE), 3); foe.more(c, 28); }
    else { if (c === G.boss) { foe.out(c, true); G.boss = null; world.burst('star', v); world.shake(.3); heart(20); } leave(c, 'happy'); }
  } else {
    G.combo = 0; audio.sfx('wrong'); buzz([30, 50, 30]);
    const names = bad.map(b => b === 'drink' ? tr(D.DRINKS[c.order.drink].name) : tr(D.LABELS[b][c.order[b]])).join('、');
    ui.toast(tr(D.UI.wrong) + '：' + names, 'bad'); bubble(c, pickOne(C.wrong), 3);
    if (c === G.boss || bad.includes('drink') || bad.length > 1) { G.complaints++; heart(-9); rate(-.2); c.patience *= .75; c.char.setMood('shock'); c.char.play('stomp'); world.shake(.25); if (!G.active) G.active = c; }
    else { heart(-3); rate(-.05); money(Math.round(price / 2), v); leave(c, 'annoyed'); }
  }
  hud(); guide();
}
/** now and then a happy guest wants one more, at once */
const MORE = [{ zh: '等一下！朋友也要一杯！', th: 'เดี๋ยวก่อน! เพื่อนเอาด้วยแก้วนึง!' }, { zh: '太好喝了，再一杯！車快開了！', th: 'อร่อยมาก ขออีกแก้ว! รถจะออกแล้ว!' }, { zh: '老闆加單！我媽在電話裡催！', th: 'สั่งเพิ่ม! แม่โทรมาเร่งแล้ว!' }];
const again = c => !c.more && !(c.snack && !c.ate) && c.mask == null && !G.boss && !G.bossed && !G.dark && !G.live && !foe.rushed && G.sRight >= 2 && (G.stage.endless || (G.stage.bossAt || G.end) - G.t > 30) && !(G.si === 1 && G.sRight < 3) && (G.sRight - (G.moreAt || 0) >= 3 || Math.random() < .25) && !!(G.moreAt = G.sRight);
function stormOff(c) {
  bubble(c, pickOne(D.CUSTOMERS[c.type].angry), 2.6); world.burst('angry', c.char.headPos());
  audio.sfx('angry'); ui.toast(tr(D.UI.left_angry), 'bad'); G.combo = 0; G.complaints++; G.sAngry++; heart(-11); rate(-.25); world.shake(.3);
  c.char.play('stomp'); leave(c, 'angry'); guide();
  if (c === G.boss) { foe.out(c, false); G.boss = null; G.lost = 2.2; }
  buzz(80); if (G.stage.endless && G.sAngry >= 3) G.lost = 2.2;
}

/* ---------- cup and stations ---------- */
function setCup(c) { G.cup = c; world.setCup(c); ui.setCupInfo(c); }
function touch() { setCup(G.cup); }
function trashCup() {
  if (phase !== 'play' || !G.cup) return;
  release(); setCup(null); stopPull(); audio.sfx('trash'); audio.sfx('splash'); world.pulse('trash'); ui.pickLevel(null, null); guide();
}
function nextStep() {
  if (G.grandma?.state === 'ordered' && G.cup?.pack) return 'serve';
  const c = G.active, k = G.cup;
  if (!c) return G.customers.some(c => c.state === 'wait') ? 'take' : null;
  const o = c.order, d = D.DRINKS[o.drink];
  if (!k) return 'cup';
  if (k.pack) return 'serve';
  if (k.pulled) return o.pack;
  if (k.baseFill < .8) return k.base || d.base;
  if (d.mix !== 'none' && !k.mix) return d.mix;
  if (o.sweet && k.sweet == null) return 'sugar';
  if (o.ice !== 'none' && k.ice == null) return 'ice';
  if (o.topping !== 'none' && !k.topping) return o.topping;
  return 'pull';
}
const NONE = { zh: '不加', th: 'ไม่ใส่' };
const STEP_TITLE = {
  base: { zh: '選茶底', th: 'เลือกน้ำชา' }, mix: { zh: '加什麼？', th: 'ผสมอะไร?' }, sweet: { zh: '甜度', th: 'ความหวาน' }, ice: { zh: '冰塊', th: 'น้ำแข็ง' },
  topping: { zh: '配料', th: 'ท็อปปิ้ง' }, pull: { zh: '拉茶', th: 'ชักชา' }, pack: { zh: '怎麼裝？', th: 'ใส่ถุงหรือแก้ว?' }, serve: { zh: '完成！', th: 'เสร็จแล้ว!' },
  dark: { zh: '停電了！', th: 'ไฟดับ!' }, fix: { zh: '打開電箱', th: 'เปิดเบรกเกอร์' }, give: { zh: '交給客人', th: 'ส่งให้ลูกค้า' }, start: { zh: '開始拉茶', th: 'เริ่มชักชา' }, offer: { zh: '供奉神龕', th: 'ถวายศาล' }
};
const ORDER = ['base', 'mix', 'sweet', 'ice', 'topping'];
function stage() {
  const k = G.cup; if (G.dark) return 'dark'; if (!k) return 'base'; if (k.pack) return 'serve'; if (k.pulled) return 'pack';
  return ORDER.find(f => k[f] == null) || 'pull';
}
function wanted() { const g = G.grandma; if (g) return null; const o = G.active?.order; return o && { ...o, base: D.DRINKS[o.drink].base, mix: D.DRINKS[o.drink].mix }; }
function guide() {
  if (!G || phase !== 'play') return;
  world.highlight(G.dark ? 'breaker' : null); ui.setHint(null);
  if (G.pull || G.fin || (G.grandma && G.grandma.state !== 'ordered')) return ui.tray(null);
  const st = stage(), S = D.LABELS.station, o = wanted(), helped = G.night === 0 && G.right < 3;
  const opts = { dark: [['fix', STEP_TITLE.fix, 'power']], serve: [['give', STEP_TITLE.give, 'serve']], pull: [['start', STEP_TITLE.start, 'pull']],
    base: BASES.map(v => [v, S[v], 'base']), mix: [...MIXES.map(v => [v, S[v], 'mix']), ['none', NONE, 'topping']], sweet: [0, 50, 100, 150].map(v => [v, v + '%', 'sweet']),
    ice: ['none', 'less', 'normal'].map(v => [v, D.LABELS.ice[v], 'ice']), topping: [['none', NONE, 'topping'], ...TOPS.map(v => [v, S[v], 'topping'])], pack: ['bag', 'lid'].map(v => [v, S[v], 'pack']) }[st];
  const who = st === 'serve' && G.active?.mask != null; if (who) opts.splice(0, 1, ['human', WORDS.human, 'cash'], ['ghost', WORDS.ghost, 'leaf']);
  if (st === 'serve' && G.wantShrine && G.cup.base === 'sala' && G.cup.mix === 'soda') opts.push(['shrine', STEP_TITLE.offer, 'topping']);
  ui.tray({ stage: st, title: who ? WORDS.ask : STEP_TITLE[st], opts, hot: helped && o && !who ? (opts.length === 1 ? opts[0][0] : o[st]) : null, undo: !!G.cup && !G.cup.pulled }, choose);
}
function choose(v) {
  if (phase !== 'play') return;
  const st = stage(), k = G.cup;
  if (v === 'undo') return undo();
  if (st === 'dark') { aim(world.stations.breaker.look, true); setTimeout(() => look(0, -.12), 700); return fixPower(); }
  if (st === 'base') { if (!k) act('cup'); press(v); world.pulse(v); return guide(); }
  if (st === 'pull') return act('pull');
  if (st === 'pack') return v === 'bag' ? press('bag') : act('lid');
  if (st === 'serve') { if (v === 'shrine') { aim(world.stations.shrine.look, true); setTimeout(() => look(0, -.12), 1800); return offer(); } const c = G.grandma || G.active || G.customers.find(c => c.state === 'ordered'); return c ? serve(c, v === 'human' || v === 'ghost' ? v : undefined) : audio.sfx('fail'); }
  k[st] = v; world.pulse(st === 'sweet' ? 'sugar' : st === 'ice' ? 'ice' : v); audio.sfx(v === 'none' || v === 0 ? 'click' : st === 'sweet' ? 'sugar' : st === 'ice' ? 'ice' : v); touch(); guide();
}
function undo() {
  const k = G.cup; if (!k || k.pulled) return; stopPull();
  const f = [...ORDER].reverse().find(f => k[f] != null); audio.sfx('click');
  if (!f || f === 'base') { release(); setCup(null); } else { k[f] = null; touch(); } guide();
}
function act(id) {
  if (phase !== 'play') return;
  const k = G.cup;
  world.pulse(id);
  if (id === 'bank') return throwSlipper();
  if (id === 'cat') return petCat();
  if (id === 'ticket') return askHome();
  if (id === 'breaker') return fixPower();
  if (id === 'shrine') return offer();
  if (id === 'trash') return trashCup();
  if (id === 'cup') { if (!k) { setCup({ base: null, baseFill: 0, mix: null, sweet: null, ice: null, topping: null, pulled: false, pack: null }); audio.sfx('cup'); } return guide(); }
  if (!k) { audio.sfx('fail'); return guide(); }
  if (k.pack || (k.pulled && id !== 'bag' && id !== 'lid')) { audio.sfx('fail'); return guide(); }
  if (MIXES.includes(id)) { k.mix = k.mix === id ? null : id; audio.sfx(id); touch(); return guide(); }
  if (TOPS.includes(id)) { k.topping = k.topping === id ? null : id; audio.sfx(id); touch(); return guide(); }
  if (id === 'sugar') return ui.pickLevel('sweet', v => { if (G?.cup === k) { k.sweet = +v; audio.sfx('sugar'); touch(); guide(); } });
  if (id === 'ice') return ui.pickLevel('ice', v => { if (G?.cup === k) { k.ice = v; audio.sfx('ice'); touch(); guide(); } });
  if (id === 'pull') { if (!k.base) { audio.sfx('fail'); return guide(); } release(); k.baseFill = 1; touch(); return startPull(); }
  if (id === 'lid') { if (!k.pulled) { audio.sfx('fail'); return guide(); } release(); k.pack = 'lid'; audio.sfx('pack'); touch(); return guide(); }
}
function press(id) { // hold-type stations
  if (phase !== 'play') return false;
  const k = G.cup;
  if (BASES.includes(id) && k && !k.pulled) {
    if (k.base && k.base !== id) k.baseFill = 0;
    if (k.baseFill >= 1) { guide(); return true; }
    k.base = id; ui.setCupInfo(k); G.hold = { id, kind: 'pour' }; world.pour(id); audio.loop('pour', true); return true;
  }
  if (id === 'bag' && G.hold?.kind === 'bag') return true;
  if (id === 'bag' && k?.pulled && !k.pack) { G.hold = { id, kind: 'bag', p: 0 }; return true; }
  return false;
}
function release() {
  if (!G?.hold) return; const h = G.hold; G.hold = null;
  world.pour(null); audio.loop('pour', false); ui.packMeter({ active: false });
  if (h.kind === 'pour') { if (G.cup?.base) { G.cup.baseFill = 1; touch(); } guide(); }
}
function startPull() { G.pull = { t: 0, p: 0, good: 0, taps: 0 }; ui.tray(null); ui.setHint(D.TUTORIAL.pull); world.highlight(null); look(0, -.1); }
function stopPull() { if (G?.pull) { G.pull = null; world.setPull(false, 0); ui.pullMeter({ active: false }); } }
const beside = ph => new THREE.Vector3(ph > 0 ? -.62 : .62, .98, -1.25); // next to the mug that catches the tea, not on the guest's face
function pullTap() {
  const P = G.pull, a = Math.abs(P.phase); if (P.t - (P.last ?? -1) < .22) return;
  P.last = P.t; P.taps++;
  const centre = new THREE.Vector3(0, 1.5, -1.6);
  if (a > .55) { P.p += .5; P.good++; audio.sfx('pull'); floatAt(centre, tr(D.UI.perfect), 'good'); world.burst('star', beside(P.phase)); }
  else { P.p += .25; audio.sfx('splash'); world.shake(.12); floatAt(centre, tr(D.UI.good), 'plain'); }
  if (P.p >= 1) { const k = G.cup; k.pulled = true; k.perfect = P.good === P.taps; stopPull(); audio.sfx(k.perfect ? 'perfect' : 'pull'); touch(); guide(); }
}

/* ---------- Bank, cat, laugh, shrine ---------- */
/** a look over the shoulder: the counter steps aside and the camera takes in all of him, then back to work (or at once with a tap) */
let eye = null, turned = 0;
function seeBank(sec) { if (foe.busy || G.pull || G.hold) return; eye = { t: sec, y: eye ? eye.y : tYaw, p: eye ? eye.p : tPitch, g: G }; }
function unsee() { if (!eye) return false; const e = eye; eye = null; if (e.g === G) look(e.y, e.p); return true; }
function watchBank(dt) {
  if (eye && (phase !== 'play' || eye.g !== G || foe.busy || G.dark || (eye.t -= dt) <= 0)) unsee();
  if (eye) { const h = chars.bank.headPos(), k = world.stations.bank.look, up = !G.stage.noBank && h.y > 1.32, x = up ? h.x : k.x, z = up ? h.z : k.z, d = Math.hypot(x, z); let dy = Math.atan2(-x, -z) - tYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); look(tYaw + dy, up ? -.32 : Math.atan2(.72 - 1.6, d)); }
  const back = phase === 'play' && !!G && !G.dark && !G.pull && (!!eye || Math.cos(yaw) < -.35); turned += ((back ? 1 : 0) - turned) * (1 - Math.exp(-dt * 9)); if (turned < .001) turned = 0; document.body.classList.toggle('bankview', back);
}
function callBank() {
  if (phase !== 'play') return;
  if (G.stage.noBank) { if (G.bankCall > 0) return; G.bankCall = 7; seeBank(2.4); return say('cat', WORDS.empty, 3.4); }
  if (G.bankCall > 0) { if (G.slipper > 0 || G.bankBusy > 0) return; seeBank(2.3); return throwSlipper(); }
  G.bankCall = 7; seeBank(2.1);
  if (G.bankBusy > 0) return say('bank', pickOne(D.BANK.work));
  if (Math.random() < .3 + (G.flags.kind ? .1 : 0) + (G.woke > 0 ? .4 : 0)) bankWork();
  else { chars.bank.play(pickOne(['excuse', 'inhaler', 'phone'])); say('bank', pickOne(D.BANK.excuse), 3.8); heart(-1); }
}
function bankWork() { G.bankBusy = 22; chars.bank.play('work'); say('bank', pickOne(D.BANK.work), 3.5); ui.toast('Bank!', 'good'); }
function throwSlipper() {
  if (G.stage.noBank) return callBank();
  if (G.slipper > 0) return G.bankCall > 0 ? undefined : callBank();
  G.slipper = 14; audio.sfx('slipper');
  const own = G; world.throwSlipper(() => {
    if (!G || G !== own) return; audio.sfx('hit'); chars.bank.play('hit'); say('bank', pickOne(D.BANK.hit)); world.shake(.2); heart(5); G.sHit = 1; G.woke = 12; G.bankCall = 0;
  });
}
function petCat() {
  if (G.catT > 0) { chars.cat.play('stare'); audio.sfx('meow'); return; }
  G.catT = 22; G.cat++; heart(6); audio.sfx('meow'); chars.cat.play(pickOne(['stretch', 'knock', 'tail'])); say('cat', pickOne(D.CAT.lines)); world.burst('heart', world.stations.cat.look);
}
function press5() {
  if (phase !== 'play') return;
  const n = clock; G.fives = G.fives.filter(t => n - t < 1.6); G.fives.push(n); audio.sfx('click'); if (foe.laugh()) return void (G.fives = []);
  ui.floatText('5', innerWidth / 2 + (G.fives.length - 2) * 60, innerHeight * .42, 'plain');
  if (G.fives.length < 3) return; G.fives = [];
  if (G.live ? G.laughT > 26 : G.laughT > 0) return ui.toast(tr(D.UI.laugh) + ' ' + Math.ceil(G.laughT) + 's', 'plain');
  G.laughT = 30; G.laughs++; heart(G.heart < 35 ? 30 : 18); ui.laugh(); audio.sfx('laugh'); world.shake(.35);
  world.burst('laugh', new THREE.Vector3(0, 1.7, -2));
  G.customers.forEach(c => { if (c.slot >= 0) { c.char.setMood('laugh'); c.patience = Math.min(c.max, c.patience + 5); c.moodT = 2.5; } });
  chars.bank.setMood('laugh'); say('me', pickOne(D.LAUGH), 3.2);
  if (G.live) { G.flags.onAir = (G.flags.onAir || 0) + 1; G.sAir = 1; G.live.boost = true; if (G.flags.onAir <= 3) money(55, new THREE.Vector3(0, 1.6, -2)); }
}
function offer() {
  if (G.cup?.pack && G.cup.base === 'sala' && G.cup.mix === 'soda') {
    setCup(null); world.setShrine(true); G.flags.shrine = true; G.wantShrine = false; heart(20); audio.sfx('perfect');
    world.burst('star', world.stations.shrine.look); ui.toast(tr(D.UI.shrine), 'good'); chars.cat.play('stare'); say('cat', pickOne(D.GRANDMA.glimpse), 4); guide();
  } else { ui.toast(tr(D.TUTORIAL.shrine), 'plain'); }
}
function fixPower() {
  if (!G.dark) return; G.dark = false; if (G.darkT <= 12) G.sFix = 1; world.setPower(true); ui.blackout(false); audio.sfx('power'); audio.music(tune()); stare(); heart(6); world.burst('star', world.stations.breaker.look); guide();
}
function askHome() { modal(tr(D.ENDINGS.find(e => e.id === 'home').title) + '？', [tr(D.UI.home), tr(D.UI.resume)], i => { if (i === 0) ending('home'); }); }
function modal(title, options, cb) {
  phase = 'choice'; release(); audio.loop('sizzle', false); const g = G;
  ui.choice(title, options, i => { if (G !== g) return; phase = 'play'; cb(i); if (phase === 'play') { hud(); guide(); } });
}

/* ---------- story events ---------- */
function runEvent(e) {
  const who = e.who, text = tr(e.text);
  if (e.kind === 'choice') speak(e.text, who, 1.4);
  if (e.kind === 'choice') return modal(tr(nameOf(who)) + '：' + text, e.options.map(o => tr(o.text)), i => {
    const o = e.options[i], f = o.fx || {}; if (f.money) money(f.money, new THREE.Vector3(0, 1.5, -2)); if (f.heart) heart(f.heart); if (f.rating) rate(f.rating); if (f.flag) G.flags[f.flag] = true; if (f.add) { G.flags[f.add] = (G.flags[f.add] || 0) + 1; G['s_' + f.add] = (G['s_' + f.add] || 0) + 1; world.burst('heart', new THREE.Vector3(0, 1.5, -1.8)); audio.sfx('combo'); }
    say(who, o.reply, 4);
  });
  if (e.text) say(who, e.text, 4.5);
  if (e.kind === 'parade') return parade();
  if (e.kind === 'live') {
    const inf = chars.spawn('influencer', new THREE.Vector3(5, 0, -5)); G.extras.push(inf);
    inf.moveTo(new THREE.Vector3(1.75, 0, -2.5), 2.6, () => { inf.face(camera.position); inf.play('film'); });
    G.live = { t: 24, v: 55, char: inf }; ui.toast(tr(D.UI.live), 'good');
  } else if (e.kind === 'blackout') {
    G.dark = true; G.darkT = 0; world.setPower(false); ui.blackout(true); audio.sfx('thunder'); audio.sfx('power'); audio.music(null); world.shake(.5); release(); stopPull();
    G.customers.forEach(c => { if (c.slot >= 0) { c.char.setMood('shock'); c.moodT = 3; } }); stare(); guide();
  } else if (e.kind === 'shrine') { if (!G.flags.shrine) { G.wantShrine = true; guide(); world.setShrine(false); ui.toast(tr(D.TUTORIAL.shrine), 'good'); chars.cat.play('stare'); } }
  else if (e.kind === 'splash') { world.splash(); ui.splash(); audio.sfx('splash'); world.shake(.6); heart(6); G.customers.forEach(c => { if (c.slot >= 0) c.char.play('splash'); }); }
  else if (e.kind === 'rush') { G.rushT = 34; audio.sfx('tuk'); ui.toast(text, 'bad'); }
}
function glimpse() {
  G.glimpse = true; const g = chars.spawn('grandma', new THREE.Vector3(3.4, 0, -8)); G.extras.push(g); g.face(camera.position);
  chars.cat.play('stare'); say('cat', pickOne(D.GRANDMA.glimpse), 4.5); const own = G;
  setTimeout(() => { if (G === own && own.extras.includes(g)) { own.extras.splice(own.extras.indexOf(g), 1); g.remove(); } }, 11000);
}
/* the last scene of a side story: the cast walks up, talks, and waits for the player's word */
function startFinale(F) {
  for (const c of G.going || []) ui.clearBubble('c' + c.id); G.going = [];
  G.fin = true; G.active = null; if (G.cup) setCup(null); stopPull(); release(); audio.loop('crowd', false); audio.music(F.music); look(0, -.1); if (F.look) { world.setNight(F.look); world.setWeather('clear'); }
  for (const [type, x, z, mood] of F.cast) { alone(type); const c = { id: ++custId, type, slot: 0, state: 'talk', char: chars.spawn(type, new THREE.Vector3(x < 0 ? -6 : 6, 0, -5.5), { variant: 0, ...(type === 'king' && { mask: 4 }) }) }; if (type !== 'king') audio.cover(type, false); G.cast.push(c); G.extras.push(c.char); c.char.moveTo(new THREE.Vector3(x, 0, z), 2.6, () => { c.char.face(camera.position); c.char.setMood(mood); }); }
  const show = ([who, l]) => { const c = G.cast.find(c => c.type === who); if (!c) { say(who, l, 4); return 3.4; } G.cast.forEach(o => { if (o !== c) { ui.clearBubble('c' + o.id); o.bubbleT = 0; } }); return bubble(c, l, 3.6); };
  guide(); sequence([null, ...F.lines], l => l ? show(l) : 2.2, 3.2, () => modal(tr(F.ask), F.options.map(o => tr(o.text)), i => {
    const o = F.options[i]; if (o.slipper) { audio.sfx('slipper'); audio.sfx('hit'); world.shake(.2); }
    if (o.flag === 'found') { const k = G.cast.find(c => c.type === 'king'); k?.char.unmask(); audio.cover('king', false); G.flags.found = true; audio.sfx('laugh'); world.burst('laugh', new THREE.Vector3(0, 1.6, -1.9)); }
    else if (o.flag) { G.flags[o.flag] = true; audio.sfx('perfect'); world.burst('heart', new THREE.Vector3(0, 1.6, -1.9)); G.cast.forEach(c => c.char.setMood('love')); }
    sequence(o.lines, show, 3.2, endNight);
  }));
}
const narr = (c, l, sec) => /^[（(]/.test(l.zh) ? (say('cat', l, sec), sec) : bubble(c, l, sec);
function grandmaArrives() {
  const c = { id: ++custId, type: 'grandma', char: chars.spawn('grandma', new THREE.Vector3(0, 0, -9)), state: 'walk', tries: 0, patience: 1e9, max: 1e9, slot: 1 };
  G.grandma = c; G.active = null; [...G.customers].forEach(x => leave(x, 'neutral')); if (G.cup) setCup(null); stopPull(); release(); guide();
  G.extras.push(c.char); audio.loop('crowd', false); look(0, -.12); chars.cat.play('stare'); audio.music('ending');
  c.char.moveTo(world.slots[1], 1.5, () => { c.state = 'ordered'; c.char.face(camera.position); grandmaHint(true); guide(); });
}
function grandmaHint(first) {
  const c = G.grandma, lines = [...(first ? D.GRANDMA.arrive : []), ...D.GRANDMA.hint]; sequence(lines, l => narr(c, l, 4.6), 4.7);
}
function sequence(lines, show, gap, done) { const own = G; own.seq = { lines: [...lines], show, gap, t: 0, done }; }
function serveGrandma() {
  const c = G.grandma; if (c.state !== 'ordered') return;
  if (!G.cup?.pack) return grandmaHint(false);
  const bad = check({ drink: 'thaitea', sweet: 150, ice: 'none', topping: 'none', pack: 'bag' }, G.cup); setCup(null); audio.sfx('serve');
  if (!bad.length) {
    c.state = 'done'; ui.tray(null); G.flags.grandma = true; c.char.setMood('love'); world.burst('heart', c.char.headPos()); audio.sfx('perfect'); chars.bank.play('awake');
    sequence(D.GRANDMA.right, l => narr(c, l, 5), 5.1, endNight);
  } else if (++c.tries >= 2) { c.state = 'done'; ui.tray(null); sequence([pickOne(D.GRANDMA.wrong)], l => narr(c, l, 4), 4.2, endNight); }
  else { const w = pickOne(D.GRANDMA.wrong); sequence([w, ...D.GRANDMA.hint], l => narr(c, l, 4.4), 4.5); guide(); }
}

/* ---------- loop ---------- */
let uiT = 0;
function step(dt) {
  snacks.step(dt); foe.step(dt); G.t += dt; if (G.stage.endless) G.night = Math.min(2, G.t / 100 | 0); heart(-DECAY[G.night] * dt * (G.dark ? 4 : 1) * (prefs.easy ? .5 : 1));
  for (const k of ['bankCall', 'slipper', 'catT', 'laughT', 'woke', 'rushT']) G[k] = Math.max(0, (G[k] || 0) - dt);
  if (G.seq) { const s = G.seq; s.t -= dt; if (s.t <= 0) { if (s.lines.length) { s.t = Math.max(s.gap, (s.show(s.lines.shift()) || 0) + .3); } else { G.seq = null; s.done?.(); if (phase !== 'play') return; } } }
  const left = G.end - G.t, span = G.end - G.stage.from, at = (G.t - G.stage.from) / span; if (G.dark) G.darkT += dt;
  if (G.lost && (G.lost -= dt) <= 0) return endNight();
  const w = G.stage.endless ? 1 + (G.t / 60 | 0) : at < .36 ? 1 : at < .68 ? 2 : 3; if (G.stage.endless) { if (w > G.wave) { G.wave = w; G.spawnT = Math.min(G.spawnT, .6); stages.wave(w); } } else if (w > G.wave && !G.grandma && (w < 3 || !G.stage.boss)) { G.wave = w; G.spawnT = Math.min(G.spawnT, .6); if (w < 3) stages.wave(w); else stages.rush(); }
  if (G.stage.boss && !G.bossed && G.t >= G.stage.bossAt) { G.bossed = true; spawnBoss(); }
  if ((G.spawnT -= dt) <= 0 && left > 14 && !G.grandma && !G.bossed) { spawnCustomer(); G.spawnT = SPAWN[G.night] * (G.stage.endless ? Math.max(.5, 1 - G.wave * .05) : [1, .95, .8, .62][G.wave]) * (prefs.easy ? 1.2 : 1) * rand(.8, 1.2) * (G.rushT > 0 ? .5 : 1); }
  if (G.events.length && G.t >= G.events[0].at && !G.grandma && !foe.busy) { runEvent(G.events.shift()); if (phase !== 'play') return; }
  if (!G.glimpse && G.night < 2 && G.t > 172) glimpse();
  if (G.stage.finale && G.bossed && !G.boss && !G.lost && !G.fin && !G.customers.length && (G.finT = (G.finT || 0) + dt) > 1.6 && (G.finT > 7 || !G.extras.some(e => Math.abs(e.group.position.x) < 3 && e.group.position.z > -4.4))) startFinale(G.stage.finale);
  if (G.fin) { G.t = Math.min(G.t, G.end - 5); heart(1); }
  else if (G.boss || (G.stage.finale && G.bossed && !G.lost)) G.t = Math.min(G.t, G.end - 1); // a side story never closes before its last scene
  else if (G.bossed && !G.lost && !G.customers.length) G.t = Math.max(G.t, G.end - (G.si === 7 && G.flags.shrine ? 16 : 2.5));
  if (G.si === 7 && !G.grandma && !G.boss && !G.lost && G.flags.shrine && left < 14) grandmaArrives();
  if (G.grandma) { G.t = Math.min(G.t, G.end - 5); if ((G.grandma.wait = (G.grandma.wait || 0) + dt) > 150 && G.grandma.state === 'ordered') return endNight(); }
  else if (left <= 0) return endNight();

  for (const c of [...G.customers]) {
    if (c.slot >= 0 && c.state !== 'walk' && !G.grandma) c.patience -= dt * (c.state === 'wait' ? .7 : 1) * (G.dark ? 1.4 : 1);
    if (c.patience <= 0) { stormOff(c); continue; }
    if (c.state === 'wait' && (c.auto -= dt) <= 0) takeOrder(c);
    if (c.tellT > 0 && (c.tellT -= dt) <= 0) bubble(c, c.tell, 3.4);
    if (c.mask != null && c.slot >= 0 && c.state !== 'walk' && (c.jingT = (c.jingT ?? rand(7, 11)) - dt) < 0) { c.jingT = rand(9, 14); jingle(c); }
    const r = c.patience / c.max;
    c.moodT = Math.max(0, (c.moodT || 0) - dt);
    if (c.moodT) c.mood = null;
    if (!c.moodT && c.slot >= 0) { const m = r > .55 ? 'neutral' : r > .25 ? 'annoyed' : 'angry'; if (m !== c.mood) { c.mood = m; c.char.setMood(m); } if (r < .5 && (c.nag -= dt) < 0) { c.nag = rand(6, 10); c.char.play('impatient'); } }
  }
  if (G.hold) {
    const h = G.hold, k = G.cup;
    if (!k) release();
    else if (h.kind === 'pour') { k.baseFill = Math.min(1, k.baseFill + dt / .75); world.setCup(k); if (k.baseFill >= 1) release(); }
    else { h.p += dt / .4; ui.packMeter({ active: true, progress: h.p }); if (h.p >= 1) { k.pack = 'bag'; audio.sfx('pack'); release(); touch(); guide(); } }
  }
  if (G.pull) { const P = G.pull; P.t += dt; P.phase = Math.sin(P.t * (3.1 + G.night * .35)); world.setPull(true, P.phase); ui.pullMeter({ active: true, phase: P.phase, progress: P.p }); }
  if (G.march?.length) { G.march = G.march.filter(p => p.group.parent); if ((G.marchT = (G.marchT || 0) - dt) < 0) { G.marchT = .52; const n = G.march.length, p = G.march[(G.marchN = (G.marchN || 0) + 1) % n]; if (n) { p.ring(true); if (Math.abs(p.group.position.x) < 5 && G.marchN % 2) audio.sfx('bell'); } } }
  if (G.live) {
    const L = G.live; L.t -= dt; L.v = Math.round(L.v * (1 + dt * (L.boost ? .5 : .07))); ui.live({ active: L.t > 0, viewers: L.v, comments: L.boost ? ['5555555', '55555', 'ฮ่าๆๆๆ'] : ['555', 'ชาเย็น!', '?'] });
    if (L.t <= 0) { const ch = L.char, own = G; G.live = null; ch.moveTo(new THREE.Vector3(7, 0, -5), 2.5, () => { const i = own.extras.indexOf(ch); if (i >= 0) { own.extras.splice(i, 1); ch.remove(); } }); }
  }
  if (G.bankBusy > 0) {
    G.bankBusy -= dt; G.bankWork += dt;
    if (G.bankBusy < 8 && !G.bankDone) {
      G.bankDone = true; const c = G.customers.find(c => c.state === 'ordered' && c !== G.active && c !== G.boss && !c.cook) || G.customers.find(c => c.state === 'wait' && c !== G.boss);
      if (c) { const p = D.DRINKS[c.order.drink].price; G.served++; G.right++; G.sRight++; G.nightServed++; money(p, c.char.headPos()); c.char.play('sip'); bubble(c, pickOne(D.CUSTOMERS[c.type].happy), 2.5); leave(c, 'happy'); }
    }
    if (G.bankBusy <= 0) { G.bankDone = false; chars.bank.play('hammock'); say('bank', pickOne(D.BANK.idle)); }
  } else if (!G.stage.noBank && (G.idleT -= dt) <= 0) { G.idleT = rand(20, 32); const a = pickOne(['snore', 'inhaler', 'phone']); chars.bank.play(a); if (!G.seq && Math.random() < .6 && !(tall && G.customers.some(c => c.bubbleT > 0))) say('bank', pickOne(D.BANK.idle)); }
  if (G.heart <= 0) return G.stage.endless ? endNight() : ending('beach');
  if ((uiT -= dt) <= 0) { uiT = .25; hud(); refreshOrders(); }
}
/** any screen size: tilts the view just enough that the guest being served shows a whole face between the order slip and the tray */
function framing() {
  const c = G?.active || G?.customers.find(c => c.char && c.state === 'ordered'); if (!c?.char || ptr || tPitch < -.3) { if (!ptr) fitTo = tall; return; }
  const s = project(above(c)); if (!s.front || s.x < 0 || s.x > innerWidth) return; const u = Math.max(20, project(chest(c)).y - s.y), b = ui.band(s.x), a = s.y + u * .02, z = s.y + u * 1.05; let d = 0;
  if (b.bottom - b.top < z - a) d = (b.top + b.bottom) / 2 - (a + z) / 2; else if (a < b.top) d = b.top - a; else if (z > b.bottom) d = b.bottom - z; else if (Math.abs(fit - tall) > .01) { const w = (fit - tall) > 0 ? -Math.min(a - b.top, 40) : Math.min(b.bottom - z, 40); d = Math.abs(w) > 8 ? w * .5 : 0; }
  if (Math.abs(d) > 3) fitTo = clamp(fit + d / innerHeight * 2 * Math.tan(camera.fov * Math.PI / 360), tall - .26, tall + .26);
}
function bubbles(dt) {
  if (G.going?.length) G.going = G.going.filter(c => c.bubbleT > 0 && c.char.group.parent); // words walk off with whoever said them
  const all = [...(G.grandma ? [...G.customers, G.grandma] : G.cast?.length ? G.cast : G.customers), ...(G.going || [])];
  if (all.some(c => c.bubbleT > 0)) ui.setFaces(all.filter(c => c.char).map(c => { const s = project(above(c)), u = Math.max(20, project(chest(c)).y - s.y); return s.front ? [s.x, s.y + u * .2, s.y + u * .85, u * .22] : null; }).filter(Boolean));
  for (const c of all) if (c.bubbleT > 0) { c.bubbleT -= dt; const s = project(above(c)); ui.moveBubble('c' + c.id, s.front ? s.x : -999, s.y, project(chest(c)).y); }
}
let last = performance.now(), turn = 0;
let drawn = 0, still = 0;
function frame(now) {
  requestAnimationFrame(frame);
  // battery: a paused game draws nothing new, menus run at 30, play at 60 even on a 120 Hz screen
  const stop = phase === 'pause' || (phase === 'ride' && ride.still), busy = phase === 'play' || (phase === 'ride' && !ride.idle);
  world.busy = busy && !stop; if (stop) { if (++still > 3) { last = now; return; } } else still = 0;
  if (now - drawn < (busy ? 10 : 28)) return; drawn = now;
  const dt = Math.max(0, Math.min(.1, (now - last) / 1000)); last = now; // after a slow load the first frame can be stamped earlier than "last"
  if (phase === 'ride') { if (world.pace()) ride.resize(); ride.update(dt); if (phase === 'ride') return post.render(ride.render, now / 1000); }
  tick(dt);
  post.render(drawStall, now / 1000);
}
const drawStall = () => world.renderer.render(world.scene, camera);
function tick(dt) {
  clock += dt;
  if (phase === 'play') for (let i = 0; i < speed && phase === 'play'; i++) step(dt);
  if (phase === 'pause') dt = 0;
  if (turn && phase === 'play') tYaw += turn * dt * 2.2;
  const sway = phase === 'title' ? Math.sin(clock * .25) * .12 : 0, e = 1 - Math.exp(-dt * 9);
  if (greeter) { const up = innerWidth < innerHeight; greeter.group.position.set(up ? 0 : .98, 0, up ? -2.35 : -2.05); greeter.face(camera.position); tPitch = up ? -.27 : -.08; if (phase === 'ride') greeter.group.visible = false; }
  watchBank(dt); foe.zoom(dt);
  yaw += (tYaw + sway * (greeter ? .3 : 1) - yaw) * e; pitch += (tPitch - pitch) * e;
  if (phase === 'play' && (fitT -= dt) <= 0) { fitT = .3; framing(); } fit += (fitTo - fit) * (1 - Math.exp(-dt * 5));
  camera.rotation.set(pitch + (phase === 'play' ? fit * (1 - turned) : 0), yaw, 0, 'YXZ');
  const fov = innerWidth < innerHeight ? 76 + 15 * turned : 62; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  chars.update(dt * (phase === 'play' ? speed : 1), clock); world.update(dt, clock); camera.updateMatrixWorld();
  if (G) bubbles(dt);
}

/* ---------- input ---------- */
const keyOf = e => /^(Digit|Numpad)\d$/.test(e.code) ? e.code.slice(-1) : /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : (e.key || '').toLowerCase();
let ptr = null;
function customerAt(x, y) {
  let best = null, bd = 1e9;
  const list = G.grandma ? [...G.customers, G.grandma] : G.customers;
  for (const c of list) {
    if (c.slot < 0) continue;
    const h = c.char.headPos(), s = project(h); if (!s.front) continue;
    const b = h.clone(); b.y -= .9; const q = project(b), H = Math.abs(q.y - s.y), d = Math.abs(x - s.x);
    if (d < H * .42 && y > s.y - H * .45 && y < q.y && d < bd) { bd = d; best = c; }
  }
  return best;
}
const ndc = e => [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2];
canvas.addEventListener('pointerdown', e => {
  audio.unlock(); if (phase !== 'play' || e.isPrimary === false) return;
  if (G.pull) return pullTap(); if (unsee()) return;
  if (e.button === 2) { const s = world.pick(...ndc(e)); return s === 'bank' ? throwSlipper() : trashCup(); }
  try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
  const id = world.pick(...ndc(e));
  ptr = { x: e.clientX, y: e.clientY, yaw: tYaw, pitch: tPitch, id, held: id ? press(id) : false, drag: false };
});
canvas.addEventListener('pointermove', e => {
  if (phase !== 'play') return;
  if (!ptr) { const c = customerAt(e.clientX, e.clientY); canvas.style.cursor = c || world.pick(...ndc(e)) ? 'pointer' : 'grab'; return; }
  if (ptr.held) return;
  const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
  if (!ptr.drag && Math.hypot(dx, dy) > 9) ptr.drag = true;
  if (ptr.drag) look(ptr.yaw + dx * .0045, clamp(ptr.pitch + dy * .003, -.75, .5));
});
function up(e) {
  const p = ptr; ptr = null; if (!p) return; if (p.held) return;
  if (p.drag || phase !== 'play' || e.type === 'pointercancel') return;
  if (p.id?.startsWith('snack')) return snacks.tap(snacks.byFood(p.id.slice(6)));
  if (p.id) return act(p.id);
  const c = customerAt(p.x, p.y); if (c) serve(c);
}
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.key === 'Escape') return setPause(phase === 'play' || phase === 'choice');
  if (phase !== 'play') return;
  const k = keyOf(e);
  if (k === 'a' || k === 'arrowleft') turn = 1; else if (k === 'd' || k === 'arrowright') turn = -1;
  if (e.repeat) return; unsee();
  if (k === ' ') { e.preventDefault(); if (G.pull) pullTap(); else if (['pull', 'serve', 'dark'].includes(stage())) choose({ pull: 'start', serve: 'give', dark: 'fix' }[stage()]); }
  else if (k === 'backspace') undo();
  else if (k === '5') press5(); else if (k === 'f') callBank(); else if (k === 'x') trashCup(); else if (k === 't') throwSlipper();
  else if (k === 's' || k === 'arrowdown') look(Math.abs(Math.cos(tYaw / 2)) > .7 ? Math.PI : 0, -.12);
  else if (k === 'w' || k === 'arrowup') look(0, -.12);
  else if (k === 'r') { const l = snacks.open().filter(c => c.state === 'ordered'); snacks.tap(l.sort((a, b) => (b.cook?.k || 0) - (a.cook?.k || 0))[0]); }
  else if (k === 'q') { const s = nextStep(); if (s && world.stations[s]) { aim(world.stations[s].look, true); world.highlight(s); } else guide(); }
  else if (k === 'e') { const c = G.cup?.pack ? (G.grandma || G.active) : G.customers.find(c => c.state === 'wait') || G.grandma || G.active; if (c) serve(c); }
});
addEventListener('keyup', e => { const k = keyOf(e); if (['a', 'd', 'arrowleft', 'arrowright'].includes(k)) turn = 0; });
addEventListener('blur', () => { turn = 0; ptr = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!DEV) setPause(true); } last = performance.now(); });
addEventListener('resize', () => { still = 0; world.resize(); if (phase === 'ride') ride.resize(); });

onPref(k => { if (k === 'quality') still = 0; });

/* ---------- the phone's back button: close what is open, else pause, else one screen back ---------- */
function back() {
  if (ui.closeTop()) return true;
  if (phase === 'ride') { ride.idle ? leaveRide() : ride.back(); return true; }
  if (phase === 'play' || phase === 'choice') { setPause(true); return true; }
  if (phase === 'pause') { setPause(false); return true; }
  if (phase === 'title') return false;
  if (phase === 'map') goTitle(); else goMap();
  return true;
}
function leaveRide() { const story = G?.stage?.ride; ride.stop(); world.resize(); if (story) goMap(G.si); else goTitle(); }
let guard = false; const arm = () => { if (!guard) { guard = true; history.pushState({ tea: 1 }, ''); } };
addEventListener('pointerup', arm); addEventListener('popstate', () => { guard = false; if (back()) arm(); });

/* ---------- the phone took the graphics away (another app needed them): progress is saved, so start clean ---------- */
canvas.addEventListener('webglcontextlost', () => { if (phase === 'play') setPause(true); ui.lost(() => location.reload()); });

/* ---------- dev bot: plays the game through the same functions as a person ---------- */
if (DEV) {
  let botT = 0;
  const bot = (dt, o) => {
    if (phase !== 'play' || (botT -= dt) > 0) return; botT = o.pace ?? 1.1;
    if (foe.busy) { if (!(o.lazy) && Math.random() < .5) foe.solve(); return; }
    if (G.dark) return act('breaker');
    if (G.pull) { if (Math.abs(G.pull.phase) > .75) pullTap(); else botT = .02; return; }
    if (G.hold) return;
    if (o.laugh && (G.laughT <= 0 && (G.heart < 60 || G.live))) { press5(); press5(); press5(); return; }
    if (o.cat && G.catT <= 0) return act('cat');
    if (o.bank && G.bankCall <= 0 && G.bankBusy <= 0) return callBank();
    if (o.idle) return;
    const w = G.customers.find(c => c.state === 'wait'); if (w) return takeOrder(w);
    const want = (o.shrine && G.wantShrine && !G.cup && { drink: 'redsoda', sweet: 0, ice: 'none', topping: 'none', pack: 'lid' }) || (G.cup?.forShrine) || (G.grandma?.state === 'ordered' && { drink: 'thaitea', sweet: 150, ice: 'none', topping: 'none', pack: 'bag' }) || G.active?.order; if (!want) return;
    const save = G.active, fake = { order: want }; G.active = fake; let s = nextStep(); G.active = save;
    if (s === 'serve') { if (G.cup.forShrine) return act('shrine'); const c = G.grandma?.state === 'ordered' ? G.grandma : G.active; return c && serve(c, c.mask == null ? undefined : !!c.ghost !== Math.random() < (o.miss || 0) ? 'ghost' : 'human'); }
    if (s === 'sugar') { G.cup.sweet = want.sweet; touch(); return; } if (s === 'ice') { G.cup.ice = want.ice; touch(); return; }
    if (!press(s)) act(s); if (s === 'cup' && G.cup && want.drink === 'redsoda' && G.wantShrine && o.shrine) G.cup.forShrine = want;
  };
  window.__g = { foe, ride, post, draw() { post.render(phase === 'ride' ? ride.render : drawStall, clock); },
    snacks, get G() { return G; }, get phase() { return phase; }, world, chars, ui, audio, act, press, release, serve, takeOrder, playStage, goMap, stages, endNight, ending, runEvent, look, aim, guide, goTitle, nextStep, tick, project,
    set speed(v) { speed = v; },
    run(sec, o = {}) { const dt = 1 / 30; for (let t = 0; t < sec && phase === 'play'; t += dt) { step(dt); chars.update(dt, clock += dt); if (phase === 'play') bot(dt, o); } return { phase, night: G?.night, t: G?.t | 0, money: G?.money, heart: G?.heart | 0, rating: G?.rating, served: G?.served, right: G?.right, complaints: G?.complaints, bank: G?.bankWork | 0, cat: G?.cat, flags: G?.flags }; }
  };
}

goTitle();
document.getElementById('boot').remove();
requestAnimationFrame(frame);
