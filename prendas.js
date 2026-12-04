// Prendas propias: se guardan en el celu (IndexedDB), nunca se suben a internet.

export const TIPOS = [
  // [tipo, nombre, slot, grupo, perfil]  perfil: "h" hombre, "m" mujer, "a" ambos
  ["gorra", "Gorra", "cabeza", null, "a"],
  ["gorro", "Gorro", "cabeza", null, "a"],
  ["sombrero", "Sombrero", "cabeza", null, "a"],
  ["pasamontanas", "Pasamontañas", "cabeza", null, "a"],
  ["cuellito", "Cuellito", "cabeza", null, "a"],
  ["vincha", "Vincha", "cabeza", null, "m"],
  ["remera", "Remera", "torso", "remeras", "a"],
  ["musculosa", "Musculosa", "torso", "remeras", "a"],
  ["top", "Top", "torso", "remeras", "m"],
  ["blusa", "Blusa", "torso", "remeras", "m"],
  ["camisa", "Camisa", "torso", "remeras", "a"],
  ["chomba", "Chomba", "torso", "remeras", "h"],
  ["body", "Body", "torso", "remeras", "m"],
  ["vestido", "Vestido", "torso", "remeras", "m"],
  ["buzo", "Buzo", "torso", "abrigos", "a"],
  ["sweater", "Sweater", "torso", "abrigos", "a"],
  ["cardigan", "Cárdigan", "torso", "abrigos", "m"],
  ["campera", "Campera", "torso", "abrigos", "a"],
  ["camperon", "Camperón", "torso", "abrigos", "a"],
  ["tapado", "Tapado", "torso", "abrigos", "m"],
  ["piloto", "Piloto", "torso", "abrigos", "a"],
  ["saco", "Saco", "torso", "abrigos", "a"],
  ["montgomery", "Montgomery", "torso", "abrigos", "a"],
  ["short", "Short", "piernas", "verano", "a"],
  ["bermuda", "Bermuda", "piernas", "verano", "h"],
  ["pollera", "Pollera", "piernas", "verano", "m"],
  ["malla", "Malla", "piernas", "verano", "h"],
  ["bikini", "Bikini", "piernas", "verano", "m"],
  ["jean", "Jean", "piernas", "invierno", "a"],
  ["pantalon", "Pantalón", "piernas", "invierno", "a"],
  ["jogging", "Jogging", "piernas", "invierno", "a"],
  ["calzas", "Calzas", "piernas", "invierno", "m"],
  ["zapatillas", "Zapatillas", "calzado", null, "a"],
  ["ojotas", "Ojotas", "calzado", null, "a"],
  ["sandalias", "Sandalias", "calzado", null, "a"],
  ["pantuflas", "Pantuflas", "calzado", null, "a"],
  ["borcegos", "Borcegos", "calzado", null, "a"],
  ["botas", "Botas", "calzado", null, "m"],
  ["zapatos", "Zapatos", "calzado", null, "a"],
  ["chatitas", "Chatitas", "calzado", null, "m"],
  ["tacos", "Tacos", "calzado", null, "m"],
  ["reloj", "Reloj", "accesorio", null, "a"],
  ["mochila", "Mochila", "accesorio", null, "a"],
  ["rinonera", "Riñonera", "accesorio", null, "a"],
  ["bolso", "Bolso", "accesorio", null, "a"],
  ["cartera", "Cartera", "accesorio", null, "a"],
  ["bufanda", "Bufanda", "accesorio", null, "a"],
  ["guantes", "Guantes", "accesorio", null, "a"],
  ["anteojos", "Anteojos de sol", "accesorio", null, "a"],
  ["cinturon", "Cinturón", "accesorio", null, "a"],
];
// Prendas que cubren torso y piernas a la vez
export const COMPLETAS = ["vestido"];
export const tipoInfo = t => TIPOS.find(x => x[0] === t);

