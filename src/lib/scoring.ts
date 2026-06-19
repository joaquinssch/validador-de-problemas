import type { Evidence, EvidenceCategory, Verdict } from "./types";
import { CATEGORY_ORDER } from "./types";

export interface CategoryBreakdown {
  category: EvidenceCategory;
  sum: number; // suma de pesos en la categoría
  count: number; // nº de señales
  positives: number;
  negatives: number;
  // estado cualitativo de la dimensión
  state: "fuerte" | "floja" | "negativa" | "sin_datos";
}

export interface ScoreResult {
  // Score 0–100 (barra de color)
  score: number;
  rawSum: number; // suma cruda de pesos
  totalSignals: number;
  positiveSignals: number;
  negativeSignals: number;
  neutralSignals: number;
  positiveRatio: number; // 0–1 sobre señales con peso != 0
  interviews: number;
  breakdown: CategoryBreakdown[];
  verdict: Verdict;
  verdictReason: string;
  // chequeos individuales para mostrar checklist
  checks: {
    hasMinInterviews: boolean; // >=5
    hasPositiveMajority: boolean; // >=60% positivas
    hasCommitmentSignals: boolean; // >=2 en workaround/disposicion_pago
    mostlyNegative: boolean;
  };
}

const MIN_INTERVIEWS = 5;
const POSITIVE_RATIO_TARGET = 0.6;
const MIN_COMMITMENT_SIGNALS = 2;

/**
 * Motor de scoring.
 *
 * score_problema = suma(weight de toda la evidencia)
 *                  normalizado a 0–100 según nº de entrevistas.
 *
 * Normalización: el máximo teórico positivo por entrevista es ~ +4
 * (asumimos ~2 señales fuertes promedio por entrevista, peso máx +2).
 * Mapeamos rawSum al rango [0,100] con 50 = neutro.
 */
export function computeScore(
  evidence: Evidence[],
  interviewCount: number
): ScoreResult {
  const rawSum = evidence.reduce((acc, e) => acc + (e.weight ?? 0), 0);

  const positiveSignals = evidence.filter((e) => e.weight > 0).length;
  const negativeSignals = evidence.filter((e) => e.weight < 0).length;
  const neutralSignals = evidence.filter((e) => e.weight === 0).length;
  const totalSignals = evidence.length;

  const decisiveSignals = positiveSignals + negativeSignals;
  const positiveRatio =
    decisiveSignals > 0 ? positiveSignals / decisiveSignals : 0;

  // Capacidad esperada: cada entrevista puede aportar hasta +/- ~4 puntos.
  // Si aún no hay entrevistas, usamos las señales como base mínima.
  const capacity = Math.max(interviewCount, 1) * 4;
  const normalized = 50 + (rawSum / capacity) * 50;
  const score = Math.round(Math.min(100, Math.max(0, normalized)));

  // Desglose por categoría
  const breakdown: CategoryBreakdown[] = CATEGORY_ORDER.map((category) => {
    const items = evidence.filter((e) => e.category === category);
    const sum = items.reduce((a, e) => a + e.weight, 0);
    const positives = items.filter((e) => e.weight > 0).length;
    const negatives = items.filter((e) => e.weight < 0).length;
    let state: CategoryBreakdown["state"];
    if (items.length === 0) state = "sin_datos";
    else if (sum < 0) state = "negativa";
    else if (sum >= 2) state = "fuerte";
    else state = "floja";
    return { category, sum, count: items.length, positives, negatives, state };
  });

  // Señales de compromiso (workaround o disposición a pagar) positivas
  const commitmentSignals = evidence.filter(
    (e) =>
      (e.category === "workaround" || e.category === "disposicion_pago") &&
      e.weight > 0
  ).length;

  const checks = {
    hasMinInterviews: interviewCount >= MIN_INTERVIEWS,
    hasPositiveMajority:
      decisiveSignals > 0 && positiveRatio >= POSITIVE_RATIO_TARGET,
    hasCommitmentSignals: commitmentSignals >= MIN_COMMITMENT_SIGNALS,
    mostlyNegative: decisiveSignals > 0 && positiveRatio < 0.4,
  };

  const { verdict, verdictReason } = decideVerdict(
    interviewCount,
    checks,
    decisiveSignals
  );

  return {
    score,
    rawSum,
    totalSignals,
    positiveSignals,
    negativeSignals,
    neutralSignals,
    positiveRatio,
    interviews: interviewCount,
    breakdown,
    verdict,
    verdictReason,
    checks,
  };
}

function decideVerdict(
  interviewCount: number,
  checks: ScoreResult["checks"],
  decisiveSignals: number
): { verdict: Verdict; verdictReason: string } {
  // Validado: >=5 entrevistas Y >=60% positivas Y >=2 señales de compromiso.
  if (
    checks.hasMinInterviews &&
    checks.hasPositiveMajority &&
    checks.hasCommitmentSignals
  ) {
    return {
      verdict: "validado",
      verdictReason:
        "Cumple el mínimo de 5 entrevistas, mayoría de señales positivas (≥60%) y al menos 2 señales de compromiso (workaround o disposición a pagar).",
    };
  }

  // Invalidado: >=5 entrevistas Y mayoría de señales negativas / indiferencia.
  if (checks.hasMinInterviews && checks.mostlyNegative) {
    return {
      verdict: "invalidado",
      verdictReason:
        "Con ≥5 entrevistas, la mayoría de las señales son negativas o de indiferencia. La evidencia no respalda el problema.",
    };
  }

  // Necesita más datos: <5 entrevistas o evidencia contradictoria.
  if (!checks.hasMinInterviews) {
    return {
      verdict: "necesita_datos",
      verdictReason: `Aún faltan entrevistas (mínimo 5${
        decisiveSignals === 0 ? " y codificar evidencia" : ""
      }). Sigue reclutando antes de decidir.`,
    };
  }

  return {
    verdict: "necesita_datos",
    verdictReason:
      "La evidencia es contradictoria o no alcanza el umbral de compromiso. Necesitas más señales claras (especialmente workaround / disposición a pagar).",
  };
}

export function statusFromVerdict(verdict: Verdict) {
  if (verdict === "validado") return "validado" as const;
  if (verdict === "invalidado") return "invalidado" as const;
  return "validando" as const;
}

// Color de la barra según score
export function scoreColor(score: number): string {
  if (score >= 65) return "bg-emerald-500";
  if (score >= 45) return "bg-amber-500";
  return "bg-rose-500";
}

export function scoreText(score: number): string {
  if (score >= 65) return "text-emerald-400";
  if (score >= 45) return "text-amber-400";
  return "text-rose-400";
}
