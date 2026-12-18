// Who they are: silhouettes, hair, outfits, props, colour variants.
import { T, P, Builder, headShell, facePatch, headZ, chain, ss, lerp, clamp } from './characters-kit.js';
const V = (a, v) => a[v % a.length];
const SKIN = ['#f2bf94', '#dd9f6e', '#c58657', '#f7d0ac', '#ae7046'];
const dark = (hex, k = .8) => '#' + new T.Color(hex).multiplyScalar(k * k).getHexString();
const HOLD = () => new T.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, -.055, .012); // prop space (y up, z to viewer) -> fist

function sample(prof) { const cv = new T.CatmullRomCurve3(prof.map(p => new T.Vector3(p[1], p[0], p[2] || 0)), false, 'centripetal').getPoints(80); return y => { for (let i = 1; i < cv.length; i++) if (cv[i].y >= y) { const a = cv[i - 1], b = cv[i], t = clamp((y - a.y) / (b.y - a.y || 1)); return [lerp(a.x, b.x, t), lerp(a.z, b.z, t)]; } return [cv.at(-1).x, cv.at(-1).z]; }; }

/* Body plan shared by every human. Returns a builder + helpers. */
function human(s) {
  s = { pel: .46, chest: .62, sh: .895, neck: .955, sw: .185, al: .205, hip: .085, leg: .205, zr: .8, armR: [.05, .046, .038], legR: [.078, .066, .052], H: {}, ...s };
  const H = s.H = { a: .295, b: .27, c: .265, ...s.H }, up = s.pel - .46;
  const prof = (s.prof || [[.385, .03], [.4, .115], [.46, .16], [.56, .158], [.68, .158], [.8, .172], [.88, .145], [.93, .07], [.97, .045]]).map(p => [p[0] + up, p[1], p[2] || 0]);
  const bones = { root: [null, 0, 0, 0], pelvis: ['root', 0, s.pel, 0], chest: ['pelvis', 0, s.chest + up, 0], head: ['chest', 0, s.neck + up, 0] };
  const sy = s.sh + up, hy = s.pel - .03, hcY = H.b * .93, HC = [0, hcY, .012];
  for (const [k, q] of [['L', 1], ['R', -1]]) Object.assign(bones, { ['ar' + k]: ['chest', q * s.sw, sy, 0], ['fo' + k]: ['ar' + k, q * s.sw, sy - s.al, 0], ['ha' + k]: ['fo' + k, q * s.sw, sy - s.al * 2, 0], ['th' + k]: ['pelvis', q * s.hip, hy, 0], ['sn' + k]: ['th' + k, q * s.hip, hy - s.leg, 0], ['ft' + k]: ['sn' + k, q * s.hip, hy - s.leg * 2, 0] });
  const hb = bones.head; for (const [n, d] of Object.entries(s.extra || {})) bones[n] = d[4] === 'h' ? [d[0], d[1], hb[2] + hcY + d[2], hb[3] + .012 + d[3]] : [d[0], d[1], d[2] + up, d[3]];
  const b = new Builder(bones), at = sample(prof), bw = (x, y) => ['pelvis', 'chest', ss(s.pel + .04, s.chest + up + .1, y)];
  const M = { s, H, b, at, up, HC, bones, bw, jig: s.jig || [], patchFace: null };
  const skin = s.skin, skinD = dark(skin, .9);
  M.hd = (geo, p, o = {}) => b.add(geo, o.bone || 'head', { ...o, p: [p[0], p[1] + HC[1], p[2] + HC[2]] });
  M.onHead = (geo, p, o = {}) => { const d = bones[o.bone], h = bones.head; return b.add(geo, null, { ...o, w: o.w || (() => [o.bone, o.bone, 0]), abs: true, p: [p[0], p[1] + HC[1] + h[2], p[2] + HC[2] + h[3]] }); };
  M.torso = (y0, y1, k, o = {}) => { const f = [], n = 14; if (o.cap !== false) f.push([y0 + up - .001, at(y0 + up)[0] * k * .82, at(y0 + up)[1]]); for (let i = 0; i <= n; i++) { const y = up + lerp(y0, y1, i / n), r = at(y); f.push([y, r[0] * (typeof k === 'function' ? k(y - up) : k) + (o.add || 0), r[1]]); } for (const back of o.front ? [false] : [false, true]) b.add(P.lathe(f, s.zr, back, o.seg || 12, o.rows || 11, o.arc), null, { abs: true, w: bw, c: o.c, cell: back ? o.backCell ?? o.cell : o.cell, g: o.g }); };
  // hips + torso
  if (!s.noHips) M.torso(.385, .62, 1, { c: s.pants, cap: false });
  M.torso(s.hem ?? .5, .965, 1.07, { c: s.shirt, cell: s.cell, backCell: s.backCell, seg: s.seg, rows: s.rows });
  b.add(P.cyl(.052, .06, 14), 'head', { p: [0, -.005, 0], s: [1, .09, 1], c: skinD });
  // head
  b.add(headShell(H), 'head', { p: HC, c: (x, y, z) => skin });
  if (!s.noEars) for (const q of [-1, 1]) { M.hd(P.sph(12, 10), [q * (H.a + .022), -.035, -.01], { s: [.032, .058, .042], r: [0, q * .5, 0], c: skin }); M.hd(P.sph(8, 8), [q * (H.a + .04), -.035, .012], { s: [.014, .034, .022], r: [0, q * .5, 0], c: skinD }); }
  const ns = s.nose || [.032, .026, .03]; M.hd(P.sph(12, 10), [0, -.048, headZ(H, 0, -.048) + .006], { s: ns, c: s.noseC || dark(skin, .93) });
  // limbs
  for (const [k, q] of [['L', 1], ['R', -1]]) {
    const x = q * s.sw, w = (X, Y) => ['ar' + k, 'fo' + k, ss(sy - s.al + .045, sy - s.al - .045, Y)];
    b.add(P.tube([[x - q * .03, sy + .012, 0], [x, sy - .02, 0], [x, sy - s.al, 0], [x, sy - s.al * 2 - .02, 0]], s.armR, 9, 9), null, { abs: true, w, c: s.armC || skin });
    const sl = s.sleeve ?? .5; if (sl) { const r = s.armR, e = sy - s.al * 2 * sl; b.add(P.tube([[x - q * .05, sy + .02, 0], [x, sy - .015, 0], [x, (sy + e) / 2, 0], [x, e, 0]], [r[0] * 1.15, r[0] * 1.22, r[1] * (s.puff || 1.26), r[1] * (s.puff || 1.32)], 10, 10), null, { abs: true, w, c: s.sleeveC || s.shirt, cell: s.sleeveCell }); }
    // hand: palm, three fingers, thumb
    const hc = s.handC || skin, hs = s.hand || 1;
    b.add(P.sph(12, 10), 'ha' + k, { p: [0, -.042 * hs, 0], s: [.03 * hs, .048 * hs, .043 * hs], c: hc });
    for (let i = -1; i < 2; i++) { if (s.fingerBone && k === 'R') { if (i < 1) b.add(P.sph(8, 7), 'haR', { p: [.016, -.08 * hs, i * .026 * hs + .004], s: [.024, .02, .017], c: hc }); continue; } b.add(P.tube([[0, -.07 * hs, i * .025 * hs], [-q * .004, -.1 * hs, i * .027 * hs], [-q * .016, -.122 * hs, i * .025 * hs]], [.0155 * hs, .0155 * hs, .013 * hs], 3, 6), 'ha' + k, { c: hc }); }
    b.add(P.tube([[-q * .008, -.028 * hs, .034 * hs], [-q * .016, -.05 * hs, .058 * hs], [-q * .02, -.074 * hs, .064 * hs]], [.017 * hs, .016 * hs, .013 * hs], 4, 7), 'ha' + k, { c: hc });
    // leg + foot
    if (s.noLegs) continue;
    const lx = q * s.hip, kn = hy - s.leg, an = hy - s.leg * 2, lw = (X, Y) => Y > kn + .06 && Y > s.pel - .02 ? ['pelvis', 'th' + k, .85] : ['th' + k, 'sn' + k, ss(kn + .05, kn - .05, Y)];
    b.add(P.tube([[lx, hy + .03, 0], [lx, kn, .004], [lx, an - .01, 0]], s.legR, 8, 9), null, { abs: true, w: lw, c: s.legC || s.pants });
    if (s.shorts) { const r = s.legR; b.add(P.tube([[lx, hy + .03, 0], [lx, hy - s.leg * s.shorts, 0], [lx, hy - s.leg * 2 * s.shorts, 0]], [r[0] * 1.16, r[0] * 1.25, r[1] * (s.flare || 1.5)], 9, 12), null, { abs: true, w: lw, c: s.pants, cell: s.pantsCell }); }
    if (s.flip) { b.add(P.sph(12, 10), 'ft' + k, { p: [0, -.012, .045], s: [.042, .03, .085], c: skin }); for (let i = 0; i < 4; i++) b.add(P.sph(7, 6), 'ft' + k, { p: [q * (i * .019 - .03), -.014, .122 - i * .007], s: i ? .0135 : .019, c: skin }); b.add(P.sph(14, 8), 'ft' + k, { p: [0, -.042, .042], s: [.056, .012, .105], c: s.flip }); for (const e of [-1, 1]) b.add(P.tube([[e * .042, -.03, .02], [e * .03, .012, .055], [0, .012, .1]], [.008, .009, .007], 5, 6), 'ft' + k, { c: s.strap || '#ffe14d' }); }
    else { b.add(P.sph(14, 10), 'ft' + k, { p: [0, -.008, .035], s: [.056, .045, .098], c: s.shoe || '#3b2440' }); b.add(P.sph(14, 8), 'ft' + k, { p: [0, -.034, .036], s: [.06, .018, .104], c: s.sole || '#fff6e6' }); }
  }
  return M;
}
const done = (M, face, o = {}) => ({ geo: M.b.build(), names: M.b.names, defs: M.bones, rig: M.s, H: M.H, up: M.up, HC: M.HC, faceGeo: facePatch(M.H, M.HC[1], M.HC[2]), face: { skin: M.s.skin, lidc: dark(M.s.skin, .88), ...face }, jig: M.jig, scale: 1.09, top: M.H.b * 2 + .1, ...o });

