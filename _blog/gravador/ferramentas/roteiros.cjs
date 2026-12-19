/* O que o cursor faz em cada nicho. C.menu, C.clicar, C.mover, C.digitar, C.rolar; C.foto só vale com --fotos */
async function conversaAoVivo(C) {   // as mensagens chegam no banco de mentira e a tela de verdade mostra
  const P = C.db.__roteiro.conversa, pausa = { c: 620, i: 760 };
  for (const f of P.falas.slice(1)) {
    await C.dorme(pausa[f[0]]);
    await C.banco((f, P, cid) => window.__db.clinic_messages.push({ id: "ao-vivo-" + Math.random(), client_id: cid, contact: P.fone, contact_name: P.nome, direction: f[0] === "c" ? "in" : "out", body: f.slice(2), created_at: new Date().toISOString() }), f, P, C.db.clients[0].id);
  }
  await C.dorme(1000);
}
async function perguntar(C, txt, espera = 2300) {
  await C.clicar(".asp-caixa textarea", .3); await C.digitar(txt, 30); await C.dorme(120); await C.clicar(".asp-enviar"); await C.dorme(250); await C.mover([1130, 600]); await C.dorme(450 + espera);
}
const atendimento = (pergunta) => async (C) => {
  await C.foto("visao"); await C.dorme(700); await C.mover([560, 300]); await C.rolar(420, 900); await C.foto("visao-baixo"); await C.dorme(500);
  await C.menu("CRM", [980, 470]); await C.dorme(1100); await C.foto("crm");
  await C.menu("Agenda", [900, 330]); await C.dorme(900); await C.foto("agenda");
  await C.menu("WhatsApp", [960, 660]); await C.foto("chat"); await conversaAoVivo(C); await C.foto("chat-fim");
  await C.menu("Assistente", [760, 420]); await C.dorme(250); await C.foto("assistente"); await perguntar(C, pergunta); await C.foto("resposta");
};
const ROTEIROS = {
  clinicas: { cena: atendimento("Quem vem hoje?") },
  estetica: { cena: atendimento("De onde vieram os contatos?") },
  eventos: { cena: atendimento("Quais orçamentos estão sem resposta?") },
};
for (const f of ["roteiros-mais.cjs"]) if (require("fs").existsSync(__dirname + "/" + f)) Object.assign(ROTEIROS, require("./" + f)({ conversaAoVivo, perguntar }));
module.exports = { ROTEIROS };
