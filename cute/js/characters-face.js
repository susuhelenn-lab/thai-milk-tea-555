// Hand-drawn faces on a 512x512 canvas. One canvas per character, redrawn only when the expression changes.
const INK = '#2a1228', PI = Math.PI;
let g;
const ell = (x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(rx, .1), Math.max(ry, .1), a, 0, 7); };
const line = (w, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; };
const curve = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]); else g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); g.stroke(); };
function heart(x, y, s, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.beginPath(); g.moveTo(0, .85); g.bezierCurveTo(-1.5, -.2, -.85, -1.15, 0, -.42); g.bezierCurveTo(.85, -1.15, 1.5, -.2, 0, .85); g.restore(); }
function star(x, y, r, k = .3, n = 4, a = 0) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const R = i % 2 ? r * k : r, t = a - PI / 2 + i * PI / n; g.lineTo(x + Math.cos(t) * R, y + Math.sin(t) * R); } g.closePath(); }
function drop(x, y, s, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -s * 1.5); g.bezierCurveTo(s * .3, -s * .6, s * .9, -s * .1, s * .9, s * .45); g.arc(0, s * .45, s * .9, 0, PI); g.bezierCurveTo(-s * .9, -s * .1, -s * .3, -s * .6, 0, -s * 1.5); g.restore(); g.fillStyle = '#9fe2ff'; g.fill(); line(6); g.stroke(); g.fillStyle = '#fff'; ell(x - s * .3, y + s * .3, s * .2, s * .32, .4); g.fill(); }
function vein(x, y, s) { line(s * .34, '#e01b32'); for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y); g.rotate(i * PI / 2 + .2); g.beginPath(); g.moveTo(s * .2, -s); g.quadraticCurveTo(s * .22, -s * .22, s, -s * .2); g.stroke(); g.restore(); } }

