/* O boneco do assistente da VCA (onda 11, 19/12/2026). As imagens ficam em imagens/mascote, com fundo transparente:
     <pose>.webp    800x1000, meio corpo (a que aparece grande, na chamada do início)
     <pose>-p.webp  240x300, a mesma imagem reduzida (botão e conversa). É feita aqui, não precisa mandar
   Encaixe, nas medidas de 800x1000: cabeça sempre no mesmo lugar (meio em x=400, topo do cabelo perto de y=85, queixo perto de y=475)
   e o corpo indo até a borda de baixo. No botão e na conversa só aparece um círculo de raio 233 com o centro em x=400 y=425; acima de
   y=425 a mão pode passar do círculo, até x=690. Por isso o gesto fica perto do rosto e do peito, nunca abaixo de y=640.
   Uso, depois de pôr ou trocar uma imagem grande:
     node mascote.cjs                refaz as pequenas e confere tamanho, transparência e encaixe das poses
     node mascote.cjs --provisorio   desenha uma silhueta só para a pose que ainda não tem imagem (nunca troca a de verdade)
   Depois rode node _blog/gerar.mjs. Enquanto houver silhueta, o gerador avisa (lista em _blog/mascote-provisorio.json). */
const p = require("puppeteer-core"), fs = require("fs"), path = require("path"), md5 = (b) => require("crypto").createHash("md5").update(b).digest("hex");
const RAIZ = path.join(__dirname, "../../.."), PASTA = path.join(RAIZ, "imagens/mascote"), LISTA = path.join(RAIZ, "_blog/mascote-provisorio.json"), POSES = ["ola", "feliz", "piscando", "pensando", "falando", "apontando"];
/* a silhueta: mesma cabeça e mesmo corpo em todas, só mudam o braço, os olhos e a boca */
const braco = (d) => `<path d="${d}" fill="none" stroke="#B98E3C" stroke-width="84" stroke-linecap="round" stroke-linejoin="round"/>`, mao = (x, y) => `<circle cx="${x}" cy="${y}" r="50" fill="#E9CF95"/>`;
const ABERTOS = '<circle cx="348" cy="300" r="15" fill="#3F3420"/><circle cx="452" cy="300" r="15" fill="#3F3420"/>', FECHADOS = '<path d="M328 302q20 16 40 0M432 302q20 16 40 0" fill="none" stroke="#3F3420" stroke-width="9" stroke-linecap="round"/>', SORRI = '<path d="M352 368q48 46 96 0" fill="none" stroke="#3F3420" stroke-width="10" stroke-linecap="round"/>';
const DESENHO = {
  ola: ABERTOS + SORRI + braco("M590 800L604 600L640 400") + mao(646, 340), feliz: ABERTOS + SORRI, piscando: FECHADOS + SORRI,
  pensando: '<circle cx="360" cy="288" r="15" fill="#3F3420"/><circle cx="464" cy="288" r="15" fill="#3F3420"/><path d="M372 382h56" stroke="#3F3420" stroke-width="10" stroke-linecap="round"/>' + braco("M610 840L560 660L480 500") + mao(470, 480),
  falando: ABERTOS + '<ellipse cx="400" cy="382" rx="34" ry="26" fill="#3F3420"/>' + braco("M600 800L560 600") + mao(552, 560), apontando: ABERTOS + SORRI + braco("M600 800L590 560L606 450") + mao(612, 400) + '<path d="M640 396l66 8" stroke="#E9CF95" stroke-width="30" stroke-linecap="round"/>',
};
const svg = (k) => `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><path d="M130 1000C130 730 210 610 330 586h140c120 24 200 144 200 414z" fill="#CBA24B"/><path d="M352 440h96v150q-48 44-96 0z" fill="#DDBB74"/><ellipse cx="400" cy="290" rx="140" ry="186" fill="#E9CF95"/><path d="M256 270C236 120 320 84 400 84s164 36 144 186c-20-70-60-96-144-96s-124 26-144 96z" fill="#8A6A2A"/>${DESENHO[k]}</svg>`;
(async () => {
  fs.mkdirSync(PASTA, { recursive: true }); const grande = (k) => path.join(PASTA, k + ".webp"), feitas = fs.existsSync(LISTA) ? JSON.parse(fs.readFileSync(LISTA, "utf8")) : {}, desenha = process.argv.includes("--provisorio"), falta = POSES.filter((k) => !fs.existsSync(grande(k)) || (desenha && feitas[k] === md5(fs.readFileSync(grande(k)))));
  if (falta.length && !desenha) { console.log("faltam: " + falta.join(", ") + " (ou rode com --provisorio)"); process.exit(1); }
  const b = await p.launch({ executablePath: process.env.NAVEGADOR || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--no-first-run"] }), pg = await b.newPage();
  let ruim = 0; const reclama = (t) => { ruim++; console.log("ATENÇÃO " + t); };
  /* desenha a imagem no tamanho pedido, em duas reduções para não serrilhar, e mede a parte que não é transparente */
  const passa = (src, w, h) => pg.evaluate(async (src, w, h) => {
    const i = new Image(); i.src = src; await i.decode(); const W = i.naturalWidth, H = i.naturalHeight; let o = i, a = W, c = H;
    const faz = (o, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(o, 0, 0, w, h); return c; };
    while (a > w * 2) { a = Math.round(a / 2); c = Math.round(c / 2); o = faz(o, a, c); } const f = faz(o, w, h);
    const m = faz(i, 200, 250).getContext("2d").getImageData(0, 0, 200, 250).data, cheio = (x, y) => m[(y * 200 + x) * 4 + 3] > 40; let topo = 250, base = 0; const linha = [];
    for (let y = 0; y < 250; y++) { let e = 200, d = -1; for (let x = 0; x < 200; x++) if (cheio(x, y)) { e = Math.min(e, x); d = Math.max(d, x); } if (d >= 0) { topo = Math.min(topo, y); base = y; } linha.push([e, d]); }
    let soma = 0, n = 0; for (let y = topo; y < topo + 25 && y < 250; y++) if (linha[y][1] >= 0) { soma += (linha[y][0] + linha[y][1]) / 2; n++; }
    return { W, H, topo: topo * 4, base: (base + 1) * 4, meio: Math.round(soma / n * 4), cantos: m[3] + m[199 * 4 + 3], url: f.toDataURL("image/webp", 0.9) };
  }, src, w, h);
  const bytes = (u) => Buffer.from(u.split(",")[1], "base64"), medidas = {};
  for (const k of falta) { fs.writeFileSync(grande(k), bytes((await passa("data:image/svg+xml;base64," + Buffer.from(svg(k)).toString("base64"), 800, 1000)).url)); feitas[k] = md5(fs.readFileSync(grande(k))); }
  for (const k of POSES) {
    const cru = fs.readFileSync(grande(k)), r = medidas[k] = await passa("data:image/webp;base64," + cru.toString("base64"), 240, 300); fs.writeFileSync(path.join(PASTA, k + "-p.webp"), bytes(r.url));
    if (Math.abs(r.W / r.H - .8) > .004 || r.W < 800) reclama(`${k}: ${r.W}x${r.H}, o certo é 800x1000 (ou maior, na mesma proporção)`); if (r.cantos) reclama(`${k}: o fundo não está transparente nos cantos de cima`); if (r.base < 992) reclama(`${k}: o corpo não chega até a borda de baixo`);
    if (feitas[k] && feitas[k] !== md5(cru)) delete feitas[k];
    console.log(`${k}: ${r.W}x${r.H}, ${Math.round(cru.length / 1024)} KB, cabeça em x=${r.meio} y=${r.topo}${feitas[k] ? " (provisória)" : ""}`);
  }
  /* as poses trocam uma por cima da outra: a cabeça tem de estar no mesmo lugar (a mão levantada pode passar dela) */
  for (const k of POSES) if (Math.abs(medidas[k].topo - medidas.feliz.topo) > 24 || (k === "piscando" && Math.abs(medidas[k].meio - medidas.feliz.meio) > 8)) reclama(`${k}: a cabeça está fora do lugar em relação a "feliz"`);
  fs.writeFileSync(LISTA, JSON.stringify(feitas, null, 1) + "\n"); await b.close(); console.log(ruim ? ruim + " coisas para acertar" : "ok"); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.error("PAROU", e.message.slice(0, 400)); process.exit(2); });
