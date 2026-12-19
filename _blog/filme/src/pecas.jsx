import React from "react";
import { Img, interpolate } from "remotion";
import { arq, C, Certo, mola, mix, p, sai } from "./base.jsx";

const SOMBRA = "0 2px 4px rgba(63,48,16,.06), 0 18px 40px rgba(63,48,16,.14), 0 50px 110px rgba(63,48,16,.18)";
const PRESO = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const Bola = ({ sigla, t = 44, f = 16 }) => <span style={{ width: t, height: t, borderRadius: "50%", flex: "none", display: "grid", placeItems: "center", background: C.bt, color: C.letra, fontSize: f, fontWeight: 600 }}>{sigla}</span>;

/* ---------- o painel real: no computador (1440 x 900) ou no celular (390 x 844) ---------- */
export const TELA = { largo: [1440, 900], celular: [390, 844] };
const Tam = React.createContext(TELA.largo);
const Tela = ({ id, f, k = 1, y = 0 }) => { const [w, h] = React.useContext(Tam); return k <= 0 ? null : <div style={{ position: "absolute", inset: 0, opacity: k, transform: y ? `translateY(${y}px)` : undefined }}><Img src={arq(`${id}/${f}.png`)} style={{ width: w, height: h, display: "block" }} /></div>; };
/* um pedaço da tela, no lugar dele, que entra com movimento próprio */
const Recorte = ({ id, f, r, folga = 6, k, y = 14, esc = 1, raio = 0 }) => { const [w, h] = React.useContext(Tam); return k <= 0 ? null : <div style={{ position: "absolute", left: r[0] - folga, top: r[1] - folga, width: r[2] + folga * 2, height: r[3] + folga * 2, overflow: "hidden", borderRadius: raio, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * y}px) scale(${mix(esc, 1, k)})` }}><Img src={arq(`${id}/${f}.png`)} style={{ position: "absolute", left: -(r[0] - folga), top: -(r[1] - folga), width: w, height: h, maxWidth: "none" }} /></div>; };

export const Painel = ({ t, id, M, T, temDepois, fosco = 0, cel }) => {
  const [W, H] = cel ? TELA.celular : TELA.largo, letra = cel ? 16 : 15;
  // qual página está aberta, com a troca de uma para a outra
  const troca = (de) => p(t, de, 0.45), A = M.assist, R = M.resposta, txt = M.pergunta, D = M.destino && M.destino.alvo;
  const d = troca(T.abreDestino), a = troca(T.abreAssist), q = troca(T.abrePosts), v = troca(T.abreVisao), y = (k) => (1 - k) * 12;
  const letras = Math.floor(interpolate(t, [T.digita, T.digita + T.digitaDur], [0, txt.length], PRESO));
  const foi = p(t, T.envia, 0.4), linhas = R.linhas, pensa = t > T.envia + 0.35 && t < T.responde + 0.05, passo = Math.min(0.28, 1.9 / linhas.length);
  return <Tam.Provider value={[W, H]}><div style={{ position: "absolute", left: -W / 2, top: -H / 2, width: W, height: H, filter: fosco > 0.05 ? `blur(${fosco}px)` : undefined }}>
    <div style={{ position: "absolute", ...(cel ? { inset: -9, borderRadius: 46, background: "#fff" } : { inset: -12, borderRadius: 30, background: "rgba(255,255,255,.58)" }), boxShadow: SOMBRA }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: cel ? 38 : 20, overflow: "hidden", background: "#F7F9FB" }}>
      {(d < 1) && <Tela id={id} f="visao" />}
      {d > 0 && a < 1 && <>
        <Tela id={id} f="destino0" k={d} y={y(d)} />
        {temDepois && D && <Recorte id={id} f="destino1" r={D} folga={1} k={p(t, T.cai, 0.35)} y={0} esc={1.35} raio={8} />}
        {temDepois && <Tela id={id} f="destino1" k={p(t, T.cai + 0.5, 0.2)} />}
      </>}
      {a > 0 && q < 1 && <div style={{ position: "absolute", inset: 0, opacity: a, transform: `translateY(${y(a)}px)` }}>
        <Tela id={id} f="assist0" /><Tela id={id} f="assist1" k={p(t, T.digita + 0.1, 0.3)} />
        {foi < 1 && <div style={{ position: "absolute", left: A.texto[0] + 2, top: A.texto[1], height: A.texto[3], display: "flex", alignItems: "center", fontSize: letra, whiteSpace: "pre", opacity: 1 - foi }}>
          {letras ? <span style={{ color: "#0F172A" }}>{txt.slice(0, letras)}</span> : null}
          {t > T.abreAssist + 0.6 && t < T.envia ? <i style={{ width: 1.5, height: 18, background: "#0F172A", opacity: (letras && letras < txt.length) || Math.sin(t * 7) > -0.2 ? 1 : 0 }} /> : null}
          {letras ? null : <span style={{ color: "#64748B" }}>Pergunte qualquer coisa</span>}
        </div>}
        {foi > 0 && <div style={{ position: "absolute", inset: 0, opacity: foi }}>
          <Tela id={id} f="assist2" /><div style={{ position: "absolute", background: "#fff", ...(cel ? { left: 0, top: R.eu[1] - 8, width: W, height: R.caixa[1] - R.eu[1] - 2 } : { left: 300, top: 62, width: 900, height: R.caixa[1] - 78 }) }} />
          <Recorte id={id} f="assist2" r={R.eu} folga={10} k={p(t, T.envia + 0.08, 0.55)} y={120} />
          {pensa && <div style={{ position: "absolute", left: linhas[0].r[0], top: linhas[0].r[1] + 2, display: "flex", alignItems: "center", gap: 10, fontSize: 15, color: "#8A94A6" }}><i style={{ width: 16, height: 16, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%,#FFF3D2,#D3AE58 60%,#B0832A)", transform: `scale(${1 + 0.18 * Math.sin(t * 9)})` }} />Pensando</div>}
          {linhas.map((l, i) => <Recorte key={i} id={id} f="assist2" r={l.tag === "LI" ? [l.r[0] - 22, l.r[1], l.r[2] + 22, l.r[3]] : l.r} folga={l.tag === "BUTTON" ? 3 : 1} k={p(t, T.responde + i * passo, 0.6)} y={12} />)}
        </div>}
      </div>}
      {q > 0 && v < 1 && <div style={{ position: "absolute", inset: 0, opacity: q }}><Tela id={id} f="posts" y={y(q)} /></div>}
      {v > 0 && <Tela id={id} f="visao" k={v} y={y(v)} />}
    </div>
    {/* o que caiu na tela ganha um anel que se abre; sem "antes e depois", fica um contorno */}
    {D && t > T.cai && a < 1 && [0, 0.35].map((at, i) => { const k = p(t, T.cai + at, 1.1), g = k * 26; return <div key={i} style={{ position: "absolute", left: D[0] - g, top: D[1] - g, width: D[2] + g * 2, height: D[3] + g * 2, borderRadius: 10 + g, border: "2.5px solid #C99B34", opacity: (1 - k) * 0.9 }} />; })}
    {D && !temDepois && a < 1 && <div style={{ position: "absolute", left: D[0] - 4, top: D[1] - 4, width: D[2] + 8, height: D[3] + 8, borderRadius: 10, border: "2.5px solid #C99B34", opacity: p(t, T.cai, 0.4) * (1 - a) }} />}
  </div></Tam.Provider>;
};

/* ---------- o WhatsApp do cliente ---------- */
const Abre = ({ k, children }) => <div style={{ display: "grid", gridTemplateRows: `${k}fr`, flex: "none" }}><div style={{ overflow: "hidden", minHeight: 0 }}>{children}</div></div>;
const Balao = ({ de, txt, hora, k }) => {
  const eu = de !== "c";
  return <Abre k={k}><div style={{ padding: "0 0 9px", display: "flex", justifyContent: eu ? "flex-end" : "flex-start" }}>
    <div style={{ maxWidth: 300, background: eu ? "#D9FDD3" : "#fff", color: "#111B21", borderRadius: eu ? "14px 4px 14px 14px" : "4px 14px 14px 14px", padding: de === "a" ? 8 : "9px 12px 8px", fontSize: 17, lineHeight: 1.36, boxShadow: "0 1px 1px rgba(11,20,26,.12)", opacity: Math.min(1, k * 1.3), transform: `scale(${mix(0.82, 1, k)})`, transformOrigin: eu ? "100% 0" : "0 0" }}>
      {de === "a" ? <span style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(17,27,33,.06)", borderRadius: 9, padding: "10px 12px", fontSize: 15 }}><b style={{ background: "#E5484D", color: "#fff", fontSize: 11, fontWeight: 600, borderRadius: 4, padding: 5 }}>PDF</b>{txt}</span> : txt}
      <span style={{ display: "block", textAlign: "right", fontSize: 11.5, color: "#667781", marginTop: 2 }}>{hora}{eu && <svg width="17" height="11" viewBox="0 0 17 11" fill="none" stroke="#53BDEB" strokeWidth="1.6" style={{ marginLeft: 4, verticalAlign: -1 }}><path d="M1 6l3 3.200L10.500 1.500M7 8.600l.8.600L14.500 1.500" /></svg>}</span>
    </div></div></Abre>;
};
const Digitando = ({ t, k }) => <Abre k={k}><div style={{ paddingBottom: 9, display: "flex", justifyContent: "flex-end" }}><div style={{ background: "#D9FDD3", borderRadius: 14, padding: "14px 16px", display: "flex", gap: 6, opacity: k }}>{[0, 1, 2].map((i) => <i key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#667781", opacity: 0.45 + 0.45 * Math.sin(t * 9 - i * 0.9), transform: `translateY(${-2.5 * Math.sin(t * 9 - i * 0.9)}px)` }} />)}</div></div></Abre>;
const Aparelho = ({ children, style }) => <div style={{ position: "absolute", width: 408, height: 716, borderRadius: 46, background: "#fff", padding: 9, boxShadow: SOMBRA, ...style }}><div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 38, overflow: "hidden", display: "flex", flexDirection: "column" }}>{children}</div></div>;

export const Zap = ({ t, F, T, style }) => {
  const limpa = p(t, T.zap - 0.35, 0.4), inicio = t < T.zap + 0.05;   // a conversa da abertura sai quando a câmera chega
  const hora = (i) => { const [h, m] = F.hora.split(":").map(Number); return `${String(h).padStart(2, "0")}:${String((m + Math.floor(i / 2)) % 60).padStart(2, "0")}`; };
  return <Aparelho style={style}>
    <div style={{ background: "#F0F2F5", padding: "20px 18px 14px", display: "flex", alignItems: "center", gap: 12 }}><Bola sigla={F.sigla} /><div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 17.5, fontWeight: 500, color: "#111B21", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{F.empresa}</div><div style={{ fontSize: 13, color: "#667781" }}>online</div></div><Img src={arq("_comum/whatsapp.svg")} style={{ width: 32, height: 32 }} /></div>
    <div style={{ flex: 1, background: "#EFEAE2", padding: "0 14px 8px", display: "flex", flexDirection: "column", justifyContent: "flex-end", overflow: "hidden" }}>
      <div style={{ textAlign: "center", paddingBottom: 12, flex: "none" }}><span style={{ background: "#fff", borderRadius: 8, padding: "5px 12px", fontSize: 12.5, color: "#54656F" }}>Hoje</span></div>
      {F.falas.map((f, i) => { const q = T.falas[i], k = inicio ? 1 - limpa : p(t, q, 0.5, sai), ia = f[0] !== "c"; return <React.Fragment key={i}>{!inicio && ia && t > q - 0.75 && t < q + 0.12 ? <Digitando t={t} k={p(t, q - 0.75, 0.25) * (1 - p(t, q - 0.06, 0.18))} /> : null}<Balao de={f[0]} txt={f.slice(2)} hora={hora(i)} k={k} /></React.Fragment>; })}
    </div>
    <div style={{ background: "#F0F2F5", padding: "11px 14px 18px", display: "flex", gap: 10, alignItems: "center" }}><span style={{ flex: 1, background: "#fff", borderRadius: 22, padding: "12px 16px", fontSize: 15, color: "#8696A0" }}>Mensagem</span><span style={{ width: 44, height: 44, borderRadius: "50%", background: "#25D366", display: "grid", placeItems: "center" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M3 20.500 21.500 12 3 3.500l.1 6.600L15 12 3.100 13.900z" /></svg></span></div>
  </Aparelho>;
};

/* ---------- o cardápio do QR Code (restaurante) ---------- */
const PRATO = ["linear-gradient(135deg,#E8B27C,#B4532A)", "linear-gradient(135deg,#7A4A2B,#3A2113)", "linear-gradient(135deg,#FFD27A,#F29A2E)", "linear-gradient(135deg,#F3D08A,#C98A34)"];
export const Cardapio = ({ t, F, T, style }) => {
  const inicio = t < T.zap + 0.05, [a, b, c] = T.falas, soma = inicio || t > b + 0.45 ? 2 : t > b ? 1 : 0, foi = inicio ? 1 : p(t, c + 0.1, 0.35), toque = (q) => Math.sin(Math.min(1, Math.max(0, (t - q) / 0.45)) * Math.PI);
  return <Aparelho style={style}>
    <div style={{ padding: "26px 22px 16px", display: "flex", alignItems: "center", gap: 12 }}><Bola sigla={F.sigla} /><div style={{ flex: 1 }}><div style={{ fontSize: 18, fontWeight: 500, color: "#111B21" }}>{F.empresa}</div><div style={{ fontSize: 14, color: "#6B7280" }}>Cardápio da casa</div></div><span style={{ background: "#FBF3DF", color: "#7A5A15", borderRadius: 20, padding: "8px 14px", fontSize: 15, fontWeight: 500 }}>Mesa 14</span></div>
    <div style={{ flex: 1, padding: "4px 18px" }}>{F.cardapio.map(([n, d, q], i) => { const k = inicio ? 1 - p(t, T.zap - 0.35, 0.4) * 0.999 : p(t, a + i * 0.1, 0.6), n2 = q ? soma : 0; return <div key={n} style={{ display: "flex", alignItems: "center", gap: 14, padding: 13, marginBottom: 10, borderRadius: 18, background: n2 ? "#FBF6E8" : "#F8F8F7", opacity: k, transform: `translateY(${(1 - k) * 22}px)` }}><span style={{ width: 60, height: 60, borderRadius: 14, flex: "none", background: PRATO[i], display: "grid", placeItems: "center" }}><i style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,.32)" }} /></span><div style={{ flex: 1 }}><div style={{ fontSize: 17, fontWeight: 500, color: "#111B21" }}>{n}</div><div style={{ fontSize: 14, color: "#6B7280" }}>{d}</div></div><span style={{ minWidth: 38, height: 38, borderRadius: 19, display: "grid", placeItems: "center", fontSize: 18, fontWeight: 500, background: n2 ? C.bt : "#fff", color: C.letra, transform: q && !inicio ? `scale(${1 + 0.18 * toque(b) + 0.18 * toque(b + 0.45)})` : undefined }}>{n2 || "+"}</span></div>; })}</div>
    <div style={{ padding: "10px 18px 24px" }}><div style={{ height: 58, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 18, fontWeight: 500, background: foi > 0.5 ? "#1F9D57" : C.bt, color: foi > 0.5 ? "#fff" : C.letra, transform: inicio ? undefined : `scale(${1 - 0.05 * toque(c)})` }}>{foi > 0.5 ? <><Certo k={foi} />Pedido na cozinha</> : "Enviar pedido"}</div></div>
  </Aparelho>;
};

/* ---------- a ficha que sai da conversa e voa até o painel ---------- */
export const Ficha = ({ F, style }) => <div style={{ position: "absolute", display: "flex", alignItems: "center", gap: 12, background: "#fff", borderRadius: 18, padding: "13px 20px 13px 14px", boxShadow: "0 4px 10px rgba(63,48,16,.1), 0 22px 50px rgba(63,48,16,.24)", whiteSpace: "nowrap", ...style }}><span style={{ width: 40, height: 40, borderRadius: "50%", background: C.bt, display: "grid", placeItems: "center" }}><Certo cor={C.letra} t={22} /></span><div><div style={{ fontSize: 17, fontWeight: 500, color: C.tinta }}>{F.ficha[0]}</div><div style={{ fontSize: 15, color: "#7A7265" }}>{F.ficha[1]}</div></div></div>;

/* ---------- a postagem que sai sozinha ---------- */
const Coracao = ({ x, at, t, e = 1 }) => { const k = Math.min(1, Math.max(0, (t - at) / 1.5)); return k <= 0 || k >= 1 ? null : <svg width={30 * e} height={30 * e} viewBox="0 0 24 24" fill="#ED4956" style={{ position: "absolute", left: x + Math.sin(k * 7 + x) * 12, bottom: 120 + k * 330, opacity: k < 0.12 ? k / 0.12 : 1 - Math.max(0, (k - 0.55) / 0.45), transform: `scale(${mix(0.4, 1, Math.min(1, k * 5))})` }}><path d="M12 21s-7.500-4.700-9.700-9.200C.8 8.500 2.600 4.500 6.400 4.500c2.300 0 4 1.300 5.600 3.500 1.600-2.200 3.300-3.500 5.600-3.500 3.800 0 5.600 4 4.100 7.300C19.500 16.300 12 21 12 21z" /></svg>; };
export const Post = ({ t, F, T, style }) => {
  const P = F.post, cheio = t < T.post - 3, k = (a, d, e) => (cheio ? 1 : p(t, a, d, e)), salto = cheio ? 0 : 1;
  const foto = k(T.post + 0.75, 0.8), tit = k(T.post + 1.25, 0.6), leg = cheio ? P.legenda.length : Math.floor(interpolate(t, [T.post + 1.5, T.post + 2.5], [0, P.legenda.length], PRESO));
  const pub = k(T.publica, 0.35), agenda = k(T.post + 2.1, 0.4, mola), n = cheio ? P.curtidas : Math.round(P.curtidas * p(t, T.publica + 0.35, 1.7)), brilho = ((t * 0.9) % 1) * 160 - 30;
  return <div style={{ position: "absolute", width: 408, height: 716, borderRadius: 34, background: "#fff", boxShadow: SOMBRA, overflow: "hidden", ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "17px 18px" }}><Bola sigla={F.sigla} t={42} f={15} /><div style={{ flex: 1, fontSize: 16.5, fontWeight: 500, color: "#111" }}>{F.arroba}</div><Img src={arq("_comum/instagram.svg")} style={{ width: 32, height: 32, borderRadius: 8 }} /></div>
    <div style={{ position: "relative", height: 432, overflow: "hidden", background: `linear-gradient(100deg,#F6E9C8 ${brilho - 40}%,#FFFBF0 ${brilho}%,#F1DFB2 ${brilho + 40}%)` }}>
      {foto < 1 && <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 18, color: "#8F6B1E", opacity: 1 - foto }}>A IA está criando o post</div>}
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(${(1 - foto) * 100}% 0 0 0)` }}><Img src={arq(`_comum/foto-${P.foto}.webp`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${mix(1.16, 1.03, foto)})` }} /><div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg,rgba(38,28,8,.74),rgba(38,28,8,.12) 54%,transparent)" }} /></div>
      <div style={{ position: "absolute", left: 24, right: 60, bottom: 24, color: "#fff", fontSize: 35, lineHeight: 1.12, fontWeight: 500, opacity: tit, transform: `translateY(${(1 - tit) * 26}px)` }}>{P.titulo}</div>
    </div>
    <div style={{ padding: "15px 18px" }}><div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <svg width="27" height="27" viewBox="0 0 24 24" fill={pub > 0.6 ? "#ED4956" : "none"} stroke={pub > 0.6 ? "#ED4956" : "#111"} strokeWidth="1.8" style={{ transform: `scale(${1 + 0.3 * salto * Math.sin(Math.min(1, Math.max(0, (t - T.publica - 0.3) / 0.5)) * Math.PI)})` }}><path d="M12 20.500s-7-4.400-9-8.600C1.500 8.700 3.200 5.200 6.600 5.200c2.200 0 3.800 1.200 5.400 3.300 1.600-2.100 3.200-3.300 5.400-3.300 3.400 0 5.100 3.500 3.600 6.700-2 4.200-9 8.600-9 8.600z" /></svg>
      <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="1.8" strokeLinejoin="round"><path d="M20.500 11.500a8.500 8.500 0 1 0-3.600 7l3.600 1-1-3.600a8.500 8.500 0 0 0 1-4.400z" /></svg>
      <span style={{ marginLeft: "auto", opacity: Math.min(1, agenda), transform: `scale(${mix(0.8, 1, agenda) + 0.1 * salto * Math.sin(pub * Math.PI)})`, display: "flex", alignItems: "center", gap: 7, borderRadius: 20, padding: "8px 14px", fontSize: 15, fontWeight: 500, background: pub > 0.5 ? "#E4F6EA" : "#FBF3DF", color: pub > 0.5 ? "#1B7F46" : "#7A5A15" }}>{pub > 0.5 ? <><Certo cor="#1B7F46" t={17} e={3} k={pub} />Publicado</> : <>Hoje, 18:30</>}</span></div>
      <div style={{ fontSize: 15.5, fontWeight: 500, color: "#111", marginTop: 11, opacity: pub }}>{n} curtidas</div>
      <div style={{ fontSize: 15.5, lineHeight: 1.4, color: "#333", marginTop: 4 }}>{P.legenda.slice(0, leg)}</div></div>
    {!cheio && [[300, 0.35, 1], [240, 0.6, 0.8], [330, 0.85, 1.2], [270, 1.15, 0.9], [215, 1.4, 1.1], [345, 1.65, 0.8]].map(([x, a, e], i) => <Coracao key={i} x={x} at={T.publica + a} t={t} e={e} />)}
  </div>;
};
