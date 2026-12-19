// node congelar-painel.cjs [commit] : compila uma cópia particular do painel (main) no rascunho, com o banco trocado por um endereço falso.
// Só lê o repositório do painel (git archive); não escreve nada lá.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const D = "C:/Users/joaonardezz/Desktop/Sites/Dashboard", S = path.join(__dirname, "../painel-congelado"), ref = process.argv[2] || "HEAD";
fs.rmSync(S, { recursive: true, force: true }); fs.mkdirSync(S + "/vercel", { recursive: true });
const tar = path.join(S, "p.tar");
cp.execFileSync("git", ["-C", D + "/vercel", "archive", "-o", tar, ref, "--", "app.jsx", "app.css", "index.html", "sw.js", "agentes", "logos", "api", "manifest.webmanifest",
  ...cp.execFileSync("git", ["-C", D + "/vercel", "ls-tree", "--name-only", ref], { encoding: "utf8" }).split("\n").filter((f) => /\.(png|gif|svg|ico|webp|jpg|woff2)$/.test(f))]);
cp.execFileSync("C:/Windows/System32/tar.exe", ["-xf", tar, "-C", S + "/vercel"]); fs.rmSync(tar);
for (const f of fs.readdirSync(D).filter((f) => /^(build-app|dividir-app|checar-hooks).*\.js$/.test(f))) fs.copyFileSync(D + "/" + f, S + "/" + f);
let j = fs.readFileSync(S + "/vercel/app.jsx", "utf8");
const a = j.indexOf("const SUPABASE_CONFIG = {"), b = j.indexOf("};", a); if (a < 0 || b < 0) throw new Error("não achei a configuração do banco");
j = j.slice(0, a) + 'const SUPABASE_CONFIG = {\n  url: "https://banco-de-exemplo.invalid",\n  anonKey: "exemplo",\n' + j.slice(b);
if (/supabase\.co\b/.test(j.replace(/supabase\.com/g, ""))) console.log("aviso: ainda há endereço supabase.co no código (a rede fica bloqueada no gravador)");
fs.writeFileSync(S + "/vercel/app.jsx", j);
console.log(cp.execFileSync("node", ["build-app.js"], { cwd: S, encoding: "utf8", env: { ...process.env, NODE_PATH: D + "/node_modules" }, maxBuffer: 1e8 }).split("\n").slice(-6).join("\n"));
fs.writeFileSync(S + "/commit.txt", cp.execFileSync("git", ["-C", D + "/vercel", "rev-parse", "--short", ref], { encoding: "utf8" }));
