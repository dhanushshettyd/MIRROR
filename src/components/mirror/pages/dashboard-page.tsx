import {
  ArrowUpRight,
  BookOpenCheck,
  BrainCircuit,
  CheckCircle2,
  Eye,
  Gauge,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Search,
} from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMirror } from "@/components/mirror/mirror-context";
import {
  DemoBadge,
  PageHeading,
  RiskBadge,
  SectionHeading,
} from "@/components/mirror/page-primitives";

const quickLinks = [
  {
    title: "Scam Analyzer",
    description: "Spot pressure tactics and risky requests in a message.",
    to: "/analyze",
    icon: Search,
    color: "bg-primary/10 text-primary",
  },
  {
    title: "Scam Autopsy",
    description: "See how a suspected attack may unfold, step by step.",
    to: "/autopsy",
    icon: Eye,
    color: "bg-info/10 text-info",
  },
  {
    title: "What If Simulator",
    description: "Try safer decisions in fictional scam scenarios.",
    to: "/what-if",
    icon: Siren,
    color: "bg-warning/15 text-warning-foreground",
  },
  {
    title: "AI Scammer Simulator",
    description: "Practise calm, safe responses in a scripted roleplay.",
    to: "/simulator",
    icon: BrainCircuit,
    color: "bg-success/10 text-success",
  },
] as const;

const sampleMessages = [
  {
    sender: "Bank alert SMS",
    snippet: "Your account will be suspended. Verify immediately…",
    date: "Today · 9:41 AM",
    message:
      "Your bank account will be suspended. Verify immediately using this link: secure-check.example.invalid. Never share an OTP.",
    risk: "High" as const,
  },
  {
    sender: "Recruitment email",
    snippet: "A high-paying remote role with an upfront fee…",
    date: "Yesterday · 4:18 PM",
    message:
      "Congratulations, you have a high-paying job offer. No experience required. Pay an upfront fee today to reserve your position.",
    risk: "High" as const,
  },
  {
    sender: "Delivery notice",
    snippet: "A parcel update with a request to check a link…",
    date: "Sample · 2:06 PM",
    message:
      "A delivery update is available. Visit the carrier's official site by typing its known address instead of following unexpected links.",
    risk: "Low" as const,
  },
];

const stats = [
  { label: "Messages analyzed", value: "1,284", icon: Search, color: "text-primary" },
  {
    label: "Suspicious signals",
    value: "326",
    icon: ShieldAlert,
    color: "text-warning-foreground",
  },
  { label: "High-risk patterns", value: "48", icon: Gauge, color: "text-destructive" },
  { label: "Lessons completed", value: "74", icon: BookOpenCheck, color: "text-success" },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { runAnalysis } = useMirror();

  function openSample(message: string) {
    runAnalysis(message);
    navigate({ to: "/analyze" });
  }

  return (
    <div>
      <PageHeading
        eyebrow="Social engineering intelligence"
        title="Welcome to MIRROR"
        description="See the manipulation. Understand the attack. Outsmart the scam. Explore suspicious messages and practise safer decisions in one private demo workspace."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/analyze">
                <Search /> Analyze a Message
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/what-if">
                <Siren /> Explore Simulations
              </Link>
            </Button>
          </div>
        }
      />

      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="size-4 text-success" aria-hidden="true" />
          Numbers below are illustrative sample data, not real usage or detection performance.
        </div>
        <DemoBadge />
      </div>

      <section
        aria-label="Sample dashboard statistics"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="min-w-0 border-b border-border bg-background px-4 py-4 sm:rounded-md sm:border sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs leading-5 text-muted-foreground">{stat.label}</p>
                <Icon className={`size-4 shrink-0 ${stat.color}`} aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
                {stat.value}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">Sample / demo</p>
            </div>
          );
        })}
      </section>

      <section className="mt-9">
        <SectionHeading title="Your safety workspace" detail="Choose a tool to continue" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="group flex min-h-40 flex-col border border-border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.02] sm:rounded-md"
              >
                <span
                  className={`mb-4 flex size-9 items-center justify-center rounded-md ${item.color}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  {item.title}
                  <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 text-xs leading-5 text-muted-foreground">
                  {item.description}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-9 grid gap-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
        <div>
          <SectionHeading title="Recent activity" detail="Illustrative examples" />
          <div className="overflow-hidden border border-border bg-background sm:rounded-md">
            {sampleMessages.map((item, index) => (
              <div
                key={item.sender}
                className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${index > 0 ? "border-t border-border" : ""}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{item.sender}</p>
                    <RiskBadge risk={item.risk} />
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{item.snippet}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{item.date} · Sample</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0 self-start sm:self-auto"
                  onClick={() => openSample(item.message)}
                >
                  View analysis <ArrowUpRight />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-info/20 bg-info/5 p-5 sm:rounded-md">
          <div className="flex items-center gap-2 text-info">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.08em]">
              Stay one step ahead
            </span>
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">Pause. Verify. Protect.</h2>
          <ul className="mt-4 space-y-3 text-sm leading-5 text-muted-foreground">
            <li className="flex gap-2">
              <span className="font-bold text-info">01</span>
              <span>
                Open your bank or service app directly, not through an unexpected message link.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-info">02</span>
              <span>Call people back using a number you already have saved.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-info">03</span>
              <span>
                Never share one-time codes, passwords, or PINs with someone who contacts you.
              </span>
            </li>
          </ul>
          <Badge variant="outline" className="mt-5 border-info/20 bg-background text-info">
            Small pauses create safer choices
          </Badge>
        </div>
      </section>
    </div>
  );
}
