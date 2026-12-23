/** @jsxRuntime classic */
/** @jsx cria */
/** @jsxFrag React.Fragment */
/* As artes da postagem: um carrossel de três páginas para cada filme, cada um com a própria direção (cor, forma e letra em escala).
   A primeira página se monta peça por peça, com o cursor da IA; as outras duas entram já se arrumando enquanto o carrossel passa.
   Fotos: só as do blog (_comum/foto-*.webp) e os recortes de fotos/ (a recepcionista, a dona da loja e o prato). Tudo o mais é desenhado aqui.
   Tamanho das fotos: no filme em 4K a postagem chega a 2,93 pixels por unidade daqui; por isso uma foto de 1600 x 900 aparece com no máximo
   546 x 307, e o prato, de 1000 x 1000, com 341. Nenhuma passa disso (nada de foto ampliada).
   Saúde: sem promessa de resultado e sem antes e depois. Advocacia: só informação, sem chamada para contratar (regras da OAB). */
import React from "react";
import { cria, letras } from "./lingua.jsx";
import { Img } from "remotion";
import { arq, C, mix, mola, p, sai, suave } from "./base.jsx";

export const LA = 408, HA = 492;
/* em segundos, desde que a IA começa: passa para a 2, para a 3 e volta para a capa, que é a que fica publicada */
export const PASSA = { p2: 2.15, p3: 3.4, volta: 4.65 };
const Ctx = React.createContext({ q: () => 1, t: 99, monta: false });
const usa = () => React.useContext(Ctx);

