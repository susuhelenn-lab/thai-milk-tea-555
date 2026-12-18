// createCharacters(world): everyone who visits the stall, plus Bank and the cat who runs it.
// Draw calls: person = body + ink outline + face + contact shadow (+ emote / held item while shown).
import { T, K, initKit, makeSkeleton, ik, cnv, clamp, lerp, ss, Builder, P as PR } from './characters-kit.js';
import { drawFace, emoteCanvas } from './characters-face.js';
import { getModel, getItem, VARIANTS, TYPE_IDS } from './characters-models.js';
import { KEYS, CKEYS, ANIMS, CAT, LIE, STAND, LOOPS, rest, idle, mood as moodPose, walk } from './characters-anim.js';

const PLAYER = { x: 0, y: 1.6, z: 0 };
const FACES = { neutral: 1, happy: 1, annoyed: 1, angry: 1, shock: 1, laugh: 1, love: 1 };
const FACE2 = { laughing: ['laugh'], giggle: ['laugh'], shocked: ['shock'], dripping: ['annoyed'], happyface: ['happy'], sleepy: ['neutral', null, 1], sip0: ['neutral', 'sip'], annoyed: ['annoyed'] };
const EMO = { happy: ['star', 1.1, 0], love: ['heart', 1.5, 2.6], angry: ['angry', 1.5, 2.2], laugh: ['laugh', 1.5, 2.4], shock: ['bang', 1, 0], annoyed: ['dots', 1.3, 4] };
const SPR = {}; // key -> [stiffness, damping]
for (const k of [...KEYS, ...CKEYS]) SPR[k] = /^[LR][oyzxw]$/.test(k) ? [300, 21] : /^[LR][abc]$/.test(k) ? [260, 24] : /^f[LR]/.test(k) ? [1600, 72] : k === 'sq' || k === 'hs' ? [420, 15] : /^[hn]r/.test(k) ? [210, 15] : k === 'py' ? [620, 34] : k === 'lie' ? [90, 15] : /^[tu]\d/.test(k) ? [120, 13] : [240, 20];

