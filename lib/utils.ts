import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


// ===== Date helpers (pt-BR / America/Sao_Paulo) =====
const TIMEZONE = "America/Sao_Paulo" as const;

function parseAPIDate(input?: string | Date | null): Date | null {
  if (!input) return null;
  const d = input instanceof Date ? input : new Date(input);
  return isNaN(d.getTime()) ? null : d;
}

function hasTimeComponent(input?: string | null) {
  if (!input) return false;
  // ISO com "T" ou strings com espaço + hora
  return /\dT|\d{2}:\d{2}/.test(input);
}

export function formatDateTime(
  input?: string | Date | null,
  opts?: { showTime?: boolean }
): string {
  const d = parseAPIDate(input);
  if (!d) return "";
  const showTime =
    opts?.showTime ?? (typeof input === "string" ? hasTimeComponent(input) : true);

  const fmt = new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(showTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });

  return fmt.format(d);
}

/** Diferença em dias (inteiros) até o fim do dia da data-alvo no fuso de SP */
export function daysUntilEnd(input?: string | Date | null): number {
  const target = parseAPIDate(input);
  if (!target) return 0;

  // agora
  const now = new Date();

  // usa o horário local do browser (assumindo que o usuário está em SP).
  // coloca o alvo no fim do dia.
  const end = new Date(target);
  end.setHours(23, 59, 59, 999);

  const diff = end.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