/* ---------- as peças comuns ---------- */
const caixa = (x, y, w, h) => ({ position: "absolute", left: x, top: y, width: w, height: h });
const Alca = ({ s }) => <i style={{ position: "absolute", width: 7, height: 7, background: "#fff", border: "1.5px solid #B8862A", borderRadius: 1.5, ...s }} />;
/* uma peça da arte: chega de um lado, com a moldura de seleção enquanto está sendo posta no lugar */
const Peca = ({ at = 0, d = 0.6, e = sai, x = 0, y = 0, w = LA, h = HA, dx = 0, dy = 36, r = 0, esc = 0.94, giro = 0, sel = true, style, children }) => {
  const { q, t, monta } = usa(), k = q(at, d, e), m = monta && sel ? Math.min(1, Math.max(0, (t - at + 0.05) / 0.12)) * (1 - Math.min(1, Math.max(0, (t - at - d * 0.75) / 0.25))) : 0;
  return <div style={{ ...caixa(x, y, w, h), transform: `translate(${(1 - k) * dx}px,${(1 - k) * dy}px) rotate(${giro + (1 - k) * r}deg) scale(${mix(esc, 1, k)})` }}>
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, Math.max(0, k * 1.9)), ...style }}>{children}</div>
    {m > 0 && <div style={{ position: "absolute", inset: -5, border: "1.5px solid #B8862A", opacity: m }}><Alca s={{ left: -4, top: -4 }} /><Alca s={{ right: -4, top: -4 }} /><Alca s={{ left: -4, bottom: -4 }} /><Alca s={{ right: -4, bottom: -4 }} /></div>}
  </div>;
};
/* texto em linhas: cada uma sobe de dentro da própria faixa */
const Linhas = ({ at = 0, x, y, l, t: tam, cor, lh = 1.04, passo = 0.09, peso = 500, w, cores = [], sel = true, alinha }) => {
  const { q, t, monta } = usa(), fim = at + passo * l.length + 0.45, m = monta && sel ? Math.min(1, Math.max(0, (t - at) / 0.12)) * (1 - Math.min(1, Math.max(0, (t - fim) / 0.25))) : 0;
  return <div style={{ position: "absolute", left: x, top: y, width: w, fontSize: tam, lineHeight: lh, fontWeight: peso, color: cor, whiteSpace: "nowrap", textAlign: alinha }}>
    {l.map((s, i) => { const k = q(at + i * passo, 0.7); return <div key={i} style={{ overflow: "hidden", padding: "0 .06em .16em", margin: "0 -.06em -.16em", color: cores[i] }}><div style={{ transform: `translateY(${(1 - k) * 112}%)` }}>{s}</div></div>; })}
    {m > 0 && <div style={{ position: "absolute", inset: "-4px -9px", border: "1.5px solid #B8862A", opacity: m }}><Alca s={{ left: -4, top: -4 }} /><Alca s={{ right: -4, top: -4 }} /><Alca s={{ left: -4, bottom: -4 }} /><Alca s={{ right: -4, bottom: -4 }} /></div>}
  </div>;
};
/* a cor do fundo se abre de um canto */
const Base = ({ cor, de = "0% 100%", at = 0 }) => { const { q, monta } = usa(), k = monta ? q(at, 0.75, suave) : 1; /* só a capa ganha a cor na hora; as outras já chegam pintadas */ return <div style={{ position: "absolute", inset: 0, background: cor, clipPath: k < 1 ? `circle(${k * 150}% at ${de})` : undefined }} />; };
const Foto = ({ f, pos = "50% 50%", z = 1, style }) => <Img src={arq(`_comum/${f}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, transformOrigin: pos, display: "block", ...style }} />;
const Etiqueta = ({ at, x, y, w, txt, fundo, cor, h = 32 }) => <Peca at={at} x={x} y={y} w={w} h={h} dy={14} esc={0.8} e={mola} style={{ background: fundo, color: cor, borderRadius: 20, display: "grid", placeItems: "center", fontSize: 14.5, fontWeight: 500, whiteSpace: "nowrap" }}>{txt}</Peca>;
const Marca = ({ at = 0.9, x = 22, y = 446, w = 240, F, cor, fundo, letra, faixa }) => <Peca at={at} x={x - (faixa ? 6 : 0)} y={y - (faixa ? 5 : 0)} w={w} h={faixa ? 36 : 26} dy={10} sel={false} style={{ ...(faixa ? { background: faixa, borderRadius: 18, padding: "0 5px", boxSizing: "border-box" } : {}), display: "flex", alignItems: "center", gap: 9, color: cor, fontSize: 14, fontWeight: 500, whiteSpace: "nowrap" }}><span style={{ width: 26, height: 26, borderRadius: "50%", background: fundo, color: letra, fontSize: 10.5, fontWeight: 600, display: "grid", placeItems: "center" }}>{F.sigla}</span>{F.empresa}</Peca>;
const Seta = ({ at = 1.2, x = 346, y = 438, cor, fundo }) => { const { q } = usa(), k = q(at, 0.5, mola); return <div style={{ ...caixa(x, y, 42, 42), borderRadius: "50%", background: fundo, display: "grid", placeItems: "center", transform: `scale(${k})` }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></div>; };
const Traco = ({ d, cor, e = 2, k, style }) => <path d={d} fill="none" stroke={cor} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, Math.max(0, k))} style={style} />;
/* o cursor da IA anda de peça em peça */
const Autor = ({ pontos }) => {
  const { t, monta } = usa(), fim = pontos[pontos.length - 1][0] + 0.55; if (!monta || t > fim + 0.3) return null;
  let i = 0; while (i < pontos.length - 1 && t >= pontos[i + 1][0]) i++;
  const a = pontos[i], b = pontos[Math.min(i + 1, pontos.length - 1)], k = a === b ? 0 : suave(Math.min(1, Math.max(0, (t - a[0] - 0.08) / Math.max(0.12, b[0] - a[0] - 0.08))));
  return <div style={{ position: "absolute", left: mix(a[1], b[1], k), top: mix(a[2], b[2], k), opacity: Math.min(1, t / 0.2) * (1 - Math.min(1, Math.max(0, (t - fim) / 0.3))), filter: "drop-shadow(0 3px 6px rgba(63,48,16,.3))" }}>
    <svg width="24" height="24" viewBox="0 0 24 24"><path d="M4 2l14.500 8.300-6.300 1.700-3.200 5.800z" fill="#D3AE58" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
    <span style={{ position: "absolute", left: 18, top: 18, background: C.bt, color: C.letra, borderRadius: 10, padding: "4px 11px", fontSize: 13.500, fontWeight: 600 }}>IA</span></div>;
};
const Icone = ({ d, cor, t = 28, e = 1.9, k = 1 }) => <svg width={t} height={t} viewBox="0 0 24 24">{[].concat(d).map((x, i) => <Traco key={i} d={x} cor={cor} e={e} k={k} />)}</svg>;
const grade = (cor) => `radial-gradient(${cor} 1.1px, transparent 1.2px) 0 0 / 17px 17px`;

/* ---------- geral: a letra grande atrás da recepcionista, no degradê da marca ---------- */
const DIAS = [[4, 5, 6, 12, 13, 20, 21, 27], 12];
const geral = [
  ({ F }) => <><Base cor={C.bt} de="100% 0%" />
    <Peca at={0.25} d={0.8} x={0} y={122} w={LA} h={300} dy={90} esc={1}><div style={{ position: "absolute", inset: 0, overflow: "hidden" }}><Img src={arq("_comum/foto-crm-para-clinicas.webp")} style={{ position: "absolute", left: -12, top: 0, width: 534, height: 300.500 }} /><div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(226,203,146,.5),rgba(226,203,146,0) 55%)" }} /></div></Peca>
    <Linhas at={0.6} x={25} y={66} l={["Janeiro"]} t={103} cor="#3F3420" />
    <Peca at={0.25} d={0.8} x={0} y={122} w={LA} h={300} dy={90} esc={1} sel={false}><Img src={arq("_comum/recepcao.webp")} style={{ position: "absolute", left: -12 + 400 * 0.338, top: 190 * 0.338, width: 169, height: 192.700 }} /></Peca>
    <Etiqueta at={0.2} x={20} y={20} w={128} txt="Agenda aberta" fundo="#2F2A23" cor="#F3E2B4" />
    <Peca at={1.1} x={300} y={214} w={84} h={92} dx={60} dy={-20} r={24} giro={7} e={mola} style={{ background: "#fff", borderRadius: 18, boxShadow: "0 12px 26px rgba(63,48,16,.26)", textAlign: "center", overflow: "hidden" }}><div style={{ background: "#2F2A23", color: "#F3E2B4", fontSize: 12.500, fontWeight: 500, padding: "5px 0" }}>Janeiro</div><div style={{ fontSize: 40, lineHeight: 1.45, fontWeight: 500, color: "#2F2A23" }}>12</div></Peca>
    <Peca at={1.3} x={20} y={392} w={208} h={78} dx={-40} dy={20} style={{ background: "#fff", borderRadius: 20, boxShadow: "0 14px 30px rgba(63,48,16,.24)", padding: "13px 18px" }}><div style={{ fontSize: 19, fontWeight: 500, color: "#2F2A23" }}>Manhã e tarde</div><div style={{ fontSize: 15, color: "#7A6A45" }}>Escolha o seu horário</div></Peca>
    <Seta at={1.5} cor="#F3E2B4" fundo="#2F2A23" />
    <Autor pontos={[[0, 350, 440], [0.25, 340, 400], [0.6, 372, 160], [1.1, 352, 296], [1.3, 200, 452], [1.6, 372, 470]]} /></>,
  ({ q }) => <><Base cor="#FBF4E2" de="100% 50%" />
    <Linhas at={0.1} x={24} y={24} l={["Escolha o dia"]} t={48} cor="#2F2A23" />
    <div style={{ ...caixa(24, 98, 360, 290), display: "grid", gridTemplateColumns: "repeat(7,1fr)", rowGap: 2 }}>{[...letras("dias")].map((s, i) => <span key={"s" + i} style={{ textAlign: "center", fontSize: 14, color: "#A08D5E", height: 26 }}>{s}</span>)}
      {Array.from({ length: 36 }, (_, i) => { const n = i - 4, k = q(0.15 + i * 0.012, 0.45), tem = DIAS[0].includes(n), foi = n === DIAS[1], z = q(0.75, 0.4, mola); return n < 1 ? <i key={i} /> : <span key={i} style={{ height: 40, display: "grid", placeItems: "center", position: "relative", fontSize: 17, fontWeight: tem ? 500 : 400, opacity: k, color: foi && z > 0.5 ? "#F3E2B4" : tem ? "#3F3420" : "#B9AD8F" }}>{tem && <i style={{ position: "absolute", width: 38, height: 38, borderRadius: "50%", background: foi && z > 0.5 ? "#2F2A23" : "linear-gradient(90deg,#E6CC8C,#EEDCAF)", transform: `scale(${foi ? 1 + 0.16 * Math.sin(Math.min(1, z) * Math.PI) : k})` }} />}<b style={{ position: "relative", fontWeight: "inherit" }}>{n}</b></span>; })}</div>
    {["9h", "10h30", "14h", "16h"].map((h, i) => <Peca key={h} at={0.35 + i * 0.06} x={24 + i * 92} y={412} w={84} h={50} e={mola} dy={30} sel={false} style={{ borderRadius: 25, display: "grid", placeItems: "center", fontSize: 18, fontWeight: 500, color: "#3F3420", background: i === 0 ? C.bt : "#fff" }}>{h}</Peca>)}</>,
  ({ F }) => <><Base cor="#2F2A23" de="100% 50%" />
    <Linhas at={0.1} x={24} y={30} l={["Chame no", "WhatsApp"]} t={72} cor="#FBF4E2" cores={[undefined, "#E1C88C"]} />
    <Peca at={0.3} x={104} y={226} w={280} h={60} dx={50} dy={0} sel={false} style={{ background: "#FBF4E2", color: "#2F2A23", borderRadius: "22px 22px 6px 22px", display: "grid", placeItems: "center", fontSize: 18.500 }}>Quero um horário em janeiro</Peca>
    <Peca at={0.5} x={24} y={300} w={236} h={60} dx={-50} dy={0} sel={false} style={{ background: C.bt, color: "#3F3420", borderRadius: "22px 22px 22px 6px", display: "grid", placeItems: "center", fontSize: 18.500, fontWeight: 500 }}>Tenho dia 12, às 9h</Peca>
    <Marca at={0.6} F={F} cor="#FBF4E2" fundo={C.bt} letra="#3F3420" /></>,
];

/* ---------- clínica: círculos grandes, ar de guia do paciente ---------- */
const clinicas = [
  ({ F }) => <><Base cor="#D9EFEC" de="0% 0%" />
    <Peca at={0.35} d={0.8} x={100} y={172} w={340} h={340} esc={0.4} dy={60} sel={false} style={{ borderRadius: "50%", border: "2px solid #FF9478" }} />
    <Peca at={0.45} d={0.85} x={118} y={190} w={304} h={304} esc={0.6} dy={90} style={{ borderRadius: "50%", overflow: "hidden" }}><Foto f="foto-como-reduzir-faltas-de-pacientes.webp" pos="27% 50%" /></Peca>
    <Linhas at={0.2} x={22} y={58} l={["Primeira", "consulta"]} t={76} cor="#0E3F45" lh={0.98} />
    <Etiqueta at={0.1} x={22} y={20} w={142} txt="Guia do paciente" fundo="#0E3F45" cor="#D9EFEC" />
    <Peca at={1.05} x={26} y={318} w={74} h={74} r={-120} dy={0} esc={0.2} e={mola}><svg width="74" height="74" viewBox="0 0 74 74"><path d="M26 0h22v26h26v22H48v26H26V48H0V26h26z" fill="#FF9478" /></svg></Peca>
    <Marca at={1.25} w={182} faixa="#FFFFFF" F={F} cor="#0E3F45" fundo="#0E3F45" letra="#D9EFEC" /><Seta at={1.45} cor="#0E3F45" fundo="#fff" />
    <Autor pontos={[[0, 60, 440], [0.2, 330, 170], [0.45, 300, 400], [1.05, 92, 392], [1.4, 360, 466]]} /></>,
  ({ q }) => <><Base cor="#0E3F45" de="100% 50%" />
    <Linhas at={0.1} x={24} y={26} l={["O que levar"]} t={56} cor="#D9EFEC" />
    {[["Documento com foto", ["M3 6h18v12H3z", "M7 11.500a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6.500 16c.6-1.400 4.400-1.400 5 0M14.500 10h4M14.500 13.500h4"]], ["Exames recentes", ["M6 3h8l4 4v14H6z", "M9 12l2 2 4-4M9 17.500h6"]], ["Remédios em uso", ["M8.500 15.500l7-7a3.500 3.500 0 0 1 5 5l-7 7a3.500 3.500 0 0 1-5-5z", "M12 12l5 5"]]].map(([n, d], i) => <Peca key={n} at={0.2 + i * 0.12} x={24} y={122 + i * 112} w={360} h={98} dx={90} dy={0} sel={false} style={{ background: i === 1 ? "#FF9478" : "#D9EFEC", borderRadius: 26, display: "flex", alignItems: "center", gap: 18, padding: "0 20px" }}><span style={{ width: 58, height: 58, borderRadius: "50%", background: "#0E3F45", display: "grid", placeItems: "center", flex: "none" }}><Icone d={d} cor="#D9EFEC" k={q(0.4 + i * 0.12, 0.7)} /></span><span style={{ fontSize: 23, fontWeight: 500, color: "#0E3F45", lineHeight: 1.15 }}>{n}</span></Peca>)}</>,
  ({ q }) => { const k = q(0.25, 0.9, suave), a = -Math.PI / 2 - (Math.PI / 3) * k, g = (r, w) => `${200 + Math.cos(w) * r} ${200 + Math.sin(w) * r}`; return <><Base cor="#FF9478" de="100% 50%" />
    <Peca at={0.1} x={150} y={-62} w={320} h={320} esc={0.5} dy={-60} sel={false}><svg width="320" height="320" viewBox="0 0 400 400"><circle cx="200" cy="200" r="196" fill="#fff" />{k > 0.01 && <path d={`M200 200 L${g(176, a)} A176 176 0 0 1 200 24 Z`} fill="#D9EFEC" />}{Array.from({ length: 12 }, (_, i) => <line key={i} x1={200 + Math.cos(i * 0.5236) * 164} y1={200 + Math.sin(i * 0.5236) * 164} x2={200 + Math.cos(i * 0.5236) * 180} y2={200 + Math.sin(i * 0.5236) * 180} stroke="#0E3F45" strokeWidth="6" strokeLinecap="round" />)}<line x1="200" y1="200" x2={200 + Math.cos(a) * 146} y2={200 + Math.sin(a) * 146} stroke="#0E3F45" strokeWidth="12" strokeLinecap="round" /><line x1="200" y1="200" x2={200 + Math.cos(2.5) * 96} y2={200 + Math.sin(2.5) * 96} stroke="#0E3F45" strokeWidth="14" strokeLinecap="round" /><circle cx="200" cy="200" r="14" fill="#0E3F45" /></svg></Peca>
    <Linhas at={0.2} x={24} y={270} l={["Chegue", "10 minutos", "antes"]} t={66} cor="#0E3F45" lh={1} /></>; },
];

/* ---------- estética: formas orgânicas, rosa e vinho ---------- */
const BOLHA = "57% 43% 46% 54% / 47% 56% 44% 53%", BOLHA2 = "44% 56% 60% 40% / 55% 43% 57% 45%";
const estetica = [
  ({ F }) => <><Base cor="#F6E1D8" de="100% 100%" />
    <Peca at={0.3} d={0.9} x={48} y={166} w={340} h={316} r={-50} esc={0.4} dy={40} sel={false} style={{ borderRadius: BOLHA2, background: "#DE9A8C" }} />
    <Peca at={0.45} d={0.9} x={84} y={158} w={340} h={304} r={22} esc={0.6} dy={70} style={{ borderRadius: BOLHA, overflow: "hidden" }}><Foto f="foto-pacotes-e-sessoes-na-estetica.webp" pos="60% 60%" /></Peca>
    <Linhas at={0.2} x={22} y={22} l={["Limpeza", "de pele"]} t={84} cor="#5B1E32" lh={0.98} />
    <Peca at={1.05} x={22} y={352} w={104} h={104} r={-90} giro={-10} esc={0.2} dy={0} e={mola} style={{ borderRadius: "50%", background: "#5B1E32", color: "#F6E1D8", display: "grid", placeItems: "center", textAlign: "center", fontSize: 18, lineHeight: 1.12, fontWeight: 500 }}><span>Passo<br />a passo</span></Peca>
    <Seta at={1.4} cor="#F6E1D8" fundo="#5B1E32" />
    <Autor pontos={[[0, 360, 60], [0.2, 320, 170], [0.45, 330, 420], [1.05, 110, 440], [1.4, 372, 468]]} /></>,
  ({ q }) => <><Base cor="#5B1E32" de="100% 50%" />
    <Linhas at={0.1} x={24} y={24} l={["Quatro etapas"]} t={50} cor="#F6E1D8" />
    <svg width={LA} height={HA} style={{ position: "absolute", inset: 0 }}><Traco d="M55 138V440" cor="#DE9A8C" e={2} k={q(0.2, 1)} /></svg>
    {["Avaliação da pele", "Higienização", "Extração com cuidado", "Máscara calmante"].map((n, i) => <Peca key={n} at={0.2 + i * 0.1} x={24} y={106 + i * 92} w={360} h={64} dx={70} dy={0} sel={false} style={{ display: "flex", alignItems: "center", gap: 20 }}><span style={{ width: 62, height: 62, borderRadius: i % 2 ? BOLHA2 : BOLHA, background: i % 2 ? "#F6E1D8" : "#DE9A8C", color: "#5B1E32", fontSize: 30, fontWeight: 500, display: "grid", placeItems: "center", flex: "none" }}>{i + 1}</span><span style={{ fontSize: 24, fontWeight: 500, color: "#F6E1D8" }}>{n}</span></Peca>)}</>,
  ({ q }) => <><Base cor="#DE9A8C" de="100% 50%" />
    <Linhas at={0.1} x={24} y={24} l={["Depois", "da sessão"]} t={64} cor="#5B1E32" lh={1} />
    {[["Protetor solar", ["M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8", "M12 2.500v2.200M12 19.300v2.200M2.500 12h2.200M19.300 12h2.200M5.300 5.300l1.500 1.500M17.200 17.200l1.500 1.500M18.700 5.300l-1.500 1.500M6.800 17.200l-1.500 1.500"]], ["Bastante água", ["M12 3c4 5 6 7.800 6 11a6 6 0 0 1-12 0c0-3.200 2-6 6-11z", "M9.500 14.500c.2 1.400 1 2.200 2.300 2.500"]], ["Sem maquiagem hoje", ["M8 13h8v8H8z", "M9.500 13V6.500l5-3V13", "M4 4l16 16"]]].map(([n, d], i) => <Peca key={n} at={0.25 + i * 0.12} x={i === 1 ? 92 : 24} y={178 + i * 100} w={292} h={88} dx={i === 1 ? 70 : -70} dy={0} sel={false} style={{ background: "#F6E1D8", borderRadius: 44, display: "flex", alignItems: "center", gap: 16, paddingLeft: 12 }}><span style={{ width: 64, height: 64, borderRadius: i % 2 ? BOLHA2 : BOLHA, background: "#5B1E32", display: "grid", placeItems: "center", flex: "none" }}><Icone d={d} cor="#F6E1D8" t={32} k={q(0.4 + i * 0.12, 0.8)} /></span><span style={{ fontSize: 21, fontWeight: 500, color: "#5B1E32", lineHeight: 1.1 }}>{n}</span></Peca>)}</>,
];

/* ---------- eventos: convite, arco e jardim ---------- */
const arco = (x, y, w, h) => `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}`;
const eventos = [
  ({ F, q }) => <><Base cor="#1F3B2F" de="50% 100%" />
    <svg width={LA} height={HA} style={{ position: "absolute", inset: 0 }}>{[0, 1, 2].map((i) => <Traco key={i} d={arco(146 - i * 14, 180 - i * 14, 232 + i * 28, 340)} cor="#BBA6E0" e={1.600} k={q(0.4 + i * 0.1, 1.1, suave)} style={{ opacity: 1 - i * 0.28 }} />)}</svg>
    <Peca at={0.5} d={0.9} x={156} y={190} w={212} h={304} dy={180} esc={1} style={{ borderRadius: "106px 106px 0 0", overflow: "hidden" }}><Foto f="foto-orcamento-de-festa-casa-de-eventos.webp" pos="93% 50%" /></Peca>
    <Linhas at={0.2} x={20} y={46} l={["Casamento"]} t={65} cor="#F5F0E2" /><Linhas at={0.75} x={22} y={122} l={["ao ar livre"]} t={46} cor="#BBA6E0" />
    <Peca at={0.95} x={22} y={330} w={112} h={92} dx={-40} dy={0} style={{ color: "#F5F0E2", fontSize: 17, lineHeight: 1.28 }}>Cerimônia no jardim, festa no salão</Peca>
    <Peca at={0.15} x={22} y={20} w={200} h={22} dy={10} sel={false} style={{ color: "#BBA6E0", fontSize: 14.500, fontWeight: 500 }}>Datas de 2027</Peca>
    <Marca at={1.2} w={136} faixa="#1F3B2F" F={F} cor="#F5F0E2" fundo="#BBA6E0" letra="#1F3B2F" /><Seta at={1.4} cor="#1F3B2F" fundo="#F5F0E2" />
    <Autor pontos={[[0, 60, 440], [0.2, 372, 130], [0.5, 330, 440], [0.95, 124, 408], [1.4, 372, 468]]} /></>,
  ({ q }) => <><Base cor="#1F3B2F" de="100% 50%" /><Peca at={0} d={1} h={306} dy={-70} esc={1} sel={false}><Foto f="foto-orcamento-de-festa-casa-de-eventos.webp" pos="10% 50%" /><div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg,#1F3B2F,rgba(31,59,47,.55) 26%,rgba(31,59,47,0) 58%)" }} /></Peca>
    <Etiqueta at={0.15} x={22} y={22} w={92} txt="O salão" fundo="#F5F0E2" cor="#1F3B2F" />
    <div style={{ position: "absolute", left: 16, top: 258, fontSize: 178, lineHeight: 0.9, fontWeight: 500, color: "#F5F0E2", fontVariantNumeric: "tabular-nums" }}>{Math.round(220 * q(0.15, 0.9))}</div>
    <Linhas at={0.4} x={24} y={430} l={["convidados à mesa"]} t={29} cor="#BBA6E0" /></>,
  ({ F }) => <><Base cor="#BBA6E0" de="100% 50%" />
    <Peca at={0.15} d={0.8} x={30} y={38} w={348} h={416} dy={110} r={-7} giro={-2} sel={false} style={{ background: "radial-gradient(circle at 0 286px,transparent 15px,#F5F0E2 15.500px) 0 0/51% 100% no-repeat,radial-gradient(circle at 100% 286px,transparent 15px,#F5F0E2 15.500px) 100% 0/51% 100% no-repeat", borderRadius: 26 }}>
      <Linhas at={0.3} x={28} y={34} l={["Venha", "conhecer"]} t={64} cor="#1F3B2F" lh={1} sel={false} /><div style={{ position: "absolute", left: 28, top: 182, fontSize: 19, lineHeight: 1.35, color: "#1F3B2F" }}>Uma visita pelo jardim<br />e pelo salão, com a Lívia</div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 285, borderTop: "2px dashed #BBA6E0" }} />
      <div style={{ position: "absolute", left: 28, top: 312, display: "flex", gap: 36, color: "#1F3B2F" }}>{[["Dia", "Sábado"], ["Hora", "10h"]].map(([a, b]) => <div key={a}><div style={{ fontSize: 15, color: "#7D6AA6" }}>{a}</div><div style={{ fontSize: 34, fontWeight: 500, lineHeight: 1.15 }}>{b}</div></div>)}</div></Peca></>,
];

/* ---------- advocacia: sóbria, de jornal, só informação ---------- */
const advocacia = [
  ({ F, q }) => <><Base cor="#F3EEE3" de="0% 0%" />
    <Peca at={0.35} d={0.8} x={262} y={0} w={146} h={304} dy={-120} esc={1} style={{ overflow: "hidden", background: "#17202E" }}><Foto f="foto-prazos-e-processos-no-escritorio-de-advocacia.webp" pos="92% 0%" style={{ filter: "grayscale(1) contrast(1.08) brightness(1.1)" }} /><div style={{ position: "absolute", inset: 0, background: "#17202E", mixBlendMode: "soft-light", opacity: 0.7 }} /></Peca>
    <Peca at={0.8} x={262} y={304} w={146} h={188} dx={80} dy={0} esc={1} style={{ background: "#8A2B37", color: "#F3EEE3", display: "grid", placeItems: "center", fontSize: 112, fontWeight: 400 }}>§</Peca>
    <svg width={LA} height={HA} style={{ position: "absolute", inset: 0 }}><Traco d="M22 54H240" cor="#17202E" e={1.500} k={q(0.2, 0.8)} /><Traco d="M22 420H240" cor="#17202E" e={1.500} k={q(0.3, 0.8)} /></svg>
    <Peca at={0.15} x={22} y={24} w={200} h={20} dy={8} sel={false} style={{ fontSize: 14.500, fontWeight: 500, color: "#17202E" }}>Direito do trabalho</Peca>
    <Linhas at={0.45} x={21} y={92} l={["Fui", "demitido."]} t={52} cor="#17202E" lh={1.02} /><Linhas at={0.95} x={21} y={248} l={["E agora?"]} t={52} cor="#8A2B37" />
    <Peca at={1.2} x={22} y={434} w={220} h={40} dy={10} sel={false} style={{ fontSize: 14.500, lineHeight: 1.32, color: "#17202E" }}><b style={{ fontWeight: 500 }}>Moreira & Lima</b><br />Conteúdo informativo</Peca>
    <Autor pontos={[[0, 60, 440], [0.35, 340, 270], [0.6, 236, 200], [0.95, 232, 300], [1.25, 360, 450]]} /></>,
  ({ q }) => <><Base cor="#17202E" de="100% 50%" />
    <Linhas at={0.1} x={24} y={26} l={["Confira", "no termo"]} t={58} cor="#F3EEE3" lh={1} />
    {["Saldo de salário", "Férias e um terço", "13º proporcional", "FGTS e aviso prévio"].map((n, i) => { const k = q(0.2 + i * 0.1, 0.7), v = q(0.45 + i * 0.1, 0.5); return <React.Fragment key={n}><div style={{ ...caixa(24, 168 + i * 74, 360 * k, 1.5), background: "rgba(243,238,227,.35)" }} /><div style={{ ...caixa(24, 168 + i * 74, 360, 74), display: "flex", alignItems: "center", justifyContent: "space-between", opacity: k, color: "#F3EEE3", fontSize: 24, fontWeight: 500 }}>{n}<span style={{ width: 32, height: 32, borderRadius: 8, background: "#8A2B37", display: "grid", placeItems: "center" }}><Icone d="M5 12.500l4.600 4.600L19 7.500" cor="#F3EEE3" t={21} e={2.8} k={v} /></span></div></React.Fragment>; })}</>,
  ({ q }) => <><Base cor="#8A2B37" de="100% 50%" />
    <div style={{ position: "absolute", left: 18, top: 8, display: "flex", alignItems: "baseline", gap: 14, color: "#F3EEE3", fontWeight: 500 }}><span style={{ fontSize: 250, lineHeight: 1, transform: `translateY(${(1 - q(0.1, 0.8)) * 60}px)`, opacity: q(0.1, 0.5) }}>2</span><span style={{ fontSize: 66, opacity: q(0.3, 0.5) }}>anos</span></div>
    <Linhas at={0.35} x={24} y={272} l={["para entrar com a ação,", "contados do fim", "do contrato."]} t={30} cor="#F3EEE3" lh={1.2} sel={false} />
    <div style={{ ...caixa(24, 420, 360 * q(0.4, 0.8), 1.5), background: "rgba(243,238,227,.45)" }} /><Peca at={0.5} x={24} y={432} w={360} h={40} dy={10} sel={false} style={{ fontSize: 14.500, lineHeight: 1.35, color: "#F3EEE3" }}>Constituição Federal, art. 7º, XXIX.<br />Conteúdo informativo.</Peca></>,
];

/* ---------- contabilidade: números e medidor, azul e amarelo ---------- */
const contabilidade = [
  ({ F, q }) => { const k = q(0.75, 1.1, suave), a = Math.PI * (1 + 0.8 * k); return <><Base cor="#1B3BD6" de="0% 100%" />
    <Linhas at={0.25} x={12} y={-8} l={["MEI"]} t={206} cor="#E9EEFF" lh={1.06} />
    <Peca at={0.45} d={0.7} x={214} y={202} w={172} h={216} dx={70} dy={30} r={10} giro={4} sel={false} style={{ background: "#FFC93C", borderRadius: 28 }} />
    <Peca at={0.55} d={0.8} x={206} y={196} w={178} h={216} dx={60} dy={90} style={{ borderRadius: 28, overflow: "hidden" }}><Foto f="foto-sistema-para-escritorio-de-contabilidade.webp" pos="36% 30%" z={1.12} /></Peca>
    <Peca at={0.8} x={22} y={236} w={156} h={84} dy={24}><svg width="156" height="84" viewBox="0 0 156 84"><path d="M12 78a66 66 0 0 1 132 0" fill="none" stroke="rgba(233,238,255,.28)" strokeWidth="18" strokeLinecap="round" /><path d="M12 78a66 66 0 0 1 132 0" fill="none" stroke="#FFC93C" strokeWidth="18" strokeLinecap="round" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - 0.8 * k} /><line x1="78" y1="78" x2={78 + Math.cos(a) * 46} y2={78 + Math.sin(a) * 46} stroke="#E9EEFF" strokeWidth="5" strokeLinecap="round" /><circle cx="78" cy="78" r="6" fill="#E9EEFF" /></svg></Peca>
    <Linhas at={1} x={22} y={340} l={["De olho", "no limite"]} t={40} cor="#fff" lh={1.06} />
    <Marca at={1.25} F={F} cor="#E9EEFF" fundo="#FFC93C" letra="#14256E" /><Seta at={1.45} cor="#14256E" fundo="#FFC93C" />
    <Autor pontos={[[0, 350, 430], [0.25, 350, 170], [0.55, 350, 380], [0.8, 168, 308], [1, 190, 418], [1.45, 372, 468]]} /></>; },
  ({ q }) => <><Base cor="#E9EEFF" de="100% 50%" />
    <Linhas at={0.1} x={24} y={24} l={["Some", "mês a mês"]} t={58} cor="#14256E" lh={1} />
    {Array.from({ length: 12 }, (_, i) => { const h = 22 + i * 19.500, k = q(0.2 + i * 0.045, 0.6, mola); return <React.Fragment key={i}><div style={{ ...caixa(24 + i * 30.400, 452 - h * k, 24, h * k), borderRadius: 7, background: i > 9 ? "#FFC93C" : "#1B3BD6" }} /><span style={{ ...caixa(24 + i * 30.400, 458, 24, 18), textAlign: "center", fontSize: 13, color: "#5566B0" }}>{letras("meses")[i]}</span></React.Fragment>; })}
    <div style={{ ...caixa(24, 190, 360 * q(0.3, 0.8), 0), borderTop: "2.5px dashed #14256E" }} /><Peca at={0.5} x={24} y={160} w={150} h={24} dy={8} sel={false} style={{ fontSize: 16, fontWeight: 500, color: "#14256E" }}>Limite do ano</Peca></>,
  () => <><Base cor="#FFC93C" de="100% 50%" />
    <Linhas at={0.1} x={24} y={24} l={["Passou", "do limite?"]} t={68} cor="#14256E" lh={1} />
    {["Separe as notas do ano", "Fale com o contador", "Veja o que muda agora"].map((n, i) => <Peca key={n} at={0.25 + i * 0.12} x={24} y={192 + i * 92} w={360} h={78} dx={80} dy={0} sel={false} style={{ background: i === 1 ? "#1B3BD6" : "#fff", color: i === 1 ? "#fff" : "#14256E", borderRadius: 24, display: "flex", alignItems: "center", gap: 16, paddingLeft: 14, fontSize: 21, fontWeight: 500 }}><span style={{ width: 50, height: 50, borderRadius: 16, background: i === 1 ? "#FFC93C" : "#1B3BD6", color: i === 1 ? "#14256E" : "#fff", display: "grid", placeItems: "center", fontSize: 25 }}>{i + 1}</span>{n}</Peca>)}</>,
];

/* ---------- restaurante: o prato saindo da página, com a letra atrás do manjericão ---------- */
const restaurantes = [
  ({ F }) => <><Base cor="#B4532A" de="50% 100%" />
    <Peca at={0.3} d={0.8} x={22} y={138} w={364} h={364} esc={0.3} dy={60} sel={false} style={{ borderRadius: "50%", border: "2px solid #F0B44C" }} />
    <Linhas at={0.25} x={27} y={50} l={["Lasanha"]} t={92} cor="#FBEFD9" />
    <Peca at={0.5} d={0.9} x={34} y={150} w={340} h={340} dy={150} r={6} esc={0.8} style={{ borderRadius: "50%", overflow: "hidden", background: "#F0B44C" }}><Foto f="prato.jpg" /></Peca>
    <Peca at={0.5} d={0.9} x={34} y={150} w={340} h={340} dy={150} r={6} esc={0.8} sel={false}><Foto f="prato-frente.webp" style={{ clipPath: "polygon(22% 0,100% 0,100% 21%,62% 26%,22% 26%)" }} /></Peca>
    <Peca at={0.15} x={20} y={20} w={200} h={24} dy={10} sel={false} style={{ color: "#F0B44C", fontSize: 19, fontWeight: 500 }}>Hoje no jantar</Peca>
    <Peca at={1.15} x={14} y={376} w={104} h={104} r={140} giro={-12} esc={0.2} dy={0} e={mola} style={{ borderRadius: "50%", background: "#F0B44C", color: "#5A240E", display: "grid", placeItems: "center", textAlign: "center", fontSize: 19, lineHeight: 1.08, fontWeight: 500, boxShadow: "0 12px 26px rgba(60,20,4,.35)" }}><span>Prato<br />do dia</span></Peca>
    <Seta at={1.4} cor="#5A240E" fundo="#FBEFD9" />
    <Autor pontos={[[0, 340, 440], [0.25, 372, 160], [0.5, 330, 440], [1.15, 104, 456], [1.5, 372, 468]]} /></>,
  ({ q }) => <><Base cor="#FBEFD9" de="100% 50%" />
    <Linhas at={0.1} x={24} y={22} l={["Feita em camadas"]} t={42} cor="#B4532A" />
    <Peca at={0.1} d={0.9} x={150} y={112} w={290} h={340} dx={120} dy={0} esc={1} sel={false} style={{ borderRadius: "36px 0 0 36px", overflow: "hidden" }}><Img src={arq("_comum/prato.jpg")} style={{ position: "absolute", width: 340, left: -24, top: 0 }} /></Peca>
    {[["Queijo", "gratinado", 150, 246, 212], ["Molho", "de tomate", 254, 232, 276], ["Massa", "aberta aqui", 358, 268, 318]].map(([a, b, y, px, py], i) => { const k = q(0.35 + i * 0.14, 0.6); return <React.Fragment key={a}><Linhas at={0.3 + i * 0.14} x={24} y={y} l={[a, b]} t={21} cor="#5A240E" cores={["#B4532A"]} lh={1.16} sel={false} />
      <svg width={LA} height={HA} style={{ position: "absolute", inset: 0 }}><Traco d={`M130 ${y + 24}H${mix(130, px, 0.5)}L${px} ${py + 20}`} cor="#fff" e={4.500} k={k} /><Traco d={`M130 ${y + 24}H${mix(130, px, 0.5)}L${px} ${py + 20}`} cor="#B4532A" e={2} k={k} /><circle cx={px} cy={py + 20} r={8 * q(0.6 + i * 0.14, 0.4, mola)} fill="#B4532A" stroke="#fff" strokeWidth="3" /></svg></React.Fragment>; })}</>,
  ({ q }) => <><Base cor="#F0B44C" de="100% 50%" />
    <Peca at={0.1} d={0.9} x={150} y={-58} w={330} h={330} r={40} esc={0.7} dy={-40} sel={false}><svg width="330" height="330" viewBox="0 0 330 330">{[0, 90, 180, 270].map((g) => <rect key={g} x="125" y="8" width="80" height="60" rx="22" fill="#5A240E" transform={`rotate(${g + 45} 165 165)`} />)}<circle cx="165" cy="165" r="122" fill="#B4532A" /><circle cx="165" cy="165" r="112" fill="#BF5E33" />{[45, 135, 225, 315].map((g) => <g key={g} transform={`rotate(${g} 165 165)`}><circle cx="165" cy="92" r="31" fill="#FBEFD9" /><circle cx="165" cy="92" r="21" fill="none" stroke="#E5CFA6" strokeWidth="2" /><path d="M124 76v32M206 76v32" stroke="#FBEFD9" strokeWidth="4" strokeLinecap="round" /></g>)}<circle cx="165" cy="165" r="17" fill="#3E6B34" /><circle cx="165" cy="165" r="8" fill="#F0B44C" /></svg></Peca>
    <Linhas at={0.15} x={22} y={238} l={["Reserve", "a sua mesa"]} t={68} cor="#5A240E" lh={1} />
    <Peca at={0.45} x={24} y={410} w={270} h={52} dx={-50} dy={0} sel={false} style={{ background: "#B4532A", color: "#FBEFD9", borderRadius: 26, display: "grid", placeItems: "center", fontSize: 19, fontWeight: 500 }}>Jantar a partir das 18h</Peca></>,
];

/* ---------- loja: lilás, preto e verde-limão, com a foto recortada ---------- */
const ESTRELA = Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? 49 : 41, a = (i / 32) * Math.PI * 2; return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`; }).join(" ");
const PECAS = [["Blusa", "de tricô", "#E3F25C", <><path d="M33 20L20 28 6 74l12 6 9-25v45h46V55l9 25 12-6-14-46-13-8c-6 9-28 9-34 0z" fill="#FF8FB8" /><path d="M27 92h46M33 20c6 14 28 14 34 0M34 44v40M42 40v44M50 40v44M58 40v44M66 44v40" stroke="#C9507F" strokeWidth="1.8" fill="none" /></>], ["Blazer", "de linho", "#CDBBF7", <><path d="M31 16L14 26 8 84l12 2 6-34v50h48V52l6 34 12-2-6-58-17-10-11 3-8 36-8-36z" fill="#F4EFE6" /><path d="M42 19l-6 14 14 22 14-22-6-14M50 55v47M30 78h12M58 78h12" stroke="#A89B86" strokeWidth="1.8" fill="none" /><circle cx="54" cy="66" r="2.200" fill="#A89B86" /></>], ["Calça", "reta", "#FF8FB8", <><path d="M31 10h38l7 96H56L50 44l-6 62H24z" fill="#2E3A8C" /><path d="M30 18h40M50 18v26M34 20c0 8-2 11-5 12M66 20c0 8 2 11 5 12" stroke="#8D99E8" strokeWidth="1.8" fill="none" /></>]];
const lojas = [
  ({ q }) => <><Base cor="#CDBBF7" de="100% 0%" />
    <Peca at={0.2} d={0.8} x={112} y={158} w={300} h={300} esc={0.2} dy={0} sel={false} style={{ borderRadius: "50%", background: "#FF8FB8" }} /><Linhas at={0.25} x={20} y={48} l={["Chegou"]} t={102} cor="#1A1426" />
    <Peca at={0.55} d={0.85} x={50} y={140} w={341} h={300} dx={60} dy={130} esc={1} style={{ clipPath: "inset(0 0 0 41%)" }}><Foto f="loja.webp" /></Peca>
    <Peca at={1.1} x={18} y={222} w={118} h={118} r={-160} esc={0.2} dy={0} e={mola}><svg width="118" height="118" viewBox="0 0 100 100" style={{ position: "absolute", transform: `rotate(${(1 - q(1.1, 1)) * -90}deg)` }}><polygon points={ESTRELA} fill="#E3F25C" /></svg><div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", fontSize: 19, lineHeight: 1.08, fontWeight: 500, color: "#1A1426", transform: "rotate(-10deg)" }}><span>Nova<br />coleção</span></div></Peca>
    <Peca at={1.3} x={0} y={438} w={LA} h={54} dy={54} esc={1} sel={false} style={{ background: "#1A1426", color: "#CDBBF7", display: "flex", alignItems: "center", paddingLeft: 22, fontSize: 18, fontWeight: 500 }}>Tricô, linho e peças leves</Peca><Seta at={1.45} y={445} cor="#1A1426" fundo="#E3F25C" />
    <Autor pontos={[[0, 60, 440], [0.25, 372, 140], [0.55, 350, 400], [1.1, 124, 326], [1.45, 372, 470]]} /></>,
  ({ q }) => <><Base cor="#1A1426" de="100% 50%" />
    <Linhas at={0.1} x={24} y={22} l={["Três peças", "novas"]} t={60} cor="#F3ECFF" lh={1} />
    {PECAS.map(([a, b, cor, svg], i) => <Peca key={a} at={0.2 + i * 0.12} x={20 + i * 125} y={170 + (i === 1 ? 26 : 0)} w={118} h={276} dy={150} r={i - 1} e={mola} sel={false} style={{ background: cor, borderRadius: 22 }}><svg width="118" height="150" viewBox="0 2 100 110" style={{ position: "absolute", left: 0, top: 20, transform: `rotate(${(1 - q(0.35 + i * 0.12, 0.9, mola)) * 16}deg)`, transformOrigin: "50% 0" }}>{svg}</svg><div style={{ position: "absolute", left: 14, bottom: 16, fontSize: 20, lineHeight: 1.12, fontWeight: 500, color: "#1A1426" }}>{a}<br />{b}</div></Peca>)}</>,
  ({ F, q }) => <><Base cor="#E3F25C" de="100% 50%" />
    <Linhas at={0.1} x={22} y={26} l={["Prove", "na loja"]} t={88} cor="#1A1426" lh={0.98} />
    <Peca at={0.3} d={0.8} x={20} y={236} w={330} h={132} dx={-120} dy={0} r={-10} giro={-4} sel={false} style={{ background: "#1A1426", clipPath: "polygon(0 0,82% 0,100% 50%,82% 100%,0 100%)" }}><div style={{ position: "absolute", left: 24, top: 24, color: "#CDBBF7", fontSize: 33, lineHeight: 1.22, fontWeight: 500 }}>Ou peça pelo<br />WhatsApp</div><i style={{ position: "absolute", right: 26, top: 56, width: 20, height: 20, borderRadius: "50%", background: "#E3F25C" }} /></Peca>
    <svg width={LA} height={HA} style={{ position: "absolute", inset: 0 }}><Traco d="M314 291c30-18 60-10 100-52" cor="#1A1426" e={3} k={q(0.6, 0.7)} /></svg>
    <Marca at={0.5} F={F} cor="#1A1426" fundo="#1A1426" letra="#E3F25C" /></>,
];

