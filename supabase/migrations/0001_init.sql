-- ============================================================
--  Validador de Problemas — esquema inicial
--  Ejecuta este archivo en el SQL Editor de Supabase.
-- ============================================================

-- Extensión para gen_random_uuid()
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
--  Tabla: problems (hipótesis)
-- ------------------------------------------------------------
create table if not exists public.problems (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title        text not null,
  description  text,
  segment      text,
  source       text,                    -- 'idea' | 'observacion' | 'entrevista'
  assumed_freq int,                      -- 1-5
  assumed_pain int,                      -- 1-5
  status       text not null default 'backlog', -- backlog|validando|validado|invalidado|pausado
  score        numeric not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ------------------------------------------------------------
--  Tabla: assumptions (supuestos riesgosos)
-- ------------------------------------------------------------
create table if not exists public.assumptions (
  id         uuid primary key default gen_random_uuid(),
  problem_id uuid not null references public.problems (id) on delete cascade,
  statement  text not null,
  risk       text,                       -- alto|medio|bajo
  validated  boolean not null default false
);

-- ------------------------------------------------------------
--  Tabla: interviews (entrevistas)
-- ------------------------------------------------------------
create table if not exists public.interviews (
  id          uuid primary key default gen_random_uuid(),
  problem_id  uuid not null references public.problems (id) on delete cascade,
  interviewee text,
  segment     text,
  channel     text,                      -- presencial|call|whatsapp|otro
  date        date,
  raw_notes   text,
  created_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
--  Tabla: evidence (señales codificadas)
-- ------------------------------------------------------------
create table if not exists public.evidence (
  id           uuid primary key default gen_random_uuid(),
  interview_id uuid not null references public.interviews (id) on delete cascade,
  problem_id   uuid not null references public.problems (id) on delete cascade,
  category     text not null,            -- frecuencia|dolor|workaround|disposicion_pago|presupuesto
  content      text not null,
  weight       int not null              -- -2 a +2
);

-- ------------------------------------------------------------
--  Tabla: validation_steps (pasos del flujo)
-- ------------------------------------------------------------
create table if not exists public.validation_steps (
  id         uuid primary key default gen_random_uuid(),
  problem_id uuid not null references public.problems (id) on delete cascade,
  step_key   text not null,
  status     text not null default 'todo', -- todo|doing|done
  notes      text,
  unique (problem_id, step_key)
);

-- Índices útiles
create index if not exists idx_problems_user on public.problems (user_id);
create index if not exists idx_assumptions_problem on public.assumptions (problem_id);
create index if not exists idx_interviews_problem on public.interviews (problem_id);
create index if not exists idx_evidence_problem on public.evidence (problem_id);
create index if not exists idx_evidence_interview on public.evidence (interview_id);
create index if not exists idx_steps_problem on public.validation_steps (problem_id);

-- ------------------------------------------------------------
--  Trigger: updated_at automático en problems
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_problems_updated_at on public.problems;
create trigger trg_problems_updated_at
  before update on public.problems
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
--  Trigger: al crear un problema, sembrar sus 9 pasos
-- ------------------------------------------------------------
create or replace function public.seed_validation_steps()
returns trigger language plpgsql as $$
begin
  insert into public.validation_steps (problem_id, step_key) values
    (new.id, 'hipotesis'),
    (new.id, 'segmento'),
    (new.id, 'supuestos'),
    (new.id, 'guion'),
    (new.id, 'reclutar'),
    (new.id, 'ejecutar'),
    (new.id, 'codificar'),
    (new.id, 'score'),
    (new.id, 'veredicto')
  on conflict (problem_id, step_key) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_seed_steps on public.problems;
create trigger trg_seed_steps
  after insert on public.problems
  for each row execute function public.seed_validation_steps();

-- ============================================================
--  ROW LEVEL SECURITY (cuentas privadas)
-- ============================================================
alter table public.problems         enable row level security;
alter table public.assumptions       enable row level security;
alter table public.interviews        enable row level security;
alter table public.evidence          enable row level security;
alter table public.validation_steps  enable row level security;

-- Helper: ¿el problema pertenece al usuario actual?
create or replace function public.owns_problem(pid uuid)
returns boolean language sql security definer set search_path = public as $$
  select exists (
    select 1 from public.problems p
    where p.id = pid and p.user_id = auth.uid()
  );
$$;

-- problems: dueño total sobre sus filas
drop policy if exists problems_select on public.problems;
create policy problems_select on public.problems
  for select using (user_id = auth.uid());
drop policy if exists problems_insert on public.problems;
create policy problems_insert on public.problems
  for insert with check (user_id = auth.uid());
drop policy if exists problems_update on public.problems;
create policy problems_update on public.problems
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists problems_delete on public.problems;
create policy problems_delete on public.problems
  for delete using (user_id = auth.uid());

-- Tablas hijas: acceso si eres dueño del problema padre
do $$
declare t text;
begin
  foreach t in array array['assumptions','interviews','evidence','validation_steps']
  loop
    execute format('drop policy if exists %I_all on public.%I;', t, t);
    execute format(
      'create policy %I_all on public.%I for all using (public.owns_problem(problem_id)) with check (public.owns_problem(problem_id));',
      t, t
    );
  end loop;
end $$;
