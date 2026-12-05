import { createFileRoute } from "@tanstack/react-router";

import { WhatIfPage } from "@/components/mirror/pages/what-if-page";

export const Route = createFileRoute("/what-if")({
  head: () => ({
    meta: [
      { title: "What If Simulator | MIRROR" },
      {
        name: "description",
        content:
          "Practise safer choices with fictional bank, job, family emergency, and false-authority scenarios.",
      },
      { property: "og:title", content: "What If Simulator | MIRROR" },
      {
        property: "og:description",
        content: "Explore how pausing and verifying can change a scam scenario.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WhatIfPage,
});
