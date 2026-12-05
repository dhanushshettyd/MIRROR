import { describe, expect, it } from "vitest";

import { analyzeMessage } from "@/lib/scam-analysis";

const FIXED_DATE = new Date("2026-01-01T00:00:00.000Z");

const ids = (message: string) =>
  analyzeMessage(message, FIXED_DATE).findings.map((finding) => finding.id);

describe("analyzer edge cases", () => {
  it("handles empty input without errors and without claiming safety", () => {
    const result = analyzeMessage("", FIXED_DATE);

    expect(result.message).toBe("");
    expect(result.findings).toHaveLength(0);
    expect(result.risk).toBe("Low");
    expect(result.explanation).toContain("does not prove");
  });

  it("trims whitespace-only input to an empty message", () => {
    const result = analyzeMessage("   \n\t  ", FIXED_DATE);

    expect(result.message).toBe("");
    expect(result.findings).toHaveLength(0);
  });

  it("is deterministic: identical input and date give identical output", () => {
    const text = "Urgent: share your OTP at https://example.invalid";

    expect(analyzeMessage(text, FIXED_DATE)).toEqual(analyzeMessage(text, FIXED_DATE));
  });

  it("records the supplied analysis time", () => {
    expect(analyzeMessage("hello", FIXED_DATE).analyzedAt).toBe("2026-01-01T00:00:00.000Z");
  });

  it("matches cues regardless of letter case", () => {
    expect(ids("URGENT: SHARE YOUR OTP")).toEqual(
      expect.arrayContaining(["urgency", "credentials"]),
    );
  });

  it("never lets the score exceed 100, even when every cue is present", () => {
    const result = analyzeMessage(
      "Urgent: act now or your account will be suspended. Your bank security team needs payment by gift card and your OTP at https://example.invalid. Guaranteed returns, risk-free. Help me, this is an emergency.",
      FIXED_DATE,
    );

    expect(result.score).toBe(100);
    expect(result.risk).toBe("High");
    expect(result.findings).toHaveLength(8);
  });
});

describe("analyzer detection and objectives", () => {
  it("treats a request for a PIN as a credential-takeover objective", () => {
    const result = analyzeMessage("What is your PIN?", FIXED_DATE);

    expect(result.findings.map((finding) => finding.id)).toEqual(["credentials"]);
    expect(result.objective).toContain("credential or account takeover");
    expect(result.risk).toBe("Medium");
  });

  it("recognizes an advance-fee style offer as payment fraud", () => {
    const result = analyzeMessage(
      "You've won a free prize! Send a processing fee to claim it.",
      FIXED_DATE,
    );

    expect(result.findings.map((finding) => finding.id)).toEqual(
      expect.arrayContaining(["offer", "financial"]),
    );
    expect(result.objective).toContain("payment or financial fraud");
    expect(result.risk).toBe("Medium");
  });

  it("flags a bare link as a redirection cue", () => {
    const result = analyzeMessage("Check the schedule at www.example.com", FIXED_DATE);

    expect(result.findings.map((finding) => finding.id)).toEqual(["links"]);
    expect(result.objective).toContain("unsafe or impersonating website");
  });

  it("only reports evidence that really appears in the message", () => {
    const text =
      "Your bank account will be suspended. Act now: share your OTP at https://example.invalid";
    const result = analyzeMessage(text, FIXED_DATE);

    expect(result.findings.length).toBeGreaterThan(0);
    for (const finding of result.findings) {
      expect(text.toLowerCase()).toContain(finding.evidence.toLowerCase());
    }
  });
});

describe("attack reconstruction and recommendations", () => {
  it("always returns the five attack stages", () => {
    expect(analyzeMessage("hello", FIXED_DATE).stages.map((stage) => stage.id)).toEqual([
      "contact",
      "trust",
      "pressure",
      "action",
      "extraction",
    ]);
  });

  it("links an extraction stage to real evidence when a cue is present", () => {
    const extraction = analyzeMessage(
      "Share your OTP at https://example.invalid",
      FIXED_DATE,
    ).stages.find((stage) => stage.id === "extraction");

    expect(extraction?.status).toBe("suspected");
    expect(extraction?.evidence.toLowerCase()).toBe("otp");
  });

  it("does not claim stages that the text does not support", () => {
    const stages = analyzeMessage("Hello, are we still meeting tomorrow?", FIXED_DATE).stages;

    expect(stages.find((stage) => stage.id === "extraction")?.status).toBe("unsupported");
    expect(stages.find((stage) => stage.id === "contact")?.status).toBe("possible");
  });

  it("always ends with advice to use official contact details", () => {
    for (const text of ["hello", "Share your OTP now"]) {
      const { recommendations } = analyzeMessage(text, FIXED_DATE);

      expect(recommendations.length).toBeGreaterThanOrEqual(2);
      expect(recommendations[recommendations.length - 1]).toContain("official contact details");
    }
  });
});
