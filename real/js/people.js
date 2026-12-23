// Real people: Microsoft Rocketbox avatars (MIT, see people/LICENSE.txt), re-dressed and repacked.
// load(name) -> shared geometry + materials; make(name) -> a posable person. Every bone rests at identity, so a pose is a set of global rotations.
let T; const cache = new Map();
const base = new URL('../people/', import.meta.url).href;
export const PEOPLE = ['influencer', 'tourist', 'student', 'auntie', 'office', 'moto', 'kid', 'boss', 'bank', 'grandma', 'guard', 'sister', 'driver', 'lady'];
const HAS_HAIR = new Set(['influencer', 'student', 'auntie', 'office', 'boss', 'bank', 'grandma', 'sister', 'driver', 'lady']);
let texLoader; const tex = (f, srgb) => new Promise(ok => load3(base + f + '.webp', t => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; ok(t); }, () => ok(null)));
const wait = ms => new Promise(r => setTimeout(r, ms));
function load3(url, ok, bad, n = 0) { texLoader.load(url, ok, undefined, () => n < 2 ? setTimeout(load3, 700 * (n + 1), url, ok, bad, n + 1) : bad()); }
async function bytes(url, n = 0) { try { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return await r.arrayBuffer(); } catch (e) { if (n > 1) throw e; await wait(700 * (n + 1)); return bytes(url, n + 1); } }
// a soft bounce from the steel counter towards the camera keeps eyes out of the dark under an overhead bulb
const fill = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { float f = max(dot(normal, normalize(vViewPosition)), 0.); totalEmissiveRadiance += diffuseColor.rgb * (.06 + .15 * f * f) * vec3(1., .9, .8); }`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  { vec3 d = reflectedLight.directDiffuse; float l = max(d.r, max(d.g, d.b)); reflectedLight.directDiffuse = d * (1.15 / (1. + l * 1.1)); reflectedLight.directSpecular *= .6; }`); };
const wet = (m, moto) => { // eyes are glossy, lips a little, skin is not
  m.onBeforeCompile = s => { fill(s); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  #ifdef USE_MAP
  { vec2 e = vMapUv - vec2(${moto ? '.2,.295' : '.264,.068'}); float k = 1. - smoothstep(.028, .05, length(e)); roughnessFactor = mix(roughnessFactor, .07, k); totalEmissiveRadiance += diffuseColor.rgb * k * .12; }
  #endif`); }; m.customProgramCacheKey = () => 'eye' + moto; return m;
};
async function build(n) {
  const [buf, b, bn, h, hn, o, g] = await Promise.all([bytes(base + n + '.bin'), tex(n + '_b', 1), tex(n + '_bn'), tex(n + '_h', 1), tex(n + '_hn'), HAS_HAIR.has(n) ? tex(n + '_o', 1) : null, n === 'grandma' ? tex(n + '_g', 1) : null]); if (!b || !h) throw new Error(n + ': picture missing');
  const hl = new Uint32Array(buf, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); let p = 4 + hl;
  const take = (C, c) => { const a = new C(buf, p, c); p += Math.ceil(a.byteLength / 4) * 4; return a; };
  const geo = new T.BufferGeometry(), V = H.n, idx = take(Uint16Array, H.idx.reduce((a, c) => a + c)), q = take(Uint16Array, V * 3), nr = take(Int8Array, V * 4), uv = take(Float32Array, V * 2), si = take(Uint8Array, V * 4), sw = take(Uint8Array, V * 4), mv = take(Uint16Array, H.mv);
  const pos = new Float32Array(V * 3); for (let i = 0; i < V * 3; i++) pos[i] = H.mn[i % 3] + q[i] / 65535 * (H.mx[i % 3] - H.mn[i % 3]);
  const nn = new Float32Array(V * 3); for (let i = 0; i < V; i++) for (let k = 0; k < 3; k++) nn[i * 3 + k] = nr[i * 4 + k] / 127;
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nn, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); geo.setIndex(new T.BufferAttribute(idx, 1));
  geo.morphTargetsRelative = true; geo.morphAttributes.position = H.keys.map(() => { const d = take(Int16Array, H.mv * 3), a = new Float32Array(V * 3), s = H.mmax / 32767; for (let i = 0; i < H.mv; i++) for (let k = 0; k < 3; k++) a[mv[i] * 3 + k] = d[i * 3 + k] * s; return new T.BufferAttribute(a, 3); });
  const pale = { tourist: '#d2c8c0', office: '#d8d0c8', student: '#e6e2de' }[n] || '#ffffff', mats = [], M = o => { const m = new T.MeshStandardMaterial({ metalness: 0, envMapIntensity: .8, color: pale, ...o }); m.onBeforeCompile = fill; m.customProgramCacheKey = () => 'person'; return m; }, ns = k => new T.Vector2(k, k);
  const all = [M({ map: b, normalMap: bn, normalScale: ns(.9), roughness: .82 }), wet(M({ map: h, normalMap: hn, normalScale: ns(.75), roughness: .58 }), n === 'moto'), M({ map: o, roughness: .86, envMapIntensity: .45, alphaTest: .42, side: T.DoubleSide }), M({ map: g, roughness: .15, transparent: true, side: T.DoubleSide, depthWrite: false })];
  let st = 0; H.idx.forEach((c, i) => { if (c) { geo.addGroup(st, c, mats.length); mats.push(all[i]); } st += c; });
  return { n, geo, mats, H };
}
/** the same material with a stronger bounce, for streets lit by shader tricks instead of lamps */
const lits = new Map();
export function lit(m, k) { let c = lits.get(m); if (!c) { c = m.clone(); const f = m.onBeforeCompile, key = m.customProgramCacheKey(); c.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('(.06 + .15 * f * f)', `(${k.toFixed(2)} * (.35 + .65 * f))`); }; c.customProgramCacheKey = () => key + k; lits.set(m, c); } return c; }
export function initPeople(THREE) { T = THREE; texLoader ||= new T.TextureLoader(); }
export function load(n) { let e = cache.get(n); if (!e) { e = { data: null, p: null }; cache.set(n, e); e.p = build(n).then(d => e.data = d).catch(err => { cache.delete(n); console.warn('person', n, err); throw err; }); } return e.p; }
/** keeps at most `max` people in memory; the ones named in `keep` are never dropped */
export function trim(keep, max = 8) { for (const [n, e] of cache) { if (cache.size <= max) break; if (!e.data || keep.has(n)) continue; e.data.geo.dispose(); for (const m of e.data.mats) { m.map?.dispose(); m.normalMap?.dispose(); m.dispose(); const c = lits.get(m); if (c) { c.dispose(); lits.delete(m); } } cache.delete(n); } }
export const ready = n => cache.get(n)?.data || null;

