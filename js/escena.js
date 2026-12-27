/* ESCENA. Un ser de luz y su mundo, dibujados en dos dimensiones por la gráfica: ninguna imagen.
   - El ser nace encogido y apagado, y se perfecciona con el nivel: se yergue, se abre, flota y suma trazos, halo y pétalos.
   - El mundo cambia cada día: color, relieve, astro y fenómeno. Con el nivel gana luz y riqueza.
   - Cada día completo enciende una estrella que ya no se apaga.
   - El sello tiene seis arcos, uno por misión, cada uno con su propio trazo.
   Para cuidar la batería se mueve mientras se usa y unos segundos más; después queda en reposo.
   Si el móvil no llega, baja la resolución sola. */
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT, uR, uM[6], uPu[6], uDia, uAsc, uGolpe; uniform vec3 uCol[6], uPal[3]; uniform float uE, uN, uSt, uFe[5]; uniform vec4 uAs;
out vec4 sal;
const float TAU = 6.2831853;
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p) { return ru(p) * .5 + ru(p * 2.03 + 7.1) * .25 + ru(p * 4.1 + 3.7) * .125; }
float linea(float d, float w, float px) { return 1. - smoothstep(w - px * .5, w + px, abs(d)); }
float cap(vec2 p, vec2 a, vec2 b, float r0, float r1) { vec2 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(r0, r1, h); }
float une(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
/* El ser, de un metro de alto en su propio espacio. uE va de 0 (semilla) a 1 (perfecto) */
float figura(vec2 s, float e, float ab, float in_) {
  float y = s.y, vai = sin(y * 7. - uT * 1.3) * .022 * smoothstep(.55, .0, y); s.x -= vai;
  float hy = .905 - .075 * in_, ax = abs(s.x);
  vec2 q = s - vec2(.030 * in_, hy); float d = length(q * vec2(1. + .30 * smoothstep(.02, -.07, q.y), .76)) - .050;
  d = une(d, cap(s, vec2(.018 * in_, hy - .03), vec2(0, .77), .017, .027), .035);
  float w = .052 + .070 * smoothstep(.55, .745, y) + .018 * exp(-pow((y - .44) / .085, 2.)); w *= .10 + .90 * pow(smoothstep(-.06, .46, y), .85); w = mix(w, .128 * sqrt(max(0., 1. - pow((y - .47) / .40, 2.))) + .006, in_);
  float hb = .795 - .040 * in_ - ax * ax * 3.2 - ax * .13; float to = max((ax - w) * .92, max(y - hb, .015 - y));
  d = une(d, to, .040);
  vec2 m = vec2(ax, y), A = vec2(.100, .748 - .04 * in_), B = mix(vec2(.175, .600), vec2(.250, .560), ab), C = mix(vec2(.020, .610), vec2(.385, .800), ab), o = A; float br = 9.;
  for (int i = 1; i <= 7; i++) { float k = float(i) / 7.; vec2 n = mix(mix(A, B, k), mix(B, C, k), k); br = min(br, cap(m, o, n, mix(.025, .003, pow(k - 1. / 7., 1.4)), mix(.025, .003, pow(k, 1.4)))); o = n; }
  br += in_ * .02;
  return une(d, br, .045);
}
void main() {
  float px = 1. / uRes.x, a = uRes.y / uRes.x; vec2 p = vec2(gl_FragCoord.x * px - .5, gl_FragCoord.y * px);
  p.x += uGolpe * sin(uT * 90.) * .006; p.y += uGolpe * cos(uT * 77.) * .005;
  float alt = clamp(uR / 5., 0., 1.), sube = uAsc * uAsc * (3. - 2. * uAsc);
  vec3 ho = uPal[0], me = uPal[1], lu = uPal[2];
  float suelo = a * .185, esc = mix(.35, .60, uE); vec2 C = vec2(0, a * .575 + sube * .015), v = p - C; float r = length(v), R = .335;
  float to = 0.; for (int i = 0; i < 6; i++) to += uPu[i]; to = min(to, 1.6);
  /* Cielo, luz y niebla */
  float ny = p.y / a; vec3 col = mix(me * .55, ho, smoothstep(.0, 1.05, abs(ny - .52) * 1.7));
  col += lu * exp(-r * 4.2) * (.10 + .20 * uDia + .22 * to + .7 * sube);
  float haz = exp(-abs(p.x) * (16. - 9. * sube)) * smoothstep(suelo, C.y + .1, p.y) * (.65 + .35 * ru(vec2(p.x * 26., uT * .25))); col += lu * haz * (.055 + .10 * uDia + .9 * sube);
  float ni = fb(vec2(p.x * 2.4 + uT * .018, p.y * 3.4 - uT * .012 - sube * 1.5)); col += me * (ni - .38) * .9;
  col += lu * exp(-max(p.y - a * .30, 0.) * mix(7., 3.2, uDia)) * (.03 + .26 * uDia * uDia) * (.6 + .4 * uE);   // amanece con lo cumplido hoy
  /* El astro del día */
  vec2 g0 = p - uAs.xy * vec2(1., a); float ra = uAs.z, da = length(g0) - ra, fa = uAs.w; vec2 so = vec2(cos(fa * TAU), sin(fa * TAU)) * ra * .55;
  col += lu * exp(-max(da, 0.) * 16.) * (.10 + .16 * uE);
  if (da < px * 2.) { float som = smoothstep(-.02, .05, length(g0 - so) - ra * .92), cn = (g0.y + fb(g0 * 14.) * .05) * 90., l = 1. - smoothstep(.05, .30, abs(fract(cn) - .5)); col = mix(col, me * .8 + lu * (.16 + .62 * som + .20 * l * (.3 + som)) * (.55 + .45 * uE), smoothstep(px, -px, da)); }
  if (fa > .55) { vec2 k = mat2(.94, .34, -.34, .94) * g0; float an2 = length(k * vec2(1., 3.6)) - ra * 1.75; if (!(da < 0. && k.y > 0.)) col += lu * (linea(an2, px * 2., px * 2.) + .6 * linea(an2 - ra * .20, px * 1.5, px * 2.)) * .45; }
  /* Fenómeno del día: aurora, lluvia de luz, rayos, nebulosa o constelación de ondas */
  float ri = .45 + .75 * uE, alto = smoothstep(.35, .75, ny);
  if (uFe[0] > .01) { float f = 0.; for (int j = 0; j < 3; j++) { float k = float(j), yy = a * (.70 + .10 * k) + sin(p.x * (5. + k * 2.) + uN + uT * .16 + k * 2.) * .10 + sin(p.x * 13. - uT * .2 + k) * .02, e = p.y - yy; f += smoothstep(-.012, .012, e) * exp(-max(e, 0.) * 8.) * (.45 + .55 * ru(vec2(p.x * 42. + k * 9., uT * .5))); } col += mix(lu, lu.gbr, .55) * f * .24 * ri * uFe[0]; }
  if (uFe[1] > .01) { float f = 0.; for (int j = 0; j < 2; j++) { float k = float(j); vec2 q = vec2(p.x + p.y * .28, p.y * .9) * (15. + 9. * k); float id = floor(q.x), z = h1(id + k * 31.), fy = fract(q.y * .11 + uT * (.05 + .09 * z) + z * 7.); f += (1. - smoothstep(.02, .10, abs(fract(q.x) - .5))) * smoothstep(.0, .5, .5 - fy) * step(.45, z) * (.8 - .3 * k); } col += mix(lu, vec3(1), .4) * f * .34 * ri * uFe[1] * smoothstep(.22, .6, ny); }
  if (uFe[2] > .01) { vec2 q = p - vec2(uAs.x, a * 1.04); float an3 = atan(q.x, -q.y), f = ru(vec2(an3 * 9. + uN, uT * .10)) * ru(vec2(an3 * 23., uT * .16 + 4.)); col += lu * f * exp(-length(q) * .9) * .95 * ri * uFe[2]; }
  if (uFe[3] > .01) { vec2 q = p * 3. + vec2(uN * 1.7, uT * .02); float f = fb(q + fb(q * 1.6) * 1.8), k = fb(q * 2.4 + 9.); col += (mix(lu, lu.brg, .6) * pow(f, 2.2) * 1.5 + lu * pow(k, 5.) * 2.) * .75 * ri * uFe[3] * alto; }
  if (uFe[4] > .01) { float f = 0.; for (int j = 0; j < 7; j++) { float k = float(j), y0 = a * (.60 + k * .055) + sin(p.x * (4. + k * .4) + uT * (.18 + k * .02) + uN * 2. + k * .5) * (.018 + .010 * k); f += linea(p.y - y0, px * .8, px) * (1. - k * .10); } col += lu * f * .30 * ri * uFe[4]; }
  /* Una estrella por cada día completo: no se apagan */
  { vec2 q = vec2((p.x + .5) * 19., (a - p.y) / (a * .62) * 20.), id = floor(q); if (id.y >= 0. && id.y < 20.) { float n = mod((id.y * 19. + id.x) * 147. + 61., 380.); if (n < uSt) { vec2 o = vec2(h2(id + 3.), h2(id + 8.)) * .7 + .15, k = fract(q) - o; k.y *= a * .62 / 20. * 19.; float l = length(k), ult = step(uSt - 1.5, n), tm = .045 + .05 * h2(id + 5.) + .05 * ult; col += mix(lu, vec3(1), .65) * ((1. - smoothstep(tm * .5, tm, l)) + exp(-l * 9.) * (.18 + .6 * ult) + ult * exp(-min(abs(k.x), abs(k.y)) * 60.) * exp(-l * 6.)) * (.65 + .35 * sin(uT * (.6 + h2(id)) + n)); } } }
  /* Paredes del abismo, que se hunden al ascender, con curvas de nivel */
  for (int j = 0; j < 3; j++) {
    float f = float(j), pr = 1. - f / 3., x = p.x * (1.6 + f * .9 + .7 * sin(uN * 1.9)) + f * 7.3 + uN * .83;
    float h = a * mix(.84 - f * .20, .30 - f * .055, smoothstep(0., .75, alt)) * pow(abs(p.x) * 2., 1.25 - .35 * f) + a * (.10 - f * .012) + (fb(vec2(x * 2.6, f * 5. + 1.)) - .35) * (.36 - f * .06) * (1. + .45 * sin(uN * 2.7)) - sube * .10 * (f + 1.);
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
  float hp = suelo - pow(abs(p.x) * 1.75, 1.35) * .52 - (fb(vec2(p.x * 9. + uN * 2.1, 2.)) - .4) * .10 * smoothstep(.05, .22, abs(p.x)) - sube * .012, dp = hp - p.y;
  if (dp > -px * 2.) { float cn = dp * 40. + fb(p * 9.) * 3., g = fwidth(cn), l = 1. - smoothstep(g * .4, g * 1.5, abs(fract(cn - .5) - .5)); vec3 t = ho * .35 + lu * (exp(-dp * 130.) * (.55 + .6 * uDia + .5 * to) + l * exp(-dp * 11.) * (.10 + .15 * uDia)) * exp(-abs(p.x) * 3.2); col = mix(col, t, smoothstep(-px, px, dp)); }
  /* El ser de luz */
  float in_ = 1. - smoothstep(.02, .42, uE), ab = smoothstep(.22, .92, uE), pe = px / esc; vec2 s = (p - vec2(0, suelo - .012 + .10 * uE * uE + sube * .06 + sin(uT * .9) * .006 * uE)) / esc;
  vec3 cla = mix(lu, vec3(1), .35 + .45 * uE); vec2 pc = s - vec2(0, .665 - .03 * in_); float rc = length(pc), ac = atan(pc.x, pc.y);
  if (rc < 1.1) {
    /* Pétalos de luz: uno más por cada etapa */
    for (int j = 0; j < 5; j++) { float k = float(j), ap2 = smoothstep(.16 + k * .16, .30 + k * .16, uE); if (ap2 <= 0.) break; float n = 2. + k * .5, re = (.30 + .085 * k) * (.52 + .48 * pow(abs(cos(ac * n + uT * .05 * (mod(k, 2.) * 2. - 1.))), .55)) * ap2, z = rc - re, gz = max(fwidth(z), pe); if (gz < .2) col += lu * (1. - smoothstep(gz * .5, gz * 1.8, abs(z))) * (.42 - .05 * k) * ap2; col += lu * exp(-abs(z) * 22.) * .035 * ap2; }
    /* Halo */
    float ha = smoothstep(.40, .62, uE); if (ha > 0.) { vec2 q = s - vec2(0, .905); float l = length(q), aa = atan(q.x, q.y); col += cla * (linea(l - .118, pe * 1.1, pe) + smoothstep(.72, .95, uE) * linea(l - .150, pe * .7, pe) * step(.5, fract(aa * 24. / TAU))) * .85 * ha + lu * exp(-abs(l - .118) * 26.) * .20 * ha; }
  }
  if (abs(s.x) < .75 && s.y > -.2 && s.y < 1.3) {
    float d = figura(s, uE, ab, in_), cola = smoothstep(.02, .42, s.y), vida = .46 + .32 * uE + .33 * uDia + .5 * to;
    /* Aura: contornos que lo envuelven; aparece uno nuevo cada pocos niveles */
    if (d > 0.) { float nA = 1. + 7. * uE, z = d / .030 + sin(uT * .8) * .15, id = floor(z + .5), g = max(fwidth(z), .02); if (id >= 1. && id <= nA) col += lu * (1. - smoothstep(g * .4, g * 1.5, abs(z - id))) * clamp(nA - id + 1., 0., 1.) * exp(-id * .34) * .55 * vida * smoothstep(.10, .42, s.y); }
    col += lu * exp(-max(d, 0.) * (24. - 13. * uE)) * (.12 + .55 * vida) * (.4 + .6 * cola) * .62;
    if (d < pe * 2.) {
      float z = -d / .0125, g = max(fwidth(z), .02), l = 1. - smoothstep(g * .45, g * 1.5, abs(fract(z - uT * .12) - .5)), x0 = s.x - sin(s.y * 7. - uT * 1.3) * .022 * smoothstep(.55, .0, s.y);
      float fl = 0.; float nf = 3. + floor(6. * uE); for (int j = 0; j < 9; j++) { float k = float(j); if (k >= nf) break; float q = (k + .5) / nf * 2. - 1., an4 = .012 + .085 * smoothstep(-.05, .50, s.y); fl = max(fl, linea(x0 - q * an4 - sin(s.y * 16. - uT * 2. + k * 1.7) * .006, pe * .45, pe) * (.55 + .45 * sin(s.y * 22. - uT * 3. + k * 2.4))); }
      vec3 b = mix(ho * .30 + me * .35 + lu * .05, lu * .62 + vec3(.10), uE * uE * .85) + lu * (l * (.16 + .34 * uE) * (.4 + vida) + fl * smoothstep(.80, .55, s.y) * (.20 + .40 * vida)) + cla * exp(d * 95.) * (.38 + .75 * vida);
      /* La semilla aún tiene grietas de sombra; el ser perfecto, ninguna */
      float gr2 = smoothstep(.48, .60, fb(s * 9. + 3.) / .875 + .10) * in_; b *= 1. - .6 * gr2;
      col = mix(col, b, smoothstep(pe, -pe, d) * mix(.30, 1., cola) * mix(.58, 1., smoothstep(0., .5, uE)));
    }
    /* El núcleo */
    col += cla * (exp(-rc * (34. - 16. * uE)) * (.45 + .85 * uDia * (1. - .35 * uE) + to) + exp(-min(abs(pc.x), abs(pc.y)) * 90.) * exp(-rc * (15. - 6. * uE)) * (.25 + .7 * uDia) * (.3 + uE));
  }
  /* Filamentos: el alma que asciende por la cola */
  for (int j = 0; j < 6; j++) { float k = float(j); if (k >= 1. + 5. * uE) break; float q = clamp(1. - s.y / .5, 0., 1.4), x = sin(s.y * (8. + k) - uT * (1.1 + k * .13) + k * 1.9) * (.03 + .13 * q * (.5 + uE)); if (s.y > -.12 && s.y < .46) col += lu * linea(s.x - x, pe * .5, pe) * smoothstep(-.12, .1, s.y) * smoothstep(.46, .3, s.y) * .38 * (.5 + uDia); }
  col += lu * sube * sube * .25 * exp(-abs(p.x) * 3.);
  col *= 1. - .36 * pow(abs(p.x) * 1.75, 2.6); col = col / (1. + col * .22);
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
const v = { m: [0, 0, 0, 0, 0, 0], pu: [0, 0, 0, 0, 0, 0], r: 0, dia: 0, e: 0, n: 0, st: 0, asc: 0, golpe: 0 }, meta = { m: [0, 0, 0, 0, 0, 0], r: 0, dia: 0, e: 0, n: 0, st: 0 }; let ascT = null;

/* Paleta por rango (cielo, media, luz), que gira un poco cada día y se aclara con el nivel */
const PAL = [[[.014, .019, .055], [.040, .013, .014], [.010, .030, .048], [.026, .014, .050], [.034, .026, .070], [.020, .026, .056]], [[.065, .100, .270], [.200, .052, .034], [.045, .150, .215], [.140, .070, .270], [.270, .130, .260], [.130, .165, .290]], [[.38, .53, 1], [1, .43, .20], [.52, .86, 1], [.70, .48, 1], [1, .70, .46], [1, .93, .76]]];
const az = (n, k) => { const f = x => { const s = Math.sin(x * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(n), q = n - i; return f(i) * (1 - q) + f(i + 1) * q; };
function girar([r, g, b], a) { const c = Math.cos(a), s = Math.sin(a), k = (1 - c) / 3, w = Math.sqrt(1 / 3) * s, m = (x, y, z) => Math.max(.004, x * (c + k) + y * (k - w) + z * (k + w)); return [m(r, g, b), m(g, b, r), m(b, r, g)]; }
/** Color de un día: consecutivos claramente distintos, siempre dentro de la familia de su rango. */
export function paleta(r, n, e) { const i = Math.min(5, Math.floor(r)), j = Math.min(5, i + 1), q = Math.max(0, r % 1 - .55) / .45, tri = Math.abs(((n * .382) % 1 + 1) % 1 * 2 - 1) * 2 - 1, a = tri * [.6, .30, .5, .62, .5, .45][i] - (i === 1 ? .14 : 0), cl = [.9 + .9 * e, .9 + .75 * e, 1]; return PAL.map((p, k) => girar(p[i].map((x, z) => x + (p[j][z] - x) * (r < 5 ? q : 0)), a).map(x => x * cl[k])); }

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
  u = {}; for (const n of ["uRes", "uT", "uR", "uM", "uPu", "uDia", "uAsc", "uGolpe", "uCol", "uPal", "uE", "uN", "uSt", "uFe", "uAs"]) u[n] = gl.getUniformLocation(p, n);
  gl.uniform3fv(u.uCol, COLORES.flat()); vivo = true;
}
export function ajustarEfectos(n) { nivelEfectos = n; despertar(); }
/** m: progreso de cada misión · r: rango con decimales · dia: parte cumplida hoy · e: evolución del ser (0 a 1) · n: número de día · st: estrellas */
export function poner(x, ya) { Object.assign(meta, x); if (ya) { v.m = [...meta.m]; for (const k of ["r", "dia", "e", "n", "st"]) v[k] = meta[k]; } despertar(); }
export function pulso(i, golpe = 0) { v.pu[i] = 1; if (!quieto()) v.golpe = Math.max(v.golpe, golpe); despertar(); }
/** Secuencia de ascenso: la columna de luz y el entorno que baja. */
export function ascender(s = 3.2) { if (quieto()) { for (let i = 0; i < 6; i++) v.pu[i] = 1; } else ascT = { t: 0, s }; despertar(s * 1000 + 4000); }
/** Altura del pecho del ser dentro del lienzo, en píxeles. */
export const corazon = () => c.clientHeight * .815 - c.clientWidth * (-.012 + .10 * v.e * v.e + .665 * (.35 + .25 * v.e));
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
  v.r = va(v.r, meta.r); v.dia = va(v.dia, meta.dia); v.e = va(v.e, meta.e); v.st = meta.st; { const kk = q ? 1 : 1 - Math.exp(-s * 1.5); if (Math.abs(meta.n - v.n) > .003) { v.n += (meta.n - v.n) * kk; lejos = true; } else v.n = meta.n; } v.golpe = v.golpe > .01 ? v.golpe * Math.exp(-s * 7) : 0;
  if (ascT) { ascT.t += s / ascT.s; v.asc = ascT.t >= 1 ? 0 : ascT.t < .72 ? ascT.t / .72 : 1 - (ascT.t - .72) / .28; if (ascT.t >= 1) ascT = null; }
  const e = Math.min(devicePixelRatio || 1, 2) * escala, W = Math.round(c.clientWidth * e), H = Math.round(c.clientHeight * e);
  if (W && H) {
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    gl.viewport(0, 0, W, H); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uT, t); gl.uniform1f(u.uR, v.r); gl.uniform1fv(u.uM, v.m); gl.uniform1fv(u.uPu, v.pu.map(x => x * x)); gl.uniform1f(u.uDia, v.dia); gl.uniform1f(u.uAsc, v.asc); gl.uniform1f(u.uGolpe, v.golpe); gl.uniform3fv(u.uPal, paleta(v.r, v.n, v.e).flat()); gl.uniform1f(u.uE, v.e); gl.uniform1f(u.uN, v.n); gl.uniform1f(u.uSt, v.st);
    gl.uniform1fv(u.uFe, [0, 1, 2, 3, 4].map(i => { const d = Math.abs(((v.n % 5) + 5) % 5 - i); return Math.max(0, 1 - Math.min(d, 5 - d)); })); const lx = az(v.n, 1); gl.uniform4f(u.uAs, (lx - .5) * .86, .62 + .22 * az(v.n, 2), .045 + .13 * az(v.n, 3) ** 1.6, az(v.n, 4)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (lejos || ascT || v.pu.some(x => x > 0) || (!q && ahora < hasta)) cuadro = requestAnimationFrame(paso);
}
