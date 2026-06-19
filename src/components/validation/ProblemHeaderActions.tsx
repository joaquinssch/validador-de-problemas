"use client";

import { useTransition } from "react";
import { deleteProblem, updateProblemStatus } from "@/lib/actions";
import {
  STATUS_META,
  STATUS_ORDER,
  type ProblemStatus,
} from "@/lib/types";

export default function ProblemHeaderActions({
  problemId,
  status,
}: {
  problemId: string;
  status: ProblemStatus;
}) {
  const [pending, startTransition] = useTransition();

  function onDelete() {
    if (
      confirm(
        "¿Eliminar este problema y toda su evidencia? Esta acción no se puede deshacer."
      )
    ) {
      startTransition(() => deleteProblem(problemId));
    }
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={status}
        disabled={pending}
        onChange={(e) =>
          startTransition(() =>
            updateProblemStatus(problemId, e.target.value as ProblemStatus)
          )
        }
        className="rounded-lg border border-line bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand"
      >
        {STATUS_ORDER.map((s) => (
          <option key={s} value={s}>
            {STATUS_META[s].label}
          </option>
        ))}
      </select>
      <button
        onClick={onDelete}
        disabled={pending}
        className="btn-ghost text-rose-400 hover:bg-rose-500/10"
        title="Eliminar problema"
      >
        🗑
      </button>
    </div>
  );
}
