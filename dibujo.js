// Dibuja cualquier prenda en estilo plano y limpio, a partir de su tipo y su color.
// Opcional: una estampa (imagen) que se pone en el pecho.

const SOMBRA = "rgba(0,0,0,.12)";
const osc = (hex, k = 0.82) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * k));
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
};
const svg = (vb, cuerpo) => { const [, , w, h] = vb.split(" "); return `<svg viewBox="${vb}" width="${w * 4}" height="${h * 4}" xmlns="http://www.w3.org/2000/svg">${cuerpo}</svg>`; };
const estampaEn = (est, x, y, w, h) => est ? `<image href="${est}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>` : "";

const FORMAS = {
  remera: (c, est) => svg("0 0 150 125", `<path d="M50 5 Q75 18 100 5 L145 40 L128 60 L112 48 L112 122 L38 122 L38 48 L22 60 L5 40 Z" fill="${c}" stroke="${SOMBRA}"/><path d="M58 6 Q75 22 92 6" fill="none" stroke="${SOMBRA}" stroke-width="3"/>${estampaEn(est, 52, 30, 46, 56)}`),
  chomba: (c, est) => svg("0 0 150 125", `<path d="M50 5 Q75 18 100 5 L145 40 L128 60 L112 48 L112 122 L38 122 L38 48 L22 60 L5 40 Z" fill="${c}" stroke="${SOMBRA}"/><path d="M60 5 L75 22 L90 5 L84 3 L75 14 L66 3 Z" fill="${osc(c)}"/><line x1="75" y1="22" x2="75" y2="42" stroke="${osc(c, .7)}" stroke-width="2"/>${estampaEn(est, 85, 34, 16, 16)}`),
  camisa: (c, est) => svg("0 0 170 150", `<path d="M58 5 Q85 20 112 5 L140 18 L166 135 L146 140 L126 60 L126 146 L44 146 L44 60 L24 140 L4 135 L30 18 Z" fill="${c}" stroke="${SOMBRA}"/><path d="M68 4 L85 26 L102 4" fill="${osc(c)}"/><line x1="85" y1="26" x2="85" y2="146" stroke="${osc(c, .7)}" stroke-width="2"/>${[44, 66, 88, 110, 132].map(y => `<circle cx="85" cy="${y}" r="2" fill="${osc(c, .6)}"/>`).join("")}`),
  musculosa: (c, est) => svg("0 0 110 125", `<path d="M30 5 L42 5 Q55 30 68 5 L80 5 Q84 30 98 40 L98 122 L12 122 L12 40 Q26 30 30 5 Z" fill="${c}" stroke="${SOMBRA}"/>${estampaEn(est, 32, 46, 46, 50)}`),
  top: (c) => svg("0 0 110 80", `<path d="M28 4 L36 4 Q55 26 74 4 L82 4 Q86 24 98 30 L96 76 L14 76 L12 30 Q24 24 28 4 Z" fill="${c}" stroke="${SOMBRA}"/>`),
  body: (c) => svg("0 0 110 150", `<path d="M30 5 L42 5 Q55 30 68 5 L80 5 Q84 30 98 40 L96 110 L66 146 L44 146 L14 110 L12 40 Q26 30 30 5 Z" fill="${c}" stroke="${SOMBRA}"/>`),
  mangaLarga: (c, est, abierto) => svg("0 0 170 150", `<path d="M58 5 Q85 20 112 5 L140 18 L166 135 L146 140 L126 60 L126 146 L44 146 L44 60 L24 140 L4 135 L30 18 Z" fill="${c}" stroke="${SOMBRA}"/><path d="M62 6 Q85 26 108 6" fill="none" stroke="${osc(c)}" stroke-width="4"/>${abierto ? `<line x1="85" y1="16" x2="85" y2="146" stroke="${osc(c, .65)}" stroke-width="3"/>` : `<rect x="44" y="136" width="82" height="10" fill="${osc(c)}"/>${estampaEn(est, 62, 34, 46, 52)}`}`),
  tapado: (c) => svg("0 0 170 200", `<path d="M58 5 Q85 20 112 5 L140 18 L166 150 L146 154 L128 62 L134 196 L36 196 L42 62 L24 154 L4 150 L30 18 Z" fill="${c}" stroke="${SOMBRA}"/><line x1="85" y1="16" x2="85" y2="196" stroke="${osc(c, .7)}" stroke-width="3"/><path d="M62 6 L85 40 L108 6" fill="none" stroke="${osc(c)}" stroke-width="4"/>`),
  vestido: (c) => svg("0 0 140 200", `<path d="M46 5 L56 5 Q70 26 84 5 L94 5 Q96 30 104 44 L100 78 L136 196 L4 196 L40 78 L36 44 Q44 30 46 5 Z" fill="${c}" stroke="${SOMBRA}"/><path d="M40 78 L100 78" stroke="${osc(c)}" stroke-width="3"/>`),
  pantalonLargo: (c, est, ajustado) => svg("0 0 120 166", `<path d="M10 0 L110 0 L${ajustado ? 104 : 116} 160 L${ajustado ? 72 : 68} 160 L60 50 L${ajustado ? 48 : 52} 160 L${ajustado ? 16 : 4} 160 Z" fill="${c}" stroke="${SOMBRA}"/><rect x="10" y="0" width="100" height="10" fill="${SOMBRA}"/>`),
  corto: (c, largo) => svg(`0 0 120 ${largo + 6}`, `<path d="M10 0 L110 0 L116 ${largo} L68 ${largo} L60 ${Math.min(45, largo * .45)} L52 ${largo} L4 ${largo} Z" fill="${c}" stroke="${SOMBRA}"/><rect x="10" y="0" width="100" height="10" fill="${SOMBRA}"/>`),
  pollera: (c) => svg("0 0 130 100", `<path d="M30 0 L100 0 L126 96 L4 96 Z" fill="${c}" stroke="${SOMBRA}"/><rect x="30" y="0" width="70" height="9" fill="${osc(c)}"/>`),
  bikini: (c) => svg("0 0 120 50", `<path d="M6 4 L114 4 Q100 20 74 44 L46 44 Q20 20 6 4 Z" fill="${c}" stroke="${SOMBRA}"/>`),
  gorra: (c) => svg("0 0 80 42", `<path d="M10 30 Q12 4 40 4 Q66 4 68 28 Z" fill="${c}" stroke="${SOMBRA}"/><path d="M60 26 Q78 26 78 34 L58 33 Z" fill="${osc(c)}"/>`),
  gorro: (c) => svg("0 0 80 60", `<circle cx="40" cy="8" r="7" fill="${osc(c)}"/><path d="M12 48 Q12 12 40 12 Q68 12 68 48 Z" fill="${c}"/><rect x="10" y="44" width="60" height="14" rx="4" fill="${osc(c)}"/>`),
  sombrero: (c) => svg("0 0 120 50", `<ellipse cx="60" cy="40" rx="56" ry="9" fill="${osc(c)}"/><path d="M34 40 Q34 6 60 6 Q86 6 86 40 Z" fill="${c}"/><rect x="34" y="30" width="52" height="7" fill="${osc(c, .6)}"/>`),
  pasamontanas: (c) => svg("0 0 80 70", `<path d="M10 66 Q6 8 40 8 Q74 8 70 66 Z" fill="${c}" stroke="${SOMBRA}"/><rect x="22" y="28" width="36" height="14" rx="7" fill="${osc(c, .55)}"/><path d="M14 58 H66" stroke="${osc(c)}" stroke-width="3"/>`),
  cuellito: (c) => svg("0 0 100 50", `<path d="M12 8 Q50 20 88 8 L92 40 Q50 52 8 40 Z" fill="${c}" stroke="${SOMBRA}"/><path d="M12 8 Q50 20 88 8" fill="none" stroke="${osc(c)}" stroke-width="4"/><path d="M10 24 Q50 36 90 24" fill="none" stroke="${osc(c)}" stroke-width="2"/>`),
  vincha: (c) => svg("0 0 100 50", `<path d="M8 46 Q8 6 50 6 Q92 6 92 46" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`),
  zapatilla: (c) => svg("0 0 120 46", `<path d="M4 30 Q6 12 24 10 L40 8 Q50 22 70 24 L100 26 Q116 28 116 38 L116 42 L4 42 Z" fill="${c}" stroke="rgba(0,0,0,.18)"/><rect x="4" y="38" width="112" height="6" rx="2" fill="#ddd"/>`),
  zapato: (c) => svg("0 0 120 40", `<path d="M4 26 Q8 12 30 12 L60 14 Q80 18 100 20 Q116 22 116 32 L116 36 L4 36 Z" fill="${c}" stroke="rgba(0,0,0,.18)"/><rect x="4" y="33" width="112" height="5" fill="${osc(c, .5)}"/>`),
  ojota: (c) => svg("0 0 120 30", `<ellipse cx="60" cy="20" rx="56" ry="8" fill="${c}"/><path d="M40 18 Q60 0 80 18" fill="none" stroke="${osc(c, .5)}" stroke-width="4"/>`),
  pantufla: (c) => svg("0 0 120 44", `<path d="M8 38 Q6 16 36 14 Q60 12 84 22 Q114 26 112 38 Q110 42 100 42 H16 Q8 42 8 38Z" fill="${c}"/><path d="M8 38 Q6 16 36 14 Q52 13 66 16 Q48 30 52 42 H16 Q8 42 8 38Z" fill="${osc(c, .85)}"/><path d="M12 41 H108" stroke="${osc(c, .5)}" stroke-width="4" stroke-linecap="round"/>`),
  sandalia: (c) => svg("0 0 120 34", `<ellipse cx="60" cy="26" rx="56" ry="7" fill="${osc(c)}"/><path d="M30 24 Q40 6 54 24 M66 24 Q80 6 94 24" fill="none" stroke="${c}" stroke-width="5"/>`),
  bota: (c, alta) => svg("0 0 120 90", `<path d="M14 ${alta ? 2 : 24} L52 ${alta ? 2 : 24} L54 56 L100 62 Q116 66 116 76 L116 84 L8 84 Z" fill="${c}" stroke="rgba(0,0,0,.18)"/><rect x="8" y="80" width="108" height="7" fill="${osc(c, .45)}"/>`),
  taco: (c) => svg("0 0 120 70", `<path d="M10 20 Q30 14 46 40 L104 54 Q116 56 116 64 L60 64 L22 40 L20 66 L12 66 Z" fill="${c}" stroke="rgba(0,0,0,.18)"/>`),
};

