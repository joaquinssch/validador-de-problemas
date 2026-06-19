"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createProblem } from "@/lib/actions";

function Scale({ name, label }: { name: string; label: string }) {
  const [val, setVal] = useState(3);
  return (
    <div>
      <label className="label">
        {label}: <span className="text-ink">{val}</span>/5
      </label>
      <input
        type="range"
        name={name}
        min={1}
        max={5}
        value={val}
        onChange={(e) => setVal(Number(e.target.value))}
        className="w-full accent-[rgb(var(--brand))]"
      />
    </div>
  );
}

export default function NewProblemDialog() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function action(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await createProblem(formData);
      if (res?.error) {
        setError(res.error);
        return;
      }
      setOpen(false);
      if (res?.id) router.push(`/problemas/${res.id}`);
      else router.refresh();
    });
  }

  return (
    <>
      <button className="btn-primary" onClick={() => setOpen(true)}>
        + Nuevo problema
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <div className="card relative z-10 w-full max-w-lg bg-surface-muted p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold">Nuevo problema</h2>
                <p className="text-xs text-ink-muted">
                  Modo “vaciar la cabeza”: solo el título es obligatorio.
                </p>
              </div>
              <button
                className="btn-subtle px-2 py-1"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>

            <form action={action} className="mt-4 space-y-4">
              <div>
                <label className="label">Título *</label>
                <input
                  name="title"
                  required
                  autoFocus
                  placeholder="Ej: Los dueños de pyme pierden horas cuadrando el IVA"
                  className="input"
                />
              </div>
              <div>
                <label className="label">Descripción</label>
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Contexto opcional…"
                  className="input resize-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Segmento (¿a quién le pasa?)</label>
                  <input
                    name="segment"
                    placeholder="Ej: contadores de pyme"
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Origen</label>
                  <select name="source" className="input" defaultValue="idea">
                    <option value="idea">Idea</option>
                    <option value="observacion">Observación</option>
                    <option value="entrevista">Entrevista</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Scale name="assumed_freq" label="Frecuencia asumida" />
                <Scale name="assumed_pain" label="Dolor asumido" />
              </div>

              {error && <p className="text-sm text-rose-400">{error}</p>}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="btn-primary"
                >
                  {pending ? "Guardando…" : "Guardar problema"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
