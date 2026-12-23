/* O texto de cada filme. Tudo inventado: empresa, pessoas e números. O que aparece nas telas do painel vem das fotos reais (telas/<id>).
   fala: c = cliente, i = IA da empresa, a = arquivo que a empresa manda, f = arquivo que o cliente manda. legendas: [linha escura, linha dourada] de cada cena.
   Cada filme tem duas conversas (falas e falas2) e duas coisas que caem no painel (ficha e ficha2), em páginas diferentes (fotos-filme.cjs).
   marca: as cores das artes da postagem (o carrossel de cada um está desenhado em artes.jsx). mais: segundos a mais na primeira cena.
   {certidao} e {laudo} são datas que acompanham o dia da gravação das telas (medidas.json, datas), trocadas pelo Filme.jsx. */
const PADRAO = { zap: ["Atende no WhatsApp", "a qualquer hora."], destino: ["Marca direto", "na sua agenda."], zap2: ["Lembra na véspera", "e confirma sozinho."], destino2: ["O Pix cai", "no seu financeiro."], assist: ["Responde na hora", "com os seus números."], post: ["Posta sozinho,", "no dia e na hora."] };
export const FILMES = {
  geral: {
    empresa: "Sua marca", marca: { cor: "#2F2A23", claro: "#FBF4E2", destaque: "#D7B666" }, sigla: "SM", arroba: "suamarca", hora: "22:47", hora2: "18:02", legendas: PADRAO,
    falas: ["c:Oi, vi vocês no Instagram. Tem horário amanhã de manhã?", "i:Oi, Camila! Tenho amanhã às 9h ou às 11h. Qual fica melhor?", "c:9h está ótimo", "i:Marcado! Amanhã às 9h com a Dra. Helena. Te lembro por aqui no dia."],
    ficha: ["Horário marcado", "Amanhã, 9h"],
    falas2: ["i:Oi, Camila! Lembrete: amanhã às 9h com a Dra. Helena. Posso confirmar?", "c:Confirmado! Já fiz o Pix", "i:Recebido, R$ 180,00. Até amanhã!"],
    ficha2: ["Pix recebido", "R$ 180,00 · Camila Andrade"],
    post: { legenda: "Janeiro com horários de manhã e à tarde. Chame a gente no WhatsApp e escolha o seu.", curtidas: 214 },
  },
  clinicas: {
    empresa: "Clínica Bella Vita", marca: { cor: "#0E3F45", claro: "#D9EFEC", destaque: "#FF9478" }, sigla: "BV", arroba: "clinicabellavita", hora: "21:12", hora2: "18:02",
    legendas: { zap: ["O paciente chama,", "a IA responde na hora."], destino: ["A consulta cai", "na agenda certa."], zap2: ["Lembra na véspera", "e o paciente confirma."], destino2: ["O pagamento entra", "no financeiro sozinho."], assist: ["Pergunte quem vem,", "veja na hora."], post: ["O post do mês", "sai sozinho."] },
    falas: ["c:Como funciona a limpeza de pele?", "i:Dura cerca de 1 hora e começa com uma avaliação. É a sua primeira vez?", "c:É sim. Tem amanhã cedo?", "i:Marcado! Amanhã às 9h com a Dra. Helena. Te lembro por aqui no dia."],
    ficha: ["Consulta marcada", "Amanhã, 9h"],
    falas2: ["i:Oi, Camila! Lembrete: amanhã às 9h, limpeza de pele com a Dra. Helena. Confirma?", "c:Confirmo! Pix enviado", "i:Recebido, R$ 180,00. Até amanhã!"],
    ficha2: ["Pix recebido", "R$ 180,00 · Limpeza de pele"],
    post: { legenda: "O que levar e quando chegar na primeira consulta. Salve para não esquecer.", curtidas: 186 },
  },
  estetica: {
    empresa: "Lumière Estética", marca: { cor: "#5B1E32", claro: "#F6E1D8", destaque: "#DE9A8C" }, sigla: "LU", arroba: "lumiereestetica", hora: "20:36", hora2: "17:40",
    legendas: { zap: ["Do primeiro contato", "ao horário marcado."], destino: ["A sessão cai", "na agenda da equipe."], zap2: ["Lembra na véspera", "e a cliente confirma."], destino2: ["O pacote pago", "já no financeiro."], assist: ["Saiba de onde", "vem cada cliente."], post: ["O conteúdo sai", "no dia e na hora."] },
    falas: ["c:Oi! Quanto fica a drenagem linfática?", "i:A sessão sai por R$ 160 e o pacote com 10 fica R$ 1.400. É para quando?", "c:Tem sábado às 11h?", "i:Reservado! Sábado às 11h com a Carol. Te aviso um dia antes."],
    ficha: ["Sessão marcada", "Sábado, 11h"],
    falas2: ["i:Oi, Isabela! Lembrete: sábado às 11h, drenagem com a Carol. Confirma?", "c:Confirmo! Pix do pacote enviado", "i:Recebido, R$ 1.400,00. Até sábado!"],
    ficha2: ["Pix recebido", "R$ 1.400,00 · Pacote de 10"],
    post: { legenda: "Da avaliação à máscara: o que acontece em cada etapa da limpeza de pele.", curtidas: 327 },
  },
  eventos: {
    empresa: "Villa Aurora", marca: { cor: "#1F3B2F", claro: "#F5F0E2", destaque: "#BBA6E0" }, sigla: "VA", arroba: "villaaurora", hora: "23:05", hora2: "14:20",
    legendas: { zap: ["O pedido de orçamento", "nunca fica parado."], destino: ["A visita entra", "na agenda da casa."], zap2: ["O contrato sai", "pelo WhatsApp."], destino2: ["O sinal entra", "no financeiro."], assist: ["Veja quem ainda", "espera retorno."], post: ["A casa aparece", "toda semana."] },
    falas: ["c:Vamos casar em outubro e queremos conhecer o espaço", "i:Parabéns aos noivos! Quantos convidados vocês imaginam?", "c:Uns 150. Pode ser sábado?", "i:Visita marcada! Sábado às 10h com a Lívia. Já envio a localização."],
    ficha: ["Visita marcada", "Sábado, 10h"],
    falas2: ["i:Oi, Larissa! O contrato da data 10/10 está pronto. O sinal garante o dia para vocês.", "a:Contrato Villa Aurora.pdf", "c:Assinado! Pix do sinal enviado"],
    ficha2: ["Sinal recebido", "R$ 3.000,00 · Larissa e Pedro"],
    post: { legenda: "Cerimônia no jardim, festa no salão. Venha conhecer o espaço neste sábado.", curtidas: 412 },
  },
  advocacia: {
    empresa: "Moreira & Lima Advocacia", marca: { cor: "#17202E", claro: "#F3EEE3", destaque: "#8A2B37" }, sigla: "ML", arroba: "moreiraelima", hora: "19:48", hora2: "17:30",
    legendas: { zap: ["A triagem do caso", "começa no WhatsApp."], destino: ["A consulta entra", "direto na agenda."], zap2: ["Lembra da consulta", "na véspera."], destino2: ["O processo nasce", "com prazo e honorários."], assist: ["Os prazos da semana", "em uma pergunta."], post: ["O escritório presente", "toda semana."] },
    falas: ["c:Fui demitido e não recebi as verbas. Vocês podem ajudar?", "i:Podemos sim. Quando foi a demissão? Você tinha registro em carteira?", "c:Faz 20 dias, com registro", "i:Consulta marcada: quinta às 15h com a Dra. Carla. Leve a carteira e o termo."],
    ficha: ["Consulta marcada", "Quinta, 15h"],
    falas2: ["i:Oi, Marcos! Lembrete: amanhã às 15h com a Dra. Carla. Leve a carteira e o termo de rescisão.", "c:Confirmado, obrigado!"],
    ficha2: ["Processo aberto", "Verbas rescisórias · Marcos Siqueira"],
    post: { legenda: "O que conferir no termo de rescisão e qual é o prazo da lei. Conteúdo informativo.", curtidas: 143 },
  },
  contabilidade: {
    empresa: "Modelo Contabilidade", marca: { cor: "#1B3BD6", claro: "#E9EEFF", destaque: "#FFC93C" }, sigla: "MC", arroba: "modelocontabilidade", hora: "08:30", hora2: "09:15",
    legendas: { zap: ["Guias saem,", "documentos chegam."], destino: ["A nota entra", "na pasta do cliente."], zap2: ["Certidão a vencer,", "o cliente é avisado."], destino2: ["Tudo à vista", "antes do prazo."], assist: ["O escritório inteiro", "em uma pergunta."], post: ["O escritório presente", "toda semana."] },
    falas: ["i:Bom dia! A guia do DAS de dezembro já está no seu portal.", "a:DAS dezembro 2026.pdf", "c:Recebi! Segue a nota fiscal do mês", "f:NF 1123 dezembro.pdf"],
    ficha: ["Documento recebido", "Nota fiscal · Construtora Prumo"],
    falas2: ["i:Sua certidão trabalhista vence em {certidao}. O escritório já está renovando.", "c:Ótimo, obrigado!"],
    ficha2: ["Certidão em aviso", "Vence em {certidao}"],
    post: { legenda: "Some o que entrou no ano e veja se o seu MEI está perto do limite.", curtidas: 98 },
  },
  restaurantes: {
    empresa: "Cantina Modelo", marca: { cor: "#B4532A", claro: "#FBEFD9", destaque: "#F0B44C" }, sigla: "CA", arroba: "cantinamodelo", hora: "18:52", hora2: "20:41",
    mesa: 14, mais: 3.65,
    legendas: { zap: ["O cliente aponta", "a câmera para a mesa."], zap1b: ["Vê o cardápio", "e faz o pedido."], destino: ["O pedido cai", "direto na cozinha."], zap2: ["Depois da mesa,", "pede a avaliação."], destino2: ["A conta fechada", "cai no caixa."], assist: ["Pergunte o que", "mais vendeu."], post: ["O prato do dia", "no ar, sozinho."] },
    ficha: ["Pedido da mesa 14", "2 × Lasanha da casa"],
    falas2: ["i:Oi, Rafael! Obrigado pela visita. Como foi a Lasanha da casa hoje?", "c:Nota 10, voltamos em breve!", "i:Que alegria! A conta, R$ 127,60, já saiu no Pix. Até a próxima!"],
    ficha2: ["Mesa 14 fechada", "R$ 127,60 · Pix"],
    post: { legenda: "Lasanha da casa, feita em camadas, hoje no jantar. Reserve a sua mesa.", curtidas: 268 },
  },
  engenharia: {
    empresa: "Modelo Engenharia", marca: { cor: "#262B31", claro: "#EFEDE6", destaque: "#FF6A2B" }, sigla: "ME", arroba: "modeloengenharia", hora: "10:05", hora2: "10:40",
    legendas: { zap: ["A equipe avisa", "pelo WhatsApp."], destino: ["O serviço entra", "no dia certo."], zap2: ["Laudo vencendo?", "O cliente é avisado."], destino2: ["Cada laudo", "com a validade à vista."], assist: ["Todas as obras", "em uma pergunta."], post: ["A empresa aparece", "toda semana."] },
    falas: ["c:Terminei a troca do disjuntor da cabine no Edifício Aurora", "i:Boa, Caio! Quem foi com você nesse serviço?", "c:O Igor", "i:Lançado em Atividades: Edifício Aurora, hoje, com Caio e Igor."],
    ficha: ["Serviço lançado", "Edifício Aurora"],
    falas2: ["i:Olá! O laudo do SPDA do Edifício Aurora vence em {laudo}. Quer agendar a renovação?", "c:Sim, pode ser na semana que vem", "i:Agendado para quarta às 8h. Obrigado!"],
    ficha2: ["Renovação agendada", "SPDA · Edifício Aurora"],
    post: { legenda: "Três pontos que a vistoria do para-raios confere, do telhado ao aterramento.", curtidas: 173 },
  },
  lojas: {
    empresa: "Boutique Modelo", marca: { cor: "#1A1426", claro: "#CDBBF7", destaque: "#E3F25C" }, sigla: "BM", arroba: "boutiquemodelo", hora: "21:20", hora2: "09:12",
    legendas: { zap: ["A cliente pergunta,", "a IA responde."], destino: ["O estoque certo,", "por tamanho e cor."], zap2: ["Vende pelo WhatsApp,", "com Pix na conversa."], destino2: ["A venda entra", "no relatório da loja."], assist: ["As vendas do mês", "em uma pergunta."], post: ["A vitrine da semana", "sai sozinha."] },
    falas: ["c:Oi! Tem a blusa de tricô no M?", "i:Oi, Paula! Tem sim, no M. Sai por R$ 119,90. Quer que eu separe?", "c:Quero! Passo aí amanhã", "i:Separada no seu nome. A loja abre às 9h."],
    ficha: ["Blusa de tricô, M", "Separada"],
    falas2: ["i:Oi, Paula! A blusa já está no caixa. Quer pagar pelo Pix por aqui e só retirar?", "c:Quero! Pago agora", "i:Pix recebido, R$ 119,90. Até já!"],
    ficha2: ["Venda pelo WhatsApp", "R$ 119,90 · Pix"],
    post: { legenda: "Tricô, linho e peças leves. Venha provar ou peça pelo WhatsApp.", curtidas: 351 },
  },
};
/* inglês e espanhol: <id>-en e <id>-es, com as telas em telas/<id>-en e os vídeos em /midia/<id>-en. base = o filme em português de onde vêm cores, artes e tempos */
import { EN, ES } from "./roteiros-linguas.js";
for (const [lingua, textos] of Object.entries({ en: EN, es: ES })) for (const [id, { legenda, ...x }] of Object.entries(textos)) FILMES[id + "-" + lingua] = { ...FILMES[id], ...x, base: id, lingua, post: { ...FILMES[id].post, legenda } };