const FORMA_DE = {
  remera: c => FORMAS.remera(...c), top: c => FORMAS.top(...c), blusa: c => FORMAS.remera(...c), chomba: c => FORMAS.chomba(...c),
  camisa: c => FORMAS.camisa(...c), musculosa: c => FORMAS.musculosa(...c), body: c => FORMAS.body(...c), vestido: c => FORMAS.vestido(...c),
  buzo: c => FORMAS.mangaLarga(c[0], c[1], false), sweater: c => FORMAS.mangaLarga(c[0], c[1], false),
  cardigan: c => FORMAS.mangaLarga(c[0], c[1], true), campera: c => FORMAS.mangaLarga(c[0], c[1], true),
  camperon: c => FORMAS.mangaLarga(c[0], c[1], true), tapado: c => FORMAS.tapado(...c), piloto: c => FORMAS.tapado(...c), saco: c => FORMAS.mangaLarga(c[0], c[1], true), montgomery: c => FORMAS.tapado(...c),
  jean: c => FORMAS.pantalonLargo(c[0], c[1], false), pantalon: c => FORMAS.pantalonLargo(c[0], c[1], false),
  jogging: c => FORMAS.pantalonLargo(c[0], c[1], false), calzas: c => FORMAS.pantalonLargo(c[0], c[1], true),
  short: c => FORMAS.corto(c[0], 70), bermuda: c => FORMAS.corto(c[0], 95), malla: c => FORMAS.corto(c[0], 60),
  pollera: c => FORMAS.pollera(c[0]), bikini: c => FORMAS.bikini(c[0]),
  gorra: c => FORMAS.gorra(c[0]), gorro: c => FORMAS.gorro(c[0]), sombrero: c => FORMAS.sombrero(c[0]), vincha: c => FORMAS.vincha(c[0]), pasamontanas: c => FORMAS.pasamontanas(c[0]), cuellito: c => FORMAS.cuellito(c[0]),
  zapatillas: c => FORMAS.zapatilla(c[0]), zapatos: c => FORMAS.zapato(c[0]), chatitas: c => FORMAS.zapato(c[0]),
  ojotas: c => FORMAS.ojota(c[0]), sandalias: c => FORMAS.sandalia(c[0]), pantuflas: c => FORMAS.pantufla(c[0]),
  borcegos: c => FORMAS.bota(c[0], false), botas: c => FORMAS.bota(c[0], true), tacos: c => FORMAS.taco(c[0]),
};

