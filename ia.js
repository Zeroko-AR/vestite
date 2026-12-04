// Prueba con IA, versión gratis: arma una imagen con tu foto + las prendas del outfit
// y la manda con el menú Compartir a la app de Gemini, junto con el texto para pegar.

function cargar(blob) { return createImageBitmap(blob); }

export async function armarLamina(fotoYo, prendas) {
  const yo = await cargar(fotoYo);
  const imgs = [];
  for (const p of prendas) imgs.push({ p, img: await cargar(p.frente) });
  const H = 1400, margen = 40, anchoYo = Math.round(yo.width * (H - 2 * margen) / yo.height);
  const anchoRopa = 700;
  const c = document.createElement("canvas");
  c.width = margen * 3 + anchoYo + anchoRopa; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(yo, margen, margen, anchoYo, H - 2 * margen);
  // prendas apiladas de arriba a abajo, cada una en su celda
  const celda = (H - 2 * margen) / Math.max(1, imgs.length);
  imgs.forEach(({ img }, i) => {
    const k = Math.min((anchoRopa - 20) / img.width, (celda - 20) / img.height);
    const w = img.width * k, h = img.height * k;
    const x0 = margen * 2 + anchoYo + (anchoRopa - w) / 2, y0 = margen + i * celda + (celda - h) / 2;
    x.drawImage(img, x0, y0, w, h);
  });
  return new Promise(ok => c.toBlob(ok, "image/jpeg", 0.92));
}

// Lámina con el pedido escrito arriba (para pegar en la app de Gemini: con la imagen sola ya entiende qué hacer)
export async function laminaConPedido(lamina, prendas = [], fondo = "", soloFondo = false) {
  const im = await createImageBitmap(lamina);
  const nombres = prendas.map(p => p.nombre).filter(Boolean);
  const texto = soloFondo
    ? `Cambiá SOLO el fondo de esta foto. ${FONDOS[fondo] || FONDOS[""]} No cambies a la persona: misma cara, cuerpo, pose y exactamente la misma ropa. Foto realista, formato vertical.`
    : "Generá una foto realista de esta persona (la de la izquierda), de cuerpo entero y de frente, usando exactamente las prendas de la derecha (mismos colores, estampados, logos y marcas)." + (nombres.length ? ` Prendas: ${nombres.join(", ")}.` : "") + ` Mantené su cara, cuerpo y pose. ${FONDOS[fondo] || FONDOS[""]}`;
  const c = document.createElement("canvas"), W = im.width, fs = Math.round(W / 34), lh = Math.round(fs * 1.3);
  const x = c.getContext("2d"); x.font = `600 ${fs}px system-ui, sans-serif`;
  const lineas = []; let l = "";
  for (const w of texto.split(" ")) { const t = l ? l + " " + w : w; if (x.measureText(t).width > W - fs * 2) { lineas.push(l); l = w; } else l = t; }
  lineas.push(l);
  const banda = lineas.length * lh + fs * 1.6;
  c.width = W; c.height = im.height + banda;
  x.fillStyle = "#fff7d6"; x.fillRect(0, 0, W, banda); x.fillStyle = "#fff"; x.fillRect(0, banda, W, im.height);
  x.font = `600 ${fs}px system-ui, sans-serif`; x.fillStyle = "#1c2a4a"; x.textBaseline = "top";
  lineas.forEach((t, i) => x.fillText(t, fs, fs * 0.8 + i * lh));
  x.drawImage(im, 0, banda);
  return new Promise(ok => c.toBlob(ok, "image/png"));
}

export function textoPedido(prendas) {
  const lista = prendas.map(p => `- ${p.nombre}`).join("\n");
  return `En esta imagen, a la izquierda estoy yo y a la derecha hay prendas de ropa:
${lista}

Generá una foto realista mía, de cuerpo entero y de frente, usando exactamente esas prendas (mismos colores, estampados y detalles).
Mantené mi cara, mi cuerpo, mis proporciones y mi pose. Fondo blanco liso, luz de estudio suave.`;
}

