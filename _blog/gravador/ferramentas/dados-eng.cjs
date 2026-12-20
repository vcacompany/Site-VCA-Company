/* Empresa de obras elétricas inventada: obras por etapa, protocolos na concessionária, laudos, manutenção, equipe e materiais.
   Clientes, pessoas, concessionárias, números e endereços não existem. */
module.exports = (H) => ({ engenharia: () => {
  const { base, uid, um, entre, iso, dia, semana } = H, { C, db } = base({ nome: "Modelo Engenharia Elétrica", slug: "modelo-engenharia", niche: "engenharia", cor: "#E8590C", dona: "Marina Duarte", exemplo: true }), c = { client_id: C };
  const ENG = "Marina Duarte", ano = dia(0).slice(0, 4);
  const EQ = [["Caio Freire", "Eletricista montador"], ["Igor Tavares", "Eletricista"], ["Bruno Macedo", "Eletricista de média tensão"], ["Otávio Rezende", "Encarregado de obra"], ["Tatiane Prado", "Técnica de segurança"], ["Larissa Barros", "Projetista"]];
  db.eng_tecnicos = EQ.map(([nome, funcao]) => ({ id: uid(), ...c, nome, funcao, setor: "Elétrica", telefone: "", valor_hora: 0, horas_dia: 8, terceiro: false, qualificacoes: [], ativo: true, exemplo: false, criado_em: iso(-200) }));
  const tec = (n) => db.eng_tecnicos.find((t) => t.nome === n).id;

  // [título, cliente, cidade, tipo, tensão, concessionária, etapa, início, prazo, entregue]
  const L = "Concessionária Leste", S = "Concessionária Sul";
  const OB = [
    ["Aumento de carga da cozinha", "Padaria Trigo Bom", "Campinas", "projeto", "Baixa tensão", L, "proposta", -3, 24],
    ["Entrada de energia do bloco C", "Condomínio Vila das Flores", "Jundiaí", "projeto", "13,8 kV", S, "proposta", -5, 31],
    ["Cabine primária 300 kVA", "Supermercado Boa Safra", "Sorocaba", "subestacao", "13,8 kV", S, "projeto", -12, 38],
    ["Projeto elétrico do galpão 3", "Logística Rota Norte", "Campinas", "projeto", "Baixa tensão", L, "projeto", -24, -2],
    ["Entrada de energia 75 kW", "Escola Caminho Novo", "Piracicaba", "projeto", "Baixa tensão", L, "concessionaria", -34, 12],
    ["Usina solar 112 kWp", "Cerâmica Santa Rita", "Sorocaba", "solar", "13,8 kV", S, "concessionaria", -41, 27],
    ["Subestação 1.000 kVA", "Metalúrgica Horizonte", "Campinas", "subestacao", "13,8 kV", L, "execucao", -52, 9],
    ["Rede do loteamento, etapa 2", "Loteamento Jardim Ipê", "Jundiaí", "rede", "13,8 kV", S, "execucao", -46, 22],
    ["Troca do quadro geral", "Edifício Aurora", "Campinas", "manutencao", "Baixa tensão", L, "execucao", -10, 4],
    ["Grupo gerador 500 kVA", "Centro Médico Vida Plena", "Piracicaba", "projeto", "Baixa tensão", L, "comissionamento", -60, 3],
    ["SPDA do bloco B", "Condomínio Vila das Flores", "Jundiaí", "laudo", "", S, "entregue", -44, -9, -11],
    ["Iluminação do pátio", "Logística Rota Norte", "Campinas", "projeto", "Baixa tensão", L, "entregue", -38, -14, -15],
    ["Reforma da cabine primária", "Frigorífico Campo Verde", "Sorocaba", "subestacao", "13,8 kV", S, "entregue", -80, -20, -21],
  ];
  db.eng_obras = OB.map(([titulo, cliente_nome, cidade, tipo, tensao, concessionaria, etapa, ini, pz, ent], i) => ({ id: uid(), ...c, codigo: "OB-" + ano + "-" + String(31 - i).padStart(3, "0"), titulo, cliente_nome, cidade, uf: "SP", tipo, tensao: tensao || null, concessionaria, etapa, valor: 0, inicio: dia(ini), prazo: dia(pz), entregue_em: ent ? dia(ent) : null, responsavel: ENG, art: null, escopo: "", exemplo: false, origem: "painel", criado_em: iso(ini), atualizado_em: iso(0), orcamento: [], endereco: cidade, lat: -23, lng: -47, paralisada: false, paralisada_motivo: null }));
  const obra = (t) => db.eng_obras.find((o) => o.titulo === t).id;

  // [concessionária, tipo, número, obra, aberto, prazo, situação, respondido]
  db.eng_protocolos = [
    [L, "ligacao", "4471", "Subestação 1.000 kVA", -9, 5, "aguardando"], [L, "projeto", "4395", "Entrada de energia 75 kW", -21, 2, "exigencia"], [S, "acesso", "8120", "Usina solar 112 kWp", -18, 11, "aguardando"],
    [S, "projeto", "8204", "Cabine primária 300 kVA", -6, 18, "aguardando"], [S, "vistoria", "8177", "Rede do loteamento, etapa 2", -11, 7, "aguardando"], [L, "viabilidade", "4508", "Aumento de carga da cozinha", -2, 13, "aguardando"],
    [L, "vistoria", "4302", "Grupo gerador 500 kVA", -24, -8, "aprovado", -10], [S, "projeto", "7985", "Rede do loteamento, etapa 2", -44, -26, "aprovado", -28], [L, "projeto", "4188", "Subestação 1.000 kVA", -50, -32, "aprovado", -33], [S, "ligacao", "7910", "Reforma da cabine primária", -36, -22, "aprovado", -23],
  ].map(([concessionaria, tipo, numero, o, a, p, status, r]) => ({ id: uid(), ...c, obra_id: obra(o), concessionaria, tipo, numero, aberto_em: dia(a), prazo: dia(p), respondido_em: r ? dia(r) : null, status, observacao: "", exemplo: false, criado_em: iso(a) }));

  // [tipo, cliente, local, emitido, validade]
  db.eng_laudos = [
    ["spda", "Edifício Aurora", "Cobertura e descidas", -353, 12], ["termografia", "Metalúrgica Horizonte", "Painéis da produção", -160, 20], ["nr10", "Frigorífico Campo Verde", "Cabine e sala elétrica", -336, 29], ["aterramento", "Logística Rota Norte", "Galpões 1 e 2", -318, 47],
    ["spda", "Condomínio Vila das Flores", "Bloco B", -11, 354], ["instalacoes", "Escola Caminho Novo", "Prédio principal", -92, 273], ["protecao", "Supermercado Boa Safra", "Cabine primária", -70, 295], ["termografia", "Centro Médico Vida Plena", "Quadros do térreo", -55, 125],
    ["spda", "Cerâmica Santa Rita", "Galpão dos fornos", -120, 245], ["vistoria", "Padaria Trigo Bom", "Quadro de entrada", -26, 339], ["aterramento", "Metalúrgica Horizonte", "Malha da subestação", -33, 332],
  ].map(([tipo, cliente_nome, local, e, v]) => ({ id: uid(), ...c, obra_id: null, cliente_nome, local, tipo, emitido_em: dia(e), validade: dia(v), art: null, responsavel: ENG, arquivo_url: null, observacao: "", exemplo: false, criado_em: iso(e) }));

  const AT = [["Metalúrgica Horizonte", "Subestação principal", 1000], ["Edifício Aurora", "Quadro geral e gerador", 150], ["Frigorífico Campo Verde", "Cabine primária", 750], ["Logística Rota Norte", "Galpões 1 e 2", 300], ["Centro Médico Vida Plena", "Gerador e nobreak", 500], ["Supermercado Boa Safra", "Cabine primária", 300]];
  db.eng_ativos = AT.map(([cliente_nome, nome, kva]) => ({ id: uid(), ...c, cliente_nome, nome, local: "", tensao: "13,8 kV", potencia_kva: kva, periodicidade_meses: 6, contrato_ate: dia(220), observacao: "", ativo: true, exemplo: false, criado_em: iso(-180), endereco: "", contato: "", chave_ss: "exemplo" }));
  const ativo = (cli) => db.eng_ativos.find((a) => a.cliente_nome === cli);
  db.eng_equipamentos = [["TR-01", "Transformador 1.000 kVA", "transformador", 0, "A"], ["DJ-01", "Disjuntor geral de média tensão", "disjuntor", 0, "A"], ["QG-01", "Quadro geral de baixa tensão", "painel", 1, "A"], ["GG-01", "Grupo gerador 150 kVA", "gerador", 1, "B"], ["CB-01", "Cubículo de entrada", "cubiculo", 2, "A"], ["RL-01", "Relé de proteção", "rele", 2, "A"], ["QD-04", "Painel das docas", "painel", 3, "B"], ["GG-02", "Grupo gerador 500 kVA", "gerador", 4, "A"], ["NB-01", "Nobreak do centro cirúrgico", "nobreak", 4, "A"], ["CP-01", "Banco de capacitores", "capacitor", 5, "B"]]
    .map(([tag, nome, tipo, a, criticidade]) => ({ id: uid(), ...c, ativo_id: db.eng_ativos[a].id, pai_id: null, tag, nome, tipo, fabricante: "", modelo: "", serie: "", ano: 2021, tensao: "", potencia: "", corrente: "", local: "", criticidade, situacao: "operando", garantia_ate: null, instalado_em: null, valor: 0, docs: [], foto: null, observacao: "", exemplo: false, criado_em: iso(-180), atualizado_em: iso(-2) }));
  const eq = (tag) => db.eng_equipamentos.find((e) => e.tag === tag);
  db.eng_planos = [["PL-01", "Termografia de painéis e conexões", "preditiva", "painel"], ["PL-02", "Preventiva de grupo gerador", "preventiva", "gerador"], ["PL-03", "Inspeção mensal da subestação", "inspecao", "cubiculo"]].map(([codigo, nome, tipo_manut, equip_tipo]) => ({ id: uid(), ...c, codigo, nome, tipo_manut, setor: "Elétrica", equip_tipo, duracao_h: 2, pessoas: 1, parada: false, itens: [], materiais: [], custo_servico: 0, instrucoes: "", ativo: true, exemplo: false, criado_em: iso(-170) }));
  db.eng_programacoes = []; db.eng_pontos = []; db.eng_coletas = []; db.eng_mov_materiais = []; db.eng_contratos = []; db.eng_projetos = []; db.eng_lancamentos = []; db.eng_medicoes_obra = []; db.eng_carros_uso = []; db.eng_ponto = []; db.eng_folgas = []; db.eng_visitas = [];
  db.eng_config = [{ ...c, orcamento_mes: 0, antecedencia_dias: 7, gerar_auto: false, custo_hora_parada: 0 }];

  // [título, tipo, prioridade, equipamento, responsável, dia, hora, situação, duração]
  const OS = [
    ["Troca do disjuntor do elevador", "corretiva", "alta", "QG-01", "Caio Freire", 0, "14:00", "programada", 3], ["Termografia dos painéis das docas", "preditiva", "normal", "QD-04", "Igor Tavares", 1, "08:00", "programada", 2], ["Inspeção mensal da cabine", "inspecao", "normal", "CB-01", "Bruno Macedo", 2, "09:00", "programada", 1],
    ["Teste do gerador em carga", "preventiva", "alta", "GG-02", "Otávio Rezende", 3, "08:30", "programada", 3], ["Troca das baterias do nobreak", "corretiva", "alta", "NB-01", "Caio Freire", 6, "10:00", "programada", 2], ["Ensaio do relé de proteção", "preventiva", "normal", "RL-01", "Bruno Macedo", 7, "08:00", "programada", 4],
    ["Preventiva do banco de capacitores", "preventiva", "normal", "CP-01", "Igor Tavares", 9, "13:30", "programada", 2], ["Coleta de óleo do transformador", "preventiva", "normal", "TR-01", "Bruno Macedo", 0, "08:00", "execucao", 4],
  ];
  const FEITAS = ["Reaperto das conexões do quadro", "Inspeção da subestação", "Limpeza do cubículo", "Teste de partida do gerador", "Medição de aterramento", "Troca de contator", "Ajuste do controlador de carga", "Termografia do quadro geral", "Troca do relé térmico", "Inspeção do nobreak"];
  let n = 140; const os = (titulo, tipo_manut, prioridade, e, responsavel, d, hora, status, h) => { const ok = status === "concluida"; db.eng_os.push({ id: uid(), ...c, numero: n--, titulo, descricao: "", status, tipo_manut, prioridade, ativo_id: e.ativo_id, equip_id: e.id, cliente_nome: db.eng_ativos.find((a) => a.id === e.ativo_id).cliente_nome, setor: "Elétrica", responsavel, solicitante: "", programada: dia(d), hora, prazo: dia(d), duracao_h: h, aberta_em: iso(d - 4), atendida_em: ok ? iso(d, hora) : null, iniciada_em: ok || status === "execucao" ? iso(d, hora) : null, concluida_em: ok ? iso(d, "16:00") : null, parou: false, parada_h: 0, checklist: [], horas: ok ? [{ nome: responsavel, horas: h }] : [], materiais: [], servicos: [], fotos: [], assinaturas: {}, pausas: [], custo_previsto: 0, custo_interferencia: 0, aprovada: ok, observacao: "", exemplo: false, criado_em: iso(d - 4), atualizado_em: iso(Math.min(0, d)) }); };
  db.eng_os = []; OS.forEach(([t, tp, pr, e, r, d, h, st, dur]) => os(t, tp, pr, eq(e), r, d, h, st, dur));
  for (let d = -1, i = 0; d >= -38; d--) { if ([0, 6].includes(semana(d)) || i % 3 === 2 && i++ >= 0) continue; os(FEITAS[i % FEITAS.length], ["preventiva", "inspecao", "corretiva", "preditiva"][i % 4], "normal", db.eng_equipamentos[(i * 3) % 10], EQ[i % 4][0], d, "09:00", "concluida", 1 + (i % 3)); i++; }
  db.eng_solicitacoes = [["Síndico do Edifício Aurora", "Luz da garagem piscando no subsolo 2", "media", "Edifício Aurora", 0, "08:12"], ["Manutenção da Rota Norte", "Tomada da doca 5 sem energia", "alta", "Logística Rota Norte", -1, "16:40"]].map(([nome, descricao, prioridade, cli, d, h], i) => ({ id: uid(), ...c, numero: 58 - i, ativo_id: ativo(cli).id, equip_id: null, nome, contato: "", descricao, prioridade, status: "aberta", os_id: null, origem: "qr", chave: "exemplo", tem_foto: false, exemplo: false, criado_em: iso(d, h), atualizado_em: iso(d, h) }));
  db.eng_materiais = [["Cabo flexível 16 mm²", "m", 420, 200], ["Disjuntor 63 A", "un", 14, 10], ["Haste de aterramento 2,4 m", "un", 6, 12], ["Eletroduto 1 polegada", "un", 88, 40], ["Conector de compressão 35 mm²", "un", 130, 60], ["Contator 32 A", "un", 3, 5], ["Fita isolante", "un", 64, 30], ["Luva isolante classe 2", "par", 8, 6]].map(([nome, unidade, saldo, minimo], i) => ({ id: uid(), ...c, codigo: "MT-" + (101 + i), nome, tipo: "material", grupo: "Elétrica", unidade, saldo, minimo, maximo: minimo * 4, custo: 0, local: "Almoxarifado", fornecedor: "", ressuprimento_dias: 7, ativo: true, exemplo: false, criado_em: iso(-150) }));

  // o que a equipe manda no WhatsApp e a IA lança: [serviço, tipo, local, obra, quem]
  const SV = [
    ["Lançamento dos cabos de média tensão", "obra", "Metalúrgica Horizonte", "Subestação 1.000 kVA", [2, 0]], ["Montagem dos postes da rua 4", "obra", "Jardim Ipê", "Rede do loteamento, etapa 2", [3, 1]], ["Identificação dos circuitos do quadro", "obra", "Edifício Aurora", "Troca do quadro geral", [0]],
    ["Vistoria de segurança do canteiro", "vistoria", "Metalúrgica Horizonte", "Subestação 1.000 kVA", [4]], ["Desenho da cabine primária", "projeto", "Escritório", "Cabine primária 300 kVA", [5]], ["Teste de partida do gerador", "manutencao", "Centro Médico Vida Plena", "Grupo gerador 500 kVA", [3, 2]],
    ["Aterramento dos painéis solares", "obra", "Cerâmica Santa Rita", "Usina solar 112 kWp", [1, 0]], ["Medição de carga por sete dias", "vistoria", "Padaria Trigo Bom", "Aumento de carga da cozinha", [1]], ["Reaperto das conexões do painel", "manutencao", "Logística Rota Norte", null, [0, 1]], ["Memorial da entrada de energia", "projeto", "Escritório", "Entrada de energia 75 kW", [5]],
  ];
  db.eng_atividades = []; const lancar = (sv, d, h, whats = true) => sv[4].forEach((k) => db.eng_atividades.push({ id: uid(), ...c, dia: dia(d), tecnico_id: tec(EQ[k][0]), nome: EQ[k][0], tipo: sv[1], obra_id: sv[3] ? obra(sv[3]) : null, projeto_id: null, os_id: null, inicio: h, fim: "", horas: 0, descricao: sv[0], local: sv[2], exemplo: false, criado_em: iso(d, h), fotos: [], origem: whats ? "whatsapp" : "painel", origem_msg: null, msg_em: whats ? iso(d, h) : null, area: null, servico: null }));
  for (let d = -36; d < 0; d++) { if (semana(d) === 0) continue; const m = semana(d) === 6 ? 1 : 3 + ((d + 40) % 2); for (let i = 0; i < m; i++) lancar(SV[(d + 40 + i * 3) % SV.length], d, ["08:10", "09:20", "11:05", "15:40"][i]); }
  [[SV[0], "07:40"], [SV[3], "08:05"], [SV[1], "08:30"], [SV[4], "09:10"]].forEach(([sv, h]) => lancar(sv, 0, h));
  db.__lancar = lancar; Object.defineProperty(db, "__lancar", { enumerable: false });   // a cena do filme lança o serviço novo pela mesma regra
  db.content_calendar = []; db.leads = []; db.appointments = []; db.client_professionals = []; db.client_services = []; db.financial_records = []; db.client_finance = [{ ...c, data: null }]; db.ad_metrics = []; void um; void entre;
  return db;
} });
