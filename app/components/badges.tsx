import type { Domain, Triage } from "@/lib/types";
import { DOMAIN_LABEL } from "@/lib/accounts";
import { cn } from "@/lib/utils";

const TRIAGE_STYLE: Record<Triage, string> = {
  urgent: "bg-red-100 text-red-700",
  "needs-reply": "bg-amber-100 text-amber-800",
  fyi: "bg-sky-100 text-sky-700",
  noise: "bg-slate-100 text-slate-500",
};
const TRIAGE_TEXT: Record<Triage, string> = { urgent: "Urgent", "needs-reply": "Needs reply", fyi: "FYI", noise: "Noise" };

export const TriageBadge = ({ triage }: { triage: Triage }) => (
  <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium leading-none", TRIAGE_STYLE[triage])}>{TRIAGE_TEXT[triage]}</span>
);

export const DomainTag = ({ domain }: { domain: Domain }) => (
  <span className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] leading-none text-slate-500">{DOMAIN_LABEL[domain]}</span>
);

const COLORS = ["bg-indigo-500", "bg-emerald-500", "bg-rose-500", "bg-amber-500", "bg-sky-500", "bg-violet-500"];
export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "sm" }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
  const color = COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
  return <div className={cn("flex shrink-0 items-center justify-center rounded-full font-semibold text-white", color, size === "md" ? "h-9 w-9 text-xs" : "h-7 w-7 text-[10px]")}>{initials}</div>;
}
