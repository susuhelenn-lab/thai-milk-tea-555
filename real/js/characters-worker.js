// Sculpts people off the main thread so the first spawn never hitches.
import * as THREE from '../vendor/three.module.min.js';
import { setThree } from './characters-kit.js';
import { buildModel } from './characters-models.js';
setThree(THREE);
self.onmessage = e => { const { id, type, v } = e.data; try { const r = buildModel(type, v), t = []; for (const p of Object.values(r)) { for (const a of Object.values(p.attributes)) t.push(a[0].buffer); t.push(p.index.buffer); if (p.morphs) for (const l of Object.values(p.morphs)) for (const a of l) t.push(a.buffer); } self.postMessage({ id, r }, [...new Set(t)]); } catch (err) { self.postMessage({ id, err: String(err && err.stack || err) }); } };
self.postMessage({ ready: 1 });
