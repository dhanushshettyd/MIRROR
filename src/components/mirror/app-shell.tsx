import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BadgeHelp,
  BrainCircuit,
  ChevronRight,
  Home,
  Menu,
  ScanEye,
  ShieldCheck,
  Siren,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigation = [
  { title: "Dashboard", to: "/", icon: Home },
  { title: "Scam Analyzer", to: "/analyze", icon: Search },
  { title: "Scam Autopsy", to: "/autopsy", icon: ScanEye },
  { title: "What If Simulator", to: "/what-if", icon: Siren },
  { title: "AI Scammer Simulator", to: "/simulator", icon: BrainCircuit },
] as const;

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (router) => router.location.pathname });

  return (
    <nav aria-label="Main navigation" className="space-y-1">
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className={cn("size-4 shrink-0", active && "text-primary")} aria-hidden="true" />
            <span className="flex-1">{item.title}</span>
            {active && <ChevronRight className="size-4 text-primary" aria-hidden="true" />}
          </Link>
        );
      })}
    </nav>
  );
}

function BrandLockup() {
  return (
    <Link to="/" className="flex items-center gap-3 rounded-md p-1" aria-label="MIRROR dashboard">
      <span className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <ScanEye className="size-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-[15px] font-bold leading-tight text-foreground">MIRROR</span>
        <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Digital safety lab
        </span>
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  const currentPage = navigation.find((item) => item.to === pathname)?.title ?? "Dashboard";

  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-background px-5 py-6 lg:flex">
        <BrandLockup />
        <div className="mb-3 mt-10 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          Workspace
        </div>
        <NavigationLinks />
        <div className="mt-auto border-t border-border pt-5">
          <div className="flex items-start gap-3 rounded-md bg-success/10 p-3">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-foreground">Private demo mode</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Messages stay in this browser session.
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex min-h-[68px] items-center justify-between gap-3 px-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden"
                aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((open) => !open)}
              >
                {mobileMenuOpen ? <X /> : <Menu />}
              </Button>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{currentPage}</p>
                <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                  Social engineering awareness
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full border border-success/20 bg-success/10 px-3 py-1.5 text-xs font-medium text-success sm:inline-flex">
                <span className="size-1.5 rounded-full bg-success" />
                Local demo
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="About this demo"
                title="About this demo"
                onClick={() =>
                  toast.info(
                    "MIRROR uses local, rule-based examples. Results are indicative and may be incorrect.",
                  )
                }
              >
                <BadgeHelp />
              </Button>
            </div>
          </div>
          {mobileMenuOpen && (
            <div className="border-t border-border bg-background px-4 py-4 lg:hidden">
              <BrandLockup />
              <div className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                Workspace
              </div>
              <NavigationLinks onNavigate={() => setMobileMenuOpen(false)} />
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-9 sm:py-10 xl:px-12 xl:py-12">
          {children}
          <footer className="mt-12 border-t border-border py-5 text-center text-xs leading-5 text-muted-foreground">
            MIRROR is an educational demo, not a guarantee of fraud detection. Never enter real
            passwords, one-time codes, PINs, or payment details.
          </footer>
        </main>
      </div>
    </div>
  );
}