// eye centres
const EX = 103, EY = 246;
function eye(f, side, o) {
  const x = 256 + side * (f.gap || EX), y = EY + (f.ey || 0), w = (o.w || 50) * (f.es || 1), h = (o.h || 63) * (f.es || 1);
  const lid = Math.max(o.lid || 0, 0), tilt = -(o.tilt || 0) * side;
  g.save(); ell(x, y, w, h); g.fillStyle = '#fffdf6'; g.fill(); g.clip();
  g.fillStyle = 'rgba(90,60,120,.16)'; g.fillRect(x - w, y - h, w * 2, h * .45);
  const lx = x + (o.lx || 0) * w * .42 - side * 5, ly = y + (o.ly || 0) * h * .4 + 3, r = w * (o.p || .7);
  if (o.iris !== false) {
    const gr = g.createLinearGradient(0, ly - r, 0, ly + r); gr.addColorStop(0, '#1d0d1c'); gr.addColorStop(1, f.iris || '#7b4322');
    g.fillStyle = gr; ell(lx, ly, r * .92, r * 1.12); g.fill(); g.fillStyle = '#180a18'; ell(lx, ly, r * .5, r * .62); g.fill();
    g.fillStyle = '#fff';
    if (o.sparkle) { star(lx - r * .28, ly - r * .34, r * .62, .38, 4, .15); g.fill(); ell(lx + r * .4, ly + r * .45, r * .22, r * .24); g.fill(); ell(lx - r * .4, ly + r * .62, r * .1, r * .1); g.fill(); g.fillStyle = 'rgba(255,190,110,.6)'; ell(lx, ly + r * .85, r * .55, r * .2); g.fill(); }
    else if (r > 12) { ell(lx - r * .3, ly - r * .42, r * .32, r * .38); g.fill(); ell(lx + r * .36, ly + r * .42, r * .15, r * .17); g.fill(); }
  }
  if (lid > 0) { g.translate(x, y - h + h * 2 * lid); g.rotate(tilt); g.fillStyle = f.lidc; g.fillRect(-w * 2, -h * 3, w * 4, h * 3); line(11); g.beginPath(); g.moveTo(-w * 2, 0); g.lineTo(w * 2, 0); g.stroke(); }
  if (o.low) { g.resetTransform(); g.fillStyle = f.lidc; ell(x, y + h * 1.55, w * 1.4, h * .9); g.fill(); line(7); g.stroke(); }
  g.restore(); ell(x, y, w, h); line(lid ? 7 : 8); g.stroke();
  if (!lid) { line(14); g.beginPath(); g.ellipse(x, y, w, h, 0, PI * 1.14, PI * 1.86); g.stroke(); }
  if (f.lash) { line(8); const t = lid ? y - h + h * 2 * lid : y - h * .62; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + side * w * (.62 + i * .14), t - 12 + i * 11); g.lineTo(x + side * (w * (.82 + i * .2) + 12), t - 34 + i * 18); g.stroke(); } }
}
function closed(f, side, up, w = 46) { // up=true: happy arch, false: sleepy arc
  const x = 256 + side * (f.gap || EX), y = EY + (f.ey || 0); line(13);
  up ? curve(x - w, y + 18, x, y - 50, x + w, y + 18) : curve(x - w, y, x, y + 38, x + w, y);
  if (f.lash) { line(8); for (let i = 0; i < 3; i++) { const t = (i + 1) / 4; g.beginPath(); const a = x + side * w * (t * 1.1), b = up ? y - 16 + t * 24 : y + 18 - t * 10; g.moveTo(a, b); g.lineTo(a + side * 13, b + (up ? -12 : 15)); g.stroke(); } }
}
function brow(f, side, dy, a, bend = 10) { // a>0 = angry (inner end low)
  const x = 256 + side * (f.gap || EX), y = 158 + (f.ey || 0) + dy + (f.by || 0), w = f.bl || 44, s = Math.sin(a) * w; line(f.bw || 15, f.brow || INK);
  curve(x - side * w, y + s, x, y - bend, x + side * w, y - s);
}
const MY = 356;
function clipMouth(path, f, teeth, tongue = true, bot = 0) {
  g.save(); path(); g.fillStyle = '#6b1230'; g.fill(); g.clip();
  if (tongue) { g.fillStyle = '#ff6f87'; ell(256, MY + bot, 46, 36); g.fill(); line(4, '#d94b68'); g.beginPath(); g.moveTo(256, MY + bot - 26); g.lineTo(256, MY + bot + 30); g.stroke(); }
  if (teeth) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(256 - teeth[0], teeth[1], teeth[0] * 2, teeth[2], 9); g.fill(); line(3, 'rgba(60,30,60,.25)'); for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(256 + i * teeth[0] * .5, teeth[1]); g.lineTo(256 + i * teeth[0] * .5, teeth[1] + teeth[2]); g.stroke(); } }
  g.restore(); path(); line(f.lips ? 13 : 9, f.lips || INK); g.stroke(); if (f.lips) { path(); line(4); g.stroke(); }
}
const D = (w, h, top = MY - 22) => () => { g.beginPath(); g.moveTo(256 - w, top); g.quadraticCurveTo(256, top + 16, 256 + w, top); g.bezierCurveTo(256 + w * .95, top + h * 1.25, 256 - w * .95, top + h * 1.25, 256 - w, top); g.closePath(); };
function lipsLine(f, ...c) { if (f.lips) { line(19, f.lips); curve(...c); line(5); } else line(10); curve(...c); }

