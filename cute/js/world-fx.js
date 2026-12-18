// Pooled particles, GPU steam, light halos.
import { THREE, shared, text } from './world-kit.js';
const CELL = { money: 0, heart: 1, angry: 2, star: 3, laugh: 4, drop: 5, spark: 6, puff: 7 };

export function buildFx(scene, camera, renderer) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
  const draw = () => {
    c.clearRect(0, 0, 1024, 512); const at = (i, f) => { c.save(); c.translate((i % 4) * 256 + 128, Math.floor(i / 4) * 256 + 128); f(); c.restore(); };
    const disc = (x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
    at(0, () => { disc(0, 0, 108, '#8a5200'); disc(0, 0, 98, '#ffd23e'); disc(0, 0, 78, '#f2a81c'); text(c, '฿', 0, 6, 130, '#fff6cf', { stroke: '#8a5200', lw: 14 }); });
    at(1, () => { c.beginPath(); c.moveTo(0, 92); c.bezierCurveTo(-150, -10, -90, -110, 0, -50); c.bezierCurveTo(90, -110, 150, -10, 0, 92); c.lineWidth = 16; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ff4f86'; c.fill(); c.beginPath(); c.ellipse(-44, -36, 20, 12, -.7, 0, 7); c.fillStyle = '#ffd0e0'; c.fill(); });
    at(2, () => { c.lineCap = 'round'; for (const [w, s] of [[44, '#fff'], [28, '#e0222f']]) { c.lineWidth = w; c.strokeStyle = s; for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(22, -88); c.quadraticCurveTo(24, -24, 88, -22); c.stroke(); c.restore(); } } });
    at(3, () => { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 48 : 104, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = 18; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ffc52e'; c.fill(); });
    at(4, () => text(c, '555', 0, 6, 140, '#ffd23e', { stroke: '#d9430f', lw: 34, rot: -.1 }));
    at(5, () => { c.beginPath(); c.arc(0, 18, 62, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(0, -96); c.quadraticCurveTo(58, -20, 52, 16); c.lineTo(-52, 16); c.quadraticCurveTo(-58, -20, 0, -96); c.fill(); c.beginPath(); c.ellipse(24, 34, 12, 20, -.5, 0, 7); c.fillStyle = 'rgba(210,235,255,1)'; c.fill(); });
    const rad = (r, a) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); a.forEach(q => g.addColorStop(q[0], q[1])); c.fillStyle = g; c.fillRect(-124, -124, 248, 248); };
    at(6, () => rad(120, [[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']])); at(7, () => rad(120, [[0, 'rgba(255,255,255,.55)'], [.5, 'rgba(255,255,255,.28)'], [1, 'rgba(255,255,255,0)']]));
  }; draw();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const uScale = { value: 500 };
  const PV = 'uniform float uScale; varying vec4 vC; varying vec2 vCell; varying float vR;';
  const PF = `uniform sampler2D map; varying vec4 vC; varying vec2 vCell; varying float vR; void main(){ vec2 q=gl_PointCoord-.5; float c=cos(vR),s=sin(vR); q=vec2(c*q.x-s*q.y,s*q.x+c*q.y); if(max(abs(q.x),abs(q.y))>.49) discard; q+=.5; vec4 t=texture2D(map,vec2((vCell.x+q.x)/4.,1.-(vCell.y+q.y)/2.)); gl_FragColor=vec4(t.rgb*vC.rgb,t.a*vC.a); \n#include <colorspace_fragment>\n }`;
  // ---- CPU pool ----
  const N = 420, pos = new Float32Array(N * 3), col = new Float32Array(N * 4), dat = new Float32Array(N * 3), P = Array.from({ length: N }, () => ({ t: 1, l: 0 })); let head = 0;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('c', new THREE.BufferAttribute(col, 4)); g.setAttribute('d', new THREE.BufferAttribute(dat, 3));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uScale }, transparent: true, depthWrite: false, vertexShader: PV + 'attribute vec4 c; attribute vec3 d; void main(){ vC=c; vCell=vec2(mod(d.y,4.),floor(d.y/4.)); vR=d.z; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=d.x<=0.?0.:min(700.,d.x*uScale/-m.z); if(d.x<=0.) gl_Position=vec4(2.,2.,2.,1.); }', fragmentShader: PF }));
  pts.frustumCulled = false; pts.renderOrder = 20; pts.visible = false; scene.add(pts);
  const cc = new THREE.Color();
  const spawn = (kind, p, v, o) => { const q = P[head], i = head; head = (head + 1) % N; q.t = 0; q.l = o.life; q.g = o.g ?? 3; q.s = o.size; q.vx = v[0]; q.vy = v[1]; q.vz = v[2]; q.w = o.spin || 0; q.grow = o.grow || 0; q.drag = o.drag || 0; pos.set([p.x, p.y, p.z], i * 3); cc.set(o.color || '#fff'); col.set([cc.r, cc.g, cc.b, 1], i * 4); dat.set([0, CELL[kind], o.rot || 0], i * 3); };
  const rnd = s => (Math.random() - .5) * 2 * s;

  // ---- GPU steam ----
  let steam;
  const addSteam = list => {
    const p = [], a = [], s = []; for (const [v, size, n, col2] of list) for (let i = 0; i < n; i++) { p.push(v.x + rnd(.12 * size), v.y, v.z + rnd(.06 * size)); a.push(Math.random(), size, .6 + Math.random() * .6); s.push(col2 ? 1 : 0); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); sg.setAttribute('a', new THREE.Float32BufferAttribute(a, 3));
    steam = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uScale, uTime: shared.uTime, uAmb: shared.uAmb }, transparent: true, depthWrite: false, vertexShader: PV + 'attribute vec3 a; uniform float uTime,uAmb; void main(){ float t=fract(a.x+uTime*.22*a.z); vec3 p=position; float s=a.y; p.y+=t*1.5*s; p.x+=sin(t*5.+a.x*20.)*.16*s*t; p.z+=cos(t*4.+a.x*31.)*.1*s*t; vC=vec4(vec3(1.,.93,.86)*uAmb,sin(t*3.14)*.34); vCell=vec2(3.,1.); vR=a.x*6.+t; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(500.,(.14+t*.6)*s*uScale/-m.z); }', fragmentShader: PF }));
    steam.frustumCulled = false; steam.renderOrder = 10; scene.add(steam);
  };
  const addHalos = list => {
    const p = [], k = [], s = []; for (const h of list) { p.push(h[0], h[1], h[2]); cc.set(h[3]); k.push(cc.r, cc.g, cc.b, h[5] ? 0 : 1); s.push(h[4]); }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); hg.setAttribute('c', new THREE.Float32BufferAttribute(k, 4)); hg.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
    const m = new THREE.Points(hg, new THREE.ShaderMaterial({ uniforms: { uScale, uPower: shared.uPower, uTime: shared.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec4 c; attribute float s; uniform float uScale,uPower,uTime; varying vec3 v; void main(){ v=c.rgb*mix(1.,uPower,c.w)*(.9+.1*sin(uTime*3.+position.x*9.)); vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(400.,s*uScale/-m.z); }', fragmentShader: 'varying vec3 v; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-r),2.2); gl_FragColor=vec4(v*a*.62,1.); \n#include <colorspace_fragment>\n }' }));
    m.frustumCulled = false; m.renderOrder = 9; scene.add(m);
  };
  const FW = ['#ff5fa2', '#ffd23e', '#3cf0d0', '#ff8a3c', '#b48aff'];
  return {
    redraw() { draw(); tex.needsUpdate = true; }, addSteam, addHalos, spawn,
    emit(kind, p, color, n = 1, sp = .5, size = .04) { for (let i = 0; i < n; i++) spawn(kind, p, [rnd(sp), sp * (.5 + Math.random()), rnd(sp)], { life: .55, g: 4, size, color }); },
    burst(kind, p) {
      if (kind === 'money') for (let i = 0; i < 14; i++) spawn('money', p, [rnd(1.1), 1.8 + Math.random() * 1.6, .3 + rnd(.7)], { life: 1.2, g: 5.5, size: .13 + Math.random() * .05, spin: rnd(6) });
      else if (kind === 'heart') for (let i = 0; i < 10; i++) spawn('heart', p, [rnd(.55), .7 + Math.random() * .7, .2 + rnd(.3)], { life: 1.6, g: -.2, size: .10 + Math.random() * .1, rot: rnd(.4), spin: rnd(.6), drag: 1 });
      else if (kind === 'angry') for (let i = 0; i < 6; i++) spawn('angry', p, [rnd(.9), .5 + Math.random() * .9, .3 + rnd(.3)], { life: 1.2, g: .4, size: .15 + Math.random() * .09, rot: rnd(.5), drag: 1.5 });
      else if (kind === 'star') for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; spawn('star', p, [Math.cos(a) * 1.3, Math.sin(a) * 1.3 + .4, rnd(.4)], { life: .95, g: 1.2, size: .09 + Math.random() * .08, spin: rnd(7), drag: 1.6 }); }
      else if (kind === 'laugh') for (let i = 0; i < 22; i++) spawn('laugh', { x: p.x + rnd(1.2), y: p.y + rnd(.35), z: p.z }, [rnd(1.8), .9 + Math.random() * 1.8, .3 + Math.random() * .7], { life: 1.7, g: 1.6, size: .24 + Math.random() * .22, rot: rnd(.5), spin: rnd(1.2), drag: .6 });
    },
    splash(fwd, eye) { for (let i = 0; i < 110; i++) { const z = 1.6 + Math.random() * 2.2, side = rnd(1.5); const p = { x: eye.x + fwd.x * z - fwd.z * side, y: .9 + Math.random() * .5, z: eye.z + fwd.z * z + fwd.x * side }; spawn('drop', p, [-fwd.x * (1.5 + Math.random() * 2), 2 + Math.random() * 1.8, -fwd.z * (1.5 + Math.random() * 2)], { life: 1.1, g: 6.5, size: .05 + Math.random() * .12, color: i % 3 ? '#9fe4ff' : '#ffffff', spin: rnd(2) }); } },
    jet(p, dir) { for (let i = 0; i < 2; i++) spawn('drop', p, [dir * (3.2 + Math.random() * .5), 2.5 + Math.random() * .4, rnd(.3)], { life: 1.25, g: 4.6, size: .06 + Math.random() * .05, color: '#8fdcff' }); },
    firework() { const p = { x: rnd(16), y: 13 + Math.random() * 6, z: -30 }, c1 = FW[Math.floor(Math.random() * 5)], c2 = FW[Math.floor(Math.random() * 5)]; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.28 * 2, s = i < 22 ? 4.6 : 2.6; spawn('spark', p, [Math.cos(a) * s + rnd(.4), Math.sin(a) * s + rnd(.4), 0], { life: 1.7 + Math.random() * .5, g: 1.1, size: .62, color: i < 22 ? c1 : c2, drag: .9 }); } },
    resize(hPx, fov) { uScale.value = hPx / (2 * Math.tan(fov * Math.PI / 360)); },
    update(dt) {
      let live = false;
      for (let i = 0; i < N; i++) { const q = P[i]; if (q.t >= q.l) { if (dat[i * 3]) dat[i * 3] = 0; continue; } live = true; q.t += dt; const k = q.t / q.l, d = Math.exp(-q.drag * dt); q.vy -= q.g * dt; q.vx *= d; q.vz *= d; q.vy *= d; pos[i * 3] += q.vx * dt; pos[i * 3 + 1] += q.vy * dt; pos[i * 3 + 2] += q.vz * dt; dat[i * 3] = k >= 1 ? 0 : q.s * Math.min(1, k * 9) * (k > .75 ? (1 - k) * 4 : 1); dat[i * 3 + 2] += q.w * dt; col[i * 4 + 3] = k > .8 ? (1 - k) * 5 : 1; }
      if (live || pts.visible) g.attributes.position.needsUpdate = g.attributes.c.needsUpdate = g.attributes.d.needsUpdate = true; pts.visible = live;
    },
  };
}
