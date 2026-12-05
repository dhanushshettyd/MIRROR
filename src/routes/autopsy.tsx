import { createFileRoute } from "@tanstack/react-router";

import { AutopsyPage } from "@/components/mirror/pages/autopsy-page";

export const Route = createFileRoute("/autopsy")({
  head: () => ({
    meta: [
      { title: "Scam Autopsy | MIRROR" },
      {
        name: "description",
        content:
          "Inspect a cautious, evidence-linked reconstruction of how a suspicious message may apply social pressure.",
      },
      { property: "og:title", content: "Scam Autopsy | MIRROR" },
      {
        property: "og:description",
        content: "Explore suspected, possible, and unsupported stages of a message-based attack.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AutopsyPage,
});