/* ---- hair tools */
// scalp hair: y0 gives the hairline per direction
const scalp = (M, col, o = {}) => { const f = o.f ?? .5, sd = o.side ?? -.12, bk = o.back ?? -.75, th = o.th ?? 1.1; M.b.add(headShell(M.H, d => { const part = (o.part || 0), a = d.z > 0 ? lerp(sd, f + part * d.x, ss(.15, .62, d.z)) : lerp(sd, bk, ss(0, .6, -d.z)); return lerp(.9, th + (o.vol || 0) * ss(0, 1, d.y), ss(a - .05, a + .05, d.y)); }, 38, 24), 'head', { p: M.HC, c: typeof col === 'function' ? col : (x, y, z) => col }); };
const lock = (M, pts, r, col, o = {}) => M.hd(P.tube(pts, r, o.n || 6, o.rs || 7, o.flat || 1), [0, 0, 0], { c: col, ...o });
const bangs = (M, col, n, o = {}) => { for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, x = u * (o.w || .2), e = o.y ?? .12, dx = (o.sweep || 0) * .07, z = y => headZ(M.H, clamp(x, -.26, .26), y); const ty = e + (o.arc || .02) * -Math.abs(u) + ((i * 7) % 3 - 1) * (o.jag ?? .012); lock(M, [[x * .55, .262, z(.2) * .35 + .02], [x * .9, .225, z(.215) + .035], [x + dx * .4, (ty + .21) / 2, z(.16) + .032], [x + dx, ty, z(ty) + .016]], [.03, .046, .042, .008], col, { flat: .5 }); } };