/* ---------- engenharia: o prédio, o raio e o caminho até o chão ---------- */
const RAIO = "M96 0L22 122H74L34 250L150 92H92L128 0Z";
const Janelas = ({ x, y, col, lin, w, h, gx, gy, acesas, cor, q, at }) => Array.from({ length: col * lin }, (_, i) => { const c = i % col, l = Math.floor(i / col), on = acesas.includes(i), k = q(at + i * 0.018, 0.4); return <rect key={i} x={x + c * gx} y={y + l * gy} width={w} height={h} rx="2" fill={on ? "#FFD9A8" : cor} opacity={on ? 0.25 + 0.75 * k : 1} />; });
const engenharia = [
  ({ F, q }) => { const r = q(0.55, 0.4, suave), luz = q(0.95, 0.6); return <><Base cor="#FF6A2B" de="100% 0%" />
    <Peca at={0.25} d={0.85} x={168} y={196} w={240} h={296} dy={200} esc={1} sel={false}><svg width="240" height="296" viewBox="0 0 240 296"><path d="M34 296V150H94V296z" fill="#D94F17" /><path d="M78 296V94H214V296z" fill="#262B31" /><path d="M200 296V176H240V296z" fill="#171B1F" />
      <Janelas x={95} y={114} col={4} lin={6} w={18} h={16} gx={29} gy={31} acesas={[1, 4, 6, 11, 14, 16, 21]} cor="#3A4149" q={q} at={1} /><Janelas x={214} y={192} col={1} lin={3} w={14} h={13} gx={0} gy={31} acesas={[1]} cor="#2B3137" q={q} at={1.1} /></svg></Peca>
    <svg width={LA} height={HA} style={{ position: "absolute", inset: 0 }}><Traco d="M314 292V238" cor="#262B31" e={5} k={q(0.7, 0.35)} /><Traco d="M314 238a86 86 0 0 0-86 84M314 238a86 86 0 0 1 86 84" cor="#EFEDE6" e={2} k={q(1.05, 0.7)} style={{ opacity: 0.85 }} /></svg>
    <Peca at={0.55} d={0.45} x={284} y={-40} w={134} h={276} dy={-170} esc={1} e={mola}><svg width="134" height="276" viewBox="0 0 152 250" preserveAspectRatio="none" style={{ overflow: "visible" }}><path d={RAIO} fill="#EFEDE6" /></svg></Peca>
    <div style={{ position: "absolute", left: 314 - 60, top: 238 - 60, width: 120, height: 120, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,244,222,.95),rgba(255,244,222,0) 66%)", opacity: r * (1 - luz * 0.55), transform: `scale(${mix(0.2, 1, r)})` }} />
    <Linhas at={0.2} x={22} y={62} l={["Seu", "para-raios", "está em dia?"]} t={46} cor="#262B31" lh={1.04} cores={[undefined, undefined, "#FFF6E8"]} />
    <Etiqueta at={0.1} x={22} y={20} w={126} txt="Laudo do SPDA" fundo="#262B31" cor="#EFEDE6" />
    <Marca at={1.25} w={190} F={F} cor="#262B31" fundo="#262B31" letra="#EFEDE6" /><Seta at={1.45} cor="#262B31" fundo="#EFEDE6" />
    <Autor pontos={[[0, 60, 440], [0.25, 330, 440], [0.55, 380, 120], [0.95, 330, 250], [1.45, 372, 468]]} /></>; },
  ({ q }) => { const A = [["Captor", "no topo", 24, 148, "M128 172H226V128"], ["Descida", "na parede", 24, 252, "M142 276H186"], ["Aterramento", "no solo", 24, 356, "M178 380H206V404"]]; return <><Base cor="#262B31" de="100% 50%" />
    <Linhas at={0.1} x={24} y={24} l={["O que a", "vistoria confere"]} t={46} cor="#EFEDE6" lh={1.04} />
    <svg width={LA} height={HA} style={{ position: "absolute", inset: 0 }}><path d="M0 404H408V492H0z" fill="#171B1F" /><path d="M204 404V196H366V404z" fill="#3A4149" opacity={q(0.1, 0.6)} />
      <Janelas x={222} y={216} col={4} lin={5} w={20} h={18} gx={35} gy={36} acesas={[2, 5, 11, 12, 18]} cor="#4B545D" q={q} at={0.3} />
      <Traco d="M285 196V140" cor="#FF6A2B" e={5} k={q(0.25, 0.4)} /><Traco d="M285 182H192V404" cor="#FF6A2B" e={4} k={q(0.35, 0.8)} /><Traco d="M285 182H378V404" cor="#FF6A2B" e={4} k={q(0.35, 0.8)} /><Traco d="M192 404V462M170 462H214M178 472H206M186 482H198M378 404V462M356 462H400M364 472H392M372 482H384" cor="#FF6A2B" e={4} k={q(0.75, 0.6)} /></svg>
    {A.map(([a, b, x, y], i) => <Peca key={a} at={0.3 + i * 0.14} x={x} y={y} w={152} h={72} dx={-60} dy={0} sel={false} style={{ background: i === 1 ? "#FF6A2B" : "#EFEDE6", color: "#262B31", borderRadius: 18, padding: "13px 16px", boxSizing: "border-box" }}><div style={{ fontSize: 20, fontWeight: 500, lineHeight: 1.15 }}>{a}</div><div style={{ fontSize: 15, opacity: 0.8 }}>{b}</div></Peca>)}</>; },
  ({ F, q }) => <><Base cor="#EFEDE6" de="100% 50%" />
    <Linhas at={0.1} x={24} y={28} l={["O aviso chega", "antes de vencer"]} t={47} cor="#262B31" lh={1.04} cores={[undefined, "#E2551A"]} />
    <Peca at={0.2} d={0.8} x={54} y={160} w={252} h={300} dy={140} r={-9} giro={-4} sel={false} style={{ background: "#fff", borderRadius: 18, boxShadow: "0 20px 44px rgba(38,43,49,.2)" }}>
      <svg width="252" height="300" viewBox="0 0 252 300" style={{ position: "absolute", inset: 0 }}><rect x="24" y="26" width="40" height="40" rx="10" fill="#FF6A2B" /><path d="M47 32l-12 16h8l-4 12 14-17h-9z" fill="#fff" />{[0, 1, 2, 3].map((i) => <Traco key={i} d={`M24 ${136 + i * 24}H${[228, 206, 220, 150][i]}`} cor="#DAD6CB" e={7} k={q(0.4 + i * 0.07, 0.5)} />)}</svg>
      <div style={{ position: "absolute", left: 76, top: 24, color: "#262B31" }}><div style={{ fontSize: 19, fontWeight: 500 }}>Laudo do SPDA</div><div style={{ fontSize: 14.500, color: "#767C83" }}>Edifício Aurora</div></div>
      <div style={{ position: "absolute", left: 24, top: 92, fontSize: 15, color: "#262B31", fontWeight: 500 }}>Medições e fotos da visita</div><div style={{ position: "absolute", left: 24, bottom: 24, fontSize: 15, color: "#767C83" }}>Vale até<div style={{ fontSize: 23, fontWeight: 500, color: "#262B31" }}>27/12/2026</div></div></Peca>
    <Peca at={0.55} x={192} y={306} w={196} h={84} dx={80} dy={0} r={10} giro={3} e={mola} sel={false} style={{ background: "#262B31", color: "#EFEDE6", borderRadius: 22, boxShadow: "0 16px 34px rgba(38,43,49,.3)", padding: "15px 18px", boxSizing: "border-box" }}><div style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.15, whiteSpace: "nowrap" }}>Faltam 12 dias</div><div style={{ fontSize: 14.500, color: "#FF9A6C" }}>Hora de renovar</div></Peca></>,
];

