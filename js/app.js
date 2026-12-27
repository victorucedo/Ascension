/* ASCENSION. Un solo panel: la cima, las misiones de hoy y el registro. */
import * as E from "./estado.js";
import { S } from "./estado.js";
import * as M from "./motor.js";
import * as Esc from "./escena.js";
import * as Fx from "./efectos.js";
import { MISIONES, RANGOS, FRASES } from "./contenido.js";
import { A, V, vista, btn, pon, sonar, despierto, sigilo, crono } from "./comun.js";
import { cabeza, cuerpo } from "./misiones.js";
import { registro, R, puntos } from "./registro.js";
import * as Sis from "./sistema.js";
import { $, $$, icono, avisar, num, fecha, quieto, leerPasos } from "./util.js";
const espera = ms => new Promise(ok => setTimeout(ok, ms)), N = MISIONES.length;
let ultimo = null;   // día pintado

/* ---------- Pintar ---------- */
function cima(retener) {
  const f = vista(), t = E.totales(), D = E.dia(f), q = M.progreso(D), h = M.hechas(D), pv = V.previa, pro = E.prologo();
  $("#fecha").textContent = fecha(f);
  $("#dia").innerHTML = pro ? `<b>Prólogo</b><span>${M.dif(E.hoy(), S.ini) === 1 ? "Mañana empieza" : `Empieza en ${M.dif(E.hoy(), S.ini)} días`}</span>` : `<b>Día ${E.ndia(f)}</b><span>de ${E.TOTAL}</span>`;
  if (retener) return;
  document.documentElement.dataset.rango = pv ?? t.r;
  $("#centro").innerHTML = pv != null ? `${sigilo(pv)}<b class="rn">${RANGOS[pv].n}</b><span>${RANGOS[pv].l}</span>` : `<span>Nivel</span><b class="niv">${t.nivel}</b><span class="rn2">${RANGOS[t.r].n}</span>`;
  pon($("#base"), pv != null ? btn("finVision", "Volver a tu cima", { c: "pri" }) : `<p><b>${h === N ? "Día completado" : h ? `${h} de ${N} misiones` : V.f ? "Sin misiones cumplidas" : `${N} misiones te esperan`}</b><span>${num(t.nivelXp)} / ${num(t.de)} XP</span></p><div class="xp" role="progressbar" aria-label="Experiencia hacia el nivel ${t.nivel + 1}" aria-valuemin="0" aria-valuemax="${t.de}" aria-valuenow="${t.nivelXp}"><i data-w="${t.nivelXp / t.de * 100}"></i></div>`);
  $("#barra").innerHTML = `<span>Nivel ${t.nivel}</span><div>${q.map((x, i) => `<i class="c${i}${x >= 1 ? " si" : ""}">${icono(MISIONES[i].ico)}</i>`).join("")}</div>`;
  Esc.poner(pv != null ? { m: Array(N).fill(1), r: pv + .45, dia: 1 } : { m: q, r: t.alt, dia: h / N });
}
function contexto() {
  const f = V.f, aus = !f && !E.prologo() ? E.ausencia() : 0, vacio = !M.hechas(E.dia());
  $("#contexto").innerHTML = f ? `<div class="aviso-d"><p>Estás corrigiendo el <b>${fecha(f)}</b>.</p>${btn("volverHoy", "Volver a hoy", { c: "sec" })}</div>` : aus >= 3 && vacio && S.empezado ? `<div class="aviso-d"><p><b>Aquí sigue todo lo que ganaste.</b> ${aus >= 7 ? "Las flexiones bajan un poco para volver con cabeza. " : ""}Empieza por la misión que te resulte más fácil.</p></div>` : !E.guardado ? `<div class="aviso-d"><p>Este navegador no deja guardar. Sal del modo privado para no perder el registro.</p></div>` : "";
}
function mision(i) {
  const s = $("#m-" + i), D = E.dia(vista()), ab = V.m === i, q = M.progreso(D)[i], antes = $(".m-lin > i", s)?.style.width;
  s.className = `mision c${i}${q >= 1 ? " hecha" : ""}${ab ? " abierta" : ""}`; pon($(".m-top", s), cabeza(i));
  const b = $(".m-lin > i", s); if (antes) { const w = b.style.width; b.style.width = antes; void b.offsetWidth; b.style.width = w; }
  const c = $(".m-cu", s); if (ab) { const dt = $$("details[open]", c).map(d => d.dataset.d); pon($(".m-in", c), cuerpo(i)); for (const d of dt) { const e = $(`[data-d="${d}"]`, c); if (e) e.open = true; } c.inert = false; } else c.inert = true;
}
function pinta(retener) {
  if (!$("#m-0")) $("#misiones").innerHTML = MISIONES.map((m, i) => `<section id="m-${i}"><div class="m-top"></div><div class="m-cu" id="m-c${i}"><div class="m-in"></div></div></section>`).join("");
  ultimo = E.hoy(); cima(retener); contexto(); for (let i = 0; i < N; i++) mision(i); pon($("#registro"), registro()); latido();
}
const todo = () => { V.f = V.m = V.sec = V.rep = V.est = V.desc = V.previa = null; efectos(); pinta(); };
function efectos() { const e = S.conf.efectos; document.documentElement.dataset.efectos = e; Esc.ajustarEfectos(e); Fx.ajustar(e); }

