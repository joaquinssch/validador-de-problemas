"use client";

import { useState, useTransition } from "react";
import { updateStep } from "@/lib/actions";
import { buildGuionTemplate } from "@/lib/guion-template";

export default function GuionPanel({
  problemId,
  title,
  segment,
  initial,
  aiEnabled,
}: {
  problemId: string;
  title: string;
  segment: string;
  initial: string | null;
  aiEnabled: boolean;
}) {
  const [text, setText] = useState(
    initial && initial.trim() ? initial : buildGuionTemplate(title, segment)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function save(value: string) {
    startTransition(async () => {
      await updateStep(problemId, "guion", { notes: value });
      setSavedMsg("✓ Guardado");
      setTimeout(() => setSavedMsg(null), 1500);
    });
  }

  async function generateAI() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/guion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, segment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Error generando el guion.");
      setText(data.guion);
      save(data.guion);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  }

  function loadTemplate() {
    const t = buildGuionTemplate(title, segment);
    setText(t);
    save(t);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {aiEnabled ? (
          <button
            onClick={generateAI}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? "Generando…" : "✨ Generar guion con IA"}
          </button>
        ) : (
          <span className="text-xs text-ink-faint">
            (Define ANTHROPIC_API_KEY para generar con IA)
          </span>
        )}
        <button onClick={loadTemplate} className="btn-ghost">
          Usar plantilla
        </button>
        {savedMsg && (
          <span className="text-xs text-emerald-400">{savedMsg}</span>
        )}
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => save(text)}
        rows={16}
        className="input resize-y font-mono text-xs leading-relaxed"
      />
      <p className="text-xs text-ink-faint">
        El guion es editable. Se guarda automáticamente al salir del campo.
      </p>
    </div>
  );
}