const TYPES = {
  auntie(v) {
    const skin = V([SKIN[1], SKIN[0], SKIN[2], SKIN[3]], v), shirt = V(['#ffd1dd', '#c9f1e4', '#ffe08a', '#d9ccff'], v), hair = V(['#3a1c33', '#5a2530', '#2c1d3d', '#6b3a2a'], v), vis = V(['#12b48c', '#ff4f8b', '#7c4dff', '#ff8a1f'], v);
    const M = human({ skin, shirt, cell: 'floral', backCell: 'floral', sleeveC: shirt, sleeveCell: 'floral', sleeve: .52, puff: 1.5, pants: V(['#5a3a8c', '#0e6f77', '#a33a5c', '#2f4a8c'], v), shoe: '#e8467c', zr: .9, sw: .215, hem: .47,
      prof: [[.385, .05], [.4, .14], [.46, .205], [.56, .225], [.68, .212], [.8, .205], [.88, .168], [.93, .08], [.97, .05]], H: { cheek: .12 }, armR: [.06, .054, .042],
      extra: { board: ['chest', 0, .72, .2], erL: ['head', .315, -.1, 0, 'h'], erR: ['head', -.315, -.1, 0, 'h'] }, jig: [['erL', 1.5], ['erR', 1.5], ['board', .25]] });
    const { b } = M; scalp(M, hair, { f: .6, side: .05, th: 1.06 });
    for (let i = 0; i < 46; i++) { const y = 1 - i / 45 * 1.45, a = i * 2.4, r = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.sin(a) * r, x = Math.cos(a) * r; if (z > .45 && y < .62) continue; if (z > .1 && y < .1) continue; M.hd(P.sph(8, 6), [x * .3, y * .27 + .035, z * .27 - .02], { s: .075 + (i * 13 % 7) * .004, c: i % 3 ? hair : dark(hair, 1.25) }); }
    // sun visor, gold earrings
    M.hd(P.tor(.11, 8, 30), [0, .178, 0], { r: [1.5, 0, 0], s: [.315, .3, .34], c: vis }); M.hd(P.sph(22, 10), [0, .196, .29], { s: [.27, .016, .18], r: [-.16, 0, 0], c: (x, y, z) => z > .72 ? '#ffffff' : vis });
    for (const k of ['L', 'R']) { const q = k === 'L' ? 1 : -1; M.onHead(P.tor(.2, 6, 14), [q * .318, -.125, .01], { s: .034, r: [0, 1.1 * q, 0], c: '#ffc93c', bone: 'er' + k, g: .25 }); }
    // lottery board on a neck strap, tickets facing the player
    const pre = new T.Matrix4().makeRotationX(-.62).setPosition(0, .04, .115);
    b.add(P.box(.54, .3, .03, .012), 'board', { pre, c: '#b9763a' }); b.add(P.plane(), 'board', { pre, p: [0, 0, .0165], s: [.51, .275, 1], cell: 'lottery', g: .18 });
    b.add(P.box(.54, .035, .06, .01), 'board', { pre, p: [0, -.15, .012], c: '#8f5524' });
    for (const q of [-1, 1]) b.add(P.tube([[q * .07, .955, -.06], [q * .12, .9, .12], [q * .2, .84, .24]], [.011, .011, .011], 8, 6), null, { abs: true, c: '#ff5a3c', w: () => ['chest', 'chest', 0] });
    b.add(P.tor(.16, 6, 24), 'chest', { p: [0, .3, .015], r: [1.75, 0, 0], s: [.1, .085, .1], c: '#ffc93c', g: .25 });
    return done(M, { lips: V(['#e0245e', '#c2185b', '#e8471c', '#a3195b'], v), iris: '#5a2f1a', bw: 10, brow: hair, by: -8, shadow: 'rgba(60,190,190,.4)', mouth: 'smile', mole: 1, blush: 'rgba(255,70,110,1)' }, { grip: 'board' });
  },
  moto(v) {
    const skin = V([SKIN[2], SKIN[1], SKIN[4], SKIN[0]], v), hc = V(['#e8372c', '#1f9d8b', '#f5b921', '#5b3fd1'], v), shirt = V(['#3f4e7a', '#7a3550', '#3d6b55', '#5c5470'], v);
    const M = human({ skin, shirt: '#ff7a1a', cell: 'vest', backCell: 'vest', sleeve: .93, sleeveC: shirt, pants: '#34507a', shoe: '#57342a', sw: .205, noEars: true,
      prof: [[.385, .04], [.4, .125], [.46, .17], [.56, .172], [.68, .18], [.8, .2], [.88, .168], [.93, .08], [.97, .05]], H: { cheek: .05, a: .285 }, armR: [.056, .05, .04],
      extra: { tw: ['chest', .1, .86, .14] }, jig: [['tw', 1]] });
    const { b, H } = M;
    M.hd(headShell(H, d => { const open = ss(.3, .4, d.z) * ss(.5, .42, d.y), low = ss(-.66, -.55, d.y); return lerp(.88, 1.2, (1 - open) * low); }, 42, 26), [0, .012, -.012], { c: (x) => Math.abs(x) < .04 ? '#fff6e0' : Math.abs(x) < .062 ? '#2a1228' : hc });
    M.hd(P.sph(22, 10), [0, .165, .3], { s: [.235, .022, .14], r: [.12, 0, 0], c: dark(hc, .8) });
    // goggles pushed up on the helmet
    M.hd(P.tor(.1, 8, 34), [0, .222, -.01], { r: [1.36, 0, 0], s: [.268, .275, .26], c: '#2a1a30' });
    for (const q of [-1, 1]) { M.hd(P.sph(16, 12), [q * .085, .272, .268], { s: [.083, .062, .045], r: [-.45, q * .25, 0], c: '#2a1a30' }); M.hd(P.sph(14, 10), [q * .085, .28, .29], { s: [.064, .045, .038], r: [-.45, q * .25, 0], c: (x, y) => y > .2 ? '#fff' : '#59d8ff', g: .35 }); }
    for (const q of [-1, 1]) lock(M, [[q * .29, -.12, .05], [q * .24, -.235, .09], [q * .06, -.285, .12]], [.012, .012, .012], '#2a1a30');
    b.add(P.tube([[-.12, .93, -.03], [-.105, .935, .1], [0, .9, .145], [.105, .935, .1], [.12, .93, -.03]], [.034, .04, .04, .04, .034], 14, 8), null, { abs: true, w: () => ['chest', 'chest', 0], c: (x, y, z, u, t) => (t * 12 | 0) % 2 ? '#e8f4ff' : '#4d8fe0' });
    b.add(P.tube([[.06, .92, .14], [.09, .84, .19], [.095, .74, .195]], [.032, .036, .04], 8, 8, .6), null, { abs: true, w: (x, y, z, t) => ['chest', 'tw', ss(0, .5, t)], c: (x, y, z, u, t) => (t * 6 | 0) % 2 ? '#e8f4ff' : '#4d8fe0' });
    return done(M, { tache: v % 2 ? null : '#2b1a24', stubble: v % 2, iris: '#4a2c18', bw: 22, mouth: 'smirk', ba: .12, lid: .16 }, { top: .66 });
  },
  influencer(v) {
    const skin = V([SKIN[3], SKIN[0], SKIN[1], SKIN[3]], v), hair = V(['#ff8fc0', '#8d6bff', '#ffd27a', '#46d3c8'], v), hair2 = V(['#b455ff', '#46c8ff', '#ff8a70', '#4c7dff'], v), buns = v % 2;
    const M = human({ skin, shirt: V(['#7df0dc', '#ff8fb8', '#ffffff', '#c3b1ff'], v), cell: 'star', backCell: 'white', sleeve: .3, puff: 1.7, pants: V(['#ff7fa8', '#3f3f86', '#b9f0ff', '#ffd23e'], v), shoe: '#ffffff', sole: '#ff7fa8', hem: .62, shorts: .55, legC: skin, flare: 1.7,
      prof: [[.385, .03], [.4, .12], [.46, .158], [.56, .13], [.68, .135], [.8, .158], [.88, .132], [.93, .065], [.97, .042]], sw: .172, armR: [.044, .04, .033], H: { cheek: .09 },
      extra: { h1L: ['head', .25, -.02, -.06, 'h'], h2L: ['h1L', .29, -.24, -.06, 'h'], h3L: ['h2L', .28, -.44, -.04, 'h'], h1R: ['head', -.25, -.02, -.06, 'h'], h2R: ['h1R', -.29, -.24, -.06, 'h'], h3R: ['h2R', -.28, -.44, -.04, 'h'], erL: ['head', .31, -.1, .03, 'h'], erR: ['head', -.31, -.1, .03, 'h'] }, jig: [['h1L', .25], ['h2L', .6], ['h3L', .9], ['h1R', .25], ['h2R', .6], ['h3R', .9], ['erL', 1.6], ['erR', 1.6]] });
    const { b } = M, mix = t => '#' + new T.Color(hair).lerp(new T.Color(hair2), ss(.2, 1, t)).getHexString();
    M.torso(.5, .64, 1.0, { c: skin, cap: false });
    scalp(M, hair, { f: .52, side: -.3, back: -.85, th: 1.13, vol: .03, part: .18 });
    bangs(M, hair, 6, { y: .135, sweep: 1, w: .2, arc: .06 });
    for (const [k, q] of [['L', 1], ['R', -1]]) {
      if (buns) { for (const [p, s] of [[[q * .21, .29, -.02], .115], [[q * .235, .35, -.01], .075]]) M.hd(P.sph(16, 12), p, { s, c: s > .1 ? hair : hair2 }); M.hd(P.tor(.22, 6, 18), [q * .18, .225, 0], { s: .075, r: [1.2, q * .6, 0], c: '#ffe14d' }); lock(M, [[q * .26, .08, .12], [q * .315, -.1, .12], [q * .29, -.27, .12]], [.03, .034, .008], mix(.3)); }
      else M.onHead(P.tube([[q * .2, .1, -.05], [q * .31, -.06, .0], [q * .27, -.2, .03], [q * .34, -.32, .02], [q * .27, -.44, .05], [q * .31, -.54, .03]], [.08, .095, .085, .085, .06, .012], 20, 10), [0, 0, 0], { bone: 'h1' + k, w: (x, y, z, t) => t < .3 ? ['head', 'h1' + k, t / .3] : chain(['h1' + k, 'h2' + k, 'h3' + k])(x, y, z, (t - .3) / .7), c: (x, y, z, u, t) => mix(t) });
      M.onHead(P.tor(.13, 6, 20), [q * .318, -.165, .05], { bone: 'er' + k, s: .052, r: [0, .5 * q, 0], c: '#ffd23e', g: .4 });
    }
    if (!buns) for (const x of [-.12, 0, .12]) lock(M, [[x, .1, -.24], [x * 1.3, -.15, -.29], [x * 1.4, -.42, -.2]], [.09, .1, .02], mix(.4));
    M.hd(P.sph(8, 6), [.17, .2, .2], { s: .02, c: '#fff', g: .5 }); for (let i = 0; i < 5; i++) M.hd(P.sph(8, 6), [.17 + Math.cos(i * 1.257) * .034, .2 + Math.sin(i * 1.257) * .034, .195], { s: .022, c: '#fff3a8', g: .2 });
    // phone with ring light
    const pre = HOLD(); b.add(P.cyl(.011, .013, 8), 'haR', { pre, p: [0, .03, 0], s: [1, .2, 1], c: '#2a1a30' });
    b.add(P.box(.1, .18, .016, .007), 'haR', { pre, p: [0, .21, 0], c: V(['#ff4f8b', '#46d3c8', '#7c4dff', '#ffd23e'], v) }); b.add(P.plane(), 'haR', { pre, p: [0, .21, -.0095], r: [0, Math.PI, 0], s: [.09, .168, 1], cell: 'screen', g: 1 });
    for (let i = 0; i < 2; i++) b.add(P.disc(12), 'haR', { pre, p: [-.028, .268 - i * .03, .0095], s: .011, c: '#1b1020' }); b.add(P.sph(10, 8), 'haR', { pre, p: [.012, .2, .008], s: [.02, .02, .006], c: '#ffe14d', g: .4 });
    b.add(P.tor(.1, 8, 32), 'haR', { pre, p: [0, .21, 0], s: .145, c: '#fff8ea', g: 1.6 });
    return done(M, { lash: 1, lips: '#ff4f7b', iris: V(['#8a3fd1', '#2f7fd6', '#3c9c6b', '#b0487c'], v), bw: 10, brow: dark(hair2, .6), by: -6, shadow: 'rgba(255,120,210,.42)', es: 1.06, mouth: 'big' }, { handR: 'phone', top: buns ? .78 : .62 });
  },
  tourist(v) {
    const pale = V(['#ffd9c2', '#fbd0b0', '#ffe0cc', '#e9b48c'], v), skin = V(['#f58a72', '#f2805f', '#ff9680', '#d97a55'], v), hair = V(['#f3c65f', '#b5562c', '#6b4226', '#3a2a2a'], v), hat = v % 2 === 0;
    const M = human({ skin, shirt: V(['#fff7e8', '#bdf0e4', '#ffe9a8', '#ffd9e6'], v), cell: 'tank', backCell: 'white', sleeve: 0, pants: V(['#d8452e', '#2d55c4', '#0e8f77', '#7a3fb0'], v), pantsCell: 'elepants', shorts: .92, flare: 2.1, legC: skin, flip: '#3a6fd8', hem: .5, zr: .86, sw: .2,
      prof: [[.385, .04], [.4, .13], [.46, .175], [.56, .185], [.68, .175], [.8, .185], [.88, .15], [.93, .075], [.97, .048]], nose: [.042, .035, .042], noseC: '#f0523f', H: { a: .28, b: .28, cheek: .04 },
      extra: { cam: ['chest', 0, .72, .17], ch: ['head', 0, -.27, .1, 'h'] }, jig: [['cam', .5], ['ch', 1.2]] });
    const { b } = M; scalp(M, hair, { f: .56, side: -.2, back: -.6, th: 1.09 });
    if (hat) { // woven hat with a wide floppy brim
      M.hd(P.sph(26, 14), [0, .15, -.01], { s: [.31, .2, .29], c: (x, y) => Math.abs(y - .12) < .16 ? '#e8471c' : (y * 14 | 0) % 2 ? '#f2cf7a' : '#e6bb5e' });
      M.hd(P.lathe([[0, .25], [.005, .33], [.022, .42], [.045, .475], [.054, .465], [.034, .4], [.02, .3]], 1, false, 22, 12), [0, .155, 0], { r: [.06, 0, 0], c: (x, y, z) => (Math.hypot(x, z) * 34 | 0) % 2 ? '#f2cf7a' : '#e2b455' }); M.hd(P.lathe([[0, .25], [.005, .33], [.022, .42], [.045, .475], [.054, .465], [.034, .4], [.02, .3]], 1, true, 22, 12), [0, .155, 0], { r: [.06, 0, 0], c: (x, y, z) => (Math.hypot(x, z) * 34 | 0) % 2 ? '#f2cf7a' : '#e2b455' });
      bangs(M, hair, 5, { y: .14, w: .15, sweep: -.4 });
    } else { // messy quiff and shades on top
      for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; lock(M, [[Math.sin(a) * .17, .2, .05], [Math.sin(a) * .22, .3, .1], [Math.sin(a) * .24 + .03, .34 + (i % 3) * .03, .2 - (i % 2) * .05]], [.06, .05, .008], i % 2 ? hair : dark(hair, 1.15)); }
      for (const q of [-1, 1]) { M.hd(P.sph(16, 12), [q * .1, .235, .235], { s: [.088, .062, .03], r: [-.6, q * .25, 0], c: (x, y) => y > .35 ? '#8d6bff' : '#1b1030', g: .12 }); lock(M, [[q * .17, .24, .2], [q * .28, .16, .08], [q * .3, .06, -.02]], [.011, .011, .011], '#ff5c9a'); } lock(M, [[-.04, .245, .255], [.04, .245, .255]], [.013, .013], '#ff5c9a', { n: 2 });
    }
    // camera + backpack
    for (const q of [-1, 1]) { b.add(P.tube([[q * .06, .96, -.05], [q * .115, .9, .1], [q * .06, .78, .19]], [.01, .01, .01], 8, 6), null, { abs: true, c: '#ffd23e', w: (x, y, z, t) => ['chest', 'cam', t] }); b.add(P.tube([[q * .14, .93, -.12], [q * .155, .925, .03], [q * .15, .8, .155], [q * .165, .6, .1]], [.024, .026, .026, .02], 12, 8, .6), null, { abs: true, w: () => ['chest', 'chest', 0], c: '#2f9e8f' }); }
    b.add(P.box(.17, .11, .07, .02), 'cam', { p: [0, .02, .04], c: '#33263f' }); b.add(P.cyl(1, 1, 18), 'cam', { p: [0, .018, .09], r: [1.571, 0, 0], s: [.042, .06, .042], c: '#1b1020' }); b.add(P.sph(12, 10), 'cam', { p: [0, .018, .115], s: [.031, .031, .012], c: '#6fd0ff', g: .4 }); b.add(P.box(.05, .025, .04, .008), 'cam', { p: [.04, .085, .04], c: '#ff5c3c' });
    b.add(P.box(.34, .4, .18, .07), 'chest', { p: [0, .12, -.24], c: V(['#2f9e8f', '#ff7a1a', '#5b3fd1', '#e0245e'], v) }); b.add(P.cyl(1, 1, 14), 'chest', { p: [0, .36, -.24], r: [0, 0, 1.571], s: [.06, .36, .06], c: '#ffe14d' });
    return done(M, { sunburn: 1, pale, iris: V(['#3f93d9', '#3c9c6b', '#6b4226', '#3a7fb0'], v), brow: dark(hair, .85), freckles: v === 1, mouth: 'big' }, { top: hat ? .68 : .72 });
  },
  office(v) {
    const skin = V([SKIN[3], SKIN[1], SKIN[0], SKIN[2]], v), hair = V(['#2a1b2c', '#3b2430', '#241a38', '#4a2f2a'], v), pony = v % 2, tie = V(['#d6304a', '#2f9e8f', '#7a4fd1', '#f08a24'], v);
    const M = human({ skin, shirt: V(['#f4f7ff', '#cfe4ff', '#ffe3ea', '#e9e4ff'], v), cell: 'white', sleeve: .6, puff: 1.4, pants: V(['#3a3f5c', '#51405e', '#2f4a55', '#4a3a3a'], v), shoe: '#1e1422', sole: '#1e1422', hem: .47,
      extra: { id: ['chest', 0, .74, .165], tie: ['chest', .0, .84, .155], p1: ['head', 0, .02, -.29, 'h'], p2: ['p1', 0, -.15, -.36, 'h'] }, jig: [['id', .9], ['tie', .5], ['p1', .5], ['p2', 1]], H: { cheek: .03, a: .28 } });
    const { b } = M; scalp(M, hair, { f: .5, side: -.22, back: -.7, th: 1.1, vol: .05, part: -.2 });
    bangs(M, hair, pony ? 5 : 7, { y: .1, sweep: pony ? -.9 : .5, jag: .03, w: .21 });
    // exhausted flyaway hairs
    for (let i = 0; i < (pony ? 4 : 8); i++) { const a = i * 2.1; lock(M, [[Math.sin(a) * .09, .255, Math.cos(a) * .07 - .04], [Math.sin(a) * .13, .33, Math.cos(a) * .1 - .05], [Math.sin(a) * .2, .35 + (i % 3) * .025, Math.cos(a) * .13 - .04]], [.035, .02, .004], hair, { n: 6, rs: 6 }); }
    if (pony) { M.hd(P.tor(.35, 6, 14), [0, .02, -.31], { s: .04, r: [.3, 0, 0], c: '#ff7fa8' }); M.onHead(P.tube([[0, .03, -.28], [0, 0, -.37], [0, -.16, -.39], [.02, -.34, -.33]], [.05, .075, .07, .01], 12, 9), [0, 0, 0], { bone: 'p1', w: (x, y, z, t) => chain(['p1', 'p2'])(x, y, z, t * 1.4), c: hair }); }
    // glasses sliding down
    for (const q of [-1, 1]) { M.hd(P.tor(.1, 6, 26), [q * .096, .0, headZ(M.H, .1, 0) + .026], { s: [.074, .068, .074], r: [.06, q * .22, 0], c: V(['#2a1a30', '#b0472c', '#2a1a30', '#3c5a8c'], v) }); lock(M, [[q * .168, .01, headZ(M.H, .17, 0) + .012], [q * .28, .0, .06], [q * .3, -.01, -.02]], [.008, .008, .008], '#2a1a30'); } lock(M, [[-.026, .004, .283], [0, .012, .288], [.026, .004, .283]], [.008, .008, .008], '#2a1a30', { n: 4 });
    // collar, loosened tie, lanyard + id
    for (const q of [-1, 1]) { b.add(P.box(.085, .06, .02, .009), 'chest', { p: [q * .05, .315, .085], r: [.5, q * .5, q * -.55], c: '#ffffff' }); b.add(P.tube([[q * .07, .95, 0], [q * .085, .88, .14], [q * .01, .765, .175]], [.008, .008, .008], 8, 6), null, { abs: true, c: '#2d6cdf', w: (x, y, z, t) => ['chest', 'id', t] }); }
    b.add(P.box(.055, .05, .036, .013), 'tie', { p: [.012, .035, .012], r: [0, 0, .25], c: tie }); b.add(P.tube([[.01, .02, .016], [.02, -.12, .04], [.04, -.24, .035], [.045, -.27, .03]], [.018, .036, .042, .006], 10, 8, .35), 'tie', { c: (x, y, z, u, t) => (t * 9 | 0) % 2 ? tie : dark(tie, 1.35), w: (x, y, z, t) => ['chest', 'tie', ss(0, .4, t)] });
    b.add(P.box(.1, .13, .01, .004), 'id', { p: [-.015, -.05, .018], c: '#fff' }); b.add(P.plane(), 'id', { p: [-.015, -.05, .024], s: [.092, .122, 1], cell: 'idcard' });
    return done(M, { bags: 1, lid: .4, tilt: -.08, ba: -.16, iris: '#5a3a24', mouth: 'flat', lash: pony }, { top: .66 });
  },
  kid(v) {
    const skin = V([SKIN[1], SKIN[0], SKIN[2], SKIN[3]], v), hair = V(['#2a1822', '#3d2320', '#241a30', '#50301e'], v), gun = V(['#2fd16b', '#ff5c9a', '#33b5ff', '#ffb52e'], v), gog = V(['#ff5a1f', '#33b5ff', '#ffd23e', '#b04dff'], v), tails = v % 2;
    const M = human({ skin, shirt: V(['#4fc4ff', '#ffb0cf', '#a6ec7a', '#ffc86a'], v), cell: 'aloha', backCell: 'aloha', sleeve: .42, puff: 1.6, sleeveCell: 'aloha', pants: V(['#ffd23e', '#4a6fe0', '#ff7a4a', '#3fb58f'], v), shorts: .6, legC: skin, flip: gog, pel: .43, sw: .165, hem: .46, al: .2, armR: [.046, .043, .037],
      H: { a: .33, b: .3, c: .3, cheek: .13, fs: 1.1 }, extra: { t1L: ['head', .32, .12, -.08, 'h'], t2L: ['t1L', .45, .1, -.1, 'h'], t1R: ['head', -.32, .12, -.08, 'h'], t2R: ['t1R', -.45, .1, -.1, 'h'] }, jig: [['t1L', .5], ['t2L', 1.1], ['t1R', .5], ['t2R', 1.1]] });
    const { b } = M; scalp(M, hair, { f: .54, side: -.1, back: -.6, th: 1.08, vol: .03 }); bangs(M, hair, tails ? 7 : 6, { y: .155, w: .2, jag: tails ? .004 : .03, sweep: tails ? 0 : .6 });
    if (tails) for (const [k, q] of [['L', 1], ['R', -1]]) { M.hd(P.sph(10, 8), [q * .33, .13, -.08], { s: .038, c: '#ffd23e' }); M.onHead(P.tube([[q * .31, .12, -.08], [q * .42, .17, -.09], [q * .5, .06, -.09], [q * .5, -.07, -.06]], [.035, .075, .06, .008], 12, 9), [0, 0, 0], { bone: 't1' + k, c: hair, w: (x, y, z, t) => chain(['t1' + k, 't2' + k])(x, y, z, t * 1.3) }); }
    else for (let i = 0; i < 7; i++) { const a = i * .9 - 2.7; lock(M, [[Math.sin(a) * .12, .27, -.02], [Math.sin(a) * .16, .37, 0], [Math.sin(a) * .2 + .03, .41 + (i % 2) * .04, .05]], [.055, .04, .006], hair, { n: 6 }); }
    // swim goggles on the forehead
    M.hd(P.tor(.07, 6, 36), [0, .19, -.01], { r: [1.42, 0, 0], s: [.345, .325, .4], c: gog }); for (const q of [-1, 1]) { M.hd(P.sph(16, 12), [q * .1, .215, .27], { s: [.088, .068, .05], r: [-.35, q * .25, 0], c: gog }); M.hd(P.sph(14, 10), [q * .1, .22, .293], { s: [.066, .048, .04], r: [-.35, q * .25, 0], c: (x, y) => x + y > .75 ? '#fff' : '#8fe9ff', g: .35 }); }
    // super soaker
    const pre = HOLD(); b.add(P.box(.07, .11, .34, .026), 'haR', { pre, p: [0, .085, .08], c: gun }); b.add(P.cyl(1, 1, 12), 'haR', { pre, p: [0, .1, .31], r: [1.571, 0, 0], s: [.022, .14, .022], c: '#ffe14d' }); b.add(P.tor(.35, 6, 14), 'haR', { pre, p: [0, .1, .38], s: .028, c: '#ff5a1f' });
    b.add(P.sph(16, 12), 'haR', { pre, p: [0, .2, .03], s: [.068, .075, .11], c: (x, y) => y > .35 ? '#e6fbff' : '#59c8ff', g: .3 }); b.add(P.cyl(1, 1, 12), 'haR', { pre, p: [0, .02, .18], r: [1.571, 0, 0], s: [.032, .12, .032], c: '#ff5a1f' }); b.add(P.box(.045, .12, .05, .015), 'haR', { pre, p: [0, 0, -.02], r: [.2, 0, 0], c: dark(gun, .8) });
    return done(M, { powder: 1, iris: '#6b3a1c', bw: 13, es: 1.08, p: .8, mouth: 'big', blush: 'rgba(255,110,90,1)' }, { scale: .88, handR: 'gun', top: .72 });
  },
  elephant(v) {
    const suit = V(['#8fa6d8', '#ff9fc2', '#8fd6c6', '#c2a3ec'], v), inn = V(['#ffb6c9', '#fff0d8', '#ffd0dc', '#ffe08a'], v), skin = V([SKIN[0], SKIN[2], SKIN[1], SKIN[3]], v);
    const H = { a: .27, b: .25, c: .25, cheek: .12 };
    const M = human({ skin, shirt: suit, pants: suit, sleeve: 0, armC: suit, handC: suit, shoe: suit, sole: dark(suit, .75), pel: .44, chest: .6, sh: .86, neck: .95, sw: .28, al: .165, hip: .12, leg: .19, zr: .93, hand: 1.25, hem: .4, noEars: true, armR: [.085, .082, .062], legR: [.12, .115, .095], H,
      prof: [[.33, .06], [.36, .2], [.44, .3], [.56, .335], [.7, .315], [.83, .255], [.91, .18], [.96, .12], [.99, .1]],
      extra: { eL: ['head', .31, .06, -.06, 'h'], eL2: ['eL', .5, .04, -.08, 'h'], eR: ['head', -.31, .06, -.06, 'h'], eR2: ['eR', -.5, .04, -.08, 'h'], k1: ['head', 0, .31, .26, 'h'], k2: ['k1', 0, .37, .4, 'h'], k3: ['k2', 0, .48, .45, 'h'], tl: ['pelvis', 0, .56, -.3] }, jig: [['eL', .5], ['eL2', .9], ['eR', .5], ['eR2', .9], ['k1', .3], ['k2', .6], ['k3', .9], ['tl', 1.2]] });
    const { b } = M, HH = { a: .365, b: .36, c: .33, cheek: .06, crown: .02 };
    M.hd(headShell(HH, d => lerp(.7, 1, ss(.775, .7, d.z + Math.max(0, d.y - .1) * .25)), 44, 30), [0, .045, -.045], { c: suit });
    M.hd(P.tor(.11, 8, 36), [0, -.012, .215], { s: [.255, .245, .2], r: [-.05, 0, 0], c: inn });
    for (const [k, q] of [['L', 1], ['R', -1]]) {
      const w = x => ['e' + k, 'e' + k + '2', ss(.36, .52, Math.abs(x))];
      M.onHead(P.sph(20, 14), [q * .47, .06, -.08], { bone: 'e' + k, w, s: [.19, .235, .035], r: [0, q * -.3, q * -.12], c: suit }); M.onHead(P.sph(18, 12), [q * .475, .05, -.055], { bone: 'e' + k, w, s: [.145, .185, .028], r: [0, q * -.3, q * -.12], c: inn });
      M.hd(P.sph(14, 12), [q * .135, .3, .2], { s: [.036, .048, .025], r: [-.5, q * .3, 0], c: '#1b1020' }); M.hd(P.sph(8, 6), [q * .135 - .01, .322, .22], { s: .012, c: '#fff', g: .6 }); M.hd(P.sph(10, 8), [q * .215, .255, .2], { s: [.035, .02, .012], r: [-.3, q * .6, 0], c: '#ff7fa8' });
      for (let i = -1; i < 2; i++) b.add(P.sph(8, 6), 'ft' + k, { p: [i * .04, -.02, .125], s: [.02, .02, .012], c: '#fff6e6' });
    }
    M.onHead(P.tube([[0, .24, .18], [0, .31, .3], [0, .36, .42], [0, .46, .47], [0, .54, .43]], [.085, .075, .06, .05, .058], 20, 12), [0, 0, 0], { bone: 'k1', w: (x, y, z, t) => chain(['head', 'k1', 'k2', 'k3'])(x, y, z, t * 1.05), c: (x, y, z, u, t) => (t * 22 | 0) % 3 === 0 ? dark(suit, .86) : suit });
    M.onHead(P.sph(12, 8), [0, .555, .425], { bone: 'k3', s: [.04, .016, .04], r: [-.5, 0, 0], c: inn });
    M.torso(.42, .82, 1.085, { front: 1, arc: 1.75, c: inn, cap: false }); M.torso(.5, .74, 1.1, { front: 1, arc: 1.3, c: '#ffffff', cell: 'staff', cap: false });
    b.add(P.tube([[0, .52, -.3], [0, .48, -.4], [.03, .42, -.45]], [.02, .016, .03], 8, 7), null, { abs: true, w: (x, y, z, t) => ['pelvis', 'tl', t], c: suit });
    b.add(P.cyl(1, 1, 12), 'pelvis', { p: [.2, .12, -.24], r: [1.2, 0, -.6], s: [.05, .05, .05], c: '#33263f' }); // inflation fan
    return done(M, { iris: '#4a2c18', mouth: 'big', stubble: v === 2 }, { scale: 1.04, top: .86, puffy: 1 });
  },
  student(v) {
    const girl = v % 2 === 0, skin = V([SKIN[0], SKIN[1], SKIN[3], SKIN[2]], v), hair = V(['#231826', '#2e1c22', '#33202c', '#1f1830'], v), rib = V(['#3561d6', '#2c9a6b', '#e0447c', '#ff8a1f'], v);
    const M = human({ skin, shirt: '#fbfcff', cell: 'uniform', backCell: 'white', sleeve: .45, puff: 1.55, pants: girl ? '#22306b' : V(['#22306b', '#8a6236', '#22306b', '#1f1b2e'], v), shoe: '#1b1522', sole: '#1b1522', legC: skin, shorts: girl ? 0 : .6, flare: 1.75, hem: .55, sw: .168, armR: [.044, .041, .034], H: { cheek: .09 },
      extra: { bow: ['chest', 0, .865, .15], sk: ['pelvis', 0, .4, 0], key: ['chest', .2, .62, -.2] }, jig: [['bow', .4], ['sk', .3], ['key', 1.4]] });
    const { b } = M;
    for (const k of ['L', 'R']) b.add(P.cyl(.056, .052, 12), 'ft' + k, { p: [0, .06, 0], s: [1, .08, 1], c: '#ffffff' });
    if (girl) { // pleated skirt, neat bob, ribbon
      for (const back of [false, true]) b.add(P.lathe([[.27, .235], [.28, .262], [.36, .23], [.45, .19], [.54, .165], [.575, .155]], .85, back, 26, 10), null, { abs: true, c: (x, y, z, u) => (u * 26 | 0) % 2 ? '#2b3d85' : '#1c285c', w: (x, y) => ['pelvis', 'sk', ss(.5, .3, y)] });
      scalp(M, hair, { f: .5, side: -.5, back: -.95, th: 1.12, vol: .02 }); bangs(M, hair, 9, { y: .115, w: .215, jag: .003, arc: .03 });
      for (const q of [-1, 1]) { lock(M, [[q * .25, .12, .1], [q * .315, -.04, .1], [q * .315, -.18, .09], [q * .255, -.25, .13]], [.05, .06, .058, .014], hair, { flat: .9 }); lock(M, [[q * .16, .1, -.22], [q * .22, -.1, -.22], [q * .2, -.24, -.18]], [.1, .11, .03], hair); for (const z of [0]) M.hd(P.sph(12, 8), [.2 + q * .052, .215, .13], { s: [.05, .034, .022], r: [0, .6, q * .45], c: rib }); } M.hd(P.sph(8, 6), [.2, .215, .145], { s: .02, c: dark(rib, .8) });
      for (const q of [-1, 1]) { b.add(P.sph(12, 8), 'bow', { p: [q * .045, .01, .0], s: [.048, .03, .018], r: [0, 0, q * .3], c: '#22306b' }); b.add(P.tube([[0, 0, 0], [q * .02, -.05, .02], [q * .035, -.1, .022]], [.012, .018, .02], 5, 7, .5), 'bow', { c: '#22306b' }); } b.add(P.sph(8, 6), 'bow', { p: [0, .008, .012], s: .017, c: '#182453' });
    } else { // brush cut
      M.b.add(headShell(M.H, d => { const a = d.z > 0 ? lerp(.02, .6, ss(.12, .5, d.z)) : lerp(.02, -.5, ss(0, .6, -d.z)); return lerp(.9, 1.045 + .12 * ss(.3, .95, d.y), ss(a - .04, a + .04, d.y)); }, 38, 24), 'head', { p: M.HC, c: (x, y) => y < .12 ? dark(skin, .72) : hair });
      for (let i = 0; i < 24; i++) { const a = i * 2.4, r = Math.sqrt(i / 24) * .19; M.hd(P.cone(6), [Math.cos(a) * r, .305 - r * .22, Math.sin(a) * r + .01], { s: [.032, .07, .032], r: [Math.sin(a) * r * 2, 0, -Math.cos(a) * r * 2], c: hair }); }
      b.add(P.tube([[-.02, .895, .13], [0, .9, .145], [.02, .895, .13]], [.02, .024, .02], 4, 8), null, { abs: true, w: () => ['chest', 'chest', 0], c: '#22306b' });
    }
    b.add(P.box(.33, .37, .17, .06), 'chest', { p: [0, .12, -.225], c: rib }); b.add(P.box(.24, .15, .06, .03), 'chest', { p: [0, .04, -.32], c: dark(rib, .85) });
    for (const q of [-1, 1]) b.add(P.tube([[q * .12, .93, -.12], [q * .13, .925, .03], [q * .135, .8, .14], [q * .155, .62, .08]], [.022, .024, .024, .018], 12, 8, .6), null, { abs: true, w: () => ['chest', 'chest', 0], c: dark(rib, .85) });
    b.add(P.sph(12, 10), 'key', { p: [.0, -.06, .0], s: [.04, .04, .035], c: '#ff9a3c' }); b.add(P.tor(.2, 5, 10), 'key', { s: .02, c: '#ffd23e' });
    return done(M, { iris: '#4a2c20', bw: girl ? 11 : 18, lash: girl && 0, p: .8, es: 1.04 }, { top: .62 });
  },
  grandma(v) {
    const skin = '#f3cfa8', hair = '#eef3f5';
    const M = human({ skin, shirt: '#0fae8c', cell: 'silk', backCell: 'silk', sleeve: .62, puff: 1.35, sleeveC: '#0fae8c', sleeveCell: 'silk', pants: '#0b7f6a', noLegs: true, hem: .5, sw: .172, H: { cheek: .11, a: .285 }, armR: [.044, .04, .034], seg: 24, rows: 26,
      extra: { sk: ['pelvis', 0, .3, 0], sk2: ['sk', 0, .1, 0], gL: ['head', .305, -.1, 0, 'h'], gR: ['head', -.305, -.1, 0, 'h'], fl: ['head', .2, .16, -.12, 'h'] }, jig: [['sk', .35], ['sk2', .6], ['gL', 1.4], ['gR', 1.4], ['fl', .6]] });
    const { b } = M;
    for (const back of [false, true]) b.add(P.lathe([[.015, .2], [.03, .228], [.1, .215], [.2, .195], [.34, .178], [.46, .172], [.56, .165], [.6, .155]], .85, back, 16, 18), null, { abs: true, cell: 'silk', c: (x, y) => y < .1 ? '#ffd35e' : '#12947b', w: (x, y) => y > .3 ? ['pelvis', 'sk', ss(.5, .3, y)] : ['sk', 'sk2', ss(.3, .08, y)] });
    M.torso(.6, .645, 1.13, { c: '#ffc93c', cap: false, g: .2 });
    // sabai: pleated shawl across one shoulder
    for (let i = 0; i < 4; i++) { const o = i * .034; b.add(P.tube([[.15 - o * .5, .915 - o * .15, -.03], [.125 - o, .9 - o * .4, .105], [-.01 - o * .7, .79 - o, .168], [-.135, .69 - o * .9, .115], [-.168, .65 - o * .8, 0]], [.021, .022, .022, .022, .018], 16, 7), null, { abs: true, w: () => ['chest', 'chest', 0], c: i === 0 || i === 3 ? '#ffd98a' : '#b9f5dd', g: .12 }); }
    scalp(M, hair, { f: .52, side: -.08, back: -.7, th: 1.07, vol: .03, part: .1 });
    for (const q of [-1, 1]) lock(M, [[q * .02, .268, .1], [q * .13, .2, .225], [q * .25, .06, .16], [q * .27, .0, -.05]], [.03, .045, .04, .02], '#ffffff', { flat: .7 });
    M.hd(P.sph(18, 14), [0, .3, -.12], { s: [.125, .115, .12], c: hair }); lock(M, [[.1, .29, -.07], [0, .37, -.05], [-.1, .3, -.06], [-.07, .24, -.19], [.07, .25, -.2]], [.02, .026, .026, .026, .02], '#ffffff', { n: 14 });
    lock(M, [[-.2, .33, -.12], [.2, .33, -.12]], [.009, .009], '#ffc93c', { n: 2, g: .4 }); M.hd(P.sph(10, 8), [.205, .33, -.12], { s: .024, c: '#ffc93c', g: .5 });
    for (let i = 0; i < 6; i++) { const a = i * 1.047; M.onHead(P.sph(8, 6), [.15 + Math.cos(a) * .034, .235 + Math.sin(a) * .034, .02], { bone: 'fl', s: [.022, .022, .014], r: [0, .6, 0], c: '#fffdf0', g: .3 }); } M.onHead(P.sph(8, 6), [.152, .235, .034], { bone: 'fl', s: .017, c: '#ffd23e', g: .4 }); for (let i = 1; i < 5; i++) M.onHead(P.sph(8, 6), [.2 + i * .012, .22 - i * .04, 0], { bone: 'fl', s: .02, c: '#fffdf0', g: .3 });
    for (const [k, q] of [['L', 1], ['R', -1]]) { M.onHead(P.sph(8, 8), [q * .312, -.115, .01], { bone: 'g' + k, s: [.02, .03, .02], c: '#19d1a0', g: .4 }); b.add(P.tor(.2, 6, 18), 'ha' + k, { p: [0, .012, 0], r: [1.571, 0, 0], s: .045, c: '#27d9a6', g: .4 }); }
    return done(M, { soft: 1, wrinkles: 1, lips: null, bw: 11, brow: '#cfd8dc', iris: '#3f6b52', blush: 'rgba(255,120,120,1)' }, { ghost: 1, top: .72 });
  },
  bank() {
    const skin = '#d4965f', hair = '#2c1b24';
    const M = human({ skin, shirt: '#fbf7ec', cell: 'white', sleeve: 0, pants: '#58a0ff', pantsCell: 'plaid', shorts: .56, flare: 1.7, legC: skin, flip: '#2f6fe0', strap: '#ffe14d', pel: .6, leg: .275, al: .235, sw: .178, hem: .46, hand: 1.15, fingerBone: 1, legR: [.07, .054, .042], armR: [.044, .039, .034],
      prof: [[.385, .03], [.4, .11], [.46, .15], [.56, .148], [.68, .14], [.8, .158], [.88, .132], [.93, .065], [.97, .045]], H: { a: .28, b: .285, cheek: .03 }, nose: [.046, .036, .044], noseC: '#c27f4c',
      extra: { idx: ['haR', -.178, .895 - .47 - .078, .036], inh: ['head', -.022, -.068, .29, 'h'], bub: ['head', .024, -.062, .3, 'h'], b1: ['head', 0, .3, -.06, 'h'], b2: ['b1', 0, .42, -.07, 'h'], ph: ['haL', .178, .895 - .47, 0], jL: ['haL', .178, .895 - .47, 0], jR: ['haR', -.178, .895 - .47, 0], ap: ['pelvis', 0, .42, .14] }, jig: [['b1', -.25], ['b2', -.6], ['ap', .4]] });
    const { b, H } = M;
    scalp(M, hair, { f: .56, side: -.15, back: -.72, th: 1.08, vol: .02 });
    lock(M, [[-.1, .23, .17], [-.17, .16, .25], [-.2, .02, .235]], [.02, .016, .004], hair); lock(M, [[.06, .25, .17], [.1, .2, .26], [.17, .13, .262]], [.018, .014, .004], hair); lock(M, [[.25, .1, .05], [.315, -.04, .07], [.3, -.15, .08]], [.022, .018, .004], hair);
    // the bun
    M.onHead(P.sph(16, 12), [0, .365, -.065], { bone: 'b1', w: (x, y) => ['b1', 'b2', .4], s: [.1, .092, .1], c: hair }); M.onHead(P.tor(.3, 7, 18), [0, .285, -.05], { bone: 'b1', s: .062, r: [1.5, 0, 0], c: '#ff5c9a' }); for (let i = 0; i < 6; i++) { const a = i * 1.1; M.onHead(P.tube([[Math.cos(a) * .05, .42, -.06 + Math.sin(a) * .05], [Math.cos(a) * .1, .47, -.06 + Math.sin(a) * .09], [Math.cos(a) * .15, .46 + (i % 2) * .04, -.06 + Math.sin(a) * .13]], [.022, .014, .003], 5, 6), [0, 0, 0], { bone: 'b2', c: hair }); }
    // herbal inhaler, firmly lodged in one nostril
    { const pre = new T.Matrix4().makeRotationFromEuler(new T.Euler(.55, 0, -.22)); b.add(P.cyl(1, 1, 14), 'inh', { pre, p: [0, -.036, 0], s: [.019, .075, .019], c: '#fdfff6', g: .15 }); b.add(P.cyl(1, 1, 14), 'inh', { pre, p: [0, -.05, 0], s: [.0202, .03, .0202], c: '#18b06b', g: .15 }); b.add(P.cyl(.8, 1, 12), 'inh', { pre, p: [0, .006, 0], s: [.014, .025, .014], c: '#18b06b' }); b.add(P.sph(10, 6), 'inh', { pre, p: [0, -.074, 0], s: [.019, .007, .019], c: '#ff5a3c' }); }
    b.add(P.sph(16, 12), 'bub', { p: [.0, -.03, .05], s: [.055, .06, .055], c: (x, y, z) => x < -.3 && y > .3 ? '#ffffff' : '#a9e6ff', g: .35 });
    b.add(P.tube([[0, 0, 0], [0, -.04, 0], [0, -.082, 0]], [.0185, .0175, .015], 5, 8), 'idx', { c: skin });
    // apron
    M.torso(.5, .86, 1.15, { front: 1, arc: 2.2, c: '#ff7a24', cell: 'apron', cap: false }); for (const back of [false]) b.add(P.lathe([[.43, .205], [.44, .212], [.56, .19], [.65, .176]], .8, back, 12, 8, 2.2), null, { abs: true, c: '#f26b1d', w: (x, y) => ['pelvis', 'ap', ss(.62, .48, y)] });
    for (const q of [-1, 1]) b.add(P.tube([[q * .06, 1.11, -.02], [q * .1, 1.07, .085], [q * .1, .99, .145]], [.012, .012, .012], 8, 6), null, { abs: true, w: () => ['chest', 'chest', 0], c: '#b5440c' }); M.torso(.565, .595, 1.17, { c: '#b5440c', cap: false });
    // phone + two steel pull jugs (hidden until needed)
    const pre = HOLD(); b.add(P.box(.095, .17, .014, .006), 'ph', { pre, p: [0, .09, 0], c: '#2a1a30' }); b.add(P.plane(), 'ph', { pre, p: [0, .09, -.0085], r: [0, Math.PI, 0], s: [.085, .158, 1], cell: 'screen', g: 1.1 }); for (const q of [-1, 1]) b.add(P.cone(8), 'ph', { pre, p: [q * .032, .19, 0], s: [.022, .035, .015], c: '#ff8a1f' });
    for (const [k, q] of [['L', 1], ['R', -1]]) { b.add(P.cyl(1.12, .9, 18), 'j' + k, { pre, p: [-q * .05, .05, .02], s: [.068, .15, .068], c: (x, y, z) => (Math.atan2(z, x) * 3 | 0) % 2 ? '#eef3fa' : '#aab6c8' }); b.add(P.disc(18), 'j' + k, { pre, p: [-q * .05, .1265, .02], r: [-1.571, 0, 0], s: .066, c: '#f2842c', g: .2 }); b.add(P.tor(.14, 6, 16), 'j' + k, { pre, p: [q * .03, .05, .02], s: [.04, .055, .04], c: '#8794a8' }); }
    return done(M, { lid: .5, tilt: -.1, ba: -.12, stubble: 1, iris: '#5a3418', bw: 19, by: -2, mouth: 'smirk', arch: 1 }, { top: .84, scale: 1, isBank: 1 });
  },
};