/* ---------- Registrar y celebrar ---------- */
/** Todo registro pasa por aquí: compara antes y después, y celebra lo que se haya completado. */
function anota(i, f, el) {
  const d = vista(), a = M.progreso(E.dia(d))[i], n0 = E.totales().nivel, p0 = M.pleno(E.dia(d));
  f(E.escribe(d)); E.cerrar(d); const D = E.dia(d), ok = M.progreso(D)[i] >= 1 && a < 1;
  if (!ok) { if (el && M.progreso(D)[i] > a) { const r = el.getBoundingClientRect(); Fx.chispa(i, r.x + r.width / 2, r.y + r.height / 2); sonar("toque"); } pinta(); return; }
  V.m = null; V.rep = null; if (i === 1) { V.est = null; } if (i === 0) V.desc = null; celebra(i, n0, !p0 && M.pleno(D));
}
const arco = i => { const r = $("#escena").getBoundingClientRect(), a = (i + .5) / N * Math.PI * 2; return { x: r.x + r.width / 2 + Math.sin(a) * r.width * .335, y: r.y + r.height * .425 - Math.cos(a) * r.width * .335 }; };
const nucleo = () => { const r = $("#escena").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * .425 }; };
let cola = Promise.resolve();
function celebra(i, n0, pleno, ensayo) {
  const s = $("#m-" + i), r = $(".m-cab", s).getBoundingClientRect(), x = r.x + r.width / 2, y = Math.max(90, Math.min(innerHeight - 110, r.y + r.height / 2));
  let d = arco(i); if (d.y < 50) { const b = $$("#barra i")[i].getBoundingClientRect(); d = { x: b.x + b.width / 2, y: Math.max(20, b.y + b.height / 2) }; }
  if (!ensayo) pinta(true); s.classList.add("gana"); setTimeout(() => s.classList.remove("gana"), 1500);
  if (!ensayo) { const m = document.createElement("span"); m.className = "mas-xp"; m.textContent = `+${M.XP} XP`; s.append(m); setTimeout(() => m.remove(), 1700); $("#voz").textContent = `${MISIONES[i].n}: misión completada.`; }
  sonar(MISIONES[i].k);
  const dura = Fx.mision(i, x, y, d, () => { Esc.pulso(i, Fx.GOLPE[i]); if (!ensayo) cima(); });
  if (quieto() && !ensayo) cima();
  const t = E.totales();
  if (!ensayo) cola = cola.then(async () => { const sube = t.nivel > n0; if (!pleno && !sube) return; await espera(quieto() ? 200 : dura + 250); if (pleno && !V.f) await diaCompleto(); if (sube) await subeNivel(n0, t.nivel); });
}
/** Muestra una secuencia a pantalla completa. Un toque la salta. */
function velo(clase, html, ms, alAbrir) {
  return new Promise(ok => {
    const v = $("#velo"), foco = document.activeElement; v.className = clase; v.innerHTML = html; v.hidden = false; $("#panel").inert = true; alAbrir?.(); (v.querySelector("button") ?? v).focus({ preventScroll: true });
    let ya = false; const fin = () => { if (ya) return; ya = true; clearTimeout(t); v.classList.add("sale"); $("#panel").inert = false; removeEventListener("keydown", tecla); setTimeout(() => { v.hidden = true; v.innerHTML = ""; foco?.focus?.({ preventScroll: true }); ok(); }, quieto() ? 0 : 380); }, tecla = e => { if (["Escape", "Enter", " "].includes(e.key)) { e.preventDefault(); fin(); } }, t = ms ? setTimeout(fin, ms) : 0;
    v.onclick = fin; addEventListener("keydown", tecla);
  });
}
const arriba = async () => { if (scrollY > 4) { scrollTo({ top: 0, behavior: quieto() ? "auto" : "smooth" }); await espera(quieto() ? 0 : 480); } };
async function diaCompleto() {
  await arriba(); const n = E.ndia(), pro = E.prologo(), x = nucleo(), r = $("#escena").getBoundingClientRect(), gana = N * M.XP + M.XP_PLENO; sonar("dia");
  await velo("dia", `<div><p>${pro ? "Día de prólogo" : `Día ${n}`}</p><h2>Superado</h2><p class="fr">${FRASES[Math.abs(n) % FRASES.length]}</p><p class="xpg">+${M.XP_PLENO} XP por completarlo. ${gana} hoy.</p></div>`, quieto() ? 6000 : 4300, () => { Esc.ascender(3.4); Fx.ascenso(x.x, r.y + r.height * .8, r.height * .8); });
}
async function subeNivel(a, b) {
  await arriba(); const c = nucleo(), r = M.rangoDe(b), nuevo = r > M.rangoDe(a);
  Fx.subida(c.x, c.y); $("#centro").classList.add("sube"); setTimeout(() => $("#centro").classList.remove("sube"), 1300);
  if (!nuevo) { sonar("e"); avisar(`Has ascendido al nivel ${b}`); return espera(700); }
  await espera(quieto() ? 0 : 900); sonar("dia"); await rango(r);
}
const rango = r => velo("rango", `<div>${sigilo(r, "dibuja")}<p>Nuevo rango</p><h2>${RANGOS[r].n}</h2><p class="lu">${RANGOS[r].l}</p><p class="fr">${RANGOS[r].x}</p>${btn("nada", "Seguir subiendo", { c: "pri" })}</div>`, 0, () => { Esc.ascender(3); const c = nucleo(); Fx.ascenso(c.x, innerHeight * .75, innerHeight * .75); });
async function ensayo(k) {
  await espera(150); if (k === "dia") return diaCompleto(); if (k === "nivel") { await arriba(); const c = nucleo(); return Fx.subida(c.x, c.y); } if (k === "rango") { await arriba(); return rango(E.totales().r); }
  const s = $("#m-" + k); s.scrollIntoView({ block: "center", behavior: "instant" }); await espera(120); celebra(+k, 0, false, true);
}

