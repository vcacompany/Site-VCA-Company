/** @jsxRuntime classic */
/** @jsx cria */
/** @jsxFrag React.Fragment */
import React from "react";
import { cria } from "./lingua.jsx";
import { Img, interpolate } from "remotion";
import { arq, C, Certo, mola, mix, p, sai, suave } from "./base.jsx";
import { Carrossel, HA, ondeEsta } from "./artes.jsx";

const SOMBRA = "0 2px 4px rgba(63,48,16,.06), 0 18px 40px rgba(63,48,16,.14), 0 50px 110px rgba(63,48,16,.18)";
const PRESO = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const Bola = ({ sigla, t = 44, f = 16 }) => <span style={{ width: t, height: t, borderRadius: "50%", flex: "none", display: "grid", placeItems: "center", background: C.bt, color: C.letra, fontSize: f, fontWeight: 600 }}>{sigla}</span>;

/* ---------- o painel real: no computador (1440 x 900) ou no celular (390 x 844) ---------- */
export const TELA = { largo: [1440, 900], celular: [390, 844] };
const Tam = React.createContext(TELA.largo);
const Tela = ({ id, f, k = 1, y = 0 }) => { const [w, h] = React.useContext(Tam); return k <= 0 ? null : <div style={{ position: "absolute", inset: 0, opacity: k, transform: y ? `translateY(${y}px)` : undefined }}><Img src={arq(`${id}/${f}.png`)} style={{ width: w, height: h, display: "block" }} /></div>; };
/* um pedaço da tela, no lugar dele, que entra com movimento próprio */
const Recorte = ({ id, f, r, folga = 6, k, y = 14, esc = 1, raio = 0 }) => { const [w, h] = React.useContext(Tam); return k <= 0 ? null : <div style={{ position: "absolute", left: r[0] - folga, top: r[1] - folga, width: r[2] + folga * 2, height: r[3] + folga * 2, overflow: "hidden", borderRadius: raio, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * y}px) scale(${mix(esc, 1, k)})` }}><Img src={arq(`${id}/${f}.png`)} style={{ position: "absolute", left: -(r[0] - folga), top: -(r[1] - folga), width: w, height: h, maxWidth: "none" }} /></div>; };

/* o degradê do assistente: a foto só dele (luz0 na abertura, luz2 na conversa), andando devagar por baixo da tela sem fundo. Enquanto a IA
   pensa, a luz sobe; depois volta ao lugar */
const Luz = ({ id, f, k, t, sobe = 0 }) => { const [w, h] = React.useContext(Tam), a = t * 1.05 + sobe * 0.9; return k <= 0 ? null : <Img src={arq(`${id}/${f}.png`)} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, opacity: k, transformOrigin: "50% 100%", transform: `translate(${Math.sin(a) * w * 0.055}px,${6 + Math.cos(a * 0.8) * 6}px) scale(${1.2 + Math.sin(a * 0.7) * 0.05},${1.12 + Math.cos(a * 0.9) * 0.07 + sobe * 1.05})` }} />; };
/* os três pontinhos, com o tamanho, a cor e o ritmo dos do painel (.ag-pensando) */
const Pontinhos = ({ t, T, x, y }) => { const k = p(t, T.envia + 0.4, 0.4, mola) * (1 - p(t, T.responde - 0.12, 0.2)); return k <= 0 ? null : <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 6, transform: `scale(${k})`, transformOrigin: "0 50%" }}>{[0, 1, 2].map((i) => { const f = (((t - i * 0.18) / 1.35) % 1) / 0.7, o = f < 1 ? Math.sin(f * Math.PI) ** 2 : 0; return <i key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#AD8F48", opacity: 0.35 + 0.65 * o, transform: `translateY(${-5 * o}px)` }} />; })}</div>; };

export const Painel = ({ t, id, M, T, temDepois, temDepois2, fosco = 0, cel, ve = 1 }) => {
  const [W, H] = cel ? TELA.celular : TELA.largo, letra = cel ? 16 : 15;
  // qual página está aberta, com a troca de uma para a outra
  const troca = (de) => p(t, de, 0.45), A = M.assist, R = M.resposta, txt = M.pergunta, D = M.destino && M.destino.alvo, D2 = M.destino2 && M.destino2.alvo;
  const d = troca(T.abreDestino), d2 = troca(T.abreDestino2), a = troca(T.abreAssist), q = troca(T.abrePosts), v = troca(T.abreVisao), y = (k) => (1 - k) * 12;
  const letras = Math.floor(interpolate(t, [T.digita, T.digita + T.digitaDur], [0, txt.length], PRESO));
  const foi = p(t, T.envia, 0.4), linhas = R.linhas, escrito = p(t, T.digita + 0.1, 0.3), sobe = p(t, T.envia + 0.15, 0.9, suave) * (1 - p(t, T.responde + 0.2, 1.5, suave)), passo = Math.min(0.28, 1.9 / linhas.length);
  return <Tam.Provider value={[W, H]}><div style={{ position: "absolute", left: -W / 2, top: -H / 2, width: W, height: H, opacity: ve, filter: fosco > 0.05 ? `blur(${fosco}px)` : undefined }}>
    <div style={{ position: "absolute", ...(cel ? { inset: -9, borderRadius: 46, background: "#fff" } : { inset: -12, borderRadius: 30, background: "rgba(255,255,255,.58)" }), boxShadow: SOMBRA }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: cel ? 38 : 20, overflow: "hidden", background: "#F7F9FB" }}>
      {(d < 1) && <Tela id={id} f="visao" />}
      {d > 0 && d2 < 1 && <>
        <Tela id={id} f="destino0" k={d} y={y(d)} />
        {temDepois && D && <Recorte id={id} f="destino1" r={D} folga={1} k={p(t, T.cai, 0.35)} y={0} esc={1.35} raio={8} />}
        {temDepois && <Tela id={id} f="destino1" k={p(t, T.cai + 0.5, 0.2)} />}
      </>}
      {d2 > 0 && a < 1 && <>
        <Tela id={id} f="destinoB0" k={d2} y={y(d2)} />
        {temDepois2 && D2 && <Recorte id={id} f="destinoB1" r={D2} folga={1} k={p(t, T.cai2, 0.35)} y={0} esc={1.35} raio={8} />}
        {temDepois2 && <Tela id={id} f="destinoB1" k={p(t, T.cai2 + 0.5, 0.2)} />}
      </>}
      {a > 0 && q < 1 && <div style={{ position: "absolute", inset: 0, opacity: a, transform: `translateY(${y(a)}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: "#fff" }} /><Luz id={id} f="luz0" k={1 - foi * (1 - sobe * 0.75)} t={t} sobe={sobe} /><Luz id={id} f="luz2" k={foi} t={t + 2} sobe={sobe} />
        <Tela id={id} f="assist0" k={(1 - escrito) * (1 - foi)} /><Tela id={id} f="assist1" k={escrito * (1 - foi)} />
        {foi < 1 && <div style={{ position: "absolute", left: A.texto[0] + 2, top: A.texto[1], height: A.texto[3], display: "flex", alignItems: "center", fontSize: letra, whiteSpace: "pre", opacity: 1 - foi }}>
          {letras ? <span style={{ color: "#0F172A" }}>{txt.slice(0, letras)}</span> : null}
          {t > T.abreAssist + 0.6 && t < T.envia ? <i style={{ width: 1.5, height: 18, background: "#0F172A", opacity: (letras && letras < txt.length) || Math.sin(t * 7) > -0.2 ? 1 : 0 }} /> : null}
          {letras ? null : <span style={{ color: "#64748B" }}>Pergunte qualquer coisa</span>}
        </div>}
        {foi > 0 && <div style={{ position: "absolute", inset: 0, opacity: foi }}>
          <Tela id={id} f="assist2c" />
          <Recorte id={id} f="assist2" r={R.eu} folga={10} k={p(t, T.envia + 0.08, 0.55)} y={120} />
          <Pontinhos t={t} T={T} x={linhas[0].r[0] + 2} y={linhas[0].r[1] + 10} />
          {linhas.map((l, i) => <Recorte key={i} id={id} f="assist2" r={l.tag === "LI" ? [l.r[0] - 22, l.r[1], l.r[2] + 22, l.r[3]] : l.r} folga={l.tag === "BUTTON" ? 3 : 1} k={p(t, T.responde + i * passo, 0.6)} y={12} />)}
        </div>}
      </div>}
      {q > 0 && v < 1 && <div style={{ position: "absolute", inset: 0, opacity: q }}><Tela id={id} f="posts" y={y(q)} /></div>}
      {v > 0 && <Tela id={id} f="visao" k={v} y={y(v)} />}
    </div>
    {/* o que caiu na tela ganha um anel que se abre; sem "antes e depois", fica um contorno */}
    {[[D, T.cai, temDepois, d2], [D2, T.cai2, temDepois2, a]].map(([X, cai, depois, fim], j) => X && t > cai && fim < 1 && <React.Fragment key={j}>
      {[0, 0.35].map((at, i) => { const k = p(t, cai + at, 1.1), g = k * 26; return <div key={i} style={{ position: "absolute", left: X[0] - g, top: X[1] - g, width: X[2] + g * 2, height: X[3] + g * 2, borderRadius: 10 + g, border: "2.5px solid #C99B34", opacity: (1 - k) * 0.9 * (1 - fim) }} />; })}
      {!depois && <div style={{ position: "absolute", left: X[0] - 4, top: X[1] - 4, width: X[2] + 8, height: X[3] + 8, borderRadius: 10, border: "2.5px solid #C99B34", opacity: p(t, cai, 0.4) * (1 - fim) }} />}
    </React.Fragment>)}
  </div></Tam.Provider>;
};

