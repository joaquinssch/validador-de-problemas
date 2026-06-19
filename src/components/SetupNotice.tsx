export default function SetupNotice() {
  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="card p-6">
        <h2 className="text-lg font-semibold">⚙️ Falta configurar Supabase</h2>
        <p className="mt-2 text-sm text-ink-muted">
          La app está corriendo, pero no encuentra las variables de entorno de
          Supabase. Para activar la base de datos y el login:
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-ink-muted">
          <li>
            Copia <code className="text-ink">.env.example</code> como{" "}
            <code className="text-ink">.env.local</code>.
          </li>
          <li>
            Rellena <code className="text-ink">NEXT_PUBLIC_SUPABASE_URL</code> y{" "}
            <code className="text-ink">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> con
            los datos de tu proyecto (Dashboard &gt; Project Settings &gt; API).
          </li>
          <li>
            Ejecuta la migración de{" "}
            <code className="text-ink">supabase/migrations</code> en el SQL
            Editor de Supabase.
          </li>
          <li>
            Reinicia <code className="text-ink">npm run dev</code>.
          </li>
        </ol>
        <p className="mt-4 text-xs text-ink-faint">
          Encuentras el detalle completo en el README del proyecto.
        </p>
      </div>
    </div>
  );
}
