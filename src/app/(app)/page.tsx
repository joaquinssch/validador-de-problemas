import Link from "next/link";
import NewProblemDialog from "@/components/NewProblemDialog";
import SetupNotice from "@/components/SetupNotice";
import { ScoreBar, StatPill, StatusBadge } from "@/components/ui";
import { getDashboard } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { STATUS_META, STATUS_ORDER } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;

  const data = await getDashboard();

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="text-sm text-ink-muted">
            Resumen de tu pipeline de validación.
          </p>
        </div>
        <NewProblemDialog />
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatPill label="Problemas" value={data.total} />
        <StatPill
          label="Validados"
          value={data.byStatus["validado"] ?? 0}
          accent="text-emerald-400"
        />
        <StatPill label="Entrevistas" value={data.totalInterviews} />
        <StatPill label="Señales codificadas" value={data.totalEvidence} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Por estado */}
        <div className="card p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink-muted">
            Problemas por estado
          </h2>
          <div className="space-y-3">
            {STATUS_ORDER.map((s) => {
              const count = data.byStatus[s] ?? 0;
              const pct = data.total ? (count / data.total) * 100 : 0;
              return (
                <div key={s} className="flex items-center gap-3">
                  <div className="w-28 shrink-0">
                    <StatusBadge status={s} />
                  </div>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface">
                    <div
                      className={`h-2 rounded-full ${STATUS_META[s].dot}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-sm tabular-nums text-ink-muted">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top por score */}
        <div className="card p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink-muted">
            Top problemas por score
          </h2>
          {data.topByScore.length === 0 ? (
            <p className="text-sm text-ink-faint">
              Aún no hay problemas. Crea el primero.
            </p>
          ) : (
            <ul className="space-y-3">
              {data.topByScore.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/problemas/${p.id}`}
                    className="block rounded-lg p-2 transition-colors hover:bg-surface-elevated"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm">{p.title}</span>
                      <span className="shrink-0 text-xs text-ink-faint">
                        🎤 {p.interview_count}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <ScoreBar score={Number(p.score)} size="sm" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
