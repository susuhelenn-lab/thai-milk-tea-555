// Film look shared by the stall and the rides: HDR scene -> soft bloom -> ACES, grade, vignette, grain.
import * as THREE from 'three';
import { calm, prefs } from './prefs.js';

const VERT = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: 'varying vec2 vUv;' + frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });

export function createPost(renderer) {
  const gl2 = renderer.capabilities.isWebGL2, hdr = gl2 && (renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float'));
  const scene = new THREE.Scene(), cam = new THREE.Camera(), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(geo); quad.frustumCulled = false; scene.add(quad);
  const LEVELS = 5, size = new THREE.Vector2(), opt = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  let main = null, mips = [], samples = -1, levels = LEVELS, on = hdr, failed = false;

  const down = pass(`uniform sampler2D t;uniform vec2 px;uniform float first;
    vec3 s(vec2 o){vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(40.));return first>.5?c/(1.+max(c.r,max(c.g,c.b))*.12):c;}
    void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625;
      if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(1.,2.8,l);}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
  const up = pass(`uniform sampler2D t;uniform vec2 px;uniform float k;
    void main(){vec3 c=texture2D(t,vUv).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 d=vec2(cos(a),sin(a));c+=texture2D(t,vUv+d*px).rgb*2.;vec2 e=vec2(d.x-d.y,d.x+d.y);c+=texture2D(t,vUv+e*px).rgb;}gl_FragColor=vec4(c/16.*k,1.);}`,
    { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
  const out = pass(`uniform sampler2D t,b;uniform float sharp,aa,bloom,expo,time,grain,vig,sat;uniform vec3 lift,tint;uniform vec2 res;
    vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
      x=a*x;vec3 n=x*(x+.0245786)-.000090537,d=x*(.983729*x+.432951)+.238081;return clamp(o*(n/d),0.,1.);}
    float lu(vec3 c){float l=dot(c,vec3(.3,.59,.11))*1.4;return sqrt(l/(1.+l));}vec3 T(vec2 p){return min(texture2D(t,p).rgb,vec3(12.));}
    vec4 fx(vec2 p,vec3 m){float a=lu(T(vUv+vec2(-p.x,-p.y)*.75)),b=lu(T(vUv+vec2(p.x,-p.y)*.75)),d=lu(T(vUv+vec2(-p.x,p.y)*.75)),e=lu(T(vUv+p*.75)),k=lu(m),lo=min(k,min(min(a,b),min(d,e))),hi=max(k,max(max(a,b),max(d,e)));
      vec2 v=vec2(-((a+b)-(d+e)),(a+d)-(b+e));v=clamp(v/(min(abs(v.x),abs(v.y))+max((a+b+d+e)*.03,.008)),-6.,6.)*p;vec3 A=.5*(T(vUv-v/6.)+T(vUv+v/6.)),B=A*.5+.25*(T(vUv-v*.5)+T(vUv+v*.5));float q=lu(B);return vec4(q<lo||q>hi?A:B,smoothstep(.05,.14,hi-lo));}
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec2 q=vUv-.5;float r=dot(q,q);vec2 ca=q*r*.0016,p=1./res;
      vec3 m=min(texture2D(t,vUv).rgb,vec3(60.)),c=vec3(texture2D(t,vUv+ca).r,m.g,texture2D(t,vUv-ca).b);
      vec3 n=(min(texture2D(t,vUv+vec2(p.x,0.)).rgb,8.)+min(texture2D(t,vUv-vec2(p.x,0.)).rgb,8.)+min(texture2D(t,vUv+vec2(0.,p.y)).rgb,8.)+min(texture2D(t,vUv-vec2(0.,p.y)).rgb,8.))*.25;
      vec3 e=(min(m,8.)-n);c=max(c+clamp(e*sharp,-.35*n,.35*n),0.);if(aa>.5){vec4 f=fx(p,m);c=mix(c,f.rgb,f.a);}
      c+=texture2D(b,vUv).rgb*bloom;c*=expo*(1.-vig*smoothstep(.12,.62,r));
      c=aces(c*1.35);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=mix(c*tint,c,smoothstep(.0,.55,l))+lift*(1.-l)*(1.-l);
      c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
      c+=(h(vUv*res+fract(time)*91.7)-.5)*grain*(1.-.6*l);gl_FragColor=vec4(c,1.);}`,
    { t: { value: null }, b: { value: null }, sharp: { value: .55 }, aa: { value: 1 }, bloom: { value: .26 }, expo: { value: 1 }, time: { value: 0 }, grain: { value: .016 }, vig: { value: .3 }, sat: { value: 1.1 }, lift: { value: new THREE.Vector3(.0008, .001, .002) }, tint: { value: new THREE.Vector3(.96, .99, 1.04) }, res: { value: new THREE.Vector2(1, 1) } });

  function fit() {
    renderer.getDrawingBufferSize(size); const w = Math.max(2, size.x), h = Math.max(2, size.y), low = prefs.quality === 'low', want = !low && renderer.getPixelRatio() >= 1 && (window.devicePixelRatio || 1) < 1.3 ? 4 : 0, lv = low ? 3 : LEVELS;
    if (main && main.width === w && main.height === h && samples === want && levels === lv) return;
    free(); samples = want; levels = lv;
    main = new THREE.WebGLRenderTarget(w, h, { ...opt, depthBuffer: true, samples: want });
    for (let i = 0, x = w >> 1, y = h >> 1; i < lv && x > 4 && y > 4; i++, x >>= 1, y >>= 1) mips.push(new THREE.WebGLRenderTarget(x, y, opt));
  }
  function free() { main?.dispose(); mips.forEach(m => m.dispose()); main = null; mips = []; }
  function draw(mat, to) { quad.material = mat; renderer.setRenderTarget(to); renderer.render(scene, cam); }

  return {
    get on() { return on; }, set on(v) { on = v && hdr && !failed; if (!on) free(); },
    look: out.uniforms,
    /** draw() issues the normal renderer.render calls; they land in the HDR target. */
    render(drawScene, time = 0) {
      if (!on) { renderer.setRenderTarget(null); return drawScene(); }
      fit(); renderer.setRenderTarget(main); drawScene();
      const ac = renderer.autoClear, sm = renderer.shadowMap.enabled; renderer.autoClear = false; renderer.shadowMap.enabled = false;
      let src = main; mips.forEach((m, i) => { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; draw(down, m); src = m; });
      for (let i = mips.length - 1; i > 0; i--) { up.uniforms.t.value = mips[i].texture; up.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); up.uniforms.k.value = .9; draw(up, mips[i - 1]); }
      const u = out.uniforms; u.t.value = main.texture; u.aa.value = samples || prefs.quality === 'low' ? 0 : 1; u.b.value = mips[0].texture; u.res.value.set(main.width, main.height); u.time.value = calm() ? 0 : time; draw(out, null);
      renderer.autoClear = ac; renderer.shadowMap.enabled = sm;
    },
    dispose: free
  };
}