/* ---------- o WhatsApp do cliente ---------- */
const Abre = ({ k, children }) => <div style={{ display: "grid", gridTemplateRows: `${k}fr`, flex: "none" }}><div style={{ overflow: "hidden", minHeight: 0 }}>{children}</div></div>;
const Balao = ({ de, txt, hora, k }) => {
  const eu = de !== "c" && de !== "f", arquivo = de === "a" || de === "f";
  return <Abre k={k}><div style={{ padding: "0 0 9px", display: "flex", justifyContent: eu ? "flex-end" : "flex-start" }}>
    <div style={{ maxWidth: 300, background: eu ? "#D9FDD3" : "#fff", color: "#111B21", borderRadius: eu ? "14px 4px 14px 14px" : "4px 14px 14px 14px", padding: arquivo ? 8 : "9px 12px 8px", fontSize: 17, lineHeight: 1.36, boxShadow: "0 1px 1px rgba(11,20,26,.12)", opacity: Math.min(1, k * 1.3), transform: `scale(${mix(0.82, 1, k)})`, transformOrigin: eu ? "100% 0" : "0 0" }}>
      {arquivo ? <span style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(17,27,33,.06)", borderRadius: 9, padding: "10px 12px", fontSize: 15 }}><b style={{ background: "#E5484D", color: "#fff", fontSize: 11, fontWeight: 600, borderRadius: 4, padding: 5 }}>PDF</b>{txt}</span> : txt}
      <span style={{ display: "block", textAlign: "right", fontSize: 11.5, color: "#667781", marginTop: 2 }}>{hora}{eu && <svg width="17" height="11" viewBox="0 0 17 11" fill="none" stroke="#53BDEB" strokeWidth="1.6" style={{ marginLeft: 4, verticalAlign: -1 }}><path d="M1 6l3 3.200L10.500 1.500M7 8.600l.8.600L14.500 1.500" /></svg>}</span>
    </div></div></Abre>;
};
const Digitando = ({ t, k }) => <Abre k={k}><div style={{ paddingBottom: 9, display: "flex", justifyContent: "flex-end" }}><div style={{ background: "#D9FDD3", borderRadius: 14, padding: "14px 16px", display: "flex", gap: 6, opacity: k }}>{[0, 1, 2].map((i) => <i key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#667781", opacity: 0.45 + 0.45 * Math.sin(t * 9 - i * 0.9), transform: `translateY(${-2.5 * Math.sin(t * 9 - i * 0.9)}px)` }} />)}</div></div></Abre>;
export const Aparelho = ({ children, style }) => <div style={{ position: "absolute", width: 408, height: 716, borderRadius: 46, background: "#fff", padding: 9, boxShadow: SOMBRA, ...style }}><div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 38, overflow: "hidden", display: "flex", flexDirection: "column" }}>{children}</div></div>;

export const Zap = ({ t, F, T, style }) => {
  const limpa = p(t, T.zap - 0.35, 0.4), inicio = t < T.zap + 0.05;   // a conversa da abertura sai quando a câmera chega
  const fase2 = t > T.zap2 - 0.45, some2 = p(t, T.zap2 - 0.45, 0.3);   // a primeira conversa sai e a segunda entra, com a hora dela
  // na abertura o aparelho já mostra a última conversa, igual ao fim do filme: o vídeo repete sem corte
  const falas = fase2 || inicio ? F.falas2 || F.falas || [] : F.falas || [], tempos = fase2 ? T.falas2 : T.falas;
  const hora = (i) => { const [h, m] = ((fase2 || inicio) && F.hora2 ? F.hora2 : F.hora).split(":").map(Number); return `${String(h).padStart(2, "0")}:${String((m + Math.floor(i / 2)) % 60).padStart(2, "0")}`; };
  return <Aparelho style={style}>
    <div style={{ background: "#F0F2F5", padding: "20px 18px 14px", display: "flex", alignItems: "center", gap: 12 }}><Bola sigla={F.sigla} /><div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 17.5, fontWeight: 500, color: "#111B21", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{F.empresa}</div><div style={{ fontSize: 13, color: "#667781" }}>online</div></div><Img src={arq("_comum/whatsapp.svg")} style={{ width: 32, height: 32 }} /></div>
    <div style={{ flex: 1, background: "#EFEAE2", padding: "0 14px 8px", display: "flex", flexDirection: "column", justifyContent: "flex-end", overflow: "hidden" }}>
      <div style={{ textAlign: "center", paddingBottom: 12, flex: "none" }}><span style={{ background: "#fff", borderRadius: 8, padding: "5px 12px", fontSize: 12.5, color: "#54656F" }}>Hoje</span></div>
      {falas.map((f, i) => { const q = tempos[i], k = inicio ? 1 - limpa : fase2 ? p(t, q, 0.5, sai) : p(t, q, 0.5, sai) * (1 - some2), ia = f[0] !== "c" && f[0] !== "f"; return <React.Fragment key={i}>{!inicio && ia && t > q - 0.75 && t < q + 0.12 ? <Digitando t={t} k={p(t, q - 0.75, 0.25) * (1 - p(t, q - 0.06, 0.18))} /> : null}<Balao de={f[0]} txt={f.slice(2)} hora={hora(i)} k={k} /></React.Fragment>; })}
    </div>
    <div style={{ background: "#F0F2F5", padding: "11px 14px 18px", display: "flex", gap: 10, alignItems: "center" }}><span style={{ flex: 1, background: "#fff", borderRadius: 22, padding: "12px 16px", fontSize: 15, color: "#8696A0" }}>Mensagem</span><span style={{ width: 44, height: 44, borderRadius: "50%", background: "#25D366", display: "grid", placeItems: "center" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M3 20.500 21.500 12 3 3.500l.1 6.600L15 12 3.100 13.900z" /></svg></span></div>
  </Aparelho>;
};

/* ---------- a ficha que sai da conversa e voa até o painel ---------- */
export const Ficha = ({ texto, style }) => <div style={{ position: "absolute", display: "flex", alignItems: "center", gap: 12, background: "#fff", borderRadius: 18, padding: "13px 20px 13px 14px", boxShadow: "0 4px 10px rgba(63,48,16,.1), 0 22px 50px rgba(63,48,16,.24)", whiteSpace: "nowrap", ...style }}><span style={{ width: 40, height: 40, borderRadius: "50%", background: C.bt, display: "grid", placeItems: "center" }}><Certo cor={C.letra} t={22} /></span><div><div style={{ fontSize: 17, fontWeight: 500, color: C.tinta }}>{texto[0]}</div><div style={{ fontSize: 15, color: "#7A7265" }}>{texto[1]}</div></div></div>;

/* ---------- a postagem que sai sozinha ---------- */
const Coracao = ({ x, at, t, e = 1 }) => { const k = Math.min(1, Math.max(0, (t - at) / 1.5)); return k <= 0 || k >= 1 ? null : <svg width={30 * e} height={30 * e} viewBox="0 0 24 24" fill="#ED4956" style={{ position: "absolute", left: x + Math.sin(k * 7 + x) * 12, bottom: 150 + k * 340, opacity: k < 0.12 ? k / 0.12 : 1 - Math.max(0, (k - 0.55) / 0.45), transform: `scale(${mix(0.4, 1, Math.min(1, k * 5))})` }}><path d="M12 21s-7.500-4.700-9.700-9.200C.8 8.500 2.600 4.500 6.400 4.500c2.300 0 4 1.300 5.600 3.500 1.600-2.200 3.300-3.500 5.600-3.500 3.800 0 5.600 4 4.100 7.300C19.500 16.300 12 21 12 21z" /></svg>; };
export const Post = ({ t, id, F, T, style }) => {
  const P = F.post, cheio = t < T.post - 3, lt = t - T.monta, k = (a, d, e) => (cheio ? 1 : p(t, a, d, e)), salto = cheio ? 0 : 1, onde = ondeEsta(lt, cheio);
  const leg = cheio ? P.legenda.length : Math.floor(interpolate(t, [T.monta + 1.1, T.monta + 2.3], [0, P.legenda.length], PRESO)), monta = 1 - k(T.monta + 1.95, 0.25);
  const pub = k(T.publica, 0.35), n = cheio ? P.curtidas : Math.round(P.curtidas * p(t, T.publica + 0.35, 1.5)), ponto = (i) => Math.max(0, 1 - Math.abs(onde - i));
  return <div style={{ position: "absolute", width: 408, height: 716, borderRadius: 34, background: "#fff", boxShadow: SOMBRA, overflow: "hidden", ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 11, height: 62, padding: "0 17px" }}><span style={{ width: 38, height: 38, borderRadius: "50%", flex: "none", display: "grid", placeItems: "center", background: F.marca.cor, color: F.marca.claro, fontSize: 14.5, fontWeight: 600 }}>{F.sigla}</span><div style={{ flex: 1, fontSize: 16.5, fontWeight: 500, color: "#111" }}>{F.arroba}</div><Img src={arq("_comum/instagram.svg")} style={{ width: 30, height: 30, borderRadius: 8 }} /></div>
    <div style={{ position: "relative", height: HA }}><Carrossel id={id} F={F} lt={lt} cheio={cheio} /></div>
    <div style={{ padding: "11px 17px 0", position: "relative" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 10, display: "flex", justifyContent: "center", gap: 5 }}>{[0, 1, 2].map((i) => <i key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: ponto(i) > 0.5 ? "#3897F0" : "#D9D9DE", transform: `scale(${mix(0.85, 1.1, ponto(i))})` }} />)}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, height: 38, marginTop: 4 }}>
        <svg width="27" height="27" viewBox="0 0 24 24" fill={pub > 0.6 ? "#ED4956" : "none"} stroke={pub > 0.6 ? "#ED4956" : "#111"} strokeWidth="1.8" style={{ transform: `scale(${1 + 0.3 * salto * Math.sin(Math.min(1, Math.max(0, (t - T.publica - 0.3) / 0.5)) * Math.PI)})` }}><path d="M12 20.500s-7-4.400-9-8.600C1.500 8.700 3.200 5.200 6.600 5.200c2.200 0 3.800 1.200 5.400 3.300 1.600-2.100 3.200-3.300 5.400-3.300 3.400 0 5.100 3.500 3.600 6.700-2 4.200-9 8.600-9 8.600z" /></svg>
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="1.8" strokeLinejoin="round"><path d="M20.500 11.500a8.500 8.500 0 1 0-3.600 7l3.600 1-1-3.600a8.500 8.500 0 0 0 1-4.400z" /></svg>
        <span style={{ marginLeft: "auto", position: "relative", height: 34, width: 200 }}>
          <span style={{ position: "absolute", right: 0, top: 0, height: 34, display: "flex", alignItems: "center", whiteSpace: "nowrap", borderRadius: 20, padding: "0 14px", fontSize: 14.5, fontWeight: 500, background: C.bt, color: C.letra, opacity: monta }}>A IA está montando</span>
          <span style={{ position: "absolute", right: 0, top: 0, height: 34, opacity: 1 - monta, transform: `scale(${1 + 0.1 * salto * Math.sin(pub * Math.PI)})`, transformOrigin: "100% 50%", display: "flex", alignItems: "center", gap: 7, whiteSpace: "nowrap", borderRadius: 20, padding: "0 14px", fontSize: 14.5, fontWeight: 500, background: pub > 0.5 ? "#E4F6EA" : "#FBF3DF", color: pub > 0.5 ? "#1B7F46" : "#7A5A15" }}>{pub > 0.5 ? <><Certo cor="#1B7F46" t={17} e={3} k={pub} />Publicado</> : <>Sai hoje, 18:30</>}</span></span></div>
      <div style={{ fontSize: 15, fontWeight: 500, color: "#111", marginTop: 5, opacity: pub }}>{n} curtidas</div>
      <div style={{ fontSize: 15, lineHeight: 1.36, color: "#333", marginTop: 2 }}>{P.legenda.slice(0, leg)}</div></div>
    {!cheio && [[300, 0.35, 1], [240, 0.6, 0.8], [330, 0.85, 1.2], [270, 1.15, 0.9], [215, 1.4, 1.1], [345, 1.65, 0.8]].map(([x, a, e], i) => <Coracao key={i} x={x} at={T.publica + a} t={t} e={e} />)}
  </div>;
};
