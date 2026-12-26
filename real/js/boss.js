// Bosses that fight back, rush orders, and the small frights of the after-midnight market.
// A move is announced, does something to your counter, and can be beaten with the fingers you already have on the screen.
import { prefs } from './prefs.js';
const L = (zh, th) => ({ zh, th }), pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a);

const T = {
  boss: L('魔王登場', 'บอสมาแล้ว'), skill: L('招式', 'ท่าไม้ตาย'), beat: L('破招！', 'แก้ท่าได้!'), tap: L('快點掉！', 'รีบแตะทิ้ง!'), slap: L('一直拍！', 'ตบรัว ๆ!'), find: L('找出 555！', 'หา 555 ให้เจอ!'), odd: L('哪一張在偷笑？', 'หน้าไหนแอบยิ้ม?'), laugh: L('怕就輸了！連點 555！', 'กลัวคือแพ้! กด 555 รัว ๆ!'),
  more: L('加單！', 'สั่งเพิ่ม!'), moreIn: L('秒內做好，小費加倍', 'วิ ทำทันทิปคูณสอง'), made: L('趕上了！', 'ทันเวลา!'), twice: L('小費加倍', 'ทิปคูณสอง'), late: L('太慢了，加倍沒了', 'ช้าไป หมดสิทธิ์คูณสอง'), won: L('收服！', 'สยบแล้ว!'), last: L('最後一杯！', 'แก้วสุดท้าย!'),
};
export const FOES = {
  nak: { title: L('等了一百年的女人', 'หญิงผู้รอมาร้อยปี'), skill: L('長手偷茶', 'แขนยาวขโมยชา'), hi: L('不用端過來，我自己拿。', 'ไม่ต้องยื่น เดี๋ยวพี่หยิบเอง'), bye: L('手好痛……可是好好喝。', 'เจ็บมือจัง... แต่อร่อยมาก'),
    moves: [{ k: 'arm', art: 'hand', n: 7, t: 7, say: L('你忙，我自己拿喔。', 'หนูทำไปนะ พี่หยิบเอง'), ouch: L('哎唷！死人也會痛！', 'โอ๊ย! ตายแล้วก็เจ็บนะ!'), hit: L('她把你做到一半的茶拿走了', 'พี่นากหยิบชาที่ทำค้างไว้ไปแล้ว') },
      { k: 'laugh', t: 6, say: L('你有沒有……看到我先生？', 'เห็น... สามีพี่มั้ย'), ouch: L('你笑什麼？我是說真的！', 'ขำอะไร พี่ถามจริง ๆ นะ!'), hit: L('你尖叫了，隔壁攤都聽到', 'กรี๊ดจนร้านข้าง ๆ ได้ยิน') },
      { k: 'arm', art: 'hand', n: 11, t: 7.5, say: L('最後一杯，我兩隻手一起來。', 'แก้วสุดท้าย พี่ใช้สองมือเลย'), ouch: L('好啦好啦，我排隊！', 'จ้า ๆ พี่ต่อคิวก็ได้!'), hit: L('她連吸管都沒放過', 'หลอดพี่แกก็ไม่เหลือให้') }] },
  pret: { title: L('餓了三百年，三層樓高', 'หิวมาสามร้อยปี สูงสามชั้น'), skill: L('天降吸管', 'หลอดจากฟ้า'), hi: L('我嘴巴很小，所以吸管很長。', 'ปากผมเล็ก เลยต้องใช้หลอดยาว'), bye: L('三百年來，第一次打嗝。', 'เรอครั้งแรกในรอบสามร้อยปี'),
    moves: [{ k: 'arm', art: 'straw', n: 7, t: 7, say: L('先吸一口，試試溫度。', 'ขอชิมคำนึง เช็กอุณหภูมิ'), ouch: L('咳咳！吸到珍珠了！', 'แค่ก ๆ! ไข่มุกติดคอ!'), hit: L('整杯被吸乾，只剩冰塊聲', 'โดนดูดหมดแก้ว เหลือแค่เสียงน้ำแข็ง') },
      { k: 'laugh', t: 6, say: L('你的菜單，貼得好低喔……', 'เมนูติด... ต่ำจังเลยครับ'), ouch: L('不要笑，我蹲很久了！', 'อย่าขำสิ ผมย่อมานานแล้ว!'), hit: L('你的魂先下班了', 'วิญญาณคุณเลิกงานไปก่อนแล้ว') },
      { k: 'arm', art: 'straw', n: 11, t: 7.5, say: L('我快飽了，再讓我吸大口的。', 'ใกล้อิ่มแล้ว ขอดูดคำโต ๆ'), ouch: L('吸管打結了啦！', 'หลอดพันกันหมดแล้ว!'), hit: L('連桌上的水漬都沒了', 'คราบน้ำบนโต๊ะก็ไม่เหลือ') }] },
  influencer: { title: L('一百萬人正在看你出錯', 'คนล้านนึงกำลังดูคุณพลาด'), skill: L('留言洗版', 'คอมเมนต์ถล่มจอ'), hi: L('家人們，我們來考驗老闆！', 'ทุกคน มาทดสอบเจ้าของร้านกัน!'), bye: L('好啦，五顆星，還有真心。', 'ก็ได้ ห้าดาว แถมใจจริงด้วย'),
    moves: [{ k: 'clutter', art: 'chat', n: 6, t: 8, say: L('家人們，留言刷起來！', 'ทุกคน คอมเมนต์รัว ๆ!'), ouch: L('老闆手速好快！', 'เจ้าของร้านมือไวมาก!'), hit: L('留言說你手在抖', 'คอมเมนต์บอกว่ามือคุณสั่น') },
      { k: 'laugh', t: 6, say: L('來，給鏡頭一個最真的笑！', 'ไหน ยิ้มจริงใจให้กล้องหน่อย!'), ouch: L('天啊，這個笑會爆紅！', 'โอ๊ย ยิ้มนี้ไวรัลแน่!'), hit: L('你的假笑被截圖了', 'ยิ้มปลอมโดนแคปแล้ว') },
      { k: 'clutter', art: 'chat', n: 9, t: 9, say: L('破百萬！大家再刷一波！', 'ทะลุล้าน! ขออีกรอบ!'), ouch: L('我手機都燙了！', 'มือถือร้อนไปหมด!'), hit: L('黑眼圈上了熱搜', 'ขอบตาดำขึ้นเทรนด์') }] },
  auntie: { title: L('全市場的明牌都歸她管', 'เลขเด็ดทั้งตลาดอยู่ที่เจ๊'), skill: L('彩券暴風', 'พายุลอตเตอรี่'), hi: L('你這攤有財氣，我感覺到了。', 'ร้านนี้มีดวง เจ๊สัมผัสได้'), bye: L('中了分你。沒中，當我沒說。', 'ถูกแล้วแบ่ง ไม่ถูกถือว่าไม่ได้พูด'),
    moves: [{ k: 'find', art: 'lotto', n: 6, t: 9, say: L('神明說 555 在裡面，幫我找！', 'เจ้าที่บอกว่ามี 555 ช่วยหาที!'), ouch: L('就是這張！你有天眼！', 'ใบนี้แหละ! หนูมีตาทิพย์!'), hit: L('你選的號碼，差一號', 'เลขที่เลือก เฉียดไปเลขเดียว') },
      { k: 'clutter', art: 'lotto', n: 7, t: 8.5, say: L('買一張嘛，買一張嘛，買一張嘛！', 'ซื้อสักใบน่า ใบนึงน่า ใบนึง!'), ouch: L('好好好，不推銷了！', 'จ้า ๆ ไม่ขายแล้ว!'), hit: L('你多了七張彩券', 'ได้ลอตเตอรี่เพิ่มเจ็ดใบ') },
      { k: 'find', art: 'lotto', n: 9, t: 8.5, say: L('最後一期，再找一次！', 'งวดสุดท้าย หาอีกที!'), ouch: L('這支明牌我包牌！', 'เลขนี้เจ๊กวาดทั้งแผง!'), hit: L('那是昨天開過的', 'เลขนั้นออกไปเมื่อวาน') }] },
  office: { title: L('連鎖八百家，還差你這攤', 'แปดร้อยสาขา ขาดร้านคุณร้านเดียว'), skill: L('合約轟炸', 'สัญญาถล่มโต๊ะ'), hi: L('簽個名而已，不會痛的。', 'แค่เซ็นชื่อ ไม่เจ็บหรอกค่ะ'), bye: L('……可以給我一張應徵表嗎？', '...ขอใบสมัครงานใบนึงได้ไหมคะ'),
    moves: [{ k: 'clutter', art: 'deal', n: 5, t: 8, say: L('這裡簽，這裡也簽，這裡蓋章。', 'เซ็นตรงนี้ ตรงนี้ แล้วก็ปั๊มตรงนี้'), ouch: L('那是正本！', 'นั่นตัวจริงนะ!'), hit: L('你差點把貓也簽出去', 'เกือบเซ็นยกแมวให้ไปแล้ว') },
      { k: 'laugh', t: 6, say: L('我們公司，加班是一種福利。', 'บริษัทเรา ทำโอทีคือสวัสดิการ'), ouch: L('你笑什麼？這寫在官網上！', 'ขำอะไรคะ มันอยู่บนเว็บจริง ๆ!'), hit: L('你又想起了以前的打卡機', 'ภาพเครื่องตอกบัตรลอยมาเลย') },
      { k: 'clutter', art: 'deal', n: 8, t: 9, say: L('那附件八份，請一起看。', 'งั้นเอกสารแนบแปดชุด ดูพร้อมกันเลยค่ะ'), ouch: L('你把總部的印章也撕了！', 'ฉีกตราสำนักงานใหญ่ไปด้วย!'), hit: L('小字太小，你中了第 88 條', 'ตัวเล็กมาก ติดข้อ 88 ไปแล้ว') }] },
  boss: { title: L('每個家族群組，都有一位她', 'ทุกกลุ่มไลน์ครอบครัวมีเจ๊คนนี้'), skill: L('早安圖轟炸', 'ถล่มด้วยรูปสวัสดี'), hi: L('你手機怎麼都不回早安？', 'ทำไมไม่ตอบสวัสดีตอนเช้าเจ๊เลย'), bye: L('好喝。明天早上，記得回我貼圖。', 'อร่อย พรุ่งนี้เช้าอย่าลืมตอบสติกเกอร์เจ๊'),
    moves: [{ k: 'clutter', art: 'gm', n: 6, t: 8, say: L('來，先收早安圖！', 'มา รับรูปสวัสดีก่อน!'), ouch: L('你居然滑掉！', 'กล้าปัดทิ้งเหรอ!'), hit: L('你被加進第 9 個家族群組', 'โดนดึงเข้ากลุ่มครอบครัวที่ 9') },
      { k: 'laugh', t: 6, say: L('後面那個冰桶，為什麼會流汗？', 'ถังน้ำแข็งข้างหลัง ทำไมเหงื่อแตก?'), ouch: L('你們兩個，有事瞞我！', 'สองคนนี้มีอะไรปิดเจ๊!'), hit: L('冰桶打了一個噴嚏', 'ถังน้ำแข็งจามออกมา') },
      { k: 'clutter', art: 'gm', n: 9, t: 9, say: L('晚安圖也有，九張！', 'รูปราตรีสวัสดิ์ก็มี เก้ารูป!'), ouch: L('好啦，真心話不用貼圖。', 'ก็ได้ คำจริงใจไม่ต้องใช้สติกเกอร์'), hit: L('手機容量已滿', 'ความจำมือถือเต็มแล้ว') }] },
  king: { title: L('沒人看過他面具下的臉', 'ไม่มีใครเคยเห็นหน้าใต้หน้ากาก'), skill: L('百變面具', 'หน้ากากร้อยหน้า'), hi: L('猜猜看，哪一張是我？', 'ทายสิ หน้าไหนคือข้า'), bye: L('被你認出來了。茶不錯。', 'โดนจับได้แล้ว ชาใช้ได้'),
    moves: [{ k: 'clutter', art: 'mask', n: 6, t: 8, say: L('面具，跳起來！', 'หน้ากากเอ๋ย เต้นขึ้นมา!'), ouch: L('輕一點，那是手工的！', 'เบา ๆ นั่นงานทำมือ!'), hit: L('你戴著面具做了三秒', 'ชงชาทั้งที่ใส่หน้ากากไปสามวิ') },
      { k: 'find', art: 'mask', n: 6, t: 8, say: L('只有一張臉不一樣。', 'มีแค่หน้าเดียวที่ไม่เหมือน'), ouch: L('好眼力！', 'ตาดีมาก!'), hit: L('面具們笑成一團', 'หน้ากากหัวเราะกันใหญ่') },
      { k: 'find', art: 'mask', n: 9, t: 7.5, say: L('再快一點呢？', 'ถ้าเร็วกว่านี้ล่ะ?'), ouch: L('藏不住了！', 'ซ่อนไม่อยู่แล้ว!'), hit: L('連貓都認出來了', 'แมวยังดูออกเลย') }] },
};
const CHATS = ['555555', '老闆手抖了🤣', 'รับแอดมินมั้ยคะ', '想喝！！', 'ชาเย็นนน', '黑眼圈+1', 'กี่บาท?', '好好笑', 'พี่แบงค์อยู่ไหน'];
// what happens between customers after midnight: a small fright, then the reason it was nothing
const HAUNT = [
  { k: 'print', say: L('有人從外面幫你擦了鏡頭。外面沒有人。', 'มีคนช่วยเช็ดจอจากข้างนอก ข้างนอกไม่มีใคร') },
  { k: 'close', lines: [L('……請問，發票可以存載具嗎？', '...ขอใบเสร็จแบบอีเมลได้มั้ย'), L('……你們有 Wi-Fi 嗎？', '...ที่นี่มีไวไฟมั้ย'), L('……廁所在哪裡？我找了四十年。', '...ห้องน้ำไปทางไหน หามาสี่สิบปีแล้ว'), L('……集點卡，過期三十年還能用嗎？', '...บัตรสะสมแต้มหมดอายุสามสิบปี ยังใช้ได้มั้ย')] },
  { k: 'owl', say: L('他只是在看後面的菜單。', 'เขาแค่หันไปดูเมนูข้างหลัง') },
  { k: 'cat', say: L('阿橘一直看著你後面。', 'ไอ้ส้มจ้องข้างหลังคุณไม่เลิก') },
  { k: 'breath', say: L('有人在你耳邊吹氣。是 Bank 在打呼。', 'มีลมเป่าข้างหู อ๋อ พี่แบงค์กรน') },
];

