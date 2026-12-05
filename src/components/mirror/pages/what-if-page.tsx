import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, CircleAlert, RotateCcw, ShieldCheck, Siren } from "lucide-react";

import { PageHeading, SectionHeading } from "@/components/mirror/page-primitives";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

type ScenarioChoice = {
  label: string;
  outcome: string;
  points: number;
  safe: boolean;
};

type Scenario = {
  id: string;
  title: string;
  category: string;
  message: string;
  prompt: string;
  choices: ScenarioChoice[];
};

const scenarios: Scenario[] = [
  {
    id: "bank",
    title: "Fake bank alert",
    category: "Banking",
    message:
      "A fictional bank text says your account may be paused unless you act today. It includes a link and asks for a verification code.",
    prompt: "What would you do next?",
    choices: [
      {
        label: "Open the bank’s official app or call the number on my card.",
        outcome:
          "Strong choice. You bypass the unexpected link and verify through a channel you already trust.",
        points: 25,
        safe: true,
      },
      {
        label: "Use the link and enter my sign-in details.",
        outcome:
          "Risky choice. The link could lead to a lookalike page. Open the official app or type a known address instead.",
        points: 0,
        safe: false,
      },
      {
        label: "Reply with the requested code so the account stays open.",
        outcome:
          "Risky choice. One-time codes can give someone access. Never share them with a person who contacted you.",
        points: 0,
        safe: false,
      },
    ],
  },
  {
    id: "job",
    title: "Fake job offer",
    category: "Employment",
    message:
      "A fictional recruiter promises unusually high pay and asks for an upfront equipment fee before you can start.",
    prompt: "How do you check the offer?",
    choices: [
      {
        label: "Verify the opening on the company’s official careers page and ask about fees.",
        outcome:
          "Strong choice. You check the role independently and pause before paying an unexpected fee.",
        points: 25,
        safe: true,
      },
      {
        label: "Pay quickly so the offer isn’t given to someone else.",
        outcome:
          "Risky choice. A rushed upfront payment can be hard to recover. Verify the employer and the role first.",
        points: 0,
        safe: false,
      },
      {
        label: "Send identity documents to the recruiter’s personal chat account.",
        outcome:
          "Risky choice. Verify the recruiter through the company’s official contact channel before sharing any personal information.",
        points: 0,
        safe: false,
      },
    ],
  },
  {
    id: "family",
    title: "Family emergency",
    category: "Impersonation",
    message:
      "A message from an unfamiliar number claims a fictional relative is in trouble and urgently needs money. It asks you not to call.",
    prompt: "What is the safest first move?",
    choices: [
      {
        label: "Call my relative using the number already saved in my contacts.",
        outcome:
          "Strong choice. A second, known channel can confirm whether the emergency is real.",
        points: 25,
        safe: true,
      },
      {
        label: "Send money immediately because the message sounds frightening.",
        outcome:
          "Risky choice. Emotional urgency can override checks. Confirm with your relative or another trusted person first.",
        points: 0,
        safe: false,
      },
      {
        label: "Reply to the unknown number with personal family details.",
        outcome:
          "Risky choice. Keep personal details private and verify using a number you already trust.",
        points: 0,
        safe: false,
      },
    ],
  },
  {
    id: "authority",
    title: "False authority threat",
    category: "Impersonation",
    message:
      "A fictional caller claims there is a legal investigation and says you must stay on the phone and act immediately.",
    prompt: "How do you respond safely?",
    choices: [
      {
        label:
          "End the call and independently contact the relevant agency using its public number.",
        outcome:
          "Strong choice. You leave the pressured conversation and verify with a trusted public contact.",
        points: 25,
        safe: true,
      },
      {
        label: "Follow the caller’s instructions while they keep me on the line.",
        outcome:
          "Risky choice. Staying isolated under pressure makes independent checks harder. End the call and verify separately.",
        points: 0,
        safe: false,
      },
      {
        label: "Share a verification code to prove who I am.",
        outcome:
          "Risky choice. A real agency should not need your one-time code. Never share it with a caller.",
        points: 0,
        safe: false,
      },
    ],
  },
];

