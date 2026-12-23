// Player settings and saved progress. One place, so every module reads the same switches.
const P = 'tea555r.', OLD = 'tea555.', DEF = { music: 1, voice: 1, fx: 1, buzz: true, calm: null, quality: 'auto', big: false, easy: false };
const raw = (p, k) => { try { return JSON.parse(localStorage.getItem(p + k)); } catch { return null; } };
const obj = v => v && typeof v === 'object' && !Array.isArray(v);
// a damaged save must never stop the game: anything with the wrong shape is dropped, the rest is kept
const CHECK = {
  stages: v => obj(v) ? Object.fromEntries(Object.entries(v).filter(([, r]) => obj(r) && Array.isArray(r.stars))) : null,
  endings: v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : null,
  prefs: v => obj(v) ? v : null, best: v => obj(v) ? v : null, lang: v => v === 'zh' || v === 'th' ? v : null, line: v => typeof v === 'string' ? v : null, sound: v => typeof v === 'boolean' ? v : null
};
const clean = (k, v) => v == null ? null : CHECK[k] ? CHECK[k](v) : v;
export const store = {
  get: (k, d) => clean(k, raw(P, k)) ?? d,
  set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch { /* private mode */ } },
  reset() { try { for (const k of Object.keys(localStorage)) if (k.startsWith(P) && k !== P + 'v' && k !== P + 'lang' && k !== P + 'prefs') localStorage.removeItem(k); } catch { /* private mode */ } }
};
// the two editions used to share one save; take a copy once, then go separate ways
if (raw(P, 'v') == null) { for (const k of ['stages', 'endings', 'line', 'lang', 'sound']) { const v = clean(k, raw(OLD, k)); if (v != null && raw(P, k) == null) store.set(k, v); } store.set('v', 1); }

export const prefs = { ...DEF, ...store.get('prefs', {}) };
for (const k of ['music', 'voice', 'fx']) if (!(prefs[k] >= 0 && prefs[k] <= 1)) prefs[k] = 1;
if (!['auto', 'low', 'high'].includes(prefs.quality)) prefs.quality = 'auto';
const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }, subs = new Set();
export const calm = () => prefs.calm ?? mq.matches; // fewer flashes and shakes: the player's choice, else the phone's
const paint = () => { const c = document.documentElement.classList; c.toggle('calm', calm()); c.toggle('big', !!prefs.big); }; paint(); mq.addEventListener?.('change', paint);
export function setPref(k, v) { prefs[k] = v; store.set('prefs', prefs); paint(); subs.forEach(f => f(k, v)); }
export const onPref = f => { subs.add(f); };
export const buzz = p => { if (prefs.buzz && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(p); } catch { /* not allowed yet */ } };
