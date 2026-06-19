"use client";

import { useRef, useState, useTransition } from "react";
import { addInterview, deleteInterview } from "@/lib/actions";
import type { Interview } from "@/lib/types";

const CHANNEL_LABEL: Record<string, string> = {
  presencial: "Presencial",
  call: "Call",
  whatsapp: "WhatsApp",
  otro: "Otro",
};

export default function InterviewsPanel({
  problemId,
  interviews,
  segment,
}: {
  problemId: string;
  interviews: Interview[];
  segment: string | null;
}) {
  const [showForm, setShowForm] = useState(interviews.length === 0);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function action(formData: FormData) {
    startTransition(async () => {
      await addInterview(problemId, formData);
      formRef.current?.reset();
      setShowForm(false);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-muted">
          {interviews.length} de 5 entrevistas mínimas
        </p>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="btn-ghost">
            + Registrar entrevista
          </button>
        )}
      </div>

      {showForm && (
        <form
          ref={formRef}
          action={action}
          className="card space-y-3 bg-surface p-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Entrevistado/a</label>
              <input name="interviewee" className="input" placeholder="Nombre" />
            </div>
            <div>
              <label className="label">Segmento</label>
              <input
                name="segment"
                defaultValue={segment ?? ""}
                className="input"
              />
            </div>
            <div>
              <label className="label">Canal</label>
              <select name="channel" className="input" defaultValue="call">
                <option value="presencial">Presencial</option>
                <option value="call">Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div>
              <label className="label">Fecha</label>
              <input type="date" name="date" className="input" />
            </div>
          </div>
          <div>
            <label className="label">Notas crudas</label>
            <textarea
              name="raw_notes"
              rows={4}
              className="input resize-y"
              placeholder="Transcribe lo que dijo, citas literales, hechos del pasado…"
            />
          </div>
          <div className="flex justify-end gap-2">
            {interviews.length > 0 && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setShowForm(false)}
              >
                Cancelar
              </button>
            )}
            <button type="submit" disabled={pending} className="btn-primary">
              {pending ? "Guardando…" : "Guardar entrevista"}
            </button>
          </div>
        </form>
      )}

      {interviews.length > 0 && (
        <ul className="space-y-2">
          {interviews.map((it) => (
            <li key={it.id} className="rounded-lg border border-line bg-surface p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    {it.interviewee || "Anónimo"}{" "}
                    <span className="text-xs font-normal text-ink-faint">
                      · {CHANNEL_LABEL[it.channel ?? "otro"] ?? it.channel}
                      {it.date ? ` · ${it.date}` : ""}
                    </span>
                  </p>
                  {it.raw_notes && (
                    <p className="mt-1 whitespace-pre-wrap text-sm text-ink-muted">
                      {it.raw_notes}
                    </p>
                  )}
                </div>
                <button
                  onClick={() =>
                    startTransition(() => deleteInterview(it.id, problemId))
                  }
                  className="shrink-0 text-ink-faint hover:text-rose-400"
                  title="Eliminar entrevista"
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
