import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CircleHelp,
  ExternalLink,
  LockKeyhole,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeading, RiskBadge, SectionHeading } from "@/components/mirror/page-primitives";
import { useMirror } from "@/components/mirror/mirror-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

const samples = [
  {
    label: "Bank alert",
    text: "Your bank account will be suspended in 10 minutes. Verify immediately: https://secure-check.example.invalid. Never share your OTP.",
  },
  {
    label: "Job offer",
    text: "Congratulations! A high-paying remote job is yours. No experience required. Pay an upfront fee today to reserve your position.",
  },
  {
    label: "Family emergency",
    text: "I am stranded and need help right now. Please send money and don't tell anyone until I get home.",
  },
];

export function AnalyzerPage() {
  const { draft, analysis, setDraft, runAnalysis, clearAnalysis } = useMirror();
  const navigate = useNavigate();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [inputError, setInputError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) {
      setInputError("Paste a message or choose a sample to begin.");
      return;
    }
    setInputError("");
    setIsAnalyzing(true);
    await new Promise((resolve) => window.setTimeout(resolve, 420));
    const success = runAnalysis(draft);
    setIsAnalyzing(false);
    if (success) toast.success("Local heuristic review complete");
  }

  function reset() {
    clearAnalysis();
    setInputError("");
  }

  return (
    <div>
      <PageHeading
        eyebrow="Message intelligence"
        title="Analyze a suspicious message"
        description="Paste an unexpected SMS, email, chat, or social post. MIRROR checks for common pressure and request patterns on this device."
        action={
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <LockKeyhole className="size-4 text-success" aria-hidden="true" />
            Local review · no account needed
          </div>
        }
      />

      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.85fr)]">
        <form onSubmit={handleSubmit} className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="message-input" className="text-sm font-semibold text-foreground">
              Message text
            </label>
            <span className="text-xs tabular-nums text-muted-foreground">
              {draft.length.toLocaleString()} / 5,000
            </span>
          </div>
          <Textarea
            id="message-input"
            aria-label="Suspicious message"
            aria-describedby="message-privacy message-counter"
            maxLength={5000}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (inputError) setInputError("");
            }}
            placeholder="Paste a suspicious message or conversation here..."
            className="min-h-[240px] resize-y rounded-md border-border bg-background p-4 text-sm leading-6 shadow-none placeholder:text-muted-foreground/80"
          />
          <div
            id="message-privacy"
            className="mt-2 flex items-start gap-2 text-xs leading-5 text-muted-foreground"
          >
            <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
            <p>
              Text remains in this page session. Remove private details before pasting; never enter
              real codes or passwords.
            </p>
          </div>
          <p id="message-counter" className="sr-only">
            Maximum 5,000 characters.
          </p>

          {inputError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {inputError}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={isAnalyzing}>
              {isAnalyzing ? (
                <>
                  <Sparkles className="animate-pulse" /> Reviewing locally…
                </>
              ) : (
                <>
                  <ShieldAlert /> Analyze message
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={reset} disabled={!draft && !analysis}>
              <RotateCcw /> Clear
            </Button>
          </div>

          <div className="mt-7 border-t border-border pt-5">
            <SectionHeading
              title="Try a fictional example"
              detail="Examples are not real messages"
            />
            <div className="flex flex-wrap gap-2">
              {samples.map((sample) => (
                <Button
                  key={sample.label}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setDraft(sample.text);
                    setInputError("");
                  }}
                >
                  {sample.label}
                </Button>
              ))}
            </div>
          </div>
        </form>

        <section aria-live="polite" className="min-w-0">
          {analysis ? (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-foreground">Analysis overview</h2>
                <RiskBadge risk={analysis.risk} />
              </div>
              <div className="border border-border bg-background p-5 sm:rounded-md">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Indicative heuristic score</p>
                    <p className="mt-1 text-4xl font-semibold tabular-nums text-foreground">
                      {analysis.score}
                      <span className="text-base font-medium text-muted-foreground"> / 100</span>
                    </p>
                  </div>
                  <span
                    className={`flex size-11 items-center justify-center rounded-full ${analysis.risk === "High" ? "bg-destructive/10 text-destructive" : analysis.risk === "Medium" ? "bg-warning/15 text-warning-foreground" : "bg-success/10 text-success"}`}
                  >
                    {analysis.risk === "High" ? (
                      <AlertTriangle className="size-5" />
                    ) : analysis.risk === "Medium" ? (
                      <CircleHelp className="size-5" />
                    ) : (
                      <ShieldCheck className="size-5" />
                    )}
                  </span>
                </div>
                <Progress
                  className="mt-4 h-2"
                  value={analysis.score}
                  aria-label={`Indicative risk score: ${analysis.score} out of 100`}
                />
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {analysis.explanation}
                </p>
              </div>

              <div className="mt-5">
                <SectionHeading
                  title="Detected signals"
                  detail={`${analysis.findings.length} matched`}
                />
                {analysis.findings.length ? (
                  <div className="space-y-2">
                    {analysis.findings.map((finding) => (
                      <details
                        key={finding.id}
                        className="group border border-border bg-background px-4 py-3 open:rounded-md"
                      >
                        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
                          <span className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-warning" />
                            {finding.label}
                          </span>
                          <span className="text-xs text-muted-foreground group-open:hidden">
                            View evidence
                          </span>
                        </summary>
                        <p className="mt-3 border-l-2 border-warning pl-3 text-sm font-medium text-foreground">
                          “{finding.evidence}”
                        </p>
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">
                          {finding.explanation}
                        </p>
                      </details>
                    ))}
                  </div>
                ) : (
                  <div className="border border-dashed border-border bg-background px-4 py-5 text-sm text-muted-foreground sm:rounded-md">
                    No common warning phrases were detected. This does not prove the sender or
                    message is safe.
                  </div>
                )}
              </div>

              <details className="mt-5 border border-border bg-background px-4 py-4 open:rounded-md">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                  Likely objective & safe next steps{" "}
                  <ArrowRight className="size-4 text-muted-foreground" />
                </summary>
                <p className="mt-3 text-sm font-medium text-foreground">{analysis.objective}</p>
                <ul className="mt-3 space-y-2 text-sm leading-5 text-muted-foreground">
                  {analysis.recommendations.map((recommendation) => (
                    <li key={recommendation} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" />
                      {recommendation}
                    </li>
                  ))}
                </ul>
              </details>

              <Alert className="mt-5 border-warning/30 bg-warning/10 text-foreground">
                <CircleHelp className="size-4 text-warning-foreground" />
                <AlertTitle>Indicative, not a verdict</AlertTitle>
                <AlertDescription className="text-muted-foreground">
                  This local rule-based review is not an AI determination or a calibrated
                  probability. Results can be wrong, and a low score never guarantees safety.
                </AlertDescription>
              </Alert>

              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={() => navigate({ to: "/autopsy" })}>
                  <ExternalLink /> Open Scam Autopsy
                </Button>
                <Button variant="outline" onClick={() => navigate({ to: "/what-if" })}>
                  Explore a safe response
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center border border-dashed border-border bg-background px-6 py-10 text-center sm:rounded-md">
              <span className="flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                <ShieldCheck className="size-6" />
              </span>
              <h2 className="mt-4 text-base font-semibold text-foreground">
                Your review will appear here
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                We’ll show the message cues we found, what they could mean, and simple steps to
                verify safely.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
