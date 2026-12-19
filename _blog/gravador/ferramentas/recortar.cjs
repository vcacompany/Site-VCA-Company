/* Das fotos (../olhar/fotos, feitas por fotografar.cjs) para os webp do site em /imagens/painel.
   node recortar.cjs   ·   medidas em pixels de tela (a foto tem o dobro) */
const path = require("path"), fs = require("fs"), cp = require("child_process");
const FF = "C:/Users/joaonardezz/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe";
const F = path.join(__dirname, "../olhar/fotos"), S = path.join(__dirname, "../../../imagens/painel"); fs.mkdirSync(S, { recursive: true });
const ff = (...a) => cp.execFileSync(FF, ["-y", "-v", "error", ...a], { stdio: "inherit" }), w = (n) => path.join(S, n + ".webp"), f = (n) => path.join(F, n + ".png");
// o topo do início: o menu aberto (nítido) e, ao lado, a visão geral. O esmaecido é feito no CSS.
for (const t of ["", "-escuro"]) ff("-i", f("topo" + t), "-i", f("visao" + t), "-filter_complex", "[0:v]crop=512:1800:0:0[a];[1:v]crop=2300:1800:156:0[b];[a][b]hstack,scale=1600:-2:flags=lanczos", "-frames:v", "1", "-quality", "84", w("topo" + t));
// telas inteiras das páginas dos agentes (1440x900)
for (const n of ["chat", "crm", "social", "trafego", "financeiro", "relatorios", "assistente", "processos", "visao"]) ff("-i", f(n), "-vf", "scale=1440:900:flags=lanczos", "-frames:v", "1", "-quality", "82", w(n));
// recortes: [nome, foto, x, y, largura, altura]
const R = [
  ["r-conversa", "chat", 426, 12, 1000, 470], ["r-marcou", "chat", 748, 660, 668, 216], ["r-lista", "chat", 92, 12, 320, 330],
  ["r-funil", "crm", 92, 78, 860, 620], ["r-cartao", "crm", 100, 136, 270, 130], ["r-funil-mes", "visao", 820, 336, 600, 500],
  ["r-postagens", "social", 92, 92, 1336, 366], ["r-tipos", "social", 96, 14, 480, 60], ["r-capas", "social", 534, 94, 662, 366],
  ["r-anuncios", "trafego", 92, 78, 1336, 360], ["r-campanhas", "trafego-alto", 98, 812, 658, 350], ["r-analise", "trafego-alto", 762, 812, 658, 150],
  ["r-caixa", "financeiro", 92, 78, 1336, 170], ["r-categorias", "financeiro", 1010, 250, 420, 580], ["r-ano", "financeiro", 92, 250, 900, 480],
  ["r-resposta", "assistente", 360, 52, 800, 456], ["r-pergunta", "assistente", 370, 806, 780, 80],
  ["r-processos", "processos", 92, 280, 1336, 500], ["r-certidoes", "certidoes", 92, 244, 1336, 560], ["r-documentos", "documentos", 92, 196, 1336, 520],
];
for (const [n, de, x, y, l, a] of R) ff("-i", f(de), "-vf", `crop=${l * 2}:${a * 2}:${x * 2}:${y * 2}${l > 760 ? ",scale=1400:-2:flags=lanczos" : ""}`, "-frames:v", "1", "-quality", "84", w(n));
for (const x of fs.readdirSync(S)) console.log(x, (fs.statSync(path.join(S, x)).size / 1024).toFixed(0) + " KB");
