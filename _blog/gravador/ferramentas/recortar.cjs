/* node recortar.cjs engenharia faz só os recortes de nicho com esse começo de nome.
   Das fotos (../olhar/fotos, feitas por fotografar.cjs) para os webp do site em /imagens/painel.
   node recortar.cjs   ·   medidas em pixels de tela (a foto tem o dobro) */
const path = require("path"), fs = require("fs"), cp = require("child_process");
const FF = "C:/Users/joaonardezz/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe";
const LG = process.env.LINGUA ? "-" + process.env.LINGUA : "";   // LINGUA=en: as fotos dessa língua, em /imagens/painel/en (só as das páginas de automações)
const F = path.join(__dirname, "../olhar/fotos" + LG), S = path.join(__dirname, "../../../imagens/painel", LG.slice(1)); fs.mkdirSync(S, { recursive: true });
const ff = (...a) => cp.execFileSync(FF, ["-y", "-v", "error", ...a], { stdio: "inherit" }), w = (n) => path.join(S, n + ".webp"), f = (n) => path.join(F, n + ".png");
const SO = process.argv[2];
if (!SO) {
// o celular do início: a tela inteira do sistema em 390x800
ff("-i", f("celular-visao"), "-vf", "scale=624:-2:flags=lanczos", "-frames:v", "1", "-quality", "84", w("celular"));
// telas inteiras das páginas das automações (1440x900)
for (const n of ["chat", "crm", "social", "trafego", "financeiro", "relatorios", "assistente", "processos", "visao"]) ff("-i", f(n), "-vf", "scale=1440:900:flags=lanczos", "-frames:v", "1", "-quality", "82", w(n));
// recortes: [nome, foto, x, y, largura, altura]
const R = [
  ["r-conversa", "chat", 426, 12, 1000, 470], ["r-marcou", "chat", 748, 660, 668, 216], ["r-lista", "chat", 92, 12, 320, 330],
  ["r-funil", "crm", 92, 78, 860, 620], ["r-cartao", "crm", 100, 136, 270, 130], ["r-funil-mes", "visao", 820, 336, 600, 500],
  ["r-postagens", "social", 92, 92, 1336, 366], ["r-tipos", "social", 96, 14, 480, 60], ["r-capas", "social", 534, 94, 662, 366],
  ["r-anuncios", "trafego", 92, 78, 1336, 360], ["r-campanhas", "trafego-alto", 98, 812, 658, 350], ["r-analise", "trafego-alto", 762, 812, 658, 150],
  ["r-caixa", "financeiro", 92, 78, 1336, 170], ["r-categorias", "financeiro", 1010, 250, 420, 580], ["r-ano", "financeiro", 92, 250, 900, 480],
  ["r-resposta", "assistente", 360, 52, 800, 456], ["r-pergunta", "assistente", 370, 806, 780, 80],
  ["r-processos", "processos", 92, 280, 1336, 500], ["r-certidoes", "certidoes", 92, 244, 1336, 560], ["r-documentos", "documentos", 92, 270, 1336, 402],
];
for (const [n, de, x, y, l, a] of R) ff("-i", f(de), "-vf", `crop=${l * 2}:${a * 2}:${x * 2}:${y * 2}${l > 760 ? ",scale=1400:-2:flags=lanczos" : ""}`, "-frames:v", "1", "-quality", "84", w(n));
}
if (LG) process.exit(0);   // as páginas de nicho só existem em português
// as telas das páginas de nicho, em /imagens/nichos
const N = path.join(S, "../nichos"); fs.mkdirSync(N, { recursive: true });
const RN = [
  ["clinica-crm", "crm", 92, 78, 1000, 560], ["clinica-agenda", "agenda", 396, 12, 1032, 700], ["clinica-financeiro", "financeiro", 92, 78, 1336, 660],
  ["estetica-crm", "est-crm", 92, 78, 1000, 560], ["estetica-agenda", "est-agenda", 396, 12, 1032, 700],
  ["restaurante-mesas", "mesas", 92, 12, 1336, 600], ["restaurante-sem-internet", "sem-internet", 92, 374, 1336, 514], ["restaurante-caixa", "rest-caixa", 92, 342, 1336, 396], ["restaurante-a-prazo", "rest-prazo", 92, 378, 1336, 330],
  ["contabilidade-impostos", "impostos", 92, 222, 1336, 600], ["contabilidade-certidoes", "certidoes", 92, 244, 1336, 620], ["advocacia-processos", "processos", 92, 280, 1336, 500],
  ["engenharia-obras", "eng-obras", 92, 130, 1336, 692], ["engenharia-concessionarias", "eng-concessionarias", 92, 290, 1336, 482], ["engenharia-laudos", "eng-laudos", 92, 288, 1336, 610], ["engenharia-manutencao", "eng-manutencao", 92, 300, 1336, 530],
  ["eventos-crm", "eventos-crm", 92, 78, 1000, 560], ["eventos-painel", "eventos-visao", 92, 12, 1336, 730],
];
for (const [n, de, x, y, l, a] of RN.filter((r) => !SO || r[0].startsWith(SO))) ff("-i", f(de), "-vf", `crop=${l * 2}:${a * 2}:${x * 2}:${y * 2},scale=1500:-2:flags=lanczos`, "-frames:v", "1", "-quality", "84", path.join(N, n + ".webp"));
for (const x of fs.readdirSync(S)) console.log(x, (fs.statSync(path.join(S, x)).size / 1024).toFixed(0) + " KB");
