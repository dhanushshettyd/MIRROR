import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import type { RiskLevel } from "@/lib/scam-analysis";

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-primary">
          {eyebrow}
        </p>
        <h1 className="text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const style =
    risk === "High"
      ? "border-destructive/20 bg-destructive/10 text-destructive"
      : risk === "Medium"
        ? "border-warning/30 bg-warning/15 text-warning-foreground"
        : "border-success/20 bg-success/10 text-success";

  return (
    <Badge variant="outline" className={style}>
      {risk} risk
    </Badge>
  );
}

export function DemoBadge() {
  return (
    <Badge variant="outline" className="border-info/20 bg-info/10 text-info">
      Sample data
    </Badge>
  );
}

export function SectionHeading({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {detail && <span className="text-xs text-muted-foreground">{detail}</span>}
    </div>
  );
}
