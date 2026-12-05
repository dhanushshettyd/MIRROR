import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CircleAlert,
  CircleDashed,
  CircleDot,
  Fingerprint,
  ShieldCheck,
} from "lucide-react";

import { useMirror } from "@/components/mirror/mirror-context";
import { PageHeading, RiskBadge, SectionHeading } from "@/components/mirror/page-primitives";
import { Button } from "@/components/ui/button";

const demoMessage =
  "Your bank account will be suspended in 10 minutes. Verify immediately using this link: https://secure-check.example.invalid. Never share an OTP.";

export function AutopsyPage() {
  const { analysis, runAnalysis } = useMirror();
  const [selectedId, setSelectedId] = useState("contact");

  if (!analysis) {
    return (
      <div>
        <PageHeading
          eyebrow="Attack reconstruction"
          title="Scam Autopsy"
          description="Reconstruct the possible stages of a suspicious message using only the text cues identified in its analysis."
        />
        <div className="mx-auto flex max-w-2xl flex-col items-center border border-dashed border-border bg-background px-6 py-12 text-center sm:rounded-md">
          <span className="flex size-12 items-center justify-center rounded-md bg-info/10 text-info">
            <Fingerprint className="size-6" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            Start with a message analysis
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            The timeline needs evidence from an analyzed message. You can analyze your own text or
            load a fictional example below.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button asChild variant="outline">
              <Link to="/analyze">Analyze a message</Link>
            </Button>
            <Button onClick={() => runAnalysis(demoMessage)}>Load fictional example</Button>
          </div>
        </div>
      </div>
    );
  }

  const selectedStage =
    analysis.stages.find((stage) => stage.id === selectedId) ?? analysis.stages[0];
  if (!selectedStage) return null;

  const statusText = (status: string) =>
    status === "suspected"
      ? "Cue detected"
      : status === "possible"
        ? "Possible · not confirmed"
        : "Not detected";

  return (
    <div>
      <PageHeading
        eyebrow="Attack reconstruction"
        title="Scam Autopsy"
        description="A cautious timeline of how this message could work. Suspected steps have text evidence; unsupported steps stay clearly marked."
        action={<RiskBadge risk={analysis.risk} />}
      />

      <div className="mb-6 border border-border bg-background p-4 sm:rounded-md sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Message under review
            </p>
            <p className="mt-2 line-clamp-3 max-w-4xl text-sm leading-6 text-foreground">
              “{analysis.message}”
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/analyze">
              <ArrowLeft /> Back to analysis
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,0.9fr)_minmax(360px,1.1fr)]">
        <section>
          <SectionHeading title="Possible attack chain" detail="Select a stage to inspect" />
          <ol className="relative ml-4 border-l border-border pl-6">
            {analysis.stages.map((stage, index) => {
              const isSelected = stage.id === selectedStage.id;
              const Icon =
                stage.status === "suspected"
                  ? CircleDot
                  : stage.status === "possible"
                    ? CircleAlert
                    : CircleDashed;
              const marker =
                stage.status === "suspected"
                  ? "text-primary"
                  : stage.status === "possible"
                    ? "text-warning-foreground"
                    : "text-muted-foreground";
              return (
                <li key={stage.id} className="relative pb-4 last:pb-0">
                  <span
                    className={`absolute -left-[34px] top-3 flex size-4 items-center justify-center rounded-full bg-background ${marker}`}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    aria-current={isSelected ? "step" : undefined}
                    onClick={() => setSelectedId(stage.id)}
                    className={`h-auto w-full justify-start whitespace-normal rounded-md border px-3 py-3 text-left ${isSelected ? "border-primary/40 bg-primary/5" : "border-border bg-background hover:bg-muted/50"}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {index + 1}. {stage.title}
                        </span>
                        <span className={`text-[11px] font-medium ${marker}`}>
                          {statusText(stage.status)}
                        </span>
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                        {stage.technique}
                      </span>
                    </span>
                  </Button>
                </li>
              );
            })}
          </ol>
          <div className="mt-5 flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CircleDot className="size-3.5 text-primary" /> Suspected from text
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CircleAlert className="size-3.5 text-warning-foreground" /> Possible, not confirmed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CircleDashed className="size-3.5" /> Not detected
            </span>
          </div>
        </section>

        <section
          aria-live="polite"
          className="border border-border bg-background p-5 sm:rounded-md sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                Stage detail
              </p>
              <h2 className="mt-2 text-xl font-semibold text-foreground">{selectedStage.title}</h2>
            </div>
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-md ${selectedStage.status === "suspected" ? "bg-primary/10 text-primary" : selectedStage.status === "possible" ? "bg-warning/15 text-warning-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {selectedStage.status === "suspected" ? (
                <ShieldCheck className="size-5" />
              ) : (
                <CircleAlert className="size-5" />
              )}
            </span>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            {selectedStage.explanation}
          </p>
          <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-foreground">Technique</p>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">
                {selectedStage.technique}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">What to watch for</p>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">
                {selectedStage.warning}
              </p>
            </div>
          </div>
          <div className="mt-5 border-l-2 border-info bg-info/5 px-4 py-3">
            <p className="text-xs font-semibold text-info">Evidence from this message</p>
            <p className="mt-2 break-words text-sm leading-5 text-foreground">
              {selectedStage.evidence === "No supporting phrase detected"
                ? selectedStage.evidence
                : `“${selectedStage.evidence}”`}
            </p>
          </div>
          <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
            This is a reconstruction of possible tactics, not proof of the sender’s identity or
            intent.
          </p>
        </section>
      </div>
    </div>
  );
}
