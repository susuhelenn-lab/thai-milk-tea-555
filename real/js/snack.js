// Side dishes: a guest may add one to the tea. Tap to start it, tap again while it is golden. Eating first buys time for the tea.
import { prefs } from './prefs.js';
const L = (zh, th) => ({ zh, th });
export const FOOD = { // sec: from raw to just right
  skewer: { name: L('烤豬肉串', 'หมูปิ้ง'), go: L('開始烤', 'เริ่มย่าง'), on: L('烤著…', 'กำลังย่าง…'), bad: L('烤焦了，重來', 'ไหม้แล้ว ทำใหม่'), price: 30, sec: 7 },
  roti: { name: L('香蕉煎餅', 'โรตีกล้วย'), go: L('開始煎', 'เริ่มทอด'), on: L('煎著…', 'กำลังทอด…'), bad: L('煎焦了，重來', 'ไหม้แล้ว ทำใหม่'), price: 35, sec: 6 },
  noodle: { name: L('泰式湯麵', 'ก๋วยเตี๋ยว'), go: L('下麵', 'ลวกเส้น'), on: L('煮著…', 'กำลังลวก…'), bad: L('糊掉了，重來', 'เส้นเละแล้ว ทำใหม่'), price: 50, sec: 6 },
  mango: { name: L('芒果糯米飯', 'ข้าวเหนียวมะม่วง'), go: L('裝盤', 'จัดจาน'), on: L('裝盤中…', 'กำลังจัด…'), price: 60, sec: 3, safe: true }
};
const ALL = Object.keys(FOOD), READY = .85, BURNT = 1.4;
const MENU = { s3: ['skewer', 'roti'], s4: ['noodle', 'skewer'], s5: ['mango', 'noodle'], s7: ['mango', 'roti', 'skewer'], s8: ALL, m2: ['skewer', 'roti'], m4: ALL, g1: ['skewer', 'noodle'], g2: ALL, g4: ALL, free: ALL };
export const menuOf = s => MENU[s.id] || null;
const O = { ready: L('好了，快端！', 'ได้แล้ว รีบเสิร์ฟ!'), early: L('還沒好，等一下', 'ยังไม่เสร็จ รอแป๊บนึง'), perfect: L('火候剛好', 'สุกกำลังดี'), wait: L('先吃點東西，客人比較有耐心', 'ได้กินรองท้องก่อน ลูกค้าใจเย็นขึ้น') };
const how = (img, zh, th, dz, dt) => ({ img, t: L(zh, th), d: L(dz, dt) });
export const HOW_SNACK = [
  how('how_f1', '客人會加點小吃', 'ลูกค้าสั่งของกินเพิ่ม', '左邊跳出小吃，點一下開始做', 'ของกินเด้งขึ้นทางซ้าย แตะเพื่อเริ่มทำ'),
  how('how_f2', '一邊烤，一邊泡茶', 'ย่างไป ชงชาไป', '圈圈還沒跑滿，先去泡茶', 'วงยังไม่เต็ม ไปชงชาก่อนได้'),
  how('how_f3', '金黃了，再點一下', 'เหลืองทองแล้ว แตะอีกที', '按鈕變金色，就能端給客人', 'ปุ่มเปลี่ยนเป็นสีทอง เสิร์ฟได้เลย'),
  how('how_f4', '太久會焦', 'ทิ้งไว้นานจะไหม้', '焦了要重做。客人拿到茶就會走，小吃要先送', 'ไหม้ต้องทำใหม่ ได้ชาแล้วลูกค้าไปเลย เสิร์ฟของกินก่อนนะ')];

