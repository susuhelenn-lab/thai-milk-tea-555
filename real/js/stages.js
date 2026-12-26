// Eight stops on one line: what each stage asks for, the map, the in-game mission strip, wave banners and the result card.
import { TODAY, TEXT as LUCK, streak } from './lucky.js';
import { calm as isCalm } from './prefs.js';
import { LINES as TOLD, LOVE, GHOSTS } from './lines.js';
import { MASK, LINE } from './fest.js';
import { menuOf, HOW_SNACK } from './snack.js';
const LINES = [...TOLD, LINE];
const L = (zh, th) => ({ zh, th });
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.8l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.5a5 5 0 0110 0V10h1.5v10.5h-13V10zm2.2 0h5.6V7.5a2.8 2.8 0 00-5.6 0z"/></svg>';
// a goal: v(G) is the progress, n the target; low: true means "no more than n"; ride goals read the ride result as G.ride
const right = n => ({ t: L(`做對 ${n} 杯`, `ทำถูก ${n} แก้ว`), n, v: g => g.sRight });
const earn = n => ({ t: L(`這關賺 ${n} 銖`, `หาให้ได้ ${n} บาทในด่านนี้`), n, v: g => Math.max(0, g.nightMoney) });
const combo = n => ({ t: L(`連續做對 ${n} 杯`, `ทำถูกติดกัน ${n} แก้ว`), n, v: g => g.sBest });
const calm = { t: L('沒有客人氣走', 'ไม่มีลูกค้าโกรธเดินหนี'), n: 0, low: true, v: g => g.sAngry };
const boss = name => ({ t: name, n: 3, v: g => g.bossDone || 0, boss: true });
const MAIN = [
  { id: 's1', ride: 'passenger', name: L('抱緊大哥', 'กอดพี่วินแน่น ๆ'), place: L('素坤逸路', 'ถนนสุขุมวิท'), lead: L('飛機剛落地，上班已經遲到。', 'เพิ่งลงเครื่อง ก็สายซะแล้ว'),
    goals: [{ t: L('活著到夜市', 'ไปให้ถึงตลาดนัด'), n: 1, v: g => g.ride?.skipped ? 0 : 1 }, { t: L('到站時魂還剩 70%', 'ถึงแล้ววิญญาณเหลือ 70%'), n: 70, v: g => g.ride.soul }, { t: L('連續閃過 8 次', 'หลบติดกัน 8 ครั้ง'), n: 8, v: g => g.ride.best }] },
  { id: 's2', night: 0, from: 0, to: 100, name: L('第一杯泰奶', 'ชาเย็นแก้วแรก'), place: L('夜市入口', 'หน้าตลาดนัด'), lead: L('你一個人顧攤。嚴格說是一個半。', 'เฝ้าร้านคนเดียว จริง ๆ คือคนครึ่ง'), goals: [right(3), calm, combo(4)] },
  { id: 's3', night: 0, from: 100, to: 210, bossAt: 178, boss: 'influencer', bossName: L('百萬網紅', 'เน็ตไอดอลล้านวิว'), name: L('全場直播中', 'ไลฟ์สดทั้งร้าน'), place: L('主舞台旁', 'ข้างเวที'), lead: L('鏡頭開了，你的黑眼圈也入鏡了。', 'กล้องเปิดแล้ว ขอบตาดำก็เข้ากล้องด้วย'),
    goals: [boss(L('讓百萬網紅喝滿 3 杯', 'ทำให้เน็ตไอดอลครบ 3 แก้ว')), { t: L('直播時大笑一次（連點 555）', 'หัวเราะตอนไลฟ์ 1 ครั้ง (กด 555 รัว ๆ)'), n: 1, v: g => g.sAir || 0 }, earn(380)] },
  { id: 's4', night: 1, from: 0, to: 105, name: L('暴雨大停電', 'ฝนถล่ม ไฟดับ'), place: L('積水巷', 'ซอยน้ำท่วม'), lead: L('雨會下，燈會滅，客人不會走。', 'ฝนตก ไฟดับ แต่ลูกค้าไม่ไปไหน'),
    goals: [right(4), { t: L('停電 12 秒內修好', 'ซ่อมไฟภายใน 12 วินาที'), n: 1, v: g => g.sFix || 0 }, { t: L('丟拖鞋叫醒 Bank 哥', 'ปารองเท้าแตะปลุกพี่แบงค์'), n: 1, v: g => g.sHit || 0 }] },
  { id: 's5', night: 1, from: 105, to: 210, bossAt: 160, boss: 'auntie', bossName: L('樂透女王', 'ราชินีหวย'), name: L('神龕的紅汽水', 'น้ำแดงหน้าศาล'), place: L('老榕樹下', 'ใต้ต้นไทร'), lead: L('阿橘一直盯著神龕。最好照牠的意思做。', 'ไอ้ส้มจ้องศาลไม่หยุด ทำตามมันเถอะ'),
    goals: [boss(L('讓樂透女王喝滿 3 杯', 'ทำให้ราชินีหวยครบ 3 แก้ว')), { t: L('替神龕補上紅汽水', 'เติมน้ำแดงที่ศาล'), n: 1, v: g => g.flags.shrine ? 1 : 0 }, calm] },
  { id: 's6', ride: 'driver', name: L('換我送外送', 'ตาเราส่งบ้าง'), place: L('拉差達路口', 'แยกรัชดา'), lead: L('三張訂單，一台機車，零條空的車道。', 'สามออเดอร์ รถคันเดียว เลนว่างศูนย์เลน'),
    goals: [{ t: L('送完 3 單', 'ส่งครบ 3 ออเดอร์'), n: 1, v: g => g.ride?.skipped ? 0 : 1 }, { t: L('平均 3.5 顆星', 'เฉลี่ย 3.5 ดาว'), n: 3.5, v: g => g.ride.avg }, { t: L('平均 4.3 顆星', 'เฉลี่ย 4.3 ดาว'), n: 4.3, v: g => g.ride.avg }] },
  { id: 's7', night: 2, from: 0, to: 105, name: L('潑水節開戰', 'เปิดศึกสงกรานต์'), place: L('水槍大道', 'ถนนปืนฉีดน้ำ'), lead: L('先顧好茶，再顧好自己的臉。', 'ดูแลชาก่อน แล้วค่อยดูแลหน้าตัวเอง'),
    goals: [right(4), combo(5), { t: L('摸阿橘 2 次', 'ลูบไอ้ส้ม 2 ครั้ง'), n: 2, v: g => g.sCat || 0 }] },
  { id: 's8', night: 2, from: 105, to: 210, bossAt: 167, boss: 'office', bossName: L('連鎖店經理', 'ผู้จัดการแฟรนไชส์'), name: L('連鎖店來搶攤', 'แฟรนไชส์บุกยึดร้าน'), place: L('最後一站', 'สถานีสุดท้าย'), lead: L('她帶著合約來。你只有茶和一隻貓。', 'เขามาพร้อมสัญญา เรามีแค่ชากับแมวตัวนึง'),
    goals: [boss(L('讓連鎖店經理喝滿 3 杯', 'ทำให้ผู้จัดการแฟรนไชส์ครบ 3 แก้ว')), earn(420), calm] },
];
// the endless night sits outside the story lines: no stars, only a best score
const ENDLESS = { id: 'free', line: 'free', endless: true, night: 0, look: 4, weather: 'lantern', from: 0, to: 1e6, chat: null, name: L('無盡夜市', 'ตลาดนัดไม่มีวันปิด'), place: L('月亮下的老位子', 'ที่เดิมใต้แสงจันทร์'), lead: L('不收攤，看你能撐幾杯。', 'ไม่ปิดร้าน ดูซิว่าไหวกี่แก้ว'), folk: ['auntie', 'moto', 'influencer', 'tourist', 'office', 'student', 'kid'], drinks: null, events: [],
  goals: [{ t: L('做對 10 杯', 'ทำถูก 10 แก้ว'), n: 10, v: g => g.sRight }, { t: L('做對 20 杯', 'ทำถูก 20 แก้ว'), n: 20, v: g => g.sRight }, { t: L('做對 35 杯', 'ทำถูก 35 แก้ว'), n: 35, v: g => g.sRight }] };
