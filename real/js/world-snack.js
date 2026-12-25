// The snack corner: a clay charcoal grill, an iron roti pan and a noodle pot on the free strip of counter in front of the mugs, a tray of mango sticky rice on the other side.
// Built on the first show. Draws: one solid mesh (and its shadow), one per food on the fire, one plume of steam, two for a parcel in the air.
import { THREE, Batch, mat, rbox, cyl, sph, tor, lathe, tube, limb, uber, clear, rng, L } from './world-kit.js';

const CLAY = { pbr: [0, .82, 0, 0], l: L.plaster, w: .3, s: 3 }, TIN = { pbr: [.8, .42, 0, 0], l: L.steel, w: .5 }, STEELN = { pbr: [.85, .22, 0, 0], l: L.steel, w: .12 }, IRON = { pbr: [.35, .34, 0, 0], l: L.rust, w: .1, s: 1.5 }, LEAF = { pbr: [0, .38, 0, 0], l: L.skin, w: 0, s: 1.2 }, WOOD = { pbr: [0, .6, 0, 0], l: L.wood, w: .25, s: 2 };
const wet = (r = .22, w = 0) => ({ pbr: [0, r, .03, w], l: L.food, w: 0, s: .8 }), COOK = r => ({ pbr: [0, r, 0, 1], l: L.food, w: 0, s: .8 }); // the fourth number: 1 changes colour on the fire, less is a cue for the vertex shader
const IDS = ['skewer', 'roti', 'noodle', 'mango'], AT = [-.545, 1, -.862], POT = .062;
const SPOT = { skewer: [-.132, .083, 0], roti: [.025, .0305, 0], noodle: [.162, POT, .012], mango: [1.01, .0085, .046] }; // inside the group
const TONE = { skewer: ['#d98f83', '#a8501a', '#0d0907'], roti: ['#d6c594', '#c07a28', '#100b08'], noodle: ['#d8d2c2', '#d9b45e', '#6e6a5d'], mango: ['#fff', '#fff', '#fff'] }; // raw, perfect, ruined

// rounded lump: squareness e (1 = ball), then a gentle uneven surface
function lump(a, b, c, e, amp, seed, u = 18, v = 12, fr = 1) {
  const g = new THREE.SphereGeometry(1, u, v), p = g.attributes.position, f = (x, k) => Math.sign(x) * Math.pow(Math.abs(x), k);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + amp * (Math.sin(x * 4.1 * fr + seed) * Math.sin(z * 3.7 * fr + seed * 1.7) + .6 * Math.sin(y * 5.3 * fr + x * 3 * fr + seed * 2.3)); p.setXYZ(i, f(x, e) * a * n, f(y, e) * b * n, f(z, e) * c * n); }
  g.computeVertexNormals(); return g;
}
function leaf(w, d, up, seed) { // a cut piece of banana leaf with its edges curling up
  const g = new THREE.PlaneGeometry(1, 1, 18, 14).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, z = p.getZ(i) * 2, k = 1 - .16 * x * x * z * z, r = Math.max(Math.abs(x), Math.abs(z)); p.setXYZ(i, x * k * w / 2, up * Math.pow(r, 5) * (.8 + .3 * Math.sin(x * 4 + z * 3 + seed)), z * k * d / 2); }
  g.computeVertexNormals(); return g;
}
const leafCol = (x, y, z) => { const m = Math.abs(z) < .0016 ? 1.9 : 1, s = .88 + .14 * Math.sin(x * 900) + .1 * Math.sin(x * 130 + z * 60); return [s * m, s * (m > 1 ? 1.35 : 1), s * m]; };

