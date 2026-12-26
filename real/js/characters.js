// createCharacters(world): everyone who visits the stall, plus Bank and the cat who runs it.
// One person = body + head + hair (three draw calls, shared geometry). Meshes are sculpted in workers while the title screen is up.
import { T, K, initKit, makeSkeleton, ik, clamp, lerp, ss } from './characters-kit.js';
import { MORPHS, FACE, decal, headMaterial } from './characters-face.js';
import { spec, buildModel, buildItem, buildPasser, single, VARIANTS, TYPE_IDS } from './characters-models.js';
import { initPeople, trim, load as loadPerson, ready as personReady, Person } from './people.js';
import { initProps, props, accessories } from './people-props.js';
import { initMask, dress } from './mask.js';
import { KEYS, CKEYS, ANIMS, CAT, LIE, STAND, LOOPS, rest, idle, mood as moodPose, walk } from './characters-anim.js';

// who plays whom
// who plays whom: the person must match the recorded voice (office, student, influencer, auntie, boss, grandma are women; moto, tourist, elephant, bank, guard, me are men)
const WHO = { influencer: ['influencer'], tourist: ['tourist'], student: ['sister'], auntie: ['auntie'], office: ['lady'], moto: ['moto'], kid: ['kid'], bank: ['bank'], grandma: ['grandma'], elephant: ['driver', 'office'], me: ['student'], boss: ['boss'], guard: ['guard'], nak: ['nak'], pret: ['office'], kuman: ['kid'], king: ['bank'] };
const GHOST = { nak: ['#bcdde6', '#74b4dc', .46, 1], pret: ['#b8d4d8', '#6cb4c4', .40, 1.24], kuman: ['#f6eee6', '#a8c4e0', .22, 1] }; // skin tint, inner glow, its strength, height
const PLAYER = { x: 0, y: 1.6, z: 0 }, MI = Object.fromEntries(MORPHS.map((n, i) => [n, i]));
/* expression = blend shape weights; lid 1 closes, -1 opens wide; low = lower lid squeeze; gx/gy gaze */
const EX = {
  neutral: { smile: .06 }, happy: { smile: .62, low: .38, browUp: .04, lid: .03 }, annoyed: { angry: .62, frown: .46, lid: .16, sneer: .08 }, angry: { angry: 1.15, sneer: .30, frown: .34, lid: .05, low: .35 },
  shock: { browUp: .8, browIn: .3, jaw: .60, lid: -.45 }, laugh: { smile: .74, jaw: .40, browUp: .08, low: .55, lid: .16 }, love: { smile: .60, browIn: .30, lid: .12, low: .40 },
  giggle: { smile: .72, jaw: .16, low: .7, lid: .28, browIn: .12 }, sleepy: { lid: .62, jaw: .05 }, sleep: { lid: 1, jaw: .16, frown: .12 }, sip: { pucker: .8, lid: .3, smile: .1, browUp: .1 }, sip0: { pucker: .25, lid: .55, sneer: .5, browUp: .35, frown: .1 }, bliss: { lid: .94, smile: .5, browIn: .55, jaw: .1 },
  excuse: { smile: .32, browUp: .5, browIn: .35, lid: .2, sneer: .1 }, dizzy: { lid: .42, jaw: .28, browIn: .5 }, hero: { angry: .35, smile: .30, lid: -.06, browUp: .1 }, dripping: { lid: .30, frown: .7, browIn: .35, angry: .1 }, shocked: { browUp: .8, jaw: .55, lid: -.45 }, laughing: { smile: .74, jaw: .42, low: .65, lid: .22 }, happyface: { smile: .64, low: .4, browUp: .08 }, stare: { lid: -.3 },
};
/* who they are when nobody is asking: a resting face, and little looks that cross it. wink and smirk are one-sided */
const SELF = {
  influencer: { base: { smile: .20, low: .10, browUp: .10 }, looks: [{ smile: .55, wink: 1, low: .2, browUp: .2 }, { pucker: .75, browUp: .35, low: .15 }, { smile: .62, low: .4 }, { smirk: .8, browUp: .35, lid: .12 }], tilt: .07 },
  tourist: { base: { smile: .30, browUp: .22 }, looks: [{ browUp: .75, jaw: .32, smile: .2, lid: -.3 }, { smile: .7, low: .35, jaw: .12 }, { smirk: .5, browIn: .3, browUp: .3 }] },
  student: { base: { smile: .24, low: .12, browIn: .12 }, looks: [{ smile: .55, low: .5, browIn: .2 }, { press: .5, browUp: .4, browIn: .3 }, { smile: .35, lid: .35, browIn: .3 }], tilt: .05 },
  auntie: { base: { smile: .22, smirk: .25, low: .2 }, looks: [{ browUp: .7, smirk: .8, low: .3 }, { smile: .6, wink: 1, low: .3 }, { pucker: .5, browUp: .5, lid: .1 }], tilt: -.05 },
  office: { base: { smile: .18, lid: .20, browIn: .28 }, looks: [{ smile: .55, browUp: .25, low: .1 }, { lid: .8, jaw: .10, browIn: .3 }, { browUp: .5, press: .5, lid: .1 }] },
  moto: { base: { smirk: .45, smile: .14, lid: .06 }, looks: [{ browUp: .75, smirk: .8 }, { smile: .6, low: .4 }, { smirk: .7, wink: 1 }], tilt: -.06 },
  kid: { base: { smile: .34, low: .1, browUp: .18 }, looks: [{ smile: .8, low: .4, jaw: .16 }, { smirk: .9, browUp: .5 }, { pucker: .8, browUp: .4 }, { browUp: .7, jaw: .25, lid: -.35 }] },
  bank: { base: { smile: .30, lid: .10, low: .1 }, looks: [{ smile: .72, low: .5, jaw: .14 }, { lid: .75, jaw: .22 }, { browUp: .8, smirk: .7 }], tilt: .04 },
  grandma: { base: { smile: .28, low: .28, browIn: .14 }, looks: [{ smile: .55, low: .6 }, { browUp: .5, smirk: .5 }] },
  elephant: { base: { smile: .34, browUp: .14 }, looks: [{ smile: .8, jaw: .18, low: .35 }, { browUp: .75, pucker: .4 }] },
  me: { base: { smile: .20, browIn: .16, browUp: .10 }, looks: [{ smile: .55, low: .3 }, { press: .6, browIn: .5, browUp: .3 }, { browUp: .6, jaw: .12 }] },
  boss: { base: { smirk: .40, browUp: .22, lid: .14 }, looks: [{ browUp: .8, press: .4, lid: .2 }, { smile: .5, lid: .1 }, { pucker: .45, lid: .3, browUp: .3 }], tilt: -.05 },
  guard: { base: { smile: .10, press: .12, angry: .05 }, looks: [{ smile: .5, low: .35, browIn: .2 }, { browUp: .6, press: .5 }, { smirk: .7, low: .2 }] },
  nak: { base: { smile: .16, browIn: .45, lid: .10 }, looks: [{ smile: .45, low: .25, browIn: .4 }, { browUp: .5, browIn: .6, lid: -.1 }], tilt: .09 },
  kuman: { base: { smile: .62, browUp: .1, low: .22 }, looks: [{ smile: .95, jaw: .12, low: .5 }, { smirk: .9, wink: 1 }] },
  pret: { base: { browIn: .6, smile: .06, browUp: .2 }, looks: [{ smile: .5, browIn: .5 }, { pucker: .6, browIn: .6 }] },
};
const VIS = [{ jaw: .30, smile: .12 }, { jaw: .14, pucker: .62 }, { jaw: .10, smile: .30 }, { jaw: .42 }, { jaw: .03, pucker: .12 }, { jaw: .22, pucker: .30 }];
const SPR = {}; // key -> [stiffness, damping]: close to critical, bodies have weight
for (const k of [...KEYS, ...CKEYS]) SPR[k] = /^[LR][oyzxw]$/.test(k) ? [150, 21] : /^[LR][abc]$/.test(k) ? [150, 22] : /^f[LR]/.test(k) ? [1600, 76] : k === 'sq' || k === 'hs' ? [260, 24] : /^[hn]r/.test(k) ? [95, 16] : k === 'py' ? [420, 36] : k === 'lie' ? [60, 15] : /^[tu]\d/.test(k) ? [110, 15] : [130, 19];
const haunted = new Map(); // ghost materials, shared between visits
const CALM = { sq: .16, hs: 0, hrz: .55, hrx: .75, hry: .85, prz: .5, crz: .6, crx: .75, px: .9, py: .8, pry: .7, cry: .8 };