export function dibujar(tipo, color = "#cccccc", estampa = null) {
  const f = FORMA_DE[tipo] || FORMA_DE.remera;
  return f([color, estampa]);
}

// ---------- Colores por nombre (para la carga por descripción) ----------
export const COLORES = {
  "blanco": "#f7f7f5", "blanca": "#f7f7f5", "crema": "#efe6d6", "beige": "#d9c7a7", "arena": "#d6c3a0", "hueso": "#ece6da",
  "negro": "#232323", "negra": "#232323", "gris oscuro": "#4a4d52", "gris claro": "#c9ccd0", "gris": "#9ea3a8", "plateado": "#c0c4c8",
  "azul marino": "#1d3b6e", "azul francia": "#2a52be", "azul": "#2f5fb3", "celeste": "#8ec5ea", "turquesa": "#2bb5b0", "jean": "#5b7fb0", "denim": "#5b7fb0",
  "verde oliva": "#6b7a3a", "verde militar": "#59633a", "verde agua": "#9fdcc4", "verde": "#3a9a4a", "lima": "#9bd34a",
  "rojo": "#c0392b", "roja": "#c0392b", "bordo": "#6d1f2b", "bordó": "#6d1f2b", "vino": "#6d1f2b", "rosa": "#f2a7c3", "rosado": "#f2a7c3", "rosada": "#f2a7c3", "fucsia": "#d6247a",
  "naranja": "#ef7f2d", "coral": "#ff6f61", "amarillo": "#f4c62f", "amarilla": "#f4c62f", "mostaza": "#c9a227", "dorado": "#c9a227",
  "violeta": "#7b4fb8", "lila": "#b9a3e3", "morado": "#6a3d9a", "marron": "#6e4a2e", "marrón": "#6e4a2e", "camel": "#b5834f", "chocolate": "#4e3222", "suela": "#9a6b3f",
};