/* ---------- Acciones ---------- */
const pista = i => { const r = $("#m-" + i).getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .55) scrollBy({ top: r.top - 74, behavior: quieto() ? "auto" : "smooth" }); };
Object.assign(A, {
  nada() {}, abre: v => { const i = +v, ant = V.m; V.m = ant === i ? null : i; V.rep = null; if (V.est?.fin) paraEst(); if (ant !== null) mision(ant); mision(i); if (V.m === i) setTimeout(() => pista(i), quieto() ? 0 : 320); latido(); },
  rep: v => { const [n, d] = v.split("|").map(Number); V.rep = Math.max(1, Math.min(200, n + d)); mision(0); },
  serie: (v, el) => { const n = +v; V.rep = null; if (S.conf.descanso && !V.f) V.desc = Date.now() + S.conf.descanso * 1000; anota(0, D => { (D.f ??= []).push(n); }, el); latido(); },
  quitaSerie: j => { const f = vista(), D = E.escribe(f), [n] = D.f.splice(+j, 1); V.desc = null; E.cerrar(f); pinta(); avisar(`Serie de ${n} quitada`, () => { E.escribe(f).f.splice(+j, 0, n); E.cerrar(f); pinta(); }); },
  mitad: () => anota(0, D => { if (D.al) delete D.al; else D.al = 1; if (V.f) D.m.f = E.metas(V.f).f; }),
  irEst: j => { V.est = { k: Math.max(0, +j), lado: 0, queda: null, fin: null }; mision(1); latido(); },
  tiempo: () => { const t = V.est, e = E.ejercicio(S.est[t.k]); if (t.fin) paraEst(); else { t.fin = Date.now() + (t.queda ?? e.s) * 1000; t.queda = null; sonar("toque"); } mision(1); latido(); },
  hechoEst: (j, el) => sigueEst(+j, false, el),
  todoEst: () => anota(1, D => { D.et = 1; }), nadaEst: () => anota(1, D => { delete D.et; delete D.e; V.est = null; }),
  masPasos: (v, el) => anota(2, D => { D.p = Math.min(150000, (D.p ?? 0) + +v); }, el),
  pegar: async () => { let t; try { t = await navigator.clipboard.readText(); } catch { return avisar("No se ha podido pegar. Escribe la cifra"); } ponPasos(t); },
  tipoAct: k => { V.act.t = V.act.t === k ? null : k; mision(3); }, minAct: d => { V.act.m = Math.max(5, Math.min(300, V.act.m + +d)); mision(3); }, intAct: k => { V.act.i = k; mision(3); },
  guardaAct: (_, el) => { const a = V.act, x = { t: a.t, m: a.m, i: a.i, ...(a.n.trim() ? { n: a.n.trim() } : {}) }; a.t = null; a.n = ""; anota(3, D => { (D.a ??= []).push(x); }, el); },
  repiteAct: (f, el) => { const { n, ...x } = S.dias[f].a.at(-1); anota(3, D => { (D.a ??= []).push({ ...x }); }, el); },
  quitaAct: j => { const f = vista(), D = E.escribe(f), [x] = D.a.splice(+j, 1); E.cerrar(f); pinta(); avisar("Actividad quitada", () => { E.escribe(f).a.splice(+j, 0, x); E.cerrar(f); pinta(); }); },
  hig: (k, el) => anota(4, D => { const h = D.h ??= []; if (h.includes(k)) D.h = h.filter(x => x !== k); else h.push(k); }, el),
  masLec: (v, el) => anota(5, D => { D.l = Math.min(2000, (D.l ?? 0) + +v); }, el), ponLec: () => anota(5, D => { delete D.l; }),
  iniLec: () => { S.leyendo = Date.now(); E.guardar(); mision(5); latido(); },
  finLec: (_, el) => { const m = Math.min(300, Math.round((Date.now() - S.leyendo) / 6e4)); S.leyendo = null; if (!m) { E.guardar(); mision(5); return avisar("Menos de un minuto no suma"); } anota(5, D => { D.l = (D.l ?? 0) + m; }, el); avisar(`Has leído ${m} min`); },
  finLibro: () => { const n = S.libro; S.libros.push({ f: E.hoy(), n }); S.libro = ""; E.guardar(); pinta(); avisar(`«${n}», terminado`, () => { S.libros.pop(); S.libro = n; E.guardar(); pinta(); }); },
  seccion: k => { V.sec = V.sec === k ? null : k; pinta(); }, verCal: v => { R.vista = v; pinta(); }, mes: v => { R.mes = v; R.sel = null; pinta(); }, selDia: f => { R.sel = R.sel === f ? null : f; pinta(); }, verG: k => { R.g = k; pinta(); }, verT: v => { R.todo = !!v; pinta(); },
  corregir: f => { V.f = f === E.hoy() ? null : f; V.m = null; V.est = null; V.rep = null; V.desc = null; pinta(); $("#contexto").scrollIntoView({ block: "start", behavior: "instant" }); scrollBy(0, -70); },
  volverHoy: () => { V.f = null; V.m = null; V.est = null; pinta(); }, vision: r => { V.previa = +r; cima(); arriba(); }, finVision: () => { V.previa = null; cima(); }
});
function ponPasos(t, el) { const n = leerPasos(t); if (n === null) return avisar("Ahí no hay una cifra de pasos"); anota(2, D => { if (n) D.p = n; else delete D.p; }, el); }
const paraEst = () => { const t = V.est; t.queda = Math.max(1, (t.fin - Date.now()) / 1000); t.fin = null; };
/** Pasa al otro lado, al siguiente ejercicio o cierra la rutina. */
function sigueEst(k, solo, el) {
  const e = E.ejercicio(S.est[k]), t = V.est; if (solo && e.lado && !t.lado) { sonar("fin"); V.est = { k, lado: 1, queda: null, fin: Date.now() + (e.s + 4) * 1000, pre: 4 }; return mision(1); }
  const f = vista(), D = E.dia(f), ya = D.et || D.e?.includes(e.id), uni = new Set([...(D.e ?? []), e.id]), fin = D.m.e.every(x => uni.has(x));
  V.est = { k: k + 1 < S.est.length ? k + 1 : 0, lado: 0, queda: null, fin: solo && !fin && k + 1 < S.est.length ? Date.now() + (S.est[k + 1].s + 6) * 1000 : null, pre: solo ? 6 : 0 }; if (solo) sonar("fin");
  if (ya) { mision(1); latido(); } else anota(1, d => { (d.e ??= []).push(e.id); }, el);
}
const FORM = { ...Sis.FORM, pasos: f => { const i = $("#pasos"); if (i.value.trim()) ponPasos(i.value, i); }, libro: () => { S.libro = $("#libro").value.trim(); E.guardar(); mision(5); avisar(S.libro ? "Guardado" : "Sin libro"); }, prueba: () => { const n = parseInt($("#prueba").value, 10); if (!(n >= 1 && n < 500)) return avisar("Escribe cuántas has hecho"); S.pruebas = S.pruebas.filter(p => p.f !== E.hoy()); S.pruebas.push({ f: E.hoy(), n }); const a = S.conf.max; S.conf.max = Math.max(3, Math.min(100, n)); E.guardar(); pinta(); avisar(`Anotado. Las series se ajustan a ${n}`, () => { S.pruebas.pop(); S.conf.max = a; E.guardar(); pinta(); }); }, inicio: (f, b) => { const n = parseInt($("#in-max").value, 10); if (n >= 1) { S.conf.max = Math.max(3, Math.min(100, n)); S.pruebas = [{ f: E.hoy(), n: Math.min(499, n) }]; } empezar(b?.value === "hoy"); } };