export function createSnacks({ world, audio, ui, tr, G: game, money, heart, above, buzz, glance, playing, known }) {
  const dock = document.createElement('div'), rows = new Map(); dock.className = 'sk-dock'; document.querySelector('.tu-bl').parentNode.append(dock);
  let menu = null, asked = false;
  const G = () => game(), open = () => (G()?.customers || []).filter(c => c.snack && !c.ate), busy = () => (G()?.customers || []).some(c => c.cook && !c.ate);
  const drop = (c, id = c.snack) => { c.cook = null; world.cook?.(id, null); };
  function start(S) { menu = known() ? menuOf(S) : null; clear(); asked = false; world.setSnack?.(!!menu); }
  function clear() { for (const r of rows.values()) { r.b.remove(); if (r.c.cook) drop(r.c); } rows.clear(); audio.loop('sizzle', false); }
  /** a new guest may want something to eat; never two of the same dish, never more than two at once */
  function want(c) { const now = open(); if (!menu || now.length > 1 || (asked && Math.random() > .75)) return; asked = true; const free = menu.filter(f => !now.some(x => x.snack === f)); c.snack = free[Math.random() * free.length | 0]; }
  function tap(c) {
    if (!c || !playing() || c.state !== 'ordered' || c.ate) return; const g = G(), F = FOOD[c.snack];
    if (!c.cook) { c.cook = { k: 0 }; audio.sfx('click'); world.cook?.(c.snack, 0); glance?.(c.snack); return draw(); }
    const { k } = c.cook;
    if (k < READY) { audio.sfx('click'); return ui.toast(tr(O.early), 'bad'); }
    if (k > BURNT) { audio.sfx('trash'); drop(c); return draw(); }
    const nice = !F.safe && k < 1.15, v = above(c); v.x += .42; c.ate = true; c.cook = null; g.sSnack = (g.sSnack || 0) + 1; audio.sfx('serve'); buzz(18);
    c.patience = Math.min(c.max, c.patience + c.max * .35); money(F.price + (nice ? 10 : 0), v); heart(3); if (nice) ui.toast(tr(O.perfect) + ' +฿10', 'good'); else if (g.sSnack === 1) ui.toast(tr(O.wait), 'good');
    c.char.play('take'); world.giveSnack?.(c.snack, () => c.char.handPos(), () => { if (G() !== g || !c.char.group.parent) return; world.burst('heart', c.char.headPos()); if (c.state === 'ordered') c.char.play('jump'); });
    draw();
  }
  function draw() {
    const list = open().filter(c => c.state === 'ordered');
    for (const [id, r] of rows) if (!list.includes(r.c)) { r.b.remove(); rows.delete(id); if (r.c.cook) drop(r.c); }
    for (const c of list) {
      let r = rows.get(c.id); const F = FOOD[c.snack];
      if (!r) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sk-btn'; b.innerHTML = `<i><img src="img/f_${c.snack}.jpg" alt="" width="96" height="96"><img class="sk-who" src="img/p_${c.type}.jpg" alt=""></i><span><b></b><em></em></span>`; b.onclick = () => tap(c); dock.append(b); rows.set(c.id, r = { b, c, s: '' }); audio.sfx('click'); }
      const k = c.cook?.k, st = !c.cook ? 'new' : k < READY ? 'on' : k <= BURNT ? 'ok' : 'bad', key = st + tr(F.name);
      r.b.style.setProperty('--k', Math.min(1, (k || 0) / READY).toFixed(3)); if (st === 'ok' && !F.safe) r.b.style.setProperty('--left', Math.max(0, (BURNT - k) / (BURNT - READY)).toFixed(3));
      if (r.s !== key) { r.s = key; r.b.dataset.s = st; r.b.querySelector('b').textContent = tr(F.name); r.b.querySelector('em').textContent = st === 'new' ? `${tr(F.go)} · ฿${F.price}` : tr(st === 'on' ? F.on : st === 'ok' ? O.ready : F.bad); if (st === 'ok') audio.sfx('line'); }
    }
  }
  function step(dt) {
    if (!menu) return; let hot = false;
    for (const c of open()) if (c.cook) { const F = FOOD[c.snack]; c.cook.k = Math.min(F.safe ? 1 : 1.7, c.cook.k + dt / F.sec * (c.cook.k < READY ? 1 : prefs.easy ? .5 : .8)); world.cook?.(c.snack, c.cook.k); if (!F.safe) hot = true; }
    audio.loop('sizzle', hot); draw();
  }
  return { start, clear, want, tap, step, open, busy, get menu() { return menu; }, byFood: f => open().find(c => c.snack === f && c.state === 'ordered') };
}