// Lee una descripción como "remera azul marino lisa" y devuelve tipo y color.
export function leerDescripcion(texto, tipos) {
  const t = " " + texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "") + " ";
  const sinTilde = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  let tipo = null;
  for (const [id, nombre] of tipos) {
    const n = sinTilde(nombre.toLowerCase());
    if (t.includes(" " + n + " ") || t.includes(" " + n + "s ") || t.includes(" " + n + "es ")) { tipo = id; break; }
  }
  let color = null, largo = 0;
  for (const [nombre, hex] of Object.entries(COLORES)) {
    const n = sinTilde(nombre);
    if (t.includes(" " + n + " ") && n.length > largo) { color = hex; largo = n.length; }
  }
  return { tipo, color };
}

// ---------- Foto -> dibujo ----------
// Saca de una foto ya recortada el color principal de la prenda y, si tiene,
// el estampado del pecho (sin el fondo de tela, para pegarlo sobre el dibujo).
const lum = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b + 1;
const aHex = c => "#" + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");

export function analizarFoto(lienzo) {
  const w = lienzo.width, h = lienzo.height;
  const px = lienzo.getContext("2d").getImageData(0, 0, w, h).data;
  // 1. Color principal: el "balde" de color más frecuente entre los píxeles opacos.
  const baldes = new Map();
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    const i = (y * w + x) * 4;
    if (px[i + 3] < 200) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    const k = (px[i] >> 4) << 8 | (px[i + 1] >> 4) << 4 | px[i + 2] >> 4;
    const b = baldes.get(k) || [0, 0, 0, 0];
    b[0] += px[i]; b[1] += px[i + 1]; b[2] += px[i + 2]; b[3]++;
    baldes.set(k, b);
  }
  let mejor = null;
  for (const b of baldes.values()) if (!mejor || b[3] > mejor[3]) mejor = b;
  if (!mejor) return { color: "#cccccc", estampa: null };
  const base = [mejor[0] / mejor[3], mejor[1] / mejor[3], mejor[2] / mejor[3]];
  const lb = lum(...base);
  // Distancia que ignora las arrugas: compara contra el color base aclarado u oscurecido.
  const dist = i => {
    const k = Math.max(0.6, Math.min(1.4, lum(px[i], px[i + 1], px[i + 2]) / lb));
    return Math.hypot(px[i] - base[0] * k, px[i + 1] - base[1] * k, px[i + 2] - base[2] * k);
  };
  // 2. Estampa: píxeles bien distintos del color base en la zona del pecho.
  const bw = x1 - x0, bh = y1 - y0;
  const zx0 = x0 + bw * 0.28 | 0, zx1 = x0 + bw * 0.72 | 0, zy0 = y0 + bh * 0.18 | 0, zy1 = y0 + bh * 0.72 | 0;
  let n = 0, total = 0, ex0 = w, ey0 = h, ex1 = 0, ey1 = 0;
  for (let y = zy0; y < zy1; y++) for (let x = zx0; x < zx1; x++) {
    const i = (y * w + x) * 4;
    if (px[i + 3] < 200) continue;
    total++;
    if (dist(i) < 70) continue;
    n++;
    if (x < ex0) ex0 = x; if (x > ex1) ex1 = x; if (y < ey0) ey0 = y; if (y > ey1) ey1 = y;
  }
  let estampa = null;
  if (total && n / total > 0.02 && ex1 - ex0 > 8 && ey1 - ey0 > 8) {
    const pad = 4;
    ex0 = Math.max(0, ex0 - pad); ey0 = Math.max(0, ey0 - pad); ex1 = Math.min(w - 1, ex1 + pad); ey1 = Math.min(h - 1, ey1 + pad);
    const cw = ex1 - ex0 + 1, ch = ey1 - ey0 + 1, esc = Math.min(1, 320 / Math.max(cw, ch));
    const c = document.createElement("canvas"); c.width = cw; c.height = ch;
    const cx = c.getContext("2d"), datos = cx.createImageData(cw, ch), d = datos.data;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const i = ((y + ey0) * w + x + ex0) * 4, o = (y * cw + x) * 4;
      const dd = dist(i);
      d[o] = px[i]; d[o + 1] = px[i + 1]; d[o + 2] = px[i + 2];
      d[o + 3] = px[i + 3] < 200 ? 0 : dd < 45 ? 0 : dd < 70 ? (dd - 45) * 10 : 255;
    }
    cx.putImageData(datos, 0, 0);
    const f = document.createElement("canvas"); f.width = Math.round(cw * esc); f.height = Math.round(ch * esc);
    f.getContext("2d").drawImage(c, 0, 0, f.width, f.height);
    estampa = f.toDataURL("image/png");
  }
  return { color: aHex(base), estampa };
}