export const STAGES = [...MAIN, ...LOVE, ...GHOSTS, ...MASK, ENDLESS], FREE = STAGES.length - 1;
const lineOf = i => STAGES[i]?.line || 'main', ids = line => STAGES.map((_, i) => i).filter(i => lineOf(i) === line), first = i => ids(lineOf(i))[0], nth = i => i - first(i) + 1, pic = i => lineOf(i) === 'main' ? i + 1 : STAGES[i].id;
const NEW = { g1: L('新客人：娜娜姐、阿高、金色小朋友', 'ลูกค้าใหม่: พี่นาก พี่สูง น้องทอง'),  s2: L('新飲料：泰奶、檸檬紅茶、粉紅奶', 'เมนูใหม่: ชาเย็น ชามะนาว นมเย็น'), s3: L('新小吃：烤豬肉串、香蕉煎餅', 'ของกินใหม่: หมูปิ้ง โรตีกล้วย'), s4: L('新品：古早黑咖啡、泰式綠奶、泰式湯麵', 'เมนูใหม่: โอเลี้ยง ชาเขียวนม ก๋วยเตี๋ยว'), s5: L('新小吃：芒果糯米飯', 'ของกินใหม่: ข้าวเหนียวมะม่วง'), s7: L('新客人：水槍小孩、穿大象裝的人', 'ลูกค้าใหม่: เด็กปืนฉีดน้ำ คนใส่ชุดช้าง') };
// how a cup is made, shown with real pictures before every stall stage
const HOW = [[L('看單子', 'ดูบิล'), L('客人要什麼，都在這張上面', 'ลูกค้าเอาอะไร อยู่ในใบนี้หมด')], [L('照單子選', 'เลือกตามบิล'), L('下面一格一格點，錯了按退回', 'แตะทีละช่องด้านล่าง ผิดก็กดย้อน')], [L('拉茶', 'ชักชา'), L('杯子甩到最左、最右，就點一下', 'แก้วแกว่งสุดซ้ายสุดขวาเมื่อไหร่ แตะเลย')], [L('交給客人', 'ส่งให้ลูกค้า'), L('要快，綠線用完客人會生氣', 'เร็วหน่อยนะ เส้นเขียวหมด ลูกค้าโกรธ')]];
const FIRST = L('不用背：前 3 杯，要按的地方會亮起來', 'ไม่ต้องจำ: 3 แก้วแรก ปุ่มที่ต้องกดจะสว่างให้');
const O = {
  start: L('開始', 'เริ่มเลย'),
  map: L('今晚的路線', 'เส้นทางคืนนี้'), stars: L('顆星', 'ดาว'), rent: L('攤租', 'ค่าที่'), go: L('出發', 'ไปเลย'), again: L('再玩一次', 'เล่นอีกรอบ'), next: L('下一關', 'ด่านต่อไป'), toMap: L('回路線圖', 'กลับแผนที่'), back: L('回首頁', 'หน้าแรก'), see: L('看結局', 'ดูตอนจบ'),
  locked: L('先通過上一關', 'ผ่านด่านก่อนหน้าก่อนนะ'), must: L('過關條件', 'ต้องทำให้ได้'), bossTag: L('魔王關', 'ด่านบอส'), win: L('過關！', 'ผ่านด่าน!'), lose: L('差一點！', 'อีกนิดเดียว!'), loseSub: L('過關條件還沒達成，再來一次。', 'ยังไม่ครบเงื่อนไข ลองอีกทีนะ'),
  earned: L('這關賺到', 'ได้จากด่านนี้'), total: L('累計', 'รวม'), right: L('做對', 'ทำถูก'), cups: L('杯', 'แก้ว'), rush: L('尖峰時段', 'ช่วงพีค'), rushSub: L('客人變多了', 'ลูกค้าเยอะขึ้นแล้ว'), bossIn: L('魔王來了', 'บอสมาแล้ว'), bossSub: L('連點 3 杯，別讓他等太久', 'สั่งรวด 3 แก้ว อย่าให้รอนาน'), boss: L('魔王', 'บอส'), free: L('無盡夜市', 'ตลาดไม่มีวันปิด'), best: L('最高', 'สถิติ'), freeLock: L('過第 2 關開放', 'ผ่านด่าน 2 ก่อน'), freeEnd: L('今晚到這裡', 'คืนนี้พอแค่นี้'), freeRule: L('氣走 3 位客人就收攤', 'ลูกค้าโกรธหนีครบ 3 คน ปิดร้าน'), record: L('新紀錄！', 'สถิติใหม่!'), time: L('撐了', 'อยู่ได้'), skipped: L('先跳過這關', 'ข้ามด่านนี้ไปก่อน'), skipSub: L('下一關開了。星星之後再回來拿。', 'ด่านต่อไปเปิดแล้ว ดาวไว้กลับมาเก็บทีหลัง'), okMain: L('過關條件達成！', 'ครบเงื่อนไขแล้ว!'),
};
const stageN = n => L(`第 ${n} 關`, `ด่าน ${n}`), waveN = n => L(`第 ${n} 波`, `ระลอกที่ ${n}`);
export const label = i => STAGES[i].endless ? ENDLESS.name : stageN(nth(i));
export const lineInfo = i => LINES.find(l => l.id === lineOf(i));
export const isLast = i => !STAGES[i].endless && ids(lineOf(i)).at(-1) === i;
export const met = (g, G) => g.low ? g.v(G) <= g.n : g.v(G) >= g.n;