function mouth(f, st) {
  const m = st.mood, t = st.talk | 0;
  if (t && st.look2 !== 'sip') { const a = [0, 26, 44, 34][t], b = [0, 18, 40, 27][t]; if (m === 'angry') return clipMouth(() => { g.beginPath(); g.roundRect(256 - a - 22, MY - 14 - b * .4, (a + 22) * 2, b * 1.6 + 18, 16); }, f, [a + 12, MY - 14 - b * .4, 17], true, b + 8); const big = m === 'happy' || m === 'laugh' || m === 'love'; return clipMouth(big ? D(a + 20, b * 1.5 + 12) : () => ell(256, MY + 4, a, b), f, big ? [a, MY - 24, 18] : null, true, b + 6); }
  switch (st.look2 || m) {
    case 'sip': line(9); ell(256, MY + 2, 15, 17); g.fillStyle = '#6b1230'; g.fill(); if (f.lips) { line(13, f.lips); g.stroke(); } line(6); g.stroke(); line(6); curve(200, MY - 14, 212, MY + 4, 202, MY + 20); curve(312, MY - 14, 300, MY + 4, 310, MY + 20); break;
    case 'sleep': clipMouth(() => ell(262, MY + 12, 34, 31), f, null, true, 38); g.fillStyle = '#bdeaff'; g.beginPath(); g.moveTo(286, MY + 24); g.quadraticCurveTo(302, MY + 44, 296, MY + 78); g.quadraticCurveTo(284, MY + 86, 283, MY + 70); g.closePath(); g.fill(); line(4); g.stroke(); break;
    case 'bliss': clipMouth(() => ell(256, MY + 8, 28, 36), f, null, true, 44); break;
    case 'dizzy': line(11); g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(186 + i * 5.8, MY + 8 + Math.sin(i * 1.1) * 13); g.stroke(); break;
    case 'hero': lipsLine(f, 206, MY + 4, 262, MY + 32, 318, MY - 14); break;
    case 'excuse': lipsLine(f, 216, MY + 12, 262, MY + 22, 300, MY - 6); line(7); curve(300, MY - 18, 314, MY - 8, 306, MY + 6); break;
    case 'happy': clipMouth(D(74, 72), f, [60, MY - 26, 24], true, 48); break;
    case 'laugh': clipMouth(D(92, 112, MY - 40), f, [76, MY - 44, 27], true, 70); break;
    case 'love': clipMouth(D(60, 56), f, null, true, 42); g.fillStyle = '#bdeaff'; ell(312, MY + 22, 9, 17); g.fill(); line(4); g.stroke(); break;
    case 'annoyed': lipsLine(f, 206, MY + 16, 236, MY - 16, 268, MY + 24, 306, MY + 2); break;
    case 'angry': { const p = () => { g.beginPath(); g.moveTo(190, MY + 30); g.quadraticCurveTo(200, MY - 22, 256, MY - 22); g.quadraticCurveTo(312, MY - 22, 322, MY + 30); g.quadraticCurveTo(256, MY + 44, 190, MY + 30); g.closePath(); }; g.save(); p(); g.fillStyle = '#fff'; g.fill(); g.clip(); line(6); for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(256 + i * 25, MY - 30); g.lineTo(256 + i * 27, MY + 50); g.stroke(); } g.beginPath(); g.moveTo(180, MY + 10); g.quadraticCurveTo(256, MY + 4, 332, MY + 10); g.stroke(); g.restore(); p(); line(11, f.lips || INK); g.stroke(); break; }
    case 'shock': clipMouth(() => { g.beginPath(); g.roundRect(212, MY - 30, 88, 118, 42); }, f, [36, MY - 34, 20], true, 76); break;
    default: if (f.mouth === 'big') clipMouth(D(48, 40), f, [38, MY - 26, 17], true, 34); else if (f.mouth === 'flat') lipsLine(f, 222, MY + 6, 256, MY - 2, 290, MY + 8); else if (f.mouth === 'smirk') lipsLine(f, 214, MY + 4, 262, MY + 26, 304, MY - 12); else lipsLine(f, 212, MY - 4, 256, MY + 36, 300, MY - 4);
  }
}
export function drawFace(ctx, f, st) {
  g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 512, 512);
  if (f.cat) return catFace(f, st);
  if (f.soft && 'angry annoyed shock love'.includes(st.mood)) st = { ...st, mood: st.mood === 'love' ? 'happy' : 'neutral' }; // grandma only ever smiles
  const m = st.mood, s2 = st.look2, bl = st.blink, lx = st.lx || 0, ly = st.ly || 0;
  const tint = (c, y, r, sx = 1) => { g.save(); g.translate(256, y); g.scale(sx, 1); const gr = g.createRadialGradient(0, 0, 4, 0, 0, r); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(-300, -r, 600, r * 2); g.restore(); };
  if (m === 'angry') tint('rgba(235,30,20,.5)', 270, 235);
  if (m === 'shock' && !s2) { const gr = g.createLinearGradient(0, 40, 0, 230); gr.addColorStop(0, 'rgba(70,90,220,.5)'); gr.addColorStop(1, 'rgba(70,90,220,0)'); g.fillStyle = gr; g.fillRect(40, 40, 432, 190); line(5, 'rgba(50,50,150,.6)'); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(345 + i * 15, 92); g.lineTo(345 + i * 15, 150 + (i % 2) * 22); g.stroke(); } }
  // cheeks
  const ba = { happy: .62, love: .85, laugh: .75, angry: .3, shock: .12 }[m] ?? .42;
  for (const s of [-1, 1]) { g.save(); g.translate(256 + s * 152, 322 + (f.ey || 0) * .5); const gr = g.createRadialGradient(0, 0, 2, 0, 0, 52); gr.addColorStop(0, f.blush || 'rgba(255,90,100,1)'); gr.addColorStop(1, 'rgba(255,90,100,0)'); g.globalAlpha = ba; g.fillStyle = gr; g.scale(1.1, .78); g.fillRect(-60, -60, 120, 120); g.restore(); if (m === 'love' || m === 'happy') { line(5, 'rgba(225,50,80,.65)'); for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(256 + s * 152 + i * 15 + 5, 312); g.lineTo(256 + s * 152 + i * 15 - 5, 332); g.stroke(); } } }
  if (f.sunburn) { tint('rgba(255,60,50,.62)', 300, 105, 1.75); g.fillStyle = f.pale; g.globalAlpha = .9; for (const s of [-1, 1]) { ell(256 + s * 103, EY + 4, 80, 84); g.fill(); } g.fillRect(226, EY - 18, 60, 20); g.globalAlpha = 1; line(5, 'rgba(255,245,230,.85)'); curve(228, 284, 238, 277, 247, 285); curve(268, 285, 277, 278, 287, 286); }
  if (f.powder) { g.fillStyle = 'rgba(255,255,250,.86)'; for (const s of [-1, 1]) { g.save(); g.translate(256 + s * 150, 318); g.rotate(s * -.3); for (let i = -1; i < 2; i++) { g.beginPath(); g.roundRect(-40, i * 21 - 8, 78 - Math.abs(i) * 14, 16, 8); g.fill(); } g.restore(); } ell(256, 128, 26, 12); g.fill(); }
  if (f.bags) for (const s of [-1, 1]) { g.fillStyle = 'rgba(95,55,120,.34)'; ell(256 + s * 103, EY + 46, 50, 34); g.fill(); line(5, 'rgba(75,40,90,.6)'); curve(256 + s * 103 - 30, EY + 79, 256 + s * 103, EY + 92, 256 + s * 103 + 30, EY + 79); }
  if (f.shadow) for (const s of [-1, 1]) { g.fillStyle = f.shadow; ell(256 + s * 106, EY - 18, 64, 62, s * .15); g.fill(); }
  if (f.stubble) { g.fillStyle = 'rgba(40,25,50,.6)'; for (let i = 0; i < 60; i++) { const a = .25 + (i * .618 % 1) * 2.64, r = 88 + (i * 7 % 37); ell(256 + Math.cos(a) * r * 1.12, MY - 12 + Math.sin(a) * r * .82, 3, 4.4); g.fill(); } }
  if (f.freckles) { g.fillStyle = 'rgba(150,70,40,.6)'; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { ell(256 + s * (124 + (i * 23) % 56), 304 + (i * 17) % 26, 4, 4); g.fill(); } }
  if (f.wrinkles) { line(5, 'rgba(100,60,70,.42)'); for (const s of [-1, 1]) { const x = 256 + s * 103; curve(x + s * 62, EY - 8, x + s * 76, EY - 14, x + s * 88, EY - 26); curve(x + s * 64, EY + 10, x + s * 78, EY + 12, x + s * 90, EY + 10); curve(256 + s * 84, 318, 256 + s * 112, 342, 256 + s * 102, 378); } curve(206, 118, 256, 108, 306, 118); curve(220, 98, 256, 90, 292, 98); }

  // eyes + brows
  const E = o => { for (const s of [-1, 1]) bl ? closed(f, s, f.soft) : eye(f, s, { lx, ly, ...o(s) }); };
  const B = (dy, a, b) => { brow(f, -1, dy, a, b); brow(f, 1, dy, a, b); };
  switch (s2 || m) {
    case 'sleep': B(8, -.12); closed(f, -1, false); closed(f, 1, false); break;
    case 'bliss': E(() => ({ w: 60, h: 74, p: .34, lx: 0, ly: -.5 })); B(-34, -.3, 24); g.fillStyle = '#bdf6dc'; star(96, 120, 22, .3); g.fill(); line(5); g.stroke(); star(420, 108, 28, .3); g.fill(); g.stroke(); break;
    case 'dizzy': for (const s of [-1, 1]) { const x = 256 + s * 103; g.fillStyle = '#fffdf6'; ell(x, EY, 54, 58); g.fill(); line(8); g.stroke(); g.beginPath(); for (let i = 0; i < 40; i++) g.lineTo(x + Math.cos(i * .42 * s) * i * 1.12, EY + Math.sin(i * .42 * s) * i * 1.2); g.stroke(); } B(-20, -.4); break;
    case 'excuse': E(s => ({ lid: .52, lx: .1, ly: .2, tilt: s > 0 ? -.06 : .04 })); brow(f, -1, 6, -.05); brow(f, 1, -32, -.12, 24); break;
    case 'hero': E(() => ({ sparkle: 1, p: .84, lid: .12, tilt: .22 })); B(4, .4); break;
    case 'sip': closed(f, -1, true); closed(f, 1, true); B(-20, -.15, 20); break;
    case 'happy': if (f.soft) { closed(f, -1, true); closed(f, 1, true); } else E(() => ({ sparkle: 1, p: .88, w: 56, h: 68, lx: 0, ly: 0 })); B(-26, -.14, 24); break;
    case 'laugh': line(14); for (const s of [-1, 1]) { const x = 256 + s * 103; if (f.soft || f.arch) closed(f, s, true, 50); else { g.beginPath(); g.moveTo(x + s * 40, EY - 34); g.lineTo(x - s * 34, EY); g.lineTo(x + s * 40, EY + 32); g.stroke(); } } B(-18, -.25, 20);
      for (const s of [-1, 1]) { g.save(); g.fillStyle = '#9fe2ff'; g.beginPath(); g.moveTo(256 + s * 146, EY + 14); g.bezierCurveTo(256 + s * 196, EY + 10, 256 + s * 222, EY + 70, 256 + s * 196, EY + 118); g.bezierCurveTo(256 + s * 178, EY + 128, 256 + s * 160, EY + 108, 256 + s * 164, EY + 84); g.bezierCurveTo(256 + s * 168, EY + 56, 256 + s * 158, EY + 34, 256 + s * 146, EY + 14); g.fill(); line(6); g.stroke(); g.fillStyle = '#fff'; ell(256 + s * 186, EY + 84, 6, 18, -s * .2); g.fill(); g.restore(); } break;
    case 'love': for (const s of [-1, 1]) { heart(256 + s * 103, EY, 68, s * .1); g.fillStyle = '#ff2f63'; g.fill(); line(9); g.stroke(); g.fillStyle = '#fff'; ell(256 + s * 103 - 26, EY - 26, 11, 15, .5); g.fill(); ell(256 + s * 103 - 12, EY - 4, 5, 7, .5); g.fill(); } B(-34, -.25, 22); break;
    case 'annoyed': E(() => ({ lid: .42, lx: .62, ly: .15, tilt: .07 })); brow(f, -1, 14, .16, 2); brow(f, 1, -20, .1, 18); drop(414, 138, 23, -.12); break;
    case 'angry': E(() => ({ lid: .24, tilt: .4, p: .4, w: 54, low: 1 })); B(20, .52, 4); vein(392, 112, 30); line(6, 'rgba(120,10,30,.7)'); curve(240, 176, 248, 190, 242, 204); curve(272, 176, 264, 190, 270, 204); break;
    case 'shock': E(() => ({ w: 66, h: 82, p: .24, lx: 0, ly: 0 })); B(-46, -.28, 26); drop(100, 150, 20, .2); break;
    default: if (f.soft) { closed(f, -1, true); closed(f, 1, true); } else E(() => ({ lid: f.lid || 0, tilt: f.tilt || 0, p: f.p || .72 })); B(f.lid ? 10 : 0, f.ba || 0, 12);
  }
  mouth(f, st);
  if (f.tache) { g.fillStyle = f.tache; g.beginPath(); g.moveTo(256, 314); g.bezierCurveTo(226, 302, 192, 318, 176, 344); g.bezierCurveTo(206, 338, 236, 344, 256, 330); g.bezierCurveTo(276, 344, 306, 338, 336, 344); g.bezierCurveTo(320, 318, 286, 302, 256, 314); g.fill(); }
  if (f.mole) { g.fillStyle = INK; ell(336, 340, 6, 6); g.fill(); }
}
/* ---- Som, the orange cat. Default expression: total contempt. */
function catFace(f, st) {
  const m = st.mood, s2 = st.look2, bl = st.blink;
  g.fillStyle = '#fff3dc'; ell(212, 338, 66, 52); g.fill(); ell(300, 338, 66, 52); g.fill(); ell(256, 380, 48, 36); g.fill();
  line(14, '#b9500f'); curve(256, 70, 252, 100, 256, 140); curve(208, 80, 214, 108, 226, 138); curve(304, 80, 298, 108, 286, 138);
  const sleepy = s2 === 'sleep', EXc = 112, Ey = 236;
  for (const s of [-1, 1]) {
    const x = 256 + s * EXc;
    if (sleepy || bl || m === 'happy' || m === 'love') { line(14); (sleepy || bl) ? curve(x - 44, Ey + 6, x, Ey + 40, x + 44, Ey + 6) : curve(x - 44, Ey + 24, x, Ey - 34, x + 44, Ey + 24); continue; }
    const big = s2 === 'stare' || m === 'shock', w = big ? 68 : 60, h = big ? 70 : 56, lid = big ? 0 : m === 'angry' ? .34 : .46;
    g.save(); ell(x, Ey, w, h); const gr = g.createLinearGradient(0, Ey - h, 0, Ey + h); gr.addColorStop(0, '#7fb832'); gr.addColorStop(1, '#f2ec6c'); g.fillStyle = gr; g.fill(); g.clip();
    g.fillStyle = '#160a14'; ell(x + (st.lx || 0) * 20, Ey + 8, big ? 46 : 15, big ? 50 : 42); g.fill(); g.fillStyle = '#fff'; ell(x - 14, Ey - (big ? 18 : -4), big ? 14 : 8, big ? 16 : 10); g.fill(); if (big) { ell(x + 18, Ey + 26, 7, 8); g.fill(); }
    if (lid) { g.translate(x, Ey - h + lid * h * 2); g.rotate(s * (m === 'angry' ? -.3 : -.07)); g.fillStyle = '#e8781f'; g.fillRect(-120, -200, 240, 200); line(13); g.beginPath(); g.moveTo(-120, 0); g.lineTo(120, 0); g.stroke(); }
    g.restore(); ell(x, Ey, w, h); line(9); g.stroke();
  }
  g.fillStyle = '#ff7f93'; g.beginPath(); g.moveTo(232, 296); g.quadraticCurveTo(256, 286, 280, 296); g.quadraticCurveTo(272, 320, 256, 324); g.quadraticCurveTo(240, 320, 232, 296); g.fill(); line(7); g.stroke();
  line(9); if (st.talk) { g.fillStyle = '#6b1230'; ell(256, 366, 26 + st.talk * 4, 16 + st.talk * 9); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 10, 352 - st.talk * 6); g.lineTo(256 + s * 22, 352 - st.talk * 5); g.lineTo(256 + s * 17, 370); g.fill(); } }
  else if (m === 'happy' || m === 'love' || sleepy) { curve(256, 324, 250, 362, 206, 350); curve(256, 324, 262, 362, 306, 350); }
  else { g.beginPath(); g.moveTo(256, 324); g.lineTo(256, 344); g.stroke(); curve(200, 366, 226, 342, 256, 345); curve(256, 345, 286, 342, 312, 366); }
  g.fillStyle = INK; for (const s of [-1, 1]) for (const [a, b] of [[58, 330], [76, 346], [56, 356]]) { ell(256 + s * a, b, 4, 4); g.fill(); }
}

