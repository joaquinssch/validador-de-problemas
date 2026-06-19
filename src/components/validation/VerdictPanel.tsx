"use client";

import { useState, useTransition } from "react";
import { setVerdict } from "@/lib/actions";
import type { ScoreResult } from "@/lib/scoring";
import type { ProblemStatus, Verdict } from "@/lib/types";

const VERDICT_META: Record<
  Verdict,
  { label: string; cls: string; emoji: string }
> = {
  validado: {
    label: "Validado",
    cls: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    emoji: "✅",
  },
  invalidado: {
    label: "Invalidado",
    cls: "border-rose-500/40 bg-rose-500/10 text-rose-300",
    emoji: "❌",
  },
  necesita_datos: {
    label: "Necesita más datos",
    cls: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    emoji: "🔎",
  },
};

const DECISIONS: { key: string; label: string; status: ProblemStatus }[] = [
  { key: "perseverar", label: "Perseverar (validado)", status: "validado" },
  { key: "pivotar", label: "Pivotar (seguir validando)", status: "validando" },
  { key: "descartar", label: "Descartar (invalidado)", status: "invalidado" },
  { key: "pausar", label: "Pausar por ahora", status: "pausado" },
];

export default function VerdictPanel({
  problemId,
  score,
  locked,
  pendingSteps,
}: {
  problemId: string;
  score: ScoreResult;
  locked: boolean;
  pendingSteps: string[];
}) {
  const meta = VERDICT_META[score.verdict];
  const [decision, setDecision] = useState(
    score.verdict === "validado"
      ? "perseverar"
      : score.verdict === "invalidado"
        ? "descartar"
        : "pivotar"
  );
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  if (locked) {
    return (
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
        🔒 Completa los pasos 1 a 7 antes de registrar el veredicto. Faltan:{" "}
        <strong>{pendingSteps.join(", ")}</strong>.
      </div>
    );
  }

  function submit() {
    const chosen = DECISIONS.find((d) => d.key === decision)!;
    startTransition(async () => {
      await setVerdict(
        problemId,
        chosen.status,
        `${chosen.label}${notes ? ` — ${notes}` : ""}`,
        score.verdict
      );
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    });
  }

  return (
    <div className="space-y-4">
      {/* Sugerencia del sistema */}
      <div className={`rounded-lg border p-4 ${meta.cls}`}>
        <div className="flex items-center gap-2 text-base font-semibold">
          <span>{meta.emoji}</span>
          <span>Sugerencia del sistema: {meta.label}</span>
        </div>
        <p className="mt-1 text-sm opacity-90">{score.verdictReason}</p>
      </div>

      {/* Decisión del usuario */}
      <div>
        <label className="label">Tu decisión</label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {DECISIONS.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setDecision(d.key)}
              className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                decision === d.key
                  ? "border-brand bg-brand/10 text-ink"
                  : "border-line text-ink-muted hover:border-brand/40"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Notas de la decisión</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="input resize-y"
          placeholder="¿Por qué decidiste esto? ¿Cuál es el siguiente paso?"
        />
      </div>

      <div className="flex items-center gap-3">
        <button onClick={submit} disabled={pending} className="btn-primary">
          {pending ? "Guardando…" : "Registrar veredicto"}
        </button>
        {done && (
          <span className="text-sm text-emerald-400">
            ✓ Veredicto registrado
          </span>
        )}
      </div>
    </div>
  );
}
