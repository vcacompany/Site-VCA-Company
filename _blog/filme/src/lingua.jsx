/* O que está desenhado no filme (artes da postagem, aparelhos, cena da mesa) em inglês e em espanhol, escrito à mão.
   artes.jsx, pecas.jsx e mesa.jsx criam os elementos por cria() em vez de React.createElement: todo texto que passa por ali é trocado pelo
   desta lista. Título em linhas (Linhas l={[...]}) usa as linhas juntas por "/"; o terceiro item, se houver, é o tamanho da letra.
   Texto com letra que não está aqui nem no roteiro aparece no terminal como FALTA. */
import React from "react";
const T = `
IA|AI|IA
Agenda aberta|Now booking|Agenda abierta
Janeiro|January|Enero
Manhã e tarde|Any time of day|Mañana y tarde
Escolha o seu horário|Pick your time|Elige tu horario
Quero um horário em janeiro|I'd like a time in January|Quiero un turno en enero
Tenho dia 12, às 9h|I have the 12th at 9:00|Tengo el 12, a las 9:00
9h|9:00|9:00
10h30|10:30|10:30
14h|14:00|14:00
16h|16:00|16:00
10h|10:00|10:00
Guia do paciente|Patient guide|Guía del paciente
Documento com foto|Photo ID|Documento con foto
Exames recentes|Recent exams|Exámenes recientes
Remédios em uso|Current medication|Medicación actual
Passo|Step|Paso
a passo|by step|a paso
Avaliação da pele|Skin assessment|Evaluación de la piel
Higienização|Cleansing|Higienización
Extração com cuidado|Gentle extraction|Extracción con cuidado
Máscara calmante|Calming mask|Mascarilla calmante
Protetor solar|Sunscreen|Protector solar
Bastante água|Plenty of water|Mucha agua
Sem maquiagem hoje|No makeup today|Sin maquillaje hoy
Cerimônia no jardim, festa no salão|Garden ceremony, party in the ballroom|Ceremonia en el jardín, fiesta en el salón
Datas de 2027|2027 dates|Fechas de 2027
O salão|Ballroom|El salón
Uma visita pelo jardim|A walk through the garden|Una visita por el jardín
e pelo salão, com a Lívia|and the ballroom, with Lívia|y por el salón, con Lívia
Dia|Day|Día
Sábado|Saturday|Sábado
Hora|Time|Hora
Direito do trabalho|Labor law|Derecho laboral
Moreira & Lima|Moreira & Lima|Moreira & Lima
Conteúdo informativo|Informational content|Contenido informativo
Conteúdo informativo.|Informational content.|Contenido informativo.
Saldo de salário|Salary owed|Salario pendiente
Férias e um terço|Vacation plus a third|Vacaciones y un tercio
13º proporcional|Prorated 13th salary|Aguinaldo proporcional
FGTS e aviso prévio|FGTS and notice pay|FGTS y preaviso
anos|years|años
Constituição Federal, art. 7º, XXIX.|Brazilian Constitution, art. 7, XXIX.|Constitución de Brasil, art. 7, XXIX.
Limite do ano|Yearly limit|Límite del año
Separe as notas do ano|Gather the year's invoices|Junta las facturas
Fale com o contador|Talk to your accountant|Habla con el contador
Veja o que muda agora|See what changes now|Mira qué cambia ahora
Hoje no jantar|Tonight for dinner|Hoy en la cena
Prato|Dish of|Plato
do dia|the day|del día
Jantar a partir das 18h|Dinner from 18:00|Cena desde las 18:00
Nova|New|Nueva
coleção|collection|colección
Tricô, linho e peças leves|Knit, linen and light pieces|Tejido, lino y prendas livianas
Blusa|Knit|Blusa
de tricô|top|tejida
Blazer|Linen|Blazer
de linho|blazer|de lino
Calça|Straight|Pantalón
reta|pants|recto
Ou peça pelo|Or order on|O pide por
WhatsApp|WhatsApp|WhatsApp
Laudo do SPDA|Safety report|Informe técnico
Edifício Aurora|Aurora Building|Edificio Aurora
Captor|Air terminal|Captor
no topo|at the top|en lo alto
Descida|Down line|Bajante
na parede|on the wall|en la pared
Aterramento|Grounding|Tierra
no solo|in the soil|en el suelo
Medições e fotos da visita|Readings and visit photos|Mediciones y fotos de la visita
Vale até|Valid until|Vale hasta
27/12/2026|12/27/2026|27/12/2026
Faltam 12 dias|12 days left|Faltan 12 días
Hora de renovar|Time to renew|Hora de renovar
Pergunte qualquer coisa|Ask anything|Pregunta lo que quieras
Hoje|Today|Hoy
online|online|en línea
Mensagem|Message|Mensaje
A IA está montando|AI is designing it|La IA lo está creando
Publicado|Published|Publicado
Sai hoje, 18:30|Goes out today, 18:30|Sale hoy, 18:30
curtidas|likes|me gusta
PDF|PDF|PDF
Aponte a câmera|Point your camera|Apunta la cámara
Peça daqui, da mesa|Order here, table|Pide desde la mesa
Vídeo|Video|Video
Foto|Photo|Foto
Abrir o cardápio|Open the menu|Abrir el menú`;
/* os títulos: português / inglês / espanhol, com o tamanho da letra quando muda */
const LINHAS = {
  "Janeiro": [["January"], ["Enero"], 88, 100],
  "Escolha o dia": [["Pick your day"], ["Elige el día"]],
  "Chame no/WhatsApp": [["Message us", "on WhatsApp"], ["Escríbenos", "por WhatsApp"], 58, 54],
  "Primeira/consulta": [["First", "visit"], ["Primera", "consulta"]],
  "O que levar": [["What to bring"], ["Qué llevar"], 54],
  "Chegue/10 minutos/antes": [["Arrive", "10 minutes", "early"], ["Llega", "10 minutos", "antes"]],
  "Limpeza/de pele": [["Facial", "cleansing"], ["Limpieza", "facial"], 78],
  "Quatro etapas": [["Four steps"], ["Cuatro etapas"]],
  "Depois/da sessão": [["After", "the session"], ["Después", "de la sesión"]],
  "Casamento": [["A wedding"], ["Boda"], 65, 84],
  "ao ar livre": [["outdoors"], ["al aire libre"]],
  "convidados à mesa": [["seated guests"], ["invitados sentados"]],
  "Venha/conhecer": [["Come", "see it"], ["Ven a", "conocer"]],
  "Fui/demitido.": [["I was", "let go."], ["Me", "despidieron."], 52, 38],
  "E agora?": [["Now what?"], ["¿Y ahora?"], 42, 48],
  "Confira/no termo": [["Check", "the form"], ["Revisa", "la liquidación"], 58, 52],
  "para entrar com a ação,/contados do fim/do contrato.": [["to file the claim,", "from the end", "of the contract."], ["para demandar,", "desde el fin", "del contrato."]],
  "MEI": [["MEI"], ["MEI"]],
  "De olho/no limite": [["Watch", "the limit"], ["Ojo con", "el límite"]],
  "Some/mês a mês": [["Add up", "each month"], ["Suma", "mes a mes"]],
  "Passou/do limite?": [["Over", "the limit?"], ["¿Pasaste", "el límite?"]],
  "Lasanha": [["Lasagna"], ["Lasaña"], 88, 0],
  "Feita em camadas": [["Made in layers"], ["Hecha en capas"]],
  "Queijo/gratinado": [["Browned", "cheese"], ["Queso", "gratinado"]],
  "Molho/de tomate": [["Tomato", "sauce"], ["Salsa", "de tomate"]],
  "Massa/aberta aqui": [["Fresh", "pasta"], ["Masa", "de la casa"]],
  "Reserve/a sua mesa": [["Book", "your table"], ["Reserva", "tu mesa"]],
  "Chegou": [["It's here"], ["Llegó"], 94],
  "Três peças/novas": [["Three", "new pieces"], ["Tres prendas", "nuevas"]],
  "Prove/na loja": [["Try it", "in store"], ["Pruébalo", "en tienda"], 88, 80],
  "Seu/para-raios/está em dia?": [["Is your", "lightning rod", "up to date?"], ["¿Tu", "pararrayos", "está al día?"]],
  "O que a/vistoria confere": [["What the", "inspection checks"], ["Qué revisa", "la inspección"], 43],
  "O aviso chega/antes de vencer": [["The reminder", "comes in time"], ["El aviso llega", "antes de vencer"]],
};
const mapa = { en: new Map(), es: new Map() }; for (const l of T.trim().split("\n")) { const [p, e, s] = l.split("|"); mapa.en.set(p, e); mapa.es.set(p, s); }
let lingua = "pt", sabidas = new Set(); const avisei = new Set();
/* chamada no começo de cada filme: a língua e os textos do roteiro, que já nascem traduzidos */
export const falar = (l, F) => { lingua = l || "pt"; if (lingua !== "pt") { sabidas = new Set(); const v = (x) => { if (typeof x === "string") { sabidas.add(x); sabidas.add(x.slice(2)); } else if (x && typeof x === "object") Object.values(x).forEach(v); }; v(F); v([...mapa[lingua].values()]); v(Object.values(LINHAS).map((x) => x[lingua === "en" ? 0 : 1])); } };
/* iniciais dos dias e dos meses, letra por letra */
export const LETRAS = { dias: { pt: "DSTQQSS", en: "SMTWTFS", es: "DLMMJVS" }, meses: { pt: "JFMAMJJASOND", en: "JFMAMJJASOND", es: "EFMAMJJASOND" } };
export const letras = (q) => LETRAS[q][lingua];
const troca = (s) => { if (lingua === "pt" || typeof s !== "string") return s; const [, a, c, z] = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), r = mapa[lingua].get(c); if (r != null) return a + r + z;
  if (/[A-Za-zÀ-ÿ]{2}/.test(c) && !sabidas.has(c) && ![...sabidas].some((x) => x.startsWith(c)) && !avisei.has(c)) { avisei.add(c); console.log("FALTA " + lingua + ": " + c); } return s; };
export const cria = (tipo, props, ...filhos) => {
  if (lingua !== "pt" && props) { if (Array.isArray(props.l) && typeof props.l[0] === "string") { const k = props.l.join("/"), x = LINHAS[k]; if (x) { const i = lingua === "en" ? 0 : 1, t = x[2 + i] || (x.length === 3 ? x[2] : 0); props = { ...props, l: x[i], ...(t && t < props.t ? { t } : t > props.t && x.length === 4 ? { t } : {}) }; } else if (!avisei.has(k)) { avisei.add(k); console.log("FALTA " + lingua + ": " + k); } }
    if (typeof props.txt === "string") props = { ...props, txt: troca(props.txt) }; }
  return React.createElement(tipo, props, ...filhos.map(troca));
};
