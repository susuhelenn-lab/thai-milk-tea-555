// World: renderer, lights, public API used by the engine (see docs/CONTRACT.md).
import { calm, prefs, onPref, store } from './prefs.js';
import { THREE, Batch, createAtlas, shared, uber, mat, rbox, tube, L } from './world-kit.js';
import { buildFar } from './world-far.js';
import { garlands } from './world-thai.js';
import { buildStall } from './world-stall.js';
import { buildStreet } from './world-street.js';
import { buildCup, aimPour } from './world-cup.js';
import { buildFx } from './world-fx.js';
import { buildFest } from './world-fest.js';
import { buildSnack } from './world-snack.js';

const POUR = { tea: '#8f330c', green: '#45651f', coffee: '#2c1208', sala: '#b01428', milk: '#efe3c8', lime: '#c9cf86', soda: '#b9c6c8' };
const NIGHT = [ // sky top, sky low, haze, density, ambient sky, ambient ground, stars (linear-light, dim)
  ['#0a1020', '#2c2220', '#1a120e', .007, '#12141a', '#0c0907', 1], ['#0b0e14', '#2e2a2c', '#161315', .008, '#14171c', '#0b0a0a', 0], ['#0d1226', '#46302e', '#1e1310', .007, '#15161d', '#0e0a08', 1],
  ['#06121a', '#16302e', '#0d1a18', .020, '#0f1c1e', '#070d0c', .6], ['#101634', '#4a3550', '#1e1418', .007, '#171726', '#0e0a0b', 1], // after midnight; the full moon of Loy Krathong
  ['#3d5f92', '#f2a877', '#b98a78', .012, '#56617a', '#3a2c28', 0], // six in the morning
  ['#5e9ad2', '#f7dcae', '#c9a77c', .004, '#a7a9a6', '#7a6650', 0], ['#0d1c4a', '#223468', '#1a1928', .006, '#1b2036', '#120d0b', 1], // Dan Sai: late afternoon sun, then the festival night
  ['#25468c', '#f0935a', '#4a3038', .004, '#5a5672', '#33241e', .3], // the opening: dusk, the sky still glowing
];

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#2c201c', .035);
  const camera = new THREE.PerspectiveCamera(62, 1, .05, 120); camera.rotation.order = 'YXZ'; camera.position.set(0, 1.6, 0); camera.rotation.x = -.12; scene.add(camera);

  // lights: one shadowed lamp under the awning, lamp fill, cool sky, two rims from the lane
  const hemi = new THREE.HemisphereLight('#8fa4cc', '#3e3026', .35), key = new THREE.SpotLight('#ffb878', 30, 11, 1.02, .75, 1.9);
  key.position.set(.35, 2.46, -.62); key.target.position.set(-.05, .7, -1.9); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.near = .3; key.shadow.camera.far = 9; key.shadow.bias = -.0012; key.shadow.normalBias = .018; key.shadow.radius = 5;
  const bulb = new THREE.PointLight('#ffb066', 5, 7, 1.9), left = new THREE.PointLight('#ffb878', 4, 4, 1.9), cool = new THREE.SpotLight('#b9ccf6', 60, 16, .8, .9, 1.6), warm = new THREE.SpotLight('#ffa778', 46, 14, .8, .9, 1.6);
  bulb.position.set(0, 2.15, .75); left.position.set(-1.35, 2.15, -.35); cool.position.set(3.2, 3.6, -6.4); cool.target.position.set(0, 1.2, -1.9); warm.position.set(-3.4, 3.2, -5.6); warm.target.position.set(0, 1.3, -2);
  scene.add(hemi, key, key.target, bulb, left, cool, cool.target, warm, warm.target);

  const atlas = createAtlas(renderer), stall = buildStall(scene, atlas), street = buildStreet(scene, atlas), far = buildFar(scene, atlas, renderer), fx = buildFx(scene); garlands(scene, atlas);
  const stations = stall.stations; stations.shrine = street.shrine;
  street.smoke.push([new THREE.Vector3(...stations.tea.object.position).add(new THREE.Vector3(0, .42, 0)), .22, 6]); fx.addSteam(street.smoke); const farSteam = fx.addSteam(far.smoke);
  const cup = buildCup(camera, atlas, fx, stall.jug), mine = new Set(scene.children);
  cup.pourS.onBeforeRender = () => { aimPour(cup, camera); cup.pourS.material.uniformsNeedUpdate = true; };
  if (document.fonts?.load) Promise.resolve(window.fontsReady).then(() => Promise.all([document.fonts.load('700 40px Mitr', 'ชา555'), document.fonts.load('500 40px Mitr', 'ชา555')])).then(r => { if (r.some(a => a.length)) { atlas.repaint(); dirty = true; } }).catch(() => { });

  // reflections: the real stall and the real market, captured from just above the counter
  let envRT = null, dirty = true, fest = null, snack = null;
  const bake = () => {
    dirty = false; far.bake();
    const rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.06, 110, rt), hid = scene.children.filter(o => o.visible && !o.isLight && (!mine.has(o) || o === camera || o.isPoints || o === street.rain)), up = shared.uPower.value, ua = shared.uAmb.value, keep = renderer.getRenderTarget();
    hid.forEach(o => { o.visible = false; }); shared.uPower.value = shared.uAmb.value = 1; const li = [hemi, key, bulb, left, cool, warm], iv = li.map(l => l.intensity); setLight(1); scene.environment = null; cc.position.set(0, 1.42, -.72); cc.update(renderer, scene);
    const pm = new THREE.PMREMGenerator(renderer), n = pm.fromCubemap(rt.texture); envRT?.dispose(); envRT = n; scene.environment = n.texture; pm.dispose(); rt.dispose(); renderer.setRenderTarget(keep);
    hid.forEach(o => { o.visible = true; }); shared.uPower.value = up; shared.uAmb.value = ua; li.forEach((l, i) => { l.intensity = iv[i]; }); renderer.shadowMap.needsUpdate = true;
  };
  const setLight = p => { hemi.intensity = 1.15 - .6 * p; key.intensity = 17 * p; bulb.intensity = 4.5 * p; left.intensity = 3.2 * p; cool.intensity = 20 + 4 * p; warm.intensity = 16 * p; if (fest?.on) fest.light(p, night, { hemi, key, bulb, left, cool, warm }); };

  // where to press next: a soft pool of light and one small mark, no cartoon arrow
  const hint = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.); m.xy+=position.xy*length(modelMatrix[0].xyz); gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec2 v; uniform float k; void main(){ float r=length(v),d=smoothstep(.16,.10,r)*2.2+smoothstep(.05,0.,abs(r-.46))*.5+exp(-r*r*7.)*.10; gl_FragColor=vec4(vec3(1.,.72,.38)*d*k,1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' })); hint.renderOrder = 15; hint.visible = false; scene.add(hint);
  const solid = uber(atlas), slb = new Batch(atlas), RB = { pbr: [0, .7, 0, 0], l: L.paint, w: .5 }; { const o = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, y = Math.sin(a) * .128, x = Math.cos(a) * (.043 + .007 * Math.sin(a) - .006 * Math.cos(a * 2)); i ? o.lineTo(x, y) : o.moveTo(x, y); } for (const [y, c, d] of [[-.014, '#2c4c6e', .016], [.0025, '#b9b09a', .007]]) slb.add(new THREE.ExtrudeGeometry(o, { depth: d, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2, curveSegments: 6 }), c, mat(0, y, 0, -Math.PI / 2), RB); for (const s of [-1, 1]) slb.add(tube([[0, .008, -.075], [s * .012, .032, -.05], [s * .036, .034, .0], [s * .043, .006, .035]], .0055, 18, 8), '#2c4c6e', mat(), RB); }
  const slipper = slb.mesh(solid, true); slipper.visible = false; scene.add(slipper); mine.add(hint); mine.add(slipper); let slip = null;

  let hi = null, hintK = 0, pw = 1, pwT = 1, weather = 'clear', night = 0, shk = 0, flash = 0, nextFlash = 6, fwT = 2, jetT = 0, slow = 0, frames = 0, last = 0, sum = 0, tried = null, held = false, ratioCap = 1, heldAt = 0, sf = 0;
  const off = new THREE.Vector3(), ray = new THREE.Raycaster(), nd = new THREE.Vector2(), v = new THREE.Vector3(), v2 = new THREE.Vector3(), b3 = new THREE.Box3(), size = new THREE.Vector2();
  const slots = [-.88, 0, .88].map(x => new THREE.Vector3(x, 0, -2.1));

  // sky lanterns, or the small green lights of the after-midnight market: one draw call, hidden on every other night
  const floats = (() => {
    const N = 34, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new Float32Array(N * 4); for (let i = 0; i < a.length; i++) a[i] = (Math.sin(i * 78.233 + 3.1) * 43758.5453) % 1; for (let i = 0; i < a.length; i++) a[i] = Math.abs(a[i]); g.setAttribute('seed', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = N;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: shared.uTime, w: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec4 seed; uniform float t,w; varying vec2 v; varying float k; void main(){ v=uv*2.-1.; float h=fract(seed.y+t*mix(.012,.02,seed.w)); vec3 c=mix(vec3((seed.x-.5)*44.,3.+h*22.,-16.-seed.z*26.),vec3((seed.x-.5)*9.+sin(t*.4+seed.w*20.)*.6,.5+seed.y*2.4+sin(t*.7+seed.z*20.)*.25,-3.6-seed.z*6.),w); k=mix(smoothstep(0.,.1,h)*smoothstep(1.,.75,h)*(.85+.15*sin(t*5.+seed.x*40.)),.35+.65*pow(.5+.5*sin(t*(.6+seed.w)+seed.x*30.),2.),w); vec4 p=modelViewMatrix*vec4(c,1.); p.xy+=position.xy*mix(vec2(1.5,1.9),vec2(.2),w); gl_Position=projectionMatrix*p; }',
      fragmentShader: 'varying vec2 v; varying float k; uniform float w; void main(){ float r=length(v),b=smoothstep(.42,.36,abs(v.x)+max(0.,-v.y-.1)*.25)*smoothstep(.52,.46,abs(v.y)); vec3 lamp=vec3(1.,.42,.12)*(b*mix(1.5,.5,smoothstep(-.5,.5,v.y))+exp(-r*r*5.)*.28), wisp=vec3(.25,.9,.6)*(exp(-r*r*26.)*1.3+exp(-r*r*5.)*.16); gl_FragColor=vec4(mix(lamp,wisp,w)*k*smoothstep(1.,.8,r),1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m); mine.add(m); return { set(w) { m.visible = w === 'lantern' || w === 'wisp'; m.material.uniforms.w.value = w === 'wisp' ? 1 : 0; } };
  })();
  let was = ''; const mood = () => { const k = night + weather; if (k === was) return; was = k; const p = NIGHT[night], wet = weather === 'rain', sk = weather === 'songkran', d = p[3] + (wet ? .004 : 0); far.set(p[0], p[1], p[2], d, p[4], p[5], wet ? 0 : p[6], wet ? 1 : sk ? .55 : 0, wet ? 1 : 0, sk); scene.fog.color.set(p[2]); scene.fog.density = d; dirty = true; };
  const big = () => innerWidth * innerHeight > 5e5, floor = () => big() ? 1.25 : 1.15, full = () => Math.max(1, Math.min(2.5, Math.sqrt((big() ? 4.2e6 : 1.9e6) / (innerWidth * innerHeight)))), tier = () => { held = false; tried = null; frames = slow = sum = 0; ratioCap = prefs.quality === 'low' ? .85 : prefs.quality === 'high' ? 2.5 : full(); };
  tier(); onPref(k => { if (k === 'quality') { tier(); api.resize(); } });
  const api = {
    busy: false, THREE, scene, camera, renderer, stations, slots,
    queueSpot(i) { return new THREE.Vector3([.35, -.4, .55, -.6, .3, -.35][i % 6] * (1 + (i % 3) * .3), 0, Math.max(-9, -3.35 - i * .95)); },
    pick(x, y, only) {
      camera.updateMatrixWorld(); ray.setFromCamera(nd.set(x, y), camera); let best = null, bs = 1e9;
      for (const id in stations) { if (only && !only.includes(id)) continue; const s = stations[id]; b3.copy(s.box).expandByScalar(only ? .07 : .025); if (!ray.ray.intersectBox(b3, v)) continue; b3.getCenter(v); b3.getSize(v2); const sc = ray.ray.distanceToPoint(v) / (v2.length() * .5); if (sc < bs) { bs = sc; best = id; } }
      return best;
    },
    highlight(id) { hi = id && stations[id] ? id : null; },
    pulse(id) { const s = stations[id]; if (s) s.press = 1; },
    setCup: c => cup.set(c),
    giveCup: (to, done) => cup.give(to, done),
    setPull: (on, ph = 0) => { cup.setPull(on, ph); stations.pull.mugs.visible = !on; },
    pour(id) { const s = id && stations[id]; cup.pour(s ? (s.tap || s.look) : null, POUR[id] || '#ffffff'); },
    setNight(n) { night = Math.max(0, Math.min(NIGHT.length - 1, n | 0)); const g = night === 3; key.color.set(g ? '#e6cfa0' : '#ffb878'); warm.color.set(g ? '#4fae93' : '#ffa778'); cool.color.set(g ? '#7fd0d8' : '#b9ccf6'); mood(); if (fest?.on) fest.look(night); }, // after midnight only this stall is lit; the rest of the lane glows green
    /** the hill town of Dan Sai instead of the Bangkok market; nothing is built before the first true */
    setFest(b) {
      if (!!b === !!fest?.on) return; if (!fest) { fest = buildFest(scene, atlas, far); mine.add(fest.group); }
      fest.show(!!b); farSteam.visible = !b; if (b) fest.look(night); else { hemi.color.set('#8fa4cc'); hemi.groundColor.set('#3e3026'); api.setNight(night); } dirty = true;
    },
    setWeather(w) { weather = w; street.rain.visible = w === 'rain'; floats.set(w); mood(); },
    setPower(b) { pwT = b ? 1 : 0; },
    /** snack corner: built on the first true; stations.snack and stations.snack_<food> exist only while it is out */
    setSnack(b) { b = !!b; if (b === !!stations.snack) return; if (b) Object.assign(stations, (snack ||= buildSnack(scene, atlas, fx)).stations); else { if (hi?.startsWith('snack')) hi = null; for (const k in snack.stations) delete stations[k]; } snack.show(b); renderer.shadowMap.needsUpdate = true; },
    /** id skewer | roti | noodle | mango, each on its own; k 0 raw, 1 perfect, over 1.35 ruined (mango: 0..1 fills the plate), null takes it off */
    cook(id, k) { if (stations.snack) snack.cook(id, k); },
    giveSnack(id, to, done) { if (stations.snack) snack.give(id, to, done); else done?.(); },
    setShrine(f) { street.shrine.full.visible = !!f; street.shrine.empty.visible = !f; if (f) street.shrine.press = 1; },
    splash() { camera.getWorldDirection(v); v.y = 0; v.normalize(); fx.splash(v, camera.position); },
    throwSlipper(cb) { camera.updateMatrixWorld(); slip = { t: 0, cb, a: camera.localToWorld(new THREE.Vector3(.25, -.3, -.5)), b: new THREE.Vector3(1.15, 1.0, 1.95) }; slipper.visible = true; },
    burst: (k, p) => fx.burst(k, p || new THREE.Vector3(0, 1.5, -2)),
    shake(a) { if (calm()) return; shk = Math.min(1, Math.max(shk, a)); },
    update(dt, time) {
      dt = Math.min(dt, .05); shared.uTime.value = time;
      // power comes back in one smooth rise: a stutter here would flash the whole screen
      pw += (pwT - pw) * Math.min(1, dt * (pwT ? 4 : 14)); const p = pw; const open = night === 3 ? .3 : 1; shared.uPower.value = p * open; shared.uAmb.value = .10 + .90 * p * (night === 3 ? .5 : 1) + flash * .3; if (dirty || far.stale) { far.stale = false; bake(); }
      if (weather === 'rain' && !calm()) { nextFlash -= dt; if (nextFlash < 0) { flash = 1; nextFlash = 7 + Math.random() * 9; } } flash *= Math.exp(-dt * 5); shared.uFlash.value = flash;
      setLight(p); hemi.intensity += flash * 1.4 + (night === 5 ? 1.1 : 0); scene.environmentIntensity = .09 + .81 * p + flash * .3;
      // stations: a faint warm lift while pointed at, a small press
      for (const id in stations) { const s = stations[id]; s.hold += ((hi === id ? 1 : 0) - s.hold) * Math.min(1, dt * 10); s.press = Math.max(0, s.press - dt * 3.6); if (!s.mesh) continue; const q = s.press, k = id === 'shrine' ? 0 : 1, sq = q > 0 ? Math.sin(q * 9.5) * q * .035 * k : 0; s.glow.value = s.hold * (.16 + .08 * Math.sin(time * 3.4)) + q * .18; s.mesh.scale.set(1 + sq, 1 - sq, 1 + sq); s.mesh.position.y = 0; }
      hintK += ((hi ? 1 : 0) - hintK) * Math.min(1, dt * 8); hint.visible = hintK > .02; if (hi) { const l = stations[hi].label; hint.position.set(l.x * .96, l.y + .03, l.z * .96); hint.scale.setScalar(hi === 'bank' || hi === 'shrine' ? .16 : .085); } hint.material.uniforms.k.value = hintK * (calm() ? .8 : .7 + .3 * Math.sin(time * 3.4));
      far.update(dt);
      // camera shake as an offset so the engine stays in charge of yaw/pitch
      camera.position.sub(off); shk = Math.max(0, shk - dt * 1.5); const am = shk * shk; off.set(Math.sin(time * 47) * .05 * am, Math.sin(time * 53 + 1) * .05 * am, 0); camera.position.add(off); camera.rotation.z = Math.sin(time * 41) * .035 * am;
      if (slip) { slip.t += dt / .5; const t = slip.t; if (t < 1) { slipper.position.lerpVectors(slip.a, slip.b, t); slipper.position.y += Math.sin(t * Math.PI) * .55; slipper.rotation.set(t * 15, t * 4, t * 2); } else { if (slip.cb) { const f = slip.cb; slip.cb = null; fx.burst('star', slip.b); f(); } const k = (t - 1) * .5; slipper.position.set(slip.b.x - k * 1.5, Math.max(.09, slip.b.y + k * 2.6 - k * k * 7), slip.b.z - k * 1.2); slipper.rotation.x += dt * 9 * (slipper.position.y > .13 ? 1 : 0); if (t > 4) { slip = null; slipper.visible = false; } } }
      if (weather === 'songkran') { jetT += dt; const ph = jetT % 5; if (ph < .9) fx.jet(v.set(-3.2, 1.2, -5.2), 1); else if (ph > 2.4 && ph < 3.3) fx.jet(v.set(3.2, 1.2, -6.4), -1); fwT -= dt; if (fwT < 0) { fx.firework(); fwT = 1.6 + Math.random() * 2.6; } }
      fx.resize(renderer.getDrawingBufferSize(size).y, camera.fov); fx.update(dt); cup.update(dt, time); if (stations.snack) snack.update(dt);
      api.pace();
      if (sf++ % (prefs.quality === 'low' ? 6 : 3) === 0) renderer.shadowMap.needsUpdate = true;
    },
    pace() { // adaptive resolution for slow phones; true when it just changed
      const now = performance.now(), ft = now - last; last = now; if (ft >= 400 || !api.busy || prefs.quality !== 'auto') { if (!api.busy) { frames = slow = sum = 0; tried = null; } return false; }
      if (held) { if (now - heldAt < 9e4) return false; held = false; tried = null; frames = slow = sum = 0; } // look again now and then: phones get warm
      frames++; sum += ft; if (ft > 21) slow++; if (frames < 45) return false;
      const avg = sum / frames, was = ratioCap, lag = slow > 24; frames = slow = sum = 0;
      if (tried && avg > tried.avg * .95 && (Math.abs(avg - 33.4) < 2 || ratioCap <= floor())) { ratioCap = tried.cap; held = true; heldAt = now; } // no smoother: the screen is capped (power saving), so keep it sharp
      else { const better = !tried || avg <= tried.avg * .95, top = better ? ratioCap : tried.cap; tried = null; if (lag && ratioCap > floor()) { tried = { avg, cap: top }; ratioCap = Math.max(floor(), Math.min(ratioCap, devicePixelRatio || 1) * .84); } }
      if (ratioCap !== was) api.resize(); return ratioCap !== was;
    },
    resize() { const w = innerWidth || canvas.clientWidth || 1, h = innerHeight || canvas.clientHeight || 1; if (prefs.quality === 'auto' && ratioCap > full()) ratioCap = full(); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, ratioCap)); renderer.setSize(w, h, false); canvas.style.width = '100%'; canvas.style.height = '100%'; camera.aspect = w / h; camera.updateProjectionMatrix(); },
  };
  api.setNight(0); api.setWeather('clear'); api.setShrine(true); api.resize();
  return api;
}
