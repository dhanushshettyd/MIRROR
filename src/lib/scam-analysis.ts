export type RiskLevel = "Low" | "Medium" | "High";

export type TechniqueId =
  "urgency" | "fear" | "authority" | "emotional" | "financial" | "links" | "credentials" | "offer";

export type TechniqueFinding = {
  id: TechniqueId;
  label: string;
  explanation: string;
  evidence: string;
};

export type AttackStage = {
  id: string;
  title: string;
  explanation: string;
  technique: string;
  evidence: string;
  warning: string;
  status: "suspected" | "possible" | "unsupported";
};

export type ScamAnalysis = {
  message: string;
  risk: RiskLevel;
  score: number;
  findings: TechniqueFinding[];
  objective: string;
  recommendations: string[];
  explanation: string;
  stages: AttackStage[];
  analyzedAt: string;
};

type PatternRule = {
  id: TechniqueId;
  label: string;
  weight: number;
  explanation: string;
  pattern: RegExp;
};

const rules: PatternRule[] = [
  {
    id: "urgency",
    label: "Urgency & time pressure",
    weight: 16,
    explanation: "A deadline can push people to act before they have time to verify the sender.",
    pattern:
      /\b(?:immediately|urgent(?:ly)?|act now|right now|(?:within|in)\s+(?:\d+|one|two|three)\s+(?:minutes?|hours?)|today only|last chance|final (?:notice|warning)|expires? today|do not delay|without delay)\b/i,
  },
  {
    id: "fear",
    label: "Fear & intimidation",
    weight: 17,
    explanation: "Threats of loss or punishment can make a request feel impossible to question.",
    pattern:
      /\b(?:suspend(?:ed|ing)?|blocked|freeze(?:d)?|arrest(?:ed)?|warrant|legal action|criminal case|penalt(?:y|ies)|account will close|lose access|disconnect(?:ed|ion)?|deactivat(?:e|ed|ion)|permanently (?:closed|blocked)|money laundering|narcotics|illegal parcel|fir (?:has been|will be) (?:registered|filed)|kyc (?:has |is |was )?(?:expired|pending|incomplete|not updated|invalid))\b/i,
  },
  {
    id: "authority",
    label: "Authority impersonation cues",
    weight: 13,
    explanation:
      "Invoking an institution or official role is not proof that the sender represents it.",
    pattern:
      /\b(?:your bank|bank security|government|police|tax department|income tax|court|customs|immigration|official notice|support team|account security|cbi|trai|rbi|enforcement directorate|narcotics (?:control )?bureau|cyber ?crime|telecom (?:department|authority)|courier (?:company|service)|fedex|dhl|dtdc|blue ?dart)\b/i,
  },
  {
    id: "emotional",
    label: "Emotional pressure",
    weight: 14,
    explanation:
      "A sudden emergency or personal appeal can make careful verification feel difficult.",
    pattern:
      /\b(?:help me|emergency|stranded|please don't tell|don't tell anyone|family member|loved one|in trouble|need you now)\b/i,
  },
  {
    id: "financial",
    label: "Financial pressure",
    weight: 18,
    explanation: "Requests to send money or pay a fee deserve independent verification first.",
    pattern:
      /\b(?:transfer|send|pay|payment|wire|gift card|crypto(?:currency)?|upfront fee|processing fee|deposit|bank details|money|upi|paytm|phonepe|google pay|gpay|neft|imps|rtgs|safe account|secure account|registration fee|clearance fee|customs duty|verification amount)\b/i,
  },
  {
    id: "links",
    label: "Link or website prompt",
    weight: 16,
    explanation: "A link in an unexpected message can lead to a lookalike or unsafe website.",
    pattern: /(?:https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|co|io|info|xyz|top)\b)/i,
  },
  {
    id: "credentials",
    label: "Sensitive information request",
    weight: 24,
    explanation:
      "One-time codes, passwords, and PINs should never be shared with a caller or message sender.",
    pattern:
      /\b(?:otp|one[- ]time (?:code|password)|verification code|password|passcode|pin|mpin|m-pin|cvv|security code|login code|recovery code|aadhaar (?:number|card|otp)|pan (?:number|card)|card number)\b/i,
  },
  {
    id: "offer",
    label: "Unusually attractive offer",
    weight: 16,
    explanation:
      "Guaranteed returns, unusually high pay, or effortless rewards can be used to attract a quick response.",
    pattern:
      /\b(?:guaranteed (?:profit|returns?|income)|earn (?:\$|rs\.?\s?|₹\s?|inr\s?)?\d+[\d,]* (?:a|per) (?:day|week|month)|risk[- ]free|free prize|you(?:'|’)ve won|lottery|lucky draw|high[- ]paying job|no experience required|work from home|part[- ]time job|task[- ]based (?:job|work)|like and earn)\b/i,
  },
];

function firstMatch(message: string, pattern: RegExp): string | undefined {
  return message.match(pattern)?.[0];
}

function getObjective(findings: TechniqueFinding[]): string {
  const ids = new Set(findings.map((finding) => finding.id));
  if (ids.has("credentials")) return "Possible credential or account takeover attempt";
  if (ids.has("financial")) return "Possible payment or financial fraud attempt";
  if (ids.has("links")) return "Possible redirection to an unsafe or impersonating website";
  if (ids.has("offer")) return "Possible advance-fee or misleading offer";
  if (ids.has("authority")) return "Possible impersonation intended to prompt a response";
  return "No clear objective can be inferred from these text cues";
}

function getRecommendations(findings: TechniqueFinding[]): string[] {
  const ids = new Set(findings.map((finding) => finding.id));
  const actions: string[] = [];
  if (ids.has("links"))
    actions.push(
      "Do not open the link; visit the organization’s official site using a known address instead.",
    );
  if (ids.has("credentials"))
    actions.push(
      "Never share an OTP, password, PIN, or recovery code with anyone who contacts you.",
    );
  if (ids.has("financial"))
    actions.push(
      "Pause any payment and independently confirm the request with the person or organization.",
    );
  if (ids.has("authority"))
    actions.push("Contact the organization through a phone number or app you already trust.");
  if (ids.has("urgency") || ids.has("fear"))
    actions.push(
      "Take a moment before acting; real deadlines can be checked through an independent channel.",
    );
  if (actions.length === 0)
    actions.push(
      "If anything feels unexpected, verify the sender through a separate trusted channel before responding.",
    );
  actions.push(
    "If you already shared information or sent money, contact the affected organization using its official contact details.",
  );
  return actions;
}

function makeStages(findings: TechniqueFinding[]): AttackStage[] {
  const byId = new Map(findings.map((finding) => [finding.id, finding]));
  const findFirst = (...ids: TechniqueId[]) => ids.map((id) => byId.get(id)).find(Boolean);
  const stage = (
    id: string,
    title: string,
    possibleExplanation: string,
    technique: string,
    warning: string,
    finding?: TechniqueFinding,
  ): AttackStage => ({
    id,
    title,
    explanation: finding
      ? `${possibleExplanation} The message contains a cue consistent with this step.`
      : `${possibleExplanation} This step is not established by the text provided.`,
    technique: finding?.label ?? technique,
    evidence: finding?.evidence ?? "No supporting phrase detected",
    warning,
    status: finding ? "suspected" : id === "contact" ? "possible" : "unsupported",
  });

  return [
    stage(
      "contact",
      "Initial contact",
      "An unsolicited message may open a conversation.",
      "Unsolicited contact",
      "Unexpected contact is a reason to verify independently.",
      findFirst("authority", "emotional"),
    ),
    stage(
      "trust",
      "Trust establishment",
      "A sender may try to appear familiar or official.",
      "Authority or familiarity cue",
      "Names, logos, and official-sounding language can be copied.",
      findFirst("authority"),
    ),
    stage(
      "pressure",
      "Psychological manipulation",
      "The wording may create fear, urgency, or emotional pressure.",
      "Pressure cues",
      "Pause when a message tries to hurry or frighten you.",
      findFirst("urgency", "fear", "emotional"),
    ),
    stage(
      "action",
      "Action pressure",
      "A message may push the recipient toward a specific immediate action.",
      "Action request",
      "Avoid clicking, paying, or replying until the request is checked.",
      findFirst("urgency", "financial", "links", "credentials"),
    ),
    stage(
      "extraction",
      "Information or money extraction",
      "The sender may be seeking information, account access, or money.",
      "Extraction request",
      "Do not share secrets or send funds based only on a message.",
      findFirst("credentials", "financial", "links"),
    ),
  ];
}

export function analyzeMessage(message: string, now = new Date()): ScamAnalysis {
  const normalizedMessage = message.trim().slice(0, 5000);
  const findings = rules.flatMap((rule) => {
    const evidence = firstMatch(normalizedMessage, rule.pattern);
    return evidence
      ? [{ id: rule.id, label: rule.label, explanation: rule.explanation, evidence }]
      : [];
  });
  const score = Math.min(
    100,
    6 +
      findings.reduce((total, finding) => {
        const rule = rules.find((candidate) => candidate.id === finding.id);
        return total + (rule?.weight ?? 0);
      }, 0),
  );
  const risk: RiskLevel = score >= 65 ? "High" : score >= 30 ? "Medium" : "Low";
  const objective = getObjective(findings);
  const explanation = findings.length
    ? `This heuristic review found ${findings.length} text cue${findings.length === 1 ? "" : "s"} that can appear in social-engineering messages. The cues suggest ${objective.toLowerCase()}. They do not prove who sent the message or what they intended.`
    : "No common warning phrases were detected in this text. Automated checks can miss scams, so a low score does not prove that the message or sender is safe.";

  return {
    message: normalizedMessage,
    risk,
    score,
    findings,
    objective,
    recommendations: getRecommendations(findings),
    explanation,
    stages: makeStages(findings),
    analyzedAt: now.toISOString(),
  };
}
