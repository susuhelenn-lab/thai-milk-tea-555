// 《泰奶 555》 interface: painted signs, paper slips, rubber bands. All art is inline SVG drawn here.
import { lucky, TODAY, TEXT as LUCK } from './lucky.js';
import { store, prefs, setPref, calm } from './prefs.js';
import { offline } from './offline.js';
// Only static art goes through innerHTML; every piece of text goes through textContent.

/* =============== art =============== */
const K = '#2a160d', OR = '#F26B1D', PK = '#FF7FA8', JD = '#0E8F77', CR = '#FFE9B8', YL = '#FFC93C', RD = '#E0293E', SK = '#F3B583';
const ST = `stroke="${K}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"`;
const LN = `fill="none" ${ST}`;
// ST sets a default width; a later stroke-width on the same tag wins (HTML parsing would keep the first)
const lastWidth = s => s.replace(/<[a-z][^>]*>/g, t => (t.match(/ stroke-width="/g) || []).length < 2 ? t : t.replace(/ stroke-width="[^"]*"(?=[^>]* stroke-width=")/g, ''));
const svg = (vb, body, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${lastWidth(body)}</svg>`;
const ic = body => svg('0 0 48 48', body, 'tu-ic');
/* photographs of the real ingredients, one sheet of 7 x 4 */
const SHEET = 'tea,green,coffee,sala,milk,lime,soda,none,s0,s50,s100,s150,i0,i1,i2,pull,pearl,jelly,cream,bag,lid,thaitea,greentea,limetea,oliang,pinkmilk,redsoda,bin'.split(',');
const ph = (n, off) => { const i = SHEET.indexOf(n); return i < 0 ? '' : `<i class="tu-ph${off ? ' tu-off0' : ''}${/^(s\d|i\d|none)/.test(n) ? ' tu-pale' : ''}" style="background-position:${(i % 7) / 6 * 100}% ${(i / 7 | 0) / 3 * 100}%"></i>`; };
const shotOf = (kind, v) => kind === 'sweet' ? ph('s' + v, +v === 0) : kind === 'ice' ? ph({ none: 'i0', less: 'i1', normal: 'i2' }[v], v === 'none') : kind === 'pull' ? ph('pull') : v === 'none' ? ph('none', true) : ph(v);

const cube = (x, y, s = 13, f = '#fff') => `<path d="M${x} ${y + s * .3}l${s * .55}-${s * .3} ${s * .55} ${s * .3}v${s * .62}l-${s * .55} ${s * .3}-${s * .55}-${s * .3}z" fill="${f}" ${ST} stroke-width="2.4"/><path d="M${x} ${y + s * .3}l${s * .55} ${s * .28} ${s * .55}-${s * .28}M${x + s * .55} ${y + s * .58}v${s * .62}" fill="none" ${ST} stroke-width="1.8"/>`;
const strike = `<path d="M9 39L39 9" fill="none" stroke="${RD}" stroke-width="5" stroke-linecap="round"/>`;
const ICE = '#BDEBFA';
const art = {
  cup: c => `<path d="M11 16h26l-3 25q-.4 3-3 3H17q-2.6 0-3-3z" fill="#fff" ${ST}/><path d="M12.5 23h23l-2 17.5q-.3 2-2 2H16.5q-1.7 0-2-2z" fill="${c}"/><path d="M11 16h26l-3 25q-.4 3-3 3H17q-2.6 0-3-3z" fill="none" ${ST}/><path d="M9 16q2-9 15-9t15 9z" fill="#fff" fill-opacity=".75" ${ST}/><path d="M25 12L30 2" ${LN} stroke-width="4"/><path d="M17 28v9" stroke="#fff" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/>`,
  sweet: v => v === 0 ? cube(15, 14, 18, '#FFF6E0') + strike : v === 50 ? cube(13, 15, 20, '#FFF6E0') : v === 100 ? cube(4, 19, 18, '#FFF6E0') + cube(24, 19, 18, '#FFF6E0')
    : cube(5, 24, 16, '#FFF6E0') + cube(24, 24, 16, '#FFF6E0') + cube(14, 11, 16, '#FFF6E0') + `<g fill="${RD}" stroke="${K}" stroke-width="1.5"><circle cx="33" cy="9" r="3"/><circle cx="38" cy="11" r="3.5"/><circle cx="43.5" cy="14" r="3"/></g><path d="M31 7l-4-4M37 14l-2 5M42 17l-1 5" ${LN} stroke-width="1.6"/>`,
  ice: v => v === 'none' ? cube(13, 13, 20, ICE) + strike : v === 'less' ? cube(13, 14, 20, ICE) : cube(4, 22, 17, ICE) + cube(25, 23, 17, ICE) + cube(14, 6, 17, ICE),
  topping: k => ({
    none: `<circle cx="24" cy="24" r="14" fill="none" stroke="${K}" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round"/><path d="M17 24h14" ${LN}/>`,
    pearl: [[14, 18], [27, 13], [36, 24], [22, 27], [12, 33], [32, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#4A2413" ${ST} stroke-width="2"/><circle cx="${x - 2}" cy="${y - 2}" r="1.6" fill="#fff"/>`).join(''),
    jelly: cube(4, 20, 18, '#4B3350') + cube(24, 22, 18, '#4B3350') + cube(14, 5, 18, '#6A4A70'),
    cream: `<path d="M8 39q-3-9 6-11-2-8 7-10-1-8 7-13 0 7 5 10 5 4 1 9 9 2 6 9 5 3 1 6z" fill="#FFF6E0" ${ST}/><path d="M14 30q10 3 18-5M20 19q6 1 10-3" ${LN} stroke-width="2"/>`
  })[k] || '',
  pack: k => k === 'bag'
    ? `<path d="M19 17q-12 8-10 20 1 8 15 8t15-8q2-12-10-20z" fill="#FFB469" ${ST}/><path d="M19 17q-5-7-8-9 5 1 8-1 3 2 5 0 3 2 6 0 3 2 7 1-4 3-8 9z" fill="#fff" ${ST}/><path d="M18 17h12M18 20h12" stroke="${RD}" stroke-width="3" stroke-linecap="round"/><path d="M26 15L34 1" ${LN} stroke-width="4"/><path d="M15 31q0 6 3 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<path d="M10 22h28l-3 20q-.4 3-3 3H16q-2.6 0-3-3z" fill="#fff" ${ST}/><path d="M7 15h34v7H7z" fill="${PK}" ${ST}/><path d="M13 15q1-8 11-8t11 8z" fill="${PK}" ${ST}/><path d="M18 30v8" ${LN} stroke-width="2"/>`,
  base: k => ({
    tea: `<path d="M9 38Q4 14 38 9q4 30-22 30-4 0-7-1z" fill="${OR}" ${ST}/><path d="M8 42Q16 26 30 18" ${LN}/>`,
    green: `<path d="M9 38Q4 14 38 9q4 30-22 30-4 0-7-1z" fill="#7DBB3C" ${ST}/><path d="M8 42Q16 26 30 18" ${LN}/>`,
    coffee: `<ellipse cx="24" cy="24" rx="12" ry="17" transform="rotate(35 24 24)" fill="#7A4323" ${ST}/><path d="M33 11q-13 5-8 14T15 37" ${LN}/>`,
    sala: `<g fill="${RD}" ${ST}><path d="M24 20Q16 4 24 4t0 16zM26 23q16-9 17-1t-17 1zM25 26q12 13 5 16t-5-16zM22 26Q10 39 6 33t16-7zM22 22Q4 20 7 12t15 10z"/></g><circle cx="24" cy="24" r="5" fill="${YL}" ${ST}/>`
  })[k] || '',
  mix: k => ({
    none: art.topping('none'),
    milk: `<path d="M12 13h24v28q0 3-3 3H15q-3 0-3-3z" fill="#fff" ${ST}/><path d="M12 20h24v14H12z" fill="${PK}" ${ST}/><ellipse cx="24" cy="12" rx="12" ry="4" fill="#E8EEF2" ${ST}/><path d="M24 23q-4 5 0 8 4-3 0-8z" fill="#fff"/>`,
    lime: `<circle cx="24" cy="25" r="16" fill="#8CC63F" ${ST}/><circle cx="24" cy="25" r="11" fill="#E4F5B0"/><path d="M24 14v22M14 20l20 10M34 20L14 30" stroke="#8CC63F" stroke-width="2.5"/>`,
    soda: `<path d="M20 4h8v9q7 5 7 13v15q0 3-3 3H16q-3 0-3-3V26q0-8 7-13z" fill="${ICE}" ${ST}/><path d="M13 27h22v9H13z" fill="${RD}" ${ST}/><circle cx="21" cy="21" r="1.8" fill="#fff"/><circle cx="27" cy="18" r="1.8" fill="#fff"/>`
  })[k] || '',
  pull: () => `<path d="M11 12Q30 8 35 31" fill="none" stroke="${K}" stroke-width="8"/><path d="M11 12Q30 8 35 31" fill="none" stroke="${OR}" stroke-width="4"/><path d="M3 8l13-4 3 11-13 4z" fill="#DCE3EA" ${ST}/><path d="M27 30h16l-2 14H29z" fill="#DCE3EA" ${ST}/>`,
  trash: () => `<path d="M11 16h26l-3 26q-.3 3-3 3H17q-2.7 0-3-3z" fill="${JD}" ${ST}/><path d="M7 11h34v6H7zM18 11q0-6 6-6t6 6" fill="${YL}" ${ST}/><path d="M19 23l1 15M29 23l-1 15" stroke="${CR}" stroke-width="3" stroke-linecap="round"/>`,
  tap: () => `<path d="M18 27V11q0-4 3.5-4T25 11v11q12 1 13 6 1 4-2 9l-2 7H21q-9-11-11-15 2-5 8-1z" fill="${CR}" ${ST}/><path d="M10 10l-4-3M14 5l-1-4M31 8l4-3" stroke="${RD}" stroke-width="3" stroke-linecap="round"/>`,
  check: () => `<path d="M8 26l11 12L41 8" fill="none" stroke="${JD}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  cross: () => `<path d="M10 10l28 28M38 11L11 37" fill="none" stroke="${RD}" stroke-width="8" stroke-linecap="round"/>`,
  pause: () => `<path d="M15 11v26M33 11v26" stroke="${CR}" stroke-width="9" stroke-linecap="round"/>`,
  sound: on => `<path d="M6 18h8l11-9v30l-11-9H6z" fill="${CR}" ${ST}/>` + (on ? `<path d="M31 17q5 7 0 14M37 11q9 13 0 26" fill="none" stroke="${CR}" stroke-width="4" stroke-linecap="round"/>` : `<path d="M32 18l11 12M43 18L32 30" stroke="${CR}" stroke-width="5" stroke-linecap="round"/>`),
  book: () => `<path d="M8 10h32v29H8zM8 32l10-10 8 8 5-4 9 8" fill="none" stroke="${CR}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="31" cy="18" r="3" fill="${CR}"/>`,
  gear: () => `<path d="M24 7v6M24 35v6M7 24h6M35 24h6M12 12l4.3 4.3M31.7 31.7L36 36M36 12l-4.3 4.3M16.3 31.7L12 36" stroke="${CR}" stroke-width="6" stroke-linecap="round"/><circle cx="24" cy="24" r="9" fill="none" stroke="${CR}" stroke-width="5"/>`,
  help: () => `<path d="M15 17q0-9 9-9t9 8q0 5-5 8-4 2-4 7" fill="none" stroke="${CR}" stroke-width="6" stroke-linecap="round"/><circle cx="24" cy="40" r="3.8" fill="${CR}"/>`,
  moto: () => `<circle cx="11" cy="35" r="7.5" fill="${CR}" ${ST}/><circle cx="38" cy="35" r="7.5" fill="${CR}" ${ST}/><path d="M11 35l6-12h13l6 4 2 8M17 23l-6-2M31 24l-1-11h6" ${LN}/><path d="M13 23q8-7 17 1l-2 10h-9z" fill="${YL}" ${ST}/>`,
  star: () => `<path d="M24 4l6 13 14 1.6-10.5 9.5L36.5 42 24 35 11.5 42l3-13.9L4 18.6 18 17z" fill="${YL}" ${ST}/>`,
  lock: () => `<path d="M14 22v-7q0-9 10-9t10 9v7" fill="none" stroke="#b98838" stroke-width="4"/><path d="M10 21h28v21H10z" fill="#e6b868"/><circle cx="24" cy="31" r="3" fill="${K}"/>`,
  eye: () => `<path d="M4 24Q24 4 44 24 24 44 4 24z" fill="#fff" ${ST}/><circle cx="24" cy="24" r="7" fill="${K}"/>`
};

/* little customer heads for the slips and name tags */
const eyes = `<circle cx="18" cy="27" r="2.2" fill="${K}"/><circle cx="30" cy="27" r="2.2" fill="${K}"/>`;
const smile = `<path d="M19 33q5 5 10 0" ${LN} stroke-width="2.4"/>`;
const head = (c = SK) => `<path d="M10 26q0-15 14-15t14 15q0 16-14 16T10 26z" fill="${c}" ${ST}/>`;
const FACE = {
  auntie: `<g fill="#5A2C63" ${ST}><circle cx="11" cy="18" r="7"/><circle cx="18" cy="10" r="7"/><circle cx="30" cy="10" r="7"/><circle cx="37" cy="18" r="7"/></g>${head()}<path d="M12 21q4-5 9-3 8 2 15 2" stroke="#5A2C63" stroke-width="6" fill="none" stroke-linecap="round"/>${eyes}<path d="M19 33h10q-1 5-5 5t-5-5z" fill="${RD}" ${ST} stroke-width="2"/>`,
  moto: `${head()}<path d="M8 25Q7 5 24 5t16 20z" fill="${OR}" ${ST}/><path d="M11 22h26v8H11z" fill="#8FD8EA" ${ST}/><path d="M16 36h16" ${LN}/>`,
  influencer: `<circle cx="24" cy="25" r="21" fill="none" stroke="${K}" stroke-width="8"/><circle cx="24" cy="25" r="21" fill="none" stroke="#FFF6E0" stroke-width="3.5"/><path d="M10 40V22Q10 8 24 8t14 14v18z" fill="${PK}" ${ST}/>${head()}${'<path d="M11 24q8-1 13-9 5 8 13 9" fill="' + PK + '" ' + ST + '/>'}<path d="M15 27l5 1M33 27l-5 1" ${LN}/>${smile}`,
  tourist: `${head('#FF8A73')}<path d="M3 20q21-8 42 0l-8-2Q36 5 24 5T11 18z" fill="${YL}" ${ST}/><path d="M12 25h10v5H12zM26 25h10v5H26zM22 26h4" fill="${K}" ${ST} stroke-width="2"/><path d="M19 36q5 3 10 0" ${LN} stroke-width="2.4"/>`,
  office: `${head()}<path d="M9 24Q8 8 25 8t14 15q-8-1-12-6-6 6-18 7z" fill="${K}" ${ST}/><circle cx="18" cy="28" r="5" fill="#fff" ${ST} stroke-width="2"/><circle cx="30" cy="28" r="5" fill="#fff" ${ST} stroke-width="2"/><path d="M15 34q3 2 5 0M28 34q3 2 5 0" stroke="#8d6aa0" stroke-width="2" fill="none"/><path d="M20 39h8" ${LN} stroke-width="2.4"/>`,
  kid: `${head()}<path d="M10 22q0-12 14-12t14 12l-5-4-4 4-5-5-5 5-4-4z" fill="${K}" ${ST}/><path d="M9 23h30v9H9z" fill="#5FC8E8" ${ST}/><path d="M14 26h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M18 36h12q-1 5-6 5t-6-5z" fill="${RD}" ${ST} stroke-width="2"/>`,
  elephant: `<circle cx="9" cy="22" r="9" fill="#8FA6C9" ${ST}/><circle cx="39" cy="22" r="9" fill="#8FA6C9" ${ST}/>${head('#A9BEDC')}<circle cx="17" cy="23" r="2.2" fill="${K}"/><circle cx="31" cy="23" r="2.2" fill="${K}"/><path d="M20 28q0 14 4 15t8-3" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M20 28q0 14 4 15t8-3" fill="none" stroke="#A9BEDC" stroke-width="5" stroke-linecap="round"/>`,
  student: `<path d="M9 36V22Q9 7 24 7t15 15v14z" fill="${K}" ${ST}/>${head()}<path d="M11 24q0-13 13-13t13 13q-13-5-26 0z" fill="${K}" ${ST}/>${eyes}${smile}<path d="M33 10l8-5v10z" fill="#3E7BE0" ${ST}/>`,
  grandma: `<circle cx="24" cy="8" r="6" fill="#fff" ${ST}/>${head()}<path d="M10 24q0-14 14-14t14 14q-6-8-14-8t-14 8z" fill="#fff" ${ST}/><path d="M15 28q3-3 5 0M28 28q3-3 5 0" ${LN} stroke-width="2.4"/>${smile}<circle cx="37" cy="17" r="5" fill="${JD}" ${ST}/>`,
  bank: `<circle cx="24" cy="7" r="6" fill="${K}"/>${head()}<path d="M10 23q0-13 14-13t14 13q-7-6-14-6t-14 6z" fill="${K}" ${ST}/><path d="M14 27h7M27 27h7" ${LN}/><path d="M22 31l1 5" stroke="${JD}" stroke-width="6" stroke-linecap="round"/><path d="M20 39q5-3 9 0" ${LN} stroke-width="2.4"/>`,
  boss: `<g fill="${RD}" ${ST}><circle cx="11" cy="17" r="7"/><circle cx="19" cy="9" r="7"/><circle cx="30" cy="9" r="7"/><circle cx="37" cy="17" r="7"/></g>${head()}<path d="M11 23h12v8H13zM25 23h12l-2 8H25z" fill="${K}" ${ST} stroke-width="2"/><path d="M18 35h12q-2 5-6 5t-6-5z" fill="${RD}" ${ST} stroke-width="2"/><circle cx="9" cy="35" r="3" fill="${YL}"/><circle cx="39" cy="35" r="3" fill="${YL}"/>`,
  cat: `<path d="M9 22L8 6l11 7h10l11-7-1 16q3 20-15 20T9 22z" fill="#F59A3C" ${ST}/><path d="M24 13v7M18 14l1 5M30 14l-1 5" stroke="#B85A12" stroke-width="3" stroke-linecap="round"/><path d="M14 27q3-4 6 0M28 27q3-4 6 0M24 31q-3 5-7 2M24 31q3 5 7 2M4 29l7 1M44 29l-7 1" ${LN} stroke-width="2.4"/>`,
  me: `${head('#F7C9A0')}<path d="M9 25Q8 8 24 8t15 17l-7-7-6 3-7-3z" fill="#5B3420" ${ST}/><path d="M14 26l6 2-6 2M34 26l-6 2 6 2" ${LN} stroke-width="2.4"/><path d="M19 36q5-3 10 0" ${LN} stroke-width="2.4"/><path d="M13 32v6M35 32v6" stroke="#55C3EE" stroke-width="3" stroke-linecap="round"/>`
};
const face = t => `<img class="tu-face" src="img/p_${FACE[t] || /^(nak|pret|kuman|m[0-4])$/.test(t) ? t : 'student'}.jpg" alt="" draggable="false" decoding="async">`;

/* big chat stickers */
const word = (t, x, y, s, f, r = 0, sw = 9) => `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" font-size="${s}" text-anchor="middle" class="tu-word" fill="${f}" stroke="${K}" stroke-width="${sw}">${t}</text>`;
const stk = (n, w, inner = '') => svg(`0 0 ${w} 360`, `<image href="img/sk_${n}.webp" width="${w}" height="360"/>${inner}`, 'tu-stk'), tear = (x, y) => `<path class="tu-tear" d="M${x} ${y}q-17 24 0 34 17-10 0-34z" fill="#7fdcff" stroke="#fff" stroke-width="4"/>`;
const stickers = {
  boss: () => stk('boss', 480, word('สู้ๆ!', 104, 118, 92, YL, -9, 20)),
  bank: () => stk('bank', 440, word('แป๊บนึง', 150, 76, 66, YL, -6, 18) + word('z', 330, 92, 58, '#fff', 8, 16) + word('Z', 378, 60, 78, '#fff', 12, 18)),
  flower: kind => stk(kind, 440),
  cat: () => stk('cat', 340, word('555', 170, 340, 92, YL, -4, 20)),
  me: () => stk('me', 380, tear(166, 128) + tear(214, 128) + word('ฮือ…', 72, 92, 72, '#8FD8EA', -10, 18))
};

/* =============== ending postcards =============== */
const postcard = id => photo('end_' + id, 'tu-post');

const photo = (n, cls) => `<img class="${cls}" src="img/${n}.jpg" alt="" draggable="false" decoding="async">`;
const RIDE_ART = { passenger: photo('ride_passenger', 'tu-photo'), driver: photo('ride_driver', 'tu-photo') };

/* =============== words that belong to the interface =============== */
const W = { title: { zh: '泰奶 555', th: 'ชา 555' },
  start: { zh: '開始上班', th: 'เข้ากะเลย' }, skip: { zh: '跳過教學', th: 'ข้ามสอนงาน' }, retry: { zh: '再來一次', th: 'เอาใหม่อีกรอบ' }, home: { zh: '回到標題', th: 'กลับหน้าแรก' },
  endings: { zh: '結局圖鑑', th: 'สมุดตอนจบ' }, help: { zh: '怎麼玩', th: 'วิธีเล่น' }, next: { zh: '繼續', th: 'ไปต่อ' }, resume: { zh: '繼續上班', th: 'ทำงานต่อ' }, close: { zh: '關起來', th: 'ปิด' },
  paused: { zh: '先喘一下', th: 'พักหายใจแป๊บ' }, summary: { zh: '今晚收攤', th: 'ปิดร้านคืนนี้' }, locked: { zh: '還沒解鎖', th: 'ยังไม่ปลดล็อก' }, sound: { zh: '聲音', th: 'เสียง' }, hold: { zh: '按住', th: 'กดค้าง' }, tap: { zh: '點一下', th: 'แตะ' },
  money: { zh: '今晚收入', th: 'รายได้คืนนี้' }, heart: { zh: '涼心值', th: 'ใจเย็น' }, rating: { zh: '評價', th: 'คะแนนร้าน' }, served: { zh: '出杯', th: 'เสิร์ฟแล้ว' }, goal: { zh: '攤租', th: 'ค่าเช่าแผง' }, call_bank: { zh: '叫 Bank', th: 'เรียกแบงค์' }, trash: { zh: '倒掉', th: 'เททิ้ง' }, photosensitive: { zh: '遊戲有閃光與晃動畫面', th: 'เกมมีแสงวาบและภาพสั่น' }, fictional: { zh: '人物與店家皆為虛構', th: 'ตัวละครและร้านเป็นเรื่องสมมติ' }, live: { zh: '直播中', th: 'กำลังไลฟ์' }, blackout: { zh: '停電了！', th: 'ไฟดับ!' }
};
const O = { // never overridden by data.js
  book: { zh: '圖鑑', th: 'ตอนจบ' },
  settings: { zh: '設定', th: 'ตั้งค่า' }, sMusic: { zh: '音樂', th: 'เพลง' }, sVoice: { zh: '人聲', th: 'เสียงพูด' }, sFx: { zh: '音效', th: 'เสียงประกอบ' }, lang: { zh: '語言', th: 'ภาษา' },
  sEasy: { zh: '輕鬆模式', th: 'โหมดสบาย ๆ' }, sEasySub: { zh: '客人比較有耐心', th: 'ลูกค้าใจเย็นขึ้น' }, sCalm: { zh: '減少閃光與搖晃', th: 'ลดแสงวาบและภาพสั่น' }, sCalmSub: { zh: '對閃光敏感請打開', th: 'ถ้าแพ้แสงวาบให้เปิดไว้' }, sBuzz: { zh: '震動', th: 'สั่น' }, sBig: { zh: '大字', th: 'ตัวหนังสือใหญ่' },
  sQual: { zh: '畫質', th: 'คุณภาพภาพ' }, qauto: { zh: '自動', th: 'อัตโนมัติ' }, qlow: { zh: '省電', th: 'ประหยัด' }, qhigh: { zh: '最好', th: 'สูงสุด' },
  sOff: { zh: '離線也能玩', th: 'เล่นแบบออฟไลน์' }, sOffGo: { zh: '下載 {n} MB', th: 'โหลด {n} MB' }, sOffOk: { zh: '已經可以離線玩', th: 'เล่นออฟไลน์ได้แล้ว' }, sOffBad: { zh: '沒下載完，再試一次', th: 'โหลดไม่ครบ ลองอีกที' },
  sReset: { zh: '清除進度', th: 'ล้างความคืบหน้า' }, sResetAsk: { zh: '星星、結局和最高紀錄都會清掉，救不回來。', th: 'ดาว ตอนจบ และสถิติจะหายหมด กู้คืนไม่ได้' }, sResetYes: { zh: '清除', th: 'ล้างเลย' }, cancel: { zh: '取消', th: 'ยกเลิก' },
  about: { zh: '關於與授權', th: 'เกี่ยวกับเกม' }, privacy: { zh: '隱私說明', th: 'ความเป็นส่วนตัว' }, safe: { zh: '騎車橋段是遊戲效果，請勿模仿。騎車請戴安全帽。', th: 'ฉากขี่รถเป็นเพียงเกม อย่าทำตาม ขี่รถต้องสวมหมวกกันน็อก' },
  lostT: { zh: '畫面被手機收回了', th: 'มือถือปิดกราฟิกไป' }, lostSub: { zh: '進度都還在，點一下就回來。', th: 'ความคืบหน้ายังอยู่ แตะเพื่อกลับมา' }, lostGo: { zh: '回到遊戲', th: 'กลับเข้าเกม' },
  toMap: { zh: '回路線圖', th: 'กลับแผนที่' },
    skipIntro: { zh: '接著玩', th: 'เล่นต่อ' },
  tagline: { zh: '哭著來上班，笑著活下去。', th: 'ร้องไห้มาทำงาน หัวเราะให้รอดไป' },
  nightN: [{ zh: '第一晚', th: 'คืนที่ 1' }, { zh: '第二晚', th: 'คืนที่ 2' }, { zh: '第三晚', th: 'คืนที่ 3' }],
  ice: { none: { zh: '去冰', th: 'ไม่ใส่' }, less: { zh: '少冰', th: 'น้อย' }, normal: { zh: '正常冰', th: 'ปกติ' } },
  topping: { none: { zh: '不加料', th: 'ไม่ใส่' }, pearl: { zh: '珍珠', th: 'ไข่มุก' }, jelly: { zh: '仙草', th: 'เฉาก๊วย' }, cream: { zh: '奶蓋', th: 'ครีมชีส' } },
  pack: { bag: { zh: '綁袋', th: 'ใส่ถุง' }, lid: { zh: '封蓋', th: 'ปิดฝา' } },
  pull: { zh: '拉茶', th: 'ชักชา' }, pullTip: { zh: '甩到兩邊的瞬間，點！', th: 'สุดแขนเมื่อไหร่ แตะเลย!' }, packTip: { zh: '按住，轉轉轉！', th: 'กดค้าง หมุนๆๆ!' },
  pickSweet: { zh: '要多甜？', th: 'หวานแค่ไหน?' }, pickIce: { zh: '冰塊呢？', th: 'น้ำแข็งล่ะ?' },
  group: { zh: '夜市不睡群', th: 'แก๊งตลาดไม่หลับ' }, app: { zh: '3 人，1 人在睡', th: '3 คน หลับ 1 คน' }, skipChat: { zh: '已讀跳過', th: 'อ่านแล้วข้าม' }, toWork: { zh: '好，上工！', th: 'ลุยงาน!' }, typing: { zh: '隨便回個貼圖…', th: 'ส่งสติกเกอร์ไปก่อน…' },
  traffic: { zh: '塞車模式', th: 'โหมดรถติด' }, trafficSub: { zh: '曼谷的路，坐哪邊都刺激', th: 'ถนนกรุงเทพฯ นั่งตรงไหนก็ลุ้น' },
  passenger: { zh: '乘客', th: 'ผู้โดยสาร' }, passengerSub: { zh: '機車後座，抱緊大哥', th: 'ซ้อนท้ายวิน กอดพี่ให้แน่น' }, driver: { zh: '外送員', th: 'ไรเดอร์' }, driverSub: { zh: '第一視角送泰奶', th: 'ส่งชานมมุมมองคนขี่' }, back: { zh: '回上一頁', th: 'กลับ' },
  total: { zh: '累計', th: 'รวมทั้งหมด' }, accuracy: { zh: '做對', th: 'ทำถูก' }, laughs: { zh: '大笑', th: 'หัวเราะ' }, bankWork: { zh: 'Bank 工作', th: 'แบงค์ทำงาน' }, cat: { zh: '摸貓', th: 'ลูบแมว' }, sec: { zh: ' 秒', th: ' วิ' }, times: { zh: ' 次', th: ' ครั้ง' }, newEnding: { zh: '新結局！', th: 'ตอนจบใหม่!' }, on: { zh: '開', th: 'เปิด' }, off: { zh: '關', th: 'ปิด' }, receipt: { zh: '泰奶 555 收據', th: 'ใบเสร็จ ชา 555' }, viewers: { zh: '人在看', th: 'คนดู' }, locked: { zh: '？？？', th: '???' }
};
const WHO = { bank: { zh: 'Bank 哥', th: 'พี่แบงค์' }, boss: { zh: '鳳姐', th: 'เจ๊หงส์' }, cat: { zh: '阿橘', th: 'ส้ม' }, me: { zh: '我', th: 'ฉัน' }, grandma: { zh: '綠衣奶奶', th: 'คุณยายชุดเขียว' } };

/* =============== interface =============== */
export function createUI(root, data = {}, handlers = {}) {
  const { UI = {}, LABELS = {}, DRINKS = {}, ENDINGS = [], HELP = [], CUSTOMERS = {} } = data;
  let lang = data.lang || 'zh', sound = true, unlocked = new Set(), pausedOn = false;
  try { sound = data.sound ?? store.get('sound', true); } catch { /* private mode */ }

  /* --- tiny dom helpers --- */
  const T = v => v == null ? '' : typeof v === 'function' ? T(v()) : typeof v === 'object' ? (v[lang] ?? v.zh ?? '') : String(v);
  const L = k => () => UI[k] ?? W[k] ?? k;
  const el = (cls, ...kids) => { const n = document.createElement('div'); n.className = cls; for (const k of kids) if (k) n.append(k); return n; };
  const tx = (n, v) => { n._tx = v; n.setAttribute('data-tx', ''); n.textContent = T(v); return n; }; // remembered, so setLang can redraw it
  const txt = (cls, v) => tx(el(cls), v);
  const pic = (cls, s) => { const n = el(cls); n.innerHTML = s; return n; };
  const press = (n, fn) => { n.addEventListener('click', e => { e.stopPropagation(); n.blur(); handlers.sfx?.('click'); fn(e); }); return n; };
  const btn = (cls, v, fn, icon) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tu-btn ' + cls;
    if (icon) b.append(pic('tu-bi', icon)); if (v != null) b.append(txt('tu-bt', v));
    return press(b, fn);
  };
  const iconBtn = (cls, label, icon, fn) => { const b = btn('tu-round ' + cls, null, fn, icon); b._aria = label; b.setAttribute('aria-label', T(label)); return b; };
  const show = (n, on) => n.classList.toggle('tu-off', !on);
  const replay = (n, cls) => { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); };

  const ui = el('tui'); root.append(ui);
  const layer = cls => { const n = el('tu-layer ' + cls); ui.append(n); return n; };
  const under = layer('tu-under'), bubbles = layer('tu-bubbles'), hudEl = layer('tu-hud tu-off'), deckWrap = layer('tu-deckwrap'), floats = layer('tu-floats'), lens = layer('tu-lens'), modals = layer('tu-modals'), top = layer('tu-top');

  /* ---------- HUD ---------- */
  const money = el('tu-money'), goal = el('tu-goal'), bar = el('tu-barfill'), nightTag = txt('tu-nighttag', ''), served = el('tu-servedn'), starFill = el('tu-starfill');
  const stars5 = Array.from({ length: 5 }, () => ic(art.star())).join('');
  const starBox = pic('tu-stars', stars5); starFill.innerHTML = stars5; starBox.append(starFill);
  const board = el('tu-board', nightTag, el('tu-cash', money, goal), el('tu-bar', bar), el('tu-row', starBox, el('tu-served', pic('tu-mini', ph('lid')), served)));
  // calm meter: an iced-drink bag that drains as you lose your cool
  const heart = pic('tu-heart', svg('0 0 60 84', `<defs><clipPath id="tu-hc"><path d="M22 24Q4 38 6 58q2 22 24 22t24-22q2-20-16-34z"/></clipPath><linearGradient id="tu-hw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b86ad"/><stop offset=".35" stop-color="#63d3ea"/><stop offset=".7" stop-color="#38b0d2"/><stop offset="1" stop-color="#146f94"/></linearGradient><linearGradient id="tu-hp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient></defs><path d="M34 22L45 1" stroke="#d63a35" stroke-width="4.500" stroke-linecap="round"/><path d="M35.500 19L44 3" stroke="#ff9d8f" stroke-width="1.200" stroke-linecap="round"/><path d="M22 24Q4 38 6 58q2 22 24 22t24-22q2-20-16-34z" fill="#dff3f8" fill-opacity=".34"/><g clip-path="url(#tu-hc)"><g class="tu-hfill"><path d="M-30 0q10-5 20 0t20 0 20 0 20 0 20 0 20 0v70H-30z" fill="url(#tu-hw)"/></g><path d="M4 24h52v58H4z" fill="url(#tu-hp)"/></g><path d="M13 44q-3 13 2 24" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3.500" stroke-linecap="round"/><path d="M47 40q5 9 3 19" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/><path d="M22 24Q4 38 6 58q2 22 24 22t24-22q2-20-16-34z" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.200"/><path d="M22 24Q16 14 10 9q7 1 11-2 5 3 9 0 5 3 9 0 5 3 12 2-7 6-13 15z" fill="#eefafd" fill-opacity=".72" stroke="#fff" stroke-opacity=".8"/><path d="M17 11l8 12M25 9l3 14M36 9l-4 14M44 11l-8 12" stroke="#8fc4d6" stroke-width="1" fill="none"/><path d="M21 23.500h18M20.500 26.500h19" stroke="#c5231f" stroke-width="2.600" stroke-linecap="round"/>`));
  const hFill = heart.querySelector('.tu-hfill'), hNum = el('tu-hnum'), hLab = txt('tu-hlab', L('heart')); heart.append(hNum, hLab);
  const clockN = el('tu-clockn'), clock = el('tu-clock', pic('tu-dial', svg('0 0 48 48', `<circle cx="24" cy="26" r="18" fill="${CR}" ${ST}/><path d="M14 6L6 13M34 6l8 7" ${LN} stroke-width="5"/><path class="tu-pie" d="" fill="${OR}"/><path d="M24 26V15M24 26l6 4" ${LN}/>`)), clockN);
  const pie = clock.querySelector('.tu-pie');
  const pauseBtn = iconBtn('tu-pausebtn', L('paused'), ic(art.pause()), () => handlers.pause?.());
  const combo = el('tu-combo tu-off');
  const rope = el('tu-rope'), orders = el('tu-orders');
  const bankBtn = btn('tu-bank', L('call_bank'), () => handlers.callBank?.(), face('bank'));
  const laughBtn = btn('tu-laughbtn', null, () => { replay(laughBtn, 'tu-jolt'); handlers.laugh?.(); }, svg('0 0 100 100', `<path d="${burst(50, 50, 48, 37, 16)}" fill="${YL}" ${ST} stroke-width="4"/>`));
  laughBtn.append(Object.assign(el('tu-laught'), { textContent: '555' }), txt('tu-laughs', { zh: '連點大笑', th: 'กดรัวๆ ขำ' })); laughBtn._aria = L('laugh');
  const trashBtn = btn('tu-trashbtn', L('trash'), () => handlers.trash?.(), ph('bin'));
  hudEl.append(el('tu-tl', board, heart), el('tu-tr', clock, pauseBtn), rope, orders, combo, el('tu-bl', bankBtn), el('tu-br', trashBtn, laughBtn));

  function burst(cx, cy, r1, r2, n) { let d = ''; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI - Math.PI / 2, r = i % 2 ? r2 : r1; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1); } return d + 'z'; }
  const H = {}; // last drawn values
  function hud(s) {
    const set = (k, v, fn) => { if (v !== undefined && H[k] !== v) { const old = H[k]; H[k] = v; fn(v, old); } };
    set('money', s.money == null ? undefined : Math.round(s.money), (v, o) => { money.textContent = '฿' + v.toLocaleString('en-US'); if (o !== undefined && v !== o) replay(money, v > o ? 'tu-up' : 'tu-down'); });
    set('goal', s.goal, v => { goal.textContent = v ? '/' + v.toLocaleString('en-US') : ''; });
    if (H.goal) set('ratio', Math.round(Math.min(1, Math.max(0, H.money / H.goal)) * 100), v => { bar.style.width = v + '%'; board.classList.toggle('tu-rich', v >= 100); });
    set('heart', s.heart == null ? undefined : Math.round(s.heart), (v, o) => {
      hFill.style.transform = `translateY(${78 - Math.max(0, Math.min(100, v)) * .5}px)`; hNum.textContent = v;
      heart.classList.toggle('tu-low', v < 30); if (o !== undefined && v < o - 1) replay(heart, 'tu-hurt');
    });
    set('rating', s.rating == null ? undefined : Math.round(s.rating * 10) / 10, v => { starFill.style.width = v / 5 * 100 + '%'; });
    set('served', s.served, v => { served.textContent = '×' + v; });
    if (s.timeLeft != null) {
      const left = Math.max(0, Math.ceil(s.timeLeft));
      set('time', left, v => { clockN.textContent = (v / 60 | 0) + ':' + String(v % 60).padStart(2, '0'); clock.classList.toggle('tu-late', v <= 20); });
      set('pie', Math.round(60 * (1 - Math.min(1, s.timeLeft / (s.timeTotal || 1)))), v => { const a = v / 60 * Math.PI * 2; pie.setAttribute('d', v <= 0 ? '' : v >= 60 ? 'M24 12a14 14 0 1 1-.1 0z' : `M24 26V12A14 14 0 ${v > 30 ? 1 : 0} 1 ${(24 + Math.sin(a) * 14).toFixed(1)} ${(26 - Math.cos(a) * 14).toFixed(1)}z`); });
    }
    set('night', s.tag ? s.tag.zh : s.night, v => tx(nightTag, s.tag || O.nightN[v] || ''));
    set('combo', s.combo, (v, o) => { combo.textContent = '×' + v; show(combo, v > 1); if (v > (o || 0) && v > 1) replay(combo, 'tu-slam'); });
    set('laughReady', s.laughReady, v => laughBtn.classList.toggle('tu-dim', !v));
    set('bankReady', s.bankReady, v => bankBtn.classList.toggle('tu-dim', !v));
  }

  /* ---------- order slips ---------- */
  const slips = new Map(); let trayStage = '', cup = null, orderList = [];
  const short = {
    sweet: v => v + '%', ice: v => O.ice[v], topping: v => O.topping[v], pack: v => O.pack[v]
  };
  // null = not yet, true = matches, false = wrong
  function stepState(o, k) {
    if (!cup) return null;
    const D = DRINKS[o.drink] || {}, done = cup.pulled, is = (v, want, zero) => v == null ? (done ? zero === want : null) : v === want; // a tick appears only for a choice the player has really made
    switch (k) {
      case 'base': return cup.base == null ? null : cup.base === D.base;
      case 'mix': return is(cup.mix, D.mix || 'none', 'none');
      case 'sweet': return is(cup.sweet == null ? null : +cup.sweet, +o.sweet, 0);
      case 'pull': return cup.pulled ? true : null;
      case 'pack': return cup.pack == null ? null : cup.pack === o.pack;
      default: return is(cup[k], o[k], 'none');
    }
  }
  const cell = (k, v, label) => { const c = el('tu-cell', pic('tu-ci', shotOf(k, v)), txt('tu-cl', label)); c._k = k; c.append(pic('tu-mark', '')); return c; };
  function makeSlip(o) {
    const D = DRINKS[o.drink] || {}, s = document.createElement('button'); s.type = 'button'; s.className = 'tu-slip';
    s._cells = [
      cell('base', D.base, () => LABELS.station?.[D.base] ?? ''), cell('mix', D.mix || 'none', () => D.mix && D.mix !== 'none' ? LABELS.station?.[D.mix] ?? '' : O.topping.none), cell('pull', '', O.pull),
      cell('sweet', +o.sweet, short.sweet(o.sweet)), cell('ice', o.ice, short.ice(o.ice)), cell('topping', o.topping, short.topping(o.topping)), cell('pack', o.pack, short.pack(o.pack))
    ];
    s._fuse = el('tu-fusefill');
    if (lucky(o, DRINKS)) { const t = el('tu-luck', txt('', LUCK.tag)); t.style.background = TODAY.hex; s.append(t); }
    s.append(el('tu-clip'), el('tu-paper',
      el('tu-slh', pic('tu-sld', ph(o.drink) || ic(art.cup(D.color || OR))), txt('tu-sln', () => D.name), pic('tu-slf', face(o.type))),
      el('tu-make', ...s._cells.slice(0, 3)), el('tu-cells', ...s._cells.slice(3)), el('tu-fuse', s._fuse)));
    press(s, () => handlers.selectOrder?.(o.id));
    s.style.setProperty('--tilt', ((String(o.id).charCodeAt(0) * 7 + slips.size * 5) % 5 - 2) * .7 + 'deg');
    return s;
  }
  function setOrders(list = []) {
    orderList = list; const keep = new Set(list.map(o => o.id));
    for (const [id, s] of slips) if (!keep.has(id)) { slips.delete(id); s.classList.add('tu-gone'); s.style.width = s.offsetWidth + 'px'; setTimeout(() => { s.remove(); measure(); }, calm() ? 0 : 260); }
    for (const o of list) {
      let s = slips.get(o.id); const sig = [o.drink, o.sweet, o.ice, o.topping, o.pack, o.type].join();
      if (s && s._sig !== sig) { s.remove(); slips.delete(o.id); s = null; }
      if (!s) { s = makeSlip(o); s._sig = sig; slips.set(o.id, s); orders.append(s); s._fresh = true; }
      const p = Math.round((o.patience ?? o.patience0to1 ?? 1) * 100);
      if (s._p !== p) { s._p = p; s._fuse.style.transform = `scaleX(${p / 100})`; s.classList.toggle('tu-mid', p < 55 && p >= 27); s.classList.toggle('tu-hot', p < 27); }
      if (s._a !== !!o.active) { s._a = !!o.active; s.classList.toggle('tu-active', s._a); s.setAttribute('aria-pressed', s._a); s._fresh = true; }
      if (s._fresh) { s._fresh = false; markSlip(s, o); measure(); }
    }
    show(rope, list.length > 0);
  }
  function markSlip(s, o) {
    for (const c of s._cells) {
      const st = o.active ? stepState(o, c._k) : null; c.classList.toggle('tu-now', !!o.active && c._k === trayStage); if (c._st === st) continue; c._st = st;
      c.classList.toggle('tu-ok', st === true); c.classList.toggle('tu-no', st === false);
      c.lastChild.innerHTML = st === true ? ic(art.check()) : st === false ? ic(art.cross()) : '';
    }
  }

  /* ---------- bottom deck ---------- */
  const live = el('tu-live tu-off'), sub = el('tu-sub tu-off'), choiceBox = el('tu-choice pan p-say tu-off'), picker = el('tu-picker tu-off'), meter = el('tu-meter tu-off'), hint = el('tu-hint tu-off'), hand = el('tu-hand tu-off'), trayBox = el('tu-picker tu-tray tu-off');
  deckWrap.append(el('tu-deck', live, sub, choiceBox, meter, hint, hand, picker, trayBox));
  const hintIc = pic('tu-hic', ''), hintT = txt('tu-ht', ''); hint.append(hintIc, hintT);
  let hintKey = null;
  function setHint(v, opt = {}) {
    const key = v == null ? null : T(v) + !!opt.hold; if (key === hintKey) return; hintKey = key;
    show(hint, v != null); if (v == null) return;
    tx(hintT, opt.hold ? () => T(L('hold')) + '　' + T(v) : v); hintIc.innerHTML = ic(art.tap()); hintIc.classList.toggle('tu-hold', !!opt.hold); replay(hint, 'tu-pop');
  }
  let handKey = '';
  function setCupInfo(c) {
    cup = c ? { ...c } : null;
    for (const o of orderList) { const s = slips.get(o.id); if (s) markSlip(s, o); }
    const parts = !c ? [] : [c.base && shotOf('base', c.base), c.mix && c.mix !== 'none' && shotOf('mix', c.mix), c.sweet != null && shotOf('sweet', +c.sweet), c.ice != null && shotOf('ice', c.ice), c.topping && c.topping !== 'none' && shotOf('topping', c.topping), c.pulled && shotOf('pull'), c.pack && shotOf('pack', c.pack)].filter(Boolean);
    const key = !c ? '' : 'c' + parts.join(''); if (key === handKey) return; handKey = key;
    show(hand, !!c && parts.length > 0); hand.replaceChildren(...parts.map(p => pic('tu-hi', p)));
  }

  const keyOf = e => /^(Digit|Numpad)\d$/.test(e.code) ? e.code.slice(-1) : /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : (e.key || '').toLowerCase();
  let trayKeys = null, traySig = '', trayAt = 0;
  const CASH = '<rect x="3" y="12" width="42" height="25" rx="3" fill="#8c3f3a" stroke="#2a1512" stroke-width="2.5"/><rect x="7" y="16" width="34" height="17" rx="1.5" fill="none" stroke="#e7b9a0" stroke-width="1.6"/><circle cx="24" cy="24.500" r="6.500" fill="#e7b9a0"/><path d="M11 24.500h4M33 24.500h4" stroke="#e7b9a0" stroke-width="2.500" stroke-linecap="round"/>',
    LEAF = '<path d="M5 41C6 19 20 6 44 5 43 28 29 41 9 39z" fill="#4f8f45" stroke="#1d3a1c" stroke-width="2.500" stroke-linejoin="round"/><path d="M5 43C14 31 24 20 39 10M16 31l1-11M23 24l0-11M17 31l11 1M24 24l11 0" fill="none" stroke="#bfe0a0" stroke-width="2" stroke-linecap="round"/>';
  const trayIcon = (kind, v) => v === 'shrine' ? ph('redsoda') : kind === 'serve' ? ph('lid') : kind === 'cash' ? ic(CASH) : kind === 'leaf' ? ic(LEAF) : kind === 'power' ? ic(art.check()) : shotOf(kind, v) || ic(art[kind](v));
  const other = l => l && l.zh && l.th ? () => T({ zh: l.th, th: '' }) : ''; // the Thai name under the Chinese one, as on a real menu board
  function tray(o, cb) {
    const sig = o ? o.stage + '|' + o.hot + '|' + o.undo + '|' + o.opts.map(x => x[0]) : ''; if (sig === traySig) return; traySig = sig;
    show(trayBox, !!o); trayKeys = null; if ((o?.stage || '') !== trayStage) { trayStage = o?.stage || ''; trayAt = performance.now(); for (const x of orderList) { const s = slips.get(x.id); if (s) markSlip(s, x); } } if (!o) return;
    const go = v => { if (performance.now() - trayAt > 120) cb(v); }, row = el('tu-levels', ...o.opts.map(([v, label, kind], i) => {
      const b = btn('tu-level' + (v === o.hot ? ' tu-want' : ''), null, () => go(v), trayIcon(kind, v));
      b.append(txt('tu-lvn', label), txt('tu-lvth', other(label)), Object.assign(el('tu-key'), { textContent: i + 1 })); return b;
    }));
    row.classList.toggle('tu-one', o.opts.length < 3);
    const head = el('tu-thead', txt('tu-ptitle', o.title)); if (o.undo) head.append(btn('tu-undo', { zh: '退回', th: 'ย้อน' }, () => go('undo')));
    trayBox.replaceChildren(head, row); trayKeys = n => { if (o.opts[n]) go(o.opts[n][0]); };
  }
  /** the slip was tapped: show which button below belongs to the step it is on */
  function flash(v) { const i = traySig.split('|')[3]?.split(',').indexOf(String(v)) ?? -1, b = trayBox.querySelectorAll('.tu-level')[i]; if (b) replay(b, 'tu-flash'); }
  let pickKeys = null;
  function pickLevel(kind, cb) {
    const open = !!kind && !!cb; show(picker, open); deckWrap.classList.toggle('tu-picking', open); picker.replaceChildren(); pickKeys = null; if (!open) return;
    const vals = kind === 'sweet' ? [0, 50, 100, 150] : ['none', 'less', 'normal'];
    const choose = v => { pickLevel(null); cb(v); };
    const row = el('tu-levels', ...vals.map((v, i) => {
      const b = btn('tu-level', null, () => choose(v), shotOf(kind, v));
      b.append(txt('tu-lvn', kind === 'sweet' ? v + '%' : O.ice[v]), txt('tu-lvs', () => { const l = LABELS[kind]?.[v], s = T(l); return s.replace(/^\s*\d+\s*%\s*/, '') === T(O.ice[v]) ? '' : s.replace(/^\s*\d+\s*%\s*/, ''); }), Object.assign(el('tu-key'), { textContent: i + 1 })); return b;
    }));
    picker.append(txt('tu-ptitle', kind === 'sweet' ? O.pickSweet : O.pickIce), row); replay(picker, 'tu-pop');
    pickKeys = n => { if (vals[n] !== undefined) choose(vals[n]); };
  }

  /* pull meter: the marker rides the same arc the arms make; both ends are sweet */
  const ZONE = .55, arcY = p => 66 - 34 * p * p, arcX = p => 180 + 148 * p;
  const arc = (a, b) => { let d = ''; for (let i = 0; i <= 14; i++) { const p = a + (b - a) * i / 14; d += (i ? 'L' : 'M') + arcX(p).toFixed(1) + ' ' + arcY(p).toFixed(1); } return d; };
  let meterKind = null, mk = {};
  function buildMeter(kind) {
    if (meterKind === kind) return; meterKind = kind; show(meter, !!kind); meter.className = 'tu-meter ' + (kind ? 'tu-' + kind : 'tu-off'); meter.replaceChildren(); deckWrap.classList.toggle('tu-metering', !!kind); orders.classList.toggle('tu-fold', kind === 'pull'); if (!kind) return;
    if (kind === 'pull') {
      meter.append(pic('tu-arc', svg('0 0 360 96', `<defs><linearGradient id="tu-pg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5a3420"/><stop offset="1" stop-color="#2a160d"/></linearGradient><linearGradient id="tu-ps" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8f979b"/><stop offset=".3" stop-color="#f6f8f9"/><stop offset=".55" stop-color="#b9c0c4"/><stop offset=".8" stop-color="#e4e8ea"/><stop offset="1" stop-color="#7d868a"/></linearGradient></defs><path d="${arc(-1, 1)}" fill="none" stroke="#d9a955" stroke-width="28" stroke-linecap="round"/><path d="${arc(-1, 1)}" fill="none" stroke="#2a160d" stroke-width="25" stroke-linecap="round"/><path d="${arc(-1, 1)}" fill="none" stroke="#6b452e" stroke-width="15" stroke-linecap="round"/><path class="tu-zl" d="${arc(-1, -ZONE)}" fill="none" stroke="#f0a92e" stroke-width="15" stroke-linecap="round"/><path class="tu-zr" d="${arc(ZONE, 1)}" fill="none" stroke="#f0a92e" stroke-width="15" stroke-linecap="round"/><g class="tu-mark2"><ellipse cx="-3" cy="21" rx="17" ry="3" fill="#000" opacity=".3"/><path d="M-16-10q-13 0-13 10t14 9" fill="none" stroke="url(#tu-ps)" stroke-width="4.500" stroke-linecap="round"/><path d="M-17-19h34l-3 37q-14 4-28 0z" fill="url(#tu-ps)" stroke="#5e676b" stroke-width="1"/><path d="M-16.300-9h32.600M-14.600 12h29" stroke="#6f787c" stroke-width="1"/><ellipse cx="0" cy="-19" rx="17" ry="4.500" fill="#8a3a10" stroke="#f3f5f6" stroke-width="2"/><ellipse class="tu-mt" cx="0" cy="-18.500" rx="14" ry="3" fill="#e8853a"/></g>`)), txt('tu-mtip', O.pullTip), el('tu-prog', el('tu-progfill')));
      mk = { m: meter.querySelector('.tu-mark2'), f: meter.querySelector('.tu-progfill'), l: meter.querySelector('.tu-zl'), r: meter.querySelector('.tu-zr'), last: 0 };
    } else {
      meter.append(pic('tu-twist', svg('0 0 110 110', `<circle cx="55" cy="55" r="46" fill="#fbf1da" stroke="#e6b868" stroke-width="15"/><circle cx="55" cy="55" r="46" fill="none" stroke="#2b160d" stroke-width="12"/><circle class="tu-ring" cx="55" cy="55" r="46" fill="none" stroke="#e6b868" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 55 55)"/>`) + `<div class="tu-spin">${ph('bag')}</div>`), txt('tu-mtip', O.packTip));
      mk = { ring: meter.querySelector('.tu-ring'), spin: meter.querySelector('.tu-spin') };
    }
  }
  function pullMeter({ active, phase = 0, progress = 0 } = {}) {
    if (!active) { if (meterKind === 'pull') buildMeter(null); return; }
    buildMeter('pull'); const hot = Math.abs(phase) > ZONE;
    mk.m.setAttribute('transform', `translate(${arcX(phase).toFixed(1)} ${arcY(phase).toFixed(1)}) rotate(${(phase * 34).toFixed(1)}) scale(${hot ? 1.18 : 1})`);
    if (mk.hot !== hot) { mk.hot = hot; meter.classList.toggle('tu-hotnow', hot); }
    if (mk.p !== progress) { if (progress > (mk.p ?? 0)) replay(meter, 'tu-jolt'); mk.p = progress; mk.f.style.width = Math.min(1, progress) * 100 + '%'; }
  }
  function packMeter({ active, progress = 0 } = {}) {
    if (!active) { if (meterKind === 'pack') buildMeter(null); return; }
    buildMeter('pack'); const p = Math.max(0, Math.min(1, progress));
    mk.ring.setAttribute('stroke-dasharray', `${p * 100} 100`); mk.spin.style.transform = `rotate(${p * 1080}deg)`;
  }

  /* ---------- speech ---------- */
  let ceil = 60, slipBox = [], vw = innerWidth, vh = innerHeight, safeBottom = 120;
  const bub = new Map();
  function measure() { vw = innerWidth; vh = innerHeight; ceil = vw < 620 ? 92 : 12; slipBox = [...slips.values()].map(s => [s.offsetLeft + orders.offsetLeft, s.offsetLeft + orders.offsetLeft + s.offsetWidth, Math.min(vh * .42, orders.offsetTop + s.offsetHeight + 4)]); for (const n of document.querySelectorAll('.sg-strip,.sg-boss,.tu-tl')) { const r = n.getBoundingClientRect(); if (r.width && r.bottom < vh * .5) slipBox.push([r.left, r.right, r.bottom + 4]); } safeBottom = vw < 620 ? 100 : 20; }
  addEventListener('resize', () => { measure(); for (const b of bub.values()) sizeBubble(b); });
  const sizeBubble = b => { b.w = b.n.offsetWidth; b.h = b.n.offsetHeight; placeBubble(b); };
  function bubble(id, text, x, y, seconds = 2.5, low) {
    clearBubble(id); const n = el('tu-bubble', txt('tu-bubt', text)), tail = pic('tu-tail', svg('0 0 30 22', `<path d="M3 0Q12 10 8 20 22 14 26 0z" fill="#FFF6E0"/><path d="M4 1Q12 10 8 20 22 14 25 1" ${LN}/>`));
    n.append(tail); bubbles.append(n); const b = { n, tail, x, y, low, t: setTimeout(() => clearBubble(id, b), seconds * 1000) }; bub.set(id, b); sizeBubble(b);
  }
  let faces = []; // where every guest's face is right now: [x, top, bottom, half width]
  const setFaces = l => { faces = l; };
  /** the free strip of screen at column x, between the slips and the tray */
  const band = x => { measure(); const t = slipBox.reduce((m, [l, r, d]) => x > l - 20 && x < r + 20 ? Math.max(m, d + 4) : m, 8), d = root.querySelector('.tu-tray'), r = d?.getBoundingClientRect(); return { top: t, bottom: r?.width && r.top > t ? r.top - 4 : vh * .8 }; };
  /** beside the speaker's head with the tail at the mouth; above it when there is room; never over a face, an order slip or another bubble */
  function placeBubble(b) {
    const off = b.x < -60 || b.x > vw + 60; if (b.off !== off) { b.off = off; b.n.style.visibility = off ? 'hidden' : ''; } if (off) return;
    const u = b.low != null ? Math.max(30, b.low - b.y) : 90, hw = u * .24 + 8, my = b.y + u * .6, lo = vh - safeBottom;
    const room = Math.max(b.x - hw - 26, vw - b.x - hw - 26); if (b.low != null && !b.fit && b.w > room) { b.fit = true; b.n.style.maxWidth = Math.max(118, Math.floor(room)) + 'px'; b.n.style.width = 'max-content'; b.w = b.n.offsetWidth; b.h = b.n.offsetHeight; }
    const clampY = y => Math.max(ceil * .4, Math.min(lo - b.h, y)), opts = [['up', b.x - b.w / 2, b.y - b.h - 14, 0], ['rt', b.x + hw + 16, clampY(my - b.h * .5), cup ? 14 : 6], ['lt', b.x - hw - 16 - b.w, clampY(my - b.h * .5), 8]];
    let best = null, low = 1e9;
    for (const [side, x0, y1, base] of opts) {
      const x = side === 'up' ? Math.max(8, Math.min(vw - b.w - 8, x0)) : x0, lid = slipBox.reduce((m, [l, r, d]) => x < r && x + b.w > l ? Math.max(m, d + 6) : m, 0), y0 = Math.min(Math.max(y1, lid), side === 'up' ? y1 + 10 : Math.max(y1, my + u * .5)); let c = base - (b.side === side ? 26 : 0) + Math.max(0, 8 - x, x + b.w + 8 - vw) * 6 + Math.max(0, 8 - y0) * 6;
      const hit = (l, t, r, d) => Math.max(0, Math.min(x + b.w, r) - Math.max(x, l)) * Math.max(0, Math.min(y0 + b.h, d) - Math.max(y0, t)) / (b.w * b.h) * 100;
      for (const [l, r, d] of slipBox) c += hit(l, 0, r, d) * 9; for (const [fx, ft, fd, fw] of faces) c += hit(fx - fw, ft, fx + fw, fd) * 12;
      for (const o of bub.values()) if (o !== b && !o.off && o.px != null) c += hit(o.px - 6, o.py - 6, o.px + o.w + 6, o.py + o.h + 6) * 5;
      if (c < low) { low = c; best = [side, x, y0]; }
    }
    const jam = low > 170; if (b.jam !== jam) { b.jam = jam; b.n.style.visibility = jam ? 'hidden' : ''; } // no free spot on a tiny screen: the slip already says it all
    const [side, px, py] = best; if (b.side !== side) { b.side = side; b.n.classList.toggle('rt', side === 'rt'); b.n.classList.toggle('lt', side === 'lt'); b.tail.style.left = b.tail.style.top = ''; }
    if (Math.abs(px - (b.px ?? 1e9)) < .4 && Math.abs(py - (b.py ?? 1e9)) < .4) return;
    b.px = px; b.py = py; b.n.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
    if (side === 'up') b.tail.style.left = Math.max(12, Math.min(b.w - 34, b.x - px - 11)).toFixed(0) + 'px'; else b.tail.style.top = Math.max(8, Math.min(b.h - 22, my - py - 7)).toFixed(0) + 'px';
  }
  function moveBubble(id, x, y, low) { const b = bub.get(id); if (b) { b.x = x; b.y = y; b.low = low; placeBubble(b); } }
  function clearBubble(id, only) { const b = bub.get(id); if (!b || (only && b !== only)) return; clearTimeout(b.t); b.n.remove(); bub.delete(id); }

  let subT = 0;
  const whoName = w => WHO[w] && !(w === 'grandma' && CUSTOMERS.grandma) ? WHO[w] : CUSTOMERS[w]?.name ?? w;
  const whoFace = w => { if (FACE[w]) return w; const s = T(w); for (const k in WHO) if (s === WHO[k].zh || s === WHO[k].th) return k; for (const k in CUSTOMERS) { const n = CUSTOMERS[k].name; if (n && (s === n.zh || s === n.th)) return k; } return /bank|แบงค์/i.test(s) ? 'bank' : null; };
  function subtitle(who, text, seconds = 3) {
    clearTimeout(subT); if (text == null || text === '') { show(sub, false); return; }
    const f = whoFace(who); sub.replaceChildren(...[f && pic('tu-subf', face(f)), el('tu-subb', who ? txt('tu-subw', () => whoName(who)) : null, txt('tu-subt', text))].filter(Boolean));
    show(sub, true); placeToasts(); replay(sub, 'tu-pop'); subT = setTimeout(() => show(sub, false), seconds * 1000);
  }

  const toasts = layer('tu-toasts');
  /** toasts take the free row nearest their usual place: never on the subtitle, the hint or the boss bar, and off faces and bubbles when there is room */
  function placeToasts() {
    if (!toasts.children.length) return; toasts.style.top = ''; const y0 = toasts.offsetTop, th = toasts.offsetHeight, w = Math.max(...[...toasts.children].map(c => c.offsetWidth)) / 2 + 8, l = vw / 2 - w, r = vw / 2 + w, b = band(vw / 2), taken = [];
    for (const n of [sub, hint, document.querySelector('.sg-boss')]) { const q = n?.getBoundingClientRect(); if (q?.width && q.left < r && q.right > l) { const m = (q.top + q.bottom) / 2, k = Math.max(q.height, n.offsetHeight) / 2 + 6; taken.push([m - k, m + k, 50]); } }
    for (const q of bub.values()) if (!q.off && q.px < r && q.px + q.w > l) taken.push([q.py - 4, q.py + q.h + 12, 8]);
    for (const [x, t, d, hw] of faces) if (x - hw < r && x + hw > l) taken.push([t, d, 5]);
    for (const s of slipBox) if (s[0] < r - 8 && s[1] > l + 8) taken.push([0, s[2] + 4, 20]); const top = ceil; let best = y0, low = 1e9;
    for (let y = top; y <= Math.max(top, b.bottom - th); y += 6) { const c = Math.abs(y - y0) / vh * 3 + taken.reduce((m, [a, d, k]) => m + Math.max(0, Math.min(y + th, d) - Math.max(y, a)) / th * k, 0); if (c < low) { low = c; best = y; } }
    toasts.style.top = best + 'px';
  }
  addEventListener('resize', () => requestAnimationFrame(placeToasts));
  function toast(text, kind = 'plain') {
    const same = [...toasts.children].find(c => c._k === T(text)); if (same) same.remove(); // the same words are never on screen twice
    const n = el('tu-toast tu-k-' + kind, txt('tu-tot', text)); n._k = T(text); toasts.append(n); while (toasts.children.length > 2) toasts.firstChild.remove();
    placeToasts();
    setTimeout(() => n.remove(), 2300);
  }
  function floatText(text, x, y, kind = 'plain') {
    const n = txt('tu-float tu-k-' + kind, text); n.style.left = Math.max(40, Math.min(vw - 40, x)) + 'px'; n.style.top = Math.max(60, y) + 'px'; floats.append(n); setTimeout(() => n.remove(), 1150);
  }

  const phaseVisible = () => !deckWrap.classList.contains('tu-off') && !trayBox.classList.contains('tu-off');
  let choiceKeys = null;
  function choice(title, options, cb) {
    choiceKeys = null; if (!options?.length) { show(choiceBox, false); deckWrap.classList.remove('tu-choosing'); return; }
    const t0 = performance.now(), pickIt = i => { if (performance.now() - t0 < 500) return; choice(null); cb?.(i); };
    choiceBox.replaceChildren(txt('tu-ctitle', title), ...options.map((o, i) => { const b = btn('tu-opt', o && o.text ? o.text : o, () => pickIt(i)); b.prepend(Object.assign(el('tu-optn'), { textContent: i + 1 })); return b; }));
    show(choiceBox, true); deckWrap.classList.add('tu-choosing'); replay(choiceBox, 'tu-pop'); choiceKeys = i => { if (i < options.length) pickIt(i); };
  }
  // number keys belong to an open picker or choice; everything else stays with the engine
  addEventListener('keydown', e => { const f = modals.childElementCount ? null : choiceKeys || pickKeys || (phaseVisible() ? trayKeys : null); if (!f || e.repeat || !/^[1-4]$/.test(keyOf(e))) return; e.preventDefault(); e.stopImmediatePropagation(); f(+keyOf(e) - 1); }, true);

  /* ---------- livestream ---------- */
  const lvN = el('tu-lvn2'), lvList = el('tu-lvlist'); live.append(el('tu-lvhead', txt('tu-lvbadge', 'LIVE'), pic('tu-lveye', ic(art.eye())), lvN), lvList);
  const NICK = ['ชานม_รัก', 'boba.99', 'น้องหมี', 'teaguy', 'ป้าข้างบ้าน', 'nightcat', 'ไข่มุก55', 'mr.som']; let liveOn = false, pool = [], liveT = 0, liveI = 0;
  function liveTick() {
    if (!liveOn) return; if (pool.length) {
      const c = pool[liveI % pool.length], i = liveI++, line = el('tu-lvc'); const name = el('tu-lvname'); name.textContent = c?.who ?? c?.name ?? NICK[(i * 5) % NICK.length]; name.style.color = [PK, YL, '#8FD8EA', '#A8E05F'][i % 4];
      line.append(name, txt('tu-lvtext', c?.text ?? c)); lvList.append(line); while (lvList.children.length > 4) lvList.firstChild.remove();
      const h = pic('tu-lvh', ic(`<path d="M24 42Q2 26 10 12q8-8 14 3 6-11 14-3 8 14-14 30z" fill="${i % 2 ? RD : PK}" ${ST}/>`)); h.style.setProperty('--x', Math.random() * 40 - 20 + 'px'); live.append(h); setTimeout(() => h.remove(), 1600);
    } liveT = setTimeout(liveTick, 620 + Math.random() * 500);
  }
  function setLive({ active, viewers, comments } = {}) {
    if (comments) pool = comments; if (viewers != null) { const s = Math.round(viewers).toLocaleString('en-US'); if (lvN.textContent !== s) lvN.textContent = s; }
    if (!!active === liveOn) return; liveOn = !!active; show(live, liveOn); ui.classList.toggle('tu-onair', liveOn); clearTimeout(liveT); lvList.replaceChildren(); if (liveOn) liveTick();
  }

  /* ---------- sheets ---------- */
  function modal(cls, key) { modals.querySelector(`[data-m="${key}"]`)?.remove(); const m = el('tu-modal ' + cls); m.dataset.m = key; modals.append(m); m.close = () => m.remove(); return m; }
  const soundLabel = () => T(L('sound')) + ' ' + T(sound ? O.on : O.off);
  const soundBtns = new Set();
  function soundBtn(wide) {
    const flip = () => { sound = !sound; handlers.setSound?.(sound); for (const b of soundBtns) b._draw(); };
    const b = wide ? btn('tu-wood', soundLabel, flip, ic(art.sound(sound))) : iconBtn('tu-jade', soundLabel, ic(art.sound(sound)), flip);
    b._draw = () => { if (!b.isConnected) { soundBtns.delete(b); return; } b.querySelector('.tu-bi').innerHTML = ic(art.sound(sound)); const t = b.querySelector('.tu-bt'); if (t) t.textContent = soundLabel(); b.setAttribute('aria-label', soundLabel()); };
    soundBtns.add(b); return b;
  }
  function langBtn() {
    const b = el('tu-lang'); for (const [l, t] of [['zh', '中文'], ['th', 'ไทย']]) { const x = btn('tu-langb', t, () => { setLang(l); handlers.setLang?.(l); }); x.dataset.l = l; x.classList.toggle('tu-sel', l === lang); b.append(x); } return b;
  }
  function showHelp() {
    const m = modal('tu-dark', 'help'), list = el('tu-helplist', ...HELP.map((h, i) => el('tu-helpi', Object.assign(el('tu-helpn'), { textContent: i + 1 }), txt('tu-helpt', h))));
    m.append(el('tu-sheet tu-help pan p-tag', txt('tu-h', L('help')), list, btn('tu-pink', L('close'), m.close)));
  }
  function showEndings(ids, onClose) {
    if (ids) unlocked = new Set(ids); const m = modal('tu-dark', 'endings');
    const grid = el('tu-grid', ...ENDINGS.map((e, i) => {
      const got = unlocked.has(e.id), c = el('tu-card' + (got ? '' : ' tu-lock')); c.style.setProperty('--tilt', [-1.2, .8, -.5, 1.1, -.9, .6, 1, -.7, .4][i % 9] + 'deg');
      c.append(pic('tu-cpic', got ? postcard(e.id) : ic(art.lock())), txt('tu-cname', got ? e.title : O.locked), txt('tu-chint', got ? () => e.stamp ?? '' : e.hint)); return c;
    }));
    const count = el('tu-count'); count.textContent = ENDINGS.filter(e => unlocked.has(e.id)).length + '/' + ENDINGS.length;
    m.append(el('tu-sheet tu-album pan p-album', el('tu-hrow', txt('tu-h', L('endings')), count), grid, btn('tu-pink', L('close'), () => { m.close(); onClose?.(); })));
  }

  /* settings: plain rows, every change applies at once */
  function showSettings() {
    const m = modal('tu-dark', 'settings'), row = (label, sub, ctl) => el('tu-set', el('tu-setl', txt('tu-setn', label), sub ? txt('tu-sets', sub) : null), ctl);
    const slide = (k, label) => { const i = document.createElement('input'); i.type = 'range'; i.min = 0; i.max = 100; i.step = 5; i.value = Math.round(prefs[k] * 100); i.setAttribute('aria-label', T(label)); i.style.setProperty('--v', i.value + '%'); i.oninput = () => { i.style.setProperty('--v', i.value + '%'); setPref(k, i.value / 100); }; i.onchange = () => handlers.sfx?.('coin'); return row(label, null, i); };
    const flip = (k, label, sub, get = () => !!prefs[k]) => { const b = btn('tu-sw', null, () => { setPref(k, !get()); draw(); }); b.setAttribute('role', 'switch'); b.setAttribute('aria-label', T(label)); const draw = () => { b.setAttribute('aria-checked', get()); }; draw(); return row(label, sub, b); };
    const q = el('tu-seg', ...['auto', 'low', 'high'].map(k => { const b = btn('tu-segb', O['q' + k], () => { setPref('quality', k); mark(); }); b.dataset.q = k; return b; })), mark = () => { for (const b of q.children) { b.classList.toggle('tu-sel', b.dataset.q === prefs.quality); b.setAttribute('aria-pressed', b.dataset.q === prefs.quality); } }; mark();
    const list = el('tu-setlist', slide('music', O.sMusic), slide('voice', O.sVoice), slide('fx', O.sFx), flip('easy', O.sEasy, O.sEasySub), flip('calm', O.sCalm, O.sCalmSub, calm), flip('big', O.sBig), navigator.vibrate && matchMedia('(pointer:coarse)').matches ? flip('buzz', O.sBuzz) : null, row(O.sQual, null, q), row(O.lang, null, langBtn()));
    offline.size().then(mb => { if (!mb || !m.isConnected) return; const b = btn('tu-wood tu-setb', () => T(O.sOffGo).replace('{n}', mb), async () => { if (b._on) return; b._on = true; const say = v => tx(b.querySelector('.tu-bt'), v), ok = await offline.fetchAll(p => say(Math.round(p * 100) + '%')); b._on = false; say(ok ? O.sOffOk : O.sOffBad); b.disabled = ok; }); offline.done().then(ok => { if (ok) { tx(b.querySelector('.tu-bt'), O.sOffOk); b.disabled = true; } }); list.append(row(O.sOff, null, b)); });
    m.append(el('tu-sheet tu-settings pan p-tray', txt('tu-h', O.settings), list, el('tu-setlinks', btn('tu-link', O.about, showAbout), btn('tu-link', O.sReset, askReset)), btn('tu-pink', L('close'), m.close)));
  }
  function askReset() { const m = modal('tu-dark', 'reset'); m.append(el('tu-sheet pan p-tray', txt('tu-h', O.sReset), txt('tu-setp', O.sResetAsk), el('tu-trow', btn('tu-pink', O.cancel, m.close), btn('tu-wood', O.sResetYes, () => handlers.reset?.())))); }
  function showAbout() {
    const m = modal('tu-dark', 'about'), a = (href, v) => { const n = document.createElement('a'); n.href = href; n.target = '_blank'; n.rel = 'noopener'; n.className = 'tu-alink'; return tx(n, v); };
    m.append(el('tu-sheet tu-about pan p-tray', txt('tu-h', O.about), el('tu-setlist', txt('tu-setp', { zh: '人物、店家和故事都是虛構的。鬼故事改編自泰國民間傳說，沒有冒犯的意思。', th: 'ตัวละคร ร้าน และเรื่องราวเป็นเรื่องสมมติ เรื่องผีดัดแปลงจากตำนานพื้นบ้านไทย ไม่มีเจตนาลบหลู่' }), txt('tu-setp', O.safe),
      txt('tu-setp', { zh: '泰語配音由 AI 語音製作（ElevenLabs），沒有模仿真人。', th: 'เสียงพากย์ไทยสร้างด้วยเสียง AI (ElevenLabs) ไม่ได้เลียนเสียงบุคคลจริง' }),
      txt('tu-setp', { zh: '人物模型：Microsoft Rocketbox（MIT）。3D 引擎：three.js（MIT）。字型：Mitr、IBM Plex Sans Thai、Noto Sans TC、Chiron GoRound TC（SIL OFL）。', th: 'โมเดลตัวละคร: Microsoft Rocketbox (MIT) เอนจิน 3D: three.js (MIT) ฟอนต์: Mitr, IBM Plex Sans Thai, Noto Sans TC, Chiron GoRound TC (SIL OFL)' }),
      el('tu-setlinks', a('privacy.html', O.privacy), a('people/LICENSE.txt', 'Rocketbox'), a('vendor/three.LICENSE', 'three.js'))), btn('tu-pink', L('close'), m.close)));
  }
  const closeTop = () => { for (const k of ['reset', 'about', 'settings', 'help', 'endings', 'ride']) { const m = modals.querySelector(`[data-m="${k}"]`); if (m) { m.remove(); return true; } } return false; };
  function lost(go) { const m = modal('tu-dark', 'lost'); for (let n = m; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).position !== 'static') n.style.zIndex = 99; /* above the map and the ride too */ m.append(el('tu-sheet pan p-tray', txt('tu-h', O.lostT), txt('tu-setp', O.lostSub), btn('tu-pink tu-big', O.lostGo, go))); }

  /* title */
  let title = null;
  function showTitle({ unlocked: ids } = {}) {
    if (ids) unlocked = new Set(ids); hideTitle(); modals.replaceChildren(); title = modal('tu-title', 'title');
    const count = () => T(O.book) + ' ' + unlocked.size + '/' + ENDINGS.length;
    title.append(
      el('tu-tbrand', el('tu-tplate pan p-sign', txt('tu-hello', { zh: 'สวัสดีค่ะ　歡迎光臨', th: 'สวัสดีค่ะ ยินดีต้อนรับ' }), Object.assign(el('tu-neon'), { innerHTML: '<img class="lg-t" src="img/n5_t.webp" width="578" height="380" alt="泰奶" draggable="false"><b aria-label="555">' + [0, 1, 2].map(i => `<img src="img/n5_${i}.webp" width="221" height="250" alt="" draggable="false" style="--i:${i}">`).join('') + '</b>', onpointerdown() { this.classList.remove('lol'); void this.offsetWidth; this.classList.add('lol'); handlers.sfx?.('laugh'); } }), txt('tu-thname', { zh: 'ชาไทย 555 · ตลาดนัดกรุงเทพ', th: 'ชาไทย 555 · ตลาดนัดกรุงเทพ' })), txt('tu-tagline', O.tagline)),
      el('tu-tmenu', btn('tu-pink tu-big', L('start'), () => handlers.start?.(false)),
        el('tu-tlinks', btn('tu-link', O.traffic, showRide), btn('tu-link', O.skipIntro, () => handlers.start?.(true)), btn('tu-link', count, () => showEndings()))),
      el('tu-tcorner', iconBtn('tu-jade', L('help'), ic(art.help()), showHelp), iconBtn('tu-jade', O.settings, ic(art.gear()), showSettings), langBtn()),
      txt('tu-fine', () => T(L('fictional')) + ' ' + T(L('photosensitive'))));
  }
  function hideTitle() { title?.remove(); title = null; modals.querySelector('[data-m="ride"]')?.remove(); }
  function showRide() {
    const m = modal('tu-dark', 'ride'); const card = (r, cls) => { const b = btn('tu-rcard ' + cls, null, () => { m.close(); handlers.ride?.(r); }); b.append(pic('tu-rpic', RIDE_ART[r]), txt('tu-rname', O[r]), txt('tu-rsub', O[r + 'Sub'])); return b; };
    m.append(el('tu-rsheet pan p-plate', txt('tu-h tu-hlight', O.traffic), txt('tu-rlead', O.trafficSub), el('tu-rcards', card('passenger', 'tu-orange'), card('driver', 'tu-jade')), txt('tu-safe', O.safe), btn('tu-wood', O.back, m.close)));
  }

  /* phone */
  function showChat(messages = [], done) {
    const m = modal('tu-dark', 'chat'), log = el('tu-log'); let i = 0, timer = 0, over = false, typingEl = null;
    const finish = () => { if (over) return; over = true; clearTimeout(timer); m.classList.add('tu-leave'); setTimeout(() => { m.close(); done?.(); }, calm() ? 0 : 200); };
    const go = btn('tu-pink tu-off', O.toWork, finish), skip = btn('tu-cskip', O.skipChat, finish), fake = txt('tu-cinput', O.typing);
    // the boss talks mostly in stickers, so the art is dealt out here rather than in the script
    const isStk = t => /^\s*[〔[].*(貼圖|สติกเกอร์)/.test(T(t));
    const flow = []; const lastOf = w => messages.map(x => x.who).lastIndexOf(w), firstBoss = messages.findIndex(x => x.who === 'boss' && !isStk(x.text));
    messages.forEach((x, n) => { flow.push(x); if (isStk(x.text)) return; if (n === firstBoss) flow.push({ who: 'boss', stk: 'boss' }); if (n === lastOf('bank')) flow.push({ who: 'bank', stk: 'bank' }); if (n === lastOf('me')) flow.push({ who: 'me', stk: 'me' }); });
    const row = (w, body) => { const r = el('tu-msg tu-from-' + (w === 'me' ? 'me' : 'them')); if (w !== 'me') r.append(pic('tu-ava tu-a-' + w, face(w))); r.append(el('tu-mcol', w !== 'me' ? txt('tu-mname', () => whoName(w)) : null, body)); return r; };
    const put = n => { log.append(n); log.scrollTop = log.scrollHeight; };
    const dots = () => { const d = el('tu-mb tu-dots'); d.innerHTML = '<i class="tu-dot"></i><i class="tu-dot"></i><i class="tu-dot"></i>'; return d; };
    function step() {
      clearTimeout(timer); if (over) return; typingEl?.remove(); typingEl = null;
      if (i >= flow.length) { show(go, true); show(skip, false); show(fake, false); return; }
      const x = flow[i++]; put(row(x.who, x.stk ? pic('tu-stkbox', stickers[x.stk]()) : isStk(x.text) ? el('tu-stkbox tu-framed', pic('', stickers[x.who === 'bank' ? 'bank' : x.who === 'me' ? 'me' : 'flower'](/蓮|บัว/.test(T(x.text)) ? 'lotus' : /向日葵|ทานตะวัน/.test(T(x.text)) ? 'sun' : 'rose')), txt('tu-stkcap', () => T(x.text).replace(/[〔〕[\]]/g, '').replace(/^[^:：]*[:：]\s*/, ''))) : txt('tu-mb', x.text))); handlers.sfx?.('line');
      const nx = flow[i]; timer = setTimeout(() => {
        if (!nx || nx.stk || nx.who === 'me') { timer = setTimeout(step, 420); return; }
        put(typingEl = row(nx.who, dots())); timer = setTimeout(step, 480 + Math.min(800, T(nx.text).length * 26));
      }, 420);
    }
    const phone = el('tu-phone', el('tu-pbar', pic('tu-pcat', face('cat')), el('tu-pt', txt('tu-pname', O.group), txt('tu-psub', O.app)), skip), log, el('tu-pfoot', fake, go));
    phone.addEventListener('click', () => { if (i < flow.length || typingEl) step(); }); m.append(phone); timer = setTimeout(step, 350);
  }

  function showNightCard(n, ti, su, done) {
    const m = modal('tu-dim2', 'night'); let over = false; const fin = () => { if (over) return; over = true; clearTimeout(t); m.classList.add('tu-leave'); setTimeout(() => { m.close(); done?.(); }, calm() ? 0 : 220); };
    const t = setTimeout(fin, 3400); m.append(el('tu-hang', el('tu-ropes'), el('tu-nsign pan p-day', txt('tu-nn', O.nightN[n] || ''), txt('tu-nt', () => T(ti).replace(/^(第.晚|คืนที่ ?.)\s*[:：]\s*/, '')), txt('tu-ns', su)))); m.addEventListener('click', fin);
  }

  /* money paper */
  const fmt = {
    money: v => '฿' + Math.round(v).toLocaleString('en-US'), total: v => fmt.money(v), goal: v => fmt.money(v), accuracy: v => Math.round(v * 100) + '%', rating: v => (Math.round(v * 10) / 10) + ' / 5', heart: v => Math.round(v),
    laughs: v => () => v + T(O.times), cat: v => () => v + T(O.times), bankWork: v => () => v + T(O.sec)
  };
  const statRows = (stats, keys) => {
    const list = Array.isArray(stats) ? stats : keys.filter(k => stats?.[k] != null).map(k => ({ label: O[k] && !UI[k] ? O[k] : k === 'money' || k === 'cat' ? O[k] ?? W[k] : L(k), value: fmt[k] ? fmt[k](stats[k]) : stats[k], k }));
    return el('tu-stats', ...list.map(r => { const n = el('tu-stat', txt('tu-sk', r.label), txt('tu-sv', r.value)); if (r.k) n.classList.add('tu-s-' + r.k); return n; }));
  };
  function showSummary({ lines = [], stats = {}, night } = {}, done) {
    const m = modal('tu-dark', 'summary'); const fin = () => { m.close(); done?.(); };
    m.append(el('tu-receipt pan p-lotto', txt('tu-rh', O.receipt), txt('tu-h', () => (O.nightN[night] ? T(O.nightN[night]) + '　' : '') + T(L('summary'))), statRows(stats, ['money', 'total', 'goal', 'served', 'accuracy', 'rating', 'heart']), el('tu-lines', ...lines.map(l => txt('tu-line', l))), el('tu-barcode'), btn('tu-pink', L('next'), fin)));
  }
  function showEnding({ ending, stats = {}, isNew, unlocked: ids } = {}, { retry, home } = {}) {
    const e = typeof ending === 'string' ? ENDINGS.find(x => x.id === ending) || { id: ending } : ending || {}; if (ids) unlocked = new Set(ids); else if (e.id) unlocked.add(e.id);
    const m = modal('tu-dark tu-endm', 'ending'), leave = fn => () => { m.close(); fn?.(); };
    const stamp = el('tu-stamp', pic('tu-string', svg('0 0 120 120', `<circle cx="60" cy="60" r="55" fill="none" stroke="${RD}" stroke-width="5"/><circle cx="60" cy="60" r="45" fill="none" stroke="${RD}" stroke-width="2.5" stroke-dasharray="3 5"/>`)), txt('tu-stt', () => e.stamp ?? '555'));
    m.append(el('tu-pcard', el('tu-pbody', el('tu-pleft', pic('tu-ppic', postcard(e.id)), isNew ? txt('tu-new', O.newEnding) : null, stamp),
      el('tu-pright', txt('tu-h', e.title), el('tu-lines', ...(e.lines || []).map(l => txt('tu-line', l))), statRows({ ...stats, total: stats.total ?? stats.money }, ['total', 'served', 'accuracy', 'rating', 'laughs', 'bankWork', 'cat']),
        el('tu-trow', btn('tu-pink', L('retry'), leave(retry)), btn('tu-jade', O.book, () => showEndings(), ic(art.book())), btn('tu-wood', O.toMap, leave(home)))))));
  }
  function pause(on) {
    pausedOn = !!on; modals.querySelector('[data-m="pause"]')?.remove(); if (!on) { for (const k of ['help', 'endings', 'settings', 'about', 'reset']) modals.querySelector(`[data-m="${k}"]`)?.remove(); return; }
    const m = modal('tu-dark', 'pause');
    m.append(el('tu-sheet tu-pausebox pan p-rest', txt('tu-h', L('paused')), btn('tu-pink tu-big', L('resume'), () => handlers.resume?.()), el('tu-trow', btn('tu-jade', L('help'), showHelp, ic(art.help())), btn('tu-jade', O.book, () => showEndings(), ic(art.book()))), el('tu-trow', soundBtn(true), btn('tu-wood', O.settings, showSettings, ic(art.gear()))), btn('tu-wood', O.toMap, () => handlers.home?.())));
  }

  /* ---------- weather on the lens ---------- */
  const DROP = `<path d="M50 4Q88 46 88 66 88 96 50 96T12 66Q12 46 50 4z" fill="#DCEAF0" fill-opacity=".2"/><ellipse cx="38" cy="44" rx="7" ry="12" fill="#fff" fill-opacity=".5" transform="rotate(20 38 44)"/><path d="M24 78Q50 98 76 78 66 92 50 92T24 78z" fill="#fff" fill-opacity=".35"/>`;
  function splash() {
    const n = calm() ? 8 : 26; for (let i = 0; i < n; i++) {
      const d = pic('tu-drop', svg('0 0 100 100', DROP)), s = 26 + Math.random() ** 2 * Math.min(vw, vh) * .34; d.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 92}%;width:${s}px;height:${s}px;--fall:${60 + Math.random() * 220}px;animation-delay:${Math.random() * .16}s;animation-duration:${1.5 + Math.random() * 1.3}s`; lens.append(d); setTimeout(() => d.remove(), 3100);
    }
    const w = el('tu-wash'); lens.append(w); setTimeout(() => w.remove(), 700);
  }
  function rain() { /* the rain itself falls in the street; no drops inside the stall */ }
  let dark = null;
  function blackout(on) { if (!on) { dark?.remove(); dark = null; return; } if (!dark) { dark = el('tu-black'); under.append(dark); } }

  /* ---------- 555 ---------- */
  function laugh() {
    const box = el('tu-laugh'), words = ['555', 'ฮ่าๆๆ', '哈哈哈', '55555'], cols = [YL, PK, OR, '#FFF6E0', '#8FD8EA', '#A8E05F'], quiet = calm(), n = quiet ? 5 : vw < 620 ? 22 : 34, base = Math.min(vw, vh * 1.35);
    for (let i = 0; i < n; i++) {
      const w = el('tu-lw'); w.textContent = words[i % 4]; const gx = (i * .618 + Math.random() * .08) % 1, gy = (i + .5) / n, r = Math.random() * 50 - 25, s = base * (.055 + Math.random() * .085);
      w.style.cssText = `left:${gx * 100}%;top:${gy * 100}%;font-size:${s}px;color:${cols[i % 6]}`; box.append(w);
      const p = k => `translate(-50%,-50%) ${k}`, d = i / n * 420;
      if (w.animate) w.animate(quiet ? [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }] : [
        { transform: p(`translateY(${vh * .5}px) rotate(${-r * 2}deg) scale(.1)`), opacity: 1, easing: 'cubic-bezier(.2,1.5,.4,1)' }, { transform: p(`rotate(${r}deg) scale(1.2)`), offset: .28 }, { transform: p(`rotate(${r - 12}deg) scale(.96)`), offset: .42 }, { transform: p(`rotate(${r + 12}deg) scale(1.1)`), offset: .56 }, { transform: p(`rotate(${r - 8}deg) scale(1)`), offset: .72, opacity: 1 }, { transform: p(`translateY(-${vh * .7}px) rotate(${r * 3}deg) scale(1.3)`), opacity: 0 }], { duration: 1150, delay: d, fill: 'both', easing: 'ease-in-out' });
    }
    const big = el('tu-lbig'); for (let i = 0; i < 3; i++) { const c = el('tu-lc'); c.textContent = '5'; c.style.animationDelay = i * .09 + 's'; big.append(c); } box.append(big); top.append(box); setTimeout(() => box.remove(), 1650);
  }

  /* ---------- language ---------- */
  function setLang(l) {
    lang = l === 'th' ? 'th' : 'zh'; ui.lang = lang === 'th' ? 'th' : 'zh-Hant'; ui.dataset.lang = lang;
    for (const n of ui.querySelectorAll('[data-tx]')) n.textContent = T(n._tx);
    for (const n of ui.querySelectorAll('.tu-langb')) n.classList.toggle('tu-sel', n.dataset.l === lang);
    for (const n of ui.querySelectorAll('.tu-btn')) if (n._aria) n.setAttribute('aria-label', T(n._aria));
    for (const b of bub.values()) sizeBubble(b); measure();
  }
  setLang(lang); measure();

  return {
    closeTop, lost, closeChat() { modals.querySelector('[data-m="chat"]')?.remove(); }, setLang, showTitle, hideTitle, showChat, showNightCard, hud, hudVisible: b => { show(hudEl, b); show(deckWrap, b); measure(); }, setOrders, setHint, tray, flash, setCupInfo, pickLevel, pullMeter, packMeter,
    bubble, moveBubble, setFaces, band, clearBubble, clearBubbles() { for (const id of [...bub.keys()]) clearBubble(id); }, subtitle, toast, choice, live: setLive, showSummary, showEnding, showEndings, pause, splash, blackout, rain, laugh, floatText
  };
}
