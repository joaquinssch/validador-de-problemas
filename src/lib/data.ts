import "server-only";
import { createClient } from "./supabase/server";
import type {
  Assumption,
  Evidence,
  Interview,
  Problem,
  ValidationStep,
} from "./types";
import { computeScore, type ScoreResult } from "./scoring";

export interface ProblemWithMeta extends Problem {
  interview_count: number;
}

// Lista de problemas + nº de entrevistas asociadas.
export async function getProblems(): Promise<ProblemWithMeta[]> {
  const supabase = createClient();
  const { data: problems, error } = await supabase
    .from("problems")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !problems) return [];

  const { data: interviews } = await supabase
    .from("interviews")
    .select("problem_id");

  const counts = new Map<string, number>();
  (interviews ?? []).forEach((i: { problem_id: string }) => {
    counts.set(i.problem_id, (counts.get(i.problem_id) ?? 0) + 1);
  });

  return (problems as Problem[]).map((p) => ({
    ...p,
    interview_count: counts.get(p.id) ?? 0,
  }));
}

export interface ProblemBundle {
  problem: Problem;
  assumptions: Assumption[];
  interviews: Interview[];
  evidence: Evidence[];
  steps: ValidationStep[];
  score: ScoreResult;
}

// Trae todo lo necesario para la vista de validación de un problema.
export async function getProblemBundle(
  id: string
): Promise<ProblemBundle | null> {
  const supabase = createClient();

  const { data: problem } = await supabase
    .from("problems")
    .select("*")
    .eq("id", id)
    .single();

  if (!problem) return null;

  const [assumptions, interviews, evidence, steps] = await Promise.all([
    supabase.from("assumptions").select("*").eq("problem_id", id),
    supabase
      .from("interviews")
      .select("*")
      .eq("problem_id", id)
      .order("date", { ascending: false }),
    supabase.from("evidence").select("*").eq("problem_id", id),
    supabase.from("validation_steps").select("*").eq("problem_id", id),
  ]);

  const evidenceRows = (evidence.data ?? []) as Evidence[];
  const interviewRows = (interviews.data ?? []) as Interview[];

  return {
    problem: problem as Problem,
    assumptions: (assumptions.data ?? []) as Assumption[],
    interviews: interviewRows,
    evidence: evidenceRows,
    steps: (steps.data ?? []) as ValidationStep[],
    score: computeScore(evidenceRows, interviewRows.length),
  };
}

export interface DashboardData {
  total: number;
  byStatus: Record<string, number>;
  topByScore: ProblemWithMeta[];
  totalInterviews: number;
  totalEvidence: number;
}

export async function getDashboard(): Promise<DashboardData> {
  const supabase = createClient();
  const problems = await getProblems();

  const byStatus: Record<string, number> = {};
  problems.forEach((p) => {
    byStatus[p.status] = (byStatus[p.status] ?? 0) + 1;
  });

  const topByScore = [...problems]
    .sort((a, b) => Number(b.score) - Number(a.score))
    .slice(0, 5);

  const totalInterviews = problems.reduce(
    (acc, p) => acc + p.interview_count,
    0
  );

  const { count: evidenceCount } = await supabase
    .from("evidence")
    .select("*", { count: "exact", head: true });

  return {
    total: problems.length,
    byStatus,
    topByScore,
    totalInterviews,
    totalEvidence: evidenceCount ?? 0,
  };
}
