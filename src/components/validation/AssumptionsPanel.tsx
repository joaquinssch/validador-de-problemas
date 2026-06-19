"use client";

import { useState, useTransition } from "react";
import {
  addAssumption,
  deleteAssumption,
  toggleAssumption,
} from "@/lib/actions";
import type { Assumption, RiskLevel } from "@/lib/types";

const RISK_META: Record<RiskLevel, string> = {
  alto: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  medio: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  bajo: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

export default function AssumptionsPanel({
  problemId,
  assumptions,
}: {
  problemId: string;
  assumptions: Assumption[];
}) {
  const [statement, setStatement] = useState("");
  const [risk, setRisk] = useState<RiskLevel>("alto");
  const [, startTransition] = useTransition();

  function add() {
    if (!statement.trim()) return;
    const s = statement;
    setStatement("");
    startTransition(() => addAssumption(problemId, s, risk));
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={statement}
          onChange={(e) => setStatement(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Supuesto: “doy por hecho que…”"
          className="input flex-1"
        />
        <select
          value={risk}
          onChange={(e) => setRisk(e.target.value as RiskLevel)}
          className="input sm:w-32"
        >
          <option value="alto">Riesgo alto</option>
          <option value="medio">Riesgo medio</option>
          <option value="bajo">Riesgo bajo</option>
        </select>
        <button onClick={add} className="btn-primary">
          Añadir
        </button>
      </div>

      {assumptions.length === 0 ? (
        <p className="text-sm text-ink-faint">
          Aún no listas supuestos. ¿Qué das por hecho que, si fuera falso,
          mataría la idea?
        </p>
      ) : (
        <ul className="space-y-2">
          {assumptions.map((a) => (
            <li
              key={a.id}
              className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3"
            >
              <input
                type="checkbox"
                checked={a.validated}
                onChange={(e) =>
                  startTransition(() =>
                    toggleAssumption(a.id, problemId, e.target.checked)
                  )
                }
                className="h-4 w-4 accent-[rgb(var(--brand))]"
                title="Marcar como validado"
              />
              <span
                className={`flex-1 text-sm ${
                  a.validated ? "text-ink-faint line-through" : ""
                }`}
              >
                {a.statement}
              </span>
              {a.risk && (
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs ${
                    RISK_META[a.risk as RiskLevel]
                  }`}
                >
                  {a.risk}
                </span>
              )}
              <button
                onClick={() =>
                  startTransition(() => deleteAssumption(a.id, problemId))
                }
                className="text-ink-faint hover:text-rose-400"
                title="Eliminar"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
