/* LAS SEIS MISIONES: cabecera siempre visible y contenido que se abre en su sitio. */
import { S, hoy, dia, flex, proxima, ejercicio } from "./estado.js";
import { ACTIVIDADES, INTENSIDAD, MISIONES, VARIANTES, TECNICA, RUTINAS } from "./contenido.js";
import * as M from "./motor.js";
import { V, vista, btn, pulsa, paso, crono } from "./comun.js";
import { esc, icono, num } from "./util.js";
const uni = (n, a, b = a + "s") => `${num(n)} ${n === 1 ? a : b}`, activ = k => ACTIVIDADES.find(a => a[0] === k)[1];
export const uLec = n => S.conf.lecU === "min" ? `${num(n)} min` : uni(n, "página");
/** Objetivo y avance, en una línea. */
function datos(i, D) {
  const m = D.m;
  return [() => [`${num(m.f)} flexiones`, `${M.reps(D)} de ${m.f}`], () => [`${uni(m.e.length, "ejercicio")}`, D.et ? "Rutina hecha" : `${(D.e ?? []).filter(x => m.e.includes(x)).length} de ${m.e.length}`], () => [`${num(m.p)} pasos`, `${num(D.p ?? 0)} de ${num(m.p)}`], () => [`${m.a} min de cualquier actividad`, D.a?.length ? `${M.minAct(D)} min` : "Sin registrar"], () => [`${uni(m.h.length, "cuidado")} del día`, `${(D.h ?? []).filter(x => m.h.includes(x)).length} de ${m.h.length}`], () => [uLec(m.l), `${num(D.l ?? 0)} de ${m.l}`]][i]();
}
export function cabeza(i) {
  const D = dia(vista()), q = M.progreso(D)[i], [meta, van] = datos(i, D), mi = MISIONES[i], ok = q >= 1, est = ok ? "Completada" : q > 0 ? "En progreso" : "Pendiente", ab = V.m === i;
  return `<button type="button" class="m-cab" data-a="abre" data-v="${i}" aria-expanded="${ab}" aria-controls="m-c${i}"><span class="m-ico">${icono(mi.ico)}</span><span class="m-tx"><b>${mi.n}</b><span>${meta}</span></span><span class="m-est"><b>${ok ? icono("ok") : ""}${est}</b><span>${van}</span></span></button><i class="m-lin"><i data-w="${q * 100}"></i></i>`;
}
export const cuerpo = i => [flexiones, estirar, pasos, actividad, higiene, lectura][i](dia(vista()));
const pie = (...x) => `<div class="pie">${x.filter(Boolean).join("")}</div>`, det = (id, t, h) => `<details data-d="${id}"><summary>${t}${icono("ver")}</summary><div>${h}</div></details>`, uls = xs => `<ul>${xs.map(x => `<li>${x}</li>`).join("")}</ul>`;

function flexiones(D) {
  const f = vista(), q = flex(f), va = M.reps(D), falta = Math.max(0, D.m.f - va), va0 = VARIANTES[D.m.v], prox = proximo(f);
  const plan = falta ? M.series(falta, S.conf.max) : [], n = V.rep ?? plan[0] ?? Math.max(4, Math.floor(S.conf.max * .7));
  return `<div class="grande"><b>${va}</b><span>de ${D.m.f}</span></div>
  <p class="nota">${D.al ? "Hoy, la mitad: cuenta como cumplida y el objetivo no sube." : D.m.d ? `Semana de descarga: bajas al 60 % durante ${uni(q.des || 1, "día")} más y vuelves a ${q.pleno}.` : `Variante: ${va0.n.toLowerCase()}. ${prox}`}</p>
  <div class="series" role="group" aria-label="Series">${(D.f ?? []).map((r, j) => `<button type="button" class="serie si" data-a="quitaSerie" data-v="${j}" aria-label="Serie ${j + 1}, ${r} hechas. Quitar"><b>${r}</b>${icono("ok")}</button>`).join("")}${plan.map((r, j) => `<button type="button" class="serie${j ? "" : " va"}" data-a="serie" data-v="${r}" aria-label="${r}. ${j ? "Serie pendiente" : "Anotar"}"><b>${r}</b><span>${j ? "" : "Anotar"}</span></button>`).join("")}</div>
  <p class="desc" id="desc" ${V.desc ? "" : "hidden"}></p>
  <div class="fila">${paso("rep", "repeticiones", n, `${n}|-1`, `${n}|1`)}${btn("serie", `Anotar ${n}`, { v: n, c: "sec" })}</div>
  ${falta && plan.length > 1 ? pie(btn("serie", `Ya he hecho las ${falta} que faltan`, { v: falta, c: "txt" }), !D.al && !va ? btn("mitad", "Hoy, la mitad", { c: "txt" }) : D.al ? btn("mitad", "Volver al objetivo completo", { c: "txt" }) : "") : D.al ? pie(btn("mitad", "Volver al objetivo completo", { c: "txt" })) : ""}
  ${det("tec", "Técnica y versión más fácil", `<p>${va0.x}</p>${uls(TECNICA)}<p>Si hoy no salen limpias, apoya las manos en una mesa firme. Cuentan igual.</p>`)}
  ${det("prog", "Cómo sube el objetivo", `<p>Empieza en ${S.conf.base} y suma una cada dos días cumplidos. Si un día no llegas, no retrocedes: solo tarda un poco más en subir.</p>${uls([`Cada ${M.AVANCE} días de avance, ${M.DESCARGA} de descarga para que hombros, codos y muñecas se recuperen.`, `Al llegar a ${S.conf.techo}, pasas a una variante más exigente y vuelves a ${S.conf.base}. Ahora vas por la ${q.v + 1} de ${VARIANTES.length}.`, "Tras una semana sin hacerlas, el objetivo baja un poco para volver con cabeza."])}<p>Sin ese techo serían 212 al día en diciembre: más desgaste, no más fuerza.</p>`)}`;
}
const proximo = f => { const d = proxima(f); return !d ? "" : d === 1 ? "Si las cumples, mañana sube." : `Sube en ${d} días cumplidos.`; };

