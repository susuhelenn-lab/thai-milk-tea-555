// The held cup (liquid, ice, toppings, lid, bag), streams, and the tea-pulling show.
import { THREE, limb, Batch, mat, rbox, cyl, sph, tor, lathe, tube, uber, clear, shared, text, rng, L } from './world-kit.js';
import { makeHands } from './world-hand.js';

const H = .165, R0 = .037, R1 = .051;
const COL = { tea: '#6e1f07', green: '#2c4a12', coffee: '#140703', sala: '#8a0719' }; // strong brews: what you see in the glass
const MIXED = { 'tea+milk': '#b8662a', 'green+milk': '#8fa65a', 'coffee+milk': '#8a5a34', 'sala+milk': '#d77a8c', 'tea+lime': '#a1400f', 'green+lime': '#5d7a1c', 'coffee+lime': '#2c1208', 'sala+lime': '#b01428', 'tea+soda': '#8f330c', 'green+soda': '#45651f', 'coffee+soda': '#27100a', 'sala+soda': '#b5162c' };
const MIXCOL = { milk: '#efe3c8', lime: '#c9cf86', soda: '#b9c6c8' };
const finalCol = c => !c.base ? (MIXCOL[c.mix] || '#ffffff') : MIXED[c.base + '+' + c.mix] || COL[c.base];
const bagR = h => .064 * Math.pow(Math.max(0, Math.sin(Math.PI * (.10 + .76 * h))), .55);
const spring = (o, k, target, dt, s = 170, d = 15) => { o.v[k] = (o.v[k] || 0) + ((target - o[k]) * s - (o.v[k] || 0) * d) * dt; o[k] += o.v[k] * dt; };