// ---------- Base de datos ----------
let _db;
function db() {
  return _db ||= new Promise((ok, mal) => {
    const r = indexedDB.open("placard", 2);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains("prendas")) d.createObjectStore("prendas", { keyPath: "id" });
      if (!d.objectStoreNames.contains("ajustes")) d.createObjectStore("ajustes");
    };
    r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
  });
}
async function tx(modo, fn, almacen = "prendas") {
  const d = await db();
  return new Promise((ok, mal) => {
    const t = d.transaction(almacen, modo), st = t.objectStore(almacen);
    const req = fn(st);
    t.oncomplete = () => ok(req && req.result); t.onerror = () => mal(t.error);
  });
}
// Los préstamos se guardan aparte (liviano e instantáneo): reescribir la prenda con sus fotos es lento en el iPhone.
const PRES = "placard-prestamos";
const leerPres = () => { try { return JSON.parse(localStorage.getItem(PRES) || "{}"); } catch (e) { return {}; } };
export function guardarPrestamo(p) {
  const o = leerPres(); o[p.id] = { prestada: !!p.prestada, aQuien: p.aQuien || "", desde: p.prestadaDesde || null, sucia: !!p.sucia, perdida: !!p.perdida, suciaDesde: p.sucia ? (p.suciaDesde || Date.now()) : null };
  p.suciaDesde = o[p.id].suciaDesde || undefined;
  localStorage.setItem(PRES, JSON.stringify(o));
}
export const listar = async () => {
  const o = leerPres(), todas = (await tx("readonly", s => s.getAll())) || [];
  for (const p of todas) { const x = o[p.id]; if (x) { p.prestada = x.prestada; p.sucia = !!x.sucia; p.perdida = !!x.perdida; p.suciaDesde = x.sucia ? (x.suciaDesde || undefined) : undefined; p.noDisponible = !!(x.prestada || x.sucia || x.perdida); p.aQuien = x.aQuien; p.prestadaDesde = x.desde || undefined; } }
  return todas.sort((a, b) => a.creada - b.creada);
};
export const guardar = p => tx("readwrite", s => s.put(p));
export const borrar = id => tx("readwrite", s => s.delete(id));
export const leerAjuste = clave => tx("readonly", s => s.get(clave), "ajustes");
export const guardarAjuste = (clave, valor) => tx("readwrite", s => s.put(valor, clave), "ajustes");

// ---------- Imágenes ----------
export async function cargarImagen(file, maximo = 800) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch (e) { // algunos formatos pegados (HEIC/TIFF) solo los decodifica <img>
    bmp = new Image(); bmp.src = URL.createObjectURL(file); await bmp.decode();
  }
  const k = Math.min(1, maximo / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}

// Borra el fondo liso: "inunda" desde los bordes todos los píxeles parecidos al color del fondo.
// tolerancia: 0..100. Devuelve un canvas nuevo con transparencia, recortado a la prenda.
// Si la foto ya viene sin fondo (por ejemplo, recortada con el iPhone), la respeta.
export function yaSinFondo(c) {
  const d = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;
  let t = 0; for (let i = 3; i < d.length; i += 16) if (d[i] < 20) t++;
  return t / (d.length / 16) > 0.05;
}