export async function compartir(lamina, texto) {
  try { await navigator.clipboard.writeText(texto); } catch (e) { /* se puede copiar a mano */ }
  const archivo = new File([lamina], "probar-outfit.jpg", { type: "image/jpeg" });
  if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
    await navigator.share({ files: [archivo] });
    return "compartido";
  }
  // Sin menú Compartir (por ejemplo en compu): descargar la imagen
  const a = document.createElement("a"); a.href = URL.createObjectURL(archivo); a.download = archivo.name; a.click();
  return "descargado";
}

// Prueba automática gratis con un modelo abierto de Hugging Face (IDM-VTON).
// Ojo: arriba y abajo en dos pasos; gorras y calzado no los soportan los modelos gratis. Tienen cola y límite diario.
const GRADIO = "https://cdn.jsdelivr.net/npm/@gradio/client/dist/index.min.js";
async function sobreBlanco(blob) {
  const img = await createImageBitmap(blob);
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0);
  return new Promise(ok => c.toBlob(ok, "image/jpeg", 0.92));
}
// Modelos gratis, en orden. Si uno falla (caído, sin cupo, error), pasa al siguiente.
const SERVICIOS = [
  { nombre: "IDM-VTON", espacio: "yisol/IDM-VTON", ruta: "/tryon",
    datos: (yo, prenda, nombre, hf) => ({ dict: { background: hf(yo), layers: [], composite: null }, garm_img: hf(prenda),
      garment_des: nombre, is_checked: true, is_checked_crop: true, denoise_steps: 30, seed: 42 }) },
  { nombre: "IDM-VTON (copia)", espacio: "Nymbo/Virtual-Try-On", ruta: "/tryon",
    datos: (yo, prenda, nombre, hf) => ({ dict: { background: hf(yo), layers: [], composite: null }, garm_img: hf(prenda),
      garment_des: nombre, is_checked: true, is_checked_crop: true, denoise_steps: 30, seed: 42 }) },
  { nombre: "Clothes Changer", espacio: "frogleo/AI-Clothes-Changer", ruta: "/infer",
    datos: (yo, prenda, nombre, hf) => ({ person: hf(yo), garment: hf(prenda), denoise_steps: 30, seed: 42 }) },
];
const urlDeResultado = d => { const x = Array.isArray(d) ? d[0] : d; return typeof x === "string" ? x : x && (x.url || (x.image && x.image.url)); };

async function unServicio(sv, yo, prenda, nombre, alEstado) {
  const { Client, handle_file } = await import(GRADIO);
  alEstado(`Probando con ${sv.nombre}…`);
  const hf = localStorage.getItem("placard-hfClave");
  const app = await Client.connect(sv.espacio, hf ? { hf_token: hf } : undefined);
  const job = app.submit(sv.ruta, sv.datos(yo, prenda, nombre, handle_file));
  for await (const ev of job) {
    if (ev.type === "status") {
      if (ev.stage === "error") throw new Error(ev.message || "error del servicio");
      if (ev.queue && ev.position != null) alEstado(`${sv.nombre}: en cola, puesto ${ev.position + 1}…`);
    }
    if (ev.type === "data") { const u = urlDeResultado(ev.data); if (u) return u; throw new Error("respuesta sin imagen"); }
  }
  throw new Error("no llegó ninguna imagen");
}