export function createStages(root, { store, getLang, sfx, onPlay, onTitle }) {
  const tr = l => typeof l === 'string' ? l : l[getLang()] ?? l.zh, calm = isCalm();
  const h = (cls, html = '', tag = 'div') => { const n = document.createElement(tag); n.className = cls; n.innerHTML = html; return n; };
  const btn = (cls, t, fn) => { const b = h('sg-btn ' + cls, tr(t), 'button'); b.type = 'button'; b.onclick = () => { sfx('click'); fn(); }; return b; };
  const save = store.get('stages', {}), done = i => !!save[STAGES[i]?.id], vet = () => STAGES.some((s, i) => !s.ride && done(i)), open = i => i === first(i) || done(i - 1), count = r => r ? r.stars.filter(Boolean).length : 0;
  let cur = LINES.some(l => l.id === store.get('line', 'main')) ? store.get('line', 'main') : 'main';
  const total = (line = cur) => ids(line).reduce((a, i) => a + count(save[STAGES[i].id]), 0), next = (line = cur) => ids(line).find(i => !done(i)) ?? ids(line).at(-1);
  const stars = (r, cls = '') => `<span class="sg-stars ${cls}">${[0, 1, 2].map(i => `<i class="${r?.stars[i] ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;
  let layer = null, key = null; const close = () => { layer?.remove(); layer = null; if (key) removeEventListener('keydown', key, true); key = null; };
  const tint = i => { document.documentElement.dataset.line = lineOf(i); }; // art.css colours the panels by story line
  const sheet = cls => { close(); layer = h('sg-layer ' + cls); layer.setAttribute('role', 'dialog'); root.append(layer); return layer; };

  /** everything this story line remembers from the stages before this one; whole: the full line */
  function story(i, whole) {
    const o = { money: 0, served: 0, right: 0, complaints: 0, cat: 0, laughs: 0, bankWork: 0, flags: {} };
    for (const k of ids(lineOf(i))) { if (!whole && k >= i) break; const r = save[STAGES[k].id]; if (!r) continue; for (const f in o) if (f !== 'flags') o[f] += r[f] || 0; for (const f in r.flags || {}) o.flags[f] = r.flags[f] === true ? true : Math.max(o.flags[f] || 0, r.flags[f]); }
    return o;
  }
  function record(i, starsNow, data) {
    const id = STAGES[i].id, old = save[id], r = { ...data, stars: starsNow.map((s, k) => s || !!old?.stars[k]), money: Math.max(data.money, old?.money || 0), flags: { ...old?.flags, ...data.flags } };
    save[id] = r; store.set('stages', save); return r;
  }
  const goals = (s, r, G) => `<ul class="sg-goals">${s.goals.map((g, i) => { const ok = G ? met(g, G) : r?.stars[i]; return `<li class="${ok ? 'on' : ''}"><i>${STAR}</i><span>${tr(g.t)}${i ? '' : ` <em>${tr(O.must)}</em>`}</span></li>`; }).join('')}</ul>`;

  /** today's lucky colour, and how many days in a row the stall opened */
  function luckRow() {
    const n = streak(store), r = h('sg-luck', `<i></i><p><span>${tr(TODAY.day)}${getLang() === 'th' ? ' ' : '，'}${tr(LUCK.title)}</span> <b>${tr(TODAY.color)}</b></p><p>${tr(TODAY.what)} <b>${tr(LUCK.twice)}</b></p>${n > 1 ? `<em>${tr(LUCK.row(n))}</em>` : ''}`); r.style.setProperty('--luck', TODAY.hex); return r;
  }
  function map(sel = next()) {
    if (lineOf(sel) !== cur) store.set('line', cur = lineOf(sel)); tint(sel); const all = ids(cur), base = all[0], m = sheet('sg-map'), box = h('sg-sheet'), money = story(base, true).money;
    const tabs = h('sg-tabs'); LINES.forEach(l => { const b = h('sg-tab ' + l.id + (l.id === cur ? ' on' : ''), `<b>${tr(l.name)}</b><span>${tr(l.sub)}</span><em>${STAR}${total(l.id)}/${ids(l.id).length * 3}</em>`, 'button'); b.type = 'button'; b.setAttribute('aria-pressed', l.id === cur); b.onclick = () => { if (l.id === cur) return; sfx('click'); map(next(l.id)); layer.querySelector('.sg-tab.on')?.focus({ preventScroll: true }); }; tabs.append(b); });
    box.append(h('sg-top', `<h2>${tr(O.map)}</h2><p><b>${total()}</b>/${all.length * 3} ${tr(O.stars)}${cur === 'main' ? `<s></s>${tr(O.rent)} <b>฿${money.toLocaleString('en-US')}</b>/1,555` : ''}</p>`), luckRow(), tabs);
    const line = h('sg-line', '', 'ol'), card = h('sg-card'); line.style.setProperty('--n', all.length); box.append(line, card); m.append(box); m.append(btn('sg-back', O.back, () => { close(); onTitle(); }));
    const fr = btn('sg-free', O.free, () => { if (done(1)) { close(); onPlay(FREE); } }), rec = store.get('best', {}).cups; fr.append(h('', done(1) ? (rec ? `${tr(O.best)} ${rec} ${tr(O.cups)}` : tr(O.freeRule)) : tr(O.freeLock), 'small')); fr.disabled = !done(1); m.append(fr);
    const pick = (i, focus) => {
      sel = i; const s = STAGES[i], r = save[s.id], ok = open(i);
      [...line.children].forEach((li, k) => { const b = li.firstChild; b.classList.toggle('sel', k === i - base); b.setAttribute('aria-pressed', k === i - base); });
      const b = line.children[i - base].firstChild; line.scrollTo({ left: b.parentNode.offsetLeft - line.clientWidth / 2 + b.offsetWidth / 2, behavior: calm || !focus ? 'auto' : 'smooth' }); if (focus) b.focus({ preventScroll: true });
      card.className = 'sg-card pan p-wood' + (ok ? '' : ' shut'); card.innerHTML = `<div class="sg-pic" style="background-image:url(img/st_${pic(i)}.jpg)">${s.boss ? `<em>${tr(O.bossTag)}</em>` : ''}</div><div class="sg-info"><small>${tr(label(i))} · ${tr(s.place)}</small><h3>${tr(s.name)}</h3><p>${tr(s.lead)}</p>${goals(s, r)}${NEW[s.id] ? `<p class="sg-new">${tr(NEW[s.id])}</p>` : ''}</div>`;
      const go = ok ? btn('sg-go', r ? O.again : O.go, () => start(i)) : h('sg-lock', LOCK + `<span>${tr(O.locked)}</span>`); card.lastChild.append(go);
    };
    all.forEach(i => { const s = STAGES[i];
      const li = h(done(i) ? 'done' : '', '', 'li'), b = h('sg-stop' + (open(i) ? '' : ' shut') + (s.boss ? ' boss' : '') + (i === next() && !done(i) ? ' now' : ''), `<span class="sg-dot">${open(i) ? nth(i) : LOCK}</span><span class="sg-name">${tr(s.name)}</span>${stars(save[s.id])}`, 'button');
      b.type = 'button'; b.onclick = () => { sfx('click'); pick(i, true); }; li.append(b); line.append(li);
    });
    const start = i => { if (!open(i)) return; close(); onPlay(i); };
    pick(sel); requestAnimationFrame(() => layer === m && pick(sel));
    key = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); pick(Math.min(all.at(-1), Math.max(base, sel + (e.key === 'ArrowRight' ? 1 : -1))), true); } else if (e.key === 'Enter' && !e.target.closest?.('.sg-btn')) { e.preventDefault(); e.stopPropagation(); start(sel); } }; addEventListener('keydown', key, true);
  }

  /** the card that names the stage before it starts */
  function intro(i, then) {
    tint(i); const s = STAGES[i], m = sheet('sg-intro'), box = h('sg-title pan p-board'); m.append(box);
    box.innerHTML = `<small>${lineOf(i) === 'main' || s.endless ? '' : tr(lineInfo(i).name) + ' · '}${tr(s.endless ? s.place : label(i))}</small><h2>${tr(s.name)}</h2><p>${s.endless ? tr(O.freeRule) : tr(O.must) + '：' + tr(s.goals[0].t)}</p><ol class="sg-how">${(s.how || (menuOf(s) && vet() && HOW_SNACK) || HOW.map(([t, d], k) => ({ t, d, img: `how_${k + 1}` }))).map(({ t, d, img }, k) => `<li><img src="img/${img}_${getLang() === 'th' ? 'th' : 'zh'}.jpg" width="420" height="315" alt=""><b><i>${k + 1}</i>${tr(t)}</b><span>${tr(d)}</span></li>`).join('')}</ol>${i === 1 ? `<p class="sg-new">${tr(FIRST)}</p>` : NEW[s.id] ? `<p class="sg-new">${tr(NEW[s.id])}</p>` : ''}`;
    let over = false; const born = performance.now(), b = btn('sg-go', O.start, () => { if (over || layer !== m || performance.now() - born < 400) return; /* the second half of a double tap must not skip the pictures */ over = true; close(); then(); }); box.append(b); b.focus({ preventScroll: true });
  }
  function result(i, G, { lines = [], last } = {}) {
    if (STAGES[i].endless) return endless(i, G);
    const s = STAGES[i], skipped = !!G.ride?.skipped, got = s.goals.map(g => !skipped && met(g, G)), win = got[0] || skipped; if (!win) got.fill(false);
    const data = { money: Math.round(G.sMoney ?? G.nightMoney), served: G.sServed || 0, right: G.sRight || 0, complaints: G.sComplaints || 0, cat: G.sCat || 0, laughs: G.sLaughs || 0, bankWork: G.sWork || 0, flags: G.flags };
    if (win) record(i, got, data); const m = sheet('sg-result'), box = h('sg-sheet sg-slip pan ' + (win || skipped ? 'p-win' : 'p-lose')); sfx(skipped ? 'click' : win ? 'perfect' : 'fail');
    tint(i); box.innerHTML = `<div class="sg-l"><small>${tr(label(i))} · ${tr(s.name)}</small><h2>${tr(skipped ? O.skipped : win ? O.win : O.lose)}</h2><span class="sg-stars big">${got.map((g, k) => `<i class="${g ? 'on' : ''}" style="--d:${.25 + k * .35}s">${STAR}</i>`).join('')}</span>${skipped ? `<p>${tr(O.skipSub)}</p>` : win ? '' : `<p>${tr(O.loseSub)}</p>`}${win && !skipped && lines.length ? `<div class="sg-lines">${lines.map(l => `<p>${tr(l)}</p>`).join('')}</div>` : ''}</div><div class="sg-r">${goals(s, { stars: skipped ? got : s.goals.map(g => met(g, G)) })}<dl><div><dt>${tr(O.earned)}</dt><dd>฿${data.money}</dd></div>${s.ride ? '' : `<div><dt>${tr(O.right)}</dt><dd>${data.right} ${tr(O.cups)}</dd></div>`}${lineOf(i) === 'main' ? `<div><dt>${tr(O.total)}</dt><dd>฿${story(i, true).money.toLocaleString('en-US')} / 1,555</dd></div>` : ''}</dl></div>`;
    if (win && !calm) got.forEach((g, k) => g && setTimeout(() => layer === m && sfx('coin'), 250 + k * 350));
    const row = h('sg-row'); box.append(row); const main = win ? btn('sg-go', last ? O.see : O.next, () => { close(); last ? last() : map(i + 1); }) : btn('sg-go', O.again, () => { close(); onPlay(i); }); row.append(main, ...(win ? [btn('', O.again, () => { close(); onPlay(i); })] : []), btn('', O.toMap, () => map(i))); m.append(box); main.focus({ preventScroll: true });
    return win;
  }

  function endless(i, G) {
    const old = store.get('best', {}), cups = G.sRight || 0, isNew = cups > (old.cups || 0), sec = Math.floor(G.t), m = sheet('sg-result'), box = h('sg-sheet sg-slip pan p-win');
    if (isNew) store.set('best', { cups, sec, money: G.nightMoney }); sfx(isNew ? 'perfect' : 'line');
    box.innerHTML = `<div class="sg-l"><small>${tr(O.free)}</small><h2>${tr(isNew ? O.record : O.freeEnd)}</h2><p class="sg-cups"><b>${cups}</b> ${tr(O.cups)}</p></div><div class="sg-r"><dl><div><dt>${tr(O.best)}</dt><dd>${Math.max(cups, old.cups || 0)} ${tr(O.cups)}</dd></div><div><dt>${tr(O.time)}</dt><dd>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</dd></div><div><dt>${tr(O.earned)}</dt><dd>฿${Math.round(G.nightMoney)}</dd></div></dl></div>`;
    const row = h('sg-row'), again = btn('sg-go', O.again, () => { close(); onPlay(i); }); row.append(again, btn('', O.toMap, () => map())); box.append(row); m.append(box); again.focus({ preventScroll: true }); return true;
  }

  /* in play */
  const strip = h('sg-strip'), bar = h('sg-boss'); strip.hidden = bar.hidden = true; root.append(strip, bar); let sig = '', bsig = '', banner = null;
  function play(i, G, b) { // called a few times a second
    const s = STAGES[i], now = s.goals.map(g => [met(g, G), g.low ? '' : g.n > 1 ? `${Math.min(g.n, Math.floor(g.v(G)))}/${g.n}` : '']), k = getLang() + i + now.join();
    if (k !== sig) { sig = k; strip.innerHTML = s.goals.map((g, j) => `<div class="${now[j][0] ? 'on' : ''}"><i>${STAR}</i><span>${tr(g.t)} <b>${now[j][1]}</b></span></div>`).join(''); } strip.hidden = false;
    if (b) { const q = getLang() + G.bossDone; if (q !== bsig) { bsig = q; bar.innerHTML = `<small>${tr(O.boss)}</small><b>${tr(s.bossName)}</b><span class="pips">${[0, 1, 2].map(j => `<i class="${j < (G.bossDone || 0) ? 'on' : ''}"></i>`).join('')}</span><u><s></s></u>`; } bar.lastChild.firstChild.style.transform = `scaleX(${Math.max(0, b.patience / b.max)})`; bar.classList.toggle('low', b.patience / b.max < .35); } bar.hidden = !b;
  }
  function call(t, sub, cls = '') { banner?.remove(); const n = banner = h('sg-call ' + cls, `<b>${tr(t)}</b>${sub ? `<span>${tr(sub)}</span>` : ''}`); root.append(n); setTimeout(() => n.remove(), 2300); }
  function idle() { strip.hidden = bar.hidden = true; sig = bsig = ''; banner?.remove(); }
  return { map, intro, result, play, idle, close, next, story, done, vet, total, wave: n => call(waveN(n)), rush: () => call(O.rush, O.rushSub, 'hot'), bossIn: () => call(O.bossIn, O.bossSub, 'hot'), ok: () => tr(O.okMain) };
}