/* ---------- Relojes: solo laten cuando hace falta ---------- */
let pulso = 0;
function latido() { const hay = V.est?.fin || V.desc || S.leyendo; if (hay && !pulso) pulso = setInterval(late, 250); if (!hay && pulso) { clearInterval(pulso); pulso = 0; } despierto(!!hay); if (hay) late(true); }
function late(primero) {
  const a = Date.now(), t = V.est;
  if (t?.fin) { const e = E.ejercicio(S.est[t.k]), q = Math.ceil((t.fin - a) / 1000), s = $("#seg"), l = $("#lado"); if (q <= 0) { if (!primero) sigueEst(t.k, true); } else if (s) { const pre = q > e.s; s.textContent = pre ? String(q - e.s) : crono(q); l.textContent = pre ? (t.lado ? "Cambia de lado" : "Prepárate") : e.lado ? (t.lado ? "Segundo lado" : "Primer lado") : "Respira despacio"; } }
  if (V.desc) { const q = Math.ceil((V.desc - a) / 1000), d = $("#desc"); if (q <= 0) { V.desc = null; sonar("fin"); if (d) { d.hidden = false; d.textContent = "Siguiente serie cuando quieras"; } } else if (d) { d.hidden = false; d.textContent = `Descanso ${crono(q)}`; } }
  if (S.leyendo) { const l = $("#lec"); if (l) l.textContent = crono((a - S.leyendo) / 1000); }
  if (!primero && !V.est?.fin && !V.desc && !S.leyendo) latido();
}

