"use client";

import { useRef, useState, useTransition } from "react";
import { updateStep } from "@/lib/actions";

export default function StepNotes({
  problemId,
  stepKey,
  initial,
  placeholder,
}: {
  problemId: string;
  stepKey: string;
  initial: string | null;
  placeholder?: string;
}) {
  const [value, setValue] = useState(initial ?? "");
  const [saved, setSaved] = useState<"idle" | "saving" | "ok">("idle");
  const [, startTransition] = useTransition();
  const lastSaved = useRef(initial ?? "");

  function save() {
    if (value === lastSaved.current) return;
    setSaved("saving");
    startTransition(async () => {
      await updateStep(problemId, stepKey, { notes: value });
      lastSaved.current = value;
      setSaved("ok");
      setTimeout(() => setSaved("idle"), 1500);
    });
  }

  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        rows={3}
        placeholder={placeholder ?? "Notas…"}
        className="input resize-y"
      />
      <div className="mt-1 h-4 text-right text-xs text-ink-faint">
        {saved === "saving" && "Guardando…"}
        {saved === "ok" && "✓ Guardado"}
      </div>
    </div>
  );
}
