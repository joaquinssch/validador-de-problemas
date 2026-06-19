import Link from "next/link";
import { notFound } from "next/navigation";
import SetupNotice from "@/components/SetupNotice";
import { ScoreBar, StatusBadge } from "@/components/ui";
import ProblemHeaderActions from "@/components/validation/ProblemHeaderActions";
import ValidationFlow from "@/components/validation/ValidationFlow";
import { getProblemBundle } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { scoreText } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function ProblemDetailPage({
  params,
}: {
  params: { id: string };
}) {
  if (!isSupabaseConfigured) return <SetupNotice />;

  const bundle = await getProblemBundle(params.id);
  if (!bundle) notFound();

  const { problem, score } = bundle;
  const aiEnabled = Boolean(process.env.ANTHROPIC_API_KEY);

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <Link
        href="/problemas"
        className="text-sm text-ink-muted hover:text-ink"
      >
        ← Volver a la bandeja
      </Link>

      {/* Cabecera */}
      <div className="card mt-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <StatusBadge status={problem.status} />
            </div>
            <h1 className="mt-2 text-xl font-semibold leading-tight sm:text-2xl">
              {problem.title}
            </h1>
            {problem.description && (
              <p className="mt-1 text-sm text-ink-muted">
                {problem.description}
              </p>
            )}
            {problem.segment && (
              <p className="mt-2 text-sm text-ink-muted">
                👤 <span className="text-ink">{problem.segment}</span>
              </p>
            )}
          </div>

          <div className="flex flex-col items-end gap-3">
            <ProblemHeaderActions
              problemId={problem.id}
              status={problem.status}
            />
            <div className="text-right">
              <div className="text-xs text-ink-muted">Score de validación</div>
              <div
                className={`text-4xl font-bold tabular-nums ${scoreText(
                  score.score
                )}`}
              >
                {score.score}
                <span className="text-base text-ink-faint">/100</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <ScoreBar score={score.score} showNumber={false} size="lg" />
          <p className="mt-2 text-xs text-ink-muted">{score.verdictReason}</p>
        </div>
      </div>

      {/* Stepper */}
      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-ink-faint">
        Flujo de validación
      </h2>
      <ValidationFlow bundle={bundle} aiEnabled={aiEnabled} />
    </div>
  );
}
