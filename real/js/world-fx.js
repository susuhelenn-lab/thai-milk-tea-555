// Small live effects: steam, water, light sparks. Lamps glow through the post pass, so there are no halo sprites here.
import { THREE, shared } from './world-kit.js';
const CELL = { spark: 0, drop: 1, puff: 2, ember: 3 };

export function buildFx(scene) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const c = cv.getContext('2d');
  const at = (i, f) => { c.save(); c.translate(i * 128 + 64, 64); f(); c.restore(); }, rad = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); a.forEach(q => g.addColorStop(q[0], q[1])); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  at(0, () => rad(0, 0, 60, [[0, 'rgba(255,255,255,1)'], [.12, 'rgba(255,255,255,.9)'], [.3, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]));
  at(1, () => { c.save(); c.scale(.62, 1); rad(0, 6, 52, [[0, 'rgba(190,205,215,.20)'], [.6, 'rgba(205,218,228,.30)'], [.85, 'rgba(225,235,242,.26)'], [1, 'rgba(255,255,255,0)']]); c.restore(); rad(-9, -18, 13, [[0, 'rgba(255,250,235,1)'], [.4, 'rgba(255,250,235,.5)'], [1, 'rgba(255,255,255,0)']]); rad(7, 28, 20, [[0, 'rgba(255,245,225,.6)'], [1, 'rgba(255,255,255,0)']]); });
  at(2, () => { for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46) * 34; rad(Math.cos(a) * r, Math.sin(a) * r, 12 + (i * 7 % 13), [[0, 'rgba(255,255,255,.11)'], [1, 'rgba(255,255,255,0)']]); } });
  at(3, () => rad(0, 0, 60, [[0, 'rgba(255,255,255,1)'], [.4, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]));
  const tex = new THREE.CanvasTexture(cv), uScale = { value: 500 };
  const PV = 'uniform float uScale; varying vec4 vC; varying vec2 vCell; varying float vR;', TAIL = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }';
  const PF = 'uniform sampler2D map; varying vec4 vC; varying vec2 vCell; varying float vR; void main(){ vec2 q=gl_PointCoord-.5; float c=cos(vR),s=sin(vR); q=vec2(c*q.x-s*q.y,s*q.x+c*q.y); if(max(abs(q.x),abs(q.y))>.49) discard; vec4 t=texture2D(map,vec2((vCell.x+q.x+.5)*.25,.5-q.y)); gl_FragColor=vec4(t.rgb*vC.rgb,t.a*min(vC.a,1.));' + TAIL;
  const N = 360, pos = new Float32Array(N * 3), col = new Float32Array(N * 4), dat = new Float32Array(N * 3), P = Array.from({ length: N }, () => ({ t: 1, l: 0 })); let head = 0;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('c', new THREE.BufferAttribute(col, 4)); g.setAttribute('d', new THREE.BufferAttribute(dat, 3));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uScale, uAmb: shared.uAmb }, transparent: true, depthWrite: false, vertexShader: PV + 'uniform float uAmb; attribute vec4 c; attribute vec3 d; void main(){ vC=c; if(d.y>.5&&d.y<2.5) vC.rgb*=uAmb; vCell=vec2(d.y,0.); vR=d.z; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(300.,d.x*uScale/-m.z); if(d.x<=0.) gl_Position=vec4(2.,2.,2.,1.); }', fragmentShader: PF }));
  pts.frustumCulled = false; pts.renderOrder = 20; pts.visible = false; scene.add(pts);
  const cc = new THREE.Color(), rnd = s => (Math.random() - .5) * 2 * s;
  const spawn = (kind, p, v, o) => { const q = P[head], i = head; head = (head + 1) % N; Object.assign(q, { t: 0, l: o.life, g: o.g ?? 3, s: o.size, vx: v[0], vy: v[1], vz: v[2], w: o.spin || 0, drag: o.drag || 0, a: o.a ?? 1, grow: o.grow || 0, tw: o.tw || 0 }); pos.set([p.x, p.y, p.z], i * 3); cc.set(o.color || '#fff').multiplyScalar(o.k || 1); col.set([cc.r, cc.g, cc.b, 1], i * 4); dat.set([0, CELL[kind], o.rot || 0], i * 3); };
  // a handful of warm motes drifting off, like dust catching a lamp
  const motes = (p, n, color, k, sp, up, life) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.random(); spawn('spark', { x: p.x + Math.cos(a) * r * .18, y: p.y + rnd(.12), z: p.z + Math.sin(a) * r * .12 }, [Math.cos(a) * sp * r, up * (.4 + Math.random()), Math.sin(a) * sp * r * .6 + .1], { life: life * (.6 + Math.random() * .6), g: -.12, size: .010 + Math.random() * .014, color, k: k * (.5 + Math.random()), drag: 1.6, tw: 6 + Math.random() * 9 }); } };
  return {
    addSteam(list) {
      const p = [], a = []; for (const [v, size, n] of list) for (let i = 0; i < n; i++) { p.push(v.x + rnd(.12 * size), v.y, v.z + rnd(.06 * size)); a.push(Math.random(), size, .6 + Math.random() * .6); }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); sg.setAttribute('a', new THREE.Float32BufferAttribute(a, 3));
      const steam = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uScale, uTime: shared.uTime, uAmb: shared.uAmb }, transparent: true, depthWrite: false, vertexShader: PV + 'attribute vec3 a; uniform float uTime,uAmb; void main(){ float t=fract(a.x+uTime*.16*a.z),s=a.y; vec3 p=position; p.y+=(t*1.25+t*t*.5)*s; p.x+=(sin(t*4.+a.x*20.+uTime*.3)*.14+t*t*.35)*s*t; p.z+=cos(t*3.+a.x*31.)*.1*s*t; vC=vec4(vec3(.62,.52,.42)*uAmb,sin(pow(t,.6)*3.14)*(.62-.26*t)); vCell=vec2(2.,0.); vR=a.x*6.+t*1.2; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(420.,(.10+t*.95)*s*uScale/-m.z); }', fragmentShader: PF })); steam.frustumCulled = false; steam.renderOrder = 2; scene.add(steam); return steam;
    }, spawn,
    emit(kind, p, color, n = 1, sp = .5, size = .01) { for (let i = 0; i < n; i++) spawn('ember', p, [rnd(sp), sp * (.5 + Math.random()), rnd(sp)], { life: .45, g: 6, size, color, k: .6 }); },
    burst(kind, p) {
      if (kind === 'money') motes(p, 20, '#ffc163', 5, .55, .5, 1.1); else if (kind === 'heart') motes(p, 14, '#ff9c86', 4, .3, .4, 1.6); else if (kind === 'star') motes(p, 22, '#ffe0ae', 6, .8, .35, 1); else if (kind === 'laugh') motes(p, 18, '#ffd08a', 4, .8, .5, 1.4);
      else if (kind === 'angry') for (let i = 0; i < 5; i++) spawn('puff', { x: p.x + rnd(.1), y: p.y, z: p.z }, [rnd(.15), .35 + Math.random() * .2, rnd(.1)], { life: 1.3, g: -.1, size: .16, grow: 1.6, color: '#7a6f66', k: .5, drag: 1.4, rot: rnd(3), spin: rnd(.6), a: .8 });
    },
    splash(fwd, eye) { for (let i = 0; i < 210; i++) { const z = .9 + Math.random() * 2, side = rnd(1.2), p = { x: eye.x + fwd.x * z - fwd.z * side, y: .95 + Math.random() * .6, z: eye.z + fwd.z * z + fwd.x * side }; spawn('drop', p, [-fwd.x * (1 + Math.random() * 2) + rnd(.5), 1.4 + Math.random() * 2, -fwd.z * (1 + Math.random() * 2) + rnd(.5)], { life: 1, g: 9.8, size: .008 + Math.pow(Math.random(), 3) * .035, color: '#dfe8ee', k: .9, spin: rnd(1) }); } },
    jet(p, dir) { for (let i = 0; i < 4; i++) spawn('drop', p, [dir * (3.2 + Math.random() * .6), 2.4 + Math.random() * .5, rnd(.35)], { life: 1.1, g: 6, size: .012 + Math.random() * .022, color: '#cfdde6', k: .8 }); },
    firework() { const p = { x: rnd(9), y: 12 + Math.random() * 5, z: -38 }, c1 = ['#ffb45e', '#ff7a5a', '#ffe0ae', '#9fd8ff'][Math.floor(Math.random() * 4)]; for (let i = 0; i < 70; i++) { const a = Math.random() * 6.28, b = Math.acos(rnd(1)), s = 4.6 + rnd(.5); spawn('spark', p, [Math.cos(a) * Math.sin(b) * s, Math.cos(b) * s, 0], { life: 1.5 + Math.random() * .6, g: 1.3, size: .34, color: c1, k: 6, drag: 1, tw: 9 }); } },
    resize(hPx, fov) { uScale.value = hPx / (2 * Math.tan(fov * Math.PI / 360)); },
    update(dt) {
      let live = false;
      for (let i = 0; i < N; i++) { const q = P[i]; if (q.t >= q.l) { if (dat[i * 3]) dat[i * 3] = 0; continue; } live = true; q.t += dt; const k = q.t / q.l, d = Math.exp(-q.drag * dt); q.vy -= q.g * dt; q.vx *= d; q.vz *= d; q.vy *= d; pos[i * 3] += q.vx * dt; pos[i * 3 + 1] += q.vy * dt; pos[i * 3 + 2] += q.vz * dt; dat[i * 3] = k >= 1 ? 0 : q.s * Math.min(1, k * 12) * (1 + q.grow * k); dat[i * 3 + 2] += q.w * dt; col[i * 4 + 3] = q.a * Math.min(1, k * 6) * (k > .5 ? (1 - k) * 2 : 1) * (q.tw ? .6 + .4 * Math.sin(q.t * q.tw) : 1); }
      if (live || pts.visible) g.attributes.position.needsUpdate = g.attributes.c.needsUpdate = g.attributes.d.needsUpdate = true; pts.visible = live;
    },
  };
}