/* ---------- Comienzo ---------- */
function bienvenida() {
  const v = $("#velo"), futuro = E.hoy() < S.ini; v.className = "inicio"; v.hidden = false; $("#panel").inert = true;
  v.innerHTML = `<form data-f="inicio">${sigilo(5, "dibuja")}<h2>Ascension</h2><p class="fr">Seis misiones al día durante un año. Cada una enciende un arco del sello. Cada día completo te lleva más arriba.</p><label class="cam"><span>¿Cuántas flexiones seguidas haces hoy con buena técnica?</span><input id="in-max" inputmode="numeric" maxlength="3" placeholder="12" autocomplete="off"></label><p class="nota">Sirve para repartir las 30 del primer día en series que puedas terminar bien.</p><button class="btn pri ancho" value="fecha">${futuro ? "Empezar el 1 de enero" : "Entrar"}</button>${futuro ? `<button class="btn txt" value="hoy">Empezar hoy mismo</button><p class="nota">Hasta el día 1 estarás en el prólogo: todo funciona y el reto arranca de cero.</p>` : ""}</form>`;
}
function empezar(ya) { S.creado = E.hoy(); if (ya) S.ini = E.hoy(); if (!E.prologo()) S.empezado = E.hoy(); E.guardar(); try { navigator.storage?.persist?.()?.catch?.(() => {}); } catch { /* opcional */ } const v = $("#velo"); v.classList.add("sale"); $("#panel").inert = false; setTimeout(() => { v.hidden = true; v.innerHTML = ""; }, quieto() ? 0 : 380); pinta(); Esc.ascender(3); }
/** El primer día del reto se anuncia una vez. */
function arranque() { if (S.creado && !S.empezado && !E.prologo()) { S.empezado = E.hoy(); E.guardar(); pinta(); cola = cola.then(() => velo("dia", `<div><p>Día ${E.ndia()}</p><h2>Empieza</h2><p class="fr">El prólogo ha terminado. Desde hoy, todo cuenta.</p></div>`, 5200, () => { Esc.ascender(3.4); const c = nucleo(); Fx.ascenso(c.x, innerHeight * .75, innerHeight * .7); })); } }
function vuelve() { if (document.hidden) return; const r = E.releer(); if (S.creado && (r || ultimo !== E.hoy())) { if (ultimo !== E.hoy()) { V.f = null; V.m = null; V.est = null; V.desc = null; R.mes = null; R.sel = null; } pinta(); arranque(); } latido(); }