export function createCharacters(world, opts = {}) {
  initKit(world.THREE);
  const scene = world.scene, chars = [], V3 = T.Vector3, v1 = new V3(), v2 = new V3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), e1 = new T.Euler();
  let faceBudget = 0, now = 0, counter = 0; const lastVar = {}, emotes = {};
  const hamC = new V3(...(opts.hammock || [1.2, .75, 2.0])), standSpot = new V3(...(opts.bankStand || [.3, .07, 1.72])), catSpot = new V3(...(opts.catSpot || [2.0, 1.044, -1.05]));
  const emoteMat = k => emotes[k] ||= (() => { const t = new T.CanvasTexture(emoteCanvas(k)); t.colorSpace = T.SRGBColorSpace; return new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, blending: k === 'glow' ? T.AdditiveBlending : T.NormalBlending }); })();

  /* ---- one pooled draw call for every droplet: water, spilled tea, dust */
  const DN = 96, drops = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), new T.MeshBasicMaterial(), DN), dp = Array.from({ length: DN }, () => ({ l: 0, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, s: 0, g: 0 })), dm = new T.Matrix4(), dc = new T.Color(); let di = 0;
  drops.frustumCulled = false; drops.visible = false; drops.name = 'char-drops'; for (let i = 0; i < DN; i++) { drops.setMatrixAt(i, dm.makeScale(0, 0, 0)); drops.setColorAt(i, dc.set('#fff')); } scene.add(drops);
  const drop = (p, u, v, w, col, s = .016, l = .9, g = 9) => { const d = dp[di]; d.x = p.x; d.y = p.y; d.z = p.z; d.u = u; d.v = v; d.w = w; d.l = l; d.s = s; d.g = g; drops.setColorAt(di, dc.set(col)); drops.instanceColor.needsUpdate = true; di = (di + 1) % DN; };
  const rnd = a => (Math.random() - .5) * 2 * a;

  class Char {
    constructor(type, pos, variant = 0) {
      const m = this.model = getModel(type, variant); this.type = type; this.variant = variant; this.seed = (++counter * 2.399) % 6.28; this.isCat = !!m.isCat;
      const g = this.group = new T.Group(); g.name = 'char-' + type; if (pos) g.position.copy(pos); g.scale.setScalar(m.scale);
      const { bones, skeleton } = makeSkeleton(m); this.b = bones; this.skeleton = skeleton; g.add(bones.root);
      const mk = mat => { const s = new T.SkinnedMesh(m.geo, mat); s.bind(skeleton, new T.Matrix4()); s.frustumCulled = false; s.raycast = () => {}; g.add(s); return s; };
      if (m.ghost) { const d = mk(K.ghostDepth); d.renderOrder = 4; this.mesh = mk(K.ghost); this.mesh.renderOrder = 5; } else { this.mesh = mk(K.mat); this.mesh.castShadow = true; this.ink = mk(K.outline); }
      this.canvas = cnv(512, 512); this.ctx = this.canvas.getContext('2d'); this.tex = new T.CanvasTexture(this.canvas); this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 2;
      this.faceMat = new T.MeshToonMaterial({ map: this.tex, color: K.mat.color, gradientMap: K.ramp, transparent: true, depthWrite: false, emissive: '#ffffff', emissiveMap: this.tex, emissiveIntensity: m.ghost ? .4 : .08, polygonOffset: true, polygonOffsetFactor: -1 });
      const f = this.faceMesh = new T.Mesh(m.faceGeo, this.faceMat); f.raycast = () => {}; f.renderOrder = m.ghost ? 6 : 2; bones.head.add(f);
      this.shadow = new T.Mesh(K.shadowGeo, K.shadowMat); this.shadow.scale.setScalar(m.isCat ? .55 : m.puffy ? 1.05 : .72); this.shadow.position.y = .012; this.shadow.raycast = () => {}; g.add(this.shadow);
      this.spr = new T.Sprite(emoteMat('heart')); this.spr.visible = false; this.spr.raycast = () => {}; this.spr.renderOrder = 8; g.add(this.spr); this.emo = null;
      if (m.ghost) { const h = this.halo = new T.Sprite(emoteMat('glow')); h.scale.set(1.9, 2, 1); h.position.set(0, 1.04, -.3); h.raycast = () => {}; h.renderOrder = 3; g.add(h); }
      this.K = m.isCat ? CKEYS : KEYS; this.p = {}; this.x = {}; this.v = {}; this.mood = 'neutral'; this.moodT = 9; this.t = this.seed; this.anim = null; this.loop = null; this.animT = 0; this.glance = 0; this.glanceT = 1; this.blinkT = 1 + this.seed * .5; this.blink = 0; this.talkT = 0; this.mouth = 0; this.mouthT = 0; this.phase = 0; this.vel = 0; this.yawT = null; this.spin = 0; this.jy = 0; this.lieT = 0; this.emoAgain = 9; this.held = null; this.cup = { x: 0, y: 0, z: 0, r: 0, s: 0 }; this.finger = this.bubble = this.inhJ = 0; this.show = null; this.noInh = false; this.bubS = 0; this.fing = 0; this.appear = 0;
      this.jig = m.jig.map(([n, gain]) => ({ b: bones[n], gain, x: 0, z: 0, u: 0, w: 0 })); this.hp = new V3(); this.hv = new V3(); this.first = true; this.alive = true; this.faceKey = '';
      if (m.isCat) CAT.base(this.p, this, 0); else rest(this.p, this); for (const k of this.K) { this.x[k] = this.p[k] || 0; this.v[k] = 0; }
      scene.add(g); chars.push(this); this.pose(0); this.drawFace(true);
    }
    /* ---- public API */
    headPos() { this.b.head.updateWorldMatrix(true, false); return v1.set(0, this.isCat ? .07 : this.model.H.b * .95, .02).applyMatrix4(this.b.head.matrixWorld).clone(); }
    moveTo(target, speed = 1.2, onArrive) { if (this.lieT) { this.lieT = 0; this.anim = null; this.loop = null; } this.hop = null; this.target = target.clone ? target.clone() : new V3(target.x, target.y || 0, target.z); this.speed = speed; this.onArrive = onArrive; this.look = null; return this; }
    face(p) { this.look = p ? new V3(p.x, p.y || 0, p.z) : null; return this; }
    setMood(m) {
      if (!FACES[m]) m = 'neutral'; if (m === this.mood) return this; this.mood = m; this.moodT = 0; this.blink = 0; if (this.loop === 'impatient' && m !== 'annoyed' && m !== 'angry') { this.loop = null; if (this.anim === 'impatient') this.anim = null; }
      if (this.isCat) { this.kick('sq', 1.5); } else { if (m === 'shock') { this.kick('sq', 4); this.kick('py', 1.6); this.kick('crx', -3); } else if (m === 'happy' || m === 'love' || m === 'laugh') { this.kick('sq', -2.6); this.kick('py', 1.3); } else if (m === 'angry') { this.kick('sq', -3.6); this.kick('hrx', 4); } else if (m === 'annoyed') this.kick('hrz', 2.5); }
      const e = EMO[m]; if (e && !this.isCat) { this.emote(e[0], e[1]); this.emoAgain = e[2] ? e[1] + e[2] : 1e9; } return this;
    }
    talk(s = 1.5) { this.talkT = Math.max(this.talkT, s); return this; }
    play(a) {
      if (!a || a === 'idle' || a === 'none') { this.anim = this.loop = null; if (this.type === 'bank') return this.play('hammock'); return this; }
      const set = this.isCat ? CAT : this.type === 'bank' ? ANIMS.bank : ANIMS.customer; if (!set[a] || a === 'base') return this;
      if (this.type === 'bank') { if (a !== 'sip') this.setHeld(null); if (LIE.has(a) && !this.lieT) this.toHammock(); if (STAND.has(a) && this.lieT) this.toStand(); }
      if (this.anim === a && LOOPS.has(a)) return this; this.anim = a; this.animT = 0; this.f1 = 0; this.stI = -1; this.drip = 0; this.cup.s = 0; if (LOOPS.has(a)) this.loop = a; return this;
    }
    remove() {
      if (!this.alive) return; this.alive = false; const i = chars.indexOf(this); if (i >= 0) chars.splice(i, 1); scene.remove(this.group);
      this.tex.dispose(); this.faceMat.dispose(); this.skeleton.dispose(); this.canvas.width = this.canvas.height = 1; this.target = this.onArrive = null;
    }
    /* ---- extras */
    setDrink(hex) { this.setHeld(hex ? 'drink' : null, hex || undefined); return this; }
    setHeld(kind, hex) { if (kind === this.held && !hex) return; if (this.item) { this.b.haL.remove(this.item); this.item = null; } this.held = kind; if (kind) { const it = this.item = new T.Mesh(getItem(kind, hex || (kind === 'phone' ? '#ff5c9a' : '#f08a35')), K.mat); it.raycast = () => {}; this.b.haL.add(it); } }
    emote(kind, d = 1.4, s = 1) { this.emo = { t: 0, d, s }; this.spr.material = emoteMat(kind); this.spr.visible = true; }
    kick(k, v) { this.v[k] += v; }
    handWorld(h, out) { const b = this.b[h]; b.updateWorldMatrix(true, false); return out.setFromMatrixPosition(b.matrixWorld); }
    spray(col, n, pow, spread = .12) { if (this.isCat) return; const p = this.headPos(); p.y -= .12; const f = this.group.rotation.y; p.x += Math.sin(f) * .3; p.z += Math.cos(f) * .3; for (let i = 0; i < n; i++) drop({ x: p.x + rnd(spread), y: p.y + rnd(.06), z: p.z + rnd(.06) }, rnd(pow * .45) + Math.sin(f) * pow * .3, pow * (.5 + Math.random() * .6), rnd(pow * .3) + Math.cos(f) * pow * .3, col, .011 + Math.random() * .013); }
    squirt() { if ((this.sqN = (this.sqN || 0) + 1) % 2) return; const p = this.handWorld('haR', v2); v1.set(0, .05, 1).applyQuaternion(this.group.quaternion); p.y += .08; p.addScaledVector(v1, .32); for (let i = 0; i < 2; i++) drop(p, v1.x * 3.6 + rnd(.12), 1.9 + rnd(.12), v1.z * 3.6 + rnd(.12), i ? '#d8f7ff' : '#6fd0ff', .014 + Math.random() * .009, .7); }
    puffFeet() { const p = this.group.position; for (let i = 0; i < 6; i++) drop({ x: p.x + rnd(.1), y: p.y + .04, z: p.z + .1 }, rnd(1.1), .5 + Math.random() * .5, rnd(.7), '#e9d3c4', .022, .4, 2); }
    toHammock() { const d = Math.hypot(this.group.position.x - hamC.x, this.group.position.z - hamC.z), go = () => { this.lieT = 1; this.hop = { a: this.group.position.clone(), b: new V3(hamC.x, 0, hamC.z), t: 0, d: .6, h: .45, yaw: hamYaw }; this.look = null; }; if (d < .05) { this.lieT = 1; this.group.rotation.y = hamYaw; } else if (d > 1.6) { const a = this.anim; this.moveTo(standSpot, 1.3, () => { go(); this.play(a || 'hammock'); }); } else go(); }
    toStand() { this.lieT = 0; this.hop = { a: this.group.position.clone(), b: standSpot, t: 0, d: .55, h: .35, yaw: Math.atan2(PLAYER.x - standSpot.x, PLAYER.z - standSpot.z) }; this.look = new V3(PLAYER.x, 0, PLAYER.z); }

    /* ---- per frame */
    update(dt) {
      this.t += dt; this.moodT += dt; this.animT += dt; const g = this.group, { p, x, v } = this; this.face2 = null; this.jy = 0; this.spin = 0; this.finger = 0; this.show = null; this.bubble = 0; this.inhJ = 0; this.noInh = false; this.yawn = 0;
      // locomotion
      let yaw = this.homeYaw || 0, moving = false;
      if (this.hop) { const h = this.hop; h.t += dt / h.d; const k = clamp(h.t), e = ss(0, 1, k); g.position.lerpVectors(h.a, h.b, e); this.jy = Math.sin(k * Math.PI) * h.h; yaw = h.yaw; if (k >= 1) { this.hop = null; this.kick('sq', -4); this.homeYaw = h.yaw; } }
      else if (this.target) {
        const dx = this.target.x - g.position.x, dz = this.target.z - g.position.z, d = Math.hypot(dx, dz), sp = this.speed * clamp(.35 + d * 2.2, 0, 1), st = Math.min(d, sp * dt); moving = true;
        if (d > 1e-4) { g.position.x += dx / d * st; g.position.z += dz / d * st; } g.position.y = lerp(g.position.y, this.target.y, 1 - Math.exp(-10 * dt)); if (d > .04) yaw = Math.atan2(dx, dz); else yaw = g.rotation.y;
        this.phase += st * (this.type === 'kid' ? 13 : 9.6) / this.model.scale; this.vel = lerp(this.vel, sp, 1 - Math.exp(-9 * dt));
        if (d - st < .012) { g.position.copy(this.target); this.target = null; const f = this.onArrive; this.onArrive = null; this.kick('sq', -1.8); this.kick('crx', 1.6); if (f) f(this); if (!this.alive) return; }
      }
      if (!moving) { this.vel = lerp(this.vel, 0, 1 - Math.exp(-12 * dt)); if (this.look && !this.hop && !this.lieT) yaw = Math.atan2(this.look.x - g.position.x, this.look.z - g.position.z); else if (this.lieT && !this.hop) yaw = hamYaw; }
      let dy = (yaw - g.rotation.y) % (Math.PI * 2); if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2; g.rotation.y += dy * (1 - Math.exp(-(this.isCat ? 5 : 9) * dt));
      // glances, blinks, mouth
      if ((this.glanceT -= dt) < 0) { this.glance = Math.random() < .55 ? 0 : rnd(1); this.glanceT = 1.1 + Math.random() * 2.6; if (Math.random() < .4) this.blinkT = 0; }
      if ((this.blinkT -= dt) < 0) { this.blink = this.isCat ? .32 : .11; this.blinkT = Math.random() < .18 ? .2 : 1.8 + Math.random() * 3.4; } this.blink = Math.max(0, this.blink - dt);
      if (this.talkT > 0) { this.talkT -= dt; if ((this.mouthT -= dt) < 0) { this.mouthT = .075 + Math.random() * .06; this.mouth = this.mouth ? (Math.random() < .35 ? 0 : 1 + (Math.random() * 3 | 0)) : 1 + (Math.random() * 3 | 0); } if (this.talkT <= 0) this.mouth = 0; }
      // acting
      if (this.isCat) { CAT.base(p, this, this.t); const a = this.anim || 'sit'; if (CAT[a](p, this, this.animT) === false) { this.anim = this.loop; this.cup.s = 0; } if (this.mood === 'happy' || this.mood === 'love') { p.nrx -= .1; p.nrz += .12; } if (this.mood === 'angry') p.er = -.6; if (this.mouth) p.nrx -= .1; if (this.yawn) this.mouthY = this.yawn; else this.mouthY = 0; }
      else {
        rest(p, this); this.isDangling = !!this.lieT; const lying = this.lieT;
        if (!lying && this.type !== 'bank' && !moving) idle(p, this, this.t); else if (!lying) { p.sq += Math.sin(this.t * 2.1) * .012; p.hrx -= .04; if (!moving) { p.hry += this.glance * .4; const w = Math.sin(this.t * .6); p.px += w * .02; p.crz += w * .04; } }
        if (this.held === 'drink') { p.Lo = .16; p.Ly = -.13; p.Lz = .27; p.Lw = 1; p.La = -1.5; } else if (this.held === 'phone' && this.anim !== 'film') this.setHeld(null);
        if (!lying && !(this.anim === 'impatient' && this.mood === 'annoyed')) moodPose(p, this, this.t);
        const set = this.type === 'bank' ? ANIMS.bank : ANIMS.customer; if (this.anim && !(moving && this.anim === 'impatient')) { const f = set[this.anim]; if (f(p, this, this.animT) === false) { this.f1 = 0; this.anim = this.loop; this.animT = 0; if (!this.anim && this.type === 'bank' && this.lieT) this.anim = this.loop = 'hammock'; } }
        p.lie = this.lieT; if (this.vel > .02) walk(p, this, this.phase, this.vel);
        if (this.talkT > 0) { const s = Math.sin(this.t * 13); p.hrx += s * .035; p.sq += s * .008; p.hrz += Math.sin(this.t * 4.1) * .05; if (!this.anim && !this.held && !moving && this.model.grip !== 'board' && this.model.handR !== 'gun' && this.type !== 'grandma') { p.Lo = .27 + Math.sin(this.t * 5) * .05; p.Ly = -.08 + Math.sin(this.t * 6.3) * .06; p.Lz = .24; } }
        if (this.type === 'grandma') this.jy += .06 + Math.sin(this.t * 1.3) * .028;
      }
      const n = Math.min(4, Math.ceil(dt / .009)), h = dt / n; for (const k of this.K) { const [s, d] = SPR[k], tg = p[k]; let a = x[k], b = v[k]; for (let i = 0; i < n; i++) { b += ((tg - a) * s - b * d) * h; a += b * h; } x[k] = a; v[k] = b; }
      this.appear = Math.min(1, this.appear + dt * 4); this.pose(dt); this.jiggle(dt);
      // emote
      if ((this.emoAgain -= dt) < 0) { const e = EMO[this.mood]; if (e && e[2]) { this.emote(e[0], e[1]); this.emoAgain = e[1] + e[2]; } else this.emoAgain = 1e9; }
      if (this.emo) { const e = this.emo; e.t += dt; if (e.t > e.d) { this.emo = null; this.spr.visible = false; } else { const i = clamp(e.t / .28), o = clamp((e.d - e.t) / .18), s = (i < 1 ? 1 + 1.9 * Math.pow(i - 1, 3) * (1 - i * 0) + 1.35 * Math.pow(i - 1, 2) : 1) * o * (1 + Math.sin(e.t * 9) * .05) * .36 * e.s; this.spr.scale.set(Math.max(s, .001), Math.max(s, .001), 1); const hp = this.hp; this.spr.position.set(hp.x + (this.isCat ? .16 : .3), hp.y + (this.isCat ? .26 : this.model.top * .5 + .06) + e.t * .05, hp.z + .12); } }
      if (this.ink && world.camera) this.ink.visible = g.position.distanceToSquared(world.camera.position) < 49;
      this.drawFace();
    }
    pose(dt) {
      const { b, x, model: m } = this; if (this.isCat) return this.poseCat();
      const s = m.rig, A = s.al * 2 / .41, ap = this.appear < 1 ? (1 - this.appear) * .5 : 0, sq = clamp(1 + x.sq - ap, .55, 1.35), xz = 1 / Math.sqrt(sq), lie = x.lie;
      b.root.scale.set(xz, sq, xz); b.root.position.y = this.jy; this.shadow.scale.setScalar((m.puffy ? 1.05 : .72) * (1 - clamp(this.jy * 1.1, 0, .6)) * (1 + lie * .35));
      const py = b.pelvis.userData.rest.y, hy = hamC.y - .2; // sagging into the cloth
      b.pelvis.position.set(x.px, lerp(py + x.py, hy, lie), x.pz - lie * .06); b.pelvis.rotation.set(x.prx - lie * 1.02, x.pry, x.prz); if (this.spin) lie > .5 ? b.pelvis.quaternion.premultiply(q1.setFromAxisAngle(v1.set(0, .5, -.86).normalize(), this.spin)) : b.pelvis.rotation.y += this.spin;
      b.chest.rotation.set(x.crx + lie * .2, x.cry, x.crz); b.head.rotation.set(x.hrx + lie * .42, x.hry - lie * .78, x.hrz + lie * .12, 'YXZ'); const hs = 1 + x.hs + x.sq * .5; b.head.scale.set(1 / Math.sqrt(hs), hs, 1 / Math.sqrt(hs));
      const ch = b.chest.userData.rest.y + py, shY = b.arL.userData.rest.y;
      for (const [k, q] of [['L', 1], ['R', -1]]) {
        const a = k === 'L' ? [x.Lo, x.Ly, x.Lz, x.Lw, x.La, x.Lb, x.Lc] : [x.Ro, x.Ry, x.Rz, x.Rw, x.Ra, x.Rb, x.Rc];
        const qq = ik(b['ar' + k], b['fo' + k], b['ar' + k].position, q * a[0] * A, shY + a[1] * A, a[2] * A, s.al, s.al, q * .75, -.45, -.5, 1), hb = b['ha' + k];
        const w = clamp(a[3]); if (w > .01) { q1.copy(qq).invert(); q2.setFromEuler(e1.set(a[4], a[5], a[6], 'YXZ')); q1.multiply(q2); hb.quaternion.identity().slerp(q1, w); } else hb.quaternion.identity();
        if (s.noLegs) continue; const f = k === 'L' ? [x.fLx, x.fLy, x.fLz, x.fLr] : [x.fRx, x.fRy, x.fRz, x.fRr], an = s.pel - .03 - s.leg * 2, dg = k === 'R';
        v1.set(q * s.hip + f[0], an + f[1], f[2]); if (lie > .001) { v2.set(dg ? -.2 + f[0] : .05, dg ? hy - .4 + f[1] : hy + .16, dg ? .3 + f[2] : .5); v1.lerp(v2, lie); }
        v1.sub(b.pelvis.position).applyQuaternion(q3.copy(b.pelvis.quaternion).invert());
        const lq = ik(b['th' + k], b['sn' + k], b['th' + k].position, v1.x, v1.y, v1.z, s.leg, s.leg, q * .12, .15 + lie * .6, 1, -1);
        q1.copy(b.pelvis.quaternion).multiply(lq).invert(); q2.setFromEuler(e1.set(f[3], q * .22, 0)); b['ft' + k].quaternion.copy(q1.multiply(q2)); if (lie > .01) { q2.setFromEuler(e1.set(.25 + f[3], 0, 0)); b['ft' + k].quaternion.slerp(q2, lie); }
      }
      if (m.isBank) {
        const tiny = 1e-4, set = (n, on) => { const c = b[n].scale.x, t = on ? 1 : tiny; b[n].scale.setScalar(dt ? Math.max(tiny, lerp(c, t, 1 - Math.exp(-22 * dt))) : t); }; set('ph', this.show === 'ph'); set('jL', this.show === 'jugs'); set('jR', this.show === 'jugs'); set('inh', !this.noInh);
        this.bubS = lerp(this.bubS, this.bubble, 1 - Math.exp(-(this.bubble ? 8 : 40) * dt)); b.bub.scale.setScalar(Math.max(tiny, this.bubS)); this.fing = lerp(this.fing, this.finger, 1 - Math.exp(-10 * dt)); b.idx.rotation.z = (1 - this.fing) * 1.9; b.idx.scale.setScalar(.72 + this.fing * .55);
        b.inh.position.copy(b.inh.userData.rest); if (this.inhJ) { b.inh.position.y += this.inhJ * .012 + Math.sin(this.t * 50) * .004; } b.inh.rotation.z = Math.sin(this.t * 2.1) * .05 + (this.talkT > 0 ? Math.sin(this.t * 26) * .16 : 0);
      }
      b.head.getWorldPosition(v1); this.group.worldToLocal(v1); this.hp.copy(v1).y += m.H.b * .95;
    }
    poseCat() {
      const { b, x } = this, r = n => b[n].userData.rest, sq = 1 + x.sq - (this.appear < 1 ? (1 - this.appear) * .4 : 0); b.root.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      b.hip.position.copy(r('hip')); b.hip.position.y += x.hy; b.hip.position.z += x.hz; b.hip.rotation.set(x.hrx, 0, x.hrz); b.chest.position.copy(r('chest')); b.chest.position.x += x.cx; b.chest.position.y += x.cy; b.chest.position.z += x.cz; b.chest.rotation.set(x.crx, 0, x.crz);
      b.head.position.copy(r('head')); b.head.position.x += x.nx; b.head.position.y += x.ny; b.head.position.z += x.nz; b.head.rotation.set(x.nrx - .06, x.nry, x.nrz, 'YXZ');
      for (const k of 'LR') { const p = b['p' + k]; p.position.copy(r('p' + k)); p.position.x += x[k + 'x']; p.position.y += x[k + 'y']; p.position.z += x[k + 'z']; b['ea' + k].rotation.z = (k === 'L' ? -1 : 1) * x.er; }
      for (let i = 1; i < 6; i++) b['q' + i].rotation.set(x['u' + i], x['t' + i], 0, 'YXZ');
      const c = this.cup; b.cup.position.set(c.x, c.y, c.z); b.cup.rotation.x = c.r; b.cup.scale.setScalar(Math.max(c.s, 1e-4)); b.head.getWorldPosition(v1); this.group.worldToLocal(v1); this.hp.copy(v1);
    }
    // ponytails, earrings, trunk, ties: pendulums dragged around by the head's motion
    jiggle(dt) {
      if (!dt || !this.jig.length) return; const hp = this.hp; if (this.first) { this.lastHp = hp.clone(); this.lastG = this.group.position.clone(); this.lastY = this.group.rotation.y; this.first = false; }
      const c = Math.cos(this.group.rotation.y), s = Math.sin(this.group.rotation.y), gx = (this.group.position.x - this.lastG.x) / dt, gz = (this.group.position.z - this.lastG.z) / dt; let vx = (hp.x - this.lastHp.x) / dt + gx * c - gz * s, vz = (hp.z - this.lastHp.z) / dt + gx * s + gz * c, vy = (hp.y - this.lastHp.y) / dt; vx += clamp((this.group.rotation.y - this.lastY) / dt, -6, 6) * .25; this.lastHp.copy(hp); this.lastG.copy(this.group.position); this.lastY = this.group.rotation.y;
      vx = clamp(vx, -2, 2); vy = clamp(vy, -2, 2); vz = clamp(vz, -2, 2); const n = Math.min(4, Math.ceil(dt / .009)), h = dt / n, H = this.isCat ? { x: 0, z: 0 } : this.b.head.rotation;
      for (const j of this.jig) { const tx = clamp((vz * .55 - vy * .4) * j.gain, -1, 1) - H.x * .25 * Math.sign(j.gain) + Math.sin(this.t * 1.9 + j.gain * 5) * .025, tz = clamp(-vx * .6 * j.gain, -1, 1) - H.z * .35 * j.gain; for (let i = 0; i < n; i++) { j.u += ((tx - j.x) * 130 - j.u * 8) * h; j.x += j.u * h; j.w += ((tz - j.z) * 130 - j.w * 8) * h; j.z += j.w * h; } j.b.rotation.x = j.x; j.b.rotation.z = j.z; }
      if (this.model.puffy) for (const [n, q] of [['eL', 1], ['eR', -1]]) this.b[n].rotation.y = q * (.12 + Math.sin(this.t * (this.mood === 'happy' || this.anim === 'dance' ? 9 : 2.3)) * .22);
    }
    drawFace(force) {
      let m = this.mood, s2 = this.face2, lid = 0; if (s2 && FACE2[s2]) { const f = FACE2[s2]; m = f[0]; s2 = f[1]; } if (s2 === 'sleepy') s2 = null;
      const lx = Math.round(clamp(this.glance + (this.lieT ? -.6 : 0), -1, 1) * 2) / 2, bl = this.blink > 0 && m !== 'love' && m !== 'laugh' && !(s2 && s2 !== 'excuse' && s2 !== 'hero') ? 1 : 0, talk = this.mouthY || this.mouth, key = m + s2 + lx + bl + talk;
      if (key === this.faceKey) return; if (!force) { if (faceBudget <= 0) return; faceBudget--; } this.faceKey = key; drawFace(this.ctx, this.model.face, { mood: m, look2: s2, lx, ly: 0, blink: bl, talk }); this.tex.needsUpdate = true;
    }
  }

  const hamYaw = -Math.PI / 2; // feet towards -X, so the near leg dangles on the player's side
  const bank = new Char('bank', new V3(hamC.x, 0, hamC.z)); bank.lieT = 1; bank.x.lie = 1; bank.homeYaw = bank.group.rotation.y = hamYaw; bank.play('hammock');
  const cat = new Char('cat', catSpot); cat.homeYaw = cat.group.rotation.y = Math.atan2(PLAYER.x - catSpot.x, PLAYER.z - catSpot.z) * .8; cat.play('sit');

  function spawn(type, pos, o = {}) {
    if (type === 'bank') return bank; if (type === 'cat') return cat; if (!TYPE_IDS.includes(type)) type = 'office';
    let v = o.variant; if (v == null) { v = lastVar[type] == null ? Math.random() * VARIANTS | 0 : (lastVar[type] + 1 + (Math.random() * (VARIANTS - 1) | 0)) % VARIANTS; lastVar[type] = v; }
    return new Char(type, pos, v);
  }
  /* ---- optional strolling background crowd: one instanced draw call, 0 people until asked */
  const crowd = { mesh: null, list: [], set(n, { zMin = -8.5, zMax = -5.5, xRange = 9 } = {}) {
    if (!this.mesh) { const b = new Builder({ o: [null, 0, 0, 0] }), w = { w: () => ['o', 'o', 0] }; b.add(PR.sph(10, 8), 'o', { p: [0, 1.3, 0], s: [.2, .23, .2], c: '#e0a878' }); b.add(PR.sph(10, 8), 'o', { p: [0, 1.37, -.03], s: [.215, .2, .21], c: '#33202e' }); b.add(PR.cyl(.6, 1, 10), 'o', { p: [0, .85, 0], s: [.21, .55, .16], c: '#ffffff' }); b.add(PR.cyl(1, .8, 8), 'o', { p: [0, .32, 0], s: [.15, .62, .12], c: '#4a3a66' }); this.mesh = new T.InstancedMesh(b.build(false), K.mat, 40); this.mesh.frustumCulled = false; scene.add(this.mesh); }
    n = clamp(n | 0, 0, 40); while (this.list.length < n) { const i = this.list.length; this.list.push({ x: rnd(xRange), z: lerp(zMin, zMax, Math.random()), v: (Math.random() < .5 ? -1 : 1) * (.45 + Math.random() * .6), s: .85 + Math.random() * .25, f: Math.random() * 6, R: xRange }); this.mesh.setColorAt(i, dc.set(['#ff9a6b', '#ff8fb5', '#8fd8c4', '#ffe0a0', '#a9a0ff', '#ffffff'][i % 6])); } this.list.length = n; this.mesh.count = n; this.mesh.visible = n > 0; if (n && this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; },
    update(dt, t) { if (!this.list.length) return; this.list.forEach((c, i) => { c.x += c.v * dt; if (Math.abs(c.x) > c.R) c.x = -Math.sign(c.x) * c.R; const a = t * 7 * Math.abs(c.v) + c.f; v1.set(c.x, Math.abs(Math.sin(a)) * .05, c.z); q1.setFromEuler(e1.set(0, c.v > 0 ? 1.57 : -1.57, Math.sin(a) * .06)); this.mesh.setMatrixAt(i, dm.compose(v1, q1, v2.setScalar(c.s))); }); this.mesh.instanceMatrix.needsUpdate = true; } };

  // build the remaining variants a few frames apart so the first spawn of each never hitches
  const queue = []; for (let v = 0; v < VARIANTS; v++) for (const t of TYPE_IDS) if (t !== 'grandma' || !v) queue.push([t, v]); let wait = .4;
  function update(dt, time) {
    dt = clamp(dt || 0, 0, .05); now = time ?? now + dt; faceBudget = 3; if (dt) { for (let i = chars.length - 1; i >= 0; i--) { const c = chars[(i + counter + (now * 60 | 0)) % chars.length]; if (c && c.tick !== now) { c.tick = now; c.update(dt); } } for (const c of [...chars]) if (c.tick !== now) { c.tick = now; c.update(dt); } }
    if (queue.length && (wait -= dt) < 0) { getModel(...queue.shift()); wait = .12; }
    let any = false; for (let i = 0; i < DN; i++) { const d = dp[i]; if (d.l <= 0) continue; any = true; d.l -= dt; d.v -= d.g * dt; d.x += d.u * dt; d.y += d.v * dt; d.z += d.w * dt; if (d.y < .01) d.l = 0; const s = d.l > 0 ? d.s * clamp(d.l * 6) : 0; drops.setMatrixAt(i, dm.makeScale(s, s * (1 + Math.min(Math.abs(d.v) * .2, 1)), s).setPosition(d.x, d.y, d.z)); } if (any) drops.instanceMatrix.needsUpdate = true; drops.visible = any;
    crowd.update(dt, now);
  }
  return { spawn, bank, cat, crowd, update, types: TYPE_IDS, variants: VARIANTS, all: chars, clear() { for (const c of [...chars]) if (c !== bank && c !== cat) c.remove(); } };
}
