// Real people: Microsoft Rocketbox avatars (MIT, see people/LICENSE.txt), re-dressed and repacked.
// load(name) -> shared geometry + materials; make(name) -> a posable person. Every bone rests at identity, so a pose is a set of global rotations.
let T; const cache = new Map();
const base = new URL('../people/', import.meta.url).href;
export const PEOPLE = ['influencer', 'tourist', 'student', 'auntie', 'office', 'moto', 'kid', 'boss', 'bank', 'grandma', 'guard', 'sister', 'driver', 'lady', 'nak'];
const HAS_HAIR = new Set(['influencer', 'student', 'auntie', 'office', 'boss', 'bank', 'grandma', 'sister', 'driver', 'lady', 'nak']);
// a small sculpting pass: [bigger eyes, slimmer jaw, finer nose, fuller lips]
const SHAPE = { influencer: [.20, .11, .10, .10], nak: [.18, .10, .08, .06], sister: [.17, .07, .08, .05], lady: [.12, .06, .08, .04], auntie: [.13, 0, .03, .06], boss: [.12, .05, .06, .06], grandma: [.12, .03, .03, 0], kid: [.22, .03, .10, 0], tourist: [.10, .05, .04, 0], student: [.12, .05, .05, 0], bank: [.12, 0, 0, .03], moto: [.08, .02, 0, 0], driver: [.10, .02, .03, 0], office: [.10, .04, .04, 0], guard: [.05, 0, 0, 0] };
// real lashes, hair by hair: [how many, length mm, curl, thickness, lower lashes, longer towards the outer corner, clusters, eyeliner, wing]
const LASH = { influencer: [46, 8.6, 1.15, .52, .55, .55, .45, 1, .9], nak: [44, 8.2, 1, .46, .5, .5, .2, .7, .3], sister: [40, 6.8, 1, .40, .3, .3, .1, .45, 0], lady: [40, 6.6, .9, .42, .3, .5, .1, .6, .35], auntie: [44, 8.8, 1.3, .62, .5, .2, .5, 1, .2], boss: [46, 7.8, 1, .52, .25, .9, .3, 1.1, 1.3], grandma: [28, 4.6, .7, .32, .15, .2, 0, 0, 0], kid: [38, 6.6, .95, .36, .4, .3, 0, 0, 0], tourist: [30, 5.0, .7, .30, .2, .2, 0, 0, 0], student: [30, 5.0, .6, .34, .15, .2, 0, 0, 0], bank: [28, 4.4, .4, .34, .1, .2, 0, 0, 0], moto: [34, 5.8, .8, .38, .3, .3, 0, 0, 0], driver: [28, 4.8, .6, .32, .2, .2, 0, 0, 0], office: [28, 4.6, .5, .34, .1, .2, 0, 0, 0], guard: [24, 4.0, .5, .28, .1, .1, 0, 0, 0] };
const FOLLOW = ['blink', 'squint', 'wide', 'wink', 'smile', 'cheek', 'browUp', 'browDown'];
const fit = (t, v, deg) => { const n = deg + 1, A = Array.from({ length: n }, () => new Float64Array(n + 1)); for (let i = 0; i < t.length; i++) { const p = [1]; for (let k = 1; k < n; k++) p.push(p[k - 1] * t[i]); for (let r = 0; r < n; r++) { for (let c = 0; c < n; c++) A[r][c] += p[r] * p[c] + (r === c ? 1e-7 : 0); A[r][n] += p[r] * v[i]; } } for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } } const q = A.map((r, i) => r[n] / r[i]); return x => q.reduceRight((s, c) => s * x + c, 0); };
function lashes(n, H, pos, morph) {
  const [cnt, len, curl, thick, low, outer, clump, liner, wing] = LASH[n], e = H.J.eyeL, u = e[0] / .03, V = pos.length / 3, M = k => morph[H.keys.indexOf(k)].array, bl = M('blink'), P = [], I = [], D = FOLLOW.map(() => []), h0 = H.J.head; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const vert = (p, d, extra) => { P.push(p[0] - h0[0], p[1] - h0[1], p[2] - h0[2]); d.forEach((q, k) => { const m = k === 0 || k === 3 ? extra : null, on = k !== 3 || p[0] > 0 ? 1 : 0; D[k].push((q[0] + (m ? m[0] : 0)) * on, (q[1] + (m ? m[1] : 0)) * on, (q[2] + (m ? m[2] : 0)) * on); }); return P.length / 3 - 1; };
  for (const s of [1, -1]) for (const up of [1, 0]) {
    if (!up && !low) continue; const bin = new Map(); let mx = 0; // the lid's edge: in every column the point that closes the furthest
    for (let i = 0; i < V; i++) { const x = (pos[i * 3] * s - e[0]) / u, y = (pos[i * 3 + 1] - e[1]) / u, z = (pos[i * 3 + 2] - e[2]) / u; if (Math.abs(x) > .0175 || Math.abs(y) > .016 || z < -.004) continue; const dy = bl[i * 3 + 1] * (up ? -1 : 1); if (dy <= 0) continue; mx = Math.max(mx, dy); const c = Math.round(x / .0022), o = bin.get(c); if (!o || dy > o[1]) bin.set(c, [i, dy]); }
    let id = [...bin.values()].filter(o => o[1] > mx * (up ? .22 : .30)).map(o => o[0]); if (id.length < 5) continue;
    { const tt = id.map(i => pos[i * 3] * s / u), yy = id.map(i => pos[i * 3 + 1] / u), c0 = tt.reduce((q, x) => q + x, 0) / tt.length, q = fit(tt.map(x => (x - c0) / .015), yy, 2), rr = id.map((_, i) => Math.abs(yy[i] - q((tt[i] - c0) / .015))), md = [...rr].sort((x, y) => x - y)[rr.length >> 1]; const ok = id.filter((_, i) => rr[i] < Math.max(.0011, md * 2.6)); if (ok.length > 5) id = ok; } // one stray fold must not bend the whole lid
    const T1 = id.map(i => (pos[i * 3] * s - e[0]) / (.015 * u)), a = Math.min(...T1), b = Math.max(...T1), f = [1, 2].map(c => fit(T1, id.map(i => pos[i * 3 + c]), 3)), g = FOLLOW.map(k => { const m = M(k); return [0, 1, 2].map(c => fit(T1, id.map(i => m[i * 3 + c]), 3)); });
    const at = t => [s * (e[0] + t * .015 * u), f[0](t), f[1](t) + .0004], dl = t => g.map(q => q.map(w => w(t)));
    const N = Math.round(cnt * (up ? 1 : .62)), L0 = len * .84 / 1000 * u * (up ? 1 : .42) * (up ? 1 : low * 1.6);
    for (let i = 0; i < N; i++) { const k = (i + .5 + (rnd() - .5) * .5) / N, t = a + (b - a) * (.06 + .94 * k), p = at(t), d = dl(t), group = clump * (Math.cos(k * Math.PI * 2 * 7) * .5), L = L0 * (.45 + .55 * Math.sin(Math.PI * Math.min(1, k * .8 + .18)) + outer * .45 * k * k + group * .35) * (.92 + rnd() * .16), side = s * ((k - .32) * 1.05 - Math.sin(k * Math.PI * 2 * 7) * clump * .35 + (rnd() - .5) * .08), w = thick * .74 / 1000 * u * (up ? 1 : .62), base = P.length / 3, S = 5;
      for (let j = 0; j <= S; j++) { const q = j / S, fw = L * (.80 * q - .22 * q * q), hi = L * (up ? .10 * q + .50 * curl * q * q : -(.42 * q + .10 * q * q)), sd = L * side * (.55 * q + .35 * q * q), c = [p[0] + sd, p[1] + hi, p[2] + fw], ww = w * (1 - q) ** .7 * .5 + .00004, ex = up ? [0, -hi * 1.7 - L * q * .35, 0] : [0, 0, 0]; vert([c[0] - ww, c[1], c[2]], d, ex); vert([c[0] + ww, c[1], c[2]], d, ex); if (j) { const v = base + j * 2; I.push(v - 2, v - 1, v, v - 1, v + 1, v); } } }
    if (up && liner) { const base = P.length / 3, S = 26; for (let j = 0; j <= S; j++) { const k = j / S, over = Math.max(0, k - .86) / .14, t = a + (b - a) * Math.min(1, k / .9), p = at(t), d = dl(t), w = liner * (.00035 + .00105 * k) * u * (1 - over * .96), x = p[0] + s * over * wing * .0034 * u, y = p[1] + over * wing * .0022 * u, z = p[2] + .0002 - over * .0016 * u; vert([x, y - .0002, z], d); vert([x, y + w, z - .0001], d); if (j) { const v = base + j * 2; I.push(v - 2, v - 1, v, v - 1, v + 1, v); } } }
  }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); o.setIndex(I); o.morphTargetsRelative = true; o.morphAttributes.position = D.map(d => new T.Float32BufferAttribute(d, 3)); return o;
}
const REST = { all: [.55, .35], influencer: [.75, .5], nak: [.5, .6], sister: [.7, .45], auntie: [.8, .55], kid: [.6, .3], guard: [.7, .4], office: [.4, .5] }; // corners of the mouth and inner brows as they rest
const BODY = { nak: 'influencer' }; // she borrows a body and keeps her own face
let texLoader; const tex = (f, srgb) => new Promise(ok => load3(base + f + '.webp', t => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; ok(t); }, () => ok(null)));
const wait = ms => new Promise(r => setTimeout(r, ms));
function load3(url, ok, bad, n = 0) { texLoader.load(url, ok, undefined, () => n < 2 ? setTimeout(load3, 700 * (n + 1), url, ok, bad, n + 1) : bad()); }
async function bytes(url, n = 0) { try { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return await r.arrayBuffer(); } catch (e) { if (n > 1) throw e; await wait(700 * (n + 1)); return bytes(url, n + 1); } }
// a soft bounce from the steel counter towards the camera keeps eyes out of the dark under an overhead bulb
const fill = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { float f = max(dot(normal, normalize(vViewPosition)), 0.); totalEmissiveRadiance += diffuseColor.rgb * (.06 + .15 * f * f) * vec3(1., .95, .92); }`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  { vec3 d = reflectedLight.directDiffuse; float l = max(d.r, max(d.g, d.b)); reflectedLight.directDiffuse = d * (1.15 / (1. + l * 1.1)); reflectedLight.directSpecular *= .6; }`); };
const lock = m => { m.onBeforeCompile = s => { fill(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);'); }; m.customProgramCacheKey = () => 'lock'; return m; }; // a lock is lit by the head it lies on, whichever side it shows
const wet = (m, moto) => { // eyes are glossy, lips a little, skin is not
  m.onBeforeCompile = s => { fill(s); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  #ifdef USE_MAP
  { float hairK = 1. - smoothstep(.10, .17, max(diffuseColor.r, diffuseColor.g)); roughnessFactor = mix(roughnessFactor, .86, hairK); }
  { vec2 e = vMapUv - vec2(${moto ? '.19,.283' : '.264,.068'}); float k = 1. - smoothstep(.028, .05, length(e)); roughnessFactor = mix(roughnessFactor, .05, k); totalEmissiveRadiance += diffuseColor.rgb * k * .30 + vec3(1., .97, .92) * k * smoothstep(.78, .95, diffuseColor.g) * .5; }
  #endif`); }; m.customProgramCacheKey = () => 'eye' + moto; return m;
};
/** rounds hair and skull: long edges are split and the new points lifted onto the curve the normals describe, so no outline shows corners */
function round(geo, H, u, y0, z0) {
  const at = geo.attributes, P = [...at.position.array], N = [...at.normal.array], U = [...at.uv.array], SI = [...at.skinIndex.array], SW = [...at.skinWeight.array], MO = geo.morphAttributes.position.map(a => [...a.array]); const src = geo.index.array, a0 = H.idx[0], a1 = a0 + H.idx[1], a2 = a1 + H.idx[2];
  const drop = new Set(); if (H.stray) { // a single wisp drawn across the forehead reads as a crack: leave such tiny cards out
    const up = new Map(), find = i => { while (up.get(i) !== i) i = up.get(i); return i; }; for (let i = a1; i < a2; i += 3) { for (let e = 0; e < 3; e++) if (!up.has(src[i + e])) up.set(src[i + e], src[i + e]); const r = find(src[i]); up.set(find(src[i + 1]), r); up.set(find(src[i + 2]), r); }
    const box = new Map(); for (const i of up.keys()) { const r = find(i), b = box.get(r) || [9, -9, 9, 9]; b[0] = Math.min(b[0], P[i * 3]); b[1] = Math.max(b[1], P[i * 3]); b[2] = Math.min(b[2], P[i * 3 + 1]); b[3] = Math.min(b[3], P[i * 3 + 2]); box.set(r, b); }
    for (const [r, b] of box) if (b[0] > -.02 * u && b[1] < .034 * u && b[2] > y0 - .04 * u && b[2] < y0 + .035 * u && b[3] > z0 - .03 * u) for (const i of up.keys()) if (find(i) === r) drop.add(i); }
  const body = [...src.subarray(0, a0)]; let head = [...src.subarray(a0, a1)], lock = [...src.subarray(a1, a2)]; if (drop.size) lock = lock.filter((_, i) => !drop.has(lock[i - i % 3])); const rest = [...src.subarray(a2)];
  const seat = new Map(), hard = new Set(), at3 = i => Math.round(P[i * 3] * 2e4) + '_' + Math.round(P[i * 3 + 1] * 2e4) + '_' + Math.round(P[i * 3 + 2] * 2e4); let key = [];
  for (const i of new Set(head)) { const k = key[i] = at3(i), j = seat.get(k); if (j == null) seat.set(k, i); else if (N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] < .93) hard.add(k); }
  const face = i => P[i * 3 + 2] > z0 - .035 * u && P[i * 3 + 1] < y0 + .045 * u && Math.abs(P[i * 3]) < .062 * u;
  for (let pass = 0; pass < 2; pass++) for (const isLock of [0, 1]) { const tri = isLock ? lock : head, out = [], mid = new Map(); if (!tri.length) continue;
    const cut = (a, b) => { const k = a < b ? a * 65536 + b : b * 65536 + a; let m = mid.get(k); if (m !== undefined) return m; const L = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
      if (L < .013 * u || L > .2 * u || (!isLock && (Math.min(P[a * 3 + 1], P[b * 3 + 1]) < y0 - .10 * u || face(a) || face(b)))) { mid.set(k, -1); return -1; }
      m = P.length / 3; const soft = isLock || !(hard.has(key[a]) || hard.has(key[b])), p = [0, 1, 2].map(c => (P[a * 3 + c] + P[b * 3 + c]) / 2), q = [...p];
      if (soft) for (const i of [a, b]) { const d = [0, 1, 2].reduce((s, c) => s + (p[c] - P[i * 3 + c]) * N[i * 3 + c], 0); for (let c = 0; c < 3; c++) q[c] -= d * N[i * 3 + c] * .25; }
      const nn = [0, 1, 2].map(c => N[a * 3 + c] + N[b * 3 + c]), l = Math.hypot(...nn) || 1; P.push(...q); N.push(...nn.map(x => x / l)); U.push((U[a * 2] + U[b * 2]) / 2, (U[a * 2 + 1] + U[b * 2 + 1]) / 2);
      const w = new Map(); for (const i of [a, b]) for (let c = 0; c < 4; c++) if (SW[i * 4 + c]) w.set(SI[i * 4 + c], (w.get(SI[i * 4 + c]) || 0) + SW[i * 4 + c]); const e = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), t = e.reduce((s, x) => s + x[1], 0) || 1; let left = 255; for (let c = 0; c < 4; c++) { SI.push(e[c]?.[0] ?? 0); const v = e[c] ? Math.min(left, Math.round(e[c][1] / t * 255)) : 0; left -= v; SW.push(v); } SW[SW.length - 4] += left;
      for (const o of MO) for (let c = 0; c < 3; c++) o.push((o[a * 3 + c] + o[b * 3 + c]) / 2);
      if (!isLock) { key[m] = at3(m); if (!soft) hard.add(key[m]); } mid.set(k, m); return m; };
    for (let i = 0; i < tri.length; i += 3) { const a = tri[i], b = tri[i + 1], c = tri[i + 2], x = cut(a, b), y = cut(b, c), z = cut(c, a), n = (x >= 0) + (y >= 0) + (z >= 0);
      if (!n) out.push(a, b, c); else if (n === 3) out.push(a, x, z, x, b, y, z, y, c, x, y, z); else if (n === 1) { if (x >= 0) out.push(a, x, c, x, b, c); else if (y >= 0) out.push(a, b, y, a, y, c); else out.push(a, b, z, z, b, c); }
      else if (x < 0) out.push(z, y, c, a, b, y, a, y, z); else if (y < 0) out.push(a, x, z, x, b, c, x, c, z); else out.push(x, b, y, a, x, y, a, y, c); }
    if (isLock) lock = out; else head = out; }
  if (P.length / 3 > 65000) return; const B = (A, a, k, nz) => new T.BufferAttribute(new A(a), k, nz); geo.setAttribute('position', B(Float32Array, P, 3)); geo.setAttribute('normal', B(Float32Array, N, 3)); geo.setAttribute('uv', B(Float32Array, U, 2)); geo.setAttribute('skinIndex', B(Uint8Array, SI, 4)); geo.setAttribute('skinWeight', B(Uint8Array, SW, 4, true));
  geo.morphAttributes.position = MO.map(o => B(Float32Array, o, 3)); geo.setIndex(B(Uint16Array, [...body, ...head, ...lock, ...rest], 1)); H.idx = [body.length, head.length, lock.length, H.idx[3] || 0];
}
async function build(n) { const s = BODY[n] || n;
  const [buf, b, bn, h, hn, o, g] = await Promise.all([bytes(base + s + '.bin'), tex(s + '_b', 1), tex(s + '_bn'), tex(n + '_h', 1), tex(s + '_hn'), HAS_HAIR.has(n) ? tex(n + '_o', 1) : null, n === 'grandma' ? tex(n + '_g', 1) : null]); if (!b || !h) throw new Error(n + ': picture missing');
  const hl = new Uint32Array(buf, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); let p = 4 + hl;
  const take = (C, c) => { const a = new C(buf, p, c); p += Math.ceil(a.byteLength / 4) * 4; return a; };
  const geo = new T.BufferGeometry(), V = H.n, idx = take(Uint16Array, H.idx.reduce((a, c) => a + c)), q = take(Uint16Array, V * 3), nr = take(Int8Array, V * 4), uv = take(Float32Array, V * 2), si = take(Uint8Array, V * 4), sw = take(Uint8Array, V * 4), mv = take(Uint16Array, H.mv);
  const pos = new Float32Array(V * 3); for (let i = 0; i < V * 3; i++) pos[i] = H.mn[i % 3] + q[i] / 65535 * (H.mx[i % 3] - H.mn[i % 3]);
  const nn = new Float32Array(V * 3); for (let i = 0; i < V; i++) for (let k = 0; k < 3; k++) nn[i * 3 + k] = nr[i * 4 + k] / 127;
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nn, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); geo.setIndex(new T.BufferAttribute(idx, 1));
  geo.morphTargetsRelative = true; geo.morphAttributes.position = H.keys.map(() => { const d = take(Int16Array, H.mv * 3), a = new Float32Array(V * 3), s = H.mmax / 32767; for (let i = 0; i < H.mv; i++) for (let k = 0; k < 3; k++) a[mv[i] * 3 + k] = d[i * 3 + k] * s; return new T.BufferAttribute(a, 3); });
  { // sculpt, and split two one-sided expressions out of the pair: a wink and a crooked smile
    const [ke, kj, kn, kl] = SHAPE[n] || [0, 0, 0, 0], e = H.J.eyeL, u = e[0] / .03, at = geo.morphAttributes.position, A = i => at[H.keys.indexOf(i)].array, y0 = e[1], z0 = e[2], sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    if (H.idx[2]) { // loose locks take the light like the hair they lie on, so their roots disappear into it
      const a0 = H.idx[0], a1 = a0 + H.idx[1], hs = new Set(), ls = new Set(); for (let i = a0; i < a1; i++) hs.add(idx[i]); for (let i = a1; i < a1 + H.idx[2]; i++) ls.add(idx[i]); const hv = [...hs].filter(i => pos[i * 3 + 1] > y0 - .16 * u); const got = [];
      for (const i of ls) { let b = 1e9, k = -1; for (const j of hv) { const d = (pos[i * 3] - pos[j * 3]) ** 2 + (pos[i * 3 + 1] - pos[j * 3 + 1]) ** 2 + (pos[i * 3 + 2] - pos[j * 3 + 2]) ** 2; if (d < b) { b = d; k = j; } } if (k >= 0 && b < (.045 * u) ** 2) got.push(i, k); }
      for (let i = 0; i < got.length; i += 2) for (let c = 0; c < 3; c++) nn[got[i] * 3 + c] = nn[got[i + 1] * 3 + c]; geo.attributes.normal.needsUpdate = true;
    }
    { // a smile that belongs to both sides of the face: corners up and out, lips following in a curve, cheeks rounding
      const pk = A('pucker'), sl = A('smile'), bi = A('browIn'); let m = 0, sy = 0, sw = 0, hw = 0; for (let i = 0; i < V; i++) m = Math.max(m, Math.hypot(pk[i * 3], pk[i * 3 + 1], pk[i * 3 + 2])); for (let i = 0; i < V; i++) { const d = Math.hypot(pk[i * 3], pk[i * 3 + 1], pk[i * 3 + 2]); if (d < m * .5) continue; sy += pos[i * 3 + 1] * d; sw += d; } const my = sy / sw; hw = .0235 * u;
      for (let i = 0; i < V; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ax = Math.abs(x), sg = x < 0 ? -1 : 1, fz = sm(z0 - .05 * u, z0 - .02 * u, z); let ux = 0, uy = 0, uz = 0;
        if (fz > 0 && y < y0 - .012 * u && y > my - .05 * u) { const dy = (y - my) / u, c = Math.exp(-(((ax - hw) / (.0135 * u)) ** 2) - (dy > 0 ? (dy / .020) ** 2 : (dy / .013) ** 2)), lip = Math.min(1.2, ax / hw) ** 2 * Math.exp(-((dy / .011) ** 2)) * (ax < hw * 1.15 ? 1 : 0) * (1 - c), ck = Math.exp(-(((ax - .035 * u) / (.015 * u)) ** 2) - (((y - (y0 - .040 * u)) / (.014 * u)) ** 2));
          uy = (c * .0056 + lip * .0036 - (1 - Math.min(1, ax / hw)) * Math.exp(-((dy / .010) ** 2)) * .0006 + ck * .0021) * u * fz; ux = sg * (c * .0040 + lip * .0016 + ck * .0008) * u * fz; uz = (-c * .0022 + ck * .0026) * u * fz; }
        sl[i * 3] = ux; sl[i * 3 + 1] = uy; sl[i * 3 + 2] = uz; const r = REST[n] || REST.all; pos[i * 3] += ux * r[0]; pos[i * 3 + 1] += uy * r[0] + bi[i * 3 + 1] * r[1]; pos[i * 3 + 2] += uz * r[0]; }
    }
    const one = k => { const s = A(k), d = new Float32Array(V * 3); for (let i = 0; i < V; i++) { const w = sm(-.006 * u, .010 * u, pos[i * 3]); for (let c = 0; c < 3; c++) d[i * 3 + c] = s[i * 3 + c] * w; } return new T.BufferAttribute(d, 3); };
    for (let i = 0; i < V; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; if (y < y0 - .16 * u || z < z0 - .11 * u) continue; const sg = x < 0 ? -1 : 1, dx = x - sg * e[0], dy = y - y0, dz = z - z0, r = Math.hypot(dx, dy, dz) / u, g = ke * (1 - sm(.0135, .030, r));
      if (g > 0) { pos[i * 3] += dx * g * .8; pos[i * 3 + 1] += dy * g; pos[i * 3 + 2] += dz * g * .5; for (const a of at) { a.array[i * 3 + 1] *= 1 + g; } }
      const h = (y0 - y) / u, j = kj * sm(.035, .085, h) * (1 - sm(.125, .15, h)) * sm(.018, .045, Math.abs(x) / u) * sm(-.10, -.03, dz / u); pos[i * 3] -= x * j;
      const q = kn * (1 - sm(.012, .026, Math.hypot(x / u, (h - .036) * .8))) * sm(-.005, .012, dz / u); pos[i * 3] -= x * q * 1.6;
      const l = kl * (1 - sm(.012, .032, Math.hypot(x / u * .7, (h - .068) * 1.5))) * sm(0, .012, dz / u); pos[i * 3 + 2] += l * .03 * u; }
    at.push(one('blink'), one('smile')); H.keys = [...H.keys, 'wink', 'smirk']; geo.userData.lash = lashes(n, H, pos, at); H.stray = n === 'lady'; round(geo, H, u, y0, z0);
  }
  const pale = { tourist: '#dcd6d2', office: '#dcd6d0', student: '#e8e6e4' }[n] || '#ffffff', mats = [], M = o => { const m = new T.MeshStandardMaterial({ metalness: 0, envMapIntensity: .8, color: pale, ...o }); m.onBeforeCompile = fill; m.customProgramCacheKey = () => 'person'; return m; }, ns = k => new T.Vector2(k, k);
  const all = [M({ map: b, normalMap: bn, normalScale: ns(.9), roughness: .82 }), wet(M({ map: h, normalMap: hn, normalScale: ns(.75), roughness: .58 }), n === 'moto'), lock(M({ map: o, roughness: .86, envMapIntensity: .45, alphaTest: .42, side: T.DoubleSide })), M({ map: g, roughness: .15, transparent: true, side: T.DoubleSide, depthWrite: false })];
  let st = 0; H.idx.forEach((c, i) => { if (c) { geo.addGroup(st, c, mats.length); mats.push(all[i]); } st += c; });
  return { n, geo, mats, H };
}
/** the same material with a stronger bounce, for streets lit by shader tricks instead of lamps */
const lits = new Map();
export function lit(m, k) { let c = lits.get(m); if (!c) { c = m.clone(); const f = m.onBeforeCompile, key = m.customProgramCacheKey(); c.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('(.06 + .15 * f * f)', `(${k.toFixed(2)} * (.35 + .65 * f))`); }; c.customProgramCacheKey = () => key + k; lits.set(m, c); } return c; }
export function initPeople(THREE) { T = THREE; texLoader ||= new T.TextureLoader(); }
export function load(n) { let e = cache.get(n); if (!e) { e = { data: null, p: null }; cache.set(n, e); e.p = build(n).then(d => e.data = d).catch(err => { cache.delete(n); console.warn('person', n, err); throw err; }); } return e.p; }
/** keeps at most `max` people in memory; the ones named in `keep` are never dropped */
export function trim(keep, max = 8) { for (const [n, e] of cache) { if (cache.size <= max) break; if (!e.data || keep.has(n)) continue; e.data.geo.dispose(); e.data.geo.userData.lash?.dispose(); for (const m of e.data.mats) { m.map?.dispose(); m.normalMap?.dispose(); m.dispose(); const c = lits.get(m); if (c) { c.dispose(); lits.delete(m); } } cache.delete(n); } }
export const ready = n => cache.get(n)?.data || null;

