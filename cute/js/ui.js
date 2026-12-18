// 《泰奶 ๕๕๕》 interface: painted signs, paper slips, rubber bands. All art is inline SVG drawn here.
// Only static art goes through innerHTML; every piece of text goes through textContent.

/* =============== art =============== */
const K = '#2A1438', OR = '#F26B1D', PK = '#FF7FA8', JD = '#0E8F77', CR = '#FFE9B8', YL = '#FFC93C', RD = '#E0293E', SK = '#F3B583';
const ST = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const LN = `fill="none" ${ST}`;
// ST sets a default width; a later stroke-width on the same tag wins (HTML parsing would keep the first)
const lastWidth = s => s.replace(/<[a-z][^>]*>/g, t => (t.match(/ stroke-width="/g) || []).length < 2 ? t : t.replace(/ stroke-width="[^"]*"(?=[^>]* stroke-width=")/g, ''));
const svg = (vb, body, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${lastWidth(body)}</svg>`;
const ic = body => svg('0 0 48 48', body, 'tu-ic');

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
  sound: on => `<path d="M6 18h8l11-9v30l-11-9H6z" fill="${CR}" ${ST}/>` + (on ? `<path d="M31 17q5 7 0 14M37 11q9 13 0 26" fill="none" stroke="${CR}" stroke-width="4" stroke-linecap="round"/>` : `<path d="M32 18l11 12M43 18L32 30" stroke="${PK}" stroke-width="5" stroke-linecap="round"/>`),
  book: () => `<path d="M7 9h34v31H7z" fill="${CR}" ${ST}/><path d="M13 15h22v13H13z" fill="${PK}" ${ST} stroke-width="2"/><path d="M13 28l8-7 6 5 4-3 4 5M14 34h14" ${LN} stroke-width="2.4"/>`,
  help: () => `<path d="M15 17q0-9 9-9t9 8q0 5-5 8-4 2-4 7" fill="none" stroke="${CR}" stroke-width="6" stroke-linecap="round"/><circle cx="24" cy="40" r="3.8" fill="${CR}"/>`,
  moto: () => `<circle cx="11" cy="35" r="7.5" fill="${CR}" ${ST}/><circle cx="38" cy="35" r="7.5" fill="${CR}" ${ST}/><path d="M11 35l6-12h13l6 4 2 8M17 23l-6-2M31 24l-1-11h6" ${LN}/><path d="M13 23q8-7 17 1l-2 10h-9z" fill="${YL}" ${ST}/>`,
  star: () => `<path d="M24 4l6 13 14 1.6-10.5 9.5L36.5 42 24 35 11.5 42l3-13.9L4 18.6 18 17z" fill="${YL}" ${ST}/>`,
  lock: () => `<path d="M14 22v-7q0-9 10-9t10 9v7" ${LN} stroke-width="5"/><path d="M9 21h30v22H9z" fill="${YL}" ${ST}/><circle cx="24" cy="31" r="3" fill="${K}"/>`,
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
const face = t => ic(FACE[t] || FACE.student);

/* big chat stickers */
const word = (t, x, y, s, f, r = 0, sw = 9) => `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" font-size="${s}" text-anchor="middle" class="tu-word" fill="${f}" stroke="${K}" stroke-width="${sw}">${t}</text>`;
const catBig = (x, y, s, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M44 62q26 4 20-18" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M44 62q26 4 20-18" fill="none" stroke="#F59A3C" stroke-width="7" stroke-linecap="round"/><path d="M8 72q-4-34 22-34t22 34z" fill="#F59A3C" ${ST}/><path d="M20 72q-2-20 10-20t10 20z" fill="#FFE2B8"/>${extra}<path d="M4 20L3-4l15 10h24L57-4l-1 24q4 28-26 28T4 20z" fill="#F59A3C" ${ST}/><path d="M30 6v9M21 7l2 8M39 7l-2 8" stroke="#B85A12" stroke-width="4" stroke-linecap="round"/><path d="M12 25q5-7 10 0M38 25q5-7 10 0M-4 30l11 1M64 30l-11 1" ${LN}/><path d="M23 33h14q-1 9-7 9t-7-9z" fill="${RD}" ${ST}/></g>`;
const bloom = kind => kind === 'lotus' ? `<g fill="${PK}" ${ST} stroke-width="4"><path d="M80 78Q36 78 34 42q28 2 46 36zM80 78q44 0 46-36-28 2-46 36z"/><path d="M80 80Q48 56 58 22q22 14 22 58zM80 80q32-24 22-58-22 14-22 58z"/><path d="M80 80Q62 44 80 12q18 32 0 68z" fill="#FFC2D6"/></g>`
  : kind === 'sun' ? `<g fill="${YL}" ${ST} stroke-width="4">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="80" cy="18" rx="8" ry="14" transform="rotate(${i * 30} 80 48)"/>`).join('')}</g><circle cx="80" cy="48" r="20" fill="#7A4323" ${ST} stroke-width="4"/><path d="M71 45q3-4 6 0M83 45q3-4 6 0M73 53q7 8 14 0" fill="none" stroke="${CR}" stroke-width="3" stroke-linecap="round"/>`
  : `<path d="M42 46q-4-30 38-34 42 4 38 34-4 36-38 36T42 46z" fill="${RD}" ${ST} stroke-width="4"/><path d="M60 42q4-18 22-18t20 18q-2 18-20 18T66 44q2-10 15-10t12 10-12 8" fill="none" stroke="#FFC2C9" stroke-width="5" stroke-linecap="round"/>`;
const stickers = {
  boss: () => svg('0 0 160 140', `<g transform="translate(34 12) scale(1.9)">${FACE.boss}</g><path d="M24 138q2-34 36-36h40q34 2 36 36z" fill="${PK}" ${ST}/><path d="M118 112q22-16 18-44" fill="none" stroke="${K}" stroke-width="18" stroke-linecap="round"/><path d="M118 112q22-16 18-44" fill="none" stroke="${SK}" stroke-width="12" stroke-linecap="round"/><circle cx="136" cy="62" r="11" fill="${SK}" ${ST}/>${word('สู้ๆ!', 56, 132, 34, YL, -6)}`, 'tu-stk'),
  bank: () => svg('0 0 160 140', `<path d="M14 18v108M146 18v108" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M14 40Q80 134 146 40q-18 62-66 62T14 40z" fill="${JD}" ${ST}/><g transform="rotate(-14 60 60) translate(32 22) scale(1.35)">${FACE.bank}</g><path d="M96 74l34-20" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="M96 74l34-20" stroke="${SK}" stroke-width="9" stroke-linecap="round"/><path d="M124 42l14 20" stroke="${RD}" stroke-width="9" stroke-linecap="round"/>${word('Z', 100, 34, 22, '#fff', 8, 6)}${word('z', 118, 22, 16, '#fff', 12, 5)}${word('แป๊บนึง', 80, 132, 30, CR, -3)}`, 'tu-stk'),
  flower: kind => svg('0 0 160 140', `<path d="M0 0h160v140H0z" fill="#BFE9F5"/><path d="M0 92q80-26 160 0v48H0z" fill="#A8E05F"/><path d="M80 78v52M80 112q-30 0-34-22 28-2 34 22zM80 104q28-2 32-22-28-2-32 22z" fill="${JD}" ${ST} stroke-width="4"/>${bloom(kind)}<g fill="${YL}"><path d="M20 24l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM140 58l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>`, 'tu-stk'),
  cat: () => svg('0 0 160 140', `${catBig(46, 36, 1.1)}${word('5', 26, 50, 40, PK, -18)}${word('5', 136, 44, 46, YL, 14)}${word('5', 142, 96, 34, OR, -8)}`, 'tu-stk'),
  me: () => svg('0 0 160 140', `<g transform="translate(58 18) scale(2.1)">${art.cup(OR)}</g><path d="M86 72l10 4-10 4M124 72l-10 4 10 4" ${LN}/><path d="M98 92q7-6 14 0" ${LN}/><path d="M88 84q-14 18-12 46M122 84q14 18 12 46" fill="none" stroke="#55C3EE" stroke-width="8" stroke-linecap="round"/>${word('55', 34, 96, 46, '#8FD8EA', -10)}`, 'tu-stk')
};

/* =============== title logo: every glyph is a hand-laid rubber-tube stroke =============== */
const G5 = ['M108 10C106 28 92 37 66 37 34 37 14 54 14 77c0 21 16 31 38 31h54', 'M48 106C43 84 55 67 74 67c17 0 17 20 2 19', 'M86 34C72 32 70 12 56 12c-11 0-11 15 0 15 5 0 9-2 12-4'];
const GTAI = ['M28 22h64', 'M34 38h52', 'M14 55h92', 'M60 8C57 40 42 68 12 84', 'M70 57c8 13 20 22 37 27', 'M60 72v32q0 8-10 5', 'M38 82l9 7', 'M47 96l-16 10', 'M84 80l-11 8', 'M72 94l17 12'];
const GNAI = ['M33 10C29 40 22 60 17 69c14 8 27 20 35 35', 'M50 38C48 68 36 92 9 106', 'M6 40h52', 'M64 18h36c-2 14-6 25-10 35h17c0 22-2 40-8 48q-5 6-16 1', 'M78 18c2 42-4 70-20 88'];
function logo() {
  const tube = (ds, w, c, o = '') => `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}>${ds.map(d => `<path d="${d}"/>`).join('')}</g>`;
  const glyph = (ds, w, c, hi) => tube(ds, w + 12, K, 'transform="translate(3 5)"') + tube(ds, w + 11, K) + (hi ? tube(ds, w + 5, '#fff') : '') + tube(ds, w, c) + (!hi ? '' : tube(ds, w * .2, hi, `transform="translate(${-w * .2} ${-w * .24})" opacity=".85"`));
  const put = (x, y, s, r, inner, cls = '') => `<g transform="translate(${x} ${y}) rotate(${r} ${60 * s} ${60 * s}) scale(${s})"><g class="${cls}">${inner}</g></g>`;
  const scallop = Array.from({ length: 9 }, (_, i) => `<path d="M${40 + i * 56} 34h56v22q0 22-28 22t-28-22z" fill="${i % 2 ? '#FFF6E0' : RD}" ${ST} stroke-width="5"/>`).join('');
  const bulbs = Array.from({ length: 8 }, (_, i) => `<circle cx="${68 + i * 56}" cy="${88 + (i % 2) * 3}" r="7" fill="${YL}" stroke="${K}" stroke-width="4" class="tu-bulb" style="animation-delay:${-i * .23}s"/>`).join('');
  return svg('0 0 620 428', `
    <path d="M34 22h514l10 14H24z" fill="${JD}" ${ST} stroke-width="5"/>
    <path d="M52 70h476v200H52z" fill="${K}"/><path d="M62 70h456v190H62z" fill="none" stroke="${YL}" stroke-width="3"/>
    ${scallop}${bulbs}
    ${put(100, 98, 1.14, -4, glyph(GTAI, 9, YL))}${put(250, 99, 1.14, 4, glyph(GNAI, 10.5, '#FFF6E0'))}
    <path class="tu-stream" d="M372 218C436 196 452 160 486 152c48-10 60 40 58 148" fill="none" stroke="${K}" stroke-width="24" stroke-linecap="round"/>
    <path d="M372 218C436 196 452 160 486 152c48-10 60 40 58 148" fill="none" stroke="${OR}" stroke-width="13" stroke-linecap="round"/>
    <path class="tu-flow" d="M372 218C436 196 452 160 486 152c48-10 60 40 58 148" fill="none" stroke="#FFC08A" stroke-width="4" stroke-linecap="round" stroke-dasharray="26 30"/>
    ${put(14, 246, 1.46, -9, glyph(G5, 21, PK, '#FFE1EA'), 'tu-ha')}${put(170, 254, 1.46, 3, glyph(G5, 21, OR, '#FFD3A8'), 'tu-ha tu-ha2')}${put(326, 244, 1.46, 10, glyph(G5, 21, PK, '#FFE1EA'), 'tu-ha tu-ha3')}
    <g transform="translate(0 30)"><path d="M520 284q-40 28-34 72 4 34 58 34t58-34q6-44-34-72z" fill="#FFB469" ${ST} stroke-width="6"/><path d="M490 330q54 16 108 0 4 10 4 26-4 34-58 34t-58-34q0-14 4-26z" fill="${OR}"/>
    <path d="M520 284q-40 28-34 72 4 34 58 34t58-34q6-44-34-72z" ${LN} stroke-width="6"/>
    <path d="M520 284q-12-18-24-26 14 2 22-4 10 6 18 0 10 6 20 0 10 6 24 2-12 10-22 28z" fill="#fff" ${ST} stroke-width="6"/><path d="M516 286h58M517 294h56" stroke="${RD}" stroke-width="6" stroke-linecap="round"/>
    <path d="M520 344l12 5-12 5M568 344l-12 5 12 5" ${LN} stroke-width="5"/><path d="M533 362h22q-2 13-11 13t-11-13z" fill="${RD}" ${ST} stroke-width="5"/>
    <path d="M504 352q-12 12-4 18 8-4 4-18zM584 352q12 12 4 18-8-4-4-18z" fill="#8FD8EA" ${ST} stroke-width="4"/></g>`, 'tu-logo');
}

/* =============== ending postcards =============== */
const sky = (a, b) => `<path d="M0 0h320v200H0z" fill="${a}"/><path d="M0 ${130}Q80 112 160 130t160 0v70H0z" fill="${b}"/>`;
const at = (x, y, s, b) => `<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`;
const lamps = Array.from({ length: 8 }, (_, i) => `<circle cx="${18 + i * 41}" cy="${20 + Math.sin(i / 7 * Math.PI) * 14}" r="5" fill="${YL}" ${ST} stroke-width="2"/>`).join('');
const wire = `<path d="M0 10Q160 44 320 10" ${LN} stroke-width="2.5"/>` + lamps;
const stall = (c1 = RD, sign = '๕๕๕') => `<path d="M20 60h120v86H20z" fill="#5A2C63" ${ST}/><path d="M10 112h140v36H10z" fill="${JD}" ${ST}/>${[0, 1, 2, 3, 4].map(i => `<path d="M${5 + i * 30} 40h30v18q0 12-15 12t-15-12z" fill="${i % 2 ? '#FFF6E0' : c1}" ${ST}/>`).join('')}<path d="M30 14h100v26H30z" fill="${YL}" ${ST}/><text x="80" y="35" text-anchor="middle" font-size="22" class="tu-word" fill="${RD}">${sign}</text>`;
const POST = {
  king: sky('#4B1D63', '#2A1438') + [[46, 60, YL], [276, 50, PK], [246, 104, '#8FD8EA'], [70, 116, OR]].map(([x, y, c]) => Array.from({ length: 8 }, (_, i) => `<path d="M${x + Math.cos(i * .785) * 8} ${y + Math.sin(i * .785) * 8}L${x + Math.cos(i * .785) * 24} ${y + Math.sin(i * .785) * 24}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`).join('')).join('') + `<path d="M98 172h124v28H98z" fill="${RD}" ${ST}/>` + at(94, 34, 2.8, `<path d="M11 18Q1 16 3 25t11 9M37 18q10-2 8 7t-11 9" fill="none" stroke="${K}" stroke-width="7"/><path d="M11 18Q1 16 3 25t11 9M37 18q10-2 8 7t-11 9" fill="none" stroke="${YL}" stroke-width="3.5"/>` + art.cup(OR)) + `<text x="160" y="194" text-anchor="middle" font-size="20" class="tu-word" fill="${YL}">No.1</text>`,
  rent: sky('#7A2E6B', '#3B1C4E') + wire + at(14, 46, 1, stall()) + at(186, 70, 2.3, FACE.boss) + `<path d="M170 162l52-18 10 28-52 18z" fill="#FFF6E0" ${ST}/><text x="202" y="174" transform="rotate(-19 202 168)" text-anchor="middle" font-size="18" class="tu-word" fill="${RD}">1,555</text>` + `<path d="M244 150q16-14 28 0t-6 34h-18q-18-18-4-34z" fill="${YL}" ${ST}/>`,
  chain: sky('#B9C3CC', '#8C98A3') + [0, 1, 2].map(i => `<path d="M${14 + i * 102} 54h88v112h-88z" fill="#EEF2F4" ${ST}/><path d="M${14 + i * 102} 54h88v28h-88z" fill="#6E7D8A" ${ST}/><text x="${58 + i * 102}" y="75" text-anchor="middle" font-size="18" class="tu-word" fill="#fff">TEA${i + 1}</text><path d="M${40 + i * 102} 104h36v62h-36z" fill="#AFC4D2" ${ST}/>`).join('') + at(132, 116, 1.5, FACE.me) + `<path d="M0 166h320" ${LN}/>`,
  beach: `<path d="M0 0h320v200H0z" fill="#FF9E6B"/><circle cx="214" cy="86" r="38" fill="${YL}" ${ST}/><path d="M0 92h320v60H0z" fill="#2BB3A3"/><path d="M0 108q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0M0 126q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#BFF2E6" stroke-width="3"/><path d="M0 148q160-22 320 0v52H0z" fill="#FFE2A8" ${ST}/><path d="M36 200Q52 110 40 52" fill="none" stroke="${K}" stroke-width="14"/><path d="M36 200Q52 110 40 52" fill="none" stroke="#9A5B2E" stroke-width="8"/><g fill="${JD}" ${ST}><path d="M40 52Q10 34 0 62q22-8 40-10zM40 52Q36 20 70 18 58 34 40 52zM40 52q32-14 50 14-28-10-50-14zM40 52Q16 20 2 26q20 8 38 26z"/></g><path d="M136 184l66-30 12 8-64 32z" fill="${RD}" ${ST}/>` + at(172, 116, 1, FACE.me) + at(232, 138, 1.1, art.pack('bag')),
  viral: sky('#FF7FA8', '#E0497A') + `<path d="M106 14h108q10 0 10 10v160q0 10-10 10H106q-10 0-10-10V24q0-10 10-10z" fill="${K}"/><path d="M106 30h108v142H106z" fill="#FFF6E0"/>` + at(112, 48, 2, FACE.me) + word('๕๕๕', 160, 164, 34, YL, -6, 8) + [[40, 60, 1], [66, 130, .7], [262, 48, .8], [284, 120, 1.1], [246, 160, .6]].map(([x, y, s]) => at(x - 20, y - 20, s, `<path d="M22 38Q0 22 8 10q8-8 14 3 6-11 14-3 8 12-14 28z" fill="${RD}" ${ST}/>`)).join('') + word('555', 48, 102, 26, '#fff', -14, 7) + word('ฮ่าๆ', 272, 94, 26, '#fff', 10, 7),
  bank: `<path d="M0 0h320v200H0z" fill="${OR}"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M160 110L${160 + Math.cos(i * .5236) * 260} ${110 + Math.sin(i * .5236) * 260}L${160 + Math.cos(i * .5236 + .26) * 260} ${110 + Math.sin(i * .5236 + .26) * 260}z" fill="${YL}"/>`).join('') + `<path d="M104 200q0-60 56-60t56 60z" fill="#fff" ${ST}/><path d="M128 200l6-52h52l6 52z" fill="${JD}" ${ST}/><path d="M204 158q36-20 34-72" fill="none" stroke="${K}" stroke-width="24" stroke-linecap="round"/><path d="M204 158q36-20 34-72" fill="none" stroke="${SK}" stroke-width="17" stroke-linecap="round"/><path d="M222 76q-8-56 14-58t18 56q-14 10-32 2z" fill="${RD}" ${ST}/><path d="M226 56q12-16 22 0" fill="none" stroke="#fff" stroke-width="5"/>` + at(107, 36, 2.2, FACE.bank.replace('M14 27h7M27 27h7', 'M14 23l7 2M34 23l-7 2M17 28v1M31 28v1')),
  grandma: `<path d="M0 0h320v200H0z" fill="#153B44"/><circle cx="238" cy="58" r="34" fill="#FFF6E0"/><circle cx="238" cy="58" r="50" fill="#FFF6E0" opacity=".14"/><path d="M0 160h320v40H0z" fill="#0C2730"/>` + `<path d="M62 200q-4-74 44-74t44 74z" fill="${JD}" ${ST}/><path d="M78 148q30 26 60 44" fill="none" stroke="${YL}" stroke-width="7"/>` + at(58, 40, 2, FACE.grandma) + `<path d="M180 160h100v12H180zM190 172v28M270 172v28" fill="#9A5B2E" ${ST}/>` + at(206, 112, 1.05, art.pack('bag')) + [[30, 40], [172, 28], [290, 120], [26, 110], [168, 92]].map(([x, y]) => `<path d="M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${YL}"/>`).join('') + [0, 1, 2, 3, 4].map(i => `<circle cx="${186 + i * 11}" cy="${176 + Math.sin(i / 4 * Math.PI) * 9}" r="5.5" fill="#fff" ${ST} stroke-width="2"/>`).join(''),
  home: `<path d="M0 0h320v200H0z" fill="#DDE5E6"/><path d="M62 18h196q30 0 30 34v84q0 34-30 34H62q-30 0-30-34V52q0-34 30-34z" fill="#fff" ${ST}/><path d="M74 34h172q24 0 24 24v72q0 24-24 24H74q-24 0-24-24V58q0-24 24-24z" fill="#241046" ${ST}/><path d="M50 118h220v12q0 24-24 24H74q-24 0-24-24z" fill="#3E1C63"/>` + Array.from({ length: 16 }, (_, i) => `<circle cx="${62 + i * 13}" cy="${124 + (i * 7 % 22)}" r="2.8" fill="${i % 3 ? YL : PK}"/>`).join('') + `<circle cx="226" cy="66" r="13" fill="#FFF6E0"/><path d="M50 96l110-18 34 12-144 26z" fill="#AEBBC6" ${ST}/><path d="M0 182h320v18H0z" fill="${JD}" ${ST}/>` + at(204, 128, 1.4, art.pack('bag')) + at(60, 112, 1.75, FACE.me),
  cat: sky('#8B2F73', '#3B1C4E') + wire + `<path d="M0 150h320v50H0z" fill="${JD}" ${ST}/>` + catBig(112, 46, 1.5, `<path d="M12 54h36l2 20H10z" fill="${RD}" ${ST}/>`) + at(26, 108, 1, art.cup(OR)) + at(246, 108, 1, art.cup(PK)) + `<path d="M96 162h128v28H96z" fill="${YL}" ${ST}/><text x="160" y="184" text-anchor="middle" font-size="20" class="tu-word" fill="${RD}">BOSS</text>`
};
const postcard = id => svg('0 0 320 200', POST[id] || POST.rent, 'tu-post');

const RIDE_ART = {
  passenger: svg('0 0 200 130', `<path d="M0 0h200v130H0z" fill="#8FD8EA"/><path d="M0 74h200v56H0z" fill="#6B5A7B"/><path d="M8 40h36v40H8zM156 34h38v46h-38z" fill="${YL}" ${ST}/><path d="M14 46h24v12H14zM162 42h26v12h-26z" fill="#fff" ${ST}/><path d="M50 130q0-58 50-58t50 58z" fill="${OR}" ${ST}/><path d="M70 130V86M130 130V86" stroke="${YL}" stroke-width="9"/><text x="100" y="112" text-anchor="middle" font-size="26" class="tu-word" fill="#fff" stroke="${K}" stroke-width="6">55</text><path d="M68 54q0-42 32-42t32 42q0 20-32 20T68 54z" fill="${RD}" ${ST}/><path d="M72 40q28 10 56 0" fill="none" stroke="#fff" stroke-width="6"/><path d="M20 130q4-26 40-18M180 130q-4-26-40-18" fill="none" stroke="${K}" stroke-width="24" stroke-linecap="round"/><path d="M20 130q4-26 40-18M180 130q-4-26-40-18" fill="none" stroke="#F7C9A0" stroke-width="17" stroke-linecap="round"/>`),
  driver: svg('0 0 200 130', `<path d="M0 0h200v130H0z" fill="${PK}"/><path d="M0 130L78 48h44l78 82z" fill="#6B5A7B" ${ST}/><path d="M100 54v10M100 76v14" stroke="${YL}" stroke-width="6"/><path d="M20 44h44v34H20z" fill="${JD}" ${ST}/><path d="M26 50h30v12H26z" fill="#fff" ${ST}/><path d="M138 40h40v36h-40z" fill="${YL}" ${ST}/><path d="M144 46h28v12h-28z" fill="#fff" ${ST}/><path d="M22 106q36-22 78-14 42-8 78 14" fill="none" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="M22 106q36-22 78-14 42-8 78 14" fill="none" stroke="#DCE3EA" stroke-width="7" stroke-linecap="round"/><circle cx="26" cy="106" r="13" fill="#F7C9A0" ${ST}/><circle cx="174" cy="106" r="13" fill="#F7C9A0" ${ST}/><circle cx="100" cy="98" r="18" fill="#FFF6E0" ${ST}/><path d="M100 98l10-9" stroke="${RD}" stroke-width="4" stroke-linecap="round"/><g transform="translate(124 84) scale(.95)">${art.pack('bag')}</g>`)
};

/* =============== words that belong to the interface =============== */
const W = { title: { zh: '泰奶 ๕๕๕', th: 'ชา ๕๕๕' },
  start: { zh: '開始上班', th: 'เข้ากะเลย' }, skip: { zh: '跳過教學', th: 'ข้ามสอนงาน' }, retry: { zh: '再來一次', th: 'เอาใหม่อีกรอบ' }, home: { zh: '回到標題', th: 'กลับหน้าแรก' },
  endings: { zh: '結局圖鑑', th: 'สมุดตอนจบ' }, help: { zh: '怎麼玩', th: 'วิธีเล่น' }, next: { zh: '繼續', th: 'ไปต่อ' }, resume: { zh: '繼續上班', th: 'ทำงานต่อ' }, close: { zh: '關起來', th: 'ปิด' },
  paused: { zh: '先喘一下', th: 'พักหายใจแป๊บ' }, summary: { zh: '今晚收攤', th: 'ปิดร้านคืนนี้' }, locked: { zh: '還沒解鎖', th: 'ยังไม่ปลดล็อก' }, sound: { zh: '聲音', th: 'เสียง' }, hold: { zh: '按住', th: 'กดค้าง' }, tap: { zh: '點一下', th: 'แตะ' },
  money: { zh: '今晚收入', th: 'รายได้คืนนี้' }, heart: { zh: '涼心值', th: 'ใจเย็น' }, rating: { zh: '評價', th: 'คะแนนร้าน' }, served: { zh: '出杯', th: 'เสิร์ฟแล้ว' }, goal: { zh: '攤租', th: 'ค่าเช่าแผง' }, call_bank: { zh: '叫 Bank', th: 'เรียกแบงค์' }, trash: { zh: '倒掉', th: 'เททิ้ง' }, photosensitive: { zh: '遊戲有閃光與晃動畫面', th: 'เกมมีแสงวาบและภาพสั่น' }, fictional: { zh: '人物與店家皆為虛構', th: 'ตัวละครและร้านเป็นเรื่องสมมติ' }, live: { zh: '直播中', th: 'กำลังไลฟ์' }, blackout: { zh: '停電了！', th: 'ไฟดับ!' }
};
const O = { // never overridden by data.js
  book: { zh: '圖鑑', th: 'ตอนจบ' },
  skipIntro: { zh: '跳過開場', th: 'ข้ามอินโทร' },
  tagline: { zh: '哭著來上班，笑著活下去。', th: 'ร้องไห้มาทำงาน หัวเราะให้รอดไป' },
  nightN: [{ zh: '第一晚', th: 'คืนที่ 1' }, { zh: '第二晚', th: 'คืนที่ 2' }, { zh: '第三晚', th: 'คืนที่ 3' }],
  ice: { none: { zh: '去冰', th: 'ไม่แข็ง' }, less: { zh: '少冰', th: 'แข็งน้อย' }, normal: { zh: '正常冰', th: 'แข็งปกติ' } },
  topping: { none: { zh: '不加料', th: 'ไม่ใส่' }, pearl: { zh: '珍珠', th: 'ไข่มุก' }, jelly: { zh: '仙草', th: 'เฉาก๊วย' }, cream: { zh: '奶蓋', th: 'ครีมชีส' } },
  pack: { bag: { zh: '綁袋', th: 'ใส่ถุง' }, lid: { zh: '封蓋', th: 'ปิดฝา' } },
  pull: { zh: '拉茶', th: 'ชักชา' }, pullTip: { zh: '甩到兩邊的瞬間，點！', th: 'สุดแขนเมื่อไหร่ แตะเลย!' }, packTip: { zh: '按住，轉轉轉！', th: 'กดค้าง หมุนๆๆ!' },
  pickSweet: { zh: '要多甜？', th: 'หวานแค่ไหน?' }, pickIce: { zh: '冰塊呢？', th: 'น้ำแข็งล่ะ?' },
  group: { zh: '夜市不睡群', th: 'แก๊งตลาดไม่หลับ' }, app: { zh: '3 人，1 人在睡', th: '3 คน หลับ 1 คน' }, skipChat: { zh: '已讀跳過', th: 'อ่านแล้วข้าม' }, toWork: { zh: '好，上工！', th: 'ลุยงาน!' }, typing: { zh: '隨便回個貼圖…', th: 'ส่งสติกเกอร์ไปก่อน…' },
  traffic: { zh: '塞車模式', th: 'โหมดรถติด' }, trafficSub: { zh: '曼谷的路，坐哪邊都刺激', th: 'ถนนกรุงเทพฯ นั่งตรงไหนก็เสียว' },
  passenger: { zh: '乘客', th: 'ผู้โดยสาร' }, passengerSub: { zh: '機車後座，抱緊大哥', th: 'ซ้อนท้ายวิน กอดพี่ให้แน่น' }, driver: { zh: '外送員', th: 'ไรเดอร์' }, driverSub: { zh: '第一視角送泰奶', th: 'ส่งชานมมุมมองคนขี่' }, back: { zh: '回上一頁', th: 'กลับ' },
  total: { zh: '累計', th: 'รวมทั้งหมด' }, accuracy: { zh: '做對', th: 'ทำถูก' }, laughs: { zh: '大笑', th: 'หัวเราะ' }, bankWork: { zh: 'Bank 工作', th: 'แบงค์ทำงาน' }, cat: { zh: '摸貓', th: 'ลูบแมว' }, sec: { zh: ' 秒', th: ' วิ' }, times: { zh: ' 次', th: ' ครั้ง' }, newEnding: { zh: '新結局！', th: 'ตอนจบใหม่!' }, on: { zh: '開', th: 'เปิด' }, off: { zh: '關', th: 'ปิด' }, receipt: { zh: '泰奶 ๕๕๕ 收據', th: 'ใบเสร็จ ชา ๕๕๕' }, viewers: { zh: '人在看', th: 'คนดู' }, locked: { zh: '？？？', th: '???' }
};
const WHO = { bank: { zh: 'Bank 哥', th: 'พี่แบงค์' }, boss: { zh: '鳳姐', th: 'เจ๊หงส์' }, cat: { zh: '阿橘', th: 'ส้ม' }, me: { zh: '我', th: 'ฉัน' }, grandma: { zh: '綠衣奶奶', th: 'คุณยายชุดเขียว' } };

/* =============== interface =============== */
export function createUI(root, data = {}, handlers = {}) {
  const { UI = {}, LABELS = {}, DRINKS = {}, ENDINGS = [], HELP = [], CUSTOMERS = {} } = data;
  let lang = data.lang || 'zh', sound = true, unlocked = new Set(), pausedOn = false;
  try { sound = data.sound ?? JSON.parse(localStorage.getItem('tea555.sound') ?? 'true'); } catch { /* private mode */ }
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  const board = el('tu-board', nightTag, el('tu-cash', money, goal), el('tu-bar', bar), el('tu-row', starBox, el('tu-served', pic('tu-mini', ic(art.cup(OR))), served)));
  // calm meter: an iced-drink bag that drains as you lose your cool
  const heart = pic('tu-heart', svg('0 0 60 84', `<defs><clipPath id="tu-hc"><path d="M22 24Q4 38 6 58q2 22 24 22t24-22q2-20-16-34z"/></clipPath></defs><path d="M22 24Q4 38 6 58q2 22 24 22t24-22q2-20-16-34z" fill="#fff" fill-opacity=".85"/><g clip-path="url(#tu-hc)"><g class="tu-hfill"><path d="M-30 0q10-5 20 0t20 0 20 0 20 0 20 0 20 0v70H-30z" fill="#4CC9E8"/></g></g><path d="M22 24Q4 38 6 58q2 22 24 22t24-22q2-20-16-34z" ${LN}/><path d="M22 24Q16 14 10 10q7 1 11-2 5 3 9 0 5 3 9 0 5 3 12 2-7 6-13 14z" fill="#fff" ${ST}/><path d="M21 24h18M21 28h18" stroke="${RD}" stroke-width="3.5" stroke-linecap="round"/><path d="M34 20L44 2" ${LN} stroke-width="4"/>`));
  const hFill = heart.querySelector('.tu-hfill'), hNum = el('tu-hnum'), hLab = txt('tu-hlab', L('heart')); heart.append(hNum, hLab);
  const clockN = el('tu-clockn'), clock = el('tu-clock', pic('tu-dial', svg('0 0 48 48', `<circle cx="24" cy="26" r="18" fill="${CR}" ${ST}/><path d="M14 6L6 13M34 6l8 7" ${LN} stroke-width="5"/><path class="tu-pie" d="" fill="${OR}"/><path d="M24 26V15M24 26l6 4" ${LN}/>`)), clockN);
  const pie = clock.querySelector('.tu-pie');
  const pauseBtn = iconBtn('tu-pausebtn', L('paused'), ic(art.pause()), () => handlers.pause?.());
  const combo = el('tu-combo tu-off');
  const rope = el('tu-rope'), orders = el('tu-orders');
  const bankBtn = btn('tu-bank', L('call_bank'), () => handlers.callBank?.(), ic(FACE.bank));
  const laughBtn = btn('tu-laughbtn', null, () => { replay(laughBtn, 'tu-jolt'); handlers.laugh?.(); }, svg('0 0 100 100', `<path d="${burst(50, 50, 48, 37, 16)}" fill="${YL}" ${ST} stroke-width="4"/>`));
  laughBtn.append(Object.assign(el('tu-laught'), { textContent: '๕๕๕' }), txt('tu-laughs', { zh: '連點大笑', th: 'กดรัวๆ ขำ' })); laughBtn._aria = L('laugh');
  const trashBtn = btn('tu-trashbtn', L('trash'), () => handlers.trash?.(), ic(art.trash()));
  hudEl.append(el('tu-tl', board, heart), el('tu-tr', clock, pauseBtn), rope, orders, combo, el('tu-bl', bankBtn), el('tu-br', trashBtn, laughBtn));

  function burst(cx, cy, r1, r2, n) { let d = ''; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI - Math.PI / 2, r = i % 2 ? r2 : r1; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1); } return d + 'z'; }
  const H = {}; // last drawn values
  function hud(s) {
    const set = (k, v, fn) => { if (v !== undefined && H[k] !== v) { const old = H[k]; H[k] = v; fn(v, old); } };
    set('money', s.money == null ? undefined : Math.round(s.money), (v, o) => { money.textContent = '฿' + v.toLocaleString('en-US'); if (o !== undefined && v !== o) replay(money, v > o ? 'tu-up' : 'tu-down'); });
    set('goal', s.goal, v => { goal.textContent = '/' + v.toLocaleString('en-US'); });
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
    set('night', s.night, v => tx(nightTag, O.nightN[v] || ''));
    set('combo', s.combo, (v, o) => { combo.textContent = '×' + v; show(combo, v > 1); if (v > (o || 0) && v > 1) replay(combo, 'tu-slam'); });
    set('laughReady', s.laughReady, v => laughBtn.classList.toggle('tu-dim', !v));
    set('bankReady', s.bankReady, v => bankBtn.classList.toggle('tu-dim', !v));
  }

  /* ---------- order slips ---------- */
  const slips = new Map(); let cup = null, orderList = [];
  const short = {
    sweet: v => v + '%', ice: v => O.ice[v], topping: v => O.topping[v], pack: v => O.pack[v]
  };
  // null = not yet, true = matches, false = wrong
  function stepState(o, k) {
    if (!cup) return null;
    const D = DRINKS[o.drink] || {};
    switch (k) {
      case 'base': return cup.base == null ? null : cup.base !== D.base ? false : (cup.baseFill ?? 1) >= .8 ? true : null;
      case 'mix': { const m = cup.mix || null, want = D.mix && D.mix !== 'none' ? D.mix : null; return m === want ? (want ? true : cup.base ? true : null) : m ? false : null; }
      case 'sweet': return cup.sweet == null ? (o.sweet === 0 && cup.base ? true : null) : +cup.sweet === +o.sweet;
      case 'pull': return cup.pulled ? true : null;
      case 'pack': return cup.pack == null ? null : cup.pack === o.pack;
      default: return cup[k] == null || (cup[k] === 'none' && o[k] !== 'none') ? (o[k] === 'none' && cup.base ? true : cup[k] === 'none' && k === 'ice' ? false : null) : cup[k] === o[k];
    }
  }
  const cell = (k, icon, label) => { const c = el('tu-cell', pic('tu-ci', ic(icon)), txt('tu-cl', label)); c._k = k; c.append(pic('tu-mark', '')); return c; };
  function makeSlip(o) {
    const D = DRINKS[o.drink] || {}, s = document.createElement('button'); s.type = 'button'; s.className = 'tu-slip';
    s._cells = [
      cell('base', art.base(D.base), () => LABELS.station?.[D.base] ?? ''), cell('mix', art.mix(D.mix || 'none'), () => D.mix && D.mix !== 'none' ? LABELS.station?.[D.mix] ?? '' : O.topping.none), cell('pull', art.pull(), O.pull),
      cell('sweet', art.sweet(+o.sweet), short.sweet(o.sweet)), cell('ice', art.ice(o.ice), short.ice(o.ice)), cell('topping', art.topping(o.topping), short.topping(o.topping)), cell('pack', art.pack(o.pack), short.pack(o.pack))
    ];
    s._fuse = el('tu-fusefill');
    s.append(el('tu-clip'), el('tu-paper',
      el('tu-slh', pic('tu-sld', ic(art.cup(D.color || OR))), txt('tu-sln', () => D.name), pic('tu-slf', face(o.type))),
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
      const st = o.active ? stepState(o, c._k) : null; if (c._st === st) continue; c._st = st;
      c.classList.toggle('tu-ok', st === true); c.classList.toggle('tu-no', st === false);
      c.lastChild.innerHTML = st === true ? ic(art.check()) : st === false ? ic(art.cross()) : '';
    }
  }

  /* ---------- bottom deck ---------- */
  const live = el('tu-live tu-off'), sub = el('tu-sub tu-off'), choiceBox = el('tu-choice tu-off'), picker = el('tu-picker tu-off'), meter = el('tu-meter tu-off'), hint = el('tu-hint tu-off'), hand = el('tu-hand tu-off'), trayBox = el('tu-picker tu-tray tu-off');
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
    const parts = !c ? [] : [c.base && art.base(c.base), c.mix && c.mix !== 'none' && art.mix(c.mix), c.sweet != null && art.sweet(+c.sweet), c.ice != null && art.ice(c.ice), c.topping && c.topping !== 'none' && art.topping(c.topping), c.pulled && art.pull(), c.pack && art.pack(c.pack)].filter(Boolean);
    const key = !c ? '' : 'c' + parts.join(''); if (key === handKey) return; handKey = key;
    show(hand, !!c && parts.length > 0); hand.replaceChildren(...parts.map(p => pic('tu-hi', ic(p))));
  }

  const keyOf = e => /^(Digit|Numpad)\d$/.test(e.code) ? e.code.slice(-1) : /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : (e.key || '').toLowerCase();
  let trayKeys = null, traySig = '', trayStage = '', trayAt = 0;
  const trayIcon = (kind, v) => v === 'none' && kind !== 'ice' ? art.topping('none') : kind === 'serve' ? art.pack('lid') : kind === 'power' ? art.check() : kind === 'pull' ? art.pull() : art[kind](v);
  function tray(o, cb) {
    const sig = o ? o.stage + '|' + o.hot + '|' + o.undo + '|' + o.opts.map(x => x[0]) : ''; if (sig === traySig) return; traySig = sig;
    show(trayBox, !!o); trayKeys = null; if ((o?.stage || '') !== trayStage) { trayStage = o?.stage || ''; trayAt = performance.now(); } if (!o) return;
    const go = v => { if (performance.now() - trayAt > 200) cb(v); }, row = el('tu-levels', ...o.opts.map(([v, label, kind], i) => {
      const b = btn('tu-level' + (v === o.hot ? ' tu-want' : ''), null, () => go(v), ic(trayIcon(kind, v)));
      b.append(txt('tu-lvn', label), Object.assign(el('tu-key'), { textContent: i + 1 })); return b;
    }));
    row.classList.toggle('tu-one', o.opts.length < 3);
    const head = el('tu-thead', txt('tu-ptitle', o.title)); if (o.undo) head.append(btn('tu-undo', { zh: '退回', th: 'ย้อน' }, () => go('undo')));
    trayBox.replaceChildren(head, row); trayKeys = n => { if (o.opts[n]) go(o.opts[n][0]); };
  }
  let pickKeys = null;
  function pickLevel(kind, cb) {
    const open = !!kind && !!cb; show(picker, open); deckWrap.classList.toggle('tu-picking', open); picker.replaceChildren(); pickKeys = null; if (!open) return;
    const vals = kind === 'sweet' ? [0, 50, 100, 150] : ['none', 'less', 'normal'];
    const choose = v => { pickLevel(null); cb(v); };
    const row = el('tu-levels', ...vals.map((v, i) => {
      const b = btn('tu-level', null, () => choose(v), ic(art[kind](v)));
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
    if (meterKind === kind) return; meterKind = kind; show(meter, !!kind); meter.className = 'tu-meter ' + (kind ? 'tu-' + kind : 'tu-off'); meter.replaceChildren(); deckWrap.classList.toggle('tu-metering', !!kind); if (!kind) return;
    if (kind === 'pull') {
      meter.append(pic('tu-arc', svg('0 0 360 96', `<path d="${arc(-1, 1)}" fill="none" stroke="${K}" stroke-width="26" stroke-linecap="round"/><path d="${arc(-1, 1)}" fill="none" stroke="#FFF6E0" stroke-width="18" stroke-linecap="round"/><path class="tu-zl" d="${arc(-1, -ZONE)}" fill="none" stroke="${PK}" stroke-width="18" stroke-linecap="round"/><path class="tu-zr" d="${arc(ZONE, 1)}" fill="none" stroke="${PK}" stroke-width="18" stroke-linecap="round"/><path d="M172 58l8-7 8 7" ${LN} opacity=".35"/><g class="tu-mark2"><path d="M-17-19h34l-5 38h-24z" fill="#DCE3EA" ${ST} stroke-width="4"/><path d="M-17-12l-9 4v14l12 4" ${LN} stroke-width="4"/><path class="tu-mt" d="M-13-12h26l-1 8h-24z" fill="${OR}"/></g>`)), txt('tu-mtip', O.pullTip), el('tu-prog', el('tu-progfill')));
      mk = { m: meter.querySelector('.tu-mark2'), f: meter.querySelector('.tu-progfill'), l: meter.querySelector('.tu-zl'), r: meter.querySelector('.tu-zr'), last: 0 };
    } else {
      meter.append(pic('tu-twist', svg('0 0 110 110', `<circle cx="55" cy="55" r="46" fill="#FFF6E0" stroke="${K}" stroke-width="14"/><circle cx="55" cy="55" r="46" fill="none" stroke="#FFF6E0" stroke-width="7"/><circle class="tu-ring" cx="55" cy="55" r="46" fill="none" stroke="${RD}" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 55 55)"/><g class="tu-spin"><g transform="translate(26 25) scale(1.2)">${art.pack('bag')}</g></g>`)), txt('tu-mtip', O.packTip));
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
    mk.ring.setAttribute('stroke-dasharray', `${p * 100} 100`); mk.spin.setAttribute('transform', `rotate(${p * 1080} 55 55) scale(1)`);
  }

  /* ---------- speech ---------- */
  let ceil = 60, slipBox = [], vw = innerWidth, vh = innerHeight, safeBottom = 120;
  const bub = new Map();
  function measure() { vw = innerWidth; vh = innerHeight; ceil = vw < 620 ? 92 : 12; slipBox = [...slips.values()].map(s => [s.offsetLeft + orders.offsetLeft, s.offsetLeft + orders.offsetLeft + s.offsetWidth, Math.min(vh * .42, orders.offsetTop + s.offsetHeight + 4)]); safeBottom = vw < 620 ? 100 : 20; }
  addEventListener('resize', () => { measure(); for (const b of bub.values()) sizeBubble(b); });
  const sizeBubble = b => { b.w = b.n.offsetWidth; b.h = b.n.offsetHeight; placeBubble(b); };
  function bubble(id, text, x, y, seconds = 2.5) {
    clearBubble(id); const n = el('tu-bubble', txt('tu-bubt', text)), tail = pic('tu-tail', svg('0 0 30 22', `<path d="M3 0Q12 10 8 20 22 14 26 0z" fill="#FFF6E0"/><path d="M4 1Q12 10 8 20 22 14 25 1" ${LN}/>`));
    n.append(tail); bubbles.append(n); const b = { n, tail, x, y, t: setTimeout(() => clearBubble(id, b), seconds * 1000) }; bub.set(id, b); sizeBubble(b);
  }
  function placeBubble(b) {
    const off = b.x < -60 || b.x > vw + 60; if (b.off !== off) { b.off = off; b.n.style.visibility = off ? 'hidden' : ''; } if (off) return;
    const px = Math.max(8, Math.min(vw - b.w - 8, b.x - b.w / 2)); const lid = slipBox.reduce((m, [l, r, y]) => px < r && px + b.w > l ? Math.max(m, y) : m, ceil); let py = Math.max(lid, Math.min(vh - safeBottom - b.h, b.y - b.h - 18));
    for (const o of bub.values()) { if (o === b) break; if (!o.off && px < o.px + o.w && px + b.w > o.px && py < o.py + o.h + 10 && py + b.h + 10 > o.py) py = o.py - b.h - 12 >= lid ? o.py - b.h - 12 : o.py + o.h + 14; }
    if (Math.abs(px - (b.px ?? 1e9)) < .4 && Math.abs(py - (b.py ?? 1e9)) < .4) return;
    b.px = px; b.py = py; b.n.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`; b.tail.style.left = Math.max(12, Math.min(b.w - 42, b.x - px - 10)).toFixed(0) + 'px';
  }
  function moveBubble(id, x, y) { const b = bub.get(id); if (b) { b.x = x; b.y = y; placeBubble(b); } }
  function clearBubble(id, only) { const b = bub.get(id); if (!b || (only && b !== only)) return; clearTimeout(b.t); b.n.remove(); bub.delete(id); }

  let subT = 0;
  const whoName = w => WHO[w] && !(w === 'grandma' && CUSTOMERS.grandma) ? WHO[w] : CUSTOMERS[w]?.name ?? w;
  const whoFace = w => { if (FACE[w]) return w; const s = T(w); for (const k in WHO) if (s === WHO[k].zh || s === WHO[k].th) return k; for (const k in CUSTOMERS) { const n = CUSTOMERS[k].name; if (n && (s === n.zh || s === n.th)) return k; } return /bank|แบงค์/i.test(s) ? 'bank' : null; };
  function subtitle(who, text, seconds = 3) {
    clearTimeout(subT); if (text == null || text === '') { show(sub, false); return; }
    const f = whoFace(who); sub.replaceChildren(...[f && pic('tu-subf', face(f)), el('tu-subb', who ? txt('tu-subw', () => whoName(who)) : null, txt('tu-subt', text))].filter(Boolean));
    show(sub, true); replay(sub, 'tu-pop'); subT = setTimeout(() => show(sub, false), seconds * 1000);
  }

  const toasts = layer('tu-toasts');
  function toast(text, kind = 'plain') {
    const n = el('tu-toast tu-k-' + kind, txt('tu-tot', text)); toasts.append(n); while (toasts.children.length > 2) toasts.firstChild.remove();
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
    m.append(el('tu-sheet tu-help', txt('tu-h', L('help')), list, btn('tu-pink', L('close'), m.close)));
  }
  function showEndings(ids, onClose) {
    if (ids) unlocked = new Set(ids); const m = modal('tu-dark', 'endings');
    const grid = el('tu-grid', ...ENDINGS.map((e, i) => {
      const got = unlocked.has(e.id), c = el('tu-card' + (got ? '' : ' tu-lock')); c.style.setProperty('--tilt', [-1.2, .8, -.5, 1.1, -.9, .6, 1, -.7, .4][i % 9] + 'deg');
      c.append(pic('tu-cpic', got ? postcard(e.id) : ic(art.lock())), txt('tu-cname', got ? e.title : O.locked), txt('tu-chint', got ? () => e.stamp ?? '' : e.hint)); return c;
    }));
    const count = el('tu-count'); count.textContent = ENDINGS.filter(e => unlocked.has(e.id)).length + '/' + ENDINGS.length;
    m.append(el('tu-sheet tu-album', el('tu-hrow', txt('tu-h', L('endings')), count), grid, btn('tu-pink', L('close'), () => { m.close(); onClose?.(); })));
  }

  /* title */
  let title = null;
  function showTitle({ unlocked: ids } = {}) {
    if (ids) unlocked = new Set(ids); hideTitle(); modals.replaceChildren(); title = modal('tu-title', 'title');
    const count = () => T(O.book) + ' ' + unlocked.size + '/' + (ENDINGS.length || 9);
    title.append(
      el('tu-tbrand', pic('tu-logobox', logo()), txt('tu-tagline', O.tagline)),
      el('tu-tmenu', btn('tu-pink tu-big', L('start'), () => handlers.start?.(false)),
        el('tu-tlinks', btn('tu-link', O.traffic, showRide), btn('tu-link', O.skipIntro, () => handlers.start?.(true)), btn('tu-link', count, () => showEndings()))),
      el('tu-tcorner', iconBtn('tu-jade', L('help'), ic(art.help()), showHelp), soundBtn(false), langBtn()),
      txt('tu-fine', () => T(L('fictional')) + ' ' + T(L('photosensitive'))));
  }
  function hideTitle() { title?.remove(); title = null; modals.querySelector('[data-m="ride"]')?.remove(); }
  function showRide() {
    const m = modal('tu-dark', 'ride'); const card = (r, cls) => { const b = btn('tu-rcard ' + cls, null, () => { m.close(); handlers.ride?.(r); }); b.append(pic('tu-rpic', RIDE_ART[r]), txt('tu-rname', O[r]), txt('tu-rsub', O[r + 'Sub'])); return b; };
    m.append(el('tu-rsheet', txt('tu-h tu-hlight', O.traffic), txt('tu-rlead', O.trafficSub), el('tu-rcards', card('passenger', 'tu-orange'), card('driver', 'tu-jade')), btn('tu-wood', O.back, m.close)));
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
    const phone = el('tu-phone', el('tu-pbar', pic('tu-pcat', ic(FACE.cat)), el('tu-pt', txt('tu-pname', O.group), txt('tu-psub', O.app)), skip), log, el('tu-pfoot', fake, go));
    phone.addEventListener('click', () => { if (i < flow.length || typingEl) step(); }); m.append(phone); timer = setTimeout(step, 350);
  }

  function showNightCard(n, ti, su, done) {
    const m = modal('tu-dim2', 'night'); let over = false; const fin = () => { if (over) return; over = true; clearTimeout(t); m.classList.add('tu-leave'); setTimeout(() => { m.close(); done?.(); }, calm() ? 0 : 220); };
    const t = setTimeout(fin, 3400); m.append(el('tu-hang', el('tu-ropes'), el('tu-nsign', txt('tu-nn', O.nightN[n] || ''), txt('tu-nt', () => T(ti).replace(/^(第.晚|คืนที่ ?.)\s*[:：]\s*/, '')), txt('tu-ns', su)))); m.addEventListener('click', fin);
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
    m.append(el('tu-receipt', txt('tu-rh', O.receipt), txt('tu-h', () => (O.nightN[night] ? T(O.nightN[night]) + '　' : '') + T(L('summary'))), statRows(stats, ['money', 'total', 'goal', 'served', 'accuracy', 'rating', 'heart']), el('tu-lines', ...lines.map(l => txt('tu-line', l))), el('tu-barcode'), btn('tu-pink', L('next'), fin)));
  }
  function showEnding({ ending, stats = {}, isNew, unlocked: ids } = {}, { retry, home } = {}) {
    const e = typeof ending === 'string' ? ENDINGS.find(x => x.id === ending) || { id: ending } : ending || {}; if (ids) unlocked = new Set(ids); else if (e.id) unlocked.add(e.id);
    const m = modal('tu-dark tu-endm', 'ending'), leave = fn => () => { m.close(); fn?.(); };
    const stamp = el('tu-stamp', pic('tu-string', svg('0 0 120 120', `<circle cx="60" cy="60" r="55" fill="none" stroke="${RD}" stroke-width="5"/><circle cx="60" cy="60" r="45" fill="none" stroke="${RD}" stroke-width="2.5" stroke-dasharray="3 5"/>`)), txt('tu-stt', () => e.stamp ?? '๕๕๕'));
    m.append(el('tu-pcard', el('tu-pleft', pic('tu-ppic', postcard(e.id)), isNew ? txt('tu-new', O.newEnding) : null, stamp),
      el('tu-pright', txt('tu-h', e.title), el('tu-lines', ...(e.lines || []).map(l => txt('tu-line', l))), statRows({ ...stats, total: stats.total ?? stats.money }, ['total', 'served', 'accuracy', 'rating', 'laughs', 'bankWork', 'cat']),
        el('tu-trow', btn('tu-pink', L('retry'), leave(retry)), btn('tu-jade', O.book, () => showEndings(), ic(art.book())), btn('tu-wood', L('home'), leave(home))))));
  }
  function pause(on) {
    pausedOn = !!on; modals.querySelector('[data-m="pause"]')?.remove(); if (!on) { modals.querySelector('[data-m="help"]')?.remove(); modals.querySelector('[data-m="endings"]')?.remove(); return; }
    const m = modal('tu-dark', 'pause');
    m.append(el('tu-sheet tu-pausebox', pic('tu-nap', stickers.bank()), txt('tu-h', L('paused')), btn('tu-pink tu-big', L('resume'), () => handlers.resume?.()), el('tu-trow', btn('tu-jade', L('help'), showHelp, ic(art.help())), btn('tu-jade', O.book, () => showEndings(), ic(art.book()))), el('tu-trow', soundBtn(true), langBtn()), btn('tu-wood', L('home'), () => handlers.home?.())));
  }

  /* ---------- weather on the lens ---------- */
  const DROP = `<path d="M50 4Q88 46 88 66 88 96 50 96T12 66Q12 46 50 4z" fill="#BDEBFA" fill-opacity=".38" stroke="#fff" stroke-opacity=".75" stroke-width="3"/><path d="M28 64q2 16 14 20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>`;
  function splash() {
    const n = calm() ? 8 : 26; for (let i = 0; i < n; i++) {
      const d = pic('tu-drop', svg('0 0 100 100', DROP)), s = 26 + Math.random() ** 2 * Math.min(vw, vh) * .34; d.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 92}%;width:${s}px;height:${s}px;--fall:${60 + Math.random() * 220}px;animation-delay:${Math.random() * .16}s;animation-duration:${1.5 + Math.random() * 1.3}s`; lens.append(d); setTimeout(() => d.remove(), 3100);
    }
    const w = el('tu-wash'); lens.append(w); setTimeout(() => w.remove(), 700);
  }
  let rainEl = null;
  function rain(on) {
    if (!on) { rainEl?.remove(); rainEl = null; return; } if (rainEl) return; rainEl = el('tu-rain');
    for (let i = 0; i < (calm() ? 5 : 12); i++) { const d = pic('tu-run', svg('0 0 100 100', DROP)), s = 12 + Math.random() * 20, edge = i % 2 ? Math.random() * 24 : 76 + Math.random() * 24; d.style.cssText = `left:${edge}%;width:${s}px;height:${s * 1.25}px;animation-duration:${4 + Math.random() * 5}s;animation-delay:${-Math.random() * 9}s`; rainEl.append(d); } under.append(rainEl);
  }
  let dark = null;
  function blackout(on) { if (!on) { dark?.remove(); dark = null; return; } if (!dark) { dark = el('tu-black'); under.append(dark); } }

  /* ---------- 555 ---------- */
  function laugh() {
    const box = el('tu-laugh'), words = ['๕๕๕', 'ฮ่าๆๆ', '哈哈哈', '555'], cols = [YL, PK, OR, '#FFF6E0', '#8FD8EA', '#A8E05F'], quiet = calm(), n = quiet ? 5 : vw < 620 ? 22 : 34, base = Math.min(vw, vh * 1.35);
    for (let i = 0; i < n; i++) {
      const w = el('tu-lw'); w.textContent = words[i % 4]; const gx = (i * .618 + Math.random() * .08) % 1, gy = (i + .5) / n, r = Math.random() * 50 - 25, s = base * (.055 + Math.random() * .085);
      w.style.cssText = `left:${gx * 100}%;top:${gy * 100}%;font-size:${s}px;color:${cols[i % 6]}`; box.append(w);
      const p = k => `translate(-50%,-50%) ${k}`, d = i / n * 420;
      if (w.animate) w.animate(quiet ? [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }] : [
        { transform: p(`translateY(${vh * .5}px) rotate(${-r * 2}deg) scale(.1)`), opacity: 1, easing: 'cubic-bezier(.2,1.5,.4,1)' }, { transform: p(`rotate(${r}deg) scale(1.2)`), offset: .28 }, { transform: p(`rotate(${r - 12}deg) scale(.96)`), offset: .42 }, { transform: p(`rotate(${r + 12}deg) scale(1.1)`), offset: .56 }, { transform: p(`rotate(${r - 8}deg) scale(1)`), offset: .72, opacity: 1 }, { transform: p(`translateY(-${vh * .7}px) rotate(${r * 3}deg) scale(1.3)`), opacity: 0 }], { duration: 1150, delay: d, fill: 'both', easing: 'ease-in-out' });
    }
    const big = el('tu-lbig'); for (let i = 0; i < 3; i++) { const c = el('tu-lc'); c.textContent = '๕'; c.style.animationDelay = i * .09 + 's'; big.append(c); } box.append(big); top.append(box); setTimeout(() => box.remove(), 1650);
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
    setLang, showTitle, hideTitle, showChat, showNightCard, hud, hudVisible: b => { show(hudEl, b); show(deckWrap, b); measure(); }, setOrders, setHint, tray, setCupInfo, pickLevel, pullMeter, packMeter,
    bubble, moveBubble, clearBubble, subtitle, toast, choice, live: setLive, showSummary, showEnding, showEndings, pause, splash, blackout, rain, laugh, floatText
  };
}
