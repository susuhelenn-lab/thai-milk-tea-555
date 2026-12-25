// Acting. Every function writes pose TARGETS; springs in characters.js supply follow-through and overshoot.
import { clamp, lerp, ss } from './characters-kit.js';
const { sin, cos, abs, PI, max, min, floor } = Math;
export const KEYS = ['px', 'py', 'pz', 'prx', 'pry', 'prz', 'crx', 'cry', 'crz', 'hrx', 'hry', 'hrz', 'Lo', 'Ly', 'Lz', 'Lw', 'La', 'Lb', 'Lc', 'Ro', 'Ry', 'Rz', 'Rw', 'Ra', 'Rb', 'Rc', 'fLx', 'fLy', 'fLz', 'fLr', 'fRx', 'fRy', 'fRz', 'fRr', 'sq', 'hs', 'lie'];
const bump = (t, a, b) => t <= a || t >= b ? 0 : sin((t - a) / (b - a) * PI);
const UP = -PI / 2;
// hand setters: o = outward from body centre, y from shoulder height, z forward; w>0 gives an explicit hand rotation
const L = (p, o, y, z, w = 0, a = 0, b = 0, c = 0) => { p.Lo = o; p.Ly = y; p.Lz = z; p.Lw = w; p.La = a; p.Lb = b; p.Lc = c; };
const R = (p, o, y, z, w = 0, a = 0, b = 0, c = 0) => { p.Ro = o; p.Ry = y; p.Rz = z; p.Rw = w; p.Ra = a; p.Rb = b; p.Rc = c; };
export const WAI = [PI - .35, 0, .1, -.02];
const free = c => !c.model.handR && c.model.grip !== 'board';

