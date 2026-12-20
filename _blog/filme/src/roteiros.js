/* O texto de cada filme. Tudo inventado: empresa, pessoas e números. O que aparece nas telas do painel vem das fotos reais (telas/<id>).
   fala: c = cliente, i = IA da empresa, a = arquivo. legendas: [linha escura, linha dourada] de cada cena.
   marca: as cores das artes da postagem (o carrossel de cada um está desenhado em artes.jsx). mais: segundos a mais na primeira cena. */
const PADRAO = { zap: ["Atende no WhatsApp", "a qualquer hora."], destino: ["Marca direto", "na sua agenda."], assist: ["Responde na hora", "com os seus números."], post: ["Posta sozinho,", "no dia e na hora."] };
export const FILMES = {
  geral: {
    empresa: "Sua marca", marca: { cor: "#2F2A23", claro: "#FBF4E2", destaque: "#D7B666" }, sigla: "SM", arroba: "suamarca", hora: "22:47", legendas: PADRAO,
    falas: ["c:Oi, vi vocês no Instagram. Tem horário amanhã de manhã?", "i:Oi, Camila! Tenho amanhã às 9h ou às 11h. Qual fica melhor?", "c:9h está ótimo", "i:Marcado! Amanhã às 9h com a Dra. Helena. Te lembro por aqui no dia."],
    ficha: ["Horário marcado", "Amanhã, 9h"],
    post: { legenda: "Janeiro com horários de manhã e à tarde. Chame a gente no WhatsApp e escolha o seu.", curtidas: 214 },
  },
  clinicas: {
    empresa: "Clínica Bella Vita", marca: { cor: "#0E3F45", claro: "#D9EFEC", destaque: "#FF9478" }, sigla: "BV", arroba: "clinicabellavita", hora: "21:12",
    legendas: { zap: ["O paciente chama,", "a IA responde na hora."], destino: ["A consulta cai", "na agenda certa."], assist: ["Pergunte quem vem,", "veja na hora."], post: ["O post do mês", "sai sozinho."] },
    falas: ["c:Como funciona a limpeza de pele?", "i:Dura cerca de 1 hora e começa com uma avaliação. É a sua primeira vez?", "c:É sim. Tem amanhã cedo?", "i:Marcado! Amanhã às 9h com a Dra. Helena. Te lembro por aqui no dia."],
    ficha: ["Consulta marcada", "Amanhã, 9h"],
    post: { legenda: "O que levar e quando chegar na primeira consulta. Salve para não esquecer.", curtidas: 186 },
  },
  estetica: {
    empresa: "Lumière Estética", marca: { cor: "#5B1E32", claro: "#F6E1D8", destaque: "#DE9A8C" }, sigla: "LU", arroba: "lumiereestetica", hora: "20:36",
    legendas: { zap: ["Do primeiro contato", "ao horário marcado."], destino: ["A sessão cai", "na agenda da equipe."], assist: ["Saiba de onde", "vem cada cliente."], post: ["O conteúdo sai", "no dia e na hora."] },
    falas: ["c:Oi! Quanto fica a drenagem linfática?", "i:A sessão sai por R$ 160 e o pacote com 10 fica R$ 1.400. É para quando?", "c:Tem sábado às 11h?", "i:Reservado! Sábado às 11h com a Carol. Te aviso um dia antes."],
    ficha: ["Sessão marcada", "Sábado, 11h"],
    post: { legenda: "Da avaliação à máscara: o que acontece em cada etapa da limpeza de pele.", curtidas: 327 },
  },
  eventos: {
    empresa: "Villa Aurora", marca: { cor: "#1F3B2F", claro: "#F5F0E2", destaque: "#BBA6E0" }, sigla: "VA", arroba: "villaaurora", hora: "23:05",
    legendas: { zap: ["O pedido de orçamento", "nunca fica parado."], destino: ["A visita entra", "na agenda da casa."], assist: ["Veja quem ainda", "espera retorno."], post: ["A casa aparece", "toda semana."] },
    falas: ["c:Vamos casar em outubro e queremos conhecer o espaço", "i:Parabéns aos noivos! Quantos convidados vocês imaginam?", "c:Uns 150. Pode ser sábado?", "i:Visita marcada! Sábado às 10h com a Lívia. Já envio a localização."],
    ficha: ["Visita marcada", "Sábado, 10h"],
    post: { legenda: "Cerimônia no jardim, festa no salão. Venha conhecer o espaço neste sábado.", curtidas: 412 },
  },
  advocacia: {
    empresa: "Moreira & Lima Advocacia", marca: { cor: "#17202E", claro: "#F3EEE3", destaque: "#8A2B37" }, sigla: "ML", arroba: "moreiraelima", hora: "19:48",
    legendas: { zap: ["A triagem do caso", "começa no WhatsApp."], destino: ["A consulta entra", "direto na agenda."], assist: ["Os prazos da semana", "em uma pergunta."], post: ["O escritório presente", "toda semana."] },
    falas: ["c:Fui demitido e não recebi as verbas. Vocês podem ajudar?", "i:Podemos sim. Quando foi a demissão? Você tinha registro em carteira?", "c:Faz 20 dias, com registro", "i:Consulta marcada: quinta às 15h com a Dra. Carla. Leve a carteira e o termo."],
    ficha: ["Consulta marcada", "Quinta, 15h"],
    post: { legenda: "O que conferir no termo de rescisão e qual é o prazo da lei. Conteúdo informativo.", curtidas: 143 },
  },
  contabilidade: {
    empresa: "Modelo Contabilidade", marca: { cor: "#1B3BD6", claro: "#E9EEFF", destaque: "#FFC93C" }, sigla: "MC", arroba: "modelocontabilidade", hora: "08:30",
    legendas: { zap: ["Guias e avisos", "saem sozinhos."], destino: ["Certidão a vencer", "aparece antes."], assist: ["O escritório inteiro", "em uma pergunta."], post: ["O escritório presente", "toda semana."] },
    falas: ["i:Bom dia! A guia do DAS de dezembro já está no seu portal.", "a:DAS dezembro 2026.pdf", "c:Recebi, obrigado!", "i:Sua certidão trabalhista vence em 19/12. O escritório já foi avisado."],
    ficha: ["Certidão em aviso", "Vence em 19/12"],
    post: { legenda: "Some o que entrou no ano e veja se o seu MEI está perto do limite.", curtidas: 98 },
  },
  restaurantes: {
    empresa: "Cantina Modelo", marca: { cor: "#B4532A", claro: "#FBEFD9", destaque: "#F0B44C" }, sigla: "CA", arroba: "cantinamodelo", hora: "18:52",
    mesa: 14, mais: 2.75,
    legendas: { zap: ["O cliente aponta", "a câmera para a mesa."], zap2: ["Vê o cardápio", "e faz o pedido."], destino: ["O pedido cai", "direto na cozinha."], assist: ["Pergunte o que", "mais vendeu."], post: ["O prato do dia", "no ar, sozinho."] },
    ficha: ["Pedido da mesa 14", "2 × Lasanha da casa"],
    post: { legenda: "Lasanha da casa, feita em camadas, hoje no jantar. Reserve a sua mesa.", curtidas: 268 },
  },
  engenharia: {
    empresa: "Modelo Engenharia", marca: { cor: "#262B31", claro: "#EFEDE6", destaque: "#FF6A2B" }, sigla: "ME", arroba: "modeloengenharia", hora: "10:05",
    legendas: { zap: ["A equipe avisa", "pelo WhatsApp."], destino: ["O serviço entra", "no dia certo."], assist: ["Todas as obras", "em uma pergunta."], post: ["A empresa aparece", "toda semana."] },
    falas: ["c:Terminei a troca do disjuntor da cabine no Edifício Aurora", "i:Boa, Caio! Quem foi com você nesse serviço?", "c:O Igor", "i:Lançado em Atividades: Edifício Aurora, hoje, com Caio e Igor."],
    ficha: ["Serviço lançado", "Edifício Aurora"],
    post: { legenda: "Três pontos que a vistoria do para-raios confere, do telhado ao aterramento.", curtidas: 173 },
  },
  lojas: {
    empresa: "Boutique Modelo", marca: { cor: "#1A1426", claro: "#CDBBF7", destaque: "#E3F25C" }, sigla: "BM", arroba: "boutiquemodelo", hora: "21:20",
    legendas: { zap: ["A cliente pergunta,", "a IA responde."], destino: ["O estoque certo,", "por tamanho e cor."], assist: ["As vendas do mês", "em uma pergunta."], post: ["A vitrine da semana", "sai sozinha."] },
    falas: ["c:Oi! Tem a blusa de tricô no M?", "i:Oi, Paula! Tem sim, no M. Sai por R$ 119,90. Quer que eu separe?", "c:Quero! Passo aí amanhã", "i:Separada no seu nome. A loja abre às 9h."],
    ficha: ["Blusa de tricô, M", "Separada"],
    post: { legenda: "Tricô, linho e peças leves. Venha provar ou peça pelo WhatsApp.", curtidas: 351 },
  },
};