/* ---- emotes that pop over heads (shared sprite textures) */
export function emoteCanvas(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 192; g = c.getContext('2d'); g.scale(.75, .75);
  const T = (s, x, y, px, col, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.font = `800 ${px}px Mitr, Sukhumvit Set, Thonburi, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; line(px * .22); g.strokeText(s, 0, 0); g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); };
  const F = (col, w = 9) => { g.fillStyle = col; g.fill(); line(w); g.stroke(); };
  if (kind === 'heart') { heart(150, 110, 74, .15); F('#ff4f7b'); g.fillStyle = '#fff'; ell(116, 84, 12, 18, .6); g.fill(); heart(66, 178, 38, -.25); F('#ff9ab8', 8); }
  if (kind === 'angry') { line(40, INK); for (const [w, col] of [[44, INK], [26, '#ff2a3f']]) for (let i = 0; i < 4; i++) { g.save(); g.translate(128, 128); g.rotate(i * PI / 2 + .2); line(w, col); g.beginPath(); g.moveTo(20, -84); g.quadraticCurveTo(22, -22, 84, -20); g.stroke(); g.restore(); } }
  if (kind === 'laugh') { T('5', 58, 150, 100, '#ffe14d', -.25); T('5', 128, 112, 118, '#ff8a3c', 0); T('5', 200, 146, 100, '#ff7fa8', .25); }
  if (kind === 'zzz') { T('Z', 70, 186, 66, '#bfe9ff', -.1); T('Z', 126, 122, 92, '#8fd0ff', .08); T('Z', 198, 54, 116, '#6fb4ff', .18); }
  if (kind === 'bang') { g.save(); g.translate(128, 128); g.rotate(.12); g.beginPath(); g.moveTo(-34, -112); g.lineTo(34, -112); g.lineTo(18, 34); g.lineTo(-18, 34); g.closePath(); F('#ffe14d', 11); ell(0, 80, 24, 24); F('#ffe14d', 11); g.restore(); }
  if (kind === 'sweat') { g.save(); drop(90, 120, 44, .2); drop(176, 160, 30, -.1); g.restore(); }
  if (kind === 'dots') { for (const x of [52, 128, 204]) { ell(x, 140, 25, 25); F('#fff', 9); } }
  if (kind === 'music') { line(26); for (const [w, col] of [[30, INK], [14, '#6ff0c8']]) { line(w, col); g.beginPath(); g.moveTo(92, 184); g.lineTo(92, 64); g.lineTo(188, 44); g.lineTo(188, 164); g.stroke(); } ell(72, 186, 32, 24, -.3); F('#6ff0c8'); ell(168, 166, 32, 24, -.3); F('#6ff0c8'); }
  if (kind === 'star') { for (const [x, y, r] of [[56, 130, 46], [136, 70, 54], [204, 150, 44]]) { star(x, y, r, .46, 5, x); F('#ffe14d'); } }
  if (kind === 'spark') { star(140, 120, 100, .28); F('#fff6c9'); star(52, 200, 44, .28); F('#fff6c9', 7); star(212, 212, 34, .28); F('#fff6c9', 7); }
  if (kind === 'glow') { g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createRadialGradient(96, 96, 4, 96, 96, 95); gr.addColorStop(0, 'rgba(120,255,214,.55)'); gr.addColorStop(.5, 'rgba(60,220,170,.22)'); gr.addColorStop(1, 'rgba(40,200,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 192, 192); }
  return c;
}