export function rest(p, c) {
  for (const k of KEYS) p[k] = 0;
  const g = c.model.puffy ? .10 : 0;
  L(p, .24 + g, -.35, .07); R(p, .24 + g, -.35, .07);
  if (c.model.grip === 'board') { L(p, .195, -.285, .235, 1, -1.2, -.25, 0); R(p, .195, -.285, .235, 1, -1.2, .25, 0); }
  if (c.model.handR === 'phone') R(p, .25, -.06, .27, 1, UP + .1, .35, 0);
  if (c.model.handR === 'gun') { R(p, .07, -.24, .20, 1, UP - .1, .15, 0); L(p, .02, -.21, .34, 1, UP - .1, -.3, .5); }
}
// never frozen: breathing, weight shifts, glances and one habit per type
export function idle(p, c, t) {
  const s = c.seed, b = sin(t * 2.1 + s), w = sin(t * .55 + s * 3), sh = Math.sign(w) * ss(.15, .6, abs(w));
  p.sq += b * .011; p.crx += b * .012; p.px += sh * .026; p.prz += -sh * .035; p.crz += sh * .05; p.hrz += -sh * .05; p.hry += c.glance * (c.mood === 'neutral' ? .38 : .12); p.hrx += -.1 + b * .012; p.Ly += b * .006; p.Ry += b * .006;
  const cyc = (t + s * 2) % 9;
  switch (c.type) {
    case 'auntie': p.cry += sin(t * 1.3 + s) * .09; if (cyc > 6.4 && cyc < 8) { const k = bump(cyc, 6.4, 8); p.Ly += k * .07; p.Ry += k * .07; p.hrz += .16 * k; p.crx -= .08 * k; } if (cyc > 3 && cyc < 4.8) { const k = bump(cyc, 3, 4.8); p.crx += .13 * k; p.pz += .05 * k; p.hry += .3 * k; } break; // "look at these numbers, dear"
    case 'moto': if (cyc > 5 && cyc < 7.6) { const k = ss(5, 5.4, cyc) * ss(7.6, 7.2, cyc); R(p, lerp(.24, .27, k), lerp(-.35, .10, k), lerp(.07, .2, k), k, PI - .2, -PI / 2 + .3, -sin(t * 9) * .2 * k); p.hrz += .1 * k; } else L(p, .25, -.3, .02); break;
    case 'influencer': p.hrz += sin(t * 1.5 + s) * .1; p.hry -= .16; p.prz += sin(t * 1.5 + s) * .03; p.Ry += sin(t * 1.9) * .012; if (cyc > 5.5 && cyc < 7.5) { const k = ss(5.5, 5.8, cyc) * ss(7.5, 7.2, cyc); L(p, lerp(.24, .27, k), lerp(-.35, .16, k), lerp(.07, .24, k)); p.hrz += .14 * k; } break;
    case 'tourist': c.snap = 0; if (cyc > 4.6 && cyc < 7.6 && !c.held && !c.anim && !(c.talkT > 0)) { const k = ss(4.6, 5.2, cyc) * ss(7.6, 7.0, cyc); c.camUp = k; L(p, lerp(.24, .085, k), lerp(-.35, .135, k), lerp(.07, .245, k), k, lerp(0, -2.5, k), -.5 * k, 0); R(p, lerp(.24, .085, k), lerp(-.35, .135, k), lerp(.07, .245, k), k, lerp(0, -2.5, k), .5 * k, 0); p.hrx += .06 * k; c.snap = cyc > 6.3 && cyc < 6.42 ? 1 : 0; } else { c.camUp = 0; p.hry += sin(t * .9) * .16; p.hrx -= .05 + .05 * sin(t * .5); } break; // everything is a photo
    case 'office': { const n = cyc > 4 && cyc < 7.4 ? cyc - 4 : 0; if (n) { const d = ss(0, 2.5, n) * (n > 2.6 ? 0 : 1); p.hrx += d * .42; p.hrz += d * .16; p.py -= d * .02; if (n > 2.6) { p.hrx -= .16; p.sq += .04; } } p.crx += .06; p.Ly -= .02; p.Ry -= .02; break; }
    case 'kid': p.py += abs(sin(t * 4.4 + s)) * .016; p.sq += sin(t * 8.8 + s * 2) * .014; p.prz += sin(t * 4.4 + s) * .06; p.hrz += sin(t * 2.2 + s) * .09; if (cyc > 6 && cyc < 7.4) p.Ra -= .5 * bump(cyc, 6, 7.4); break;
    case 'elephant': p.prz += sin(t * 1.7 + s) * .05; p.cry += sin(t * 1.7 + s + 1) * .1; p.sq += sin(t * 3.4) * .016; break;
    case 'student': { const k = c.talkT > 0 ? 0 : 1; L(p, .115, -.155, .165, 1, -2.75, -.25, 0); if (k) R(p, .115, -.155, .165, 1, -2.75, .25, 0); p.cry += sin(t * 1.2 + s) * .07; p.sq += abs(sin(t * 2.4)) * .006; if (cyc > 6 && cyc < 7.6) { const q = bump(cyc, 6, 7.6); p.hrx += .2 * q; p.hrz += .1 * q; } break; } // hands on the rucksack straps, shy
    case 'boss': { L(p, .10, -.30, .20, 1, UP - .1, -.7, 0); p.crx -= .05; p.hrx -= .07; p.hrz -= .05; if (cyc > 5 && cyc < 7.4) { const k = ss(5, 5.4, cyc) * ss(7.4, 7, cyc); R(p, lerp(.24, .10, k), lerp(-.35, .02, k), lerp(.07, .20, k)); p.hrz += .1 * k; } break; } // chin up, fingers to the pearls
    case 'guard': p.crx -= .06; p.py += .004; if (cyc > 5.4 && cyc < 7) { const k = ss(5.4, 5.65, cyc) * ss(7, 6.7, cyc); R(p, lerp(.24, .15, k), lerp(-.35, .235, k), lerp(.07, .12, k), k, PI - .35, .2, -.75 * k); } break; // stands to attention, salutes everyone, even cats
    case 'me': if (cyc > 5 && cyc < 6.8) { const k = bump(cyc, 5, 6.8); p.crx -= .05 * k; p.sq += .03 * k; p.hrx -= .08 * k; } p.hrz += sin(t * .9) * .05; break; // a breath, then on with it
    case 'nak': p.hrz += .12 + sin(t * .7) * .05; p.prz += sin(t * .6) * .03; L(p, .06, -.27, .20); R(p, .06, -.29, .22); break;
    case 'grandma': L(p, .03, -.23, .21); R(p, .03, -.25, .23); p.hrz += sin(t * .8) * .05; p.prz += sin(t * .7) * .02; break;
  }
}
export function mood(p, c, t) {
  const f = free(c), m = c.mood, b = c.model.grip === 'board', mt = c.moodT;
  if (m === 'happy') { p.hrz += sin(t * 1.9 + c.seed) * .07; p.hrx -= .05; p.prz += sin(t * 1.9) * .03; p.crx -= .03; }
  if (m === 'annoyed') { p.crx += .04; p.hrz += .13; p.hrx += .05; p.prz += .05; p.px += .03; if (f && c.type !== 'grandma') { L(p, -.07, -.13, .22); R(p, -.09, -.17, .25); } else if (!b) L(p, .27, -.32, .03); p.fRr -= max(0, sin(t * 11)) * .4; if (b) { p.Ly += abs(sin(t * 8)) * .02; } }
  if (m === 'angry') { const j = sin(t * 31) * .003; p.px += j; p.hrz += sin(t * 2.2) * .03; p.crx += .16; p.hrx -= .1; p.sq -= .03 - abs(sin(t * 6)) * .03; if (!b) L(p, .245, -.31 + j, .09); if (f) R(p, .245, -.31 - j, .09); if (b) { p.Ly += .05 + j * 2; p.Ry += .05 - j * 2; } }
  if (m === 'shock') { const k = ss(.0, .12, mt); p.crx -= .16 * k; p.hrx -= .06; p.sq += .07 * ss(.5, 0, mt); p.hs += .07; p.pz -= .03; if (!b) L(p, .20, -.05, .22); if (f) R(p, .21, -.07, .22); }
  if (m === 'laugh') { const h = sin(t * 13); p.crx += sin(t * 2.2) * .12 + h * .018; p.hrx += -.14 + sin(t * 2.2) * .10 + h * .025; p.sq += h * .02; if (!b) L(p, .0, -.25, .24); if (f) R(p, .07, lerp(-.27, -.10, ss(.2, .9, sin(t * 1.4))), .22); }
  if (m === 'love') { p.prz += sin(t * 2.5) * .07; p.hrz += sin(t * 2.5 + .5) * .16; p.py += abs(sin(t * 2.5)) * .015; if (!b) L(p, c.model.handR ? .2 : .03, -.11, .21); if (f) R(p, .04, -.12, .22); }
}
export function walk(p, c, ph, v) { // ph = stride phase
  const k = clamp(v * 1.6), s = sin(ph), co = cos(ph);
  if (c.type === 'grandma') { p.crx += .05 * k; return; }
  const st = c.model.puffy ? .1 : .145, lift = c.type === 'kid' ? .11 : .075;
  p.fLz += s * st * k; p.fLy += max(0, co) * lift * k; p.fLr += s * -.35 * k; p.fRz -= s * st * k; p.fRy += max(0, -co) * lift * k; p.fRr += s * .35 * k;
  p.py += (abs(co) * .032 - .016) * k; p.sq += (abs(co) - .5) * .05 * k; p.prz += co * (c.model.puffy ? .13 : .055) * k; p.pry += s * .1 * k; p.cry -= s * .16 * k; p.crx += .07 * k; p.hrz -= co * .05 * k; p.hrx -= .04 * k;
  if (c.model.grip !== 'board') { if (!c.held && !c.isDangling) { p.Lz -= s * .2 * k; p.Ly += abs(s) * .05 * k; } if (free(c)) { p.Rz += s * .2 * k; p.Ry += abs(s) * .05 * k; } }
}