// Para la parte de abajo (pantalón, short, pollera): modelos que aceptan "lower body".
const ABAJO = [
  { nombre: "CatVTON", espacio: "zhengchong/CatVTON", ruta: "/submit_function",
    datos: (yo, prenda, nombre, hf) => [{ background: hf(yo), layers: [], composite: null }, hf(prenda), "lower", 50, 2.5, 42, "result only"] },
  { nombre: "OOTDiffusion", espacio: "levihsu/OOTDiffusion", ruta: "/process_dc",
    datos: (yo, prenda, nombre, hf) => [hf(yo), hf(prenda), "Lower-body", 1, 20, 2, -1] },
];
async function cadena(lista, yo, ropa, nombre, alEstado, fallas) {
  for (const sv of lista) {
    try { return { url: await unServicio(sv, yo, ropa, nombre, alEstado), servicio: sv.nombre }; }
    catch (e) { fallas.push(`${sv.nombre}: ${e.message || e}`); }
  }
  return null;
}
// Primero te pone la prenda de arriba; si hay pantalón/short con foto, después lo pone sobre ese resultado.
export async function probarHF(fotoYo, prenda, alEstado = () => {}, abajo = null) {
  const fallas = [];
  const paso = (n, t) => abajo ? `Paso ${n} de 2 · ${t}` : t;
  const arriba = await cadena(SERVICIOS, fotoYo, await sobreBlanco(prenda.frente), prenda.nombre, t => alEstado(paso(1, t)), fallas);
  if (!arriba) throw new Error("todos los servicios gratis fallaron (" + fallas.join(" · ") + ")");
  if (!abajo) return arriba;
  try {
    const yo2 = await (await fetch(arriba.url)).blob();
    const r = await cadena(ABAJO, yo2, await sobreBlanco(abajo.frente), abajo.nombre, t => alEstado(paso(2, t)), fallas);
    if (r) return { url: r.url, servicio: arriba.servicio + " + " + r.servicio };
  } catch (e) { fallas.push(String(e.message || e)); }
  return { ...arriba, faltoAbajo: true };
}

// ---------- Gemini adentro de la app, gratis vía Puter (cada usuario usa su cuenta gratis de Puter) ----------
const PUTER = "https://js.puter.com/v2/";
// Del más barato al menos barato. Saqué Nano Banana 2 (gemini-3.1-flash-image): gasta casi el doble del cupo por look.
const MODELOS_PUTER = ["google/gemini-3.1-flash-lite-image", "google/gemini-2.5-flash-image"];
let puterListo = null;
const FONDOS = {
  "": "Fondo blanco liso, luz de estudio suave.",
  calle: "Fondo: una calle de ciudad de día, como foto de street style, con luz natural.",
  playa: "Fondo: una playa con arena y mar, de día, con luz de sol natural.",
  "montaña": "Fondo: un paisaje de montaña al aire libre, con luz natural.",
  parque: "Fondo: un parque verde con árboles, de día, con luz natural.",
  fiesta: "Fondo: un salón de fiesta de noche, con luces cálidas desenfocadas."
};
function cargarPuter() {
  if (!puterListo) puterListo = new Promise((ok, mal) => {
    if (window.puter) return ok(window.puter);
    const s = document.createElement("script"); s.src = PUTER;
    s.onload = () => ok(window.puter); s.onerror = () => { puterListo = null; mal(new Error("No se pudo cargar Puter (¿sin internet?)")); };
    document.head.appendChild(s);
  });
  return puterListo;
}
export async function puterConectado() {
  try { const p = await cargarPuter(); return p.auth.isSignedIn(); } catch (e) { return false; }
}
// Tiene que llamarse desde un toque del usuario (abre la ventana de Puter)
export async function conectarPuter() {
  const p = await cargarPuter();
  if (!p.auth.isSignedIn()) await p.auth.signIn();
  return p.auth.isSignedIn();
}
async function aJpeg(blob, max = 1400) {
  const img = await createImageBitmap(blob), k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, "image/jpeg", 0.9));
}
function textoLook(prendas, fondo) {
  const lista = prendas.map((pr, i) => `- Imagen ${i + 2}: ${pr.nombre}`).join("\n");
  return `La imagen 1 es una foto mía de cuerpo entero. Las otras imágenes son prendas de ropa:
${lista}

Generá una foto realista mía, de cuerpo entero y de frente, vistiendo exactamente esas prendas (mismos colores, estampados, logos y detalles), incluyendo gorra y calzado si están.
Mantené mi cara, mi cuerpo, mis proporciones y mi pose. ${FONDOS[fondo] || FONDOS[""]} Formato vertical.`;
}
// Gemini con la clave propia del usuario (API de Google, pago por imagen). Solo se llama cuando el usuario toca y confirma.
export async function generarGoogle(clave, fotoYo, prendas, alEstado = () => {}, fondo = "") {
  const b64 = async b => { const u = await new Promise((r, x) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = x; f.readAsDataURL(b); }); return u.slice(u.indexOf(",") + 1); };
  const parts = [{ text: textoLook(prendas, fondo) }, { inline_data: { mime_type: "image/jpeg", data: await b64(await aJpeg(fotoYo, 1024)) } }];
  for (const pr of prendas) parts.push({ inline_data: { mime_type: "image/jpeg", data: await b64(await aJpeg(pr.frente, 640)) } });
  alEstado("Generando tu look con Google Gemini… puede tardar hasta un minuto.");
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent", {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": clave },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "3:4" } } }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = j.error?.message || "";
    if (r.status === 400 && /api key/i.test(m)) throw new Error("La clave de Google no es válida. Revisala y volvé a pegarla.");
    if (r.status === 403 || /billing|free tier|limit: 0/i.test(m)) throw new Error("Tu cuenta de Google no tiene la facturación activada: no se cobró nada. Mirá el paso 3.");
    if (r.status === 429) throw new Error("Google está saturado o llegaste al límite por minuto. Probá en un rato.");
    throw new Error("Google no pudo: " + (m || r.status));
  }
  const im = j.candidates?.[0]?.content?.parts?.find(x => x.inlineData || x.inline_data);
  const d = im?.inlineData || im?.inline_data;
  if (!d) throw new Error("Google no devolvió imagen (puede que la haya bloqueado por sus reglas). Si no hubo imagen, no se cobra.");
  return await (await fetch(`data:${d.mimeType || d.mime_type || "image/png"};base64,${d.data}`)).blob();
}

