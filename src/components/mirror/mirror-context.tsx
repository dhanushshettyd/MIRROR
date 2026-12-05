import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { analyzeMessage, type ScamAnalysis } from "@/lib/scam-analysis";

type MirrorContextValue = {
  draft: string;
  analysis: ScamAnalysis | null;
  setDraft: (value: string) => void;
  runAnalysis: (value?: string) => boolean;
  clearAnalysis: () => void;
};

const MirrorContext = createContext<MirrorContextValue | null>(null);

export function MirrorProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState("");
  const [analysis, setAnalysis] = useState<ScamAnalysis | null>(null);

  const value = useMemo<MirrorContextValue>(
    () => ({
      draft,
      analysis,
      setDraft,
      runAnalysis: (value = draft) => {
        const cleaned = value.trim();
        if (!cleaned) return false;
        setDraft(cleaned.slice(0, 5000));
        setAnalysis(analyzeMessage(cleaned));
        return true;
      },
      clearAnalysis: () => {
        setDraft("");
        setAnalysis(null);
      },
    }),
    [analysis, draft],
  );

  return <MirrorContext.Provider value={value}>{children}</MirrorContext.Provider>;
}

export function useMirror() {
  const value = useContext(MirrorContext);
  if (!value) throw new Error("useMirror must be used inside MirrorProvider");
  return value;
}
