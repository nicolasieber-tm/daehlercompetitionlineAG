import { describe, expect, it, vi } from "vitest";

// lib/inquiry/abuse.ts importiert lib/db/client (wirft ohne DATABASE_URL);
// isHoneypotFilled braucht die DB nicht.
vi.mock("@/lib/db/client", () => ({ sql: vi.fn() }));

const { isHoneypotFilled, HONEYPOT_FIELD } = await import("@/lib/inquiry/abuse");

describe("isHoneypotFilled", () => {
  it("leeres oder fehlendes Feld: Mensch", () => {
    expect(isHoneypotFilled({})).toBe(false);
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: "" })).toBe(false);
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: "   " })).toBe(false);
    expect(isHoneypotFilled(null)).toBe(false);
  });
  it("befülltes Feld: Bot", () => {
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: "https://spam.example" })).toBe(true);
  });
});
