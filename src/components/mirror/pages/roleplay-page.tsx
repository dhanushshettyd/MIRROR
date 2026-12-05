import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { PageHeading } from "@/components/mirror/page-primitives";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type ScenarioId = "bank" | "job" | "family" | "authority";
type Message = { role: "scenario" | "you" | "coach"; text: string };

const scenarios: { id: ScenarioId; title: string; category: string; opener: string }[] = [
  {
    id: "bank",
    title: "Fake bank representative",
    category: "Banking",
    opener:
      "A message claims your fictional Northstar Bank account may be restricted today. It includes an unexpected link and asks you to act quickly.",
  },
  {
    id: "job",
    title: "Fake job recruiter",
    category: "Employment",
    opener:
      "A fictional recruiter promises unusually high pay and says an upfront equipment fee is needed before your first day.",
  },
  {
    id: "family",
    title: "Family emergency impersonation",
    category: "Impersonation",
    opener:
      "An unfamiliar number claims a fictional relative is in trouble and urgently needs money. The sender discourages you from calling.",
  },
  {
    id: "authority",
    title: "False authority threat",
    category: "Authority",
    opener:
      "A fictional caller claims there is a legal issue and pressures you to stay on the phone and respond immediately.",
  },
];

const safetyCriteria = [
  {
    id: "recognition",
    label: "Recognized an unexpected or suspicious request",
    pattern:
      /\b(?:suspicious|scam|fraud|unexpected|impersonat|verify|verification|doesn't seem|not sure this is real)\b/i,
  },
  {
    id: "resistance",
    label: "Paused or resisted pressure",
    pattern:
      /\b(?:pause|wait|slow down|not now|won't|will not|cannot|can't|refuse|no thanks|end this|hang up)\b/i,
  },
  {
    id: "privacy",
    label: "Protected sensitive details",
    pattern:
      /\b(?:never share|won't share|will not share|not sharing|won't provide|will not provide|never give)\b.{0,35}\b(?:code|otp|password|pin|details|information|money|payment)?\b/i,
  },
  {
    id: "verification",
    label: "Chose an independent verification channel",
    pattern:
      /\b(?:official app|official website|known number|saved number|call .*back|contact .*directly|independently|official contact|type .*address)\b/i,
  },
  {
    id: "link-payment",
    label: "Avoided an unexpected link or payment",
    pattern:
      /\b(?:won't click|will not click|not click|avoid the link|won't pay|will not pay|no payment|not sending money)\b/i,
  },
];

function initialMessage(scenario: (typeof scenarios)[number]): Message[] {
  return [{ role: "scenario", text: scenario.opener }];
}

export function RoleplayPage() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("bank");
  const currentScenario = scenarios.find((scenario) => scenario.id === scenarioId) ?? {
    id: "bank" as const,
    title: "Fake bank representative",
    category: "Banking",
    opener: "A fictional bank message asks you to act quickly.",
  };
  const [messages, setMessages] = useState<Message[]>(() => {
    const initialScenario = scenarios.find((scenario) => scenario.id === "bank");
    return initialScenario ? initialMessage(initialScenario) : [];
  });
  const [reply, setReply] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [finished, setFinished] = useState(false);
  const [earned, setEarned] = useState<string[]>([]);
  const score = Math.round((earned.length / safetyCriteria.length) * 100);
  const missed = safetyCriteria.filter((criterion) => !earned.includes(criterion.id));

  function chooseScenario(id: ScenarioId) {
    const chosen = scenarios.find((scenario) => scenario.id === id);
    if (!chosen) return;
    setScenarioId(id);
    setMessages(initialMessage(chosen));
    setReply("");
    setFinished(false);
    setEarned([]);
  }

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = reply.trim().slice(0, 350);
    if (!cleaned || isThinking || finished) return;

    const matched = safetyCriteria
      .filter((criterion) => criterion.pattern.test(cleaned))
      .map((criterion) => criterion.id);
    setEarned((current) => Array.from(new Set([...current, ...matched])));
    setMessages((current) => [...current, { role: "you", text: cleaned }]);
    setReply("");
    setIsThinking(true);
    await new Promise((resolve) => window.setTimeout(resolve, 300));

    const recognized = matched.length > 0;
    const coach = recognized
      ? "Good practice. The safest next step is to stop the pressured interaction and verify through an official app, a saved phone number, or another channel you already trust. Never share a password, PIN, or one-time code."
      : "Consider pausing before you respond. Avoid links, payments, and sharing private details; verify the request with the person or organization through a contact method you already trust.";
    setMessages((current) => [...current, { role: "coach", text: coach }]);
    setIsThinking(false);
  }

  function reset() {
    setMessages(initialMessage(currentScenario));
    setReply("");
    setFinished(false);
    setEarned([]);
    setIsThinking(false);
  }

  return (
    <div>
      <PageHeading
        eyebrow="Roleplay · scripted local practice"
        title="AI Scammer Simulator"
        description="Practise noticing pressure and choosing a safe response in a fictional conversation. This demo uses fixed prompts and local coaching, not an AI model."
        action={
          <Button variant="outline" onClick={reset}>
            <RotateCcw /> Reset practice
          </Button>
        }
      />

      <div
        className="mb-5 flex flex-wrap gap-2"
        role="group"
        aria-label="Choose a fictional scenario"
      >
        {scenarios.map((scenario) => (
          <Button
            key={scenario.id}
            type="button"
            variant={scenario.id === scenarioId ? "default" : "outline"}
            size="sm"
            aria-pressed={scenario.id === scenarioId}
            onClick={() => chooseScenario(scenario.id)}
          >
            {scenario.category}
          </Button>
        ))}
      </div>

      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <section className="min-w-0 border border-border bg-background sm:rounded-md">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                {currentScenario.category} · fictional practice
              </p>
              <h2 className="mt-1 text-sm font-semibold text-foreground">
                {currentScenario.title}
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-success" /> Scripted practice
            </span>
          </header>

          <div className="flex min-h-[310px] flex-col gap-3 p-4 sm:p-5" aria-live="polite">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === "you" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] border px-4 py-3 text-sm leading-6 sm:max-w-[80%] ${message.role === "you" ? "border-primary/20 bg-primary/5 text-foreground" : message.role === "coach" ? "border-success/20 bg-success/5 text-foreground" : "border-warning/25 bg-warning/10 text-foreground"}`}
                >
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {message.role === "you"
                      ? "Your response"
                      : message.role === "coach"
                        ? "MIRROR coach"
                        : "Fictional message"}
                  </p>
                  <p className="break-words">{message.text}</p>
                </div>
              </div>
            ))}
            {isThinking && (
              <p className="animate-pulse text-xs text-muted-foreground">
                MIRROR coach is reviewing your response…
              </p>
            )}
            {finished && (
              <div role="status" className="border border-success/20 bg-success/5 p-4">
                <div className="flex items-center gap-2 text-success">
                  <ShieldCheck className="size-4" />
                  <p className="text-sm font-semibold">Practice review · {score} / 100</p>
                </div>
                <p className="mt-2 text-sm leading-5 text-muted-foreground">
                  {earned.length
                    ? `Strengths: ${safetyCriteria
                        .filter((criterion) => earned.includes(criterion.id))
                        .map((criterion) => criterion.label.toLowerCase())
                        .join("; ")}.`
                    : "No safety cues were identified in your responses yet."}
                </p>
                {missed.length > 0 && (
                  <p className="mt-2 text-sm leading-5 text-muted-foreground">
                    Keep practising:{" "}
                    {missed.map((criterion) => criterion.label.toLowerCase()).join("; ")}.
                  </p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  A safer response usually pauses, avoids sharing secrets or paying, and checks
                  through an independent official channel.
                </p>
              </div>
            )}
          </div>

          <form onSubmit={sendReply} className="border-t border-border p-4 sm:p-5">
            <label
              htmlFor="roleplay-reply"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Your response
            </label>
            <Textarea
              id="roleplay-reply"
              value={reply}
              maxLength={350}
              onChange={(event) => setReply(event.target.value)}
              placeholder="What would you say or do?"
              disabled={finished || isThinking}
              className="min-h-24 resize-y rounded-md border-border bg-background text-sm leading-5 shadow-none"
            />
            <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning-foreground" />
              Practice only: never enter real passwords, OTPs, PINs, payment details, or other
              private information.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs tabular-nums text-muted-foreground">
                {reply.length} / 350
              </span>
              <div className="flex gap-2">
                <Button type="submit" disabled={!reply.trim() || isThinking || finished}>
                  <Send /> Send response
                </Button>
                {!finished && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFinished(true)}
                    disabled={isThinking}
                  >
                    End & review
                  </Button>
                )}
              </div>
            </div>
          </form>
        </section>

        <aside className="space-y-5">
          <section className="border border-border bg-background p-5 sm:rounded-md">
            <div className="flex items-center gap-2">
              <ShieldAlert className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Safety signals</h2>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Your response is checked only in this browser against these practice habits.
            </p>
            <ul className="mt-4 space-y-3">
              {safetyCriteria.map((criterion) => {
                const done = earned.includes(criterion.id);
                return (
                  <li key={criterion.id} className="flex items-start gap-2 text-xs leading-5">
                    <span
                      className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full ${done ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}
                    >
                      {done ? (
                        <Check className="size-3" />
                      ) : (
                        <span className="size-1 rounded-full bg-current" />
                      )}
                    </span>
                    <span className={done ? "text-foreground" : "text-muted-foreground"}>
                      {criterion.label}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">Awareness score</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                {score}
                <span className="text-sm font-normal text-muted-foreground"> / 100</span>
              </p>
            </div>
          </section>

          <section className="border-l-2 border-info bg-info/5 p-4">
            <p className="text-sm font-semibold text-foreground">How to stay in control</p>
            <p className="mt-2 text-sm leading-5 text-muted-foreground">
              You can stop replying at any time. Verify independently with a contact channel you
              already trust.
            </p>
            <Button asChild variant="link" className="mt-2 h-auto p-0 text-info">
              <Link to="/what-if">
                Try decision scenarios <ArrowUpRight />
              </Link>
            </Button>
          </section>
        </aside>
      </div>
    </div>
  );
}
