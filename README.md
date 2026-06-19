# Validador de Problemas

App para convertir **hipótesis de problemas** en **evidencia real** mediante un
flujo de validación paso a paso inspirado en _The Mom Test_ y _Lean Startup_.

Dos apartados principales:

1. **Bandeja de Problemas** — vacías y listas todos los problemas que detectas.
   Cada uno es una hipótesis sin validar (lista / tablero, filtros, búsqueda y
   orden).
2. **Sistema de Validación** — por cada problema, un _stepper_ de **9 pasos** que
   te obliga a validar con hechos del pasado y comportamiento real (entrevistas
   y evidencia codificada), no con opiniones. Al final, cada problema queda como
   **Validado / Invalidado / Necesita más datos**, con un **score 0–100**.

## Stack

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind CSS**
- **Supabase** (Postgres + Auth con _magic link_ por email) + **Row Level
  Security** (cuentas privadas)
- **Anthropic API** (opcional) para el generador de guion de entrevista
- Listo para desplegar en **Vercel** o tu propio servidor (`next start`)

---

## 1. Requisitos

- Node.js 18.18+ (probado con Node 24)
- Una cuenta de [Supabase](https://supabase.com) (plan gratis sirve)

## 2. Instalación

```bash
npm install
cp .env.example .env.local   # luego rellena los valores (ver abajo)
npm run dev
```

App en **http://localhost:3000**.

> Si no configuras Supabase, la app igual arranca y muestra una pantalla de
> "Falta configurar Supabase" con los pasos a seguir.

## 3. Configurar Supabase

1. Crea un proyecto en Supabase.
2. **Base de datos:** ve a **SQL Editor** y ejecuta el contenido de
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
   Esto crea las tablas, los triggers (sembrado de los 9 pasos + `updated_at`) y
   las políticas RLS para que cada usuario solo vea sus propios datos.
3. **Auth:** en **Authentication → Providers → Email**, deja habilitado
   "Email" con _magic link_. En **Authentication → URL Configuration** agrega tu
   _Site URL_ (`http://localhost:3000` en local) y como _Redirect URL_:
   `http://localhost:3000/auth/callback` (y la equivalente de producción).
4. **API keys:** en **Project Settings → API** copia la _Project URL_ y la
   _anon public key_.

### Variables de entorno (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Opcional: activa "Generar guion con IA". Si la dejas vacía, se usa una
# plantilla estática editable. La key NUNCA se expone al cliente.
ANTHROPIC_API_KEY=
```

## 4. (Opcional) Datos demo

1. Inicia sesión una vez en la app (para que exista tu usuario).
2. En el **SQL Editor** ejecuta
   [`supabase/seed.sql`](supabase/seed.sql). Crea 3 problemas de ejemplo, uno con
   entrevistas y evidencia ya codificada para que veas el scoring en acción.

---

## El flujo de validación (9 pasos)

1. **Hipótesis del problema** — "[segmento] sufre [problema] cuando [situación],
   lo que le cuesta [tiempo/plata/emoción]".
2. **Segmento y dónde encontrarlo.**
3. **Supuestos riesgosos** — lo que, si es falso, mata la idea.
4. **Guion de entrevista (Mom Test)** — preguntas sobre el pasado y el
   comportamiento real. Botón "Generar con IA" si hay `ANTHROPIC_API_KEY`.
5. **Reclutar y agendar** — mínimo 5 entrevistas.
6. **Ejecutar entrevistas** — registra notas crudas.
7. **Codificar señales** — clasifica evidencia en 5 categorías con peso de −2 a +2.
8. **Score de validación** — automático.
9. **Veredicto y decisión** — bloqueado hasta completar los pasos 1–7.

### Scoring

`score = suma de los pesos de toda la evidencia`, normalizado a **0–100** según
el nº de entrevistas. Veredicto sugerido:

- **Validado:** ≥5 entrevistas **y** ≥60% de señales positivas **y** ≥2 señales
  de _workaround_ o _disposición a pagar_.
- **Invalidado:** ≥5 entrevistas **y** mayoría de señales negativas / indiferencia.
- **Necesita más datos:** <5 entrevistas o evidencia contradictoria.

---

## 5. Deploy

### Vercel (recomendado)

1. Sube el repo a GitHub (ver comandos abajo).
2. En Vercel: **New Project → Import** el repo.
3. Agrega las variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` con tu dominio de
   producción, y opcionalmente `ANTHROPIC_API_KEY`).
4. En Supabase, agrega el dominio de Vercel a las _Redirect URLs_
   (`https://tu-dominio.vercel.app/auth/callback`).
5. Deploy. Vercel detecta Next.js automáticamente.

### Tu propio servidor

```bash
npm install
npm run build
npm run start   # sirve en el puerto 3000 (configurable con PORT)
```

Define las mismas variables de entorno en el entorno del servidor.

---

## Estructura del proyecto

```
src/
  app/
    (app)/                 # área autenticada (sidebar + páginas)
      page.tsx             # Dashboard
      problemas/           # Bandeja + detalle [id] (stepper)
    login/                 # magic link
    auth/callback/         # intercambio de sesión
    api/guion/             # generación de guion (servidor)
  components/              # UI + paneles del flujo de validación
  lib/                     # tipos, scoring, data, server actions, supabase
supabase/
  migrations/0001_init.sql # esquema + RLS + triggers
  seed.sql                 # datos demo
```
