"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured, SITE_URL } from "@/lib/supabase/config";

type Mode = "login" | "signup";

// Traduce los errores más comunes de Supabase al español.
function traducirError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login credentials"))
    return "Correo o contraseña incorrectos.";
  if (m.includes("email not confirmed"))
    return "Tu correo aún no está confirmado. Revisa el enlace que te enviamos.";
  if (m.includes("user already registered"))
    return "Ya existe una cuenta con este correo. Inicia sesión.";
  if (m.includes("password should be at least"))
    return "La contraseña debe tener al menos 6 caracteres.";
  return msg;
}

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signupSent, setSignupSent] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${SITE_URL}/auth/callback` },
        });
        if (error) throw error;
        // Si las confirmaciones por correo están activas, no hay sesión todavía.
        if (data.session) {
          router.push("/");
          router.refresh();
        } else {
          setSignupSent(true);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setError(
        traducirError(
          err instanceof Error ? err.message : "Ocurrió un error inesperado."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setSignupSent(false);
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
          ) : signupSent ? (
            <div className="text-center text-sm">
              <div className="text-3xl">📬</div>
              <p className="mt-3 font-medium text-ink">Confirma tu correo</p>
              <p className="mt-1 text-ink-muted">
                Te enviamos un enlace de confirmación a <strong>{email}</strong>.
                Ábrelo para activar tu cuenta y luego inicia sesión con tu
                contraseña.
              </p>
              <button
                className="btn-subtle mt-4 w-full"
                onClick={() => switchMode("login")}
              >
                Ir a iniciar sesión
              </button>
            </div>
          ) : (
            <>
              {/* Pestañas */}
              <div className="mb-5 flex rounded-lg border border-line p-0.5">
                <button
                  onClick={() => switchMode("login")}
                  className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    mode === "login"
                      ? "bg-surface-elevated text-ink"
                      : "text-ink-muted"
                  }`}
                >
                  Iniciar sesión
                </button>
                <button
                  onClick={() => switchMode("signup")}
                  className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    mode === "signup"
                      ? "bg-surface-elevated text-ink"
                      : "text-ink-muted"
                  }`}
                >
                  Crear cuenta
                </button>
              </div>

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
                <div>
                  <label className="label" htmlFor="password">
                    Contraseña
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === "signup" ? "Mínimo 6 caracteres" : "Tu contraseña"
                    }
                    className="input"
                    autoComplete={
                      mode === "signup" ? "new-password" : "current-password"
                    }
                  />
                </div>

                {error && <p className="text-sm text-rose-400">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full"
                >
                  {loading
                    ? "Procesando…"
                    : mode === "signup"
                      ? "Crear cuenta"
                      : "Entrar"}
                </button>

                <p className="text-center text-xs text-ink-faint">
                  {mode === "signup"
                    ? "Te pediremos confirmar tu correo una sola vez."
                    : "Usa el correo y la contraseña con que te registraste."}
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