export const STREAM_GLSL = { v: `uniform vec3 A,B,C; uniform float uR,uHead,uTail,uTime; varying vec3 vN; varying vec2 vT; varying vec3 vV;
  vec3 bz(float t){ return mix(mix(A,C,t),mix(C,B,t),t); }
  void main(){ float t=mix(uTail,uHead,.5-position.y); vec3 p=bz(t), T=normalize(bz(t+.01)-bz(t-.01)+vec3(1e-5)); vec3 s=normalize(cross(T,vec3(.02,.1,1.))), u=cross(s,T);
    float wob=sin(t*17.-uTime*19.)*.5+sin(t*31.-uTime*27.)*.3; float r=uR*(1.15-.5*t)*(1.+.16*wob)*smoothstep(0.,.03,uHead-uTail); p+=s*wob*uR*.55*t*(1.-t)*4.;
    vec3 n=s*position.x+u*position.z; vN=normalize((modelViewMatrix*vec4(n,0.)).xyz); vT=vec2(t,atan(position.z,position.x)); vec4 mv=modelViewMatrix*vec4(p+n*r,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
f: `uniform vec3 uCol,uCol2; uniform float uTime,uAmb,uMilk; varying vec3 vN,vV; varying vec2 vT; void main(){ vec3 n=normalize(vN); float f=1.-abs(dot(n,vV)); float st=smoothstep(.2,.9,sin(vT.y*2.+vT.x*9.-uTime*13.)*.5+.5); vec3 c=mix(uCol,mix(uCol,uCol2,.45),st*uMilk)*(.34+.30*n.y+.18*f); c+=vec3(1.,.80,.58)*(pow(max(dot(n,normalize(vec3(-.25,.8,.55))),0.),48.)*1.7+pow(max(dot(n,normalize(vec3(.8,.2,.3))),0.),30.)*.35)+vec3(.35,.42,.5)*pow(f,4.)*.35; gl_FragColor=vec4(c*uAmb,1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` };export function makeStream() {
  const u = { A: { value: new THREE.Vector3() }, B: { value: new THREE.Vector3() }, C: { value: new THREE.Vector3() }, uR: { value: .014 }, uHead: { value: 0 }, uTail: { value: 0 }, uTime: shared.uTime, uAmb: shared.uAmb, uMilk: { value: .5 }, uCol: { value: new THREE.Color() }, uCol2: { value: new THREE.Color('#ffe9c8') } };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10, 48, true), new THREE.ShaderMaterial({ uniforms: u, vertexShader: STREAM_GLSL.v, fragmentShader: STREAM_GLSL.f, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.visible = false; return m;
}

export function buildCup(camera, atlas, fx, jugFn) {
  const root = new THREE.Group(); camera.add(root); // camera space
  const cup = new THREE.Group(); root.add(cup);
  const R = rng(7), solid = uber(atlas), G = { pbr: [0, .4, .05, 0] };

  // ---- hands: one continuous skin, red-and-white temple cord on the wrist ----
  const fy = H * 1.36, hands = makeHands(R0, R1, H, fy), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const CV = { pbr: [0, .9, 0, 0], l: L.canvas, s: 1.4 }, sleeve = (q, a, b) => { limb(q, a.toArray(), b.toArray(), .0435, .066, '#3b4650', { ...CV, w: .1 }, 18); q.add(tor(.0425, .0055, 8, 26), '#3b4650', new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), b.clone().sub(a).normalize()), V3(1, 1, 1)), CV); }; // the same work shirt in every step
  const hb = new Batch(atlas); hands.grip(hb, mat()); hands.cord(hb, V3(.108, -.013, .077), V3(.180, -.185, .205), .0295); sleeve(hb, V3(.150, -.114, .152), V3(.262, -.381, .350)); const hand = hb.mesh(solid); cup.add(hand);
  const h2 = new Batch(atlas); hands.fist(h2, mat(0, fy, 0)); h2.within(mat(0, fy, 0), () => { hands.cord(h2, V3(.104, -.051, .031), V3(.215, -.165, .085), .0285); sleeve(h2, V3(.155, -.103, .056), V3(.481, -.439, .215)); }); const hand2 = h2.mesh(solid); hand2.visible = false; cup.add(hand2);

  // ---- cup shell ----
  const shellMat = clear({ body: .05, rim: .42, rough: .07, drops: 1 }), lidMat = clear({ body: .05, rim: .42, rough: .08 }), bagMat = clear({ body: .10, rim: .38, rough: .13, drops: .6, crinkle: 1 });
  const shell = new THREE.Mesh(lathe([[0, 0], [R0 - .004, 0], [R0 - .001, .001], [R0, .004], [R0 + .0006, .012], [R1 - .0012, H - .012], [R1, H - .011], [R1 + .0006, H], [R1 + .004, H + .0005], [R1 + .0046, H + .0025], [R1 + .0035, H + .004], [R1, H + .003]], 64), shellMat); shell.renderOrder = 4; cup.add(shell);
  const uvLogo = atlas.region(330, 150, (c, w, h) => { c.fillStyle = '#e9dfc6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a5421a'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16); text(c, 'ชาไทย 555', w / 2, h * .42, 60, '#a5421a', { max: w - 40 }); text(c, 'หวานน้อยไม่มีจริง', w / 2, h * .76, 24, '#5a3a24', { weight: 500 }); });
  const db = new Batch(atlas), ringY = .108, at = y => R0 + (R1 - R0) * y / H + .0012; // printed paper sticker
  db.add(new THREE.CylinderGeometry(at(ringY + .012), at(ringY - .012), .024, 24, 1, true, -.58, 1.16), '#fff', mat(0, ringY, 0), { uv: uvLogo, pbr: [0, .55, 0, 0], l: L.canvas, s: 1.5, w: .08 });
  const decal = db.mesh(solid); decal.rotation.y = -.62; cup.add(decal);

  // ---- liquid ----
  const LU = { uFill: { value: 0 }, uBase: { value: new THREE.Color() }, uFinal: { value: new THREE.Color() }, uAdd: { value: new THREE.Color() }, uMix: { value: 0 }, uPulled: { value: 0 }, uFizz: { value: 0 }, uBag: { value: 0 }, uTime: shared.uTime, uAmb: shared.uAmb, uSl: { value: new THREE.Vector2() } };
  const lg = lathe([[0, 0], [.6, 0], [.98, 0], ...Array.from({ length: 13 }, (_, i) => [1, i / 12]), [.98, 1], [.75, 1], [.5, 1], [.25, 1], [0, 1]], 32);
  LU.uIce = { value: 0 };
  const liqMat = new THREE.MeshStandardMaterial({ roughness: .16, metalness: 0, envMapIntensity: .8 });
  liqMat.onBeforeCompile = q => { Object.assign(q.uniforms, LU);
    q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>
      uniform float uFill,uBag,uTime; uniform vec2 uSl; varying vec3 vO3; varying float vTop;
      float rad(float h){ float a=mix(${R0},${R1},h); float b=.064*pow(max(0.,sin(3.14159*(.10+.76*h))),.55); return mix(a,b,uBag)*.965; }`)
      .replace('#include <beginnormal_vertex>', 'vTop=step(.999,position.y)*step(length(position.xz),.97); vec3 objectNormal=vTop>.5?normalize(vec3(-uSl.x+sin(uTime*2.3+position.x*5.)*.02,1.,-uSl.y)):normalize(vec3(position.x,-.1,position.z));')
      .replace('#include <begin_vertex>', `float hh0=position.y*uFill; float r0=rad(hh0); vec3 transformed=vec3(position.x*r0,hh0*${H}+.002,position.z*r0); transformed.y+=position.y*(dot(transformed.xz,uSl)+sin(uTime*3.+transformed.x*60.)*.0004+(1.-vTop)*step(.99,position.y)*.0012); vO3=vec3(position.x,hh0,position.z);`);
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uBase,uFinal,uAdd; uniform float uMix,uPulled,uFizz,uTime,uAmb,uFill,uIce; varying vec3 vO3; varying float vTop; vec3 liq; float foamK=0.;
      float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n2(p)*.52+n2(p*2.1+3.)*.28+n2(p*4.3+7.)*.14+n2(p*9.1)*.06;}`)
      .replace('#include <color_fragment>', `{ vec3 o=vO3; float an=atan(o.z,o.x); vec2 q=vTop>.5?o.xz*2.2:vec2(cos(an)*1.5+sin(an)*.9,o.y*2.6); vec2 w=vec2(fb(q+vec2(0.,uTime*.05)),fb(q+vec2(5.2,-uTime*.06))); float m=fb(q*1.2+w*3.2+vec2(0.,w.x*1.5)); float lo=1.-o.y/max(uFill,.01);
        float front=smoothstep(0.,.3,uMix)*(1.-smoothstep(.55,1.,uMix)*.72); float sw=smoothstep(.36,.66,m+(lo-.5)*.7*step(vTop,.5)); vec3 strand=mix(uBase,uAdd,sw*.9); strand=mix(strand,uFinal,.30+.35*smoothstep(.3,.7,fb(q*2.+w))); liq=mix(uBase,mix(uFinal*(1.-.22*lo),strand,front),smoothstep(0.,.3,uMix)); liq=mix(liq,uFinal,uPulled);
        if(uIce>.01&&vTop<.5){ vec2 g=vec2(an*1.75,o.y*6.2); float d1=9.,d2=9.; vec2 id=vec2(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=floor(g)+vec2(x,y),e=c+.2+.6*vec2(h2(c),h2(c+7.))-g; float d=max(abs(e.x*.95+e.y*.3),abs(e.y*.95-e.x*.3)); if(d<d1){d2=d1;d1=d;id=c;}else if(d<d2)d2=d; } float face=smoothstep(.02,.10,d2-d1)*smoothstep(.62,.44,d1)*step(.18,h2(id+2.)); float z=smoothstep(uFill-.72*uIce-.05,uFill-.1,o.y+.1*h2(id)); liq=mix(liq,mix(liq*1.25+vec3(.02),vec3(.45,.42,.36),.05+.09*h2(id+5.)),face*z*.55); liq*=1.-.07*z*(1.-smoothstep(.0,.10,d2-d1)); }
        foamK=uPulled*(vTop>.5?1.:smoothstep(uFill-.07,uFill-.045,o.y+.010*sin(an*5.)+.02*n2(vec2(an*3.,2.)))); float bb=n2(q*26.)*.6+n2(q*60.)*.4; liq=mix(liq,mix(uFinal,vec3(.86,.74,.58),.62)*(.82+.3*bb),foamK);
        if(uFizz>.01){ vec2 g=vec2(an*11.,o.y*26.-uTime*1.5); vec2 id=floor(g),d=fract(g)-.5-.28*(vec2(h2(id),h2(id+9.))-.5); liq+=step(.62,h2(id+3.))*smoothstep(.16,.10,length(d))*smoothstep(.02,.10,length(d))*.30*uFizz; }
        diffuseColor.rgb=liq*(1.-.18*(1.-vTop)*lo); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.22,.06,vTop),.55,foamK);')
      .replace('#include <emissivemap_fragment>', '{ float e=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))); totalEmissiveRadiance+=liq*uAmb*(.05+.12*e*(1.-vTop)+.10*(1.-foamK)*smoothstep(.0,1.,vO3.y/max(uFill,.01))); }');
  };
  const liquid = new THREE.Mesh(lg, liqMat);
  liquid.renderOrder = 1; liquid.visible = false; liquid.frustumCulled = false; cup.add(liquid);

  // ---- bits in the cup: ice, pearls, jelly ----
  const iceMat = clear({ body: .30, rim: .42, rough: .06, tint: '#dbe8ec', side: THREE.FrontSide });
  const NI = 9, ice = new THREE.InstancedMesh(rbox(.027, .027, .027, .005), iceMat, NI); ice.renderOrder = 2;
  const pearlMat = new THREE.MeshStandardMaterial({ color: '#150703', roughness: .09 }), jellyMat = new THREE.MeshStandardMaterial({ color: '#0d0a08', roughness: .07 });
  // they stay inside the wall; only their depth is nudged forward, so the ones pressed against the plastic show through the tea
  const uNear = { value: 0 }; for (const m of [pearlMat, jellyMat]) m.onBeforeCompile = q => { q.uniforms.uNear = uNear; q.vertexShader = 'uniform float uNear;\n' + q.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 n = projectionMatrix * vec4(mvPosition.xyz + vec3(0., 0., .0115 * uNear), 1.); gl_Position.z = n.z / n.w * gl_Position.w; }'); };
  const NPk = 40, pearls = new THREE.InstancedMesh(sph(.0088, 12, 9), pearlMat, NPk), NJ = 15, jelly = new THREE.InstancedMesh(rbox(.018, .018, .018, .003), jellyMat, NJ);
  [ice, pearls, jelly].forEach(m => { m.frustumCulled = false; m.visible = false; cup.add(m); });
  const bit = n => Array.from({ length: n }, (_, i) => ({ a: i * 2.399 + R() * .4, r: R(), y: R(), d: R() * .35, rx: R() * 6, ry: R() * 6 }));
  const iceP = bit(NI), pearlP = bit(NPk), jellyP = bit(NJ);
  const cb = new Batch(atlas), CW = { pbr: [0, .6, .04, 0], l: L.food, w: 0, s: .5 }; // piped cream: a ridged spiral
  { const pts = []; for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * Math.PI * 7, r = .036 * (1 - t * .96); pts.push([Math.cos(a) * r, .004 + t * .054, Math.sin(a) * r]); } const g = tube(pts, .0135, 240, 14), p = g.attributes.position, c = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), q = new THREE.Vector3(); for (let i = 0; i <= 240; i++) { c.getPointAt(i / 240, q); for (let j = 0; j <= 14; j++) { const n = i * 15 + j, k = (1 + .20 * Math.cos(j / 14 * Math.PI * 2 * 5 + i * .22)) * (1 - Math.pow(i / 240, 3) * .6); p.setXYZ(n, q.x + (p.getX(n) - q.x) * k, q.y + (p.getY(n) - q.y) * k, q.z + (p.getZ(n) - q.z) * k); } } g.computeVertexNormals(); cb.add(g, '#efe6d2', mat(), CW).add(lathe([[0, 0], [.044, 0], [.046, .006], [.03, .02], [0, .024]], 28), '#efe6d2', mat(0, -.004, 0), CW); }
  cb.add(sph(.0095, 18, 14), '#8e1020', mat(.004, .064, .003), { pbr: [0, .1, 0, 0], l: L.food, w: 0, s: .3 }).add(tube([[.004, .072, .003], [.008, .086, .004], [.018, .098, .002]], .0007, 10, 5), '#5a4a22');
  const cream = cb.mesh(solid); cream.visible = false; cup.add(cream);
  const lb = new Batch(atlas), LM = { pbr: [0, .3, 0, 0], l: L.skin, w: 0, s: 1.4 }, PU = { pbr: [0, .12, .03, 0], l: L.food, w: 0, s: .5 }; lb.add(cyl(.0245, .0245, .0034, 40), '#4f7a1c', mat(), LM).add(cyl(.0232, .0232, .0037, 40), '#d9dfae', mat(), PU); for (let i = 0; i < 9; i++) { const w = new THREE.CircleGeometry(.0185, 5, -.28, .56).rotateX(-Math.PI / 2); for (const k of [-1, 1]) lb.add(w, '#a9bd58', mat(0, k * .00195, 0, 0, i * .698, 0, 1, k, 1).multiply(mat(.003, 0, 0)), PU); }
  const slice = lb.mesh(solid); slice.position.set(-.044, H + .004, .016); slice.rotation.set(Math.PI / 2, 0, 0, 'YXZ'); slice.rotation.y = .5; slice.visible = false; cup.add(slice);

  // ---- lid + straw / bag + band ----
  const PLS = { pbr: [0, .3, 0, 0], l: L.paint, w: .03 };
  const straw = (b, x, y, l, z, c) => b.within(mat(x, y, 0, 0, 0, z), q => { q.add(cyl(.0038, .0038, l, 16, true), c, mat(), PLS).add(cyl(.0031, .0031, .001, 14), '#0c0c0c', mat(0, l / 2 - .0015, 0)); });
  const lidG = new THREE.Group(), l2 = new Batch(atlas); straw(l2, .010, H + .032, .19, -.13, '#a8201a'); lidG.add(l2.mesh(solid));
  const domeM = new THREE.Mesh(lathe([[R1 + .0048, H - .004], [R1 + .0056, H + .001], [R1 + .0056, H + .005], [R1 + .002, H + .007], [R1 - .002, H + .0075], [R1 - .004, H + .016], [.041, H + .028], [.030, H + .037], [.016, H + .041], [.0085, H + .0415], [.008, H + .039]], 56), lidMat); domeM.renderOrder = 5; lidG.add(domeM); lidG.visible = false; cup.add(lidG);
  const bagG = new THREE.Group(), pr = []; for (let i = 0; i <= 16; i++) pr.push([bagR(i / 16) + .0012, i / 16 * H + .001]); pr.unshift([0, 0]); pr.push([.020, H * 1.04], [.0095, H * 1.11], [.0088, H * 1.17], [.018, H * 1.27], [.028, H * 1.36], [.031, H * 1.43]);
  const bl = lathe(pr, 72), bp = bl.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), a = Math.atan2(z, x), k = 1 + Math.max(0, y - H * .85) / H * (.55 * Math.sin(a * 5 + y * 30) + .35 * Math.sin(a * 11)) * .6 + Math.sin(a * 3 + y * 40) * .008; bp.setXYZ(i, x * k, y, z * k); } bl.computeVertexNormals();
  const bm = new THREE.Mesh(bl, bagMat); bm.renderOrder = 5; bagG.add(bm); const bb = new Batch(atlas); for (let i = 0; i < 6; i++) bb.add(tor(.0100 + (i % 2) * .0008, .0011, 6, 26), '#a8201a', mat(0, H * 1.115 + i * .0019, 0, Math.PI / 2 + (i - 2.5) * .10), { pbr: [0, .55, 0, 0] }); bb.add(tube([[-.009, H * 1.13, .002], [-.024, H * 1.1, .010], [-.030, H * 1.02, .012], [-.020, H * 1.0, .012], [-.013, H * 1.08, .008], [-.008, H * 1.13, .004]], .0011, 30, 6), '#a8201a'); straw(bb, .008, H * 1.12, .22, -.17, '#2f6a4a'); bagG.add(bb.mesh(solid)); bagG.visible = false; cup.add(bagG);

  // ---- jugs for pulling, with hands ----
  const pull = new THREE.Group(); pull.position.z = -1.05; pull.visible = false; camera.add(pull);
  const jugs = [-1, 1].map(s => { const g = new THREE.Group(), b = new Batch(atlas), hd = new Batch(atlas); jugFn(b, mat(0, 0, 0, 0, s > 0 ? 0 : Math.PI), 1.15); hd.within(mat(s * .114, .112, 0, 0, -s * .95, 0, s, 1, 1), q => { hands.fist(q, mat()); sleeve(q, V3(.155, -.103, .056), V3(.481, -.439, .215)); hands.cord(q, V3(.104, -.051, .031), V3(.215, -.165, .085), .0285); }); g.add(b.mesh(solid), hd.mesh(solid)); pull.add(g); return { g, y: -.1, r: 0, x: s * .3, s, v: {} }; });
  const teaIn = jugs.map(j => { const m = new THREE.Mesh(new THREE.CircleGeometry(.0625, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c8682a', roughness: .12 })); m.position.y = .14; j.g.add(m); return m; });
  const arc = makeStream(); arc.material.uniforms.uMilk.value = .55; pull.add(arc);
  const pourS = makeStream(); camera.parent.add(pourS); pourS.renderOrder = 3;
  const pm = new THREE.Group(), pj = new Batch(atlas), ph = new Batch(atlas); jugFn(pj, mat(0, 0, 0, 0, Math.PI), 1.15); ph.within(mat(-.114, .112, 0, 0, .95, 0, -1, 1, 1), () => ph.within(mat(0, 0, 0, 0, 0, .85), q => { hands.fist(q, mat()); hands.cord(q, V3(.104, -.051, .031), V3(.215, -.165, .085), .0285); sleeve(q, V3(.155, -.103, .056), V3(.481, -.439, .215)); })); pm.add(pj.mesh(solid), ph.mesh(solid)); pm.visible = false; camera.add(pm); const LIP = new THREE.Vector3(.066, .184, 0), giveP = new THREE.Vector3(); let giving = null; // the brew is poured from the left hand's mug

  // ---- state ----
  let cur = null, seen = null, key = '', fillT = 0, mixT = 0, halfW = .4, pullOn = false, phase = 0, pourTap = null, pourCol = '#fff', px = { yaw: 0, pitch: 0 };
  const a = { y: -.35, v: {}, sq: 1, show: 0, ice: 0, top: 0, pk: 0, cr: 0, pourK: 0, head: 0, tail: 0, pullK: 0 }, sl = { x: 0, y: 0, v: {} };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3(), W = new THREE.Vector3();
  const mouth = new THREE.Vector3();
  function place(mesh, list, n, t, f) { for (let i = 0; i < mesh.count; i++) { const b = list[i]; const k = Math.max(0, Math.min(1, t * 1.6 - b.d)); if (i >= n || k <= 0) { M.makeScale(0, 0, 0); } else { f(b, i); const near = 1 - .5 * (1 - k); P.x *= near; P.z *= near; P.y += (1 - k) * (1 - k) * .3; E.set(b.rx + (1 - k) * 5, b.ry, 0); M.compose(P, Q.setFromEuler(E), S.setScalar(1)); } mesh.setMatrixAt(i, M); } mesh.instanceMatrix.needsUpdate = true; }

  return {
    root, cup, pull, pourS, pm, LIP, level: () => Math.max(.012, LU.uFill.value * H),
    give(to, done) { giving?.done?.(); giving = { to, done, t: 0 }; },
    set(c) {
      const k = c ? [c.base, c.mix, c.ice, c.topping, c.pulled, c.pack, c.sweet].join() : '';
      if (c && giving) { const d = giving.done; giving = null; d?.(); } const was = cur; cur = c ? { ...c } : null; if (cur) seen = cur;
      if (!c) { key = ''; return; }
      if (!was) { a.y = -.38; a.v.y = 0; a.ice = a.top = a.pk = 0; LU.uFill.value = 0; mixT = 0; LU.uMix.value = LU.uPulled.value = 0; key = ''; }
      fillT = Math.min(.97, (c.baseFill || 0) * .6 + (c.mix && c.mix !== 'none' ? .15 : 0) + (c.ice === 'normal' ? .1 : c.ice === 'less' ? .05 : 0) + (c.topping && c.topping !== 'none' && c.topping !== 'cream' ? .05 : 0));
      if (k === key) return;
      const o = was || {};
      if (c.base) LU.uBase.value.set(COL[c.base]); else LU.uBase.value.set(MIXCOL[c.mix] || '#fff');
      LU.uAdd.value.set(MIXCOL[c.mix] || '#fff'); LU.uFinal.value.set(finalCol(c)); if (c.mix !== 'milk') LU.uAdd.value.lerp(LU.uFinal.value, .7);
      if (c.mix !== o.mix) mixT = 0; if (c.ice !== o.ice) a.ice = 0; if (c.topping !== o.topping) { a.top = 0; a.cr = 0; } if (c.pack !== o.pack) a.pk = 0;
      if (key) { a.v.sq = 5; } key = k;
      ice.visible = c.ice === 'less' || c.ice === 'normal'; pearls.visible = c.topping === 'pearl'; jelly.visible = c.topping === 'jelly'; cream.visible = c.topping === 'cream'; slice.visible = c.mix === 'lime' && c.pack !== 'bag';
      const bag = c.pack === 'bag'; lidG.visible = c.pack === 'lid'; bagG.visible = bag; shell.visible = decal.visible = !bag; LU.uIce.value = c.ice === 'normal' ? 1 : c.ice === 'less' ? .5 : 0; LU.uBag.value = bag ? 1 : 0;
      teaIn.forEach(m => m.material.color.set(finalCol(c))); arc.material.uniforms.uCol.value.set(finalCol(c)).multiplyScalar(1.9);
    },
    pour(tap, col) { pourTap = tap; if (tap) { pourCol = col; pourS.material.uniforms.uCol.value.set(col); pourS.material.uniforms.uMilk.value = .25; a.head = a.tail = 0; } },
    setPull(on, ph) { pullOn = on; phase = ph; },
    update(dt, time) {
      const real = dt; dt = Math.min(dt, .04); const th = Math.tan(camera.fov * Math.PI / 360); halfW = th * camera.aspect; const port = Math.min(1, camera.aspect / 1.15);
      // --- held cup placement, sway by camera motion ---
      let dy = camera.rotation.y - px.yaw; if (Math.abs(dy) > 1) dy = 0; const dp = camera.rotation.x - px.pitch; px.yaw = camera.rotation.y; px.pitch = camera.rotation.x;
      spring(sl, 'x', Math.max(-.5, Math.min(.5, -dy * 14)), dt, 120, 7); spring(sl, 'y', Math.max(-.4, Math.min(.4, dp * 12)), dt, 120, 7);
      const z = -.62; a.pullK += ((pullOn ? 1 : 0) - a.pullK) * Math.min(1, dt * 9); const show = cur || giving ? 1 : 0; a.show += (show - a.show) * Math.min(1, dt * 8);
      const drip = pourTap || (!pullOn && a.head > 0 && a.tail < 1); a.pourK += ((drip ? 1 : 0) - a.pourK) * Math.min(1, dt * 9); // the mug stays put until the last drop has left it
      const sc = (1.42 * (th / .6)) * (.55 + .45 * port) * (1 - .3 * (a.bag || 0) * (1 - port)), X = Math.min(.43 * th / .6, halfW * .62 * .62) - a.pourK * .05 * port;
      spring(a, 'y', cur || giving ? 0 : -.1, dt, 130, 13); spring(a, 'sq', 1, dt, 260, 12);
      root.position.set(X + sl.x * .05, -th * .62 * (.74 + .15 * (a.bag || 0) * port - .5 * (1 - port)) + a.y * 1.4 + a.pourK * .05 - a.pullK * .6 + Math.sin(time * 1.6) * .0025, z);
      root.rotation.set(.16 + sl.y * .25, -.2, sl.x * .35 + a.pourK * .14); root.scale.set(sc * (2 - a.sq), sc * a.sq, sc * (2 - a.sq)); root.visible = a.show > .02 && a.pullK < .95;
      if (giving) { // out over the counter and into the guest's hand
        giving.t += real; const k = Math.min(1, giving.t / .42), e = k * k * (3 - 2 * k); camera.worldToLocal(giveP.copy(giving.to())); giveP.y -= H * .45 * .8; giveP.y += Math.sin(k * Math.PI) * .05; root.position.lerp(giveP, e); root.scale.multiplyScalar(1 + (.78 / sc - 1) * e); root.rotation.z *= 1 - e; if (k >= 1) { const d = giving.done; giving = null; a.show = 0; root.visible = false; d?.(); }
      }
      const ps = sc * .82, ang = -1.12 + (1 - a.pourK) * .75 + Math.sin(time * 9) * .012; pm.visible = a.pourK > .03 && !pullOn; if (pm.visible) { const c = Math.cos(ang), s = Math.sin(ang); pm.rotation.set(.1, 0, ang); pm.scale.setScalar(ps); pm.position.set(root.position.x - (LIP.x * c - LIP.y * s) * ps - .012 * sc - (1 - a.pourK) * .4 * port, root.position.y + (H + .055) * sc - (LIP.x * s + LIP.y * c) * ps + (1 - a.pourK) * .12, z - .01); }
      // hand grips the neck of the bag, or the cup body
      const bag = seen?.pack === 'bag', let0 = giving && giving.t > .18; hand.visible = !bag && !let0; hand2.visible = bag && !let0; a.bag = (a.bag || 0) + ((bag ? 1 : 0) - (a.bag || 0)) * Math.min(1, dt * 8);
      // --- liquid ---
      mixT += dt; const mixed = seen && seen.mix && seen.mix !== 'none'; LU.uMix.value = mixed ? Math.min(1, mixT * .7) : 0; LU.uPulled.value += ((seen?.pulled ? 1 : 0) - LU.uPulled.value) * Math.min(1, dt * 3); LU.uFizz.value = seen?.mix === 'soda' ? 1 : 0;
      LU.uFill.value += (fillT - LU.uFill.value) * Math.min(1, dt * 7); liquid.visible = LU.uFill.value > .012; LU.uSl.value.set(sl.x * .55 + Math.sin(time * 2.2) * .02, sl.y * .5);
      const F = LU.uFill.value, rad = h => (bag ? bagR(h) : R0 + (R1 - R0) * h), topY = F * H;
      a.ice = Math.min(2, a.ice + dt * 1.5); a.top = Math.min(2, a.top + dt * 1.5); uNear.value = Math.max(0, Math.min(1, (a.top - .85) * 5)); a.pk = Math.min(1, a.pk + dt * 3.2);
      if (ice.visible) { const n = seen.ice === 'less' ? 4 : NI; place(ice, iceP, n, a.ice, (b, i) => { const ring = i < 5, r = ring ? rad(F) - .0205 : .012 * b.r; P.set(Math.cos(b.a) * r, Math.max(.016, topY + (ring ? -.002 : .009) - (i % 3) * .003 + Math.sin(time * 2 + i) * .0012) + (n > 5 && i > 6 ? .006 : 0), Math.sin(b.a) * r); }); }
      if (pearls.visible) place(pearls, pearlP, NPk, a.top, (b, i) => { const ly = Math.floor(i / 10), h = (.0095 + ly * .014), r = rad(h / H) - .0102 - (i % 10 > 7 ? .015 : 0); const an = i * .628 + ly * 1.31 + b.r * .42; P.set(Math.cos(an) * r, h + b.y * .0075 - .002, Math.sin(an) * r); });
      if (jelly.visible) place(jelly, jellyP, NJ, a.top, (b, i) => { const ly = Math.floor(i / 6), h = .012 + ly * .019, r = rad(h / H) - .0128; b.ry = -(i * 1.047 + ly * .5) + (b.r - .5) * .5; b.rx = (b.y - .5) * .35; P.set(Math.cos(i * 1.047 + ly * .5) * r, h, Math.sin(i * 1.047 + ly * .5) * r); });
      if (cream.visible) { spring(a, 'cr', 1, dt, 200, 11); cream.position.y = Math.min(H * .97, topY + .004) + (seen.pack === 'lid' ? -.018 : 0); cream.scale.setScalar(Math.max(.01, a.cr) * (rad(Math.min(1, F)) / R1) * (bag ? .8 : 1) * (seen.pack === 'lid' ? .85 : 1)); }
      lidG.position.y = (1 - a.pk) * .16; bagG.rotation.y = (1 - a.pk) * 9; bagG.scale.y = .8 + .2 * a.pk;
      if (seen?.pack === 'bag') cup.rotation.z = Math.sin(time * 2.4) * .05 + sl.x * .2; else cup.rotation.z = 0;

      // --- pull show: two jugs swing wide, the tea flies a silly long arc ---
      pull.visible = a.pullK > .04; arc.visible = false;
      if (pull.visible) {
        const hw = halfW * 1.05, hh = th * 1.05, X0 = Math.min(.52, hw * .60), js = .95 * (.62 + .38 * port), k = Math.max(-1, Math.min(1, phase)), am = Math.abs(k);
        for (const j of jugs) { const up = j.s * k; spring(j, 'y', (up > 0 ? .10 + .25 * up * (hh / .63) : -.27 * -up - .02) - .04, dt, 210, 14); spring(j, 'x', j.s * X0 * (up > 0 ? 1 - .20 * up : 1 - .62 * -up), dt, 180, 14); spring(j, 'r', j.s * (up > 0 ? Math.min(1, up * 1.9) * 1.04 : -up * .16), dt, 240, 17); const q = 1 + Math.max(-.22, Math.min(.22, (j.v.y || 0) * .06)); j.g.position.set(j.x, j.y - (1 - a.pullK) * .7, 0); j.g.rotation.set(.18, 0, j.r); j.g.scale.set(js / Math.sqrt(q), js * q, js / Math.sqrt(q)); j.g.updateMatrix(); }
        teaIn.forEach((m, i) => { m.visible = jugs[i].s * k < .25; });
        const hi = k > 0 ? jugs[1] : jugs[0], lo = k > 0 ? jugs[0] : jugs[1], u = arc.material.uniforms;
        if (am > .12 && hi.r * hi.s > .66) { u.A.value.set(-hi.s * .064, .183, 0).applyMatrix4(hi.g.matrix); u.B.value.set(0, .085, 0).applyMatrix4(lo.g.matrix); W.set(0, .20, 0).applyMatrix4(lo.g.matrix); // out over the lip, then straight down into the open mug
          u.C.value.set(u.A.value.x + (W.x - u.A.value.x) * .74, u.A.value.y + .004, 0); u.uR.value = .0135 * js * (.5 + .7 * am); a.head = Math.min(1, a.head + dt * 5.5); u.uTail.value = 0; u.uHead.value = a.head; arc.visible = true;
          if (a.head > .95 && Math.random() < dt * 18) { W.set(0, .175, 0).applyMatrix4(lo.g.matrix).applyMatrix4(pull.matrixWorld); fx.emit('drop', W, finalCol(seen || { base: 'tea', mix: 'milk' }), 1, .4, .011); }
          if (Math.random() < dt * 9 * am) { const t = Math.random(); W.copy(u.A.value).lerp(u.B.value, t); W.set((1 - t) * (1 - t) * u.A.value.x + 2 * t * (1 - t) * u.C.value.x + t * t * u.B.value.x, (1 - t) * (1 - t) * u.A.value.y + 2 * t * (1 - t) * u.C.value.y + t * t * u.B.value.y, 0); W.applyMatrix4(pull.matrixWorld); fx.emit('drop', W, finalCol(seen || { base: 'tea', mix: 'milk' }), 1, .3, .009); } }
        else a.head = 0;
      }
      // --- pouring from the tap across to the cup ---
      if (pourTap) { if (a.pourK > .9) a.head = Math.min(1, a.head + dt * 7); a.tail = 0; } else if (!pullOn) { a.tail = Math.min(1, a.tail + dt * 6); if (a.tail >= 1) a.head = 0; }
      pourS.visible = !pullOn && a.head > 0 && a.tail < 1 && (pourTap || a.pourK > .02); if (pourS.visible) { pourS.material.uniforms.uHead.value = a.head; pourS.material.uniforms.uTail.value = a.tail; if (pourTap) lastTap.copy(pourTap); if (pourTap && a.head > .95 && Math.random() < dt * 22) { mouth.set(0, topY + .01, 0); cup.localToWorld(mouth); fx.emit('drop', mouth, pourCol, 1, .25, .007); } }
    },
  };
}
const lastTap = new THREE.Vector3();
export function aimPour(cupApi, camera) { // just before drawing, so it never lags behind the camera
  const u = cupApi.pourS.material.uniforms; cupApi.root.updateWorldMatrix(true, true);
  cupApi.pm.updateWorldMatrix(true, false); u.A.value.copy(cupApi.LIP); cupApi.pm.localToWorld(u.A.value); u.B.value.set(0, cupApi.level(), 0); cupApi.cup.localToWorld(u.B.value);
  u.C.value.set(u.B.value.x, u.A.value.y + .008, u.B.value.z); u.uR.value = .0062; // over the lip, then straight down through the open mouth
}
