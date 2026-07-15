import { createHmac } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { getRateLimitSecret } from "./config";

const TWELVE_MONTHS_MS = 365 * 24 * 60 * 60 * 1000;
const RATE_LIMIT_TTL_MS = 24 * 60 * 60 * 1000;

export type LeadRecord = {
  name: string;
  phone: string;
  comment?: string;
  consentPolicyVersion: string;
  sourcePath: string;
  referrer?: string;
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
    term?: string;
    content?: string;
  };
};

declare global {
  var __legalitaDb: Database.Database | undefined;
}

function databasePath(): string {
  return process.env.SQLITE_PATH || path.join(process.cwd(), "data", "legalita.db");
}

function initialize(db: Database.Database): void {
  db.pragma("journal_mode = WAL");
  db.pragma("busy_timeout = 5000");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      created_at_unix INTEGER NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      comment TEXT,
      consent_policy_version TEXT NOT NULL,
      source_path TEXT NOT NULL,
      referrer TEXT,
      utm_source TEXT,
      utm_medium TEXT,
      utm_campaign TEXT,
      utm_term TEXT,
      utm_content TEXT,
      status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'in_progress', 'closed'))
    );
    CREATE INDEX IF NOT EXISTS idx_leads_created_at_unix ON leads(created_at_unix);
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);

    CREATE TABLE IF NOT EXISTS rate_limit_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key_hash TEXT NOT NULL,
      created_at_unix INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_rate_limit_key_time ON rate_limit_attempts(key_hash, created_at_unix);
  `);
  cleanupExpiredData(db);
}

export function getDatabase(): Database.Database {
  if (globalThis.__legalitaDb) return globalThis.__legalitaDb;
  const file = databasePath();
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  initialize(db);
  globalThis.__legalitaDb = db;
  return db;
}

export function cleanupExpiredData(db = getDatabase(), now = Date.now()): void {
  const cleanup = db.transaction(() => {
    db.prepare("DELETE FROM leads WHERE created_at_unix < ?").run(now - TWELVE_MONTHS_MS);
    db.prepare("DELETE FROM rate_limit_attempts WHERE created_at_unix < ?").run(now - RATE_LIMIT_TTL_MS);
  });
  cleanup();
}

export function insertLead(lead: LeadRecord, now = new Date()): number {
  const db = getDatabase();
  cleanupExpiredData(db, now.getTime());
  const result = db.prepare(`
    INSERT INTO leads (
      created_at, created_at_unix, name, phone, comment, consent_policy_version,
      source_path, referrer, utm_source, utm_medium, utm_campaign, utm_term, utm_content
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    now.toISOString(),
    now.getTime(),
    lead.name,
    lead.phone,
    lead.comment || null,
    lead.consentPolicyVersion,
    lead.sourcePath,
    lead.referrer || null,
    lead.utm?.source || null,
    lead.utm?.medium || null,
    lead.utm?.campaign || null,
    lead.utm?.term || null,
    lead.utm?.content || null,
  );
  return Number(result.lastInsertRowid);
}

export function rateLimitKey(ip: string): string {
  return createHmac("sha256", getRateLimitSecret()).update(ip).digest("hex");
}

export function consumeRateLimit(ip: string, now = Date.now()): { allowed: boolean; retryAfter: number } {
  const db = getDatabase();
  const key = rateLimitKey(ip);
  const check = db.transaction(() => {
    db.prepare("DELETE FROM rate_limit_attempts WHERE created_at_unix < ?").run(now - RATE_LIMIT_TTL_MS);
    const hour = db.prepare(
      "SELECT COUNT(*) AS count FROM rate_limit_attempts WHERE key_hash = ? AND created_at_unix >= ?",
    ).get(key, now - 60 * 60 * 1000) as { count: number };
    const day = db.prepare(
      "SELECT COUNT(*) AS count FROM rate_limit_attempts WHERE key_hash = ? AND created_at_unix >= ?",
    ).get(key, now - RATE_LIMIT_TTL_MS) as { count: number };
    if (hour.count >= 5 || day.count >= 20) return false;
    db.prepare("INSERT INTO rate_limit_attempts (key_hash, created_at_unix) VALUES (?, ?)").run(key, now);
    return true;
  });
  const allowed = check();
  return { allowed, retryAfter: allowed ? 0 : 3600 };
}

export function databaseReady(): boolean {
  const row = getDatabase().prepare("SELECT 1 AS ok").get() as { ok: number };
  return row.ok === 1;
}

export function closeDatabaseForTests(): void {
  if (globalThis.__legalitaDb) {
    globalThis.__legalitaDb.close();
    globalThis.__legalitaDb = undefined;
  }
}