/* ---------------------------------------------------------- model store, shared by every stall in the page */
const store = new Map(), waiting = new Map(), todo = [], fresh = []; let pool = null, jobs = 0;
const toGeo = p => { const g = new T.BufferGeometry(); for (const [k, [a, n]] of Object.entries(p.attributes)) g.setAttribute(k, new T.BufferAttribute(a, n)); g.setIndex(new T.BufferAttribute(p.index, 1)); if (p.morphs) { g.morphAttributes.position = p.morphs.position.map(a => new T.BufferAttribute(a, 3)); g.morphAttributes.normal = p.morphs.normal.map(a => new T.BufferAttribute(a, 3)); g.morphTargetsRelative = true; } g.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 2); return g; };
function finish(key, r) { const m = spec(...key), e = { body: toGeo(r.body), hair: r.hair && r.hair.index.length ? toGeo(r.hair) : null, head: r.head ? toGeo(r.head) : null, decal: r.head ? decal(m.face) : null }; store.set(m.key, e); fresh.push(e); const w = waiting.get(m.key); waiting.delete(m.key); if (w) for (const f of w) f(e); return e; }
const inbox = [], pmemo = new Map();
function personSpec(type, v) { const k = type + v; let m = pmemo.get(k); if (!m) { m = { ...spec(type === 'kuman' ? 'kid' : TYPE_IDS.includes(type) ? type : 'office', type === 'boss' ? 1 : v) }; m.puffy = 0; m.ghost = 0; m.step = type === 'kid' || type === 'kuman' ? .15 : 0; m.jig = []; m.hk = 1; if (type === 'boss') m.scale = 1.58 / 1.7; if (GHOST[type]) m.scale *= GHOST[type][3]; pmemo.set(k, m); } return m; }
function request(type, v, cb, urgent) { const k = spec(type, v).key, e = store.get(k); if (e) { cb?.(e); return; } const w = waiting.get(k); if (w) { if (cb) w.push(cb); if (urgent) { const i = todo.findIndex(q => q[2] === k); if (i > 0) todo.unshift(...todo.splice(i, 1)); } return; } waiting.set(k, cb ? [cb] : []); todo[urgent ? 'unshift' : 'push']([type, v, k]); feed(); }
function feed() {
  if (!pool) { pool = []; try { const n = clamp((navigator.hardwareConcurrency || 4) - 2, 1, 4); for (let i = 0; i < n; i++) { const w = new Worker(new URL('./characters-worker.js', import.meta.url), { type: 'module' }), s = { w, job: null, ok: false }; const dead = () => { const i = pool.indexOf(s); if (i >= 0) pool.splice(i, 1); w.terminate(); if (s.job) { todo.unshift(s.job); s.job = null; } }; w.onerror = e => { e.preventDefault?.(); dead(); }; w.onmessage = e => { if (e.data.ready) { s.ok = true; return feed(); } const j = s.job; s.job = null; if (e.data.err) { console.warn('characters: worker build failed', e.data.err); dead(); todo.unshift(j); } else inbox.push([j, e.data.r]); feed(); }; pool.push(s); } } catch { pool = []; } }
  for (const s of pool) if (s.ok && !s.job && todo.length) { s.job = todo.shift(); s.w.postMessage({ id: ++jobs, type: s.job[0], v: s.job[1] }); }
  if (!todo.length && pool.length && pool.every(s => !s.job) && !waiting.size) { for (const s of pool) s.w.terminate(); pool = []; }
}
const items = new Map(); const getItem = (kind, hex) => { const k = kind + hex; let g = items.get(k); if (!g) items.set(k, g = toGeo(buildItem(kind, hex))); return g; };