export function borrarFondo(origen, tolerancia = 30) {
  const w = origen.width, h = origen.height;
  const ctx = origen.getContext("2d", { willReadFrequently: true });
  const src = ctx.getImageData(0, 0, w, h).data;
  if (yaSinFondo(origen)) tolerancia = 0;
  // Color de fondo: promedio de los bordes
  let r = 0, g = 0, b = 0, n = 0;
  const muestra = i => { r += src[i]; g += src[i + 1]; b += src[i + 2]; n++; };
  for (let x = 0; x < w; x += 4) { muestra(x * 4); muestra(((h - 1) * w + x) * 4); }
  for (let y = 0; y < h; y += 4) { muestra(y * w * 4); muestra((y * w + w - 1) * 4); }
  r /= n; g /= n; b /= n;
  const lim = (tolerancia / 100) * 160, lim2 = lim * lim;
  const dist2 = i => (src[i] - r) ** 2 + (src[i + 1] - g) ** 2 + (src[i + 2] - b) ** 2;
  const fondo = new Uint8Array(w * h), cola = new Int32Array(w * h);
  let ini = 0, fin = 0;
  const empujar = p => { if (!fondo[p] && (src[p * 4 + 3] < 20 || dist2(p * 4) < lim2)) { fondo[p] = 1; cola[fin++] = p; } };
  for (let x = 0; x < w; x++) { empujar(x); empujar((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { empujar(y * w); empujar(y * w + w - 1); }
  while (ini < fin) {
    const p = cola[ini++], x = p % w, y = (p - x) / w;
    if (x > 0) empujar(p - 1); if (x < w - 1) empujar(p + 1);
    if (y > 0) empujar(p - w); if (y < h - 1) empujar(p + w);
  }
  // Alfa con borde suave (promedio 3x3) y recorte al contenido
  const out = new ImageData(w, h), o = out.data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x;
    let s = 0, c = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h) { s += fondo[yy * w + xx]; c++; }
    }
    const a = Math.min(src[p * 4 + 3], Math.round(255 * (1 - s / c)));
    o[p * 4] = src[p * 4]; o[p * 4 + 1] = src[p * 4 + 1]; o[p * 4 + 2] = src[p * 4 + 2]; o[p * 4 + 3] = a;
    if (a > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  const res = document.createElement("canvas");
  if (x1 < 0) { res.width = w; res.height = h; res.getContext("2d").putImageData(out, 0, 0); return res; }
  res.width = x1 - x0 + 1; res.height = y1 - y0 + 1;
  res.getContext("2d").putImageData(out, -x0, -y0);
  return res;
}

// Las fotos se guardan en WebP (mucho más liviano que PNG, conserva la transparencia). Si el celu no lo soporta, queda PNG.
export const aBlob = canvas => new Promise(ok => canvas.toBlob(ok, "image/webp", 0.85));
// La silueta ("forma") son colores lisos: ahí PNG pesa poco y no se ensucia.
export const aBlobPng = canvas => new Promise(ok => canvas.toBlob(ok, "image/png"));

// Recomprime una imagen guardada: la achica a "maximo" px y la pasa a WebP. Devuelve null si no mejora.
export async function aligerarBlob(blob, maximo = 800) {
  if (!blob) return null;
  let c;
  try { c = await cargarImagen(blob, maximo); } catch (e) { return null; }
  const nuevo = await aBlob(c);
  c.width = c.height = 0;
  return nuevo && nuevo.size > 0 && nuevo.size < blob.size ? nuevo : null;
}

// Botón "Aligerar mis fotos": reemplaza cada foto solo si la nueva se pudo hacer y pesa menos.
export async function aligerar(progreso = () => {}) {
  const todas = await listar(), ahorro = { b: 0, n: 0 };
  let i = 0;
  for (const p of todas) {
    progreso(++i, todas.length);
    let cambio = false;
    for (const k of ["frente", "espalda"]) {
      const n = await aligerarBlob(p[k]);
      if (n) { ahorro.b += p[k].size - n.size; p[k] = n; cambio = true; }
    }
    if (cambio) { await guardar(p); ahorro.n++; }
  }
  for (const o of JSON.parse(localStorage.getItem("placard-outfits") || "[]")) {
    const b = await leerAjuste("ia-" + o.id).catch(() => null), n = await aligerarBlob(b, 1024);
    if (n) { ahorro.b += b.size - n.size; await guardarAjuste("ia-" + o.id, n); }
  }
  return ahorro;
}

// ---------- Copia de seguridad ----------
const aBase64 = blob => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
const deBase64 = async url => (await fetch(url)).blob();
const CLAVES_LS = ["placard-medidas", "placard-estado", "placard-indice", "placard-outfits", "placard-perfil", "placard-nombre", "placard-estilos", "placard-colores", "placard-usos", "placard-valija", "placard-tema", "placard-iaFondo", "placard-guia-subir", "placard-fondoIA", "placard-cajon", "placard-accLook", "placard-deseosPlacard"];

// Formato nuevo (.placard): una cabecera de texto y después las fotos tal cual, sin pasarlas a base64 (~25% menos).
const MAGIA = "PLACARD3\n";
export async function exportar() {
  const fotos = [], ref = b => { if (!b) return null; fotos.push(b); return fotos.length - 1; };
  const prendas = [];
  for (const p of await listar()) prendas.push({ ...p, frente: ref(p.frente), espalda: ref(p.espalda), forma: ref(p.forma) });
  const miFoto = await leerAjuste("miFoto");
  const ls = Object.fromEntries(CLAVES_LS.map(k => [k, localStorage.getItem(k)]));
  const ia = {};
  for (const o of JSON.parse(localStorage.getItem("placard-outfits") || "[]")) {
    const b = await leerAjuste("ia-" + o.id).catch(() => null);
    if (b) ia[o.id] = ref(b);
  }
  const cab = { app: "placard", version: 3, fecha: new Date().toISOString(), prendas, miFoto: ref(miFoto), ia, ls, fotos: fotos.map(b => ({ n: b.size, t: b.type })) };
  const bytes = new TextEncoder().encode(JSON.stringify(cab));
  const largo = new Uint8Array(4); new DataView(largo.buffer).setUint32(0, bytes.length);
  return new Blob([MAGIA, largo, bytes, ...fotos], { type: "application/octet-stream" });
}

export async function importar(file) {
  const inicio = await file.slice(0, MAGIA.length).text();
  if (inicio !== MAGIA) return importarViejo(file);
  const largo = new DataView(await file.slice(MAGIA.length, MAGIA.length + 4).arrayBuffer()).getUint32(0);
  let pos = MAGIA.length + 4;
  const cab = JSON.parse(await file.slice(pos, pos + largo).text()); pos += largo;
  if (cab.app !== "placard") throw new Error("ese archivo no es una copia de Placard");
  const offs = []; for (const f of cab.fotos) { offs.push(pos); pos += f.n; }
  const foto = i => i == null ? null : file.slice(offs[i], offs[i] + cab.fotos[i].n, cab.fotos[i].t);
  for (const p of cab.prendas) await guardar({ ...p, frente: foto(p.frente), espalda: foto(p.espalda), forma: foto(p.forma) });
  if (cab.miFoto != null) await guardarAjuste("miFoto", foto(cab.miFoto));
  for (const [id, i] of Object.entries(cab.ia || {})) await guardarAjuste("ia-" + id, foto(i));
  for (const [k, v] of Object.entries(cab.ls || {})) if (v != null) localStorage.setItem(k, v);
  return cab.prendas.length;
}

// Copias viejas (.json con fotos en base64): se siguen pudiendo recuperar.
async function importarViejo(file) {
  const datos = JSON.parse(await file.text());
  if (datos.app !== "placard") throw new Error("ese archivo no es una copia de Placard");
  for (const p of datos.prendas) await guardar({ ...p, frente: p.frente ? await deBase64(p.frente) : null, espalda: p.espalda ? await deBase64(p.espalda) : null , forma: p.forma ? await deBase64(p.forma) : null });
  if (datos.miFoto) await guardarAjuste("miFoto", await deBase64(datos.miFoto));
  for (const [id, url] of Object.entries(datos.ia || {})) await guardarAjuste("ia-" + id, await deBase64(url));
  for (const [k, v] of Object.entries(datos.ls || {})) if (v != null) localStorage.setItem(k, v);
  return datos.prendas.length;
}
