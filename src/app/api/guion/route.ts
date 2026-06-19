import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { buildGuionTemplate } from "@/lib/guion-template";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { title, segment } = await request.json().catch(() => ({}));
  const apiKey = process.env.ANTHROPIC_API_KEY;

  // Sin key: devolvemos la plantilla estática (nunca fallamos).
  if (!apiKey) {
    return NextResponse.json({
      guion: buildGuionTemplate(title ?? "", segment ?? ""),
      source: "template",
    });
  }

  const prompt = `Eres un experto en customer development y en el método "The Mom Test".
Crea un guion de entrevista en ESPAÑOL NEUTRO de LATAM para validar este problema.

Problema: "${title ?? ""}"
Segmento: "${segment ?? "(sin definir)"}"

Reglas del guion (estrictas):
- 5 a 7 preguntas.
- Indaga SIEMPRE el PASADO y el COMPORTAMIENTO real (la última vez que pasó, qué hizo, cuánto le costó).
- NUNCA preguntes por el futuro hipotético ni "¿te gustaría esto?".
- No menciones ninguna idea de solución ni producto.
- Incluye preguntas sobre: frecuencia, dolor/consecuencias, workaround actual, gasto/disposición a pagar, y quién decide/paga.
- Tono cercano y conversacional.
- Devuelve SOLO el guion en texto plano (con numeración), sin explicaciones extra.`;

  try {
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      messages: [{ role: "user", content: prompt }],
    });

    const guion = message.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("\n")
      .trim();

    if (!guion) throw new Error("Respuesta vacía del modelo.");

    return NextResponse.json({ guion, source: "ai" });
  } catch (err) {
    // Fallback elegante a la plantilla si la API falla.
    return NextResponse.json({
      guion: buildGuionTemplate(title ?? "", segment ?? ""),
      source: "template",
      warning:
        err instanceof Error
          ? `No se pudo usar la IA (${err.message}). Se devolvió la plantilla.`
          : "No se pudo usar la IA. Se devolvió la plantilla.",
    });
  }
}
