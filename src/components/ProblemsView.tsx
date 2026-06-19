"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ProblemWithMeta } from "@/lib/data";
import {
  STATUS_META,
  STATUS_ORDER,
  type ProblemStatus,
} from "@/lib/types";
import { ScoreBar, StatusBadge } from "./ui";

type SortKey = "score" | "fecha" | "entrevistas";

function ProblemCard({ p }: { p: ProblemWithMeta }) {
  return (
    <Link
      href={`/problemas/${p.id}`}
      className="card block p-4 transition-colors hover:border-brand/50 hover:bg-surface-elevated"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 font-medium leading-snug">{p.title}</h3>
        <StatusBadge status={p.status} />
      </div>
      {p.segment && (
        <p className="mt-1.5 text-xs text-ink-muted">👤 {p.segment}</p>
      )}
      <div className="mt-3">
        <ScoreBar score={Number(p.score)} size="sm" />
      </div>
      <div className="mt-3 flex items-center gap-3 text-xs text-ink-faint">
        <span>🎤 {p.interview_count} entrevistas</span>
        {p.assumed_pain != null && <span>🔥 dolor {p.assumed_pain}/5</span>}
        {p.assumed_freq != null && <span>🔁 frec {p.assumed_freq}/5</span>}
      </div>
    </Link>
  );
}

export default function ProblemsView({
  problems,
}: {
  problems: ProblemWithMeta[];
}) {
  const [view, setView] = useState<"lista" | "tablero">("lista");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProblemStatus | "todos">(
    "todos"
  );
  const [segmentFilter, setSegmentFilter] = useState<string>("todos");
  const [sort, setSort] = useState<SortKey>("score");

  const segments = useMemo(() => {
    const s = new Set<string>();
    problems.forEach((p) => p.segment && s.add(p.segment));
    return Array.from(s).sort();
  }, [problems]);

  const filtered = useMemo(() => {
    let list = problems.filter((p) => {
      if (statusFilter !== "todos" && p.status !== statusFilter) return false;
      if (segmentFilter !== "todos" && p.segment !== segmentFilter) return false;
      if (query) {
        const q = query.toLowerCase();
        const hay =
          p.title.toLowerCase().includes(q) ||
          (p.description ?? "").toLowerCase().includes(q) ||
          (p.segment ?? "").toLowerCase().includes(q);
        if (!hay) return false;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "score") return Number(b.score) - Number(a.score);
      if (sort === "entrevistas") return b.interview_count - a.interview_count;
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });
    return list;
  }, [problems, statusFilter, segmentFilter, query, sort]);

  const selectCls =
    "rounded-lg border border-line bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand";

  return (
    <div className="space-y-4">
      {/* Controles */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 Buscar…"
          className="input max-w-xs flex-1"
        />
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as ProblemStatus | "todos")
          }
          className={selectCls}
        >
          <option value="todos">Todos los estados</option>
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {STATUS_META[s].label}
            </option>
          ))}
        </select>
        <select
          value={segmentFilter}
          onChange={(e) => setSegmentFilter(e.target.value)}
          className={selectCls}
        >
          <option value="todos">Todos los segmentos</option>
          {segments.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className={selectCls}
        >
          <option value="score">Orden: score</option>
          <option value="fecha">Orden: fecha</option>
          <option value="entrevistas">Orden: nº entrevistas</option>
        </select>
        <div className="ml-auto flex rounded-lg border border-line p-0.5">
          <button
            onClick={() => setView("lista")}
            className={`rounded-md px-3 py-1.5 text-sm ${
              view === "lista" ? "bg-surface-elevated text-ink" : "text-ink-muted"
            }`}
          >
            ☰ Lista
          </button>
          <button
            onClick={() => setView("tablero")}
            className={`rounded-md px-3 py-1.5 text-sm ${
              view === "tablero"
                ? "bg-surface-elevated text-ink"
                : "text-ink-muted"
            }`}
          >
            ▦ Tablero
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-sm text-ink-muted">
          {problems.length === 0
            ? "Aún no hay problemas. Crea el primero con “+ Nuevo problema”."
            : "Ningún problema coincide con los filtros."}
        </div>
      ) : view === "lista" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <ProblemCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {STATUS_ORDER.map((status) => {
            const col = filtered.filter((p) => p.status === status);
            return (
              <div key={status} className="flex flex-col gap-3">
                <div className="flex items-center justify-between px-1">
                  <StatusBadge status={status} />
                  <span className="text-xs text-ink-faint">{col.length}</span>
                </div>
                <div className="flex flex-col gap-3">
                  {col.map((p) => (
                    <ProblemCard key={p.id} p={p} />
                  ))}
                  {col.length === 0 && (
                    <div className="rounded-lg border border-dashed border-line py-6 text-center text-xs text-ink-faint">
                      vacío
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
