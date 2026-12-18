// The held cup (liquid, ice, toppings, lid, bag), streams, and the tea-pulling show.
import { THREE, PAL, Batch, mat, rbox, cyl, sph, dome, cap, tor, lathe, uber, shared, text, rng } from './world-kit.js';

const H = .165, R0 = .037, R1 = .051;
const COL = { tea: '#a8310c', green: '#2f7a2a', coffee: '#2a120a', sala: '#d3103a' };
const MIXED = { 'tea+milk': '#f0782a', 'green+milk': '#9fd06a', 'coffee+milk': '#b47848', 'sala+milk': '#ff86b0', 'tea+lime': '#e0651a', 'green+lime': '#7fb52e', 'coffee+lime': '#4a2412', 'sala+lime': '#f0304e', 'tea+soda': '#d4581c', 'green+soda': '#5aa040', 'coffee+soda': '#4a2818', 'sala+soda': '#ff2f55' };
const MIXCOL = { milk: '#fff6e6', lime: '#dff08a', soda: '#d6f3ff' };
const finalCol = c => !c.base ? (MIXCOL[c.mix] || '#ffffff') : MIXED[c.base + '+' + c.mix] || COL[c.base];
const bagR = h => .064 * Math.pow(Math.max(0, Math.sin(Math.PI * (.10 + .76 * h))), .55);
const spring = (o, k, target, dt, s = 170, d = 15) => { o.v[k] = (o.v[k] || 0) + ((target - o[k]) * s - (o.v[k] || 0) * d) * dt; o[k] += o.v[k] * dt; };