export async function generarPuter(fotoYo, prendas, alEstado = () => {}, fondo = "") {
  const p = await cargarPuter();
  if (!p.auth.isSignedIn()) throw new Error("sin-cuenta");
  // Imágenes más livianas: Gemini cobra por "tiles" de 768 px, así cada pedido gasta menos cupo
  const imgs = [await aJpeg(fotoYo, 1024)];
  for (const pr of prendas) imgs.push(await aJpeg(pr.frente, 640));
  const texto = textoLook(prendas, fondo);
  let ultimo;
  for (const model of MODELOS_PUTER) {
    try {
      alEstado("Generando tu look con Gemini… puede tardar hasta un minuto.");
      const im = await p.ai.txt2img(texto, { model, input_images: imgs, aspect_ratio: "3:4" });
      const blob = await (await fetch(im.src)).blob();
      if (blob.size > 1000) return blob;
    } catch (e) { ultimo = e; }
  }
  const m = ultimo && (ultimo.message || ultimo.error?.message || ultimo.msg || ultimo.error);
  throw new Error(typeof m === "string" ? m : "Gemini no respondió");
}

// Lista de deseos: de una foto de marca con modelo, deja solo la prenda (foto de producto sobre blanco).
export async function sacarModeloPuter(foto, que, alEstado = () => {}) {
  const p = await cargarPuter();
  if (!p.auth.isSignedIn()) throw new Error("sin-cuenta");
  const img = await aJpeg(foto, 1200);
  const texto = textoSacarModelo(que);
  let ultimo;
  for (const model of MODELOS_PUTER) {
    try {
      alEstado("Sacando al modelo con Gemini… puede tardar hasta un minuto.");
      const im = await p.ai.txt2img(texto, { model, input_images: [img], aspect_ratio: "1:1" });
      const blob = await (await fetch(im.src)).blob();
      if (blob.size > 1000) return blob;
    } catch (e) { ultimo = e; }
  }
  const m = ultimo && (ultimo.message || ultimo.error?.message || ultimo.msg || ultimo.error);
  throw new Error(typeof m === "string" ? m : "Gemini no respondió");
}
// Lo mismo pero en la app de Gemini (gratis): copia el pedido y comparte la foto.
export async function sacarModeloApp(foto, que) { return compartir(await aJpeg(foto, 1200), textoSacarModelo(que)); }
export function textoSacarModelo(que) {
  return `Esta es una foto de una tienda de ropa, con una persona modelando. Quiero solo la prenda: ${que}.
Generá una foto de producto de esa prenda sola, sin la persona (sin cara, manos, piernas ni cuerpo), como si estuviera colgada en un maniquí invisible o apoyada plana, vista de frente y entera.
Mantené exactamente los mismos colores, tela, estampados, logos y detalles. Fondo blanco liso, sin sombras fuertes, la prenda centrada y ocupando casi todo el cuadro.`;
}

