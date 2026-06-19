"use client";

import { useTransition } from "react";
import { updateStep } from "@/lib/actions";
import type { StepStatus } from "@/lib/types";

const OPTIONS: { key: StepStatus; label: string; cls: string }[] = [
  { key: "todo", label: "Pendiente", cls: "text-ink-faint" },
  { key: "doing", label: "En curso", cls: "text-blue-300" },
  { key: "done", label: "Hecho", cls: "text-emerald-300" },
];

export default function StepStatusControl({
  problemId,
  stepKey,
  status,
}: {
  problemId: string;
  stepKey: string;
  status: StepStatus;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex rounded-lg border border-line p-0.5">
      {OPTIONS.map((o) => (
        <button
          key={o.key}
          disabled={pending}
          onClick={() =>
            startTransition(() =>
              updateStep(problemId, stepKey, { status: o.key })
            )
          }
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            status === o.key
              ? `bg-surface-elevated ${o.cls}`
              : "text-ink-faint hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