function estirar(D) {
  const xs = S.est.map(ejercicio); if (!xs.length) return `<p class="nota">La rutina está vacía.</p>${pie(btn("sistema", "Añadir ejercicios", { v: "est", c: "sec" }))}`;
  const he = x => D.et || D.e?.includes(x.id), pr = xs.findIndex(x => !he(x)), t = V.est ??= { k: Math.max(0, pr), lado: 0, queda: null, fin: null }; if (t.k >= xs.length) t.k = 0;
  const e = xs[t.k], sig = xs[t.k + 1], seg = t.queda ?? e.s, tot = xs.reduce((n, x) => n + x.s * (x.lado ? 2 : 1) + 6, 0);
  return `<div class="tramos" role="group" aria-label="Ejercicios">${xs.map((x, j) => `<button type="button" class="${he(x) ? "si" : ""}" data-a="irEst" data-v="${j}" aria-label="${j + 1}. ${esc(x.n)}${he(x) ? ", hecho" : ""}" ${j === t.k ? 'aria-current="step"' : ""}><i></i></button>`).join("")}</div>
  <div class="ejer">${e.fig ?? `<div class="figura sinfig">${icono("e")}</div>`}<div class="ej-t"><span>${t.k + 1} de ${xs.length}</span><h2>${esc(e.n)}</h2><p>${esc(e.x ?? "")}</p></div></div>
  <div class="reloj"><b id="seg">${crono(seg)}</b><span id="lado">${e.lado ? (t.lado ? "Segundo lado" : "Primer lado") : "Un tramo"}</span></div>
  <div class="fila tres">${btn("irEst", icono("izq"), { v: t.k - 1, c: "red", d: t.k === 0, l: "Anterior" })}${btn("tiempo", t.fin ? "Pausa" : t.queda != null ? "Seguir" : he(e) ? "Repetir" : "Empezar", { c: "pri" })}${btn("hechoEst", icono(he(e) ? "der" : "ok"), { v: t.k, c: "red", l: he(e) ? "Siguiente" : "Marcar hecho y seguir" })}</div>
  <p class="nota">${sig ? `Después: ${esc(sig.n.toLowerCase())}.` : "Es el último."} Rutina completa: unos ${Math.round(tot / 60)} minutos.</p>
  ${pie(pr >= 0 ? btn("todoEst", "Ya he hecho la rutina", { c: "txt" }) : btn("nadaEst", "Quitar la marca", { c: "txt" }), btn("sistema", "Cambiar ejercicios", { v: "est", c: "txt" }))}`;
}
function pasos(D) {
  const p = D.p ?? 0, q = Math.min(1, p / D.m.p), n = 40;
  return `<div class="grande"><b>${num(p)}</b><span>de ${num(D.m.p)}</span></div><div class="pista" aria-hidden="true">${Array.from({ length: n }, (_, j) => `<i class="${j / n < q ? "si" : ""}"></i>`).join("")}</div>
  <p class="nota">${p >= D.m.p ? `Objetivo superado${p > D.m.p ? ` por ${num(p - D.m.p)}` : ""}.` : `${Math.floor(q * 100)} %. Faltan ${num(D.m.p - p)}, unos ${Math.max(1, Math.round((D.m.p - p) / 100))} minutos andando.`}</p>
  <div class="fila tres">${[500, 1000, 2500].map(x => btn("masPasos", "+" + num(x), { v: x, c: "sec" })).join("")}</div>
  <form data-f="pasos" class="fila"><label class="cam"><span>Total del día</span><input id="pasos" inputmode="numeric" pattern="[0-9.]*" maxlength="7" placeholder="${p ? num(p) : "Por ejemplo, 6.400"}" autocomplete="off"></label><button class="btn pri">Guardar</button></form>
  ${pie(btn("pegar", "Pegar desde Salud", { c: "txt" }))}
  ${det("salud", "Traer los pasos de Salud en dos toques", `<p>Apple no deja que una web lea Salud ni el Apple Watch. Este atajo copia la cifra y aquí la pegas:</p><ol><li>Abre Atajos y crea uno nuevo.</li><li>Añade «Buscar muestras de salud»: tipo Pasos, fecha de inicio hoy.</li><li>Añade «Calcular estadísticas» y elige Suma.</li><li>Añade «Copiar al portapapeles» y ponlo en la pantalla de inicio.</li></ol><p>Ejecuta el atajo, vuelve aquí y toca «Pegar desde Salud». La primera vez, compara la cifra con la de Salud: si llevas iPhone y reloj, el atajo puede contar algunos pasos dos veces.</p>`)}`;
}
function actividad(D) {
  const a = V.act, f = vista(), carg = M.cargado(S.dias[M.sumar(f, -1)], S.dias[M.sumar(f, -2)]), ult = Object.keys(S.dias).filter(x => x < f && S.dias[x].a?.length).sort().at(-1), u = ult && S.dias[ult].a.at(-1);
  return `${(D.a ?? []).length ? `<ul class="hechas">${D.a.map((x, j) => `<li>${icono(x.t)}<span><b>${activ(x.t)}, ${x.m} min</b><span>${INTENSIDAD.find(i => i[0] === x.i)[1]}${x.n ? `. ${esc(x.n)}` : ""}</span></span>${btn("quitaAct", icono("x"), { v: j, c: "red", l: `Quitar ${activ(x.t)}` })}</li>`).join("")}</ul>` : `<p class="nota">${carg ? "Llevas dos días intensos seguidos. Hoy, algo ligero suma lo mismo." : "Cualquier actividad cuenta igual, también la suave. Recuperar es parte de avanzar."}</p>`}
  <div class="tipos" role="group" aria-label="Tipo">${ACTIVIDADES.map(([k, n]) => pulsa("tipoAct", k, a.t === k, icono(k) + `<span>${n}</span>`)).join("")}</div>
  ${a.t ? `<div class="fila"><span class="et">Duración</span>${paso("minAct", "minutos", a.m + " min", -5, 5)}</div><div class="fila"><span class="et">Intensidad</span></div><div class="seg" role="group" aria-label="Intensidad">${INTENSIDAD.map(([k, n]) => pulsa("intAct", k, a.i === k, n)).join("")}</div><p class="nota peq">${INTENSIDAD.find(x => x[0] === a.i)[2]}.</p><label class="cam"><span>Nota, si quieres</span><input id="notaAct" maxlength="140" autocomplete="off" value="${esc(a.n)}"></label>${btn("guardaAct", `Registrar ${activ(a.t).toLowerCase()}`, { c: "pri ancho" })}` : u ? pie(btn("repiteAct", `Repetir: ${activ(u.t).toLowerCase()}, ${u.m} min`, { v: ult, c: "txt" })) : ""}
  ${a.t === "fuerza" ? RUTINAS.map(([n, xs], j) => det("rut" + j, n, uls(xs))).join("") : ""}`;
}
function higiene(D) {
  return `<div class="checks">${S.hig.map(h => { const si = D.h?.includes(h.id); return `<button type="button" class="check" role="checkbox" aria-checked="${!!si}" data-a="hig" data-v="${h.id}"><i>${icono("ok")}</i><span>${esc(h.n)}</span>${h.ob ? "" : "<em>Opcional</em>"}</button>`; }).join("")}</div>${pie(btn("sistema", "Editar la lista", { v: "hig", c: "txt" }))}`;
}
function lectura(D) {
  const n = D.l ?? 0, min = S.conf.lecU === "min", ley = S.leyendo && !V.f;
  return `<div class="grande"><b>${num(n)}</b><span>de ${uLec(D.m.l)}</span></div>
  ${min && !V.f ? `<div class="fila">${ley ? `<span class="leyendo"><b id="lec">0:00</b> leyendo</span>${btn("finLec", "Terminar", { c: "pri" })}` : btn("iniLec", "Empezar a leer", { c: "pri ancho" })}</div>` : ""}
  <div class="fila tres">${(min ? [5, 10, 15] : [5, 10, 20]).map(x => btn("masLec", "+" + x, { v: x, c: "sec" })).join("")}</div>
  ${n ? pie(btn("ponLec", "Poner a cero", { v: 0, c: "txt" })) : ""}
  <form data-f="libro" class="fila"><label class="cam"><span>Libro actual</span><input id="libro" maxlength="80" autocomplete="off" value="${esc(S.libro)}" placeholder="Título"></label><button class="btn sec">Guardar</button></form>
  ${pie(S.libro ? btn("finLibro", "Lo he terminado", { c: "txt" }) : "", btn("sistema", "Cambiar el objetivo", { v: "lec", c: "txt" }))}`;
}
