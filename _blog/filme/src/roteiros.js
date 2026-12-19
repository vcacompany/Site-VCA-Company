/* O texto de cada filme. Tudo inventado: empresa, pessoas e números. O que aparece nas telas do painel vem das fotos reais (telas/<id>).
   fala: c = cliente, i = IA da empresa, a = arquivo. legendas: [linha escura, linha dourada] de cada cena. */
const PADRAO = { zap: ["Atende no WhatsApp", "a qualquer hora."], destino: ["Marca direto", "na sua agenda."], assist: ["Responde na hora", "com os seus números."], post: ["Posta sozinho,", "no dia e na hora."] };
export const FILMES = {
  geral: {
    empresa: "Sua marca", sigla: "SM", arroba: "suamarca", hora: "22:47", legendas: PADRAO,
    falas: ["c:Oi, vi vocês no Instagram. Tem horário amanhã de manhã?", "i:Oi, Camila! Tenho amanhã às 9h ou às 11h. Qual fica melhor?", "c:9h está ótimo", "i:Marcado! Amanhã às 9h com a Dra. Helena. Te lembro por aqui no dia."],
    ficha: ["Horário marcado", "Amanhã, 9h"],
    post: { foto: "crm-para-clinicas", titulo: "Agenda aberta para janeiro", legenda: "Novos horários de manhã e à tarde. Chame a gente no WhatsApp e escolha o seu.", curtidas: 214 },
  },
  clinicas: {
    empresa: "Clínica Bella Vita", sigla: "BV", arroba: "clinicabellavita", hora: "21:12",
    legendas: { zap: ["O paciente chama,", "a IA responde na hora."], destino: ["A consulta cai", "na agenda certa."], assist: ["Pergunte quem vem,", "veja na hora."], post: ["O post do mês", "sai sozinho."] },
    falas: ["c:Como funciona a limpeza de pele?", "i:Dura cerca de 1 hora e começa com uma avaliação. É a sua primeira vez?", "c:É sim. Tem amanhã cedo?", "i:Marcado! Amanhã às 9h com a Dra. Helena. Te lembro por aqui no dia."],
    ficha: ["Consulta marcada", "Amanhã, 9h"],
    post: { foto: "como-reduzir-faltas-de-pacientes", titulo: "Como é a primeira consulta", legenda: "Chegue 10 minutos antes e traga os seus exames. O resto é com a gente.", curtidas: 186 },
  },
  estetica: {
    empresa: "Lumière Estética", sigla: "LU", arroba: "lumiereestetica", hora: "20:36",
    legendas: { zap: ["Do primeiro contato", "ao horário marcado."], destino: ["A sessão cai", "na agenda da equipe."], assist: ["Saiba de onde", "vem cada cliente."], post: ["O conteúdo sai", "no dia e na hora."] },
    falas: ["c:Oi! Quanto fica a drenagem linfática?", "i:A sessão sai por R$ 160 e o pacote com 10 fica R$ 1.400. É para quando?", "c:Tem sábado às 11h?", "i:Reservado! Sábado às 11h com a Carol. Te aviso um dia antes."],
    ficha: ["Sessão marcada", "Sábado, 11h"],
    post: { foto: "pacotes-e-sessoes-na-estetica", titulo: "Drenagem: como funciona", legenda: "Uma hora de cuidado, do começo ao fim. Veja o passo a passo da sessão.", curtidas: 327 },
  },
  eventos: {
    empresa: "Villa Aurora", sigla: "VA", arroba: "villaaurora", hora: "23:05",
    legendas: { zap: ["O pedido de orçamento", "nunca fica parado."], destino: ["A visita entra", "na agenda da casa."], assist: ["Veja quem ainda", "espera retorno."], post: ["A casa aparece", "toda semana."] },
    falas: ["c:Vamos casar em outubro e queremos conhecer o espaço", "i:Parabéns aos noivos! Quantos convidados vocês imaginam?", "c:Uns 150. Pode ser sábado?", "i:Visita marcada! Sábado às 10h com a Lívia. Já envio a localização."],
    ficha: ["Visita marcada", "Sábado, 10h"],
    post: { foto: "orcamento-de-festa-casa-de-eventos", titulo: "Casamento ao ar livre", legenda: "Cerimônia no jardim, festa no salão. Venha conhecer o espaço neste sábado.", curtidas: 412 },
  },
  advocacia: {
    empresa: "Moreira & Lima Advocacia", sigla: "ML", arroba: "moreiraelima", hora: "19:48",
    legendas: { zap: ["A triagem do caso", "começa no WhatsApp."], destino: ["A consulta entra", "direto na agenda."], assist: ["Os prazos da semana", "em uma pergunta."], post: ["O escritório presente", "toda semana."] },
    falas: ["c:Fui demitido e não recebi as verbas. Vocês podem ajudar?", "i:Podemos sim. Quando foi a demissão? Você tinha registro em carteira?", "c:Faz 20 dias, com registro", "i:Consulta marcada: quinta às 15h com a Dra. Carla. Leve a carteira e o termo."],
    ficha: ["Consulta marcada", "Quinta, 15h"],
    post: { foto: "prazos-e-processos-no-escritorio-de-advocacia", titulo: "Fui demitido, e agora?", legenda: "Os primeiros passos para não perder prazo nem direito. Salve este post.", curtidas: 143 },
  },
  contabilidade: {
    empresa: "Modelo Contabilidade", sigla: "MC", arroba: "modelocontabilidade", hora: "08:30",
    legendas: { zap: ["Guias e avisos", "saem sozinhos."], destino: ["Certidão a vencer", "aparece antes."], assist: ["O escritório inteiro", "em uma pergunta."], post: ["O escritório presente", "toda semana."] },
    falas: ["i:Bom dia! A guia do DAS de dezembro já está no seu portal.", "a:DAS dezembro 2026.pdf", "c:Recebi, obrigado!", "i:Sua certidão trabalhista vence em 19/12. O escritório já foi avisado."],
    ficha: ["Certidão em aviso", "Vence em 19/12"],
    post: { foto: "sistema-para-escritorio-de-contabilidade", titulo: "MEI: atenção ao limite", legenda: "Passou do limite do ano? Veja o que muda e fale com o seu contador.", curtidas: 98 },
  },
  restaurantes: {
    empresa: "Cantina Modelo", sigla: "CA", arroba: "cantinamodelo", hora: "18:52",
    legendas: { zap: ["O cliente pede", "pelo QR Code da mesa."], destino: ["O pedido cai", "direto na cozinha."], assist: ["Pergunte o que", "mais vendeu."], post: ["O prato do dia", "no ar, sozinho."] },
    cardapio: [["Filé à parmegiana", "Serve duas pessoas", 0], ["Petit gâteau", "Com sorvete de creme", 2], ["Suco de laranja", "Natural, 400 ml", 0], ["Pudim", "Feito na casa", 0]],
    ficha: ["Pedido da mesa 14", "2 × Petit gâteau"],
    post: { foto: "sistema-para-restaurante-sem-internet", titulo: "Hoje tem massa fresca", legenda: "Feita aqui, todos os dias. Reserve a sua mesa para o jantar.", curtidas: 268 },
  },
  lojas: {
    empresa: "Boutique Modelo", sigla: "BM", arroba: "boutiquemodelo", hora: "21:20",
    legendas: { zap: ["A cliente pergunta,", "a IA responde."], destino: ["O estoque certo,", "por tamanho e cor."], assist: ["As vendas do mês", "em uma pergunta."], post: ["A vitrine da semana", "sai sozinha."] },
    falas: ["c:Oi! Tem a blusa de tricô no M?", "i:Oi, Paula! Tem sim, no M. Sai por R$ 119,90. Quer que eu separe?", "c:Quero! Passo aí amanhã", "i:Separada no seu nome. A loja abre às 9h."],
    ficha: ["Blusa de tricô, M", "Separada"],
    post: { foto: "automacao-whatsapp-para-empresas", titulo: "Chegou a nova coleção", legenda: "Tricôs, alfaiataria e peças leves. Venha provar ou peça pelo WhatsApp.", curtidas: 351 },
  },
};
