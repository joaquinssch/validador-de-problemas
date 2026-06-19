"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured, SITE_URL } from "@/lib/supabase/config";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${SITE_URL}/auth/callback` },
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo enviar el enlace."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="text-2xl font-semibold tracking-tight">
            Validador<span className="text-brand"> de Problemas</span>
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            Valida tus hipótesis con evidencia real, no con opiniones.
          </p>
        </div>

        <div className="card p-6">
          {!isSupabaseConfigured ? (
            <div className="text-sm text-ink-muted">
              <p className="font-medium text-ink">⚙️ Falta configurar Supabase</p>
              <p className="mt-2">
                Define <code>NEXT_PUBLIC_SUPABASE_URL</code> y{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> en{" "}
                <code>.env.local</code> y reinicia el servidor. Mira el README.
              </p>
            </div>
          ) : sent ? (
            <div className="text-center text-sm">
              <div className="text-3xl">📬</div>
              <p className="mt-3 font-medium text-ink">Revisa tu correo</p>
              <p className="mt-1 text-ink-muted">
                Te enviamos un enlace mágico a <strong>{email}</strong>. Ábrelo
                en este mismo navegador para entrar.
              </p>
              <button
                className="btn-subtle mt-4 w-full"
                onClick={() => setSent(false)}
              >
                Usar otro correo
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label" htmlFor="email">
                  Correo electrónico
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="input"
                />
              </div>
              {error && <p className="text-sm text-rose-400">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? "Enviando…" : "Enviar enlace mágico"}
              </button>
              <p className="text-center text-xs text-ink-faint">
                Sin contraseñas. Te llega un enlace para entrar.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