// ---------- Foto -> dibujo con su propia forma ----------
// Toma la prenda ya recortada y la pinta en pocos colores planos (como un dibujo),
// juntando los tonos que son el mismo color con más o menos luz (arrugas, sombras).
export function formaPlana(origen, colores = 8) {
  const k = Math.min(1, 640 / Math.max(origen.width, origen.height));
  const w = Math.round(origen.width * k), h = Math.round(origen.height * k);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const cx = c.getContext("2d"); cx.drawImage(origen, 0, 0, w, h);
  const img = cx.getImageData(0, 0, w, h), px = img.data, n = w * h;
  // 1. Suavizado 3x3 para que el ruido de la foto no genere manchitas.
  const sv = new Float32Array(n * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, t = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const i = (yy * w + xx) * 4; if (px[i + 3] < 128) continue;
      r += px[i]; g += px[i + 1]; b += px[i + 2]; t++;
    }
    const o = (y * w + x) * 3; if (t) { sv[o] = r / t; sv[o + 1] = g / t; sv[o + 2] = b / t; }
  }
  const opaco = i => px[i * 4 + 3] >= 128;
  // 2. k-means con pocos colores.
  const muestras = []; for (let i = 0; i < n; i += 3) if (opaco(i)) muestras.push(i);
  if (!muestras.length) return c;
  // Arranque "lo más distinto posible": así no se pierden detalles chicos de otro color (logos, estampas).
  const at = i => [sv[i * 3], sv[i * 3 + 1], sv[i * 3 + 2]];
  let cen = [at(muestras[muestras.length >> 1])];
  const dmin = muestras.map(i => { const v = at(i); return (v[0] - cen[0][0]) ** 2 + (v[1] - cen[0][1]) ** 2 + (v[2] - cen[0][2]) ** 2; });
  while (cen.length < colores) {
    let m = 0; for (let q = 1; q < dmin.length; q++) if (dmin[q] > dmin[m]) m = q;
    if (dmin[m] < 900) break;
    const v = at(muestras[m]); cen.push(v);
    for (let q = 0; q < dmin.length; q++) { const w = at(muestras[q]); dmin[q] = Math.min(dmin[q], (w[0] - v[0]) ** 2 + (w[1] - v[1]) ** 2 + (w[2] - v[2]) ** 2); }
  }
  const cerca = o => { let m = 0, md = 1e9; for (let j = 0; j < cen.length; j++) { const d = (sv[o] - cen[j][0]) ** 2 + (sv[o + 1] - cen[j][1]) ** 2 + (sv[o + 2] - cen[j][2]) ** 2; if (d < md) { md = d; m = j; } } return m; };
  for (let it = 0; it < 8; it++) {
    const s = cen.map(() => [0, 0, 0, 0]);
    for (const i of muestras) { const j = cerca(i * 3); s[j][0] += sv[i * 3]; s[j][1] += sv[i * 3 + 1]; s[j][2] += sv[i * 3 + 2]; s[j][3]++; }
    cen = cen.map((v, j) => s[j][3] ? [s[j][0] / s[j][3], s[j][1] / s[j][3], s[j][2] / s[j][3]] : v);
  }
  // 3. Etiquetar cada píxel y juntar tonos del mismo color (misma "tinta", distinta luz).
  const et = new Int16Array(n).fill(-1), cuenta = cen.map(() => 0);
  for (let i = 0; i < n; i++) if (opaco(i)) { et[i] = cerca(i * 3); cuenta[et[i]]++; }
  const raiz = cen.map((_, j) => j), buscar = j => raiz[j] === j ? j : (raiz[j] = buscar(raiz[j]));
  const L = v => 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2] + 1;
  for (let a = 0; a < cen.length; a++) for (let b = a + 1; b < cen.length; b++) {
    const [o, p] = L(cen[a]) > L(cen[b]) ? [cen[a], cen[b]] : [cen[b], cen[a]];
    const r = L(p) / L(o); if (r < 0.55) continue;
    const d = Math.hypot(o[0] * r - p[0], o[1] * r - p[1], o[2] * r - p[2]);
    if (d < 22) { const ra = buscar(a), rb = buscar(b); if (ra !== rb) cuenta[ra] >= cuenta[rb] ? (raiz[rb] = ra, cuenta[ra] += cuenta[rb]) : (raiz[ra] = rb, cuenta[rb] += cuenta[ra]); }
  }
  for (let i = 0; i < n; i++) if (et[i] >= 0) et[i] = buscar(et[i]);
  // 4. Filtro de moda (2 pasadas) para bordes limpios entre zonas de color.
  for (let paso = 0; paso < 2; paso++) {
    const nuevo = et.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (et[i] < 0) continue;
      const v = new Map();
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const yy = y + dy, xx = x + dx; if (yy < 0 || xx < 0 || yy >= h || xx >= w) continue;
        const e = et[yy * w + xx]; if (e >= 0) v.set(e, (v.get(e) || 0) + 1);
      }
      let mejor = et[i], mv = 0; for (const [e, q] of v) if (q > mv) { mv = q; mejor = e; }
      nuevo[i] = mejor;
    }
    et.set(nuevo);
  }
  // Color final de cada grupo: promedio de sus píxeles.
  const suma = cen.map(() => [0, 0, 0, 0]);
  for (let i = 0; i < n; i++) if (et[i] >= 0) { const s = suma[et[i]]; s[0] += sv[i * 3]; s[1] += sv[i * 3 + 1]; s[2] += sv[i * 3 + 2]; s[3]++; }
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    if (et[i] < 0) { px[o + 3] = 0; continue; }
    const s = suma[et[i]]; px[o] = s[0] / s[3]; px[o + 1] = s[1] / s[3]; px[o + 2] = s[2] / s[3]; px[o + 3] = 255;
  }
  cx.putImageData(img, 0, 0);
  return c;
}

// ¿La foto quedó sin recortar? (casi todo opaco = no se pudo separar del fondo)
export function sinRecortar(lienzo) {
  const d = lienzo.getContext("2d").getImageData(0, 0, lienzo.width, lienzo.height).data;
  let op = 0, n = 0; for (let i = 3; i < d.length; i += 40) { n++; if (d[i] > 128) op++; }
  return op / n > 0.9;
}
// El centro de la foto (para sacar el color de la prenda cuando no hay recorte)
export function centro(lienzo) {
  const c = document.createElement("canvas"), w = lienzo.width, h = lienzo.height;
  c.width = Math.round(w * 0.4); c.height = Math.round(h * 0.4);
  c.getContext("2d").drawImage(lienzo, w * 0.3, h * 0.3, c.width, c.height, 0, 0, c.width, c.height);
  return c;
}
