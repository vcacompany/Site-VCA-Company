/* Depoimentos do início. Cada item vira um cartão, na ordem desta lista. O exemplo é um cartão branco com a frase; o vídeo
   de cliente vira um cartão em pé com a capa e o botão de tocar. icone = o nicho (os mesmos nomes de DEMOS, em inicio.mjs).

   COMO TROCAR UM EXEMPLO PELO VÍDEO DE UM CLIENTE DE VERDADE
   1. Salve o vídeo em pé (1080x1920, .mp4) em /videos/depoimentos/<cliente>.mp4 e uma foto dele em /videos/depoimentos/<cliente>.webp.
   2. Troque um dos exemplos por:
        { video: "/videos/depoimentos/<cliente>.mp4", capa: "/videos/depoimentos/<cliente>.webp",
          frase: "A frase que a pessoa diz no vídeo.", nome: "Nome da pessoa", cargo: "Dona", empresa: "Nome da empresa" },
      (para a frase em outra língua: frase_en: "...", frase_es: "..."; sem elas, aparece a frase em português)
   3. Rode node _blog/gerar.mjs e publique.
   Só entra com nome quem autorizou por escrito o uso da imagem. O aviso "são exemplos" some sozinho quando não houver mais nenhum exemplo.

   exemplo: true = situação inventada para mostrar como a seção vai ficar. Leva a etiqueta "Exemplo" e não tem nome de pessoa nem de empresa. */
export const DEPOIMENTOS = [
  { exemplo: true, icone: "clinicas", nicho: ["Clínica", "Clinic", "Clínica"],
    frase: "O paciente chama à noite, tira a dúvida e já sai com o horário marcado.", frase_en: "A patient messages at night, gets an answer and leaves with a booked time.", frase_es: "El paciente escribe de noche, resuelve su duda y ya queda con su hora reservada." },
  { exemplo: true, icone: "restaurantes", nicho: ["Restaurante", "Restaurant", "Restaurante"],
    frase: "No fim do dia, o caixa confere com o que foi vendido em cada mesa.", frase_en: "At the end of the day, the till matches what was sold at each table.", frase_es: "Al final del día, la caja coincide con lo vendido en cada mesa." },
  { exemplo: true, icone: "engenharia", nicho: ["Obras elétricas", "Electrical contractor", "Obras eléctricas"],
    frase: "O eletricista avisa no WhatsApp, e o serviço já aparece no dia da obra.", frase_en: "The electrician sends a WhatsApp message, and the job shows up on that day's list.", frase_es: "El electricista avisa por WhatsApp y el trabajo ya aparece en el día de la obra." },
  { exemplo: true, icone: "advocacia", nicho: ["Escritório de advocacia", "Law firm", "Estudio jurídico"],
    frase: "O prazo aparece com aviso antes de vencer, com o responsável ao lado.", frase_en: "Each deadline shows up with a warning before it is due, next to the person in charge.", frase_es: "El plazo aparece con aviso antes de vencer, junto al responsable." },
  { exemplo: true, icone: "estetica", nicho: ["Estética", "Beauty clinic", "Estética"],
    frase: "Quem pediu o valor entra no funil e alguém volta a falar.", frase_en: "People who asked for a price enter the pipeline, and someone follows up.", frase_es: "Quien pidió el precio entra en el embudo y alguien retoma el contacto." },
  { exemplo: true, icone: "contabilidade", nicho: ["Contabilidade", "Accounting firm", "Contabilidad"],
    frase: "Uma pergunta ao assistente mostra o que falta entregar no mês.", frase_en: "One question to the assistant shows what is still due this month.", frase_es: "Una pregunta al asistente muestra lo que falta entregar en el mes." },
  { exemplo: true, icone: "lojas", nicho: ["Loja", "Store", "Tienda"],
    frase: "As postagens da semana ficam agendadas e saem no horário.", frase_en: "The week's posts are scheduled and go out on time.", frase_es: "Las publicaciones de la semana quedan programadas y salen a su hora." },
];