export function createCharacters(world, opts = {}) {
  initKit(world.THREE); initPeople(world.THREE); initProps(world.THREE); initMask(world.THREE);
  const scene = world.scene, chars = [], V3 = T.Vector3, v1 = new V3(), v2 = new V3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), e1 = new T.Euler(), m1 = new T.Matrix4();
  let now = 0, counter = 0, age = 0; const lastVar = {};
  const hamC = new V3(...(opts.hammock || [1.2, .75, 2.0])), standSpot = new V3(...(opts.bankStand || [.3, .07, 1.72])), catSpot = new V3(...(opts.catSpot || [2.0, 1.044, -1.05]));

  /* ---- one pooled draw call for droplets, one for every contact shadow */
  const DN = 96, drops = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), new T.MeshStandardMaterial({ roughness: .08, metalness: 0, envMapIntensity: 1.4 }), DN), dp = Array.from({ length: DN }, () => ({ l: 0, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, s: 0, g: 0 })), dm = new T.Matrix4(), dc = new T.Color(); let di = 0;
  drops.frustumCulled = false; drops.visible = false; drops.name = 'char-drops'; for (let i = 0; i < DN; i++) { drops.setMatrixAt(i, dm.makeScale(0, 0, 0)); drops.setColorAt(i, dc.set('#fff')); } scene.add(drops);
  const drop = (p, u, v, w, col, s = .010, l = .9, g = 9) => { const d = dp[di]; d.x = p.x; d.y = p.y; d.z = p.z; d.u = u; d.v = v; d.w = w; d.l = l; d.s = s; d.g = g; drops.setColorAt(di, dc.set(col)); drops.instanceColor.needsUpdate = true; di = (di + 1) % DN; };
  const blobs = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: K.blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: '#000' }), 48); blobs.frustumCulled = false; blobs.renderOrder = 1; blobs.name = 'char-contact'; blobs.raycast = drops.raycast = () => {}; scene.add(blobs);
  const rnd = a => (Math.random() - .5) * 2 * a;

  class Char {
    constructor(type, pos, variant = 0, o = {}) {
      this.maskN = o.mask ?? null; this.spook = !!o.ghost && this.maskN != null;
      const person = WHO[type]?.[variant % WHO[type].length]; let m = person ? personSpec(type, variant) : spec(type, variant); if (this.maskN != null) m = { ...m, handR: null, grip: null }; this.model = m; this.type = type; this.variant = variant; this.seed = (++counter * 2.399) % 6.28; this.isCat = !!m.isCat;
      const g = this.group = new T.Group(); g.name = 'char-' + type; if (pos) g.position.copy(pos); g.scale.setScalar(m.scale);
      const { bones, skeleton } = makeSkeleton(m); this.b = bones; this.skeleton = skeleton; g.add(bones.root);
      this.K = m.isCat ? CKEYS : KEYS; this.p = {}; this.x = {}; this.v = {}; this.mood = 'neutral'; this.moodT = 9; this.t = this.seed; this.anim = null; this.loop = null; this.animT = 0; this.glance = 0; this.glanceT = 1; this.blinkT = 1 + this.seed * .5; this.blink = 0; this.talkT = 0; this.vis = VIS[4]; this.visT = 0; this.phase = 0; this.vel = 0; this.spin = 0; this.jy = 0; this.lieT = 0; this.held = null; this.cup = { x: 0, y: 0, z: 0, r: 0, s: 0 }; this.finger = this.bubble = this.inhJ = 0; this.show = null; this.noInh = false;
      this.ex = new Float32Array(MORPHS.length + 2); this.gx = this.gy = this.sx = this.sy = 0; this.sacT = 0; this.gaze = new V3(); this.cL = this.cR = .35; this.iR = .35;
      this.jig = (m.jig || []).map(([n, gain]) => ({ b: bones[n], gain, x: 0, z: 0, u: 0, w: 0 })); this.hp = new V3(); this.first = true; this.alive = true; this.ready = false;
      if (m.isCat) CAT.base(this.p, this, 0); else rest(this.p, this); for (const k of this.K) { this.x[k] = this.p[k] || 0; this.v[k] = 0; }
      scene.add(g); chars.push(this); this.pose(0); if (person) { const go = () => { if (this.alive) loadPerson(person).then(d => this.wear(d), () => setTimeout(go, 4000)); }; go(); } else request(type, variant, e => this.attach(e), true);
    }
    attach(e) {
      if (!this.alive) return; const m = this.model, gh = m.ghost, g = this.group, mk = (geo, mat) => { const s = new T.SkinnedMesh(geo, mat); s.bind(this.skeleton, new T.Matrix4()); s.frustumCulled = false; s.raycast = () => {}; g.add(s); return s; };
      this.mesh = mk(e.body, m.isCat ? K.cat : gh ? K.ghostBody : K.body); this.mesh.castShadow = this.mesh.receiveShadow = !gh; this.ready = true; if (m.isCat) return;
      const hg = new T.Group(); hg.position.set(0, .082 * m.hk, .024 * m.hk); hg.scale.setScalar(m.hk); this.b.head.add(hg);
      const hm = this.headMat = headMaterial(m.face, e.decal, m.hairC, gh), h = this.head = new T.Mesh(e.head, hm); h.raycast = () => {}; h.frustumCulled = false; h.castShadow = h.receiveShadow = !gh; h.morphTargetInfluences = new Array(MORPHS.length).fill(0); hg.add(h); const u = hm.userData.u;
      h.onBeforeRender = (r, s, cam) => { u.uCamH.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(m1.copy(h.matrixWorld).invert()); u.uH2V.value.setFromMatrix4(m1.multiplyMatrices(cam.matrixWorldInverse, h.matrixWorld)); hm.uniformsNeedUpdate = true; };
      if (e.hair) { this.hair = mk(e.hair, gh ? K.ghostHair : K.hair); this.hair.receiveShadow = true; }
      if (gh) { const d = mk(e.body, K.ghostDepth), hd = new T.Mesh(e.head, K.ghostDepth); hd.morphTargetInfluences = h.morphTargetInfluences; hd.raycast = () => {}; hd.frustumCulled = false; hg.add(hd); d.renderOrder = hd.renderOrder = 4; this.mesh.renderOrder = h.renderOrder = 5; this.hair.renderOrder = 6; }
      this.emotion(0);
    }
    wear(d) {
      if (!this.alive) return; const a = this.av = new Person(d), k = this.avS = 1.392 / a.J.arL[1], t = this.type; a.group.scale.setScalar(k); a.group.position.y = (this.model.step || 0) / this.model.scale; this.group.add(a.group); this.ready = true; this.hang = { L: a.hand.L, R: a.hand.R };
      if (this.maskN != null) { this.fest = dress(a, d, this.maskN, this.spook); if (this.eyeK != null) this.fest.eyes(this.eyeK); if (this.bare) this.fest.unmask(); } else {
      const put = (o, at, x, y, z) => { if (x != null) o.position.set(x, y, z); at.add(o); return o; }, ch = a.J.chest, hd = a.J.head;
      if (t === 'influencer') put(props.ringPhone(-1), a.hand.R); if (t === 'kid') put(props.gun(-1), a.hand.R);
      this.wearing = accessories(t, a, (o, at) => { const j = a.J[at]; o.position.x -= j[0]; o.position.y -= j[1]; o.position.z -= j[2]; a.b[at].add(o); }); if (this.wearing.cam) this.wearing.camRest.copy(this.wearing.cam.position);
      if (t === 'auntie') put(props.tickets(), a.b.chest, 0, 1.075 - ch[1], .33 - ch[2]);
      if (t === 'elephant') put(props.trunkHat(), a.b.head, 0, .165, .012);
      if (t === 'bank') { this.kit = { ph: put(props.phone(1), a.hand.L), jL: put(props.jug(1), a.hand.L), jR: put(props.jug(-1), a.hand.R) }; const P = d.geo.attributes.position; let nz = -9, ny = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) < .008 && P.getY(i) > hd[1] + .03 && P.getY(i) < hd[1] + .12 && P.getZ(i) > nz) { nz = P.getZ(i); ny = P.getY(i); } this.kit.inh = put(props.inhaler(), a.b.head, .007, ny - .013 - hd[1], nz - .013 - hd[2]); }
      if (t === 'grandma') { const soft = d.mats.map((m, i) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.emissive = new T.Color('#1f5a48'); c.emissiveIntensity = .16; return c; }); a.mesh.material = soft; }
      if (t === 'kid' || t === 'kuman') a.b.head.scale.set(1.17, 1.06, 1.10); // a child's head is rounder and bigger for the body
      if (GHOST[t]) { const [c0, e0, k0] = GHOST[t]; a.mesh.material = d.mats.map(m => { let c = haunted.get(t + m.uuid); if (!c) { c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.color.multiply(new T.Color(c0)); c.emissive = new T.Color(e0); c.emissiveMap = m.map; c.emissiveIntensity = k0; haunted.set(t + m.uuid, c); } return c; }); }
      }
      if (this.held) { const h = this.held; this.held = null; this.setHeld(h, this.heldHex); } this.pose(0); this.emotion(0);
    }
    posePerson() {
      const { av: a, b } = this, P = this.P ||= {}, g = (k, x, y) => (P[k] ||= new T.Quaternion()).multiplyQuaternions(x, y); (P.pelvis ||= new T.Quaternion()).copy(b.pelvis.quaternion); g('chest', P.pelvis, b.chest.quaternion); g('head', P.chest, b.head.quaternion);
      for (const s of 'LR') { g('ar' + s, P.chest, b['ar' + s].quaternion); g('fo' + s, P['ar' + s], b['fo' + s].quaternion); g('ha' + s, P['fo' + s], b['ha' + s].quaternion); g('th' + s, P.pelvis, b['th' + s].quaternion); g('ca' + s, P['th' + s], b['sn' + s].quaternion); g('ft' + s, P['ca' + s], b['ft' + s].quaternion); }
      v2.copy(b.pelvis.position).sub(b.pelvis.userData.rest); v2.y += b.root.position.y + (this.x.lie > .5 ? 0 : .006); v2.divideScalar(this.avS); const curl = c => clamp((c - .1) * .95, 0, 1.3); a.pose(P, v2, curl(this.cL), curl(this.cR), this.finger || 0);
      if (this.kit) { const k = this.kit, j = this.show === 'jugs'; k.ph.visible = this.show === 'ph'; k.jL.visible = k.jR.visible = j; k.inh.visible = !this.noInh; }
      const w = this.wearing; if (w?.cam) { const k = this.camUp || 0; w.cam.position.lerpVectors(w.camRest, w.camEye, k); w.cam.position.z += Math.sin(k * Math.PI) * .10; w.strap.scale.y = 1; w.strap.visible = k < .12; w.flash.visible = !!this.snap; }
      this.hp.setFromMatrixPosition(b.head.matrixWorld); this.group.worldToLocal(this.hp);
    }
    facePerson(dt) { // the same feelings, spoken in the avatar's blend shapes
      const f2 = this.face2, self = SELF[this.type]; let m = EX[f2] || EX[this.mood] || EX.neutral;
      if (self && !f2) { // a look lasts about a second, then the face settles back into itself
        if (dt && (this.lookT = (this.lookT ?? 1.2 + this.seed * .4) - dt) < 0) { const on = this.lookX; this.lookX = on || this.talkT > 0 ? null : self.looks[Math.random() * self.looks.length | 0]; this.lookT = this.lookX ? .8 + Math.random() * .7 : 1.6 + Math.random() * 3; }
        if (this.mood === 'neutral') m = this.lookX || self.base; else if (this.mood === 'happy' || this.mood === 'love') m = { ...m, smirk: (self.base.smirk || 0) * .6, wink: this.moodT > .5 && this.moodT < 1 && self.looks.some(l => l.wink) ? 1 : 0, browUp: (m.browUp || 0) + (self.base.browUp || 0) * .5 };
      }
      const beat = this.talkT > 0 ? Math.max(0, Math.sin(this.t * 3.3 + this.seed) * Math.sin(this.t * 1.9)) : 0, a = this.av, e = this.fx ||= {}, k = dt ? 1 - Math.exp(-9 * dt) : 1, kt = dt ? 1 - Math.exp(-22 * dt) : 1, talk = this.talkT > 0 && f2 !== 'sleep' && f2 !== 'sip', v = talk ? this.vis : 0, want = { stretch: (m.smile || 0) * .35, smile: m.frown || m.angry || m.jaw > .5 ? (m.smile || 0) : Math.min(1.3, .06 + (m.smile || 0) * 1.55), cheek: (m.smile || 0) * .95 + (m.low || 0) * .25, squint: (m.low || 0) * .5, browUp: (m.browUp || 0) * .8 + (m.angry ? 0 : .14 + (m.smile || 0) * .4), browIn: (m.browIn || 0) * .8 + (m.browUp || 0) * .5, browDown: (m.angry || 0) * .85, frown: (m.frown || 0) * 1.05, sneer: (m.sneer || 0) * .8 + (m.angry || 0) * .12, press: (m.angry || 0) * .35 + (m.press || 0), smirk: (m.smirk || 0) * 1.25, wink: m.wink || 0, jaw: (m.jaw || 0) * .62, upper: (m.jaw || 0) * (m.smile || 0) * .9 + (m.smile || 0) * .22, pucker: (m.pucker || 0) * .8, aa: 0, O: 0, E: 0, PP: 0, wide: Math.max(0, -(m.lid || 0)) * 1.4 };
      want.browUp += beat * .7; if (v) { want.wink = 0; want.aa = v.pucker ? 0 : v.jaw * 1.5; want.O = (v.pucker || 0) * 1.05; want.E = (v.smile || 0) * 1.2; want.jaw *= .35; want.press = 0; want.smile *= .75; }
      for (const n in want) { const fast = n === 'wink' || n === 'aa' || n === 'O' || n === 'E' || n === 'jaw'; e[n] = lerp(e[n] ?? want[n], want[n], fast ? kt : k); const i = a.k[n]; if (i != null) a.w[i] = e[n]; }
      const b = this.blink, bl = b > 0 ? ss(0, .07, b) * ss(.17, .10, b) : 0, lid = Math.max(0, m.lid || 0) + (this.model.isBank ? .12 : 0); e.lid = lerp(e.lid ?? lid, lid, k); a.w[a.k.blink] = clamp(Math.max(e.lid, bl)); a.lids();
      let gx = 0, gy = 0; const cam = world.camera; if (cam && f2 !== 'dizzy') { const h = a.b.head; h.getWorldQuaternion(q3).invert(); v1.setFromMatrixPosition(cam.matrixWorld).sub(v2.setFromMatrixPosition(a.b.eyeL.matrixWorld)).applyQuaternion(q3).normalize(); gx = Math.atan2(v1.x, v1.z); gy = -Math.asin(clamp(v1.y, -1, 1)); if (Math.abs(gx) > .75) gx = gy = 0; }
      this.gx = lerp(this.gx, clamp(gx, -.42, .42) + this.sx * .5, dt ? 1 - Math.exp(-16 * dt) : 1); this.gy = lerp(this.gy, clamp(gy, -.22, .26) + this.sy * .5, dt ? 1 - Math.exp(-16 * dt) : 1); a.eyes(this.gx, this.gy);
    }
    /* ---- public API */
    headPos() { if (this.isCat) { this.b.head.updateWorldMatrix(true, false); return v1.set(0, .025, .01).applyMatrix4(this.b.head.matrixWorld).clone(); } if (this.av) { this.av.b.head.updateWorldMatrix(true, false); return v1.set(0, .13, .03).applyMatrix4(this.av.b.head.matrixWorld).clone(); } this.b.head.updateWorldMatrix(true, false); v1.set(0, .082 * this.model.hk, .024).applyMatrix4(this.b.head.matrixWorld); v1.y += this.model.step || 0; return v1.clone(); }
    moveTo(target, speed = 1.2, onArrive) { if (this.lieT) { this.lieT = 0; this.anim = null; this.loop = null; } this.hop = null; this.target = target.clone ? target.clone() : new V3(target.x, target.y || 0, target.z); this.speed = speed; this.onArrive = onArrive; this.look = null; return this; }
    face(p) { this.look = p ? new V3(p.x, p.y || 0, p.z) : null; return this; }
    setMood(m) {
      if (!['neutral', 'happy', 'annoyed', 'angry', 'shock', 'laugh', 'love'].includes(m)) m = 'neutral'; if (m === this.mood) return this; this.mood = m; this.moodT = 0; this.blinkT = .05; if (this.loop === 'impatient' && m !== 'annoyed' && m !== 'angry') { this.loop = null; if (this.anim === 'impatient') this.anim = null; }
      if (!this.isCat) { if (m === 'shock') { this.kick('crx', -1.1); this.kick('hrx', -.8); } else if (m === 'happy' || m === 'love' || m === 'laugh') this.kick('hrx', -.7); else if (m === 'angry') this.kick('hrx', 1.1); else if (m === 'annoyed') this.kick('hrz', .8); } return this;
    }
    talk(s = 1.5) { this.talkT = Math.max(this.talkT, s); return this; }
    play(a) {
      if (!a || a === 'idle' || a === 'none') { this.anim = this.loop = null; if (this.type === 'bank') return this.play('hammock'); return this; }
      const set = this.isCat ? CAT : this.type === 'bank' ? ANIMS.bank : ANIMS.customer; if (!set[a] || a === 'base') return this;
      if (this.type === 'bank') { if (a !== 'sip') this.setHeld(null); if (LIE.has(a) && !this.lieT) this.toHammock(); if (STAND.has(a) && this.lieT) this.toStand(); }
      if (this.anim === a && LOOPS.has(a)) return this; this.anim = a; this.animT = 0; this.f1 = 0; this.stI = -1; this.drip = 0; this.cup.s = 0; if (LOOPS.has(a)) this.loop = a; return this;
    }
    remove() { if (!this.alive) return; this.alive = false; const i = chars.indexOf(this); if (i >= 0) chars.splice(i, 1); scene.remove(this.group); this.headMat?.dispose(); this.skeleton.dispose(); this.fest?.dispose(); this.av?.dispose(); this.target = this.onArrive = null; } // geometry, decals and materials stay shared
    /* ---- festival mask: designs 0-4, 4 is the champion's */
    get masked() { return this.maskN != null && !this.bare; }
    unmask() { if (this.maskN != null) { this.bare = true; this.fest?.unmask(); } return this; }
    eyes(k) { this.eyeK = k; this.fest?.eyes(k); return this; }
    ring(force) { this.fest?.ring(force); return this; } // a ghost's bell only moves when forced
    set away(b) { this.gone = !!b; this.group.visible = !b; } get away() { return !!this.gone; } // out of sight, shadow too
    /* ---- extras */
    setDrink(hex, pack, top) { this.dk = [pack, top]; this.setHeld(hex ? 'drink' : null, hex || undefined); return this; }
    handPos() { if (this.hang?.L) { this.hang.L.updateWorldMatrix(true, false); return v1.set(-.048, -.095, .02).applyMatrix4(this.hang.L.matrixWorld).clone(); } const p = this.headPos(); p.y -= .4; return p; }
    setHeld(kind, hex) { if (kind === this.held && !hex) return; this.item?.removeFromParent(); this.item = null; this.held = kind; if (hex) this.heldHex = hex; if (kind && this.hang) this.hang.L.add(this.item = kind === 'drink' ? props.drink(1, hex || this.heldHex || '#c87830', ...(this.dk || [])) : props.phone(1)); }
    emote() {} // feelings are acted, not floated above heads
    kick(k, v) { this.v[k] += v; }
    handWorld(h, out) { const b = this.b[h]; b.updateWorldMatrix(true, false); return out.setFromMatrixPosition(b.matrixWorld); }
    spray(col, n, pow, spread = .12) { if (this.isCat || this.gone) return; const p = this.headPos(); p.y -= .35; const f = this.group.rotation.y; p.x += Math.sin(f) * .3; p.z += Math.cos(f) * .3; for (let i = 0; i < n; i++) drop({ x: p.x + rnd(spread), y: p.y + rnd(.06), z: p.z + rnd(.06) }, rnd(pow * .45) + Math.sin(f) * pow * .3, pow * (.5 + Math.random() * .6), rnd(pow * .3) + Math.cos(f) * pow * .3, col, .004 + Math.random() * .007); }
    squirt() { const p = this.handWorld('haR', v2); v1.set(0, .05, 1).applyQuaternion(this.group.quaternion); p.y += .06; p.addScaledVector(v1, .32); for (let i = 0; i < 2; i++) drop(p, v1.x * 3.6 + rnd(.12), 1.9 + rnd(.12), v1.z * 3.6 + rnd(.12), '#7f9aa6', .003 + Math.random() * .004, .7); }
    puffFeet() {}
    toHammock() { const d = Math.hypot(this.group.position.x - hamC.x, this.group.position.z - hamC.z), go = () => { this.lieT = 1; this.hop = { a: this.group.position.clone(), b: new V3(hamC.x, 0, hamC.z), t: 0, d: 1.0, h: .10, yaw: hamYaw }; this.look = null; }; if (d < .05) { this.lieT = 1; this.group.rotation.y = hamYaw; } else if (d > 1.6) { const a = this.anim; this.moveTo(standSpot, 1.3, () => { go(); this.play(a || 'hammock'); }); } else go(); }
    toStand() { this.lieT = 0; this.hop = { a: this.group.position.clone(), b: standSpot, t: 0, d: .8, h: .08, yaw: Math.atan2(PLAYER.x - standSpot.x, PLAYER.z - standSpot.z) }; this.look = new V3(PLAYER.x, 0, PLAYER.z); }

    /* ---- per frame */
    update(dt) {
      this.t += dt; this.moodT += dt; if (this.owl > 0) this.owl -= dt; this.animT += dt; const g = this.group, { p, x, v } = this; this.face2 = null; this.jy = 0; this.spin = 0; this.finger = 0; this.show = null; this.bubble = 0; this.inhJ = 0; this.noInh = false; this.yawn = 0;
      let yaw = this.homeYaw || 0, moving = false;
      if (this.hop) { const h = this.hop; h.t += dt / h.d; const k = clamp(h.t), e = ss(0, 1, k); g.position.lerpVectors(h.a, h.b, e); this.jy = Math.sin(k * Math.PI) * h.h; yaw = h.yaw; if (k >= 1) { this.hop = null; this.homeYaw = h.yaw; } }
      else if (this.target) {
        const dx = this.target.x - g.position.x, dz = this.target.z - g.position.z, d = Math.hypot(dx, dz), sp = this.speed * clamp(.35 + d * 2.2, 0, 1), st = Math.min(d, sp * dt); moving = true;
        if (d > 1e-4) { g.position.x += dx / d * st; g.position.z += dz / d * st; } g.position.y = lerp(g.position.y, this.target.y, 1 - Math.exp(-10 * dt)); if (d > .04) yaw = Math.atan2(dx, dz); else yaw = g.rotation.y;
        this.phase += st * 3.6 / this.model.scale; this.vel = lerp(this.vel, sp, 1 - Math.exp(-9 * dt));
        if (d - st < .012) { g.position.copy(this.target); this.target = null; const f = this.onArrive; this.onArrive = null; if (f) f(this); if (!this.alive) return; }
      }
      if (!moving) { this.vel = lerp(this.vel, 0, 1 - Math.exp(-9 * dt)); if (this.look && !this.hop && !this.lieT) yaw = Math.atan2(this.look.x - g.position.x, this.look.z - g.position.z); else if (this.lieT && !this.hop) yaw = hamYaw; }
      let dy = (yaw - g.rotation.y) % (Math.PI * 2); if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2; g.rotation.y += dy * (1 - Math.exp(-(this.isCat ? 5 : 6) * dt));
      if ((this.glanceT -= dt) < 0) { this.glance = Math.random() < .55 ? 0 : rnd(1); this.glanceT = 1.4 + Math.random() * 3; if (Math.random() < .5) this.blinkT = 0; }
      if ((this.blinkT -= dt) < 0) { this.blink = this.isCat ? .32 : .17; this.blinkT = Math.random() < .14 ? .28 : 2 + Math.random() * 3.6; } this.blink = Math.max(0, this.blink - dt);
      if ((this.sacT -= dt) < 0) { const away = !(this.talkT > 0) && this.sx < .1 && this.sx > -.1 && Math.random() < .16; this.sacT = away ? .45 + Math.random() * .5 : .25 + Math.random() * 1.1; this.sx = away ? (Math.random() < .5 ? -1 : 1) * (.3 + Math.random() * .3) : rnd(.03); this.sy = away ? rnd(.22) : rnd(.02); }
      if (this.talkT > 0) { this.talkT -= dt; if ((this.visT -= dt) < 0) { this.visT = .08 + Math.random() * .08; let n; do n = VIS[Math.random() * VIS.length | 0]; while (n === this.vis); this.vis = n; } }
      if (this.isCat) { CAT.base(p, this, this.t); const a = this.anim || 'sit'; if (CAT[a](p, this, this.animT) === false) { this.anim = this.loop; this.cup.s = 0; } if (this.mood === 'happy' || this.mood === 'love') { p.nrx -= .1; p.nrz += .12; } if (this.mood === 'angry') p.er = -.6; if (this.talkT > 0) p.nrx -= .12; const L = K.cat.userData.u.uLid, lt = this.face2 === 'sleep' ? 1 : this.face2 === 'stare' ? 0 : this.face2 === 'annoyed' ? .42 : this.blink > .05 ? 1 : .16; L.value = lerp(L.value, lt, 1 - Math.exp(-14 * dt)); }
      else {
        rest(p, this); this.isDangling = !!this.lieT; const lying = this.lieT;
        if (!lying && this.type !== 'bank' && !moving) idle(p, this, this.t); else if (!lying && !moving) { p.hry += this.glance * .4; const w = Math.sin(this.t * .6); p.px += w * .02; p.crz += w * .04; }
        if (this.held === 'drink') { p.Lo = .15; p.Ly = -.16; p.Lz = .24; p.Lw = 1; p.La = -1.45; p.Lb = -.35; p.Lc = 0; } else if (this.held === 'phone' && this.anim !== 'film') this.setHeld(null);
        if (!lying && !(this.anim === 'impatient' && this.mood === 'annoyed')) moodPose(p, this, this.t);
        const set = this.type === 'bank' ? ANIMS.bank : ANIMS.customer; if (this.anim && !(moving && this.anim === 'impatient')) { const f = set[this.anim]; if (f(p, this, this.animT) === false) { this.f1 = 0; this.anim = this.loop; this.animT = 0; if (!this.anim && this.type === 'bank' && this.lieT) this.anim = this.loop = 'hammock'; } }
        p.lie = this.lieT; if (this.vel > .02) walk(p, this, this.phase, this.vel);
        if (this.talkT > 0) { p.hrx += Math.sin(this.t * 6.1) * .035 + Math.sin(this.t * 2.3) * .03; p.hrz += Math.sin(this.t * 2.9) * .05; if (!this.anim && !this.held && !moving && this.model.grip !== 'board' && this.model.handR !== 'gun' && this.type !== 'grandma' && !lying) { p.Lo = .23 + Math.sin(this.t * 3.1) * .04; p.Ly = -.16 + Math.sin(this.t * 4.3) * .04; p.Lz = .22; } }
        if (this.type === 'grandma') this.jy += .04 + Math.sin(this.t * 1.1) * .018; if (this.spook) this.jy += .055 + Math.sin(this.t * 1.25) * .03; if (this.masked && this.anim === 'sip' && this.held) { const k = ss(0, .35, this.animT) * ss(2.15, 1.85, this.animT); p.Ly -= .235 * k; p.Lz += .02 * k; p.hrx -= .16 * k; } this.jy *= this.hop ? 1 : .7; for (const k in CALM) p[k] *= CALM[k]; p.pry += 0;
      }
      const n = Math.min(4, Math.ceil(dt / .009)), h = dt / n; for (const k of this.K) { const [s, d] = SPR[k], tg = p[k]; let a = x[k], b = v[k]; for (let i = 0; i < n; i++) { b += ((tg - a) * s - b * d) * h; a += b * h; } x[k] = a; v[k] = b; }
      this.pose(dt); this.jiggle(dt); this.fest?.update(dt, this.t); if (this.av || this.head) this.emotion(dt);
    }
    emotion(dt) { if (this.av) return this.facePerson(dt); if (!this.head) return; // blend shapes, lids and gaze
      const f2 = this.face2, m = EX[f2] || EX[this.mood] || EX.neutral, e = this.ex, k = dt ? 1 - Math.exp(-11 * dt) : 1, kt = dt ? 1 - Math.exp(-24 * dt) : 1, talk = this.talkT > 0 && f2 !== 'sleep' && f2 !== 'sip' ? 1 : 0, strong = EX[f2] ? 1 : lerp(.95, 1, clamp(1.5 - this.moodT * .3)), inf = this.head.morphTargetInfluences, u = this.headMat.userData.u, t = this.t;
      for (const n of MORPHS) { const i = MI[n]; let a = (m[n] || 0) * strong; if (talk) { const v = this.vis[n] || 0; a = n === 'jaw' || n === 'pucker' ? Math.max(a * .35, v) : Math.max(a * .8, v); if (n === 'browUp') a += .22 * Math.max(0, Math.sin(t * 2.7)); } else if (n === 'jaw' && f2 === 'sleep') a += .05 * Math.sin(t * 1.75); e[i] = lerp(e[i], a, n === 'jaw' || n === 'pucker' ? kt : k); inf[i] = e[i]; }
      const L = MORPHS.length; e[L] = lerp(e[L], (m.lid || 0) * strong, k); e[L + 1] = lerp(e[L + 1], (m.low || 0) * strong, k); const b = this.blink, bl = b > 0 ? ss(0, .07, b) * ss(.17, .11, b) : 0;
      // look at the player unless asleep or glancing about
      const tired = this.model.isBank ? .20 : this.model.puffy ? .08 : .02; let gx = this.glance * .16, gy = 0; const cam = world.camera; if (cam && f2 !== 'dizzy') { this.gaze.setFromMatrixPosition(cam.matrixWorld); this.head.worldToLocal(this.gaze); const r = Math.max(this.gaze.z, .15); gx = clamp(this.gaze.x / r, -.42, .42) + (this.glanceT > 1 && !this.lieT ? this.glance * .10 : 0); gy = clamp(this.gaze.y / r, -.28, .24); } if (f2 === 'giggle' || this.show === 'ph') { gx = .05; gy = -.2; } if (f2 === 'dizzy') { gx = Math.cos(t * 5) * .35; gy = Math.sin(t * 5) * .2; } if (f2 === 'bliss') gy = .3; const gk = dt ? 1 - Math.exp(-32 * dt) : 1; this.gx = lerp(this.gx, clamp(gx + this.sx, -.46, .46), gk); this.gy = lerp(this.gy, gy + this.sy, gk);
      const lid = clamp(Math.max(e[L] + tired * (1 - Math.abs(e[L])) - this.gy * .5, bl), -1, 1); u.uLids.value.x = lid; u.uLids.value.y = clamp(lid + (bl ? 0 : .008 * Math.sin(this.seed * 7)), -1, 1); u.uLids.value.z = e[L + 1] + bl * .3; u.uLook.value.set(this.gx, this.gy, (this.mood === 'love' ? .25 : this.mood === 'shock' ? .16 : .27) + Math.sin(t * .7) * .008, ss(.02, .10, e[MI.jaw]));
    }
    pose(dt) {
      const { b, x, model: m } = this; if (this.isCat) return this.poseCat();
      const s = m.rig, A = (s.a1 + s.a2) / .41, AZ = A * .86, lie = x.lie, br = Math.sin(this.t * (lie > .5 ? 1.5 : 1.75) + this.seed), up = 1 + x.sq * .5;
      b.root.scale.set(1, up, 1); b.root.position.y = this.jy;
      const py = b.pelvis.userData.rest.y, hy = (hamC.y - .13) / m.scale; // sagging into the cloth
      b.pelvis.position.set(x.px, lerp(py + x.py - .008, hy, lie), x.pz + lie * .02); b.pelvis.rotation.set(x.prx - lie * 1.02, x.pry, x.prz); if (this.spin) lie > .5 ? b.pelvis.quaternion.premultiply(q1.setFromAxisAngle(v1.set(0, .5, -.86).normalize(), this.spin)) : b.pelvis.rotation.y += this.spin;
      b.chest.rotation.set(x.crx + lie * .14 + br * .008, x.cry, x.crz); b.chest.scale.set(1 + br * .004, 1, 1 + br * .012); b.head.rotation.set(x.hrx + lie * .40 - br * .006, x.hry - lie * .72, x.hrz + lie * .10, 'YXZ'); if (this.owl > 0) { b.head.rotation.y += 1.25 * Math.min(1, Math.sin(Math.max(0, this.owl) / 1.5 * Math.PI) * 1.8); }
      for (const [k, q] of [['L', 1], ['R', -1]]) {
        const a = k === 'L' ? [x.Lo, x.Ly, x.Lz, x.Lw, x.La, x.Lb, x.Lc] : [x.Ro, x.Ry, x.Rz, x.Rw, x.Ra, x.Rb, x.Rc], sh = b['ar' + k], sr = sh.userData.rest, raise = clamp(a[1] + .1, 0, .5);
        sh.position.set(sr.x - q * raise * .05, sr.y + br * .004 + raise * .11, sr.z); const ho = m.puffy ? .05 : 0;
        const qq = ik(sh, b['fo' + k], sh.position, q * (a[0] * A + ho), sr.y + a[1] * A, a[2] * AZ + s.sz, s.a1, s.a2, q * .34, -.75, -.6, 1), hb = b['ha' + k];
        const w = clamp(a[3]); if (w > .01) { q1.copy(qq).invert(); q2.setFromEuler(e1.set(a[4], a[5], a[6], 'YXZ')); q1.multiply(q2); hb.quaternion.setFromEuler(e1.set(0, 0, 0)).slerp(q1, w); const an = 2 * Math.acos(clamp(Math.abs(hb.quaternion.w))); if (an > 1.35) { q1.identity(); hb.quaternion.slerp(q1, 1 - 1.35 / an); } } else hb.quaternion.setFromEuler(e1.set(-.10, 0, q * -.06));
        const grip = (k === 'R' && (m.handR || this.show === 'jugs')) || m.grip || (k === 'L' && (this.held || this.show)) ? 1 : 0, want = grip ? (k === 'L' && this.held === 'drink' ? .85 : 1.15) : this.anim === 'wai' ? .03 : a[1] > .02 ? .10 : .34 + .05 * Math.sin(this.t * .7 + q), c = k === 'L' ? 'cL' : 'cR'; this[c] = dt ? lerp(this[c], k === 'R' && this.finger ? 1.45 : want, 1 - Math.exp(-9 * dt)) : want; b['fg' + k].rotation.z = -q * this[c]; const ix = k === 'R' && this.finger ? .02 : this[c] * .88; b['ix' + k].rotation.z = -q * (k === 'R' ? (this.iR = dt ? lerp(this.iR, ix, 1 - Math.exp(-9 * dt)) : ix) : ix);
        const f = k === 'L' ? [x.fLx, x.fLy, x.fLz, x.fLr] : [x.fRx, x.fRy, x.fRz, x.fRr], an = s.hy - s.l1 - s.l2, dg = k === 'R', sx = q * (s.hip + (m.puffy ? .025 : .012));
        v1.set(sx + f[0] * 1.5, an + Math.max(0, f[1]) * 1.6, f[2] * 1.9 - (q > 0 ? .02 : 0)); if (lie > .001) { v2.set(dg ? -.35 + f[0] : .06, dg ? hy - .34 + f[1] : hy + .10, dg ? .34 + f[2] : .78); v1.lerp(v2, lie); }
        v1.sub(b.pelvis.position).applyQuaternion(q3.copy(b.pelvis.quaternion).invert());
        const lq = ik(b['th' + k], b['sn' + k], b['th' + k].position, v1.x, v1.y, v1.z, s.l1, s.l2, q * .14, .15 + lie * .6, 1, -1);
        q1.copy(b.pelvis.quaternion).multiply(lq).invert(); q2.setFromEuler(e1.set(f[3] * .8, q * .10, 0)); b['ft' + k].quaternion.copy(q1.multiply(q2)); if (lie > .01) { q2.setFromEuler(e1.set(.35 + f[3] * .6, 0, 0)); b['ft' + k].quaternion.slerp(q2, lie); }
      }
      if (m.isBank) { const tiny = 1e-4, set = (n, on) => { const c = b[n].scale.x, t = on ? 1 : tiny; b[n].scale.setScalar(dt ? Math.max(tiny, lerp(c, t, 1 - Math.exp(-22 * dt))) : t); }; set('ph', this.show === 'ph'); set('jL', this.show === 'jugs'); set('jR', this.show === 'jugs'); set('inh', !this.noInh); b.inh.position.copy(b.inh.userData.rest); b.inh.position.y += this.inhJ * .004; b.inh.rotation.z = this.talkT > 0 ? Math.sin(this.t * 15) * .06 : 0; }
      b.head.getWorldPosition(v1); this.group.worldToLocal(v1); this.hp.copy(v1); if (this.av) this.posePerson();
    }
    poseCat() {
      const { b, x } = this, r = n => b[n].userData.rest; b.root.scale.set(1, 1 + x.sq * .5, 1);
      b.hip.position.copy(r('hip')); b.hip.position.y += x.hy; b.hip.position.z += x.hz; b.hip.rotation.set(x.hrx, 0, x.hrz); b.chest.position.copy(r('chest')); b.chest.position.x += x.cx; b.chest.position.y += x.cy; b.chest.position.z += x.cz; b.chest.rotation.set(x.crx, 0, x.crz); b.chest.scale.setScalar(1 + Math.sin(this.t * 2) * .008);
      b.head.position.copy(r('head')); b.head.position.x += x.nx; b.head.position.y += x.ny; b.head.position.z += x.nz; b.head.rotation.set(x.nrx - .04, x.nry, x.nrz, 'YXZ');
      for (const k of 'LR') { const p = b['p' + k]; p.position.copy(r('p' + k)); p.position.x += x[k + 'x']; p.position.y += x[k + 'y'] * .8; p.position.z += x[k + 'z']; b['ea' + k].rotation.z = (k === 'L' ? -1 : 1) * x.er * .7; }
      for (let i = 1; i < 6; i++) b['q' + i].rotation.set(x['u' + i], x['t' + i], 0, 'YXZ');
      const c = this.cup; b.cup.position.set(c.x, c.y, c.z); b.cup.rotation.x = c.r; b.cup.scale.setScalar(Math.max(c.s, 1e-4)); b.head.getWorldPosition(v1); this.group.worldToLocal(v1); this.hp.copy(v1);
    }
    jiggle(dt) { // trunk, ears, shoulder bag: pendulums dragged around by the body
      if (!dt || !this.jig.length) return; const hp = this.hp; if (this.first) { this.lastHp = hp.clone(); this.lastG = this.group.position.clone(); this.lastY = this.group.rotation.y; this.first = false; }
      const c = Math.cos(this.group.rotation.y), s = Math.sin(this.group.rotation.y), gx = (this.group.position.x - this.lastG.x) / dt, gz = (this.group.position.z - this.lastG.z) / dt; let vx = (hp.x - this.lastHp.x) / dt + gx * c - gz * s, vz = (hp.z - this.lastHp.z) / dt + gx * s + gz * c, vy = (hp.y - this.lastHp.y) / dt; vx += clamp((this.group.rotation.y - this.lastY) / dt, -6, 6) * .25; this.lastHp.copy(hp); this.lastG.copy(this.group.position); this.lastY = this.group.rotation.y;
      vx = clamp(vx, -2, 2); vy = clamp(vy, -2, 2); vz = clamp(vz, -2, 2); const n = Math.min(4, Math.ceil(dt / .009)), h = dt / n, H = this.isCat ? { x: 0, z: 0 } : this.b.head.rotation;
      for (const j of this.jig) { const tx = clamp((vz * .4 - vy * .3) * j.gain, -.6, .6) - H.x * .25 * Math.sign(j.gain) + Math.sin(this.t * 1.3 + j.gain * 5) * .012, tz = clamp(-vx * .4 * j.gain, -.6, .6) - H.z * .35 * j.gain; for (let i = 0; i < n; i++) { j.u += ((tx - j.x) * 80 - j.u * 9) * h; j.x += j.u * h; j.w += ((tz - j.z) * 80 - j.w * 9) * h; j.z += j.w * h; } j.b.rotation.x = j.x; j.b.rotation.z = j.z; }
      if (this.model.puffy) for (const [n, q] of [['eL', 1], ['eR', -1]]) this.b[n].rotation.y = -q * (.22 + Math.sin(this.t * (this.anim === 'dance' ? 5 : 1.3)) * .08 - Math.abs(vy) * .2);
    }
  }

  const hamYaw = -Math.PI / 2; // feet towards -X, so the near leg dangles on the player's side
  const bank = new Char('bank', new V3(hamC.x, 0, hamC.z)); bank.lieT = 1; bank.x.lie = 1; bank.homeYaw = bank.group.rotation.y = hamYaw; bank.play('hammock');
  const cat = new Char('cat', catSpot); cat.homeYaw = cat.group.rotation.y = Math.atan2(PLAYER.x - catSpot.x, PLAYER.z - catSpot.z) * .8; cat.play('sit');
  request('cat', 0);
  // people are fetched when a stage is going to need them, one at a time, so a visitor who only looks at the title downloads little
  const asked = new Set(), line = []; let walking = false;
  function tidy(types) { const keep = new Set(['bank', ...types.flatMap(t => WHO[t] || [])]); trim(keep); for (const n of asked) if (!personReady(n)) asked.delete(n); }
  function want(types) { for (const t of types) for (const n of WHO[t] || []) if (!asked.has(n)) { asked.add(n); line.push(n); } if (!walking) fetchNext(); }
  async function fetchNext() { walking = true; while (line.length) { const n = line.shift(); try { const d = await loadPerson(n); for (const m of d.mats) for (const t of [m.map, m.normalMap]) if (t) { world.renderer.initTexture(t); await new Promise(r => setTimeout(r, 30)); } } catch { asked.delete(n); } } walking = false; }

  function spawn(type, pos, o = {}) {
    if (type === 'bank') return bank; if (type === 'cat') return cat; if (!WHO[type]) type = 'office';
    const N = WHO[type].length; let v = o.variant; if (v == null) { v = lastVar[type] == null ? Math.random() * N | 0 : (lastVar[type] + 1) % N; if (!personReady(WHO[type][v])) v = WHO[type].findIndex(personReady) < 0 ? v : WHO[type].findIndex(personReady); lastVar[type] = v; }
    return new Char(type, pos, v, o);
  }
  /* ---- optional strolling background crowd: one instanced draw call, 0 people until asked */
  const crowd = { mesh: null, list: [], set(n, { zMin = -8.5, zMax = -5.5, xRange = 9 } = {}) {
    if (!this.mesh) { this.mesh = new T.InstancedMesh(toGeo(buildPasser()), K.body, 40); this.mesh.frustumCulled = false; this.mesh.raycast = () => {}; scene.add(this.mesh); }
    n = clamp(n | 0, 0, 40); while (this.list.length < n) { const i = this.list.length; this.list.push({ x: rnd(xRange), z: lerp(zMin, zMax, Math.random()), v: (Math.random() < .5 ? -1 : 1) * (.45 + Math.random() * .6), s: .88 + Math.random() * .16, f: Math.random() * 6, R: xRange }); this.mesh.setColorAt(i, dc.set(['#9a7460', '#8a6a74', '#6f8a82', '#b0a286', '#6c6a88', '#c8c4bc'][i % 6])); } this.list.length = n; this.mesh.count = n; this.mesh.visible = n > 0; if (n && this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; },
    update(dt, t) { if (!this.list.length) return; this.list.forEach((c, i) => { c.x += c.v * dt; if (Math.abs(c.x) > c.R) c.x = -Math.sign(c.x) * c.R; const a = t * 5 * Math.abs(c.v) + c.f; v1.set(c.x, Math.abs(Math.sin(a)) * .02, c.z); q1.setFromEuler(e1.set(0, c.v > 0 ? 1.57 : -1.57, Math.sin(a) * .03)); this.mesh.setMatrixAt(i, dm.compose(v1, q1, v2.setScalar(c.s))); }); this.mesh.instanceMatrix.needsUpdate = true; } };

  let warm = null; // a new model is drawn once, invisibly small, so its buffers are on the GPU before anyone needs it
  function load() {
    if (warm) { scene.remove(warm); warm = null; } if (inbox.length) { const [j, r] = inbox.shift(); finish([j[0], j[1]], r); feed(); }
    else if (todo.length && pool && !pool.length && age > .5) { const j = todo.shift(); finish([j[0], j[1]], buildModel(j[0], j[1])); } // no workers here: one person per frame
    if (fresh.length) { const e = fresh.shift(); warm = new T.Group(); for (const [g, m] of [[e.body, K.body], [e.hair, K.hair], [e.head, K.body]]) if (g) { if (m === K.body && g === e.head) { const h = new T.Mesh(g, K.ghostDepth); h.morphTargetInfluences = new Array(MORPHS.length).fill(0); warm.add(h); } else { const s = new T.SkinnedMesh(g, m); s.bind(bank.skeleton, new T.Matrix4()); warm.add(s); } } warm.scale.setScalar(1e-5); warm.traverse(o => { o.frustumCulled = false; o.raycast = () => {}; }); scene.add(warm); }
  }
  function update(dt, time) {
    dt = clamp(dt || 0, 0, .05); now = time ?? now + dt; age += dt; load(); if (dt) for (const c of [...chars]) if (c.alive) c.update(dt);
    let any = false; for (let i = 0; i < DN; i++) { const d = dp[i]; if (d.l <= 0) continue; any = true; d.l -= dt; d.v -= d.g * dt; d.x += d.u * dt; d.y += d.v * dt; d.z += d.w * dt; if (d.y < .01) d.l = 0; const s = d.l > 0 ? d.s * clamp(d.l * 6) : 0; drops.setMatrixAt(i, dm.makeScale(s, s * (1 + Math.min(Math.abs(d.v) * .25, 1.4)), s).setPosition(d.x, d.y, d.z)); } if (any) drops.instanceMatrix.needsUpdate = true; drops.visible = any;
    let n = 0; for (const c of chars) { if (!c.ready || c.spook || c.gone || n > 44) continue; const g = c.group, s = g.scale.x, put = (x, z, w, l, y = .011) => { const a = g.rotation.y; v1.set(g.position.x + x * Math.cos(a) + z * Math.sin(a), g.position.y + y, g.position.z - x * Math.sin(a) + z * Math.cos(a)); blobs.setMatrixAt(n++, dm.compose(v1, q1.setFromAxisAngle(v2.set(0, 1, 0), a), v2.set(w, 1, l))); }; if (c.isCat) put(0, -.04, .34, .46, .004); else if (c.lieT) put(0, 0, .9, 1.6); else { const k = 1 - clamp(c.jy * 2, 0, .7); put(0, .02, .78 * s * k * (c.model.puffy ? 1.3 : 1), .62 * s * k); } } blobs.count = n; blobs.instanceMatrix.needsUpdate = true;
    crowd.update(dt, now);
  }
  return { spawn, want, tidy, bank, cat, crowd, update, types: TYPE_IDS, variants: VARIANTS, all: chars, get pending() { return waiting.size; }, clear() { for (const c of [...chars]) if (c !== bank && c !== cat) c.remove(); } };
}