const FING = [0, 1, 2, 3, 4];
export class Person {
  constructor(d) {
    this.d = d; const { H } = d, J = H.J, V = a => new T.Vector3(...a); this.J = J; this.group = new T.Group(); this.b = {}; const inv = [];
    const par = { ...H.parents, thL: 'pelvis', thR: 'pelvis', clL: 'chest', clR: 'chest' };
    const list = H.names.map(n => { const b = new T.Bone(); b.name = n; this.b[n] = b; inv.push(new T.Matrix4().makeTranslation(-J[n][0], -J[n][1], -J[n][2])); return b; });
    H.names.forEach(n => { const p = par[n], b = this.b[n]; if (p) this.b[p].add(b); else this.group.add(b); const o = p ? J[p] : [0, 0, 0]; b.position.set(J[n][0] - o[0], J[n][1] - o[1], J[n][2] - o[2]); b.userData.rest = b.position.clone(); });
    const m = this.mesh = new T.SkinnedMesh(d.geo, d.mats); m.bind(new T.Skeleton(list, inv), new T.Matrix4()); m.frustumCulled = false; m.raycast = () => {}; m.castShadow = true; m.receiveShadow = false; // a waving hand must not bruise a face
    this.group.add(m);
    this.w = m.morphTargetInfluences = new Array(H.keys.length).fill(0); this.k = Object.fromEntries(H.keys.map((k, i) => [k, i]));
    // minimal turn that makes each limb hang straight down, the frame the acting code thinks in
    const dn = new T.Vector3(0, -1, 0), A = (a, b) => new T.Quaternion().setFromUnitVectors(V(J[b]).sub(V(J[a])).normalize(), dn); this.A = {}; this.hand = {};
    for (const s of 'LR') { this.A['ar' + s] = A('ar' + s, 'fo' + s); this.A['fo' + s] = A('fo' + s, 'ha' + s); this.A['ha' + s] = A('ha' + s, 'f20' + s); this.A['th' + s] = A('th' + s, 'ca' + s); this.A['ca' + s] = A('ca' + s, 'ft' + s);
      const h = this.hand[s] = new T.Object3D(); h.quaternion.copy(this.A['ha' + s]).invert(); this.b['ha' + s].add(h);
      // each finger curls about the palm axis, seen from its own rest frame
      const q = s === 'L' ? 1 : -1, ax = new T.Vector3(0, 0, -q).applyQuaternion(h.quaternion); this['ax' + s] = ax; this['tx' + s] = new T.Vector3(.35 * q, -.75, .55 * -1).normalize().applyQuaternion(h.quaternion); }
    this.G = {}; this._q = new T.Quaternion(); this._p = new T.Quaternion(); this._i = new T.Quaternion(); this._v = new T.Vector3(); this.gy = this.gp = 0;
  }
  set(n, g, parent) { this.b[n].quaternion.copy(this._q.copy(parent).invert().multiply(g)); }
  /** P: {pelvis,chest,head, arL,foL,haL,thL,caL,ftL, ...R} global quaternions of hanging limbs; off: pelvis offset; curl per hand */
  pose(P, off, cL, cR, pointR = 0) {
    const { b, A, G } = this, I = this._i, g = (k, q) => (G[k] ||= new T.Quaternion()).copy(q); I.identity();
    b.pelvis.position.copy(b.pelvis.userData.rest).add(off); this.set('pelvis', P.pelvis, I);
    const s0 = g('s0', P.pelvis).slerp(P.chest, .34), s1 = g('s1', P.pelvis).slerp(P.chest, .68), nk = g('nk', P.chest).slerp(P.head, .45);
    this.set('spine', s0, P.pelvis); this.set('spine1', s1, s0); this.set('chest', P.chest, s1); this.set('neck', nk, P.chest); this.set('head', P.head, nk);
    for (const s of 'LR') {
      // shoulders follow raised arms
      const q = s === 'L' ? 1 : -1, d = this._v.set(0, -1, 0).applyQuaternion(P['ar' + s]).applyQuaternion(this._q.copy(P.chest).invert()), up = Math.max(0, d.y + .25) * .42; b['cl' + s].quaternion.setFromAxisAngle(this._v.set(0, 0, 1), q * up); const cg = g('cl' + s, P.chest).multiply(b['cl' + s].quaternion);
      const a = g('ar' + s, P['ar' + s]).multiply(A['ar' + s]), f = g('fo' + s, P['fo' + s]).multiply(A['fo' + s]), h = g('ha' + s, P['ha' + s]).multiply(A['ha' + s]); this.set('ar' + s, a, cg); this.set('fo' + s, f, a); this.set('ha' + s, h, f);
      const t = g('th' + s, P['th' + s]).multiply(A['th' + s]), c = g('ca' + s, P['ca' + s]).multiply(A['ca' + s]); this.set('th' + s, t, P.pelvis); this.set('ca' + s, c, t); this.set('ft' + s, P['ft' + s], c);
      const cu = s === 'L' ? cL : cR, ax = this['ax' + s];
      for (const i of FING) for (let j = 0; j < 3; j++) { const fb = b['f' + i + j + s]; if (!fb) continue; const point = s === 'R' && i === 1 ? 1 - pointR : 1; if (i) fb.quaternion.setFromAxisAngle(ax, cu * point * [.75, .95, .6][j] * (.92 + i * .05)); else fb.quaternion.setFromAxisAngle(this['tx' + s], cu * [.28, .25, .3][j]); }
    }
  }
  eyes(yaw, pitch) { for (const e of ['eyeL', 'eyeR']) this.b[e].rotation.set(pitch, yaw, 0, 'YXZ'); }
  dispose() { this.mesh.skeleton.dispose(); }
}
