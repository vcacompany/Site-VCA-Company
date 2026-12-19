module.exports = ({ perguntar }) => ({
  restaurantes: { antes: async (C) => { await C.pg.evaluate(() => import("https://esm.sh/qrcode-generator@1.4.4").then(() => true)); }, cena: async (C) => {
    await C.foto("inicio"); await C.dorme(500); await C.mover([620, 440]); await C.rolar(330, 700); await C.foto("inicio-baixo"); await C.dorme(350);
    await C.menu("Mesas", [420, 560]); await C.dorme(250); await C.foto("mesas");
    await C.clicar("button|QR Code"); await C.pg.waitForSelector(".rs-qr-svg svg", { timeout: 15000 }); await C.dorme(1900); await C.foto("qr-code"); await C.pg.keyboard.press("Escape"); await C.dorme(200);   // a janela com o código da mesa
    await C.menu("Cozinha", [700, 420]); await C.dorme(150); await C.foto("cozinha");
    await C.clicar(".rs-tk.preparo button|Tudo pronto"); await C.dorme(300);   // o prato vai para "Prontos para servir"
    await C.banco((P, cid) => { const at = window.__db.rest_atendimentos.find((a) => a.status === "aberta" && a.mesa === 14), em = new Date().toISOString(), p = window.__db.rest_produtos.find((x) => x.nome === "Petit gâteau");   // a mesa 14 pede pelo QR Code
      window.__db.rest_itens.push({ id: "qr-1", client_id: cid, atendimento_id: at.id, produto_id: p.id, nome: p.nome, categoria: "Sobremesas", tipo: "prato", preco: p.preco, qtd: 2, destino: "cozinha", status: "novo", garcom: null, criado_em: em, pronto_em: null, origem: "qr", impresso_em: em }); at.ultimo_pedido_em = em; (window.__aoVivo || []).forEach((cb) => { try { cb({}); } catch (_) {} }); }, C.db.__roteiro, C.db.clients[0].id);
    await C.mover([560, 720]); await C.dorme(1200); await C.foto("cozinha-qr");
    await C.menu("Caixa", [900, 700]); await C.dorme(600); await C.foto("caixa");
    await C.menu("Assistente", [760, 420]); await C.dorme(200); await perguntar(C, "O que mais vendeu esta semana?", 1900); await C.foto("resposta");
  } },
  advocacia: { cena: async (C) => {
    await C.foto("inicio"); await C.dorme(800); await C.mover([660, 470]); await C.rolar(430, 900); await C.foto("inicio-baixo"); await C.dorme(800);
    await C.menu("Processos", [900, 470]); await C.dorme(1100); await C.foto("processos");
    await C.menu("Agenda", [1120, 560]); await C.dorme(1100); await C.foto("agenda");
    await C.menu("Chat", [640, 690]); await C.dorme(700); await C.clicar("button, [role=button], li, div.ch-item|Helena Duarte", .4).catch(() => {}); await C.mover([640, 690]); await C.dorme(1300); await C.foto("chats");
    await C.menu("Assistente", [760, 420]); await C.dorme(200); await perguntar(C, "Quais prazos tenho esta semana?"); await C.foto("resposta");
  } },
  contabilidade: { cena: async (C) => {
    await C.foto("inicio"); await C.dorme(800); await C.mover([660, 470]); await C.rolar(430, 900); await C.foto("inicio-baixo"); await C.dorme(800);
    await C.menu("Impostos", [900, 470]); await C.dorme(1100); await C.foto("impostos");
    await C.menu("Certidões", [900, 470]); await C.dorme(1300); await C.foto("certidoes");
    await C.menu("Obrigações", [660, 720]); await C.dorme(1000); await C.foto("obrigacoes");
    await C.menu("Assistente", [760, 420]); await C.dorme(200); await perguntar(C, "Como está o escritório hoje?", 2900); await C.foto("resposta");
  } },
  lojas: { cena: async (C) => {
    await C.foto("inicio"); await C.dorme(500); await C.mover([620, 620]); await C.rolar(430, 700); await C.foto("inicio-baixo"); await C.dorme(350);
    await C.menu("Vender", [560, 420]); await C.rolar(-2000, 1); await C.dorme(150); await C.foto("vender");
    await C.clicar(".lj-card|Blusa de tricô", .5, .4); await C.dorme(200); await C.foto("tamanho"); await C.clicar(".lj-var|M"); await C.dorme(150); await C.clicar(".lj-card|Cinto caramelo", .5, .4); await C.dorme(200); await C.foto("cinto");
    await C.clicar(".lj-desc-bt|10%"); await C.dorme(150); await C.mover(".lj-fechar"); await C.dorme(500); await C.foto("carrinho");
    await C.menu("Estoque", [900, 560]); await C.dorme(700); await C.foto("estoque");
    await C.menu("Caixa", [900, 620]); await C.dorme(600); await C.foto("caixa");
    await C.menu("Assistente", [760, 420]); await C.dorme(200); await perguntar(C, "Quanto vendi este mês?", 1900); await C.foto("resposta");
  } },
});
