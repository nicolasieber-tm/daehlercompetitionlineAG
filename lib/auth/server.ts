// Admin-Login über better-auth (siehe docs/umbau-railway.md, Abschnitt
// "Login", Phase E2, und AUFGABE "Admin-Datenzugriff, Login und Fotos").
// E-Mail/Passwort, Sessions in Postgres (eigene
// Tabellen user/session/account/verification, Migration
// db/migrations/0002_auth.sql, per `npx @better-auth/cli generate` erzeugt).
//
// Eigener Pool statt lib/db/client.ts' `sql` (postgres.js): better-auth
// erwartet einen node-postgres-kompatiblen Pool (siehe
// node_modules/@better-auth/core/dist/types/database.d.mts, `database?:
// PostgresPool | ...`), keinen postgres.js-Client. Ein zusätzlicher,
// kleiner Pool (max 5, wie lib/db/client.ts) ist unproblematisch: better-
// auth nutzt ihn ausschliesslich für seine eigenen Tabellen.
import { Pool } from "pg";
import { betterAuth } from "better-auth";
import { createAuthMiddleware, APIError } from "better-auth/api";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`lib/auth/server.ts: ${name} ist nicht gesetzt. Siehe docs/db.md.`);
  }
  return value;
}

const MIN_SECRET_LENGTH = 32;

/**
 * Sicherheitsprüfung (11.12.2026): in production zusätzlich
 * - BETTER_AUTH_SECRET mit mindestens 32 Zeichen (better-auth selbst warnt bei
 *   kürzeren Secrets nur im Log, siehe node_modules/better-auth/dist/context/
 *   create-context.mjs; docs/deploy-railway.md erzeugt es mit
 *   `openssl rand -hex 32`, also 64 Zeichen),
 * - BETTER_AUTH_URL gesetzt: ohne sie leitet better-auth Basis-URL und
 *   trustedOrigins aus dem eingehenden Request ab, die Origin-Prüfung hätte
 *   dann keinen festen Bezugspunkt mehr.
 * Lokal und in Tests bleibt beides optional bzw. nur gewarnt.
 */
function resolveAuthEnv(): { secret: string; baseURL: string | undefined } {
  const secret = requireEnv("BETTER_AUTH_SECRET");
  const baseURL = process.env.BETTER_AUTH_URL || undefined;
  if (process.env.NODE_ENV === "production") {
    if (secret.length < MIN_SECRET_LENGTH) {
      throw new Error(
        `lib/auth/server.ts: BETTER_AUTH_SECRET ist zu kurz (mindestens ${MIN_SECRET_LENGTH} Zeichen, z. B. openssl rand -hex 32). Siehe docs/deploy-railway.md.`,
      );
    }
    if (!baseURL) {
      throw new Error("lib/auth/server.ts: BETTER_AUTH_URL ist in production Pflicht (die öffentliche App-URL). Siehe docs/deploy-railway.md.");
    }
  }
  return { secret, baseURL };
}

const authEnv = resolveAuthEnv();

// globalThis-Guard wie lib/db/client.ts: verhindert einen weiteren Pool pro
// Hot-Reload im Next.js-Dev-Server.
declare global {
  var __daehlerAuthPool: Pool | undefined;
}

function createAuthPool(): Pool {
  // SSL wie lib/db/client.ts über PGSSLMODE (Befund db-1).
  return new Pool({
    connectionString: requireEnv("DATABASE_URL"),
    ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : undefined,
  });
}

const authPool = globalThis.__daehlerAuthPool ?? createAuthPool();
if (process.env.NODE_ENV !== "production") {
  globalThis.__daehlerAuthPool = authPool;
}

/**
 * Sign-up ist von aussen (über die HTTP-Route /api/auth/sign-up/email)
 * deaktiviert, die zwei Admin-Konten entstehen ausschliesslich über
 * scripts/create-admin-users.ts (auth.api.signUpEmail(), serverseitiger
 * Aufruf ohne eingehenden Request). `disableSignUp` selbst würde auch
 * diesen internen Aufruf blockieren (die Prüfung in better-auth sitzt in
 * der Route selbst, nicht nur am HTTP-Rand, siehe
 * node_modules/better-auth/dist/api/routes/sign-up.mjs) - stattdessen ein
 * before-Hook, der nur Aufrufe mit einem echten eingehenden Request
 * blockiert (ctx.request ist nur gesetzt, wenn better-auth über
 * auth.handler(request) aufgerufen wurde, also über die Route; ein interner
 * Aufruf wie auth.api.signUpEmail({ body }) ganz ohne Request-Objekt kommt
 * hier nie mit ctx.request an).
 */
function blockPublicSignUp() {
  return createAuthMiddleware(async (ctx) => {
    if (ctx.path === "/sign-up/email" && ctx.request) {
      throw new APIError("FORBIDDEN", {
        message: "Registrierung ist deaktiviert. Admin-Konten werden intern angelegt.",
      });
    }
  });
}

export const auth = betterAuth({
  database: authPool,
  secret: authEnv.secret,
  baseURL: authEnv.baseURL,
  trustedOrigins: authEnv.baseURL ? [authEnv.baseURL] : undefined,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
  },
  session: {
    // 7 Tage (siehe AUFGABE).
    expiresIn: 60 * 60 * 24 * 7,
  },
  rateLimit: {
    enabled: true,
  },
  hooks: {
    before: blockPublicSignUp(),
  },
});

export type Session = typeof auth.$Infer.Session;

/** Schliesst den better-auth-Pool. Für Skripte (scripts/create-admin-users.ts),
 * die nach getaner Arbeit beenden sollen, statt auf den Idle-Timeout von
 * pg.Pool zu warten (siehe lib/db/client.ts closeDb() für dasselbe Muster). */
export async function closeAuthPool(): Promise<void> {
  await authPool.end();
}