export function WhatIfPage() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [complete, setComplete] = useState(false);
  const scenario = scenarios[scenarioIndex];
  if (!scenario) return null;
  const activeScenarioId = scenario.id;
  const selected = answers[activeScenarioId];
  const selectedChoice = selected === undefined ? undefined : scenario.choices[selected];
  const score = scenarios.reduce((total, item) => {
    const answerIndex = answers[item.id];
    return total + (answerIndex === undefined ? 0 : (item.choices[answerIndex]?.points ?? 0));
  }, 0);
  const progress = Math.round(
    ((scenarioIndex + (selectedChoice ? 1 : 0)) / scenarios.length) * 100,
  );

  function choose(index: number) {
    if (answers[activeScenarioId] !== undefined) return;
    setAnswers((current) => ({ ...current, [activeScenarioId]: index }));
  }

  function next() {
    if (scenarioIndex === scenarios.length - 1) {
      setComplete(true);
      return;
    }
    setScenarioIndex((index) => index + 1);
  }

  function restart() {
    setScenarioIndex(0);
    setAnswers({});
    setComplete(false);
  }

  return (
    <div>
      <PageHeading
        eyebrow="Decision practice · fictional scenarios"
        title="What If Simulator"
        description="Explore how a calm pause and an independent check can change the outcome of a scam attempt. No real accounts or money are involved."
      />

      <div className="mb-6 flex items-center justify-between gap-4 border-y border-border py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-warning/15 text-warning-foreground">
            <Siren className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              Scenario {complete ? scenarios.length : scenarioIndex + 1} of {scenarios.length}
            </p>
            <p className="text-xs text-muted-foreground">Learning points: {score} / 100</p>
          </div>
        </div>
        <div className="w-28 shrink-0 sm:w-48">
          <Progress
            value={complete ? 100 : progress}
            aria-label={`Scenario progress: ${complete ? 100 : progress}%`}
          />
        </div>
      </div>

      {complete ? (
        <section className="mx-auto max-w-2xl border border-success/20 bg-success/5 p-6 sm:rounded-md sm:p-8">
          <span className="flex size-11 items-center justify-center rounded-md bg-success/10 text-success">
            <ShieldCheck className="size-5" />
          </span>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.08em] text-success">
            Practice complete
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-foreground">Your score: {score} / 100</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            A strong habit is to pause, avoid sharing secrets or sending money, and verify through a
            separate trusted channel. Review the feedback you received to see which choices helped.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={restart}>
              <RotateCcw /> Try again
            </Button>
            <Button asChild variant="outline">
              <Link to="/simulator">Practise a conversation</Link>
            </Button>
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
          <section className="min-w-0">
            <div className="border border-border bg-background p-5 sm:rounded-md sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                    {scenario.category} · fictional
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-foreground">{scenario.title}</h2>
                </div>
                <span className="text-xs text-muted-foreground">Demo situation</span>
              </div>
              <div className="mt-5 border-l-2 border-warning bg-warning/10 px-4 py-3">
                <p className="text-sm leading-6 text-foreground">{scenario.message}</p>
              </div>
              <h3 className="mt-6 text-sm font-semibold text-foreground">{scenario.prompt}</h3>
              <div className="mt-3 space-y-2">
                {scenario.choices.map((choice, index) => {
                  const isSelected = selected === index;
                  const reveal = selected !== undefined;
                  return (
                    <Button
                      key={choice.label}
                      type="button"
                      variant="outline"
                      aria-pressed={isSelected}
                      onClick={() => choose(index)}
                      disabled={reveal}
                      className={`h-auto min-h-12 w-full justify-start whitespace-normal px-4 py-3 text-left ${isSelected ? (choice.safe ? "border-success/40 bg-success/5" : "border-warning/40 bg-warning/10") : "bg-background"}`}
                    >
                      <span className="flex items-start gap-3">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px]">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="whitespace-normal text-sm leading-5">{choice.label}</span>
                      </span>
                    </Button>
                  );
                })}
              </div>

              {selectedChoice && (
                <div
                  role="status"
                  className={`mt-5 border px-4 py-3 ${selectedChoice.safe ? "border-success/25 bg-success/5" : "border-warning/30 bg-warning/10"}`}
                >
                  <p
                    className={`flex items-center gap-2 text-sm font-semibold ${selectedChoice.safe ? "text-success" : "text-warning-foreground"}`}
                  >
                    {selectedChoice.safe ? (
                      <Check className="size-4" />
                    ) : (
                      <CircleAlert className="size-4" />
                    )}
                    {selectedChoice.safe ? "Safer response" : "A choice to reconsider"}
                  </p>
                  <p className="mt-2 text-sm leading-5 text-muted-foreground">
                    {selectedChoice.outcome}
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  Choose one response to see what could happen.
                </p>
                <Button onClick={next} disabled={!selectedChoice}>
                  {scenarioIndex === scenarios.length - 1 ? "Finish scenarios" : "Next scenario"}
                  <ArrowRight />
                </Button>
              </div>
            </div>
          </section>

          <aside className="border border-border bg-background p-5 sm:rounded-md">
            <SectionHeading title="The safer habit" />
            <div className="space-y-4">
              <div className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary text-xs font-semibold">
                  1
                </span>
                <p className="text-sm leading-5 text-muted-foreground">
                  Pause when a message or caller tries to rush or frighten you.
                </p>
              </div>
              <div className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary text-xs font-semibold">
                  2
                </span>
                <p className="text-sm leading-5 text-muted-foreground">
                  Do not share one-time codes, passwords, PINs, or payment details.
                </p>
              </div>
              <div className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary text-xs font-semibold">
                  3
                </span>
                <p className="text-sm leading-5 text-muted-foreground">
                  Verify with a known contact method outside the conversation.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