export const ARTES = { geral, clinicas, estetica, eventos, advocacia, contabilidade, restaurantes, lojas, engenharia };

/* o carrossel: lt = segundos desde que a IA começa a montar; cheio = a capa pronta (a abertura e o fim do filme) */
export const ondeEsta = (lt, cheio) => (cheio ? 0 : p(lt, PASSA.p2, 0.65, suave) + p(lt, PASSA.p3, 0.65, suave) - 2 * p(lt, PASSA.volta, 0.8, suave));
export const Carrossel = ({ id, F, lt, cheio }) => {
  const pos = ondeEsta(lt, cheio), fim = cheio || lt > PASSA.p2, de = [0, PASSA.p2 + 0.12, PASSA.p3 + 0.12];
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#F6F1E5" }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: grade("rgba(143,107,30,.28)").split(" 0 0 ")[0], backgroundSize: "17px 17px" }} />
    {ARTES[F.base || id].map((Pagina, i) => { if (Math.abs(pos - i) >= 1) return null; const t = i ? lt - de[i] : lt, pronta = i ? cheio : fim, q = (at, d = 0.6, e = sai) => (pronta ? 1 : p(t, at, d, e));
      return <div key={i} style={{ position: "absolute", left: (i - pos) * LA, top: 0, width: LA, height: HA, overflow: "hidden" }}><Ctx.Provider value={{ q, t: pronta ? 99 : t, monta: !i && !fim }}><Pagina F={F} q={q} t={pronta ? 99 : t} /></Ctx.Provider></div>; })}
  </div>;
};
/* uma página parada, para as capas da tela Conteúdos (renderizar.mjs --artes) */
export const Pagina = ({ id, F, n }) => { const Uma = ARTES[F.base || id][n - 1], q = () => 1; return <div style={{ position: "relative", width: LA, height: HA, overflow: "hidden", fontFamily: "Geist, sans-serif" }}><Ctx.Provider value={{ q, t: 99, monta: false }}><Uma F={F} q={q} t={99} /></Ctx.Provider></div>; };
