# MIRROR: Scam Awareness Platform

**Challenge vertical:** Fraud Shield: Fighting AI-Powered Scams

**Live demo:** [https://mirrorv10.netlify.app/](https://mirrorv10.netlify.app/)

MIRROR is a private, educational web app that helps people recognize social-engineering scams *before* they lose money or personal information. A user pastes a suspicious message and gets an explainable risk report, a reconstruction of how the attack works, and safe practice scenarios, all without the message ever leaving their browser.

## Problem and approach

AI makes scam messages more fluent, personal, and convincing, so spotting spelling mistakes is no longer enough. MIRROR teaches people to recognize the **psychological techniques** scams rely on (urgency, fear, impersonated authority, requests for secrets or money) rather than surface wording.

Design principles:

- **Explainable, not a black box.** Every flagged cue shows the exact phrase that triggered it and why it matters.
- **Honest about uncertainty.** The analyzer is a labeled heuristic. It never claims a message is "safe", and it never claims certainty about who sent it.
- **Private by design.** All analysis runs locally in the browser. No message content is sent to a server.
- **Safe by design.** The simulator is scripted, never requests real secrets, and gives no operational scam instructions.

## How it works

| Page                     | Purpose                                                                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Dashboard**            | Overview and navigation. All numbers and recent activity are clearly labeled demo content.                                                             |
| **Scam Analyzer**        | Paste a message and get a risk level, score, matched evidence, likely objective, and safe next steps.                                                  |
| **Scam Autopsy**         | Reconstructs the attack in five stages (contact, trust, manipulation, action pressure, extraction), each linked to evidence from the analyzed message. |
| **What If Simulator**    | Fictional decision scenarios with feedback and scoring, so users practice the right response.                                                          |
| **AI Scammer Simulator** | Safe scripted roleplay for practicing how to pause, verify and refuse.                                                                                 |

The latest analysis is shared across the related pages (Analyzer, Autopsy) through in-browser state, so the Autopsy reflects the message you just analyzed.

### Analyzer logic (`src/lib/scam-analysis.ts`)

1. Input is trimmed and capped at **5,000 characters**.
2. Eight rule-based detectors run against the text: urgency, fear, authority impersonation, emotional pressure, financial pressure, links, credential requests (OTP, PIN, password, CVV), and too-good-to-be-true offers. These include **India-specific scam cues**, such as digital arrest and police/CBI threats, KYC and UPI/OTP requests, fake courier or customs calls, and SIM or telecom disconnection threats.
3. Each match adds a weighted score (base 6, capped at 100). Score ≥ 65 is **High**, ≥ 30 is **Medium**, otherwise **Low**.
4. The likely objective is chosen by priority: credential theft, payment fraud, unsafe redirect, advance-fee offer, then impersonation.
5. Recommendations are generated from the matched techniques (for example, "do not open the link" or "never share an OTP").
6. The function is deterministic and pure, so identical input gives identical output and it is easy to test.

## Assumptions and limitations

- Detection is **rule-based and focused on English text**, with added coverage of common Indian scam patterns. It can miss scams that use unusual wording or other languages, and it can flag harmless messages that happen to contain common words. A low score is never a guarantee of safety.
- The tool is **educational**, not a replacement for contacting a bank or the authorities.
- Dashboard figures are **demo data** and are labeled as such in the UI.
- No accounts, database, or external AI services are used, which keeps the app private and dependency-light.

## Tech stack

TanStack Start (React 19, file-based routing, SSR), TypeScript, Vite, Tailwind CSS v4, Radix UI primitives, Vitest and Testing Library.

## Running locally

Requires Node.js 20.19+ (or 22+).

```
npm install
npm run dev      # start the dev server at http://localhost:3000
npm test         # run the test suite
npm run lint     # lint the code
npm run build    # production build
```

## Testing

Tests live in `src/test/`:

- **Analyzer tests** (`scam-analysis.test.ts`) verify that pressure, credential and link cues produce a high-risk result without claiming certainty, that clean text is never labeled "safe", and that input is capped at 5,000 characters.
- **Extra analyzer tests** (`scam-analysis-extra.test.ts`) cover additional edge cases.
- **India-specific tests** (`scam-analysis-india.test.ts`) verify that common Indian scam patterns are flagged.
- **Routing test** (`app-routing.test.tsx`) verifies the home route resolves to a page instead of falling back to "not found".

## Deployment

Deployed on Netlify. The build is configured in `netlify.toml` (Node 22, Nitro Netlify preset).

## Project structure

```
src/
  components/    shared UI and the MIRROR page components
  lib/           analysis engine and utilities
  routes/        file-based routes (one file per page)
  test/          unit and routing tests
```