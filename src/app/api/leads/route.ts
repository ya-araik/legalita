import { NextRequest, NextResponse } from "next/server";
import { getLegalOperator, getSiteUrl, isProduction } from "@/lib/config";
import { consumeRateLimit, insertLead } from "@/lib/db";
import { formWasFilledTooFast, leadRequestSchema } from "@/lib/lead-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientIp(request: NextRequest): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")?.trim()
    || "unknown";
}

function originAllowed(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return !isProduction();
  try {
    const originUrl = new URL(origin);
    const configured = new URL(getSiteUrl());
    if (originUrl.host === configured.host && originUrl.protocol === configured.protocol) return true;
    if (!isProduction()) {
      const host = request.headers.get("host");
      return originUrl.host === host || ["localhost", "127.0.0.1"].includes(originUrl.hostname);
    }
    return false;
  } catch {
    return false;
  }
}

function json(body: object, status: number, extraHeaders: HeadersInit = {}) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, nosnippet",
      ...extraHeaders,
    },
  });
}

export async function POST(request: NextRequest) {
  if (isProduction() && !getLegalOperator().complete) {
    return json({ ok: false, message: "Приём заявок временно недоступен" }, 503);
  }
  if (!originAllowed(request)) return json({ ok: false, message: "Запрос отклонён" }, 403);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, message: "Некорректный формат данных" }, 400);
  }

  const parsed = leadRequestSchema.safeParse(raw);
  if (!parsed.success) return json({ ok: false, message: "Проверьте заполнение полей" }, 400);

  if (parsed.data.website) return json({ ok: true }, 201);
  if (formWasFilledTooFast(parsed.data.startedAt)) {
    return json({ ok: false, message: "Отправьте форму ещё раз" }, 400);
  }

  const limit = consumeRateLimit(clientIp(request));
  if (!limit.allowed) {
    return json({ ok: false, message: "Слишком много попыток. Попробуйте позже" }, 429, {
      "Retry-After": String(limit.retryAfter),
    });
  }

  try {
    insertLead({
      name: parsed.data.name,
      phone: parsed.data.phone,
      comment: parsed.data.comment || undefined,
      consentPolicyVersion: parsed.data.consentPolicyVersion,
      sourcePath: parsed.data.sourcePath,
      referrer: parsed.data.referrer || undefined,
      utm: parsed.data.utm,
    });
    return json({ ok: true }, 201);
  } catch (error) {
    console.error("Lead persistence failed", error);
    return json({ ok: false, message: "Не удалось сохранить заявку. Позвоните нам" }, 500);
  }
}