export function createFoe({ root, tr, audio, camera, G, bubble, say, aim, buzz, toast, money, heart, above, spill, shake, burst, chars }) {
  const box = document.createElement('div'); box.className = 'bo'; root.append(box); let at = null, zoom = 1, zoomTo = 1, haunt = 9, last = '', rushBox = null, gloom = null, timers = [];
  const el = (c, h = '', p = box, tag = 'div') => { const d = document.createElement(tag); d.className = c; d.innerHTML = h; p.append(d); return d; };
  const later = (f, ms) => { const g = G(); timers.push(setTimeout(() => { if (G() === g && g) f(); }, ms)); };
  const easy = () => prefs.easy ? 1.5 : 1, calm = () => prefs.calm || document.documentElement.classList.contains('calm');
  const slam = (t, sub = '', cls = '') => { const s = el('bo-slam ' + cls, `<b>${tr(t)}</b>${sub ? `<span>${sub}</span>` : ''}`); setTimeout(() => s.remove(), 1500); };
  function flick(n = 1) { const d = el('bo-flick' + (calm() ? ' soft' : '') + (n > 1 ? ' long' : '')); setTimeout(() => d.remove(), n > 1 ? 900 : 520); audio.sfx('buzz'); }

  /** nose to nose: everything else steps aside */
  function near(c) { document.body.classList.toggle('bo-near', !!c); if (!c) { zoomTo = 1; return; } aim(c.char.headPos(), true); zoomTo = innerWidth < innerHeight ? 2.1 : 2.6; c.char.face(camera.position); }
  /* ----- entrance ----- */
  function enter(c) {
    const F = FOES[c.type]; if (!F) return; const g = G(); g.foe = { c, F, next: 9, i: 0 };
    const n = el('bo-intro ' + c.type, `<i class="bar"></i><i class="bar b"></i><div class="who"><img src="img/p_${c.type === 'king' ? 'm4' : c.type}.jpg" alt=""><div><small>${tr(T.boss)}</small><h2>${tr(g.stage.bossName)}</h2><p>${tr(F.title)}</p><em>${tr(T.skill)}<b>${tr(F.skill)}</b></em></div></div>`);
    setTimeout(() => n.remove(), 3600); audio.sfx('boom'); later(() => audio.sfx('boom'), 420); if (g.stage.line === 'ghost') later(() => audio.sfx('woo'), 900); flick(2); later(() => bubble(c, F.hi, 3), 3300);
  }

  /* ----- moves ----- */
  const spots = n => { // scattered over the counter and the slip, never under the round laugh button
    const W = innerWidth, H = innerHeight, up = W < H, cols = up ? 3 : Math.ceil(n / 2), rows = Math.ceil(n / cols), o = []; for (let i = 0; i < n; i++) { const r = i / cols | 0, m = r === rows - 1 ? n - r * cols : cols, c = i % cols; o.push([W * (up ? .5 : .52) + (c - (m - 1) / 2 + rnd(-.08, .08)) * Math.min(W * (up ? .31 : .17), 190), H * (up ? .43 : .4) + (r + rnd(-.06, .06)) * H * (up ? .15 : .3)]); } return o.sort(() => Math.random() - .5);
  };
  const ART = {
    chat: i => `<span>${CHATS[i % CHATS.length]}</span>`, deal: i => `<h5>${tr(L('加盟合約', 'สัญญาแฟรนไชส์'))}</h5><s></s><s></s><s></s><u>${tr(L('請簽名', 'ลงชื่อ'))}</u>`,
    lotto: (i, hit) => { const r = () => 10 + Math.random() * 90 | 0; let d = String(100 + Math.random() * 899 | 0); if (d === '555') d = '556'; if (!hit && i % 2) d = pick(['558', '535', '565', '553', '585', '855']); return `<small>ลอตเตอรี่</small><b>${hit ? '555' : d}</b><i></i>`; },
    gm: i => `<i>${['🌹', '🌷', '🌻', '🪷'][i % 4]}</i><b>${['สวัสดีวันจันทร์', 'อรุณสวัสดิ์', 'ราตรีสวัสดิ์'][i % 3]}</b>`,
    mask: (i, hit) => `<img src="img/p_m${hit ? 3 : 1}.jpg" alt="">`,
  };
  function start() {
    const g = G(), f = g.foe, m = f.F.moves[Math.min(f.i, 2)]; f.i++; at = { m, t: m.t * easy(), max: m.t * easy(), left: m.n || 3, c: f.c, els: [] };
    audio.sfx('boom'); bubble(f.c, m.say, 3.2); shake(.25); buzz(30); f.c.char.play('stomp');
    const cue = at.cue = el('bo-cue' + (m.art && m.k !== 'arm' ? ' up' : ''), `<b>${tr(m.k === 'arm' ? T.slap : m.k === 'laugh' ? T.laugh : m.k === 'clutter' ? T.tap : m.art === 'mask' ? T.odd : T.find)}</b><u><s></s></u>`);
    if (m.k === 'laugh') { document.body.classList.add('bo-laugh'); flick(2); audio.sfx('woo'); near(f.c); at.els = [cue]; }
    else if (m.k === 'arm') {
      const a = at.arm = el('bo-arm ' + m.art, m.art === 'hand' ? '<img src="img/bo_arm.webp" alt="" draggable="false">' : '<i></i>', box, 'button'); a.type = 'button'; at.els = [cue, a]; at.p = .14; audio.sfx('whoosh');
      a.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!at || at.arm !== a) return; at.left--; at.p = Math.max(0, at.p - .5 / m.n - .04); audio.sfx('hit'); buzz(15); a.classList.remove('ow'); void a.offsetWidth; a.classList.add('ow'); pow(e.clientX, e.clientY); if (at.left <= 0) win(); });
    } else {
      at.els = [cue]; const S = spots(m.n), hit = Math.random() * m.n | 0; if (m.k === 'find') at.left = 1;
      S.forEach(([x, y], i) => { const q = el('bo-bit ' + m.art, ART[m.art](i, m.k === 'find' && i === hit), box, 'button'); q.type = 'button'; q.style.cssText = `left:${x}px;top:${y}px;--r:${rnd(-9, 9)}deg;--x:${rnd(-60, 60)}vw;animation-delay:${i * .05}s`; at.els.push(q);
        q.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!at || q.gone) return; if (m.k === 'find' && i !== hit) { q.classList.remove('no'); void q.offsetWidth; q.classList.add('no'); audio.sfx('fail'); at.t -= .8; return; }
          q.gone = 1; q.classList.add(m.k === 'find' ? 'yes' : 'off'); audio.sfx(m.k === 'find' ? 'perfect' : m.art === 'deal' ? 'pack' : 'click'); buzz(10); pow(e.clientX, e.clientY); if (--at.left <= 0) win(); }); });
    }
  }
  const pow = (x, y) => { const p = el('bo-pow'); p.style.left = x + 'px'; p.style.top = y + 'px'; setTimeout(() => p.remove(), 350); };
  function finish(ms = 260) { const a = at; at = null; near(false); document.body.classList.remove('bo-laugh'); for (const e of a.els) { e.classList.add('end'); setTimeout(() => e.remove(), ms); } return a; }
  function win() { const a = finish(), c = a.c; if (!G()) return; slam(T.beat, '+฿15', 'good'); audio.sfx('combo'); money(15, above(c)); c.patience = Math.min(c.max, c.patience + 12); c.char.setMood('shock'); c.moodT = 1.6; c.char.play('stomp'); c.char.kick?.('hrx', -7); burst('star', c.char.headPos()); heart(5); later(() => bubble(c, a.m.ouch, 2.6), 200); G().sBeat = (G().sBeat || 0) + 1; }
  function lose() { const a = finish(500), c = a.c; if (!G()) return; toast(tr(a.m.hit), 'bad'); audio.sfx('wrong'); shake(.45); buzz([40, 50, 40]); heart(-8); c.patience = Math.max(6, c.patience - 9); c.char.setMood('laugh'); c.moodT = 2; if (a.m.k === 'arm') spill(); }

  /* ----- one more cup, and quickly ----- */
  function more(c, secs, boss) { c.rush = { t: secs * easy(), max: secs * easy(), beat: 0 }; const n = G().bossDone; slam(boss && n === 2 ? T.last : T.more, `${Math.round(c.rush.t)} ${tr(T.moreIn)}`, 'hot'); audio.sfx('boom'); shake(.2); buzz([20, 40, 20]); }
  /** true when the cup came in time */
  function paid(c) { const r = c.rush; c.rush = null; if (!r || r.t <= 0) return false; slam(T.made, tr(T.twice), 'good'); audio.sfx('coin'); return true; }
  function rushing(dt) {
    let c = null; for (const q of G().customers) if (q.rush) { const r = q.rush; r.t -= dt; if (r.t <= 0) { q.rush = null; toast(tr(T.late), 'bad'); audio.sfx('fail'); q.patience *= .85; q.char.play('impatient'); } else if (!c || r.t < c.rush.t) c = q; }
    if (!c) { if (rushBox) { rushBox.remove(); rushBox = null; } return; }
    if (!rushBox) { rushBox = el('bo-rush', `<small>${tr(T.more)}</small><b></b><u><s></s></u>`); }
    const r = c.rush, k = r.t / r.max, n = Math.ceil(r.t); if (rushBox._n !== n) { rushBox._n = n; rushBox.children[1].textContent = n; } rushBox.lastChild.firstChild.style.transform = `scaleX(${k})`; rushBox.classList.toggle('hot', r.t < 8);
    if ((r.beat -= dt) < 0) { r.beat = .42 + k * .75; audio.sfx('heart'); rushBox.classList.remove('thump'); void rushBox.offsetWidth; rushBox.classList.add('thump'); }
  }

  /* ----- frights ----- */
  function scare(force) {
    const g = G(), up = g.customers.filter(c => c.slot >= 0 && c.state === 'ordered' && c !== g.boss), list = HAUNT.filter(h => h.k !== last && (up.length || !['close', 'owl'].includes(h.k))), h = HAUNT.find(q => q.k === force) || pick(list); last = h.k; const own = up.filter(c => ['nak', 'pret', 'kuman'].includes(c.type)), c = pick(own.length ? own : up); if (!c && ['close', 'owl'].includes(h.k)) return;
    flick(); audio.sfx('woo');
    if (h.k === 'print') { for (let i = 0; i < 3; i++) later(() => { const p = el('bo-hand' + (i % 2 ? ' m' : ''), HAND); p.style.left = [18, 62, 40][i] + '%'; p.style.top = [30, 22, 48][i] + '%'; audio.sfx('bonk'); setTimeout(() => p.remove(), 4200); }, 350 + i * 420); later(() => say('me', h.say, 3.4), 1900); }
    else if (h.k === 'close') { near(c); later(() => bubble(c, pick(h.lines), 3.2), 700); later(() => { if (!at) near(false); }, 2700); }
    else if (h.k === 'owl') { c.char.owl = 1.5; audio.sfx('creak'); later(() => say('me', h.say, 3), 1700); }
    else if (h.k === 'cat') { chars.cat.play('stare'); audio.sfx('meow'); const s = el('bo-behind'); setTimeout(() => s.remove(), 3600); later(() => say('me', h.say, 3.2), 700); later(() => { audio.sfx('laugh'); say('cat', L('（後面是蚊子）', '(ข้างหลังมียุง)'), 2.6); }, 3900); }
    else { el('bo-fog').addEventListener('animationend', e => e.target.remove()); audio.sfx('wind'); chars.bank.play('snore'); later(() => say('me', h.say, 3.4), 1500); }
  }

  const HAND = '<svg viewBox="0 0 100 120"><path d="M30 112C16 96 12 78 8 60c-2-9 8-11 11-3l8 18-5-50c-1-10 11-11 13-1l6 38 1-49c0-10 13-10 13 0l2 48 8-41c2-9 14-7 12 3l-7 46 10-19c5-8 14-3 11 5L78 92c-5 13-12 20-18 23-9 4-23 4-30-3z"/></svg>';
  return {
    scare, get busy() { return !!at; }, get rushed() { return !!rushBox; }, enter, more, paid, flick,
    /** the three taps on 555 */ laugh() { if (at?.m.k !== 'laugh') return false; if (--at.left <= 0) { win(); audio.sfx('laugh'); } return true; },
    cup() { const f = G().foe; if (f) f.next = 4.5; if (at) win(); },
    out(c, ok) { if (at) finish(); const f = G().foe; G().foe = null; if (f && ok) { slam(T.won, tr(G().stage.bossName), 'good'); audio.sfx('boom'); later(() => bubble(c, f.F.bye, 3), 500); } },
    gloom(on) { if (on && !gloom) { gloom = el('bo-gloom', '', root); root.prepend(gloom); } else if (!on && gloom) { gloom.remove(); gloom = null; } },
    solve() { if (!at) return false; if (at.m.k === 'laugh') at.left = 1, this.laugh(); else win(); return true; },
    step(dt) {
      const g = G(); if (at) { at.t -= dt; at.cue.lastChild.firstChild.style.transform = `scaleX(${Math.max(0, at.t / at.max)})`; if (at.arm) { at.p = Math.min(1, at.p + dt / at.max * 1.15); at.arm.style.setProperty('--p', at.p); } if (at.t <= 0 || at.p >= 1) lose(); }
      else if (g.foe && g.boss && g.foe.i < 3 && g.boss.state === 'ordered' && !g.dark && !g.seq && !g.pull && !g.hold && g.foe.i <= g.bossDone && (g.foe.next -= dt) < 0) start();
      rushing(dt);
      if (g.stage.line === 'ghost' && !g.dark && !at && !g.seq && !g.fin && !g.pull && (haunt -= dt) < 0 && !document.body.classList.contains('bankview') && !(g.boss && g.foe?.i <= g.bossDone)) { haunt = rnd(15, 22); scare(); }
    },
    zoom(dt) { if (Math.abs(zoom - zoomTo) < .002) { if (zoom === zoomTo) return; zoom = zoomTo; } else zoom += (zoomTo - zoom) * (1 - Math.exp(-dt * (zoomTo > zoom ? 16 : 5))); camera.zoom = zoom; camera.updateProjectionMatrix(); },
    clear() { if (at) finish(0); timers.forEach(clearTimeout); timers = []; gloom?.remove(); near(false); box.replaceChildren(); rushBox = gloom = null; zoomTo = zoom = 1; camera.zoom = 1; camera.updateProjectionMatrix(); haunt = 9; },
  };
}
