import { createFileRoute } from "@tanstack/react-router";

import { RoleplayPage } from "@/components/mirror/pages/roleplay-page";

export const Route = createFileRoute("/simulator")({
  head: () => ({
    meta: [
      { title: "AI Scammer Simulator | MIRROR" },
      {
        name: "description",
        content:
          "Practise recognizing fictional social-engineering pressure with a scripted, local safety roleplay.",
      },
      { property: "og:title", content: "AI Scammer Simulator | MIRROR" },
      {
        property: "og:description",
        content: "Build safer habits through fictional, privacy-conscious roleplay.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RoleplayPage,
});
