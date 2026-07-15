import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  cleanupExpiredData,
  closeDatabaseForTests,
  consumeRateLimit,
  getDatabase,
  insertLead,
} from "./db";

let directory = "";

beforeEach(() => {
  directory = mkdtempSync(path.join(tmpdir(), "legalita-db-"));
  process.env.SQLITE_PATH = path.join(directory, "nested", "legalita.db");
  process.env.RATE_LIMIT_SECRET = "test-secret-with-at-least-thirty-two-characters";
  process.env.SITE_ENV = "staging";
});

afterEach(() => {
  closeDatabaseForTests();
  rmSync(directory, { recursive: true, force: true });
});

describe("SQLite persistence", () => {
  it("creates a missing directory and database and stores a lead", () => {
    const id = insertLead({
      name: "Анна",
      phone: "+7 999 111-22-33",
      consentPolicyVersion: "2026-07-15",
      sourcePath: "/",
    });
    expect(id).toBe(1);
    const count = getDatabase().prepare("SELECT COUNT(*) AS count FROM leads").get() as { count: number };
    expect(count.count).toBe(1);
  });

  it("removes leads older than twelve months", () => {
    const oldDate = new Date("2024-01-01T00:00:00.000Z");
    insertLead({ name: "Old", phone: "+79990000000", consentPolicyVersion: "v", sourcePath: "/" }, oldDate);
    cleanupExpiredData(getDatabase(), new Date("2026-01-10T00:00:00.000Z").getTime());
    const count = getDatabase().prepare("SELECT COUNT(*) AS count FROM leads").get() as { count: number };
    expect(count.count).toBe(0);
  });

  it("allows five hourly attempts and rejects the sixth", () => {
    const now = Date.now();
    for (let index = 0; index < 5; index += 1) {
      expect(consumeRateLimit("192.0.2.1", now + index).allowed).toBe(true);
    }
    expect(consumeRateLimit("192.0.2.1", now + 10).allowed).toBe(false);
  });
});