// Descripción en inglés de cada prenda (FLUX/Qwen entienden mejor inglés)
const EN = { gorra: "baseball cap", gorro: "beanie", pasamontanas: "balaclava", cuellito: "neck gaiter", sombrero: "hat", vincha: "headband", remera: "t-shirt", musculosa: "tank top", top: "crop top", blusa: "blouse",
  camisa: "button-up shirt", chomba: "polo shirt", body: "bodysuit", vestido: "dress", buzo: "sweatshirt", sweater: "sweater", cardigan: "cardigan", campera: "jacket",
  camperon: "puffer coat", tapado: "long coat", piloto: "raincoat / trench coat", saco: "blazer / suit jacket", montgomery: "duffle coat", short: "shorts", bermuda: "bermuda shorts", pollera: "skirt", malla: "swim trunks", bikini: "bikini", jean: "jeans",
  pantalon: "trousers", jogging: "sweatpants", calzas: "leggings", zapatillas: "sneakers", ojotas: "flip-flops", sandalias: "sandals", pantuflas: "slippers", borcegos: "combat boots",
  botas: "boots", zapatos: "dress shoes", chatitas: "ballet flats", tacos: "high heels", reloj: "wristwatch", mochila: "backpack", rinonera: "fanny pack",
  bolso: "duffel bag", cartera: "handbag", bufanda: "scarf", guantes: "gloves", anteojos: "sunglasses", cinturon: "belt" };
