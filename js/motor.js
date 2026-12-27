/* MOTOR: reglas puras, sin pantalla ni guardado. */
import { MISIONES, RANGOS, VARIANTES } from "./contenido.js";
const aF = f => new Date(f + "T12:00:00Z");
export const sumar = (f, n) => { const d = aF(f); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const dif = (a, b) => Math.round((aF(b) - aF(a)) / 864e5);
export const diaSem = f => (aF(f).getUTCDay() + 6) % 7;
export const esFecha = f => typeof f === "string" && /^\d{4}-\d\d-\d\d$/.test(f) && !isNaN(aF(f));

/* ---------- Flexiones ----------
   · Una más cada dos días CUMPLIDOS: fallar no obliga a dar un salto al volver.
   · Tras 21 días de avance, 7 de descarga al 60 %.
   · Al llegar al techo no se acumulan más: se pasa a una variante más exigente y se vuelve a la base.
   · Un día en modo descarga vale para cumplir, pero no hace avanzar.
   · Si se para una semana o más, se retrocede un poco. */
export const AVANCE = 21, DESCARGA = 7;
export function flexiones(desde, hasta, como, { base = 30, techo = 60 } = {}) {
  const largo = Math.max(2, (techo - base) * 2 + 2), ult = VARIANTES.length - 1; let paso = 0, carga = 0, des = 0, hueco = 0;
  const mira = () => { const v = Math.min(ult, Math.floor(paso / largo)), q = v === ult ? Math.min(largo - 1, paso - ult * largo) : paso % largo, n = Math.min(techo, base + Math.floor(q / 2)); return { n: des ? Math.round(n * .6) : n, pleno: n, v, des, carga }; };
  for (let f = desde; f < hasta; f = sumar(f, 1)) {
    const c = como(f);
    if (c === "no") { if (++hueco === 7 || (hueco > 7 && hueco % 7 === 0)) { const ini = Math.min(ult, Math.floor(paso / largo)) * largo; paso = Math.max(ini, paso - 10); carga = 0; des = 0; } else if (des) des--; continue; }
    hueco = 0;
    if (des) { des--; continue; }
    if (c === "si") { paso++; if (++carga >= AVANCE) { carga = 0; des = DESCARGA; } }
  }
  return mira();
}
/** Reparte el objetivo en series que dejan margen respecto a tu máximo con buena técnica. */
export function series(n, max) { const por = Math.max(4, Math.floor(max * .7)), k = Math.max(1, Math.ceil(n / por)), b = Math.floor(n / k), r = n % k; return Array.from({ length: k }, (_, i) => b + (i < r ? 1 : 0)); }

/* ---------- Misiones de un día: progreso de 0 a 1 ---------- */
export const reps = D => (D?.f ?? []).reduce((a, b) => a + b, 0);
export const minAct = D => (D?.a ?? []).reduce((n, x) => n + x.m, 0);
export function progreso(D) {
  const m = D?.m; if (!m) return [0, 0, 0, 0, 0, 0];
  const q = (x, y) => y > 0 ? Math.min(1, x / y) : 1, en = (xs, de) => de.length ? de.filter(i => xs?.includes(i)).length / de.length : 0;
  return [q(reps(D), m.f), D.et ? 1 : 0, q(D.p ?? 0, m.p), q(minAct(D), m.a), en(D.h, m.h), q(D.l ?? 0, m.l ?? 1)];
}
export const hechas = D => progreso(D).filter(x => x >= 1).length;
export const pleno = D => hechas(D) === MISIONES.length;

/* ---------- Experiencia, niveles y rangos ---------- */
export const XP = 15, XP_PLENO = 30;   // un día completo: 120
export const xpDia = D => { const n = hechas(D); return n * XP + (n === 6 ? XP_PLENO : 0); };
export const coste = n => 120 + 20 * (n - 1);
export function nivel(xp) { let n = 1; while (xp >= coste(n)) xp -= coste(n++); return { n, xp, de: coste(n) }; }
export const rangoDe = n => RANGOS.reduce((r, x, i) => n >= x.d ? i : r, 0);
/** Rango con decimales, para que el entorno cambie poco a poco. */
export function altura(n, frac = 0) { const r = rangoDe(n), a = RANGOS[r].d, b = RANGOS[r + 1]?.d ?? a + 14; return r + Math.min(.99, (n - a + frac) / (b - a)); }
/** Tras dos días intensos seguidos, el sistema recomienda bajar. Nunca premia la intensidad. */
export const cargado = (D1, D2) => [D1, D2].every(D => D?.a?.some(x => x.i === "intensa"));
/** Evolución del ser, de 0 a 1. Sube un poco con cada misión y da un salto en cada nivel. */
export const ser = (n, frac = 0) => Math.min(1, altura(n, frac * .35) / 5.6);
