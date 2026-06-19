// Tipos de dominio del Validador de Problemas

export type ProblemStatus =
  | "backlog"
  | "validando"
  | "validado"
  | "invalidado"
  | "pausado";

export type ProblemSource = "idea" | "observacion" | "entrevista";

export type RiskLevel = "alto" | "medio" | "bajo";

export type InterviewChannel = "presencial" | "call" | "whatsapp" | "otro";

export type EvidenceCategory =
  | "frecuencia"
  | "dolor"
  | "workaround"
  | "disposicion_pago"
  | "presupuesto";

export type StepStatus = "todo" | "doing" | "done";

export type Verdict = "validado" | "invalidado" | "necesita_datos";

export interface Problem {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  segment: string | null;
  source: ProblemSource | null;
  assumed_freq: number | null; // 1-5
  assumed_pain: number | null; // 1-5
  status: ProblemStatus;
  score: number;
  created_at: string;
  updated_at: string;
}

export interface Assumption {
  id: string;
  problem_id: string;
  statement: string;
  risk: RiskLevel | null;
  validated: boolean;
}

export interface Interview {
  id: string;
  problem_id: string;
  interviewee: string | null;
  segment: string | null;
  channel: InterviewChannel | null;
  date: string | null;
  raw_notes: string | null;
  created_at: string;
}

export interface Evidence {
  id: string;
  interview_id: string;
  problem_id: string;
  category: EvidenceCategory;
  content: string;
  weight: number; // -2 a +2
}

export interface ValidationStep {
  id: string;
  problem_id: string;
  step_key: string;
  status: StepStatus;
  notes: string | null;
}

// ---- Metadatos de UI ----

export const STATUS_META: Record<
  ProblemStatus,
  { label: string; dot: string; chip: string }
> = {
  backlog: {
    label: "Backlog",
    dot: "bg-slate-400",
    chip: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  },
  validando: {
    label: "Validando",
    dot: "bg-blue-400",
    chip: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  },
  validado: {
    label: "Validado",
    dot: "bg-emerald-400",
    chip: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  invalidado: {
    label: "Invalidado",
    dot: "bg-rose-400",
    chip: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
  pausado: {
    label: "Pausado",
    dot: "bg-amber-400",
    chip: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
};

export const STATUS_ORDER: ProblemStatus[] = [
  "backlog",
  "validando",
  "validado",
  "invalidado",
  "pausado",
];

export const CATEGORY_META: Record<
  EvidenceCategory,
  { label: string; help: string }
> = {
  frecuencia: {
    label: "Frecuencia",
    help: "¿Le pasa seguido / recientemente?",
  },
  dolor: {
    label: "Dolor",
    help: "¿Mostró frustración real / consecuencias concretas?",
  },
  workaround: {
    label: "Workaround",
    help: "¿Ya intentó resolverlo? ¿Con qué?",
  },
  disposicion_pago: {
    label: "Disposición a pagar",
    help: "¿Gasta plata/tiempo hoy en una solución parche?",
  },
  presupuesto: {
    label: "Presupuesto / decisor",
    help: "¿Quién paga y existe el presupuesto?",
  },
};

export const CATEGORY_ORDER: EvidenceCategory[] = [
  "frecuencia",
  "dolor",
  "workaround",
  "disposicion_pago",
  "presupuesto",
];

// Pasos del flujo de validación (orden fijo)
export interface StepDef {
  key: string;
  index: number;
  title: string;
  description: string;
}

export const STEP_DEFS: StepDef[] = [
  {
    key: "hipotesis",
    index: 1,
    title: "Definir la hipótesis del problema",
    description:
      "Redacta en 1 frase: “[segmento] sufre [problema] cuando [situación], lo que le cuesta [tiempo/plata/emoción]”.",
  },
  {
    key: "segmento",
    index: 2,
    title: "Definir segmento y dónde encontrarlo",
    description: "Quién exactamente lo vive y por qué canal lo contacto.",
  },
  {
    key: "supuestos",
    index: 3,
    title: "Listar supuestos riesgosos",
    description:
      "Qué cosas estoy dando por hecho que, si son falsas, matan la idea.",
  },
  {
    key: "guion",
    index: 4,
    title: "Generar guion de entrevista (estilo Mom Test)",
    description:
      "Preguntas que indagan el PASADO y el COMPORTAMIENTO real, nunca el futuro hipotético ni tu idea.",
  },
  {
    key: "reclutar",
    index: 5,
    title: "Reclutar y agendar",
    description: "Meta mínima: 5 entrevistas independientes del segmento.",
  },
  {
    key: "ejecutar",
    index: 6,
    title: "Ejecutar entrevistas y registrar evidencia cruda",
    description: "Crea entrevistas con sus notas crudas.",
  },
  {
    key: "codificar",
    index: 7,
    title: "Codificar señales",
    description:
      "De cada entrevista, extrae evidencia clasificada en 5 categorías con peso de -2 a +2.",
  },
  {
    key: "score",
    index: 8,
    title: "Calcular score de validación",
    description: "Automático, según la evidencia codificada.",
  },
  {
    key: "veredicto",
    index: 9,
    title: "Veredicto y decisión",
    description:
      "El sistema sugiere Validado / Invalidado / Necesita más datos. Tú registras: perseverar, pivotar o descartar.",
  },
];

export const REQUIRED_STEPS_BEFORE_VERDICT = STEP_DEFS.slice(0, 7).map(
  (s) => s.key
);