const A = {
  wai(p, c, t) { // the Thai greeting: palms together at the chest, the head bows to the fingertips, then a smile
    const q = t % 7.5, k = ss(.1, .75, q) * ss(6.2, 5.5, q), bow = ss(.8, 1.5, q) * ss(3.3, 2.5, q);
    L(p, lerp(.2, WAI[3], k), lerp(-.3, -.085, k), lerp(.1, .235, k), k, WAI[0], WAI[1], WAI[2]); R(p, lerp(.2, WAI[3], k), lerp(-.3, -.085, k), lerp(.1, .235, k), k, WAI[0], -WAI[1], -WAI[2]);
    p.crx += .15 * bow; p.hrx += .2 * bow - .03; p.hry = 0; p.hrz = 0; if (!bow && c.mood === 'neutral') c.face2 = 'happyface';
  },
  take(p, c, t) { if (t > .75) return false; const k = ss(0, .3, t); L(p, lerp(.2, .1, k), lerp(-.3, -.12, k), lerp(.1, .44, k), 1, UP + .12, -.2, 0); p.crx += .1 * k; p.hrx += .06 * k; }, // reaches over for the cup
  wave(p, c, t) {
    if (t > 1.9) return false; const k = ss(.1, .32, t) * ss(1.9, 1.6, t), an = bump(t, 0, .2);
    p.sq -= an * .06; p.sq += bump(t, .2, .5) * .05; L(p, lerp(.2, .215 + sin(t * 9) * .03, k), lerp(-.35, .075, k), lerp(.07, .20, k), k, PI - .12, PI / 2 - .15, sin(t * 9) * .22); p.hrz -= .14 * k; p.crz -= .07 * k; p.py += abs(sin(t * 9.5)) * .015 * k; c.face2 = c.mood === 'neutral' ? null : c.face2;
  },
  impatient(p, c, t) {
    const q = t % 5.2, b = c.model.grip === 'board', tap = max(0, sin(t * 15)); p.fRr -= tap * .5; p.prz += .05; p.px += .035; p.crz -= .04;
    if (q < 2.4) { if (!b) L(p, .27, -.31, .02); p.hrz += .1; p.hry += sin(t * 1.4) * .25; } // hand on hip
    else if (q < 4) { const k = ss(2.4, 2.65, q); if (!b) L(p, lerp(.27, .02, k), lerp(-.31, -.02, k), lerp(.02, .3, k), k * .8, -1.2, -1.2, 0); p.hrx += .24 * k; p.hrz -= .08; if (q > 3.1) p.Ly += abs(sin(t * 14)) * .02; } // checks an imaginary watch
    else { const k = bump(q, 4, 5.2); p.hrx -= .3 * k; p.sq += .055 * k; p.crx -= .1 * k; if (q < 4.06 && !c.f1) { c.f1 = 1; c.emote('sweat', 1); } if (q > 4.8) c.f1 = 0; } // enormous sigh
  },
  jump(p, c, t) {
    if (t > 1.5) return false; const q = t % .7, b = c.model.grip === 'board' || c.held === 'drink', air = bump(q, .16, .56);
    if (t < 1.4) { p.py -= .1 * bump(q, 0, .17) + .07 * bump(q, .55, .7); p.sq -= .13 * bump(q, 0, .16); p.sq += .1 * bump(q, .14, .34); p.sq -= .16 * bump(q, .55, .7); c.jy = air * (c.type === 'kid' ? .34 : .2); p.fLy += air * .07; p.fRy += air * .07; p.fLx += air * .05; p.fRx -= air * .05; }
    const up = q > .12 && q < .6; if (!b) up ? L(p, .36, .28, .1) : L(p, .3, -.2, -.06); if (free(c)) up ? R(p, .36, .28, .1) : R(p, .3, -.2, -.06); p.hrx -= .12 * air;
  },
  stomp(p, c, t) {
    if (t > 1.9) return false; const q = t * 2.6, i = floor(q), f = q - i, lf = i % 2, up = bump(f, 0, .62), b = c.model.grip === 'board' || c.held === 'drink';
    p[lf ? 'fLy' : 'fRy'] += up * .15; p.prz += (lf ? -1 : 1) * up * .1; p.sq += .05 * up; if (f > .62) { p.sq -= .1; p.py -= .03; if (c.stI !== i) { c.stI = i; c.kick('hrx', 3); c.puffFeet(); } }
    const y = f > .5 ? -.28 : -.06; if (!b) L(p, .29, y, .19); else { p.Ly -= y * .2; p.Ry -= y * .2; } if (free(c)) R(p, .29, y, .19); p.crx += .1; p.hrz += sin(t * 24) * .05; p.hry += sin(t * 16) * .14;
  },
  sip(p, c, t) {
    if (!c.held) c.setHeld('drink'); if (t > 3) return false;
    const k = ss(0, .35, t) * ss(2.15, 1.85, t), ah = ss(2, 2.2, t) * ss(3, 2.75, t); L(p, lerp(.2, -.018, k), lerp(-.14, .002, k), lerp(.28, .30, k), 1, UP + .1 - .25 * k, 0, 0); p.hrx += .1 * k - .2 * ah; p.sq -= .02 * k; p.hs += sin(t * 15) * .012 * k;
    if (t > .35 && t < 2) c.face2 = 'sip'; else if (ah > .1) { p.sq += .07 * ah; p.crx -= .08 * ah; if (!c.f1) { c.f1 = 1; c.emote('spark', 1.2); } }
  },
  dance(p, c, t) {
    const a = t * 6.1, s = sin(a), h = sin(a / 2), b = c.model.grip === 'board', u = sin(a / 4) > 0 ? 1 : -1; // ramwong: lilting hips, curling hands
    p.px += h * .05; p.prz += h * .12; p.crz -= h * .13; p.hrz += h * .16; p.py += abs(sin(a)) * .02 - .025; p.sq += cos(a * 2) * .028; p.pry += h * .22; p.fLy += max(0, h) * .07; p.fRy += max(0, -h) * .07;
    if (b) { p.Ly += s * .05; p.Ry -= s * .05; } else if (c.type !== 'grandma') { if (c.held !== 'drink') L(p, .32, u > 0 ? .2 + s * .05 : -.12 - s * .03, .2, .8, u > 0 ? -2.4 + s * .5 : -.9 + s * .5, .6, .3); if (free(c)) R(p, .32, u < 0 ? .2 + s * .05 : -.12 - s * .03, .2, .8, u < 0 ? -2.4 + s * .5 : -.9 + s * .5, -.6, -.3); else p.Ry += s * .05; } else { p.Ly += s * .04; p.Ry += cos(a) * .04; }
    if (t % 2.6 < .03) c.emote('music', 1.3);
  },
  splash(p, c, t) {
    if (t > 1.7) return false; const gun = c.model.handR === 'gun';
    if (gun) { const pump = t < .5; R(p, .02, pump ? -.08 : .02, pump ? .24 + sin(t * 38) * .03 : .36, 1, UP - .12, 0, 0); L(p, .02, pump ? -.1 : .0, pump ? .36 - sin(t * 38) * .05 : .46, 1, UP, 0, 0); p.crx += pump ? .1 : -.1; p.pz += pump ? 0 : -.035; p.hrx += pump ? .05 : -.1; if (t > .5 && t < 1.45) { p.px += sin(t * 60) * .012; c.squirt(); } c.face2 = t > .5 ? 'laughing' : null; }
    else { const k = ss(.45, .62, t); p.crx += lerp(.22, -.16, k) * ss(1.7, 1.3, t); p.py -= .06 * (1 - k); p.sq += k ? .05 * bump(t, .5, .9) : -.06; L(p, .1 + k * .2, lerp(-.3, .22, k), lerp(.16, .32, k)); if (free(c)) R(p, .1 + k * .2, lerp(-.3, .22, k), lerp(.16, .32, k)); if (t > .5 && !c.f1) { c.f1 = 1; c.spray('#8fe0ff', 18, 2.6); } }
  },
  film(p, c, t) {
    const q = t % 4.8; p.hrz += sin(t * 1.3) * .12; p.cry += sin(t * .7) * .12;
    if (c.model.handR === 'phone') { R(p, .24, .02 + sin(t * 1.1) * .015, .28, 1, UP + .12, .4, 0); p.hry -= .22; if (q > 2) { L(p, .25, .17, .28); p.hrz += .16; p.sq += .02; } else L(p, .33 + sin(t * 8) * .03, -.02, .2, .6, -1.8, .4, .5); }
    else if (c.model.handR !== 'gun' && c.model.grip !== 'board') { c.setHeld('phone'); L(p, .24, .1, .33, 1, UP, .0, 0); p.hry += .14; }
    else p.py += abs(sin(t * 6)) * .02;
  },
};
/* ------------------------------------------------ Bank, a man at peace */
const B = {
  hammock(p, c, t) { // one arm behind the head, one leg dangling
    p.lie = 1; const q = t % 11, s = sin(t * 1.05); L(p, .075, .13, -.11); R(p, -.02, -.25, .165 + sin(t * 1.4) * .006); p.sq += sin(t * 1.4) * .02; p.fRx += -.03; p.fRz += s * .1; p.fRy += abs(s) * .02; p.hrz += sin(t * .5) * .07;
    if (q > 4 && q < 5.6) { const k = ss(4, 4.3, q) * ss(5.6, 5.3, q); R(p, lerp(-.03, .05, k), lerp(-.24, -.3, k) + sin(t * 11) * .016 * k, .17); c.face2 = 'sleepy'; } // belly scratch
    if (q > 7.5 && q < 9.3) { const k = ss(7.5, 7.8, q) * ss(9.3, 9, q); R(p, .13 + sin(t * 12) * .13 * k, lerp(-.24, .26, k), lerp(.2, .36, k)); p.hry += sin(t * 9) * .1 * k; } // mosquito
    p.fLr += sin(t * 6) * .15;
  },
  snore(p, c, t) {
    p.lie = 1; const b = (sin(t * 1.75) + 1) / 2; L(p, .075, .13, -.11); R(p, -.01, -.24, .165 + b * .012); p.sq += b * .06 - .02; p.crx -= b * .06; p.hrx += -.16 - b * .14; p.hrz += .16; p.fRz += sin(t * .8) * .05; c.face2 = 'sleep'; c.bubble = t % 10.77 > 10.2 ? 0 : .2 + b * .85;
    if (t % 10.77 > 10.2 && !c.f1) { c.f1 = 1; c.kick('hrx', -5); c.kick('sq', 2); c.spray('#bfefff', 5, 1); } if (t % 10.77 < 1) c.f1 = 0; if (t % 3.59 < .03) c.emote('zzz', 2.6);
  },
  inhaler(p, c, t) {
    if (t > 4.2) return false; const k = ss(0, .35, t) * ss(1.95, 1.75, t), sn = ss(.5, 1.6, t) * ss(1.95, 1.8, t), bl = ss(1.8, 2, t) * ss(4.2, 3.8, t);
    if (c.lieT) { L(p, .075, .13, -.11); R(p, -.02, -.25, .165); } else R(p, lerp(.1, .045, k), lerp(-.2, .155, k), lerp(.25, .37, k)); p.hrx -= .22 * sn; p.sq += .11 * sn + sin(t * 45) * .006 * sn; p.crx -= .13 * sn; c.inhJ = sn;
    if (bl > 0) { c.face2 = 'bliss'; if (!c.lieT) R(p, .36, .02 + sin(t * 3) * .03, .22), L(p, .36, .02 - sin(t * 3) * .03, .22); p.hs += .06 * bump(t, 1.8, 2.4); p.hrz += sin(t * 30) * .035 * ss(2.8, 1.9, t); p.hrx -= .12; if (!c.f1) { c.f1 = 1; c.emote('spark', 2); c.kick('sq', 3); } } else c.face2 = 'sip0';
  },
  phone(p, c, t) {
    const q = t % 6; p.lie = c.lieT; L(p, .07, .16 - (q > 5.4 ? .0 : 0), .37, 1, UP + .25, -.25, 0); R(p, -.03, -.24 + max(0, sin(t * 3.4)) * .02, .2); c.show = 'ph'; p.hry += .55; p.hrx += .06; p.fRz += sin(t * 1.4) * .09;
    if (q > 3.2 && q < 5.2) { c.face2 = 'giggle'; p.sq += sin(t * 22) * .016; p.crx += sin(t * 22) * .02; }
  },
  excuse(p, c, t) { // "แป๊บนึง..." in glorious slow motion
    if (t > 4.6) return false; const k = ss(.15, 1.9, t) * ss(4.6, 4.2, t), w = ss(2, 2.3, t); if (c.lieT) L(p, .075, .13, -.11);
    const sw = sin((t - 2) * 2.7) * w, ly = c.lieT; R(p, lerp(.06, ly ? .06 : .4, k) + sw * .045 * k, lerp(-.26, ly ? -.14 : .14, k), lerp(.2, ly ? .45 : .24, k), k, ly ? PI + .72 : PI, -.5, sw * .24); c.finger = k; c.face2 = 'excuse'; p.hrz += -.14 * k + sin(t * 1.35) * .04; p.hrx -= .08 * k; p.fRz += sin(t) * .06;
  },
  work(p, c, t) { // enthusiasm 100, technique 0
    c.show = 'jugs'; const q = t % 5; c.drip ??= 0;
    if (q < 3) { const a = t * 25, s = sin(a); L(p, .17, .02 + s * .11, .32, 1, UP + s * .5, 0, -.2); R(p, .17, .02 - s * .11, .32, 1, UP - s * .5, 0, .2); p.px += s * .02; p.prz += sin(a / 2) * .07; p.crz -= sin(a / 2) * .1; p.hrz += s * .07; p.sq += cos(a) * .03; p.fLy += max(0, sin(a / 2)) * .05; p.fRy += max(0, -sin(a / 2)) * .05; c.face2 = 'hero'; if (t - c.drip > .1) { c.drip = t; c.spray('#f2842c', 2, 1.5, .25); } }
    else if (q < 3.7) { const k = ss(3, 3.25, q); L(p, .2, lerp(0, .4, k), .22, 1, UP - 1.2 * k, 0, -.3); R(p, .25, -.12, .3, 1, UP, 0, .2); p.hrx -= .25; p.crx -= .1; c.face2 = null; if (!c.f1) { c.f1 = 1; c.spray('#f2842c', 16, 2.2, .5); c.emote('bang', .8); } }
    else { c.f1 = 0; L(p, .24, -.12, .28, 1, UP + .7, 0, -.4); R(p, .24, -.12, .28, 1, UP + .7, 0, .4); p.crx += .1; p.hrx += .12; p.hry += sin(t * 14) * .2 * ss(4.4, 3.9, q); c.face2 = 'dripping'; }
  },
  hit(p, c, t) {
    if (t > 3.6) return false; c.spin = t < 1.25 ? (1 - Math.pow(1 - t / 1.25, 2.4)) * PI * 2 * (c.lieT ? 2 : 3) : 0; if (!c.f1) { c.f1 = 1; c.kick('sq', -7); c.kick('hrx', -9); c.emote('bang', .7); }
    c.jy = bump(t, 0, .5) * .28; const a = ss(1.3, 1.6, t) * ss(3.6, 3.3, t), x = t * 5; if (t < 1.25) { L(p, .42, .08, 0); R(p, .42, .08, 0); p.fLx += .1; p.fRx -= .1; c.face2 = 'shocked'; } else { c.face2 = 'dizzy'; p.hrz += sin(x) * .28 * a; p.hrx += cos(x) * .2 * a; p.px += sin(x) * .04 * a; p.prz += sin(x) * .1 * a; L(p, .33, -.18 + sin(x) * .08, .16); R(p, .33, -.18 - sin(x) * .08, .16); if (c.f1 === 1) { c.f1 = 2; c.emote('star', 2); } }
  },
  awake(p, c, t) { // he has remembered who he is
    const k = ss(.5, .8, t), cr = bump(t, 0, .6), b = abs(sin(t * 3)); c.face2 = t < .45 ? 'shocked' : 'hero'; p.py -= cr * .12; p.sq += -.12 * cr + .05 * k + b * .012; p.crx -= .12 * k; p.hrx -= .02 * k; c.noInh = t > .55;
    L(p, lerp(.2, .27, k), lerp(-.3, -.3, k), lerp(.1, .02, k)); const pu = t % 3 < 1.4 ? 1 : 0; R(p, lerp(.2, .2, k), pu ? .3 : -.08, pu ? .1 : .26); if (pu) p.Ro = .4; p.fLx += .07 * k; p.fRx -= .07 * k;
    if (t > .55 && !c.f1) { c.f1 = 1; c.spray('#18b06b', 3, 2.4, .2); c.kick('sq', 4); } if (t > .5 && t % 2.4 < .03) c.emote('spark', 1.6);
  },
  dance(p, c, t) { A.dance(p, c, t); const a = t * 6.1, u = sin(a / 2) > 0; L(p, u ? .34 : .14, u ? .33 : -.2, .16); R(p, u ? .14 : .34, u ? -.2 : .33, .16); c.finger = 1; p.px *= 1.5; p.prz *= 1.5; c.face2 = 'happyface'; },
  wave: A.wave, jump: A.jump, stomp: A.stomp, sip: A.sip, impatient: A.impatient,
};
export const ANIMS = { customer: A, bank: B };
export const LIE = new Set(['hammock', 'snore', 'phone']), STAND = new Set(['work', 'awake', 'dance', 'jump', 'stomp', 'impatient']), LOOPS = new Set(['wai', 'impatient', 'dance', 'film', 'hammock', 'snore', 'phone', 'work', 'awake', 'sit', 'sleep', 'tail', 'stare']);

