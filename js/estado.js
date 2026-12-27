/* ESTADO: un único documento en este dispositivo. localStorage para leerlo al instante y una
   segunda copia en IndexedDB. No sale nada a la red. Los totales nunca se guardan: salen de los días.
   Día: m objetivos de ese día · f series de flexiones · al mitad · e/et estiramientos · p pasos · a actividades · h autocuidado · l lectura · n nota */
import { HIGIENE, ESTIR_BASE, ESTIRAMIENTOS, ACTIVIDADES, INTENSIDAD } from "./contenido.js";
import * as M from "./motor.js";
const CLAVE = "ascension.1", esObj = o => o !== null && typeof o === "object" && !Array.isArray(o), id = x => typeof x === "string" && /^[a-z0-9]{1,24}$/.test(x), ent = (x, a, b, d) => Number.isFinite(x) ? Math.max(a, Math.min(b, Math.round(x))) : d, tx = (t, n) => typeof t === "string" ? t.slice(0, n) : "";
export const INICIO = "2027-01-01";
export const nuevo = () => ({
  v: 1, creado: null, ini: INICIO, sello: 0, empezado: null, dias: {}, pruebas: [], exp: null, libro: "", libros: [], leyendo: null,
  conf: { base: 30, techo: 60, max: 12, pasos: 8000, act: 10, lec: 15, lecU: "min", corte: 3, efectos: "completos", sonido: false, pantalla: true, descanso: 75, aviso: "20:30" },
  est: ESTIR_BASE.map(k => ({ id: k, s: ESTIRAMIENTOS[k].s })), hig: HIGIENE.map(h => ({ ...h }))
});
const LIM = { base: [5, 100], techo: [10, 120], max: [3, 100], pasos: [1000, 40000], act: [5, 120], lec: [1, 200], corte: [0, 6], descanso: [0, 240] };
/** Acepta solo un documento con la forma esperada. */
export function validar(d) {
  if (!esObj(d) || d.v !== 1 || !esObj(d.dias)) return null;
  const s = nuevo(), c = esObj(d.conf) ? d.conf : {};
  s.creado = M.esFecha(d.creado) ? d.creado : null; if (M.esFecha(d.ini)) s.ini = d.ini; if (M.esFecha(d.empezado)) s.empezado = d.empezado; if (M.esFecha(d.exp)) s.exp = d.exp; s.sello = ent(d.sello, 0, 9e15, 0);
  for (const [k, [a, b]] of Object.entries(LIM)) s.conf[k] = ent(c[k], a, b, s.conf[k]);
  s.conf.techo = Math.max(s.conf.techo, s.conf.base + 5);
  if (["min", "pág"].includes(c.lecU)) s.conf.lecU = c.lecU; if (["completos", "suaves", "minimos"].includes(c.efectos)) s.conf.efectos = c.efectos; for (const k of ["sonido", "pantalla"]) if (typeof c[k] === "boolean") s.conf[k] = c[k]; if (/^([01]\d|2[0-3]):[0-5]\d$/.test(c.aviso)) s.conf.aviso = c.aviso;
  if (Array.isArray(d.est)) s.est = d.est.filter(e => esObj(e) && id(e.id) && (ESTIRAMIENTOS[e.id] || typeof e.n === "string")).slice(0, 24).map(e => ({ id: e.id, s: ent(e.s, 10, 300, 30), ...(ESTIRAMIENTOS[e.id] ? {} : { n: tx(e.n, 40), x: tx(e.x, 160), lado: e.lado ? 1 : 0 }) }));
  if (Array.isArray(d.hig)) s.hig = d.hig.filter(h => esObj(h) && id(h.id) && typeof h.n === "string").slice(0, 12).map(h => ({ id: h.id, n: tx(h.n, 40), ob: h.ob ? 1 : 0 }));
  if (Array.isArray(d.pruebas)) s.pruebas = d.pruebas.filter(p => M.esFecha(p?.f) && p.n > 0 && p.n < 500).map(p => ({ f: p.f, n: Math.round(p.n) }));
  s.libro = tx(d.libro, 80); if (Array.isArray(d.libros)) s.libros = d.libros.filter(b => M.esFecha(b?.f) && typeof b.n === "string").slice(-400).map(b => ({ f: b.f, n: tx(b.n, 80) })); if (d.leyendo > 0 && Number.isFinite(d.leyendo)) s.leyendo = d.leyendo;
  const ids = x => Array.isArray(x) ? [...new Set(x.filter(id))] : [];
  for (const [f, D] of Object.entries(d.dias)) {
    if (!M.esFecha(f) || !esObj(D) || !esObj(D.m)) continue; const m = D.m, x = { m: { f: ent(m.f, 1, 200, 30), v: ent(m.v, 0, 4, 0), d: m.d ? 1 : 0, p: ent(m.p, 1, 1e5, 8000), a: ent(m.a, 1, 600, 10), l: ent(m.l, 1, 500, 15), e: ids(m.e), h: ids(m.h) } };
    if (Array.isArray(D.f)) x.f = D.f.filter(n => n > 0 && n < 1000).map(Math.round).slice(0, 60);
    if (D.al) x.al = 1; if (D.et) x.et = 1; if (D.e) x.e = ids(D.e); if (D.h) x.h = ids(D.h); if (D.p > 0) x.p = ent(D.p, 0, 150000, 0); if (D.l > 0) x.l = ent(D.l, 0, 2000, 0); if (D.n) x.n = tx(D.n, 300);
    if (Array.isArray(D.a)) x.a = D.a.filter(a => esObj(a) && ACTIVIDADES.some(t => t[0] === a.t) && a.m > 0).slice(0, 20).map(a => ({ t: a.t, m: ent(a.m, 1, 1000, 10), i: INTENSIDAD.some(i => i[0] === a.i) ? a.i : "ligera", ...(a.n ? { n: tx(a.n, 140) } : {}) }));
    s.dias[f] = x;
  }
  return s;
}
export let S = nuevo();
let memo = null;
/* ---------- Guardado ---------- */
const bd = () => new Promise((ok, no) => { const p = indexedDB.open("ascension", 1); p.onupgradeneeded = () => p.result.createObjectStore("doc"); p.onsuccess = () => ok(p.result); p.onerror = () => no(p.error); });
async function conDoc(modo, f) { const b = await bd(); try { return await new Promise((ok, no) => { const t = b.transaction("doc", modo), r = f(t.objectStore("doc")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { b.close(); } }
let espera; export let guardado = true;
export function guardar() {
  memo = null; if (!S.creado) return; S.sello = Date.now(); let local = true;
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { local = false; } guardado = local;
  clearTimeout(espera); espera = setTimeout(() => conDoc("readwrite", d => d.put(JSON.stringify(S), "actual")).then(() => { guardado = true; }, () => {}), 250);
}
export async function cargar() {
  const lee = t => { try { return validar(JSON.parse(t)); } catch { return null; } }; let a = null, b = null;
  try { a = lee(localStorage.getItem(CLAVE)); } catch { /* bloqueado */ }
  try { b = lee(await Promise.race([conDoc("readonly", d => d.get("actual")), new Promise(ok => setTimeout(ok, 1500))])); } catch { /* bloqueado */ }
  const m = a && b ? (b.sello > a.sello ? b : a) : a ?? b; if (m) S = m; memo = null;
}
/** Otra pestaña ha guardado algo más reciente. */
export function releer() { try { const n = validar(JSON.parse(localStorage.getItem(CLAVE))); if (n && n.sello > S.sello) { S = n; memo = null; return true; } } catch { /* nada */ } return false; }
export function reemplazar(x) { S = x; guardar(); }
export async function borrarTodo() { clearTimeout(espera); S = nuevo(); memo = null; try { localStorage.removeItem(CLAVE); } catch { /* nada */ } try { await conDoc("readwrite", d => d.clear()); } catch { /* nada */ } }

/* ---------- Tiempo ---------- */
/** El día cambia a la hora elegida, no a las doce. */
export function hoy() { const d = new Date(Date.now()); d.setHours(d.getHours() - S.conf.corte); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n, i) => String(n).padStart(i ? 2 : 4, "0")).join("-"); }
export const prologo = () => hoy() < S.ini;
/** Primer día que cuenta: el del reto o, antes de que empiece, el del prólogo. */
export const desde = () => prologo() ? (S.creado ?? hoy()) : S.ini;
export const ndia = (f = hoy()) => M.dif(S.ini, f) + 1;
export const TOTAL = 365;
export const abierto = f => f >= desde() && f <= hoy();

/* ---------- Días ---------- */
const como = f => { const D = S.dias[f]; return !D || M.progreso(D)[0] < 1 ? "no" : D.al ? "des" : "si"; };
export const flex = (f = hoy()) => { const ini = f < S.ini ? (S.creado ?? f) : S.ini; return M.flexiones(ini, f, como, S.conf); };
/** Días cumplidos que faltan para que suba el objetivo o cambie la variante. */
export function proxima(f) { const ini = f < S.ini ? (S.creado ?? f) : S.ini, q = flex(f); for (let d = 1; d < 12; d++) { const s = M.flexiones(ini, M.sumar(f, d), x => x < f ? como(x) : "si", S.conf); if (s.pleno !== q.pleno || s.v !== q.v) return d; } return 0; }
export function metas(f) { const q = flex(f), D = S.dias[f]; return { f: D?.al ? Math.max(1, Math.round(q.pleno / 2)) : q.n, v: q.v, d: q.des ? 1 : 0, p: S.conf.pasos, a: S.conf.act, l: S.conf.lec, e: S.est.map(e => e.id), h: S.hig.filter(h => h.ob).map(h => h.id) }; }
/** Lo de hoy sigue a los ajustes; los días pasados conservan los objetivos que tuvieron. */
export function dia(f = hoy()) { const D = S.dias[f]; return D ? (f === hoy() ? { ...D, m: metas(f) } : D) : { m: metas(f) }; }
export function escribe(f = hoy()) { const D = S.dias[f] ??= {}; if (!D.m || f === hoy()) D.m = metas(f); return D; }
export function cerrar(f) { const D = S.dias[f]; if (D && f === hoy()) D.m = metas(f); guardar(); }
export function ejercicio(e) { const b = ESTIRAMIENTOS[e.id]; return b ? { ...b, ...e } : { ...e }; }
export const lista = (a = desde(), b = hoy()) => Object.keys(S.dias).filter(f => f >= a && f <= b).sort().map(f => [f, dia(f)]);

/* ---------- Totales, siempre calculados ---------- */
export function totales() {
  const h = hoy(); if (memo?.h === h) return memo;
  const ds = lista(), xp = ds.reduce((n, [, D]) => n + M.xpDia(D), 0), n = M.nivel(xp), van = M.dif(desde(), h) + 1, mis = ds.reduce((a, [, D]) => a + M.hechas(D), 0), hd = M.hechas(dia(h));
  // El día de hoy solo cuenta en el cumplimiento por lo que ya esté hecho: aún no ha terminado.
  const base = (van - 1) * 6 + hd, sum = g => ds.reduce((a, [, D]) => a + g(D), 0);
  return memo = { h, ds, xp, nivel: n.n, nivelXp: n.xp, de: n.de, r: M.rangoDe(n.n), alt: M.altura(n.n, n.xp / n.de), van, mis, plenos: ds.filter(([, D]) => M.pleno(D)).length, pc: base ? Math.round(mis / base * 100) : 0, at: M.atributos(ds), asc: M.ascensos(ds), reps: sum(M.reps), pasos: sum(D => D.p ?? 0), min: sum(M.minAct), ses: sum(D => D.a?.length ?? 0), estir: ds.filter(([, D]) => M.progreso(D)[1] >= 1).length, lec: sum(D => D.l ?? 0), mejorP: Math.max(0, ...ds.map(([, D]) => D.p ?? 0)), mejorR: Math.max(0, ...ds.map(([, D]) => M.reps(D))) };
}
/** Días seguidos sin registrar nada justo antes de hoy. */
export function ausencia() { let n = 0; for (let f = M.sumar(hoy(), -1); f >= desde() && !M.hechas(S.dias[f]); f = M.sumar(f, -1)) n++; return n; }

/* ---------- Copia de seguridad cifrada ---------- */
const b64 = u => { let t = ""; for (const x of new Uint8Array(u)) t += String.fromCharCode(x); return btoa(t); }, de64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function llave(clave, sal, usos) { const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(clave), "PBKDF2", false, ["deriveKey"]); return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: 600000, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, usos); }
export async function crearCopia(clave) { const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), d = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await llave(clave, sal, ["encrypt"]), new TextEncoder().encode(JSON.stringify(S))); return JSON.stringify({ ascension: 1, sal: b64(sal), iv: b64(iv), datos: b64(d) }); }
export async function abrirCopia(texto, clave) {
  let c, t; try { c = JSON.parse(texto); } catch { /* abajo */ } if (c?.ascension !== 1 || typeof c.datos !== "string") throw new Error("Ese archivo no es una copia de Ascension.");
  try { t = await crypto.subtle.decrypt({ name: "AES-GCM", iv: de64(c.iv) }, await llave(clave, de64(c.sal), ["decrypt"]), de64(c.datos)); } catch { throw new Error("La contraseña no es correcta o el archivo está dañado."); }
  const d = validar(JSON.parse(new TextDecoder().decode(t))); if (!d) throw new Error("La copia no se puede leer."); return d;
}
