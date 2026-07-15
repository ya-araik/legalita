import { NextResponse } from "next/server";
import { getLegalOperator, isProduction } from "@/lib/config";
import { databaseReady } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  try {
    const database = databaseReady();
    const legalConfiguration = !isProduction() || getLegalOperator().complete;
    const ok = database && legalConfiguration;
    return NextResponse.json(
      { ok, database, legalConfiguration },
      {
        status: ok ? 200 : 503,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow, nosnippet",
        },
      },
    );
  } catch (error) {
    console.error("Health check failed", error);
    return NextResponse.json(
      { ok: false, database: false, legalConfiguration: false },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
    );
  }
}
