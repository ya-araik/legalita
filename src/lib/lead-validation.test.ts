import { describe, expect, it } from "vitest";
import { CONSENT_POLICY_VERSION } from "./constants";
import { formWasFilledTooFast, leadRequestSchema } from "./lead-validation";

const valid = {
  name: "Иван",
  phone: "+7 999 000-00-00",
  comment: "Нужна консультация",
  consent: true,
  consentPolicyVersion: CONSENT_POLICY_VERSION,
  sourcePath: "/",
  website: "",
  startedAt: 1_000,
};

describe("lead validation", () => {
  it("accepts a valid lead", () => {
    expect(leadRequestSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects missing consent and malformed phone", () => {
    expect(leadRequestSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(leadRequestSchema.safeParse({ ...valid, phone: "call me" }).success).toBe(false);
  });

  it("detects a form submitted too quickly", () => {
    expect(formWasFilledTooFast(9_000, 10_000)).toBe(true);
    expect(formWasFilledTooFast(7_000, 10_000)).toBe(false);
  });
});
