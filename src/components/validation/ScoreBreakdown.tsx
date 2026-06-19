import { CATEGORY_META } from "@/lib/types";
import type { ScoreResult, CategoryBreakdown } from "@/lib/scoring";
import { ScoreBar } from "../ui";

const STATE_META: Record<
  CategoryBreakdown["state"],
  { label: string; cls: string }
> = {
  fuerte: { label: "Fuerte", cls: "text-emerald-400" },
  floja: { label: "Floja", cls: "text-amber-400" },
  negativa: { label: "Negativa", cls: "text-rose-400" },
  sin_datos: { label: "Sin datos", cls: "text-ink-faint" },
};

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2 text-sm">
      <span className={ok ? "text-emerald-400" : "text-ink-faint"}>
        {ok ? "✓" : "○"}
      </span>
      <span className={ok ? "text-ink" : "text-ink-muted"}>{children}</span>
    </li>
  );
}

export default function ScoreBreakdown({ score }: { score: ScoreResult }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Desglose por dimensión */}
      <div>
        <h4 className="mb-3 text-sm font-medium text-ink-muted">
          Desglose por dimensión
        </h4>
        <div className="space-y-3">
          {score.breakdown.map((b) => {
            const meta = STATE_META[b.state];
            // Normaliza la suma de la categoría a 0–100 para la barra
            const pct = Math.min(100, Math.max(0, 50 + b.sum * 12.5));
            return (
              <div key={b.category}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-ink">
                    {CATEGORY_META[b.category].label}
                  </span>
                  <span className={meta.cls}>
                    {meta.label} · {b.count} señales
                  </span>
                </div>
                <ScoreBar score={pct} showNumber={false} size="sm" />
              </div>
            );
          })}
        </div>
      </div>

      {/* Checklist de veredicto */}
      <div>
        <h4 className="mb-3 text-sm font-medium text-ink-muted">
          Criterios de validación
        </h4>
        <ul className="space-y-2">
          <Check ok={score.checks.hasMinInterviews}>
            ≥ 5 entrevistas ({score.interviews} hechas)
          </Check>
          <Check ok={score.checks.hasPositiveMajority}>
            ≥ 60% de señales positivas (
            {Math.round(score.positiveRatio * 100)}% actual)
          </Check>
          <Check ok={score.checks.hasCommitmentSignals}>
            ≥ 2 señales de compromiso (workaround / disposición a pagar)
          </Check>
        </ul>
        <div className="mt-4 flex gap-4 text-xs text-ink-muted">
          <span className="text-emerald-400">
            +{score.positiveSignals} positivas
          </span>
          <span className="text-rose-400">
            −{score.negativeSignals} negativas
          </span>
          <span>{score.neutralSignals} neutras</span>
        </div>
      </div>
    </div>
  );
}
