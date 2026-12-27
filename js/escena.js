/* ESCENA. La figura y el sello, dibujados en dos dimensiones por la gráfica: ninguna imagen.
   - El entorno cambia con el rango: del abismo al firmamento.
   - El sello tiene seis arcos, uno por misión, cada uno con su propio trazo.
   - La figura gana luz con lo cumplido hoy y estela con el rango.
   Para cuidar la batería se mueve mientras se usa y unos segundos más; después queda en reposo.
   Si el móvil no llega, baja la resolución sola. */
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT, uR, uM[6], uPu[6], uDia, uAsc, uGolpe; uniform vec3 uCol[6];
out vec4 sal;
const float TAU = 6.2831853;
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p) { return ru(p) * .5 + ru(p * 2.03 + 7.1) * .25 + ru(p * 4.1 + 3.7) * .125; }
float linea(float d, float w, float px) { return 1. - smoothstep(w - px * .5, w + px, abs(d)); }
vec3 tono(int k, float r) {
  vec3 a[6]; if (k == 0) a = vec3[6](vec3(.014, .019, .055), vec3(.040, .013, .014), vec3(.010, .030, .048), vec3(.026, .014, .050), vec3(.034, .026, .070), vec3(.014, .018, .038));
  else if (k == 1) a = vec3[6](vec3(.065, .100, .270), vec3(.200, .052, .034), vec3(.045, .150, .215), vec3(.140, .070, .270), vec3(.270, .130, .260), vec3(.090, .115, .200));
  else a = vec3[6](vec3(.38, .53, 1.), vec3(1., .43, .20), vec3(.52, .86, 1.), vec3(.70, .48, 1.), vec3(1., .70, .46), vec3(1., .93, .76));
  int i = int(clamp(floor(r), 0., 5.)), j = min(i + 1, 5); return mix(a[i], a[j], smoothstep(.55, 1., fract(r)) * step(r, 4.999));
}
float cap(vec2 p, vec2 a, vec2 b, float r0, float r1) { vec2 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(r0, r1, h); }
float une(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
/* Silueta de espaldas, de un metro de alto en su propio espacio */
float borde(float y, float lado) { float k = clamp((.80 - y) / .72, 0., 1.), o = sin(k * 7. - uT * 1.6 + lado) * .020 * k * k + sin(k * 15. - uT * 2.3) * .007 * k; return lado < 0. ? .118 + .050 * sqrt(k) + .035 * k - o * .5 : .118 + .045 * sqrt(k) + .150 * k * k + o * 1.6; }
float figura(vec2 s) {
  float d = length((s - vec2(-.004, .897)) * vec2(1.12, .88)) - .050;
  d = une(d, length((s - vec2(.014, .927)) * vec2(.9, 1.2)) - .032, .03);
  d = une(d, cap(s, vec2(0, .86), vec2(0, .79), .032, .056), .05);
  float izq = -borde(s.y, -1.), der = borde(s.y, 1.), ho = s.x * s.x, top = .800 - ho * 3.4 + .012 * exp(-pow((abs(s.x) - .07) * 22., 2.));
  float dob = .095 + .030 * sin(s.x * 31. + 1. + uT * .8) + .020 * sin(s.x * 67.) - .16 * max(s.x - .10, 0.), capa = max(max(izq - s.x, s.x - der), max(s.y - top, dob - s.y));
  d = une(d, capa, .035);
  d = min(d, min(cap(s, vec2(-.045, .30), vec2(-.066, .022), .044, .026), cap(s, vec2(.050, .30), vec2(.070, .022), .044, .026)));
  d = min(d, min(cap(s, vec2(-.066, .014), vec2(-.090, .008), .020, .014), cap(s, vec2(.070, .014), vec2(.096, .008), .020, .014)));
  return d * .85;
}
void main() {
  float px = 1. / uRes.x, a = uRes.y / uRes.x; vec2 p = vec2(gl_FragCoord.x * px - .5, gl_FragCoord.y * px);
  p.x += uGolpe * sin(uT * 90.) * .006; p.y += uGolpe * cos(uT * 77.) * .005;
  float alt = clamp(uR / 5., 0., 1.), sube = uAsc * uAsc * (3. - 2. * uAsc);
  vec3 ho = tono(0, uR), me = tono(1, uR), lu = tono(2, uR);
  float suelo = a * .185, esc = .335; vec2 C = vec2(0, a * .575 + sube * .015), v = p - C; float r = length(v), R = .335;
  float to = 0.; for (int i = 0; i < 6; i++) to += uPu[i]; to = min(to, 1.6);
  /* Cielo, luz y niebla */
  float ny = p.y / a; vec3 col = mix(me * .55, ho, smoothstep(.0, 1.05, abs(ny - .52) * 1.7));
  col += lu * exp(-r * 4.2) * (.10 + .20 * uDia + .22 * to + .7 * sube);
  float haz = exp(-abs(p.x) * (16. - 9. * sube)) * smoothstep(suelo, C.y + .1, p.y) * (.65 + .35 * ru(vec2(p.x * 26., uT * .25))); col += lu * haz * (.055 + .10 * uDia + .9 * sube);
  float ni = fb(vec2(p.x * 2.4 + uT * .018, p.y * 3.4 - uT * .012 - sube * 1.5)); col += me * (ni - .38) * .9;
  /* Estrellas: aparecen al ganar altura */
  float es = smoothstep(.28, .95, alt); if (es > 0.) { vec2 g = vec2(p.x, p.y - sube * .2) * 46., id = floor(g); float s = h2(id + 11.); vec2 o = vec2(h2(id + 3.), h2(id + 8.)) * .7 + .15; col += mix(lu, vec3(1), .6) * (1. - smoothstep(.0, .055 + .05 * h2(id), length(fract(g) - o))) * step(.80 - .22 * es, s) * es * (.55 + .45 * sin(uT * (.6 + s) + s * 50.)) * smoothstep(.3, .6, ny); }
  /* Paredes del abismo, que se hunden al ascender, con curvas de nivel */
  for (int j = 0; j < 3; j++) {
    float f = float(j), pr = 1. - f / 3., x = p.x * (1.6 + f * .9) + f * 7.3;
    float h = a * mix(.84 - f * .20, .30 - f * .055, smoothstep(0., .75, alt)) * pow(abs(p.x) * 2., 1.25 - .35 * f) + a * (.10 - f * .012) + (fb(vec2(x * 2.6, f * 5. + 1.)) - .35) * (.36 - f * .06) - sube * .10 * (f + 1.);
    float d = h - p.y; if (d > -px * 2.) {
      float m = smoothstep(-px, px, d), nie = exp(-d * (2.2 + f)); vec3 t = mix(ho * .55, me * (.75 * pr) + lu * .02, nie * pr);
      float cn = d * (24. + 10. * f) + fb(vec2(p.x * 7. + f * 3., p.y * 5.)) * 3.2, g = fwidth(cn), l = 1. - smoothstep(g * .4, g * 1.5, abs(fract(cn - .5) - .5));
      t += lu * l * exp(-d * 5.5) * (.10 + .16 * uDia + .15 * to) * exp(-r * 1.6) * 1.7; t += lu * exp(-d * 120.) * exp(-r * 2.) * (.35 + .5 * uDia + .4 * to);
      col = mix(col, t, m);
    }
  }
  /* Mar de nubes en los rangos altos */
  float nu = smoothstep(.62, .82, alt); if (nu > 0.) { float k = a * .235 + (fb(vec2(p.x * 3.2 + uT * .02, 4.)) - .4) * .20, d = k - p.y; col = mix(col, me * .8 + lu * (.10 + .55 * exp(-max(d, 0.) * 16.) * fb(vec2(p.x * 9. - uT * .03, p.y * 13.))), smoothstep(-.04, .05, d) * nu * .92); }
  /* El sello */
  float an = fract(atan(v.x, v.y) / TAU + 1.), sg = an * 6.; int i = int(min(floor(sg), 5.)); float fr = fract(sg), hue = .035, u = clamp((fr - hue) / (1. - 2. * hue), 0., 1.), den = step(hue, fr) * step(fr, 1. - hue);
  float m = uM[i], pu = uPu[i], lit = m >= .999 ? 1. : (m <= .001 ? 0. : smoothstep(m + .012, m - .012, u)), al = 0.; vec3 cm = uCol[i]; float dr = r - R - sube * .02, w = px * .95;
  if (abs(dr) < .075) {
    if (i == 0) { float n = 9., q = u * n, id = floor(q), h = mix(h1(id + 2.), h1(id + 3.), fract(q)) - .5; for (int j = 0; j < 5; j++) { float o = float(j) - 2.; al = max(al, linea(dr - o * .0095 - h * .032, w, px)); } }
    else if (i == 1) for (int j = 0; j < 5; j++) { float k = float(j); al = max(al, linea(dr - (k - 2.) * .0065 - (sin(u * 13. + uT * .8 + k * .8) * .010 + sin(u * 7. - uT * .5 + k * .5) * .007), w, px)); }
    else if (i == 2) for (int j = 0; j < 5; j++) { float k = float(j), q = u * (5. + k) - uT * (.35 + .12 * k) + k * .37; al = max(al, linea(dr - (k - 2.) * .0105, w * 1.15, px) * smoothstep(.0, .55, fract(q)) * step(fract(q), .86)); }
    else if (i == 3) { float n = 34., q = u * n, id = floor(q), x = (fract(q) - .5) / n / 6. * TAU * r, l = .012 + .024 * (.5 + .5 * sin(id * .9 + uT * 1.2)) + .008 * h1(id); al = linea(x, w, px) * (1. - smoothstep(l, l + px * 2., abs(dr))); }
    else if (i == 5) { float n = 15., q = u * n, id = floor(q), k = sin(id * .55 + uT * .7), x = (fract(q) - .5) / n / 6. * TAU * r - dr * k * .75; al = linea(x, w * 1.1, px) * (1. - smoothstep(.026, .026 + px * 2., abs(dr))); al = max(al, linea(dr + .029, w, px) * .7); }
    else { al = max(linea(dr - .014, w, px), max(linea(dr + .014, w, px), linea(dr, w * .8, px) * .6)); float n = 11., q = u * n, id = floor(q); vec2 o = vec2((fract(q) - .5) / n / 6. * TAU * r, dr - sin(uT * .9 + id * 1.7) * .008); al = max(al, 1. - smoothstep(.0042, .0042 + px * 1.5, length(o))); }
  }
  float gl = exp(-dr * dr * 900.) * smoothstep(-.02, .10, fr) * smoothstep(1.02, .90, fr); vec3 ap = mix(lu, vec3(.7, .75, .95), .5);
  col += (ap * al * .20 * (1. - lit) + cm * al * lit * 1.15 + mix(cm, vec3(1), .5) * al * pu) * den;
  col += cm * gl * (lit * (.17 + .05 * sin(uT * 1.6 + float(i))) + pu * .9) + cm * exp(-abs(dr) * 9.) * smoothstep(-.05, .2, fr) * smoothstep(1.05, .8, fr) * pu * .35;
  /* Anillos de rango: uno por cada rango alcanzado */
  for (int j = 0; j < 6; j++) { float k = float(j); if (k > floor(uR) + .01) break; float q = R + .066 + k * .0155, gi = an + uT * .004 * (mod(k, 2.) * 2. - 1.) * (1. + k * .3), n = 3. + k * 2.; col += lu * linea(r - q, px * .75, px) * (.10 + .34 * step(fract(gi * n), .34) + .3 * to); }
  if (uAsc > 0.) { float q = R + sube * .9; col += lu * exp(-abs(r - q) * 34.) * (1. - uAsc) * 1.2; }
  /* Promontorio */
  float hp = suelo - pow(abs(p.x) * 1.75, 1.35) * .52 - (fb(vec2(p.x * 9., 2.)) - .4) * .10 * smoothstep(.05, .22, abs(p.x)) - sube * .012, dp = hp - p.y;
  if (dp > -px * 2.) { float cn = dp * 40. + fb(p * 9.) * 3., g = fwidth(cn), l = 1. - smoothstep(g * .4, g * 1.5, abs(fract(cn - .5) - .5)); vec3 t = ho * .35 + lu * (exp(-dp * 130.) * (.55 + .6 * uDia + .5 * to) + l * exp(-dp * 11.) * (.10 + .15 * uDia)) * exp(-abs(p.x) * 3.2); col = mix(col, t, smoothstep(-px, px, dp)); }
  /* Estela de la figura: crece con el rango */
  vec2 s = (p - vec2(0, suelo - .006 + sube * .05)) / esc; float la = .30 + .13 * uR;
  for (int j = 0; j < 4; j++) { float k = float(j), x = s.x - .02; if (x > 0. && x < la && k <= 1. + uR * .7) { float q = x / la, y = .765 - k * .035 + sin(x * 8. - uT * 2.1 + k * .9) * .055 * q + q * (.05 + k * .055), gro = mix(.026, .002, q); float e = 1. - smoothstep(gro, gro + px / esc * 1.5, abs(s.y - y)); vec3 ct = mix(ho * .3, lu, .16 + .20 * q * uR); col = mix(col, ct + lu * .7 * linea(s.y - y - gro, px / esc, px / esc), e * (1. - q * q)); } }
  /* Figura a contraluz */
  float d = figura(s), pe = px / esc; float br = exp(-max(d, 0.) * (17. - 1.6 * uR)) * (.10 + .30 * uDia + .10 * uR / 5. + .5 * to + sube); col += lu * br * .75;
  if (d < pe * 2.) { float bo = exp(d * 78.); vec3 t = ho * .25 + lu * bo * (.55 + .7 * uDia + .6 * to) * (.45 + .55 * smoothstep(-.05, .95, s.y)); float nuc = exp(-length((s - vec2(0, .70)) * vec2(1., .8)) * 24.); t += mix(lu, vec3(1), .5) * nuc * (.15 + 1.1 * uDia + to); float kk = clamp((.80 - s.y) / .7, 0., 1.), pl = 0.; for (int j = 0; j < 5; j++) { float q = (float(j) - 2.) * .5, xx = q * mix(.07, borde(s.y, sign(q + .01)), kk) * .92 + sin(kk * 6. - uT * 1.6 + float(j)) * .010 * kk; pl = max(pl, linea(s.x - xx, pe * .6, pe) * smoothstep(.05, .35, kk) * (1. - .5 * abs(q))); } t += lu * pl * (.10 + .30 * uDia + .3 * to); col = mix(col, t, smoothstep(pe, -pe, d)); }
  col += lu * sube * sube * .25 * exp(-abs(p.x) * 3.);
  col *= 1. - .42 * pow(abs(p.x) * 1.75, 2.6); col = col / (1. + col * .22);
  vec3 fo = vec3(.020, .023, .043); col = mix(fo, col, smoothstep(0., a * .13, p.y));
  col += (h2(gl_FragCoord.xy + fract(uT) * 61.) - .5) * .014;
  sal = vec4(pow(max(col, 0.), vec3(.86)), 1.);
}`;
const VERT = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0, 1); }`;
export const COLORES = [[1, .40, .24], [.26, .86, .66], [.28, .62, 1], [.70, .46, 1], [.86, .94, 1], [1, .79, .34]];

const $ = s => document.querySelector(s), sinMov = matchMedia("(prefers-reduced-motion: reduce)");
export let nivelEfectos = "completos";
export const quieto = () => sinMov.matches || nivelEfectos === "minimos";
let c, gl, u, cuadro = 0, antes = 0, t = 40, hasta = 0, visible = true, escala = 1, lentos = 0, vivo = false;
const v = { m: [0, 0, 0, 0, 0, 0], pu: [0, 0, 0, 0, 0, 0], r: 0, dia: 0, asc: 0, golpe: 0 }, meta = { m: [0, 0, 0, 0, 0, 0], r: 0, dia: 0 }; let ascT = null;

export function preparar(lienzo) {
  c = lienzo; iniciar();
  c.addEventListener("webglcontextlost", e => { e.preventDefault(); vivo = false; cancelAnimationFrame(cuadro); cuadro = 0; });
  c.addEventListener("webglcontextrestored", () => { iniciar(); despertar(); });
  new ResizeObserver(() => despertar(500)).observe(c);
  new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; if (visible) despertar(); }, { rootMargin: "40px" }).observe(c);
  for (const e of ["pointerdown", "scroll", "keydown"]) addEventListener(e, () => despertar(), { passive: true, capture: true });
  document.addEventListener("visibilitychange", () => despertar());
}
function iniciar() {
  gl = c.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  c.classList.toggle("sin-gl", !gl); if (!gl) return;
  const s = (k, src) => { const x = gl.createShader(k); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, s(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, s(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { c.classList.add("sin-gl"); return; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  u = {}; for (const n of ["uRes", "uT", "uR", "uM", "uPu", "uDia", "uAsc", "uGolpe", "uCol"]) u[n] = gl.getUniformLocation(p, n);
  gl.uniform3fv(u.uCol, COLORES.flat()); vivo = true;
}
export function ajustarEfectos(n) { nivelEfectos = n; despertar(); }
/** m: progreso de cada misión (0 a 1) · r: rango con decimales (0 a 5,99) */
export function poner(x, ya) { Object.assign(meta, x); if (ya) { v.m = [...meta.m]; v.r = meta.r; v.dia = meta.dia; } despertar(); }
export function pulso(i, golpe = 0) { v.pu[i] = 1; if (!quieto()) v.golpe = Math.max(v.golpe, golpe); despertar(); }
/** Secuencia de ascenso: la columna de luz y el entorno que baja. */
export function ascender(s = 3.2) { if (quieto()) { for (let i = 0; i < 6; i++) v.pu[i] = 1; } else ascT = { t: 0, s }; despertar(s * 1000 + 4000); }
export const rendimiento = () => ({ escala, lentos, activo: !!cuadro });
/** Mantiene el movimiento un rato más. Sin uso, la escena se detiene. */
export function despertar(ms = nivelEfectos === "completos" ? 14000 : 5000) { hasta = Math.max(hasta, performance.now() + ms); if (vivo && !cuadro && !document.hidden && c.isConnected) { antes = performance.now(); cuadro = requestAnimationFrame(paso); } }
function paso(ahora) {
  cuadro = 0; if (!vivo || document.hidden || !c.isConnected) return;
  if (!visible && !ascT) return;
  const dt = (ahora - antes) / 1000, rapido = ascT || v.golpe > .01 || v.pu.some(x => x > .02);
  if (dt < (rapido ? .012 : .031)) { cuadro = requestAnimationFrame(paso); return; }
  antes = ahora; const s = Math.min(dt, .08), q = quieto(); if (!q) t += s;
  if (rapido || dt < .5) { if (dt > .045) lentos++; else lentos = Math.max(0, lentos - .25); if (lentos > 9 && escala > .5) { escala = Math.max(.5, escala - .17); lentos = 0; } }
  const k = q ? 1 : 1 - Math.exp(-s * 3.6); let lejos = false; const va = (a, b) => { if (Math.abs(b - a) > .002) lejos = true; else return b; return a + (b - a) * k; };
  for (let i = 0; i < 6; i++) { v.m[i] = va(v.m[i], meta.m[i]); v.pu[i] = Math.max(0, v.pu[i] - s / 1.25); }
  v.r = va(v.r, meta.r); v.dia = va(v.dia, meta.dia); v.golpe = v.golpe > .01 ? v.golpe * Math.exp(-s * 7) : 0;
  if (ascT) { ascT.t += s / ascT.s; v.asc = ascT.t >= 1 ? 0 : ascT.t < .72 ? ascT.t / .72 : 1 - (ascT.t - .72) / .28; if (ascT.t >= 1) ascT = null; }
  const e = Math.min(devicePixelRatio || 1, 2) * escala, W = Math.round(c.clientWidth * e), H = Math.round(c.clientHeight * e);
  if (W && H) {
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    gl.viewport(0, 0, W, H); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uT, t); gl.uniform1f(u.uR, v.r); gl.uniform1fv(u.uM, v.m); gl.uniform1fv(u.uPu, v.pu.map(x => x * x)); gl.uniform1f(u.uDia, v.dia); gl.uniform1f(u.uAsc, v.asc); gl.uniform1f(u.uGolpe, v.golpe); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (lejos || ascT || v.pu.some(x => x > 0) || (!q && ahora < hasta)) cuadro = requestAnimationFrame(paso);
}