/* ---- the cat */
function cat() {
  const O = '#f58a2a', D = '#c9590f', C = '#fff0d6', H = { a: .158, b: .128, c: .128, cheek: .2, crown: .06, fs: .55 };
  const bones = { root: [null, 0, 0, 0], hip: ['root', 0, .1, -.1], chest: ['root', 0, .2, .04], head: ['chest', 0, .3, .075], eaL: ['head', .085, .4, .07], eaR: ['head', -.085, .4, .07], pL: ['root', .05, .02, .12], pR: ['root', -.05, .02, .12], q1: ['hip', 0, .05, -.2], q2: ['q1', 0, .05, -.29], q3: ['q2', 0, .05, -.38], q4: ['q3', 0, .05, -.47], q5: ['q4', 0, .05, -.56], cup: ['root', 0, 0, 0] };
  const b = new Builder(bones), stripe = (y, z) => Math.sin((z + y * .5) * 62) > .45;
  b.add(P.tube([[0, .11, -.21], [0, .13, -.12], [0, .18, -.02], [0, .235, .045], [0, .27, .05]], [.085, .135, .118, .095, .06], 18, 16), null, { abs: true, w: (x, y, z, t) => ['hip', 'chest', ss(.2, .8, t)], c: (x, y, z, u, t) => z > .09 && Math.abs(x) < .07 ? C : stripe(y, z) && Math.abs(x) < .12 ? D : O });
  for (const [k, q] of [['L', 1], ['R', -1]]) {
    b.add(P.sph(14, 12), 'hip', { p: [q * .095, -.02, .035], s: [.062, .085, .1], c: (x, y, z) => stripe(y * .08, z * .1) ? D : O }); b.add(P.sph(12, 8), 'hip', { p: [q * .105, -.078, .115], s: [.036, .024, .052], c: C });
    b.add(P.tube([[q * .04, .25, .05], [q * .054, .13, .098], [q * .05, .03, .115]], [.026, .037, .03], 10, 10), null, { abs: true, w: (x, y, z, t) => ['chest', 'p' + k, ss(.1, .9, t)], c: (x, y, z, u, t) => t > .74 ? C : (t * 13 | 0) % 3 === 1 ? D : O });
    b.add(P.sph(12, 8), 'p' + k, { p: [0, .004, .015], s: [.037, .027, .046], c: C });
    b.add(P.cone(12), 'ea' + k, { p: [q * .006, .012, -.005], s: [.056, .1, .034], r: [-.1, q * .2, q * -.22], c: O }); b.add(P.cone(10), 'ea' + k, { p: [q * .006, .006, .011], s: [.036, .07, .022], r: [-.1, q * .2, q * -.22], c: '#ff9aa5' });
  }
  const hc = [0, .065, .02]; b.add(headShell(H), 'head', { p: hc, c: (x, y, z) => y > .03 && Math.abs(x) < .075 && z < .09 && Math.abs(Math.sin(x * 78)) > .72 ? D : Math.abs(x) > .125 && Math.sin(y * 95) > .45 ? D : y < -.06 && z > .02 ? C : O });
  b.add(P.sph(10, 8), 'head', { p: [0, .052, .152], s: [.014, .009, .008], c: '#ff7f93' });
  for (const q of [-1, 1]) for (let i = -1; i < 2; i++) b.add(P.tube([[q * .07, .035 + i * .01, .125], [q * .15, .04 + i * .026, .13], [q * .235, .028 + i * .05, .105]], [.0028, .0024, .001], 5, 4), 'head', { c: '#fffaf0', g: .3 });
  b.add(P.tube([[0, .06, -.17], [0, .05, -.28], [0, .05, -.4], [0, .05, -.5], [0, .05, -.59]], [.034, .033, .031, .03, .026], 22, 9), null, { abs: true, w: (x, y, z, t) => chain(['hip', 'q1', 'q2', 'q3', 'q4', 'q5'])(x, y, z, t), c: (x, y, z, u, t) => t > .86 ? C : (t * 15 | 0) % 2 ? D : O });
  b.add(P.tor(.16, 6, 22), 'chest', { p: [0, .068, .02], r: [1.35, 0, 0], s: [.082, .078, .09], c: '#e0245e' }); b.add(P.sph(10, 8), 'chest', { p: [0, .045, .108], s: .022, c: '#ffd23e', g: .4 });
  // the innocent tea cup
  b.add(P.cyl(1.2, .85, 16), 'cup', { p: [0, .055, 0], s: [.036, .11, .036], c: (x, y) => y > .3 ? '#fff6e6' : '#f2842c', g: .15 }); b.add(P.sph(14, 8), 'cup', { p: [0, .11, 0], s: [.045, .018, .045], c: '#ffffff' }); b.add(P.cyl(1, 1, 8), 'cup', { p: [.008, .15, 0], r: [0, 0, -.12], s: [.006, .1, .006], c: '#ff4f8b' });
  return { geo: b.build(), names: b.names, defs: bones, H, HC: hc, faceGeo: facePatch(H, hc[1], hc[2]), face: { cat: 1 }, jig: [['eaL', -.2], ['eaR', -.2]], scale: 1.12, top: .34, isCat: 1 };
}
const memo = new Map();
export const VARIANTS = 4;
export function getModel(type, v) { if (type === 'bank' || type === 'cat' || type === 'grandma') v = 0; const k = type + v; let m = memo.get(k); if (!m) { m = type === 'cat' ? cat() : (TYPES[type] || TYPES.office)(v); memo.set(k, m); } return m; }
export const TYPE_IDS = ['auntie', 'moto', 'influencer', 'tourist', 'office', 'kid', 'elephant', 'student', 'grandma'];

