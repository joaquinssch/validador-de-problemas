import { STATUS_META, type ProblemStatus } from "@/lib/types";
import { scoreColor, scoreText } from "@/lib/scoring";

export function StatusBadge({ status }: { status: ProblemStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.backlog;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${meta.chip}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export function ScoreBar({
  score,
  showNumber = true,
  size = "md",
}: {
  score: number;
  showNumber?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const h = size === "lg" ? "h-3" : size === "sm" ? "h-1.5" : "h-2";
  const pct = Math.min(100, Math.max(0, score));
  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 overflow-hidden rounded-full bg-surface ${h}`}>
        <div
          className={`${h} rounded-full transition-all ${scoreColor(score)}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showNumber && (
        <span className={`text-xs font-semibold tabular-nums ${scoreText(score)}`}>
          {Math.round(score)}
        </span>
      )}
    </div>
  );
}

export function StatPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="card p-4">
      <div className="text-xs text-ink-muted">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${accent ?? ""}`}>{value}</div>
    </div>
  );
}
