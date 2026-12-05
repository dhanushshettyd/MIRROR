import { describe, expect, it } from "vitest";

import { analyzeMessage } from "@/lib/scam-analysis";

describe("local message analysis", () => {
  it("flags pressure, credential, and link cues as high risk without treating the score as certainty", () => {
    const result = analyzeMessage(
      "Your bank account will be suspended. Act now: share your OTP at https://example.invalid",
      new Date("2026-01-01T00:00:00.000Z"),
    );

    expect(result.risk).toBe("High");
    expect(result.score).toBeGreaterThanOrEqual(65);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.findings.map((finding) => finding.id)).toEqual(
      expect.arrayContaining(["fear", "authority", "urgency", "credentials", "links"]),
    );
    expect(result.recommendations.some((action) => action.includes("Never share an OTP"))).toBe(
      true,
    );
    expect(result.explanation).toContain("do not prove");
  });

  it("does not claim that a message with no matched cues is safe", () => {
    const result = analyzeMessage("Hello, are we still meeting tomorrow?");

    expect(result.risk).toBe("Low");
    expect(result.findings).toHaveLength(0);
    expect(result.explanation).toContain("does not prove");
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it("limits analyzed text to 5,000 characters", () => {
    const result = analyzeMessage("a".repeat(5_100));

    expect(result.message).toHaveLength(5_000);
  });
});