function colorEn(hex) {
  if (!hex) return "";
  const n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx - mn < 25) return l < 60 ? "black" : l < 140 ? "dark gray" : l < 210 ? "light gray" : "white";
  const h = (mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4) * 60, hh = (h + 360) % 360;
  const base = hh < 15 || hh >= 345 ? "red" : hh < 40 ? (l < 110 ? "brown" : "orange") : hh < 65 ? (l < 110 ? "olive" : "yellow") : hh < 160 ? "green" : hh < 200 ? "teal" : hh < 255 ? "blue" : hh < 290 ? "purple" : "pink";
  return (l < 70 ? "dark " : l > 190 ? "light " : "") + base;
}
const MARCAS = ["nike", "adidas", "puma", "reebok", "vans", "converse", "new balance", "fila", "topper", "lacoste", "levi's", "levis", "tommy hilfiger", "tommy", "ralph lauren", "polo", "under armour", "jordan", "asics", "champion", "zara", "h&m", "uniqlo", "the north face", "north face", "columbia", "quiksilver", "billabong", "rip curl", "dc", "lakers", "boca", "river", "kappa", "umbro", "diadora", "le coq sportif", "salomon", "crocs", "timberland", "dr martens", "gucci", "louis vuitton", "calvin klein", "guess", "wrangler", "lee", "carhartt", "dickies", "supreme", "stussy", "new era"];
const marcaDe = p => { const n = ` ${String(p.nombre || "").toLowerCase()} `; return MARCAS.find(m => n.includes(` ${m} `) || n.includes(` ${m},`)); };
// Tipo y color en inglés + el nombre que le puso el usuario (respeta la marca si la escribió)
const descEn = p => {
  const base = `${colorEn(p.color)} ${EN[p.tipo] || "garment"}`.trim(), m = marcaDe(p);
  return `${base}${p.nombre ? ` ("${p.nombre}")` : ""}${m ? `, it is ${m.replace(/\b\w/g, c => c.toUpperCase())} brand: keep the exact ${m.replace(/\b\w/g, c => c.toUpperCase())} logo and design` : ""}`;
};
function pedidoEn(prendas, dondeRopa) {
  const lista = prendas.map((p, i) => `${dondeRopa(i)}: ${descEn(p)}`).join("; ");
  return `Virtual try-on. Dress the person in exactly these items, copying each one faithfully (same color, print, logo, shape): ${lista}.
Keep the exact same person: same face, hair, skin tone, height and body shape, same pose. Full body, front view, standing, plain white background, realistic photo. Every item must be visible (including headwear and the exact footwear).`;
}
// Segunda opción adentro de la app (gratis, cupo diario de Hugging Face). Primero Qwen (varias imágenes), después FLUX Kontext con la lámina.
const QWEN = ["linoyts/Qwen-Image-Edit-2509-Fast", "Qwen/Qwen-Image-Edit-2509"];
const KONTEXT = ["black-forest-labs/FLUX.1-Kontext-Dev", "zerogpu-aoti/FLUX.1-Kontext-Dev"];
const urls = x => !x ? [] : typeof x === "string" ? (/^(https?:|data:|blob:)/.test(x) ? [x] : []) : Array.isArray(x) ? x.flatMap(urls) : x.url ? [x.url] : x.image ? urls(x.image) : Object.values(x).flatMap(urls);
async function correrEspacio(esp, ruta, datos, nombre, alEstado, entrada = null) {
  const { Client } = await import(GRADIO);
  let app;
  const hf = localStorage.getItem("placard-hfClave"); // cuenta gratis de Hugging Face: más cupo diario de GPU
  try { app = await Client.connect(esp, hf ? { hf_token: hf, token: hf } : undefined); } catch (e) { throw new Error(traducirFalla(String(e?.message || e))); }
  const job = app.submit(ruta, datos);
  let ultimo = "", rastro = [];
  for await (const ev of job) {
    // Guardo un resumen de lo que va respondiendo, para saber por qué falló si no llega imagen
    rastro.push([ev.type, ev.stage, ev.success === false ? "fail" : "", ev.code || "", (ev.message || ev.log || "").slice(0, 80)].filter(Boolean).join(":"));
    if (ev.type === "log" && ev.log) ultimo = ev.log;
    if (ev.type === "status") {
      if (ev.message) ultimo = ev.message;
      if (ev.stage === "error") throw new Error(traducirFalla(ev.message || ultimo || "error del servicio"));
      if (ev.queue && ev.position != null) alEstado(`${nombre}: en cola, puesto ${ev.position + 1}…`);
    }
    if (ev.type === "data") {
      // Algunas devuelven [entrada, resultado]: me quedo con la que NO se parece a lo que mandé
      // Me quedo con la imagen MÁS distinta a lo que mandé; si todas son casi iguales, falló
      let mejor = null;
      for (const u of urls(ev.data[0])) {
        const b = await (await fetch(u)).blob().catch(() => null);
        if (!b || b.size < 1000) continue;
        const d = entrada ? await distancia(b, entrada) : 99;
        if (!mejor || d > mejor.d) mejor = { b, d };
      }
      if (!mejor) throw new Error("respuesta sin imagen");
      if (mejor.d < 18) throw new Error(`devolvió la misma imagen, sin cambios (dif ${mejor.d.toFixed(0)})`);
      return mejor.b;
    }
  }
  throw new Error((ultimo ? traducirFalla(ultimo) : "terminó sin devolver imagen") + ` [${rastro.slice(-4).join(" | ") || "sin respuesta"}]`);
}
// Pasa a castellano los errores típicos de Hugging Face
function traducirFalla(m) {
  if (/quota|GPU.*(exceed|limit)|ZeroGPU/i.test(m)) return "se agotó el cupo gratis de GPU de hoy (" + m.slice(0, 80) + ")";
  if (/app config|503|sleeping|paused|runtime error/i.test(m)) return "el servicio está apagado o caído";
  return m;
}
async function huella(blob) {
  // Recorto el borde blanco/liso antes de comparar, así una copia con márgenes o en otra proporción igual se detecta
  const im = await createImageBitmap(blob), W = 96, H = Math.max(8, Math.round(96 * im.height / im.width));
  const g = document.createElement("canvas"); g.width = W; g.height = H; const gx = g.getContext("2d"); gx.drawImage(im, 0, 0, W, H);
  const px = gx.getImageData(0, 0, W, H).data, fondo = [px[0], px[1], px[2]];
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (Math.abs(px[i] - fondo[0]) + Math.abs(px[i + 1] - fondo[1]) + Math.abs(px[i + 2] - fondo[2]) > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  if (x1 < x0) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
  const c = document.createElement("canvas"); c.width = c.height = 24;
  const x = c.getContext("2d"); x.drawImage(g, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data, h = [];
  for (let i = 0; i < d.length; i += 4) h.push((d[i] + d[i + 1] + d[i + 2]) / 3);
  return { h, r: im.width / im.height };
}
// 0 = iguales; cuanto más alto, más distintas (ignora un poco el cambio de tamaño)
async function distancia(a, b) {
  const [x, y] = await Promise.all([huella(a), huella(b)]);
  // Si cambió el tamaño o la proporción igual comparo (las dos se estiran a 24×24):
  // FLUX a veces devuelve la misma lámina en otra proporción y antes se colaba como "distinta".
  let s = 0; for (let i = 0; i < x.h.length; i++) s += Math.abs(x.h[i] - y.h[i]);
  return s / x.h.length;
}
// FLUX a veces viste a la persona pero deja las prendas sueltas a la derecha (como en la lámina).
// Si el resultado tiene la misma forma que la lámina, me quedo solo con la columna de la persona.
// Si además la persona quedó igual que en la lámina, es que no la vistió: lo descarto.
async function soloPersona(res, lamina) {
  const a = await createImageBitmap(res);
  // Busco las columnas donde hay algo que ocupa casi todo el alto: eso es la persona (las prendas sueltas son más bajas)
  const W = 200, H = Math.round(200 * a.height / a.width);
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.drawImage(a, 0, 0, W, H);
  const px = x.getImageData(0, 0, W, H).data, f = [px[0], px[1], px[2]];
  const lleno = (cx, cy) => { const i = (cy * W + cx) * 4; return Math.abs(px[i] - f[0]) + Math.abs(px[i + 1] - f[1]) + Math.abs(px[i + 2] - f[2]) > 45; };
  const alto = [];
  // largo del tramo continuo más largo de cada columna (tolera huecos de 2 px): la persona es continua de la cabeza a los pies; las prendas apiladas tienen huecos
  for (let cx = 0; cx < W; cx++) { let run = 0, max = 0, gap = 0; for (let cy = 0; cy < H; cy++) { if (lleno(cx, cy)) { run += gap + 1; gap = 0; } else if (run && ++gap > 2) { run = 0; gap = 0; } if (run > max) max = run; } alto.push(max / H); }
  // tramo continuo más ancho de columnas "altas" (tolero huecos chicos, ej. entre las piernas)
  let mejor = null, ini = -1, hueco = 0;
  for (let cx = 0; cx <= W; cx++) {
    const si = cx < W && alto[cx] > 0.45;
    if (si) { if (ini < 0) ini = cx; hueco = 0; }
    else if (ini >= 0 && ++hueco > 6 || cx === W) { if (ini >= 0) { const fin = cx - hueco; if (!mejor || fin - ini > mejor[1] - mejor[0]) mejor = [ini, fin]; } ini = -1; hueco = 0; }
  }
  const igual = async b => { if (lamina) { const d = await distancia(b, await soloPersona(lamina)); if (d < 6) throw new Error(`no cambió la ropa de la persona (dif ${d.toFixed(0)})`); } return b; };
  if (!mejor || mejor[1] - mejor[0] < W * 0.12) return igual(res); // no encontré a la persona: dejo la imagen entera
  if (mejor[0] < W * 0.06 && mejor[1] > W * 0.94) return igual(res); // ya es solo la persona
  const k = a.width / W, m = Math.round(W * 0.05);
  const x0 = Math.max(0, (mejor[0] - m)) * k, x1 = Math.min(W, mejor[1] + m) * k;
  const o = document.createElement("canvas"); o.width = Math.round(x1 - x0); o.height = a.height;
  const ox = o.getContext("2d"); ox.fillStyle = "#fff"; ox.fillRect(0, 0, o.width, o.height); ox.drawImage(a, x0, 0, x1 - x0, a.height, 0, 0, o.width, o.height);
  const out = await new Promise(ok => o.toBlob(ok, "image/png"));
  return igual(out);
}
export async function generarKontext(lamina, prendas, alEstado = () => {}, fotoYo = null) {
  const { handle_file } = await import(GRADIO);
  const fallas = [];
  if (fotoYo) {
    const imgs = [await sobreBlanco(fotoYo), ...await Promise.all(prendas.slice(0, 5).map(p => sobreBlanco(p.frente)))];
    const prompt = pedidoEn(prendas.slice(0, 5), i => `item from image ${i + 2}`).replace("Dress the person", "Dress the person from image 1");
    for (const esp of QWEN) {
      try {
        alEstado("Probando con otra IA gratis (Qwen)… puede tardar un minuto.");
        const blob = await correrEspacio(esp, "/infer", [imgs.map(b => ({ image: handle_file(b), caption: null })), prompt, 0, true, 1, 8, null, null, false], "Qwen", alEstado, imgs[0]);
        return { blob, servicio: "Qwen", fallas };
      } catch (e) { fallas.push(`Qwen (${esp.split("/")[0]}): ${e.message || e}`); }
    }
  }
  // FLUX viste mejor de a UNA prenda: primero arriba, después abajo, después el calzado.
  // Cada paso usa como base el resultado del anterior.
  const orden = ["torso", "piernas", "calzado"];
  const pasos = orden.map(z => prendas.find(p => p.slot === z)).filter(Boolean);
  if (fotoYo && pasos.length) {
    let persona = fotoYo, hechos = 0, esp = null;
    for (const [n, p] of pasos.entries()) {
      const lam = await armarLamina(persona, [p]);
      const prompt = `Virtual try-on. The person on the left must wear the ${descEn(p)} shown on the right, replacing what they wear there. Copy it faithfully (same color, print, logo, shape). Keep everything else exactly the same: same face, hair, skin, body, pose and the rest of the clothes. Full body, front view, plain white background, realistic photo. Remove the separate item on the right; show only the dressed person.`;
      let ok = false;
      for (const e of esp ? [esp] : KONTEXT) {
        try {
          alEstado(`FLUX: poniéndote ${p.nombre.toLowerCase()} (paso ${n + 1} de ${pasos.length})… puede tardar un minuto.`);
          const crudo = await correrEspacio(e, "/infer", [handle_file(lam), prompt, 42, true, 2.5, 28], "FLUX", alEstado, lam);
          persona = await soloPersona(crudo, lam); esp = e; ok = true; hechos++; break;
        } catch (err) { fallas.push(`FLUX (${e.split("/")[0]}, ${p.nombre}): ${err.message || err}`); }
      }
      if (!ok) break; // si un paso falla, me quedo con lo que ya se hizo
    }
    if (hechos) return { blob: persona, servicio: hechos < pasos.length ? `FLUX, ${hechos} de ${pasos.length} prendas` : "FLUX", fallas };
  } else {
    const prompt = pedidoEn(prendas, () => "shown on the right").replace("Dress the person", "Dress the person on the left") + " Remove the separate clothing items on the right; show only the dressed person.";
    for (const esp of KONTEXT) {
      try {
        alEstado("Probando con otra IA gratis (FLUX)… puede tardar un minuto.");
        const crudo = await correrEspacio(esp, "/infer", [handle_file(lamina), prompt, 42, true, 2.5, 28], "FLUX", alEstado, lamina);
        return { blob: await soloPersona(crudo, lamina), servicio: "FLUX", fallas };
      } catch (e) { fallas.push(`FLUX (${esp.split("/")[0]}): ${e.message || e}`); }
    }
  }
  const err = new Error("ninguna IA gratis pudo"); err.fallas = fallas; throw err;
}
// ¿Le queda saldo gratis a la cuenta de Puter este mes? (si no se puede saber, asumo que sí)
export async function puterSinSaldo() {
  try { const p = await cargarPuter(); const u = await p.auth.getMonthlyUsage(); const r = u?.allowanceInfo?.remaining; return typeof r === "number" && r <= 0; } catch (e) { return false; }
}
