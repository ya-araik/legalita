import { accessSync, constants } from "node:fs";

const requiredProduction = [
  "LEGAL_OPERATOR_NAME",
  "LEGAL_OPERATOR_REGISTRATION",
  "PRIVACY_CONTACT",
  "RATE_LIMIT_SECRET",
];
const errors = [];

if ((process.env.SITE_URL || "https://legalita.ru") !== "https://legalita.ru") {
  errors.push("SITE_URL must be https://legalita.ru");
}
if (process.env.SITE_ENV !== "production") {
  errors.push("SITE_ENV must be production for a release check");
}
for (const name of requiredProduction) {
  if (!process.env[name]?.trim()) errors.push(`${name} is required`);
}
if ((process.env.RATE_LIMIT_SECRET || "").length < 32) {
  errors.push("RATE_LIMIT_SECRET must contain at least 32 characters");
}
if (process.env.SEO_BASELINE_APPROVED !== "true") {
  errors.push("SEO_BASELINE_APPROVED=true is required after reviewing search exports or explicitly accepting the documented risk");
}
for (const file of [
  "docs/seo-migration.md",
  "docs/media-manifest.json",
  "public/images/tild6162-3735-4635-b934-356365306434__slider.jpg",
]) {
  try { accessSync(file, constants.R_OK); } catch { errors.push(`${file} is missing or unreadable`); }
}

if (errors.length) {
  console.error(`Release check failed:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("Release configuration is complete.");