export const STREAM_GLSL = { v: `uniform vec3 A,B,C; uniform float uR,uHead,uTail,uTime; varying vec3 vN; varying vec2 vT; varying vec3 vV;
  vec3 bz(float t){ return mix(mix(A,C,t),mix(C,B,t),t); }
  void main(){ float t=mix(uTail,uHead,.5-position.y); vec3 p=bz(t), T=normalize(bz(t+.01)-bz(t-.01)+vec3(1e-5)); vec3 s=normalize(cross(T,vec3(.02,.1,1.))), u=cross(s,T);
    float wob=sin(t*17.-uTime*19.)*.5+sin(t*31.-uTime*27.)*.3; float r=uR*(1.15-.5*t)*(1.+.16*wob)*smoothstep(0.,.03,uHead-uTail); p+=s*wob*uR*.55*t*(1.-t)*4.;
    vec3 n=s*position.x+u*position.z; vN=normalize((modelViewMatrix*vec4(n,0.)).xyz); vT=vec2(t,atan(position.z,position.x)); vec4 mv=modelViewMatrix*vec4(p+n*r,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
f: `uniform vec3 uCol,uCol2; uniform float uTime,uAmb,uMilk; varying vec3 vN,vV; varying vec2 vT; void main(){ vec3 n=normalize(vN); float f=1.-abs(dot(n,vV)); float st=smoothstep(.35,.75,sin(vT.y*2.+vT.x*22.-uTime*16.)*.5+.5); vec3 c=mix(uCol,uCol2,st*uMilk); c*=.82+.35*n.y; c+=pow(max(dot(n,normalize(vec3(-.3,.7,.6))),0.),26.)*.9; c+=uCol2*pow(f,2.5)*.35; gl_FragColor=vec4(c*uAmb,1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` };
export function makeStream() {
  const u = { A: { value: new THREE.Vector3() }, B: { value: new THREE.Vector3() }, C: { value: new THREE.Vector3() }, uR: { value: .014 }, uHead: { value: 0 }, uTail: { value: 0 }, uTime: shared.uTime, uAmb: shared.uAmb, uMilk: { value: .5 }, uCol: { value: new THREE.Color() }, uCol2: { value: new THREE.Color('#ffe9c8') } };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10, 48, true), new THREE.ShaderMaterial({ uniforms: u, vertexShader: STREAM_GLSL.v, fragmentShader: STREAM_GLSL.f, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.visible = false; return m;
}

export function buildCup(camera, atlas, fx, jugFn) {
  const root = new THREE.Group(); camera.add(root); // camera space
  const cup = new THREE.Group(); root.add(cup);
  const R = rng(7), solid = uber(atlas), G = { pbr: [0, .4, .05, 0] };

  // ---- hand: cartoon mitt with a lucky red string and rolled sleeve ----
  const skin = '#e8ab78', hb = new Batch(atlas);
  hb.add(cap(.034, .075, 6, 14), skin, mat(.052, .03, .03, .25, 0, .25, 1, 1, .8), G).add(cap(.026, .16, 5, 12), skin, mat(.105, -.085, .075, .5, 0, .62), G);
  for (let i = 0; i < 4; i++) { const y = .066 - i * .0205, r = R0 + (R1 - R0) * (y / H) + .009; const a = []; for (let k = 0; k <= 6; k++) { const t = .02 + k * .285; a.push(new THREE.Vector3(Math.cos(t) * r, y - k * .0012, Math.sin(t) * r)); } hb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a), 10, .0105 - i * .0007, 8), skin, mat(), G).add(sph(.0108 - i * .0007, 10, 8), skin, mat(a[6].x, a[6].y, a[6].z), G).add(sph(.0062, 8, 6), '#ffd0b8', mat(a[6].x - .0035, a[6].y + .002, a[6].z + .006, 0, 0, 0, 1, .8, .5), G); }
  hb.add(cap(.0135, .05, 5, 10), skin, mat(.036, .105, .038, -.1, 0, .55), G).add(sph(.007, 8, 6), '#ffd0b8', mat(.022, .128, .049, 0, 0, 0, 1, 1.2, .6), G);
  hb.add(tor(.0335, .0045, 6, 20), '#e0322f', mat(.095, -.045, .065, 1.15, .3, .3), G).add(sph(.008, 8, 6), '#ffd23e', mat(.077, -.05, .092), G);
  hb.add(cyl(.05, .062, .13, 18), PAL.jade, mat(.152, -.155, .11, .5, 0, .62), G).add(tor(.051, .011, 8, 20), '#ffe9b8', mat(.118, -.107, .084, .5 + Math.PI / 2, 0, .0), G);
  const hand = hb.mesh(solid); cup.add(hand);
  const h2 = new Batch(atlas), fy = H * 1.36; // fist pinching the neck of a tied bag
  h2.add(cap(.027, .03, 6, 14), skin, mat(.034, fy - .004, -.004, 0, 0, .25, 1, 1.05, .95), G).add(cap(.025, .11, 5, 12), skin, mat(.092, fy - .04, .02, .2, 0, 1.0), G).add(cap(.0115, .034, 5, 10), skin, mat(.014, fy + .031, .012, 0, 0, 1.15), G).add(sph(.0066, 8, 6), '#ffd0b8', mat(-.008, fy + .026, .019, 0, 0, 0, 1.1, .8, .6), G);
  for (let i = 0; i < 4; i++) h2.add(cap(.0105 - i * .0006, .036, 5, 10), skin, mat(.016, fy + .016 - i * .0175, .023, 0, -.25, Math.PI / 2 - .06), G).add(sph(.006, 8, 6), '#ffd0b8', mat(-.009, fy + .016 - i * .0175, .031, 0, 0, 0, .9, .8, .5), G);
  h2.add(tor(.028, .0045, 6, 20), '#e0322f', mat(.088, fy - .037, .019, .2, 0, 1.0).multiply(mat(0, 0, 0, Math.PI / 2)), G).add(cyl(.044, .058, .14, 18), PAL.jade, mat(.182, fy - .098, .04, .2, 0, 1.0), G).add(tor(.045, .01, 8, 20), '#ffe9b8', mat(.127, fy - .062, .027, .2, 0, 1.0).multiply(mat(0, 0, 0, Math.PI / 2)), G);
  const hand2 = h2.mesh(solid); hand2.visible = false; cup.add(hand2);

  // ---- cup shell ----
  const shellMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uAmb: shared.uAmb, uBag: { value: 0 }, uTime: shared.uTime }, vertexShader: 'varying vec3 n,v,o; void main(){ o=position; n=normalMatrix*normal; vec4 m=modelViewMatrix*vec4(position,1.); v=-m.xyz; gl_Position=projectionMatrix*m; }',
    fragmentShader: 'varying vec3 n,v,o; uniform float uAmb,uBag; void main(){ vec3 N=normalize(n); float f=1.-abs(dot(N,normalize(v))); float a=.06+.62*pow(f,2.2); float an=atan(o.z,o.x); float hl=smoothstep(.10,.0,abs(an-2.1))*.45+smoothstep(.04,.0,abs(an-1.75))*.3; float cr=uBag*smoothstep(.75,1.,sin(an*7.+o.y*90.)*sin(o.y*70.+an*3.))*.35; gl_FragColor=vec4(vec3(1.,.97,.93)*uAmb,clamp(a+hl*(1.-uBag*.4)+cr,0.,.9)); }' });
  const bagMat = shellMat.clone(); bagMat.uniforms.uAmb = shared.uAmb; bagMat.uniforms.uBag.value = 1;
  const shell = new THREE.Mesh(lathe([[0, 0], [R0, 0], [R0 + .001, .003], [R1 + .001, H], [R1 + .004, H + .002], [R1 + .003, H + .006], [R1, H + .004]], 36), shellMat); shell.renderOrder = 4; cup.add(shell);
  const uvLogo = atlas.region(400, 130, (c, w, h) => { c.fillStyle = '#F26B1D'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe9b8'; c.fillRect(0, 8, w, 6); c.fillRect(0, h - 14, w, 6); text(c, 'ชา ๕๕๕', w / 2, h * .52, 78, '#fff', { stroke: '#7a1d0a', lw: 12 }); });
  const db = new Batch(atlas), ringY = .118, rr1 = R0 + (R1 - R0) * ringY / H + .0016; // sticker, near the rim
  const st = new THREE.CylinderGeometry(rr1 + .001, rr1 - .0012, .026, 20, 1, true, -.72, 1.44); db.add(st, '#fff', mat(0, ringY, 0), { uv: uvLogo, pbr: [0, .4, .2, 0] }); db.add(tor(R1 + .003, .0022, 6, 32), '#ffffff', mat(0, H + .004, 0, Math.PI / 2), { pbr: [0, .2, .2, 0] });
  const decal = db.mesh(solid); decal.rotation.y = -.25; cup.add(decal);

  // ---- liquid ----
  const LU = { uFill: { value: 0 }, uBase: { value: new THREE.Color() }, uFinal: { value: new THREE.Color() }, uAdd: { value: new THREE.Color() }, uMix: { value: 0 }, uPulled: { value: 0 }, uFizz: { value: 0 }, uBag: { value: 0 }, uTime: shared.uTime, uAmb: shared.uAmb, uSl: { value: new THREE.Vector2() } };
  const lg = lathe([[0, 0], [.6, 0], [.98, 0], ...Array.from({ length: 13 }, (_, i) => [1, i / 12]), [.98, 1], [.75, 1], [.5, 1], [.25, 1], [0, 1]], 32);
  const liquid = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: LU, vertexShader: `uniform float uFill,uBag,uTime; uniform vec2 uSl; varying vec3 vN,vV; varying vec3 o; varying float vTop;
    float rad(float h){ float a=mix(${R0},${R1},h); float b=.064*pow(max(0.,sin(3.14159*(.10+.76*h))),.55); return mix(a,b,uBag)*.955; }
    void main(){ float h=position.y*uFill; float r=rad(h); vec3 p=vec3(position.x*r,h*${H}+.002,position.z*r); p.y+=position.y*(dot(p.xz,uSl)+sin(uTime*3.+p.x*60.)*.0007); vTop=step(.999,position.y)*step(length(position.xz),.97); o=vec3(position.x,h,position.z); vec3 n=vTop>.5?vec3(-uSl.x,1.,-uSl.y):vec3(position.x,-.1,position.z); vN=normalize(normalMatrix*n); vec4 m=modelViewMatrix*vec4(p,1.); vV=normalize(-m.xyz); gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform vec3 uBase,uFinal,uAdd; uniform float uMix,uPulled,uFizz,uTime,uAmb,uFill; varying vec3 vN,vV,o; varying float vTop;
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n2(p)*.55+n2(p*2.1+3.)*.3+n2(p*4.3+7.)*.15;}
    void main(){ float an=atan(o.z,o.x); vec2 q=vTop>.5?o.xz*2.6:vec2(cos(an)*1.5+sin(an)*.9,o.y*4.2); vec2 w=vec2(fb(q+vec2(0.,uTime*.10)),fb(q+vec2(5.2,-uTime*.13))); float m=fb(q*1.25+w*2.6); float lo=1.-o.y/max(uFill,.01);
      float sw=smoothstep(.40,.60,m+(lo-.5)*.38*step(vTop,.5)); vec3 sc=mix(uBase,mix(uFinal,uAdd,.72),sw); sc=mix(sc,uFinal,.28+.15*sin(m*9.)); vec3 c=mix(uBase,sc,smoothstep(0.,.5,uMix)); c=mix(c,uFinal,max(uPulled,0.));
      vec3 N=normalize(vN); float f=1.-max(dot(N,vV),0.); c*=.80+.34*N.y*step(vTop,.5)+.28*o.y+vTop*.22; c+=c*pow(f,2.)*.75; c+=pow(max(dot(N,normalize(vec3(-.45,.45,.75))),0.),30.)*.35;
      float foam=uPulled*(vTop>.5?1.:smoothstep(uFill-.085,uFill-.06,o.y+.012*sin(an*9.))); float bub=n2(q*13.); c=mix(c,mix(uFinal,vec3(1.,.95,.86),.72)*(.86+.22*bub),foam);
      if(uFizz>.01){ vec2 g=vec2(an*7.,o.y*15.-uTime*1.7); vec2 id=floor(g); vec2 d=fract(g)-.5-.28*(vec2(h2(id),h2(id+9.))-.5); c+=step(.55,h2(id+3.))*smoothstep(.22,.12,length(d))*smoothstep(.04,.12,length(d)+.02)*.5*uFizz; }
      gl_FragColor=vec4(c*uAmb,1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` }));
  liquid.renderOrder = 1; liquid.visible = false; liquid.frustumCulled = false; cup.add(liquid);

  // ---- bits in the cup: ice, pearls, jelly ----
  const iceMat = new THREE.MeshStandardMaterial({ color: '#e9fbff', roughness: .05, emissive: '#8fd8f0', emissiveIntensity: .28, transparent: true, opacity: .74 });
  const NI = 9, ice = new THREE.InstancedMesh(rbox(.027, .027, .027, .005), iceMat, NI); ice.renderOrder = 2;
  const pearlMat = new THREE.MeshStandardMaterial({ color: '#3d190e', roughness: .12 }), jellyMat = new THREE.MeshStandardMaterial({ color: '#14583a', roughness: .08, emissive: '#0e6a42', emissiveIntensity: .35 });
  const NPk = 40, pearls = new THREE.InstancedMesh(sph(.0088, 12, 9), pearlMat, NPk), NJ = 15, jelly = new THREE.InstancedMesh(rbox(.018, .018, .018, .003), jellyMat, NJ);
  [ice, pearls, jelly].forEach(m => { m.frustumCulled = false; m.visible = false; cup.add(m); });
  const bit = n => Array.from({ length: n }, (_, i) => ({ a: i * 2.399 + R() * .4, r: R(), y: R(), d: R() * .35, rx: R() * 6, ry: R() * 6 }));
  const iceP = bit(NI), pearlP = bit(NPk), jellyP = bit(NJ);
  const cb = new Batch(atlas), CW = { pbr: [0, .55, .22, 0] }; // whipped cream + cherry
  for (let i = 0; i < 5; i++) { const r = .047 - i * .009; cb.add(tor(r * .58, r * .46, 8, 22), '#fffaf0', mat(0, i * .0135, 0, Math.PI / 2, 0, 0, 1), CW); for (let k = 0; k < 9 - i; k++) { const a = k / (9 - i) * 6.28 + i * .35; cb.add(sph(r * .27, 8, 6), '#fffdf6', mat(Math.cos(a) * r * .86, i * .0135 + .002, Math.sin(a) * r * .86), CW); } }
  cb.add(sph(.0125, 14, 10), '#e0182f', mat(.004, .071, .004), { pbr: [0, .1, .15, 0] }); for (let i = 0; i < 14; i++) cb.add(cap(.0016, .005, 2, 5), [PAL.tea, PAL.pink, PAL.jade, PAL.yellow][i % 4], mat(Math.cos(i * 2.4) * (.018 + (i % 3) * .012), .05 - (i % 3) * .016, Math.sin(i * 2.4) * (.018 + (i % 3) * .012), i, i, i), CW);
  const cream = cb.mesh(solid); cream.visible = false; cup.add(cream);
  const lb = new Batch(atlas); lb.add(cyl(.034, .034, .0035, 24), '#5fb02c', mat(), G).add(cyl(.0305, .0305, .0042, 24), '#f2fac0', mat(), { pbr: [0, .2, .25, 0] }); for (let i = 0; i < 8; i++) lb.add(rbox(.009, .0046, .02, .002, 1), '#b5dc4e', mat(Math.cos(i * .785) * .017, 0, Math.sin(i * .785) * .017, 0, Math.PI / 2 - i * .785), { pbr: [0, .15, .25, 0] });
  const slice = lb.mesh(solid); slice.position.set(-.042, H + .004, .018); slice.rotation.set(Math.PI / 2, 0, 0, 'YXZ'); slice.rotation.y = .5; slice.visible = false; cup.add(slice);

  // ---- lid + straw / bag + band ----
  const lidG = new THREE.Group(), l2 = new Batch(atlas); l2.add(tor(R1 + .003, .0055, 8, 32), PAL.pink, mat(0, H + .006, 0, Math.PI / 2), G);
  const straw = (b, x, y, l, z, c1, c2) => b.within(mat(x, y, 0, 0, 0, z), q => { for (let i = 0; i < 9; i++) q.add(cyl(.0062, .0062, l / 9 + .0005, 10), i % 2 ? c1 : c2, mat(0, -l / 2 + (i + .5) * l / 9, 0), G); });
  straw(l2, .012, H + .035, .17, -.12, PAL.jade, '#fff'); lidG.add(l2.mesh(solid)); const domeM = new THREE.Mesh(lathe([[R1 + .004, H + .004], [R1 + .002, H + .014], [.045, H + .034], [.03, H + .049], [.011, H + .055]], 32), shellMat); domeM.renderOrder = 5; lidG.add(domeM); lidG.visible = false; cup.add(lidG);
  const bagG = new THREE.Group(), pr = []; for (let i = 0; i <= 14; i++) pr.push([bagR(i / 14) + .0015, i / 14 * H + .001]); pr.unshift([0, 0]); pr.push([.022, H * 1.04], [.011, H * 1.12], [.0105, H * 1.17], [.026, H * 1.3], [.034, H * 1.42]);
  const bm = new THREE.Mesh(lathe(pr, 36), bagMat); bm.renderOrder = 5; bagG.add(bm); const bb = new Batch(atlas); for (let i = 0; i < 4; i++) bb.add(tor(.0125, .0026, 6, 18), '#e0222f', mat(0, H * 1.125 + i * .0035, 0, Math.PI / 2 + (i - 1.5) * .18), G); straw(bb, .01, H * 1.12, .2, -.16, PAL.pink, '#fff'); bb.add(tor(.02, .0022, 6, 18), '#e0222f', mat(-.026, H * 1.17, 0, 0, 0, .3), G); bagG.add(bb.mesh(solid)); bagG.visible = false; cup.add(bagG);

  // ---- jugs for pulling, with hands ----
  const pull = new THREE.Group(); pull.position.z = -1.05; pull.visible = false; camera.add(pull);
  const jugs = [-1, 1].map(s => { const g = new THREE.Group(), b = new Batch(atlas); jugFn(b, mat(0, 0, 0, 0, s > 0 ? 0 : Math.PI), 1.15); b.within(mat(s * .085, .09, 0), q => { for (let i = 0; i < 4; i++) q.add(cap(.013, .03, 4, 8), skin, mat(-s * .012, .035 - i * .023, .022, 1.4, 0, 0), G); q.add(cap(.034, .04, 5, 12), skin, mat(s * .022, 0, 0, 0, 0, 0, .8, 1, .8), G).add(cap(.027, .12, 5, 12), skin, mat(s * .085, -.05, .03, 0, 0, s * .95), G).add(tor(.031, .005, 6, 16), '#e0322f', mat(s * .075, -.044, .027, Math.PI / 2, s * .9, 0), G).add(cyl(.05, .062, .13, 16), PAL.jade, mat(s * .155, -.1, .05, 0, 0, s * .95), G).add(sph(.013, 8, 6), '#ffd23e', mat(s * .06, -.04, .05), G); }); g.add(b.mesh(solid)); pull.add(g); return { g, y: -.1, r: 0, x: s * .3, s, v: {} }; });
  const teaIn = jugs.map(j => { const m = new THREE.Mesh(new THREE.CircleGeometry(.056, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f0782a' })); m.position.y = .16; j.g.add(m); return m; });
  const arc = makeStream(); arc.material.uniforms.uMilk.value = .55; pull.add(arc);
  const pourS = makeStream(); camera.parent.add(pourS); pourS.renderOrder = 3;

  // ---- state ----
  let cur = null, seen = null, key = '', fillT = 0, mixT = 0, halfW = .4, pullOn = false, phase = 0, pourTap = null, pourCol = '#fff', px = { yaw: 0, pitch: 0 };
  const a = { y: -.35, v: {}, sq: 1, show: 0, ice: 0, top: 0, pk: 0, cr: 0, pourK: 0, head: 0, tail: 0, pullK: 0 }, sl = { x: 0, y: 0, v: {} };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3(), W = new THREE.Vector3();
  const mouth = new THREE.Vector3();
  function place(mesh, list, n, t, f) { for (let i = 0; i < mesh.count; i++) { const b = list[i]; const k = Math.max(0, Math.min(1, t * 1.6 - b.d)); if (i >= n || k <= 0) { M.makeScale(0, 0, 0); } else { f(b, i); P.y += (1 - k) * (1 - k) * .3; E.set(b.rx + (1 - k) * 5, b.ry, 0); M.compose(P, Q.setFromEuler(E), S.setScalar(1)); } mesh.setMatrixAt(i, M); } mesh.instanceMatrix.needsUpdate = true; }

  return {
    root, cup, pull, pourS,
    set(c) {
      const k = c ? [c.base, c.mix, c.ice, c.topping, c.pulled, c.pack, c.sweet].join() : '';
      const was = cur; cur = c ? { ...c } : null; if (cur) seen = cur;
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
      const bag = c.pack === 'bag'; lidG.visible = c.pack === 'lid'; bagG.visible = bag; shell.visible = decal.visible = !bag; LU.uBag.value = bag ? 1 : 0;
      teaIn.forEach(m => m.material.color.set(finalCol(c))); arc.material.uniforms.uCol.value.set(finalCol(c));
    },
    pour(tap, col) { pourTap = tap; if (tap) { pourCol = col; pourS.material.uniforms.uCol.value.set(col); pourS.material.uniforms.uMilk.value = .25; a.head = a.tail = 0; } },
    setPull(on, ph) { pullOn = on; phase = ph; },
    update(dt, time) {
      dt = Math.min(dt, .04); const th = Math.tan(camera.fov * Math.PI / 360); halfW = th * camera.aspect; const port = Math.min(1, camera.aspect / 1.15);
      // --- held cup placement, sway by camera motion ---
      let dy = camera.rotation.y - px.yaw; if (Math.abs(dy) > 1) dy = 0; const dp = camera.rotation.x - px.pitch; px.yaw = camera.rotation.y; px.pitch = camera.rotation.x;
      spring(sl, 'x', Math.max(-.5, Math.min(.5, -dy * 14)), dt, 120, 7); spring(sl, 'y', Math.max(-.4, Math.min(.4, dp * 12)), dt, 120, 7);
      const z = -.62; a.pullK += ((pullOn ? 1 : 0) - a.pullK) * Math.min(1, dt * 9); const show = cur ? 1 : 0; a.show += (show - a.show) * Math.min(1, dt * 8);
      a.pourK += ((pourTap ? 1 : 0) - a.pourK) * Math.min(1, dt * 9);
      const sc = (1.42 * (th / .6)) * (.55 + .45 * port), X = Math.min(.43 * th / .6, halfW * .62 * .62) - a.pourK * .05 * port;
      spring(a, 'y', cur ? 0 : -.1, dt, 130, 13); spring(a, 'sq', 1, dt, 260, 12);
      root.position.set(X + sl.x * .05, -th * .62 * (.74 + .15 * (a.bag || 0) - .14 * (1 - port)) + a.y * 1.4 + a.pourK * .05 - a.pullK * .6 + Math.sin(time * 1.6) * .0025, z);
      root.rotation.set(.16 + sl.y * .25, -.2, sl.x * .35 + a.pourK * .14); root.scale.set(sc * (2 - a.sq), sc * a.sq, sc * (2 - a.sq)); root.visible = a.show > .02 && a.pullK < .95;
      // hand grips the neck of the bag, or the cup body
      const bag = seen?.pack === 'bag'; hand.visible = !bag; hand2.visible = bag; a.bag = (a.bag || 0) + ((bag ? 1 : 0) - (a.bag || 0)) * Math.min(1, dt * 8);
      // --- liquid ---
      mixT += dt; const mixed = seen && seen.mix && seen.mix !== 'none'; LU.uMix.value = mixed ? Math.min(1, mixT * .7) : 0; LU.uPulled.value += ((seen?.pulled ? 1 : 0) - LU.uPulled.value) * Math.min(1, dt * 3); LU.uFizz.value = seen?.mix === 'soda' ? 1 : 0;
      LU.uFill.value += (fillT - LU.uFill.value) * Math.min(1, dt * 7); liquid.visible = LU.uFill.value > .012; LU.uSl.value.set(sl.x * .55 + Math.sin(time * 2.2) * .02, sl.y * .5);
      const F = LU.uFill.value, rad = h => (bag ? bagR(h) : R0 + (R1 - R0) * h), topY = F * H;
      a.ice = Math.min(2, a.ice + dt * 1.5); a.top = Math.min(2, a.top + dt * 1.5); a.pk = Math.min(1, a.pk + dt * 3.2);
      if (ice.visible) { const n = seen.ice === 'less' ? 4 : NI; place(ice, iceP, n, a.ice, (b, i) => { const ring = i < 5, r = ring ? rad(F) - .0185 : .012 * b.r; P.set(Math.cos(b.a) * r, Math.max(.016, topY + (ring ? -.002 : .009) - (i % 3) * .003 + Math.sin(time * 2 + i) * .0012) + (n > 5 && i > 6 ? .006 : 0), Math.sin(b.a) * r); }); }
      if (pearls.visible) place(pearls, pearlP, NPk, a.top, (b, i) => { const ly = Math.floor(i / 10), h = (.0095 + ly * .014), r = rad(h / H) - .0070 - (i % 10 > 8 ? .02 : 0); P.set(Math.cos(i * .628 + ly * .3) * r, h + b.y * .003, Math.sin(i * .628 + ly * .3) * r); });
      if (jelly.visible) place(jelly, jellyP, NJ, a.top, (b, i) => { const ly = Math.floor(i / 6), h = .012 + ly * .019, r = rad(h / H) - .0105; P.set(Math.cos(i * 1.047 + ly * .5) * r, h, Math.sin(i * 1.047 + ly * .5) * r); });
      if (cream.visible) { spring(a, 'cr', 1, dt, 200, 11); cream.position.y = Math.min(H * .97, topY + .004) + (seen.pack === 'lid' ? -.018 : 0); cream.scale.setScalar(Math.max(.01, a.cr) * (rad(Math.min(1, F)) / R1) * (bag ? .8 : 1) * (seen.pack === 'lid' ? .85 : 1)); }
      lidG.position.y = (1 - a.pk) * .16; bagG.rotation.y = (1 - a.pk) * 9; bagG.scale.y = .8 + .2 * a.pk;
      if (seen?.pack === 'bag') cup.rotation.z = Math.sin(time * 2.4) * .05 + sl.x * .2; else cup.rotation.z = 0;

      // --- pull show: two jugs swing wide, the tea flies a silly long arc ---
      pull.visible = a.pullK > .04; arc.visible = false;
      if (pull.visible) {
        const hw = halfW * 1.05, hh = th * 1.05, X0 = Math.min(.52, hw * .60), js = .95 * (.62 + .38 * port), k = Math.max(-1, Math.min(1, phase)), am = Math.abs(k);
        for (const j of jugs) { const up = j.s * k; spring(j, 'y', (up > 0 ? .14 + .36 * up * (hh / .63) : -.30 * -up - .02) - .04, dt, 210, 14); spring(j, 'x', j.s * X0 * (up > 0 ? 1 - .12 * up : 1 - .28 * -up), dt, 180, 14); spring(j, 'r', up > 0 ? j.s * up * 1.75 : -j.s * up * -.35, dt, 200, 13); const q = 1 + Math.max(-.22, Math.min(.22, (j.v.y || 0) * .06)); j.g.position.set(j.x, j.y - (1 - a.pullK) * .7, 0); j.g.rotation.set(.18, 0, j.r); j.g.scale.set(js / Math.sqrt(q), js * q, js / Math.sqrt(q)); j.g.updateMatrix(); }
        teaIn.forEach((m, i) => { m.visible = jugs[i].s * k < .25; });
        const hi = k > 0 ? jugs[1] : jugs[0], lo = k > 0 ? jugs[0] : jugs[1], u = arc.material.uniforms;
        if (am > .12) { u.A.value.set(-hi.s * .07, .187, 0).applyMatrix4(hi.g.matrix); u.B.value.set(0, .15, 0).applyMatrix4(lo.g.matrix); u.C.value.set((u.A.value.x * .25 + u.B.value.x * .75) - hi.s * .04, Math.max(u.A.value.y, .2) + .34 * am * (hh / .63), .10); u.uR.value = .025 * js * (.45 + .75 * am); a.head = Math.min(1, a.head + dt * 5.5); u.uTail.value = 0; u.uHead.value = a.head; arc.visible = true;
          if (a.head > .95 && Math.random() < dt * 26) { W.copy(u.B.value).applyMatrix4(pull.matrixWorld); fx.emit('drop', W, finalCol(seen || { base: 'tea', mix: 'milk' }), 1, .5, .03); }
          if (Math.random() < dt * 9 * am) { const t = Math.random(); W.copy(u.A.value).lerp(u.B.value, t); W.y += .25 * t * (1 - t) * 2; W.applyMatrix4(pull.matrixWorld); fx.emit('drop', W, finalCol(seen || { base: 'tea', mix: 'milk' }), 1, .35, .025); } }
        else a.head = 0;
      }
      // --- pouring from the tap across to the cup ---
      if (pourTap) { a.head = Math.min(1, a.head + dt * 4.5); a.tail = 0; } else if (!pullOn) a.tail = Math.min(1, a.tail + dt * 6);
      pourS.visible = !pullOn && a.head > 0 && a.tail < 1 && (pourTap || a.pourK > .02); if (pourS.visible) { pourS.material.uniforms.uHead.value = a.head; pourS.material.uniforms.uTail.value = a.tail; if (pourTap) lastTap.copy(pourTap); if (pourTap && a.head > .95 && Math.random() < dt * 22) { mouth.set(0, topY + .01, 0); cup.localToWorld(mouth); fx.emit('drop', mouth, pourCol, 1, .35, .02); } }
    },
  };
}
const lastTap = new THREE.Vector3();
export function aimPour(cupApi, camera) { // just before drawing, so it never lags behind the camera
  const u = cupApi.pourS.material.uniforms; cupApi.root.updateWorldMatrix(true, true);
  u.A.value.copy(lastTap); u.B.value.set(0, .03, 0); cupApi.cup.localToWorld(u.B.value);
  const d = u.A.value.distanceTo(u.B.value); u.C.value.copy(u.A.value).lerp(u.B.value, .55); u.C.value.y = Math.max(u.A.value.y, u.B.value.y) + .16 + d * .12; u.uR.value = .011;
}