/* -------------------------------------------------------------- the cat */
export const CKEYS = ['hy', 'hz', 'hrx', 'hrz', 'cx', 'cy', 'cz', 'crx', 'crz', 'nx', 'ny', 'nz', 'nrx', 'nry', 'nrz', 'Lx', 'Ly', 'Lz', 'Rx', 'Ry', 'Rz', 't1', 't2', 't3', 't4', 't5', 'u1', 'u2', 'u3', 'u4', 'u5', 'er', 'sq'];
const tail = (p, side, up, curl) => { for (let i = 1; i < 6; i++) { p['t' + i] = side * (i === 1 ? 1.2 : 1) + (curl ? curl(i) : 0); p['u' + i] = Array.isArray(up) ? up[i - 1] : up; } };
export const CAT = {
  base(p, c, t) { for (const k of CKEYS) p[k] = 0; p.sq = sin(t * 1.9) * .012; p.nry = c.glance * .45; p.nrz = sin(t * .6) * .05; const f = sin(t * 1.1) > .8 ? sin(t * 12) * .5 : 0; tail(p, -.5, [0, 0, .12, .35, .5], i => i > 3 ? f * .5 + sin(t * 1.6 - i) * .12 : 0); p.er = (t * .37 % 1) < .04 ? .5 : 0; },
  sit(p, c, t) { const q = t % 13; if (q > 9 && q < 12) { const k = ss(9, 9.3, q) * ss(12, 11.7, q); p.Rx = .035 * k; p.Ry = (.235 + sin(t * 11) * .022) * k; p.Rz = (.1 + sin(t * 11) * .01) * k; p.nrx += (.3 + sin(t * 11) * .12) * k; p.nry = -.15 * k; p.nrz = -.15 * k; if (k > .5) c.face2 = 'sleep'; } }, // washes a paw
  sleep(p, c, t) { const b = sin(t * 1.3); p.cy = -.105; p.cz = .05; p.hy = -.012; p.crx = .1; p.ny = -.045; p.nz = .035; p.nrx = .22; p.nrz = .32; p.nry = -.1; p.Lz = .06; p.Rz = .05; p.Lx = -.01; p.Ly = .01; p.Ry = .01; p.sq = b * .035; tail(p, -.62, 0); c.face2 = 'sleep'; if (t % 4 < .03) c.emote('zzz', 2.4, .7); p.er = t % 5 < .15 ? .6 : 0; },
  tail(p, c, t) { tail(p, -.2, [.75, .35, .1, -.2, -.35], i => sin(t * 7.5 - i * .75) * .26); p.nrz = .1; p.nrx = -.04; p.er = -.35; if (c.mood === 'neutral') c.face2 = 'annoyed'; },
  stare(p, c, t) { const k = ss(0, 1.6, t); p.nrz = .42 * sin(min(t, 8) * .5) * k; p.nrx = .05 * k; p.nz = .03 * k; p.cz = .02 * k; p.nry = 0; tail(p, -.55, [0, 0, 0, .1, .5 + sin(t * 2) * .3]); c.face2 = 'stare'; },
  knock(p, c, t) { // eye contact is maintained throughout
    if (t > 4.4) return false; c.face2 = t > 2.6 && t < 3.6 ? null : 'stare'; const tap = t > .7 && t < 2 ? max(0, sin((t - .7) * 14.5)) : 0, sh = ss(2.15, 2.4, t) * ss(3.1, 2.8, t), reach = ss(.4, .65, t) * ss(3.2, 2.9, t);
    p.Rx = -.02 * reach; p.Ry = .085 * reach + (1 - tap) * .02 * reach - sh * .02; p.Rz = (.075 + tap * .035 + sh * .16) * reach; p.cz = .03 * reach + sh * .035; p.crz = -.05 * reach; p.nrz = -.18 * reach; p.nrx = t > 2.5 && t < 3.3 ? .45 : 0; p.nry = t > 2.5 && t < 3.3 ? -.25 : 0;
    const x = c.cup; x.s = t < 4.3 ? min(1, t * 5) : 0; x.x = -.07; x.y = 0; x.z = .29 + floor(clamp((t - .7) / .433, 0, 3)) * .016 + sh * .07; x.r = tap * .13; if (t > 2.3) { const f = t - 2.3; x.z = .345 + min(f * 1.1, .6); x.y = f < .12 ? 0 : -4.9 * (f - .12) ** 2; x.r = f * 7; if (x.y < -.95) x.s = 0; } if (t > 2.9) x.s = 0; tail(p, -.45, [0, 0, .1, .3, .5], i => sin(t * 5 - i) * .16);
  },
  stretch(p, c, t) { if (t > 3) return false; const k = ss(0, .5, t) * ss(3, 2.5, t), y = ss(.7, 1, t) * ss(2.3, 2, t); p.cy = -.11 * k; p.cz = .09 * k; p.hy = .09 * k; p.crx = .12 * k; p.Lz = .16 * k; p.Rz = .16 * k; p.Lx = .02 * k; p.Rx = -.02 * k; p.nrx = -.35 * y - .1 * k; p.ny = -.02 * k; p.sq = sin(t * 40) * .006 * k; tail(p, 0, k > .4 ? [1.0, .4, .1, -.3, -.5] : 0); if (y > .3) { c.face2 = 'sleep'; c.yawn = 3; } },
};
