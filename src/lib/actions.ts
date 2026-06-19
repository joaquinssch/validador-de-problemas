"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { computeScore } from "./scoring";
import type {
  EvidenceCategory,
  InterviewChannel,
  ProblemSource,
  ProblemStatus,
  RiskLevel,
  StepStatus,
  Verdict,
} from "./types";

function num(v: FormDataEntryValue | null): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function str(v: FormDataEntryValue | null): string | null {
  if (v == null) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

// -------------------- PROBLEMS --------------------

export async function createProblem(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const title = str(formData.get("title"));
  if (!title) return { error: "El título es obligatorio." };

  const { data, error } = await supabase
    .from("problems")
    .insert({
      user_id: user.id,
      title,
      description: str(formData.get("description")),
      segment: str(formData.get("segment")),
      source: (str(formData.get("source")) as ProblemSource | null) ?? "idea",
      assumed_freq: num(formData.get("assumed_freq")),
      assumed_pain: num(formData.get("assumed_pain")),
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/problemas");
  revalidatePath("/");
  return { id: data.id as string };
}

export async function updateProblemStatus(id: string, status: ProblemStatus) {
  const supabase = createClient();
  await supabase.from("problems").update({ status }).eq("id", id);
  revalidatePath("/problemas");
  revalidatePath(`/problemas/${id}`);
  revalidatePath("/");
}

export async function deleteProblem(id: string) {
  const supabase = createClient();
  await supabase.from("problems").delete().eq("id", id);
  revalidatePath("/problemas");
  revalidatePath("/");
  redirect("/problemas");
}

// -------------------- VALIDATION STEPS --------------------

export async function updateStep(
  problemId: string,
  stepKey: string,
  patch: { status?: StepStatus; notes?: string }
) {
  const supabase = createClient();
  await supabase
    .from("validation_steps")
    .update(patch)
    .eq("problem_id", problemId)
    .eq("step_key", stepKey);

  // Si entra en cualquier paso, marca el problema como "validando"
  // (solo si seguía en backlog).
  if (patch.status && patch.status !== "todo") {
    await supabase
      .from("problems")
      .update({ status: "validando" })
      .eq("id", problemId)
      .eq("status", "backlog");
  }

  revalidatePath(`/problemas/${problemId}`);
}

// -------------------- ASSUMPTIONS --------------------

export async function addAssumption(
  problemId: string,
  statement: string,
  risk: RiskLevel
) {
  const supabase = createClient();
  const clean = statement.trim();
  if (!clean) return;
  await supabase
    .from("assumptions")
    .insert({ problem_id: problemId, statement: clean, risk });
  revalidatePath(`/problemas/${problemId}`);
}

export async function toggleAssumption(
  id: string,
  problemId: string,
  validated: boolean
) {
  const supabase = createClient();
  await supabase.from("assumptions").update({ validated }).eq("id", id);
  revalidatePath(`/problemas/${problemId}`);
}

export async function deleteAssumption(id: string, problemId: string) {
  const supabase = createClient();
  await supabase.from("assumptions").delete().eq("id", id);
  revalidatePath(`/problemas/${problemId}`);
}

// -------------------- INTERVIEWS --------------------

export async function addInterview(problemId: string, formData: FormData) {
  const supabase = createClient();
  await supabase.from("interviews").insert({
    problem_id: problemId,
    interviewee: str(formData.get("interviewee")),
    segment: str(formData.get("segment")),
    channel: (str(formData.get("channel")) as InterviewChannel | null) ?? "call",
    date: str(formData.get("date")),
    raw_notes: str(formData.get("raw_notes")),
  });
  await recomputeScore(problemId);
  revalidatePath(`/problemas/${problemId}`);
}

export async function deleteInterview(id: string, problemId: string) {
  const supabase = createClient();
  await supabase.from("interviews").delete().eq("id", id);
  await recomputeScore(problemId);
  revalidatePath(`/problemas/${problemId}`);
}

// -------------------- EVIDENCE --------------------

export async function addEvidence(
  problemId: string,
  interviewId: string,
  category: EvidenceCategory,
  content: string,
  weight: number
) {
  const supabase = createClient();
  const clean = content.trim();
  if (!clean) return;
  await supabase.from("evidence").insert({
    problem_id: problemId,
    interview_id: interviewId,
    category,
    content: clean,
    weight,
  });
  await recomputeScore(problemId);
  revalidatePath(`/problemas/${problemId}`);
}

export async function deleteEvidence(id: string, problemId: string) {
  const supabase = createClient();
  await supabase.from("evidence").delete().eq("id", id);
  await recomputeScore(problemId);
  revalidatePath(`/problemas/${problemId}`);
}

// -------------------- SCORE & VERDICT --------------------

// Recalcula el score desde la evidencia y lo guarda en problems.score.
export async function recomputeScore(problemId: string) {
  const supabase = createClient();
  const [{ data: evidence }, { count }] = await Promise.all([
    supabase.from("evidence").select("*").eq("problem_id", problemId),
    supabase
      .from("interviews")
      .select("*", { count: "exact", head: true })
      .eq("problem_id", problemId),
  ]);

  const result = computeScore(evidence ?? [], count ?? 0);
  await supabase
    .from("problems")
    .update({ score: result.score })
    .eq("id", problemId);

  revalidatePath(`/problemas/${problemId}`);
  revalidatePath("/problemas");
  revalidatePath("/");
  return result;
}

// Registra el veredicto / decisión final.
export async function setVerdict(
  problemId: string,
  decisionStatus: ProblemStatus,
  decisionNotes: string,
  suggested: Verdict
) {
  const supabase = createClient();
  await supabase
    .from("problems")
    .update({ status: decisionStatus })
    .eq("id", problemId);

  await supabase
    .from("validation_steps")
    .update({
      status: "done",
      notes: `Sugerencia del sistema: ${suggested}. Decisión: ${decisionNotes}`,
    })
    .eq("problem_id", problemId)
    .eq("step_key", "veredicto");

  revalidatePath(`/problemas/${problemId}`);
  revalidatePath("/problemas");
  revalidatePath("/");
}
