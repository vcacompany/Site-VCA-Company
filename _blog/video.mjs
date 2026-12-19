/* Lê do próprio arquivo o que o navegador precisa saber para dizer se toca o vídeo liso (codec, tamanho, quadros por segundo e
   peso por segundo). Sem programa de fora: só os campos do MP4 (H.264) e do WebM (AV1 ou VP9). Arquivo pela metade devolve null. */
import fs from "node:fs";
const dois = (n) => String(n).padStart(2, "0");
export function fichaDoMp4(arq) {
  const b = fs.readFileSync(arq), c = b.indexOf("avcC"), v = b.indexOf("avc1", b.indexOf("stsd")), m = b.indexOf("mvhd"), z = b.indexOf("stsz");
  if ([c, v, m, z].some((x) => x < 0)) return null;
  const longo = b[m + 4] === 1, escala = b.readUInt32BE(m + (longo ? 24 : 16)), dur = (longo ? Number(b.readBigUInt64BE(m + 28)) : b.readUInt32BE(m + 20)) / escala, quadros = b.readUInt32BE(z + 12);
  return { codec: "avc1." + b.subarray(c + 5, c + 8).toString("hex").toUpperCase(), w: b.readUInt16BE(v + 28), h: b.readUInt16BE(v + 30), dur, fps: Math.round(quadros / dur), bps: Math.round(b.length * 8 / dur) };
}
export function codecDoWebm(arq) {
  const b = fs.readFileSync(arq).subarray(0, 65536); if (b.indexOf("V_VP9") > 0) return "vp09.00.51.08";
  const v = b.indexOf("V_AV1"); if (v < 0) return null;
  const c = b.indexOf(Buffer.from([0x63, 0xA2]), Math.max(0, v - 400)); if (c < 0) return "av01.0.13M.08";
  const d = b.subarray(c + 2 + (b[c + 2] & 0x80 ? 1 : b[c + 2] & 0x40 ? 2 : b[c + 2] & 0x20 ? 3 : 4)); if (d[0] !== 0x81) return "av01.0.13M.08";
  return `av01.${d[1] >> 5}.${dois(d[1] & 31)}${d[2] & 0x80 ? "H" : "M"}.${d[2] & 0x40 ? (d[2] & 0x20 ? "12" : "10") : "08"}`;
}
