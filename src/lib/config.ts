export type LegalOperator = {
  name: string;
  registration: string;
  privacyContact: string;
  complete: boolean;
};

export function getSiteUrl(): string {
  return process.env.SITE_URL || "https://legalita.ru";
}

export function isProduction(): boolean {
  return process.env.SITE_ENV === "production";
}

export function getLegalOperator(): LegalOperator {
  const name = process.env.LEGAL_OPERATOR_NAME?.trim() || "[указать оператора персональных данных]";
  const registration =
    process.env.LEGAL_OPERATOR_REGISTRATION?.trim() || "[указать ИНН/ОГРН или иные реквизиты]";
  const privacyContact = process.env.PRIVACY_CONTACT?.trim() || "legalita@yandex.ru";

  return {
    name,
    registration,
    privacyContact,
    complete: !name.startsWith("[") && !registration.startsWith("[") && Boolean(privacyContact),
  };
}

export function getRateLimitSecret(): string {
  const secret = process.env.RATE_LIMIT_SECRET?.trim();
  if (secret && secret.length >= 32) return secret;
  if (isProduction()) throw new Error("RATE_LIMIT_SECRET must contain at least 32 characters in production");
  return "development-only-rate-limit-secret";
}
