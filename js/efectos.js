/* EFECTOS: un lienzo 2D sobre la página. Solo dibuja mientras hay algo que ver. */
import { COLORES } from "./escena.js";
import { quieto } from "./util.js";
let c, g, W, H, dpr, raf = 0, antes = 0, nivel = "completos", cosas = [];
const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2, HEX = COLORES.map(k => k.map(x => Math.round(x * 255)));
const rgba = (i, a) => `rgba(${HEX[i][0]},${HEX[i][1]},${HEX[i][2]},${a})`, sale = k => 1 - (1 - k) ** 3, entra = k => k * k * k;
/* Halos dibujados una vez: mucho más barato que difuminar en cada cuadro. */
const halos = [];
function halo(i) { if (halos[i]) return halos[i]; const o = document.createElement("canvas"); o.width = o.height = 64; const x = o.getContext("2d"), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.18, rgba(i, .85)); q.addColorStop(.5, rgba(i, .2)); q.addColorStop(1, rgba(i, 0)); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return halos[i] = o; }
const punto = (i, x, y, r, a) => { if (a <= 0 || r <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(halo(i), x - r, y - r, r * 2, r * 2); };
export function preparar(lienzo) { c = lienzo; g = c.getContext("2d"); medir(); addEventListener("resize", medir); }
function medir() { dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; }
export const ajustar = n => { nivel = n; };
const den = () => nivel === "completos" ? 1 : .45;
export const ocupado = () => cosas.length;
/** Añade algo que se pinta durante ms; k va de 0 a 1. */
function anade(ms, pinta, espera = 0) { cosas.push({ t: -espera, ms, pinta }); if (!raf) { antes = performance.now(); c.hidden = false; raf = requestAnimationFrame(paso); } }
function paso(ah) {
  const dt = Math.min(50, ah - antes); antes = ah; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter"; g.lineCap = "round"; g.lineJoin = "round";
  for (const o of cosas) { o.t += dt; if (o.t >= 0 && o.t < o.ms) o.pinta(o.t / o.ms, dt / 1000, o.t); }
  cosas = cosas.filter(o => o.t < o.ms); raf = cosas.length ? requestAnimationFrame(paso) : 0; if (!raf) { g.clearRect(0, 0, W, H); c.hidden = true; }
}
export function parar() { cosas = []; }

/* ---------- Piezas ---------- */
const onda = (i, x, y, r, ms, gr = 5, ap = 1, esp = 0) => anade(ms, k => { const R = r * sale(k); g.globalAlpha = (1 - k) ** 1.5; g.strokeStyle = rgba(i, 1); g.lineWidth = gr * (1 - k) + .5; g.beginPath(); g.ellipse(x, y, R, R * ap, 0, 0, TAU); g.stroke(); g.globalAlpha *= .25; g.lineWidth = gr * 6 * (1 - k); g.stroke(); }, esp);
const destello = (i, x, y, r, ms, a = 1, esp = 0) => anade(ms, k => punto(i, x, y, r * (.6 + .4 * sale(k)), (1 - k) ** 2 * a), esp);
/** Chispas sueltas: responden a cualquier toque. */
export function chispa(i, x, y, n = 9) {
  if (quieto()) return; n = Math.ceil(n * den()); const p = Array.from({ length: n }, () => { const a = rnd(0, TAU), v = rnd(50, 190); return { x, y, a: Math.cos(a) * v, b: Math.sin(a) * v, r: rnd(2, 5) }; });
  destello(i, x, y, 46, 260, .8); anade(480, (k, d) => { for (const q of p) { q.x += q.a * d; q.y += q.b * d; q.a *= .94; q.b *= .94; punto(i, q.x, q.y, q.r * (1 - k * .6), 1 - k); } });
}
/** La energía viaja hasta el sello y enciende su arco. */
function viaje(i, x, y, d, esp, fin) {
  const n = Math.ceil(26 * den()), p = Array.from({ length: n }, (_, j) => ({ r: rnd(2.5, 7), s: rnd(-1, 1), z: j / n * .3 })); let ya = false;
  const q = (k, s) => { const u = 1 - k, cx = (x + d.x) / 2 + s * 130, cy = Math.min(y, d.y) + (Math.abs(y - d.y)) * .45 + Math.abs(s) * 30; return [u * u * x + 2 * u * k * cx + k * k * d.x, u * u * y + 2 * u * k * cy + k * k * d.y]; };
  anade(620, k => { for (const o of p) { const t = Math.max(0, Math.min(1, (k * 1.3 - o.z))); if (t <= 0 || t >= 1) continue; const e = t * t * (3 - 2 * t); for (let w = 0; w < 4; w++) { const m = Math.max(0, e - w * .022), [a, b] = q(m, o.s); punto(i, a, b, o.r * (1.5 - w * .3), .8 - w * .2); } } if (k > .7 && !ya) { ya = true; onda(i, d.x, d.y, 60, 420, 3); destello(i, d.x, d.y, 90, 420); fin?.(); } }, esp);
}
/** Rayo quebrado entre dos puntos. */
function rayo(i, x, y, a, b, gr, q = 7) { const p = [[x, y]]; for (let j = 1; j < q; j++) { const k = j / q, z = 26 * Math.sin(k * Math.PI); p.push([x + (a - x) * k + rnd(-z, z), y + (b - y) * k + rnd(-z, z)]); } p.push([a, b]); for (const [w, al, bl] of [[gr * 5, .16], [gr * 1.8, .6], [gr * .7, 1, 1]]) { g.globalAlpha = al; g.lineWidth = w; g.strokeStyle = bl ? "#fff" : rgba(i, 1); g.beginPath(); p.forEach((o, j) => j ? g.lineTo(...o) : g.moveTo(...o)); g.stroke(); } }

/* ---------- Una por misión ---------- */
const MIS = [
  /* Impacto: el golpe abre el suelo y saltan fragmentos incandescentes. */
  (x, y) => {
    destello(0, x, y, 260, 380); onda(0, x, y, Math.max(W, 420) * .75, 620, 9); onda(0, x, y, W * .5, 520, 4, 1, 90);
    const gr = Array.from({ length: Math.ceil(11 * den()) }, (_, j) => { const a = j / 11 * TAU + rnd(-.2, .2), p = [[x, y]]; let r = 14, b = a; while (r < W * .62) { b += rnd(-.22, .22); r += rnd(18, 42); p.push([x + Math.cos(b) * r, y + Math.sin(b) * r * .8]); if (Math.random() < .12) break; } return p; });
    anade(900, k => { const v = sale(Math.min(1, k * 3.4)), a = k < .35 ? 1 : 1 - (k - .35) / .65; for (const p of gr) for (const [w, al] of [[9, .14], [2.2, .95]]) { g.globalAlpha = al * a; g.strokeStyle = w > 5 ? rgba(0, 1) : "#ffd2b0"; g.lineWidth = w * (1 - k * .6); g.beginPath(); const n = Math.max(1, Math.floor((p.length - 1) * v)); for (let j = 0; j <= n; j++) j ? g.lineTo(...p[j]) : g.moveTo(...p[j]); g.stroke(); } }, 40);
    const f = Array.from({ length: Math.ceil(46 * den()) }, () => { const a = rnd(-Math.PI, 0), v = rnd(160, 760), n = 3 + (Math.random() * 3 | 0); return { x, y, a: Math.cos(a) * v, b: Math.sin(a) * v - 60, r: rnd(2.5, 11), g: rnd(0, TAU), w: rnd(-9, 9), p: Array.from({ length: n }, (_, j) => [j / n * TAU, rnd(.6, 1.1)]) }; });
    anade(1150, (k, d) => { for (const q of f) { q.b += 1500 * d; q.x += q.a * d; q.y += q.b * d; q.g += q.w * d; const a = k < .55 ? 1 : 1 - (k - .55) / .45; g.globalCompositeOperation = "source-over"; g.globalAlpha = a; g.fillStyle = "#1c0f0c"; g.strokeStyle = rgba(0, .95); g.lineWidth = 1.5; g.beginPath(); q.p.forEach(([o, m], j) => { const u = q.x + Math.cos(o + q.g) * q.r * m, v = q.y + Math.sin(o + q.g) * q.r * m; j ? g.lineTo(u, v) : g.moveTo(u, v); }); g.closePath(); g.fill(); g.stroke(); g.globalCompositeOperation = "lighter"; if (q.r < 6) punto(0, q.x, q.y, q.r * 2, a * .7); } });
    return 520;
  },
  /* Flujo: cintas que se despliegan y respiran hacia arriba. */
  (x, y) => {
    destello(1, x, y, 170, 900, .55); const n = Math.ceil(7 * den()) + 1, L = 46;
    const cs = Array.from({ length: n }, (_, j) => ({ f: rnd(0, TAU), am: rnd(40, W * .34), v: rnd(1.6, 2.5), l: j / (n - 1) * 2 - 1, gr: rnd(1.4, 3.4) }));
    anade(1500, k => { const cab = sale(Math.min(1, k * 1.25)), cola = Math.max(0, k * 1.5 - .5); for (const o of cs) for (const [w, al] of [[8, .10], [1, .9]]) { g.strokeStyle = w > 5 ? rgba(1, 1) : "#c9ffe9"; g.lineWidth = o.gr * w; g.globalAlpha = al * (1 - k) ** .6; g.beginPath(); let m = 0; for (let s = 0; s <= L; s++) { const u = s / L; if (u < cola || u > cab) continue; const X = x + o.l * 90 * u + Math.sin(u * TAU * o.v * .5 + o.f + k * 2.4) * o.am * Math.sin(u * Math.PI) ** .8, Y = y - u * Math.min(H * .8, 620) + Math.sin(u * 5 + o.f) * 14; m++ ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } });
    const p = Array.from({ length: Math.ceil(26 * den()) }, () => ({ x: x + rnd(-W * .4, W * .4), y: y + rnd(-30, 60), v: rnd(60, 210), f: rnd(0, TAU), r: rnd(2, 5) })); anade(1500, (k, d) => { for (const q of p) { q.y -= q.v * d; punto(1, q.x + Math.sin(k * 6 + q.f) * 16, q.y, q.r, Math.sin(k * Math.PI)); } });
    return 820;
  },
  /* Velocidad: la distancia hecha luz, que cruza la pantalla y se curva hacia la cima. */
  (x, y) => {
    const n = Math.ceil(34 * den()), s = Array.from({ length: n }, () => ({ y: y + rnd(-150, 150) * rnd(.2, 1), z: rnd(0, .42), v: rnd(.7, 1.25), l: rnd(90, 330), g: rnd(1, 3.6), c: rnd(60, 420) }));
    anade(1050, k => { for (const o of s) { const t = (k - o.z) * 1.9 * o.v; if (t <= 0 || t > 1.5) continue; const cab = -60 + (W + 260) * entra(Math.min(1, t * .72 + .28)) * 1.05; g.lineWidth = o.g; const X = q => cab - q * o.l, Y = q => { const u = Math.max(0, X(q) / W); return o.y - o.c * u * u * u; }; const gr = g.createLinearGradient(X(1), 0, X(0), 0); gr.addColorStop(0, rgba(2, 0)); gr.addColorStop(.75, rgba(2, .8)); gr.addColorStop(1, "#fff"); g.strokeStyle = gr; g.globalAlpha = Math.min(1, (1.5 - t) * 2); g.beginPath(); for (let j = 0; j <= 8; j++) j ? g.lineTo(X(j / 8), Y(j / 8)) : g.moveTo(X(0), Y(0)); g.stroke(); punto(2, X(0), Y(0), o.g * 5, .9); } });
    for (let j = 0; j < 6; j++) { const px = W * (.1 + j * .16), py = y + (j % 2 ? 13 : -13); onda(2, px, py, 34, 430, 2.4, .34, j * 75); destello(2, px, py, 26, 300, .9, j * 75); }
    return 700;
  },
  /* Descarga: la energía gira, se concentra y estalla en rayos. */
  (x, y) => {
    const n = Math.ceil(80 * den()), p = Array.from({ length: n }, () => ({ a: rnd(0, TAU), r: rnd(70, 230), w: rnd(5, 10), g: rnd(1.6, 4.4) }));
    anade(520, k => { for (const o of p) { const r = o.r * (1 - entra(k)), a = o.a + o.w * k * k; for (let j = 0; j < 3; j++) punto(3, x + Math.cos(a - j * .09) * r, y + Math.sin(a - j * .09) * r * .72, o.g * (1.6 - j * .4), (.3 + k * .7) * (1 - j * .3)); } punto(3, x, y, 20 + 70 * k, k); });
    destello(3, x, y, 300, 420, 1, 500); onda(3, x, y, W * .72, 560, 6, .8, 500);
    let r = []; anade(560, (k, d, t) => { const f = Math.floor(t / 62); if (r.f !== f) { r = Array.from({ length: Math.ceil(6 * den()) }, () => { const a = rnd(0, TAU), l = rnd(120, W * .62); return [Math.cos(a) * l, Math.sin(a) * l * .8 - 30, rnd(1.2, 3)]; }); r.f = f; } if (f % 3 === 2 && k > .3) return; g.save(); for (const [a, b, w] of r) rayo(3, x, y, x + a, y + b, w * (1 - k)); g.restore(); }, 500);
    return 880;
  },
  /* Pureza: ondas en agua quieta, cristales que suben y una luz que limpia. */
  (x, y) => {
    for (let j = 0; j < 4; j++) onda(4, x, y, 80 + j * W * .17, 1150, 2.6, .36, j * 130); destello(4, x, y, 150, 700, .7);
    const p = Array.from({ length: Math.ceil(30 * den()) }, () => ({ x: x + rnd(-W * .42, W * .42), y: y + rnd(-10, 40), v: rnd(90, 300), h: rnd(5, 17), z: rnd(0, .3), g: rnd(0, TAU) }));
    anade(1350, (k, d) => { for (const o of p) { if (k < o.z) continue; o.y -= o.v * d; const q = (k - o.z) / (1 - o.z), a = Math.sin(q * Math.PI), br = .5 + .5 * Math.sin(o.g + k * 14), w = o.h * .36; g.globalAlpha = a * (.35 + .65 * br); g.strokeStyle = "#fff"; g.fillStyle = rgba(4, .28); g.lineWidth = 1; g.beginPath(); g.moveTo(o.x, o.y - o.h); g.lineTo(o.x + w, o.y); g.lineTo(o.x, o.y + o.h); g.lineTo(o.x - w, o.y); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(o.x - w, o.y); g.lineTo(o.x + w, o.y); g.stroke(); punto(4, o.x, o.y, o.h * 1.5, a * br * .5); } });
    anade(760, k => { const Y = y + 110 - 300 * sale(k), q = g.createLinearGradient(0, Y - 46, 0, Y + 46); q.addColorStop(0, rgba(4, 0)); q.addColorStop(.5, rgba(4, .5)); q.addColorStop(1, rgba(4, 0)); g.globalAlpha = Math.sin(k * Math.PI); g.fillStyle = q; g.fillRect(0, Y - 46, W, 92); }, 120);
    return 760;
  },
  /* Revelación: páginas de luz que se desprenden, giran y se deshacen en trazos. */
  (x, y) => {
    destello(5, x, y, 210, 760, .7); onda(5, x, y, W * .5, 900, 3, .5);
    const p = Array.from({ length: Math.ceil(17 * den()) }, (_, j) => ({ x: x + rnd(-60, 60), y, a: rnd(-190, 190), b: rnd(150, 470), w: rnd(26, 50), f: rnd(0, TAU), v: rnd(5, 9), i: rnd(-.5, .5), z: j / 17 * .3, l: Array.from({ length: 5 }, () => rnd(.4, .85)) }));
    anade(1450, (k, d) => { for (const o of p) { if (k < o.z) continue; const q = (k - o.z) / (1 - o.z), s = Math.cos(o.f + q * o.v), a = Math.sin(q * Math.PI) ** .7, h = o.w * 1.3; o.x += o.a * d * (1 - q * .7); o.y -= o.b * d * (1 - q * .5); g.save(); g.translate(o.x, o.y); g.rotate(o.i + q * o.i); g.transform(s, s * .25, 0, 1, 0, 0); g.globalAlpha = a * .22; g.fillStyle = rgba(5, 1); g.fillRect(-o.w / 2, -h / 2, o.w, h); g.globalAlpha = a; g.strokeStyle = "#ffe9b8"; g.lineWidth = 1.3; g.strokeRect(-o.w / 2, -h / 2, o.w, h); g.beginPath(); o.l.forEach((m, j) => { const Y = -h * .32 + j * h * .16; g.moveTo(-o.w * .36, Y); g.lineTo(-o.w * .36 + o.w * .72 * m * Math.min(1, q * 4), Y); }); g.stroke(); g.restore(); } });
    const c2 = Array.from({ length: Math.ceil(34 * den()) }, () => ({ x: x + rnd(-W * .36, W * .36), y: y - rnd(0, 200), v: rnd(40, 170), r: rnd(1.6, 4.4), f: rnd(0, TAU) })); anade(1200, (k, d) => { for (const q of c2) { q.y -= q.v * d; punto(5, q.x + Math.sin(k * 7 + q.f) * 9, q.y, q.r, Math.sin(k * Math.PI)); } }, 260);
    return 820;
  }
];
export const GOLPE = [1, .15, .3, .8, .1, .15];
/** Reproduce la de una misión y llama a llega() cuando la energía alcanza su destino. */
export function mision(i, x, y, destino, llega) {
  if (quieto()) { llega?.(); return 0; }
  const t = MIS[i](x, y); if (i === 0 || i === 3) setTimeout(() => sacudir(i), i ? 500 : 0); viaje(i, x, y, destino, t, llega); return t + 440;
}
function sacudir(i) { const e = document.querySelector("#panel"); if (nivel !== "completos") return; e.classList.remove("sacude", "sacude2"); void e.offsetWidth; e.classList.add(i ? "sacude2" : "sacude"); setTimeout(() => e.classList.remove("sacude", "sacude2"), 460); }

/** Día completo: los seis colores suben en espiral por la columna de luz. */
export function ascenso(x, y, alto) {
  if (quieto()) return; const n = Math.ceil(150 * den()), p = Array.from({ length: n }, (_, j) => ({ i: j % 6, a: rnd(0, TAU), r: rnd(24, W * .46), z: rnd(0, .52), g: rnd(1.8, 5.5), w: rnd(3, 7) }));
  anade(3000, k => { for (const o of p) { const q = (k - o.z) / .48; if (q <= 0 || q >= 1) continue; const r = o.r * (1 - q) ** 1.6 + 5, a = o.a + o.w * q; for (let j = 0; j < 3; j++) punto(o.i, x + Math.cos(a - j * .07) * r, y + Math.sin(a - j * .07) * r * .28 - alto * entra(q - j * .008 > 0 ? q - j * .008 : 0) * 1.15, o.g * (1.5 - j * .35), Math.sin(q * Math.PI) * (1 - j * .3)); } });
  for (let j = 0; j < 6; j++) onda(j, x, y, W * .7, 1100, 4, .24, 250 + j * 200); onda(4, x, y, Math.hypot(W, H), 1100, 10, .6, 2150); destello(4, x, y - alto * .4, W * .9, 900, .8, 2100);
}
/** Subida de nivel: anillo que se cierra sobre el número y estalla. */
export function subida(x, y) {
  if (quieto()) return; const p = Array.from({ length: Math.ceil(60 * den()) }, (_, j) => ({ a: j / 60 * TAU, r: rnd(120, 230), g: rnd(2, 4.5), v: rnd(70, 330) }));
  anade(420, k => { for (const o of p) punto(4, x + Math.cos(o.a + k) * o.r * (1 - entra(k)), y + Math.sin(o.a + k) * o.r * (1 - entra(k)), o.g * 1.4, k); });
  anade(900, k => { for (const o of p) { const r = o.v * sale(k); punto(4, x + Math.cos(o.a) * r, y + Math.sin(o.a) * r, o.g * (1.6 - k), 1 - k); } }, 420); destello(4, x, y, 230, 600, 1, 400); onda(4, x, y, 250, 700, 5, 1, 410);
}
