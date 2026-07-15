import { z } from "zod";
import { CONSENT_POLICY_VERSION } from "./constants";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const leadRequestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(32).regex(/^[+\d\s()\-]+$/),
  comment: optionalText(2000),
  consent: z.literal(true),
  consentPolicyVersion: z.literal(CONSENT_POLICY_VERSION),
  sourcePath: z.string().trim().startsWith("/").max(300),
  referrer: optionalText(500),
  website: optionalText(200),
  startedAt: z.number().int().positive(),
  utm: z.object({
    source: optionalText(150),
    medium: optionalText(150),
    campaign: optionalText(200),
    term: optionalText(200),
    content: optionalText(200),
  }).optional(),
});

export type LeadRequest = z.infer<typeof leadRequestSchema>;

export function formWasFilledTooFast(startedAt: number, now = Date.now()): boolean {
  return now - startedAt < 2500 || startedAt > now;
}
