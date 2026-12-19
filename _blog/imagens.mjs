/* Gera as imagens do site e do blog com o Edge (ou Chrome) sem janela:
     imagens/logo-vca.webp e .png → o logo oficial em 245×84 (o PNG original tem 1042×357 e 160 KB)
     imagens/og-vca.png, og-vca-en.png e og-vca-es.png → imagem de compartilhamento do site (1200×630)
     blog/og/<slug>.png           → imagem de compartilhamento de cada artigo (1200×630)
   Uso: node _blog/imagens.mjs   (depois rode node _blog/gerar.mjs para as páginas usarem as capas)
   Precisa do puppeteer-core: PUPPETEER=<caminho do puppeteer-core.js> e, se quiser, NAVEGADOR=<caminho do Edge/Chrome>. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import pt from "./textos/pt.mjs";
import en from "./textos/en.mjs";
import es from "./textos/es.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUP = process.env.PUPPETEER;
if (!PUP) { console.error("defina PUPPETEER com o caminho do puppeteer-core.js"); process.exit(1); }
const NAV = process.env.NAVEGADOR || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const { default: puppeteer } = await import(pathToFileURL(PUP).href);

const logo64 = "data:image/png;base64," + fs.readFileSync(path.join(RAIZ, "Logo VCA oficial.png")).toString("base64");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const nav = await puppeteer.launch({ executablePath: NAV, headless: true });
const p = await nav.newPage();

/* 1) logo leve: reduz em duas etapas para não serrilhar */
const logo = await p.evaluate(async (src) => {
  const img = new Image(); img.src = src; await img.decode();
  const passo = (orig, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(orig, 0, 0, w, h); return c; };
  const meio = passo(img, 521, 179), fim = passo(meio, 245, 84);
  return { webp: fim.toDataURL("image/webp", 0.92), png: fim.toDataURL("image/png") };
}, logo64);
fs.writeFileSync(path.join(RAIZ, "imagens/logo-vca.webp"), Buffer.from(logo.webp.split(",")[1], "base64"));
fs.writeFileSync(path.join(RAIZ, "imagens/logo-vca.png"), Buffer.from(logo.png.split(",")[1], "base64"));

/* 2) imagens de compartilhamento 1200×630 */
await p.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
const base64 = (f, tipo) => `data:${tipo};base64,` + fs.readFileSync(path.join(RAIZ, f)).toString("base64");
const geist = base64("fontes/geist-latin.woff2", "font/woff2"), rostos = Object.keys(pt.agentes.lista).map((id) => base64(`imagens/agentes/${id}.webp`, "image/webp"));
/* o mesmo desenho do site: branco, Geist e o degradê âmbar. gente = os retratos dos agentes embaixo */
const quadro = ({ etiqueta, titulo, gente }) => `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:Geist;src:url(${geist}) format("woff2");font-weight:100 900}
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;overflow:hidden;background:linear-gradient(180deg,#fff 0%,#FFF8EA 45%,#FFE0AE 82%,#FFC871 100%);color:#0A0A0A;font-family:Geist;padding:60px 72px;position:relative}
  .topo{display:flex;align-items:center;justify-content:space-between;font-size:22px;font-weight:500;letter-spacing:-.02em;color:#6A4A1C}
  .topo img{height:46px}
  h1{font-weight:600;letter-spacing:-.05em;line-height:1;text-wrap:balance;margin-top:${gente ? 58 : 110}px;font-size:${gente ? 84 : titulo.length > 70 ? 64 : titulo.length > 48 ? 74 : 86}px;max-width:1010px}
  .gente{position:absolute;left:72px;right:72px;bottom:0;display:flex;gap:14px}
  .gente img{flex:1;width:0;height:176px;object-fit:cover;object-position:50% 12%;border-radius:20px 20px 0 0}
  .gente img:nth-child(odd){transform:translateY(22px)}
</style></head><body><div class="topo"><img src="${logo64}" alt=""><span>${esc(etiqueta)}</span></div><h1>${esc(titulo)}</h1>${gente ? `<div class="gente">${rostos.map((r) => `<img src="${r}" alt="">`).join("")}</div>` : ""}</body></html>`;
const foto = async (html, destino) => {
  await p.setContent(html, { waitUntil: "load", timeout: 60000 });
  if (!await p.evaluate(async () => { await document.fonts.load('600 40px Geist'); await Promise.all([...document.images].map((i) => i.decode())); return document.fonts.check('600 40px Geist'); })) throw new Error("a fonte Geist não carregou em " + destino);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  await p.screenshot({ path: destino, type: "png" });
};
for (const T of [pt, en, es]) await foto(quadro({ etiqueta: "vcacompany.com", titulo: T.hero.titulo + " " + T.hero.destaque, gente: true }), path.join(RAIZ, `imagens/og-vca${T.cod === "pt" ? "" : "-" + T.cod}.png`));

for (const f of fs.readdirSync(path.join(RAIZ, "_blog/posts")).filter((f) => f.endsWith(".md"))) {
  const cab = fs.readFileSync(path.join(RAIZ, "_blog/posts", f), "utf8").replace(/\r\n/g, "\n").split("\n---\n")[0];
  const m = {}; for (const l of cab.split("\n")) { const i = l.indexOf(":"); if (i > 0) m[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"(.*)"$/, "$1"); }
  if (fs.existsSync(path.join(RAIZ, "blog/og", m.slug + ".jpg"))) continue;   // artigo do agente: usa a foto de capa cortada
  await foto(quadro({ etiqueta: "Blog · " + m.categoria, titulo: m.titulo }), path.join(RAIZ, "blog/og", m.slug + ".png"));
  console.log("capa:", m.slug);
}
await nav.close();
console.log("ok: logo-vca.webp/png, og-vca.png e capas do blog");