let lashM; const FING = [0, 1, 2, 3, 4];
export class Person {
  constructor(d) {
    this.d = d; const { H } = d, J = H.J, V = a => new T.Vector3(...a); this.J = J; this.group = new T.Group(); this.b = {}; const inv = [];
    const par = { ...H.parents, thL: 'pelvis', thR: 'pelvis', clL: 'chest', clR: 'chest' };
    const list = H.names.map(n => { const b = new T.Bone(); b.name = n; this.b[n] = b; inv.push(new T.Matrix4().makeTranslation(-J[n][0], -J[n][1], -J[n][2])); return b; });
    H.names.forEach(n => { const p = par[n], b = this.b[n]; if (p) this.b[p].add(b); else this.group.add(b); const o = p ? J[p] : [0, 0, 0]; b.position.set(J[n][0] - o[0], J[n][1] - o[1], J[n][2] - o[2]); b.userData.rest = b.position.clone(); });
    const m = this.mesh = new T.SkinnedMesh(d.geo, d.mats); m.bind(new T.Skeleton(list, inv), new T.Matrix4()); m.frustumCulled = false; m.raycast = () => {}; m.castShadow = true; m.receiveShadow = false; // a waving hand must not bruise a face
    this.group.add(m);
    const l = this.lash = new T.Mesh(d.geo.userData.lash, lashM ||= new T.MeshStandardMaterial({ color: '#120a08', roughness: .55, side: T.DoubleSide })); l.morphTargetInfluences = FOLLOW.map(() => 0); l.raycast = () => {}; l.frustumCulled = false; this.b.head.add(l);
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
  /** lashes ride on the lids */
  lids() { const l = this.lash; l.visible = this.mesh.visible; for (let i = 0; i < FOLLOW.length; i++) l.morphTargetInfluences[i] = this.w[this.k[FOLLOW[i]]]; }
  eyes(yaw, pitch) { for (const e of ['eyeL', 'eyeR']) this.b[e].rotation.set(pitch, yaw, 0, 'YXZ'); }
  /** where the clothes are: highest point over the shoulder at x, and the front of the body at (x, y), read off the triangles themselves */
  body() {
    if (this.d.body) return this.d.body; const P = this.d.geo.attributes.position.array, I = this.d.geo.index.array, J = this.J, hy = J.head[1], cz = J.chest[2], T3 = [], memo = new Map(), end = this.d.H.idx[0] + this.d.H.idx[1];
    for (let i = 0; i < end; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; if (Math.max(P[a + 1], P[b + 1], P[c + 1]) > hy - .5 && Math.min(P[a + 1], P[b + 1], P[c + 1]) < hy && Math.min(Math.abs(P[a]), Math.abs(P[b]), Math.abs(P[c])) < .24) T3.push(a, b, c); }
    const top = x => { const key = 't' + x; if (memo.has(key)) return memo.get(key); let r = [x, -9, cz]; for (let i = 0; i < T3.length; i += 3) for (let e = 0; e < 3; e++) { const a = T3[i + e], b = T3[i + (e + 1) % 3]; if ((P[a] - x) * (P[b] - x) > 0) continue; const k = (x - P[a]) / (P[b] - P[a] || 1), y = P[a + 1] + (P[b + 1] - P[a + 1]) * k; if (y < hy - .02 && y > r[1]) r = [x, y, P[a + 2] + (P[b + 2] - P[a + 2]) * k]; } memo.set(key, r); return r; };
    const front = (x, y) => { const key = x.toFixed(3) + y.toFixed(3); if (memo.has(key)) return memo.get(key); let z = -9; for (let i = 0; i < T3.length; i += 3) { const a = T3[i], b = T3[i + 1], c = T3[i + 2], x1 = P[a] - x, y1 = P[a + 1] - y, x2 = P[b] - x, y2 = P[b + 1] - y, x3 = P[c] - x, y3 = P[c + 1] - y, w1 = x2 * y3 - x3 * y2, w2 = x3 * y1 - x1 * y3, w3 = x1 * y2 - x2 * y1; if ((w1 < 0 || w2 < 0 || w3 < 0) && (w1 > 0 || w2 > 0 || w3 > 0)) continue; const s = w1 + w2 + w3; if (Math.abs(s) < 1e-12) continue; z = Math.max(z, (P[a + 2] * w1 + P[b + 2] * w2 + P[c + 2] * w3) / s); } if (z < -5) z = cz + .1; memo.set(key, z); return z; };
    return this.d.body = { top, front };
  }
  dispose() { this.mesh.skeleton.dispose(); }
}
