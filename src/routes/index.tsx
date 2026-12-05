import { createFileRoute } from "@tanstack/react-router";

import { DashboardPage } from "@/components/mirror/pages/dashboard-page";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MIRROR — Social Engineering Safety Dashboard" },
      {
        name: "description",
        content:
          "Explore suspicious message patterns and practise safer decisions with MIRROR’s private, educational demo.",
      },
      { property: "og:title", content: "MIRROR — Social Engineering Safety Dashboard" },
      {
        property: "og:description",
        content: "See the manipulation. Understand the attack. Outsmart the scam.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});
