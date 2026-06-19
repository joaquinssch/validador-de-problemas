import {
  REQUIRED_STEPS_BEFORE_VERDICT,
  STEP_DEFS,
  type StepStatus,
} from "@/lib/types";
import type { ProblemBundle } from "@/lib/data";
import StepStatusControl from "./StepStatusControl";
import StepNotes from "./StepNotes";
import AssumptionsPanel from "./AssumptionsPanel";
import GuionPanel from "./GuionPanel";
import InterviewsPanel from "./InterviewsPanel";
import EvidencePanel from "./EvidencePanel";
import ScoreBreakdown from "./ScoreBreakdown";
import VerdictPanel from "./VerdictPanel";

export default function ValidationFlow({
  bundle,
  aiEnabled,
}: {
  bundle: ProblemBundle;
  aiEnabled: boolean;
}) {
  const { problem, assumptions, interviews, evidence, steps, score } = bundle;

  const stepMap = new Map(steps.map((s) => [s.step_key, s]));
  const statusOf = (key: string): StepStatus =>
    (stepMap.get(key)?.status as StepStatus) ?? "todo";
  const notesOf = (key: string) => stepMap.get(key)?.notes ?? null;

  // Pasos 1-7 pendientes (bloquean el veredicto)
  const pendingRequired = REQUIRED_STEPS_BEFORE_VERDICT.filter(
    (k) => statusOf(k) !== "done"
  ).map((k) => `#${STEP_DEFS.find((s) => s.key === k)?.index}`);
  const verdictLocked = pendingRequired.length > 0;

  function renderBody(key: string) {
    switch (key) {
      case "hipotesis":
        return (
          <StepNotes
            problemId={problem.id}
            stepKey="hipotesis"
            initial={notesOf("hipotesis")}
            placeholder="“[segmento] sufre [problema] cuando [situación], lo que le cuesta [tiempo/plata/emoción]”"
          />
        );
      case "segmento":
        return (
          <StepNotes
            problemId={problem.id}
            stepKey="segmento"
            initial={notesOf("segmento")}
            placeholder="¿Quién exactamente lo vive? ¿Por qué canal lo contacto (comunidades, lugares, contactos)?"
          />
        );
      case "supuestos":
        return (
          <AssumptionsPanel problemId={problem.id} assumptions={assumptions} />
        );
      case "guion":
        return (
          <GuionPanel
            problemId={problem.id}
            title={problem.title}
            segment={problem.segment ?? ""}
            initial={notesOf("guion")}
            aiEnabled={aiEnabled}
          />
        );
      case "reclutar":
        return (
          <StepNotes
            problemId={problem.id}
            stepKey="reclutar"
            initial={notesOf("reclutar")}
            placeholder="Lista a quién vas a contactar y cómo. Meta mínima: 5 entrevistas independientes."
          />
        );
      case "ejecutar":
        return (
          <InterviewsPanel
            problemId={problem.id}
            interviews={interviews}
            segment={problem.segment}
          />
        );
      case "codificar":
        return (
          <EvidencePanel
            problemId={problem.id}
            interviews={interviews}
            evidence={evidence}
          />
        );
      case "score":
        return <ScoreBreakdown score={score} />;
      case "veredicto":
        return (
          <VerdictPanel
            problemId={problem.id}
            score={score}
            locked={verdictLocked}
            pendingSteps={pendingRequired}
          />
        );
      default:
        return null;
    }
  }

  return (
    <div className="space-y-3">
      {STEP_DEFS.map((def, i) => {
        const status = statusOf(def.key);
        const isDone = status === "done";
        const isLast = i === STEP_DEFS.length - 1;
        return (
          <div key={def.key} className="relative flex gap-4">
            {/* Línea + círculo */}
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
                  isDone
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                    : status === "doing"
                      ? "border-blue-500 bg-blue-500/20 text-blue-300"
                      : "border-line bg-surface text-ink-faint"
                }`}
              >
                {isDone ? "✓" : def.index}
              </div>
              {!isLast && <div className="my-1 w-px flex-1 bg-line" />}
            </div>

            {/* Contenido del paso */}
            <div className="card mb-1 flex-1 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-medium">{def.title}</h3>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {def.description}
                  </p>
                </div>
                {def.key !== "veredicto" && (
                  <StepStatusControl
                    problemId={problem.id}
                    stepKey={def.key}
                    status={status}
                  />
                )}
              </div>
              <div className="mt-4">{renderBody(def.key)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
