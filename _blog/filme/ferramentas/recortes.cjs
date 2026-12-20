/* recorta o assunto de três fotos: polígono desenhado à mão + regra de cor na borda. Saída em _blog/filme/fotos */
const { abrir } = require("../../gravador/ferramentas/fotografar.cjs"), fs = require("fs"), path = require("path");
const IMG = path.join(__dirname, "../../../blog/img") + "/", OUT = path.join(__dirname, "../fotos") + "/"; fs.mkdirSync(OUT, { recursive: true });
const L = {
  "prato-frente": { de: OUT + "prato.jpg", tipo: "jpeg", feather: 2.2, crop: [0, 0, 1000, 1000],
    poli: [[[62, 520], [64, 498], [110, 470], [130, 455], [160, 420], [196, 395], [200, 352], [240, 318], [300, 300], [360, 300], [430, 278], [500, 262], [560, 256], [640, 262], [720, 262], [800, 250], [880, 252], [1000, 276], [1000, 1000], [0, 1000], [0, 560]]],
    cor: "g>r+6&&g>b+14", zona: [340, 0, 1000, 400], fecha: 5 },
  recepcao: { de: IMG + "crm-para-clinicas/capa.webp", tipo: "webp", feather: 1.3, crop: [400, 190, 500, 570],
    poli: [[[416, 608], [455, 611], [470, 575], [490, 530], [506, 500], [522, 486], [560, 475], [598, 463], [610, 455], [612, 443], [598, 436], [589, 420], [585, 400], [573, 385], [570, 370], [566, 345], [570, 320], [577, 295], [590, 272], [610, 256], [628, 248], [630, 232], [645, 219], [672, 212], [700, 219], [718, 236], [725, 262], [727, 285], [720, 306], [711, 318], [713, 345], [706, 370], [697, 395], [687, 408], [690, 430], [700, 452], [730, 475], [762, 490], [802, 521], [821, 560], [841, 615], [866, 679], [826, 701], [823, 752], [700, 742], [500, 728], [445, 722], [430, 690], [424, 650], [428, 640], [418, 625]]],
    cor: "r+g+b<300", zona: [570, 200, 740, 415], fecha: 0 },
  loja: { de: IMG + "automacao-whatsapp-para-empresas/capa.webp", tipo: "webp", feather: 1.6, crop: [120, 20, 1000, 880],
    poli: [[[708, 200], [716, 150], [742, 102], [778, 66], [815, 48], [846, 56], [872, 78], [920, 92], [965, 122], [996, 160], [1014, 210], [1024, 270], [1030, 340], [1032, 400], [1036, 450], [1050, 510], [1066, 560], [1072, 600], [1066, 640], [1046, 690], [1038, 740], [1042, 820], [1042, 900], [512, 900], [524, 852], [540, 800], [565, 730], [600, 655], [640, 590], [690, 500], [735, 466], [728, 446], [700, 432], [686, 405], [680, 370], [677, 320], [680, 280], [692, 250], [706, 225]],
      [[180, 740], [196, 730], [150, 610], [130, 566], [190, 552], [246, 672], [262, 662], [300, 700], [345, 742], [440, 795], [452, 793], [468, 800], [440, 876], [418, 878], [415, 900], [262, 900], [214, 830], [180, 790]], [[430, 874], [470, 800], [530, 822], [520, 900], [410, 900]]],
    cor: "r+g+b<200&&(x>700||y>585)&&x+Math.max(0,y-600)*.35<1084", zona: [640, 30, 1086, 690], fecha: 0 },
};
(async () => { const nav = await abrir(), pg = await nav.newPage();
  try { for (const [nome, o] of Object.entries(L)) {
    const u = `data:image/${o.tipo};base64,` + fs.readFileSync(o.de).toString("base64");
    const r = await pg.evaluate(async (u, o) => {
      const im = new Image(); im.src = u; await im.decode(); const W = im.naturalWidth, H = im.naturalHeight, novo = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
      const base = novo(), b = base.getContext("2d"); b.drawImage(im, 0, 0); const px = b.getImageData(0, 0, W, H), m = new Uint8Array(W * H), f = new Function("r", "g", "b", "x", "y", "return " + o.cor), [x0, y0, x1, y1] = o.zona;
      for (let y = y0; y < Math.min(y1, H); y++) for (let x = x0; x < Math.min(x1, W); x++) { const i = (y * W + x) * 4; if (f(px.data[i], px.data[i + 1], px.data[i + 2], x, y)) m[y * W + x] = 1; }
      // fica só a maior mancha (sem os respingos)
      const rot = new Int32Array(W * H), cont = [0]; let n = 0; for (let s = 0; s < W * H; s++) if (m[s] && !rot[s]) { n++; cont[n] = 0; const p = [s]; rot[s] = n; while (p.length) { const q = p.pop(); cont[n]++; for (const v of [q - 1, q + 1, q - W, q + W]) if (v >= 0 && v < W * H && m[v] && !rot[v]) { rot[v] = n; p.push(v); } } }
      const gr = cont.indexOf(Math.max(...cont)); for (let s = 0; s < W * H; s++) m[s] = rot[s] === gr && n ? 1 : 0;
      const passa = (src, val) => { const d = new Uint8Array(src); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (src[i] !== val && (src[i - 1] === val || src[i + 1] === val || src[i - W] === val || src[i + W] === val)) d[i] = val; } return d; };
      let k = m; for (let i = 0; i < o.fecha; i++) k = passa(k, 1); for (let i = 0; i < o.fecha; i++) k = passa(k, 0);
      const mk = novo(), g = mk.getContext("2d"), im2 = g.createImageData(W, H); for (let i = 0; i < W * H; i++) if (k[i]) { im2.data[i * 4] = im2.data[i * 4 + 1] = im2.data[i * 4 + 2] = 255; im2.data[i * 4 + 3] = 255; } g.putImageData(im2, 0, 0);
      g.fillStyle = "#fff"; for (const P of o.poli) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
      const fim = novo(), q = fim.getContext("2d"); q.filter = `blur(${o.feather}px)`; q.drawImage(mk, 0, 0); q.filter = "none"; q.globalCompositeOperation = "source-in"; q.drawImage(im, 0, 0);
      const [cx, cy, cw, ch] = o.crop, sai = document.createElement("canvas"); sai.width = cw; sai.height = ch; sai.getContext("2d").drawImage(fim, -cx, -cy); return sai.toDataURL("image/webp", 0.93);
    }, u, o);
    fs.writeFileSync(OUT + nome + ".webp", Buffer.from(r.split(",")[1], "base64")); console.log(nome, fs.statSync(OUT + nome + ".webp").size);
  }
  } finally { await nav.close(); }
})();