function mango(b, m, R, cue = 0) { // leaf, sticky rice, sliced mango, coconut cream, crisp beans; with cue, each part knows when it is served
  const q = t => cue * t;
  b.within(m, () => {
    b.add(leaf(.096, .084, .0075, R() * 6), '#3f7a2a', mat(0, .0012, 0), { ...LEAF, fn: leafCol });
    b.add(lump(.0225, .0135, .026, .9, .05, 2, 18, 12, 2), '#efe8d8', mat(-.0205, .0105, 0), wet(.42, q(.3)));
    for (let i = 0; i < 48; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 48) * .96, h = Math.sqrt(1 - r * r); b.add(sph(.0019, 5, 4), i % 3 ? '#f4eee0' : '#e6dcc6', mat(-.0205 + Math.cos(a) * r * .0225, .0112 + h * .0132, Math.sin(a) * r * .026, R() * 3, R() * 3, 0, .8, .8, 1.9), wet(.35, q(.3 + i * .003))); }
    for (let i = 0; i < 6; i++) b.add(lump(.0165, .0088, .0052, .85, .03, i, 12, 8), ['#f2a417', '#f5ad1f', '#ee9c12'][i % 3], mat(.0235 + (i % 2) * .001, .0098, .0245 - i * .0098, -.62, .08 * (i - 2.5), 0), { ...wet(.16, q(.48 + i * .07)), s: .5 });
    b.add(lump(.0135, .0032, .016, 1, .14, 5, 16, 8, 1.4), '#fffaf0', mat(-.021, .0243, .001), wet(.16, q(.95)));
    for (let i = 0; i < 12; i++) b.add(sph(.0011, 5, 4), i % 3 ? '#d9a63a' : '#2a1d14', mat(-.021 + (R() - .5) * .018, .0276, (R() - .5) * .022, 0, R() * 3, 0, 1, .8, 1.5), wet(.4, q(1)));
  });
}
function noodles(b, R, n, r, y, h, seg = 28) { // loose loops lying over each other
  for (let i = 0; i < n; i++) { const pts = [], a0 = R() * 6.3, c = R() * r * .45, ca = R() * 6.3, rr = r * (.35 + .5 * R()), w = .7 + R() * .5; for (let j = 0; j <= 9; j++) { const a = a0 + j * w, q = rr * (.8 + .3 * Math.sin(j * 1.7 + i)); let x = Math.cos(ca) * c + Math.cos(a) * q, z = Math.sin(ca) * c + Math.sin(a) * q; const d = Math.hypot(x, z), k = d > r ? r / d : 1; x *= k; z *= k; pts.push([x, y + h * (1 - (x * x + z * z) / (r * r)) * (.55 + .45 * i / n) + (R() - .5) * .0025 - (j === 0 || j === 9 ? .004 : 0), z]); } b.add(tube(pts, .0016, seg, 4), i % 4 ? '#ffffff' : '#ece6da', mat(), COOK(.2)); }
}

