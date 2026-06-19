"use client";

import { useState, useTransition } from "react";
import { addEvidence, deleteEvidence } from "@/lib/actions";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  type Evidence,
  type EvidenceCategory,
  type Interview,
} from "@/lib/types";

const WEIGHTS = [-2, -1, 0, 1, 2];

function weightColor(w: number) {
  if (w > 0) return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
  if (w < 0) return "bg-rose-500/15 text-rose-300 border-rose-500/40";
  return "bg-slate-500/15 text-slate-300 border-slate-500/40";
}

function AddEvidenceForm({
  problemId,
  interviewId,
}: {
  problemId: string;
  interviewId: string;
}) {
  const [category, setCategory] = useState<EvidenceCategory>("frecuencia");
  const [content, setContent] = useState("");
  const [weight, setWeight] = useState(1);
  const [, startTransition] = useTransition();

  function submit() {
    if (!content.trim()) return;
    const c = content;
    setContent("");
    startTransition(() =>
      addEvidence(problemId, interviewId, category, c, weight)
    );
  }

  return (
    <div className="mt-3 space-y-2 rounded-lg border border-dashed border-line p-3">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as EvidenceCategory)}
          className="input sm:w-48"
        >
          {CATEGORY_ORDER.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_META[c].label}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1">
          {WEIGHTS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWeight(w)}
              className={`h-8 w-8 rounded-md border text-xs font-semibold ${
                weight === w
                  ? weightColor(w)
                  : "border-line text-ink-faint hover:text-ink"
              }`}
              title={`Peso ${w}`}
            >
              {w > 0 ? `+${w}` : w}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-ink-faint">{CATEGORY_META[category].help}</p>
      <div className="flex gap-2">
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Cita o hecho observado…"
          className="input flex-1"
        />
        <button onClick={submit} className="btn-primary">
          Añadir
        </button>
      </div>
    </div>
  );
}

export default function EvidencePanel({
  problemId,
  interviews,
  evidence,
}: {
  problemId: string;
  interviews: Interview[];
  evidence: Evidence[];
}) {
  const [, startTransition] = useTransition();

  if (interviews.length === 0) {
    return (
      <p className="text-sm text-ink-faint">
        Primero registra entrevistas en el paso 6. Luego podrás codificar sus
        señales aquí.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {interviews.map((it) => {
        const items = evidence.filter((e) => e.interview_id === it.id);
        return (
          <div key={it.id} className="card bg-surface p-4">
            <p className="font-medium">
              {it.interviewee || "Anónimo"}
              <span className="ml-2 text-xs font-normal text-ink-faint">
                {items.length} señales
              </span>
            </p>

            {items.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {items.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center gap-2 rounded-md bg-surface-elevated px-2.5 py-1.5 text-sm"
                  >
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 text-xs font-semibold ${weightColor(
                        e.weight
                      )}`}
                    >
                      {e.weight > 0 ? `+${e.weight}` : e.weight}
                    </span>
                    <span className="shrink-0 text-xs text-ink-faint">
                      {CATEGORY_META[e.category]?.label}
                    </span>
                    <span className="flex-1">{e.content}</span>
                    <button
                      onClick={() =>
                        startTransition(() => deleteEvidence(e.id, problemId))
                      }
                      className="text-ink-faint hover:text-rose-400"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <AddEvidenceForm problemId={problemId} interviewId={it.id} />
          </div>
        );
      })}
    </div>
  );
}