/* ---- loose items (bag of tea / phone) that can be put in a hand */
const items = new Map();
export function getItem(kind, hex = '#e8822e') {
  const key = kind + hex; let g = items.get(key); if (g) return g;
  const b = new Builder({ o: [null, 0, 0, 0] }), pre = HOLD();
  if (kind === 'drink') { // Thai takeaway bag, twisted and rubber-banded, with a straw
    const c = new T.Color(hex), pale = '#' + c.clone().lerp(new T.Color('#fff'), .45).getHexString();
    b.add(P.lathe([[-.11, .02], [-.1, .055], [-.04, .066], [.02, .055], [.05, .022], [.062, .016], [.09, .04], [.1, .042]], .72, false, 12, 18), 'o', { pre, p: [0, .02, .02], c: (x, y) => y > .03 ? '#fff4f7' : y > .0 ? pale : hex, g: .22 }); b.add(P.lathe([[-.11, .02], [-.1, .055], [-.04, .066], [.02, .055], [.05, .022], [.062, .016], [.09, .04], [.1, .042]], .72, true, 12, 18), 'o', { pre, p: [0, .02, .02], c: (x, y) => y > .03 ? '#fff4f7' : y > .0 ? pale : hex, g: .22 });
    b.add(P.tor(.3, 6, 14), 'o', { pre, p: [0, .08, .02], r: [1.571, 0, 0], s: .02, c: '#e0245e' }); b.add(P.cyl(1, 1, 8), 'o', { pre, p: [0, .16, .012], r: [-.1, 0, 0], s: [.0085, .2, .0085], c: '#ff4f8b', g: .2 });
  } else { b.add(P.box(.1, .18, .015, .006), 'o', { pre, p: [0, .09, 0], c: hex }); b.add(P.plane(), 'o', { pre, p: [0, .09, -.009], r: [0, Math.PI, 0], s: [.09, .168, 1], cell: 'screen', g: 1.1 }); }
  g = b.build(false); items.set(key, g); return g;
}
