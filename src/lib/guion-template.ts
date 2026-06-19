// Guion plantilla estático estilo The Mom Test.
// Se usa cuando NO hay ANTHROPIC_API_KEY configurada.

export function buildGuionTemplate(title: string, segment: string): string {
  const seg = segment?.trim() || "la persona entrevistada";
  return `GUION DE ENTREVISTA (estilo The Mom Test)
Problema: ${title || "(sin título)"}
Segmento: ${seg}

Regla de oro: hablar del PASADO y de hechos concretos, nunca del futuro
ni de "¿te gustaría esto?". No menciones tu idea ni tu solución.

— Calentamiento —
1. Cuéntame un poco de tu día a día con [contexto del problema].
   ¿Cómo es una semana normal para ti en esto?

— Indagar el pasado y la frecuencia —
2. Cuéntame la última vez que te pasó [el problema]. ¿Qué ocurrió exactamente?
3. ¿Cada cuánto te pasa esto? ¿Cuándo fue la vez más reciente?

— Indagar el dolor y sus consecuencias —
4. ¿Qué fue lo más molesto o costoso de esa situación?
   ¿Qué consecuencias tuvo (tiempo, plata, estrés, clientes)?

— Indagar el workaround actual —
5. ¿Qué haces hoy para resolverlo o sobrellevarlo?
   Muéstrame cómo lo hiciste la última vez.
6. ¿Has probado otra herramienta, servicio o truco? ¿Por qué dejaste de usarlo
   o por qué lo sigues usando?

— Indagar disposición a pagar / presupuesto —
7. ¿Cuánto tiempo o plata te cuesta hoy lidiar con esto?
   ¿Pagas por algo (aunque sea parcial) para resolverlo?
8. Si esto lo resuelve alguien dentro de tu organización, ¿quién decide y paga?

— Cierre —
9. ¿Conoces a alguien más a quien le pase esto y con quien yo pueda hablar?

Recordatorios al entrevistar:
• Busca historias concretas, no opiniones ni promesas.
• Si dice "sí, lo usaría/compraría", pregunta: "¿cuándo fue la última vez que
  pagaste por algo así?".
• Anota literalmente las frases fuertes: serán tu evidencia.`;
}