export function buildSnack(scene, atlas, fx) {
  const R = rng(91), g = new THREE.Group(), b = new Batch(atlas), solid = uber(atlas); g.position.set(...AT); scene.add(g);

  // ---------- grill ----------
  b.within(mat(SPOT.skewer[0], 0, SPOT.skewer[2]), () => {
    b.add(lathe([[0, 0], [.052, 0], [.055, .003], [.057, .012], [.064, .034], [.0715, .058], [.0745, .064], [.0755, .07], [.073, .0735], [.067, .0735], [.0645, .07], [.061, .05], [.054, .036], [0, .035]], 40), '#a4552f', mat(), { ...CLAY, fn: (x, y, z) => { const r = Math.hypot(x, z), s = y > .062 && r < .07 ? .45 : 1 - .18 * Math.max(0, Math.sin(Math.atan2(z, x) * 3 + y * 40)) * (y / .07); return [s, s * .97, s * .94]; } });
    for (const [y, r] of [[.018, .0595], [.052, .0702]]) b.add(tor(r, .0014, 5, 36), '#9aa0a2', mat(0, y, 0, Math.PI / 2), TIN);
    b.add(rbox(.026, .014, .006, .003), '#1a0d08', mat(0, .0125, .056, .12), { pbr: [0, .9, 0, 0], w: 0 }).add(rbox(.019, .008, .004, .002), '#ff5a12', mat(0, .0115, .0583, .12), { pbr: [0, .9, 1.5, 0], w: 0 }); // draught hole
    b.add(cyl(.06, .06, .002, 30), '#ff4a0c', mat(0, .042, 0), { pbr: [0, 1, 1.7, 0], w: 0 });
    for (let i = 0; i < 28; i++) { const a = i * 2.4, r = .055 * Math.sqrt((i + .4) / 28), s = .0094 + R() * .004, q = R() * 9; b.add(lump(s, s * .7, s * .9, .6, .16, q, 8, 5, 1.6), '#fff', mat(Math.cos(a) * r, .0475 + R() * .005, Math.sin(a) * r, R(), R() * 6, R()), { pbr: [0, .95, 2.3, 0], l: L.food, w: 0, fn: (x, y, z) => { const h = Math.max(0, Math.min(1, .55 - y / s * .75 + .5 * Math.sin(x * 420 + q) * Math.sin(z * 380 + q * 2))); return [.035 + h * .95, .032 + h * h * .24, .03 + h * h * h * .03]; } }); }
    b.add(tor(.0725, .0016, 6, 40), '#8b8f90', mat(0, .0755, 0, Math.PI / 2), TIN); for (let i = -5; i <= 5; i++) { const x = i * .0125, l = 2 * Math.sqrt(.0725 * .0725 - x * x); b.add(cyl(.0009, .0009, l, 5), '#7d8081', mat(0, .0757, x, 0, 0, Math.PI / 2), TIN); } for (const x of [-.03, .03]) b.add(cyl(.0011, .0011, .132, 5), '#7d8081', mat(x, .0742, 0, Math.PI / 2), TIN);
  });

  // ---------- roti pan on its little burner ----------
  b.within(mat(SPOT.roti[0], 0, SPOT.roti[2]), () => {
    b.add(lathe([[0, 0], [.05, 0], [.053, .003], [.049, .02], [.045, .021]], 30), '#8d9395', mat(), TIN); for (let i = 0; i < 9; i++) b.add(rbox(.006, .008, .003, .001, 1), '#ff6a1c', mat(Math.sin((i - 4) * .3) * .0512, .0115, Math.cos((i - 4) * .3) * .0512, 0, (i - 4) * .3), { pbr: [0, .8, .9, 0], w: 0 });
    b.add(lathe([[0, .021], [.058, .021], [.066, .025], [.0685, .0325], [.069, .035], [.0675, .0355], [.065, .033], [.062, .0302], [.04, .0294], [0, .029]], 44), '#26211f', mat(), IRON).add(cyl(.058, .058, .0006, 36), '#1c130c', mat(0, .0301, 0), { pbr: [.1, .13, 0, 0], l: L.food, w: 0, s: .5 });
  });

  // ---------- noodle pot, broth just under the rim, and the wire basket hooked over it ----------
  b.within(mat(SPOT.noodle[0], 0, SPOT.noodle[2]), () => {
    b.add(cyl(.05, .054, .008, 28), '#3a3836', mat(0, .004, 0), IRON).add(lathe([[0, .008], [.052, .008], [.056, .012], [.0575, .022], [.0575, POT - .004], [.0605, POT - .002], [.0605, POT], [.0565, POT], [.0555, POT - .004], [.0555, .03], [0, .03]], 44), '#c9cdcf', mat(), STEELN);
    b.add(new THREE.CircleGeometry(.0556, 36).rotateX(-Math.PI / 2), '#8a5a2a', mat(0, POT - .009, 0), { pbr: [0, .07, .04, 0], l: L.food, w: 0, s: .5 }); for (let i = 0; i < 16; i++) { const a = R() * 6.3, r = .042 + R() * .011; b.add(cyl(.0012 + R() * .0025, .002, .0004, 10), '#d9a04a', mat(Math.cos(a) * r, POT - .0087, Math.sin(a) * r), wet(.08)); }
    for (const s of [-1, 1]) b.add(tor(.010, .002, 6, 12, Math.PI), '#b9bdbf', mat(s * .0575, POT - .016, 0, 0, 0, s * -Math.PI / 2), STEELN);
    b.add(tor(.038, .0016, 6, 32), '#b9bdbf', mat(0, POT + .003, 0, Math.PI / 2), STEELN).add(tor(.036, .0007, 4, 28), '#b9bdbf', mat(0, POT - .004, 0, Math.PI / 2), STEELN); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; b.add(tube([[Math.cos(a) * .038, POT + .003, Math.sin(a) * .038], [Math.cos(a) * .035, POT - .008, Math.sin(a) * .035], [Math.cos(a) * .024, POT - .02, Math.sin(a) * .024]], .0006, 4, 4), '#aeb3b5', mat(), STEELN); }
    limb(b, [.006, POT + .003, .037], [.02, POT + .022, .085], .0022, .0024, '#b9bdbf', STEELN, 7); limb(b, [.018, POT + .020, .080], [.032, POT + .041, .138], .0055, .0062, '#7a4f2a', WOOD, 9);
  });

  // ---------- tray: one plate always on show, the front place is for the order ----------
  b.within(mat(SPOT.mango[0], 0, 0), () => {
    b.add(rbox(.118, .005, .196, .002, 1), '#a8794a', mat(0, .0035, 0), WOOD); for (const s of [-1, 1]) b.add(rbox(.005, .0115, .196, .002, 1), '#8a5f38', mat(s * .0585, .006, 0), WOOD).add(rbox(.118, .0115, .005, .002, 1), '#8a5f38', mat(0, .006, s * .0965), WOOD); mango(b, mat(0, .0075, -.046, 0, .05), R);
  });
  const mesh = b.mesh(solid, true, true); g.add(mesh);

  // ---------- food ----------
  const tones = {}; for (const id of IDS) tones[id] = TONE[id].map(c => new THREE.Color(c));
  const cooked = () => { // the stall's solid material, with a doneness that browns unevenly, a plate that fills and a pot that boils over
    const m = uber(atlas), base = m.onBeforeCompile, u = m.userData.u = { uK: { value: 0 }, uMode: { value: 0 }, uT0: { value: new THREE.Color() }, uT1: { value: new THREE.Color() }, uT2: { value: new THREE.Color() } };
    m.onBeforeCompile = s => { base(s); Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCk; uniform float uK,uMode;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vCk=position; if(uMode>2.5){ if(aPbr.w>0.) transformed=mix(vec3(position.x*.6,.0,position.z*.6),position,smoothstep(aPbr.w-.16,aPbr.w,uK)); }
        else if(uMode>1.5){ if(aPbr.w>.5) transformed+=normal*.0011*smoothstep(1.05,1.6,uK); else if(aPbr.w>.1){ float f=smoothstep(1.08,1.5,uK); transformed.xz*=mix(.6,1.,f); transformed.y-=.034*(1.-f); } }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vCk; uniform float uK,uMode; uniform vec3 uT0,uT1,uT2; float ch(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
        .replace('float metalnessFactor', `if(vPbr.w>.99&&uMode<2.5){ float n=cn(vCk*170.)*.6+cn(vCk*420.)*.4, k=max(0.,uK), g=smoothstep(.05,1.,k+(n-.5)*.7*min(1.,k*3.)*(1.-smoothstep(.8,1.1,k)*.5));
          vec3 c=mix(uT0*(.9+.2*n),uT1*(1.18-.36*n),g); float mk=mix(max(smoothstep(.68,.86,n),smoothstep(.72,.98,cos(vCk.z*502.6))*.75),smoothstep(.62,.8,n),step(.5,uMode))*step(uMode,1.5); c=mix(c,uT1*vec3(.30,.20,.14),mk*smoothstep(.55,1.05,k)*.72);
          c=mix(c,uT2*(.6+.9*n),smoothstep(1.02,1.62,k+(n-.5)*.42)); diffuseColor.rgb*=c; }\nfloat metalnessFactor`)
        .replace('roughnessFactor = surfRough();', 'roughnessFactor = surfRough(); if(vPbr.w>.99&&uMode<1.5) roughnessFactor=mix(roughnessFactor,.9,smoothstep(1.05,1.6,uK));'); };
    m.customProgramCacheKey = () => 'uber2cook'; return m;
  };
  const dress = (m, id, k) => { const u = m.userData.u, t = tones[id]; u.uK.value = k; u.uMode.value = IDS.indexOf(id); u.uT0.value.copy(t[0]); u.uT1.value.copy(t[1]); u.uT2.value.copy(t[2]); };
  const geo = {}, batch = f => { const q = new Batch(atlas); f(q); return q.geometry(); };
  geo.skewer = batch(q => { for (let j = -1; j <= 1; j++) q.within(mat(j * .037, 0, 0, 0, j * .045), () => { // three flat ribbons of pork folded on bamboo
    q.add(cyl(.0013, .0011, .178, 7), '#c9a468', mat(0, .001, .012, Math.PI / 2), { pbr: [0, .6, 0, 0], l: L.wood, w: 0, s: 2 });
    for (let i = 0; i < 6; i++) { const z = -.054 + i * .0178, w = .0158 - Math.abs(i - 2.2) * .0009 + R() * .0012, fat = i === 0 || R() < .22; q.add(lump(w, .0068 + R() * .0012, .0112, .78, .13, R() * 20, 14, 9, 1.5), '#fff', mat((R() - .5) * .003, R() * .0014, z, .3, (R() - .5) * .3, (R() - .5) * .2), { ...COOK(.26), fn: (x, y) => { const s = (.92 + .16 * Math.sin(x * 420 + i * 2)) * (y < 0 ? .85 : 1); return fat ? [s * 1.16, s * 1.22, s * 1.2] : [s, s, s]; } }); } }); });
  geo.roti = batch(q => { const s = lump(.043, .0062, .041, .42, 0, 1, 40, 20), p = s.attributes.position; // thin dough folded into a square parcel over banana
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > 0) { let h = 0; for (const [a, c] of [[-.02, -.018], [.004, -.02], [.022, -.004], [-.022, .008], [.0, .008], [.018, .02], [-.006, .026]]) h += Math.exp(-((x - a) ** 2 + (z - c) ** 2) / .00007); p.setY(i, y * (1 + .55 * h) + .0011 * Math.sin(x * 210 + z * 90) * Math.sin(z * 170)); } } s.computeVertexNormals(); q.add(s, '#fff', mat(0, .0062, 0, 0, .3), COOK(.36));
    for (let a = 0; a < 4; a++) q.add(lump(.021, .0013, .036, .5, .05, a * 3, 14, 6), '#fff', mat(0, .0062, 0, 0, .3 + a * Math.PI / 2).multiply(mat(.0205, .0072 + a * .0004, 0, 0, 0, -.06)), { ...COOK(.34), fn: () => [.96 + a * .02, .96 + a * .02, .96 + a * .02] }); });
  geo.mango = batch(q => mango(q, mat(0, 0, 0, 0, -.06), R, 1));
  geo.noodle = batch(q => { noodles(q, R, 13, .032, -.005, .019); // foam: hidden under the broth until it boils over
    const F = { pbr: [0, .34, .03, .3], l: L.food, w: 0, s: .6 }, ring = new THREE.TorusGeometry(.049, .0095, 9, 44).rotateX(Math.PI / 2), p = ring.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), n = 1 + .13 * Math.sin(a * 5 + 1) + .08 * Math.sin(a * 11 + y * 300); p.setXYZ(i, x * (.96 + .05 * n), y * n * .8 + .0015 * Math.sin(a * 7), z * (.96 + .05 * n)); } ring.computeVertexNormals(); q.add(ring, '#d8c7a4', mat(0, .001, 0), F);
    for (const [a, l] of [[1.15, .017], [1.95, .011], [2.55, .021], [.35, .009]]) q.add(lump(.0075, l, .0042, .9, .14, a * 5, 14, 12, 1.6), '#d2bf9a', mat(Math.cos(a) * .0608, .001 - l * .75, Math.sin(a) * .0608, 0, Math.PI / 2 - a), F);
    for (let i = 0; i < 46; i++) { const a = i * 2.4 + R(), r = .040 + .018 * R(), s = .0012 + R() * R() * .0036; q.add(sph(1, 7, 5), i % 3 ? '#e6d9bb' : '#cbb68e', mat(Math.cos(a) * r, .0075 - Math.abs(r - .049) * .35, Math.sin(a) * r, 0, 0, 0, s, s * .8, s), F); } });
  const bowl = batch(q => { // the finished kuay teow
    q.add(lathe([[0, 0], [.026, 0], [.027, .005], [.03, .007], [.045, .018], [.0545, .034], [.057, .043], [.0555, .0435], [.0525, .034], [.043, .02], [0, .012]], 40), '#ece8dc', mat(), { pbr: [0, .16, 0, 0], l: L.paint, w: .03, fn: (x, y) => y > .0365 && y < .042 ? [.12, .28, .62] : [1, 1, 1] }).add(new THREE.CircleGeometry(.0525, 32).rotateX(-Math.PI / 2), '#7a4218', mat(0, .034, 0), { pbr: [0, .06, .04, 0], l: L.food, w: 0, s: .5 });
    q.within(mat(-.004, 0, 0), () => noodles(q, R, 13, .037, .034, .009)); for (const [x, z] of [[.026, -.014], [.034, .008], [.018, .026], [.012, -.031]]) q.add(sph(.0105, 14, 10), '#b99a80', mat(x, .040, z, R(), R(), 0, 1, .92, 1), wet(.24));
    for (let i = 0; i < 26; i++) { const a = R() * 6.3, r = R() * .034; q.add(tor(.0021, .0007, 4, 8), i % 3 ? '#4f9a2c' : '#a9cf72', mat(Math.cos(a) * r - .004, .0465 - r * .16, Math.sin(a) * r, 1.57 + (R() - .5), R() * 3), wet(.35)); } for (let i = 0; i < 9; i++) q.add(tor(.0027, .0009, 4, 9), '#c4160f', mat(-.02 + (R() - .5) * .024, .0452, .014 + (R() - .5) * .024, 1.57 + (R() - .5) * .8, R() * 3), wet(.18)); });
  const food = {}; for (const id of IDS) { const m = food[id] = new THREE.Mesh(geo[id], cooked()); m.receiveShadow = true; m.visible = false; m.position.set(...SPOT[id]); mesh.add(m); }

  // ---------- steam: one draw for all three fires, each with its own strength and darkness ----------
  const HOT = ['skewer', 'roti', 'noodle'], steam = fx.addSteam(HOT.map(id => [new THREE.Vector3(SPOT[id][0], SPOT[id][1] + .008, SPOT[id][2]), .11, 8])), sm = steam.material, sg = steam.geometry, str = new THREE.Vector3(), tone = new THREE.Vector3(1, 1, 1);
  sg.setAttribute('w', new THREE.Float32BufferAttribute(Array.from({ length: 24 }, (_, i) => i >> 3), 1)); scene.remove(steam); g.add(steam); sm.uniforms.uStr = { value: str }; sm.uniforms.uTone = { value: tone };
  sm.vertexShader = sm.vertexShader.replace('attribute vec3 a;', 'attribute vec3 a; attribute float w; uniform vec3 uStr,uTone; float pk(vec3 q){ return w<.5?q.x:w<1.5?q.y:q.z; }').replace('*uAmb,', '*uAmb*pk(uTone),').replace('(.62-.26*t))', '(.62-.26*t)*pk(uStr))');

  // ---------- what the guest is handed ----------
  const flyG = new THREE.Group(), flyFood = new THREE.Mesh(geo.skewer, cooked()), wraps = {}; flyG.visible = false; flyFood.material.color.setScalar(.72); scene.add(flyG); flyG.add(flyFood);
  { const v = lump(.056, .012, .07, .55, .05, 4, 32, 14, 2), p = v.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > .03) p.setX(i, p.getX(i) * (1 - (z - .03) * 6)); } v.computeVertexNormals(); wraps.skewer = new THREE.Mesh(v, clear({ body: .10, rim: .42, rough: .14, crinkle: 1 })); wraps.skewer.position.set(0, .001, -.008); wraps.skewer.renderOrder = 6; }
  { const q = new Batch(atlas), PAPER = { pbr: [0, .85, 0, 0], l: L.canvas, s: .6, w: .1 }, s = new THREE.PlaneGeometry(.125, .118, 16, 16).rotateX(-Math.PI / 2), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .0625, z = p.getZ(i) / .059; p.setY(i, .016 * Math.pow(Math.abs(x), 4) + .010 * Math.pow(Math.abs(z), 5) + .0006 * Math.sin(x * 9 + z * 5)); } s.computeVertexNormals(); const under = s.clone(); under.setIndex(Array.from(s.index.array).reverse()); under.computeVertexNormals(); q.add(s, '#a3946f', mat(), PAPER).add(under, '#978862', mat(0, -.0006, 0), PAPER);
    const z = []; for (let i = 0; i <= 12; i++) z.push([(i % 2 ? 1 : -1) * .029, .0195, -.031 + i * .0052]); q.add(tube(z, .0013, 80, 5), '#fbf2dc', mat(0, 0, 0, 0, .3), wet(.14)); wraps.roti = q.mesh(solid); }
  for (const k in wraps) { wraps[k].visible = false; flyG.add(wraps[k]); }

  // ---------- state ----------
  const from = new THREE.Vector3(), to = new THREE.Vector3(), V = (a, y = 0) => new THREE.Vector3(a[0], a[1] + y, a[2]).add(g.position), LIFT = { skewer: 1.15, roti: .75, mango: .5, noodle: .35 };
  const st = {}; for (const id of IDS) st[id] = { on: false, k: 0, pop: 1 }; let fly = null, toFn = null, onDone = null, ft = 0;
  const land = () => { const d = onDone; fly = toFn = onDone = null; flyG.visible = false; d?.(); };
  const hide = id => { st[id].on = food[id].visible = false; };
  const HALF = { skewer: [.076, .05, .09], roti: [.07, .03, .08], noodle: [.062, .05, .085], mango: [.06, .025, .1] }, station = (o, id) => ({ object: g, mesh: o, glow: solid.userData.uGlow, hold: 0, press: 0, tap: null, ...id });
  const stations = { snack: station(mesh, { look: new THREE.Vector3(AT[0], 1.05, AT[2]), label: new THREE.Vector3(AT[0], 1.16, AT[2]), box: new THREE.Box3() }) }; // an empty box: a click always lands on one of the four below
  for (const id of IDS) { const c = V([SPOT[id][0], 0, 0], HALF[id][1]), h = new THREE.Vector3(...HALF[id]); stations['snack_' + id] = station(null, { look: V(SPOT[id], .01), label: V(SPOT[id], id === 'mango' ? .07 : .06), box: new THREE.Box3(c.clone().sub(h), c.clone().add(h)) }); }
  return {
    stations, group: g,
    show(on) { g.visible = on; if (!on) { IDS.forEach(hide); if (fly) land(); } },
    cook(id, k) { if (id == null) return IDS.forEach(hide); const s = st[id]; if (!s) return; if (k == null) return hide(id); if (!s.on) { s.on = food[id].visible = true; s.pop = 0; } s.k = id === 'mango' ? Math.min(1, +k || 0) : +k || 0; dress(food[id].material, id, s.k); },
    give(id, fn, done) {
      if (fly) land(); const s = st[id]; if (!s) { done?.(); return; } dress(flyFood.material, id, s.on && id !== 'mango' ? s.k : 1); hide(id);
      fly = id; toFn = fn; onDone = done; ft = 0; flyFood.geometry = id === 'noodle' ? bowl : geo[id]; flyFood.position.y = id === 'roti' ? .002 : 0; for (const w in wraps) wraps[w].visible = w === id; from.copy(stations['snack_' + id].look); flyG.position.copy(from); flyG.rotation.set(0, 0, 0); flyG.visible = true;
    },
    update(dt) {
      for (let i = 0; i < 4; i++) { const id = IDS[i], s = st[id]; let a = 0, burn = 0; if (s.on) { s.pop = Math.min(1, s.pop + dt * 5); food[id].position.y = SPOT[id][1] + .03 * (1 - s.pop) * (1 - s.pop); burn = Math.max(0, Math.min(1, (s.k - 1.1) / .5)); a = s.pop * (.5 + .7 * Math.min(1, s.k) + 3 * burn); }
        if (i < 2) { str.setComponent(i, a); tone.setComponent(i, 1.3 - 1.16 * burn); } else if (i === 2) { str.z = 1 + a * .6; tone.z = 1.4; } } // the pot always steams
      if (fly) { ft = Math.min(1, ft + dt / .5); const e = ft * ft * (3 - 2 * ft); to.copy(toFn()); flyG.position.lerpVectors(from, to, e); flyG.position.y += Math.sin(ft * Math.PI) * .12; flyG.rotation.x = LIFT[fly] * Math.min(1, ft * 2.2); flyG.rotation.y = .25 * Math.sin(ft * 3.1); if (ft >= 1) land(); }
    },
  };
}
