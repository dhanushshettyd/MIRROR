import { describe, expect, it } from "vitest";

import { analyzeMessage } from "@/lib/scam-analysis";

const FIXED_DATE = new Date("2026-01-01T00:00:00.000Z");

const ids = (message: string) =>
  analyzeMessage(message, FIXED_DATE).findings.map((finding) => finding.id);

describe("India-focused scam cues", () => {
  it("flags a KYC-expiry message that asks for Aadhaar and PAN details", () => {
    const result = analyzeMessage(
      "Your KYC expired. Update your Aadhaar and PAN card at www.example.com",
      FIXED_DATE,
    );

    expect(result.findings.map((finding) => finding.id)).toEqual(
      expect.arrayContaining(["fear", "credentials", "links"]),
    );
    expect(result.objective).toContain("credential or account takeover");
  });

  it("flags a digital-arrest call that impersonates agencies and demands a transfer", () => {
    const result = analyzeMessage(
      "CBI officer here: you are under digital arrest. Transfer money to the RBI safe account immediately.",
      FIXED_DATE,
    );

    expect(result.findings.map((finding) => finding.id)).toEqual(
      expect.arrayContaining(["authority", "fear", "financial", "urgency"]),
    );
    expect(result.risk).toBe("High");
  });

  it("flags a UPI collect request as a payment risk", () => {
    expect(ids("Please accept the UPI collect request on PhonePe to receive your prize")).toContain(
      "financial",
    );
  });

  it("flags a task-based part-time job offer", () => {
    const found = ids("Part-time job: like and earn daily. Pay a small registration fee to start.");

    expect(found).toEqual(expect.arrayContaining(["offer", "financial"]));
  });

  it("flags a utility-disconnection threat", () => {
    expect(ids("Your electricity will be disconnected tonight")).toContain("fear");
  });

  it("does not flag an ordinary everyday message", () => {
    expect(ids("Lunch at the market tomorrow?")).toHaveLength(0);
  });
});
