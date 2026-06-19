import NewProblemDialog from "@/components/NewProblemDialog";
import ProblemsView from "@/components/ProblemsView";
import SetupNotice from "@/components/SetupNotice";
import { getProblems } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export default async function ProblemasPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;

  const problems = await getProblems();

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Bandeja de Problemas</h1>
          <p className="text-sm text-ink-muted">
            Vacía aquí todos los problemas que detectas. Cada uno es una
            hipótesis sin validar.
          </p>
        </div>
        <NewProblemDialog />
      </div>

      <ProblemsView problems={problems} />
    </div>
  );
}
