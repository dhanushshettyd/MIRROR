import { describe, expect, it } from "vitest";
import { analyzeMessage } from "../lib/scam-analysis";

const ids = (message: string) => analyzeMessage(message).findings.map((f) => f.id);

describe("India-specific scam cues (extended)", () => {
  it("flags KYC expiry plus SIM disconnection with OTP request", () => {
    const found = ids(
      "Dear customer, your KYC has expired. Your SIM will be disconnected in 2 hours. Share the OTP sent to your phone to update immediately.",
    );
    expect(found).toEqual(expect.arrayContaining(["fear", "urgency", "credentials"]));
  });

  it("flags a digital arrest style threat with a safe-account transfer", () => {
    const found = ids(
      "This is CBI. You are under digital arrest. Transfer money to the RBI safe account immediately.",
    );
    expect(found).toEqual(expect.arrayContaining(["authority", "fear", "financial", "urgency"]));
  });

  it("flags a fake courier and customs fee message", () => {
    const found = ids(
      "Your DTDC parcel is held at customs. Pay the clearance fee via UPI today only.",
    );
    expect(found).toEqual(expect.arrayContaining(["authority", "financial", "urgency"]));
  });

  it("flags a task-based job offer", () => {
    expect(ids("Work from home, earn Rs 5000 per day. No experience required.")).toContain("offer");
  });

  it("flags requests for MPIN or Aadhaar details", () => {
    expect(ids("Please send your MPIN and Aadhaar number to confirm.")).toContain("credentials");
  });

  it("does not claim certainty or safety for an ordinary message", () => {
    const result = analyzeMessage("Lunch at 1 pm tomorrow? Let me know.");
    expect(result.findings).toHaveLength(0);
    expect(result.explanation).toMatch(/does not prove/i);
  });
});