document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && !b.disabled) { A[b.dataset.a]?.(b.dataset.v, b); return; } const g = e.target.closest("svg.graf"); if (g) { const r = g.getBoundingClientRect(), n = +g.dataset.g, i = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.x) / r.width * n))); $("#lectG").textContent = puntos[i]; } });
document.addEventListener("submit", e => { e.preventDefault(); document.activeElement?.tagName === "INPUT" && document.activeElement.blur(); FORM[e.target.dataset.f]?.(e.target, e.submitter); });
document.addEventListener("input", e => { if (e.target.id === "notaAct") V.act.n = e.target.value; });
document.addEventListener("visibilitychange", vuelve); addEventListener("pageshow", vuelve); addEventListener("storage", vuelve); setInterval(vuelve, 30000);

(async () => {
  const voz = document.createElement("div"); voz.id = "voz"; voz.className = "oculto"; voz.setAttribute("role", "status"); document.body.append(voz);
  await E.cargar(); Sis.iniciar({ pinta, efectos, ensayo, todo }); Fx.preparar($("#fx")); Esc.preparar($("#escena")); efectos();
  const t = E.totales(); Esc.poner({ m: Array(N).fill(0), r: t.alt, dia: 0 }, true); pinta(); if (S.creado) arranque(); else bienvenida();
  new IntersectionObserver(x => document.body.classList.toggle("bajo", !x.at(-1).isIntersecting), { rootMargin: "-60px 0px 0px" }).observe($("#centro"));
  document.documentElement.classList.add("lista");
  if (!self.claude && "serviceWorker" in navigator && location.protocol !== "file:") { const habia = !!navigator.serviceWorker.controller; navigator.serviceWorker.register("sw.js").catch(() => {}); navigator.serviceWorker.addEventListener("controllerchange", () => { if (habia) avisar("Hay una versión nueva", () => location.reload(), "Actualizar"); }); }
})();
