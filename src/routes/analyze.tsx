import { createFileRoute } from "@tanstack/react-router";

import { AnalyzerPage } from "@/components/mirror/pages/analyzer-page";

export const Route = createFileRoute("/analyze")({
  head: () => ({
    meta: [
      { title: "Scam Analyzer | MIRROR" },
      {
        name: "description",
        content:
          "Review a suspicious message for common pressure tactics, risky requests, and safe next steps using MIRROR’s local heuristic demo.",
      },
      { property: "og:title", content: "Scam Analyzer | MIRROR" },
      {
        property: "og:description",
        content: "Review message cues and learn practical steps to verify safely.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnalyzerPage,
});
