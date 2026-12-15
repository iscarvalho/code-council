import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

export type AccessResult = { ok: true } | { ok: false; status: 401 | 503; error: string };

/**
 * Decides whether a request may start a run, which spends API credits.
 *
 * - With a token configured, the request must send `Authorization: Bearer <token>`.
 * - Without one, runs are open in development and closed in production, so a
 *   deployment that forgot the variable fails safe instead of exposing the keys.
 */
export function checkRunAccess(
  authorization: string | null,
  token: string | undefined,
  isProduction: boolean,
): AccessResult {
  if (!token) {
    return isProduction
      ? { ok: false, status: 503, error: "Runs are disabled: RUN_ACCESS_TOKEN is not set on the server." }
      : { ok: true };
  }

  const sent = /^Bearer\s+(.+)$/i.exec(authorization?.trim() ?? "")?.[1]?.trim();
  if (!sent || !safeEqual(sent, token)) {
    return { ok: false, status: 401, error: "Access token is missing or wrong." };
  }
  return { ok: true };
}

/** Constant-time comparison; hashing first makes both sides the same length. */
function safeEqual(a: string, b: string): boolean {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

/** Whether the UI should ask for a token. */
export function isRunTokenRequired(token: string | undefined, isProduction: boolean): boolean {
  return Boolean(token) || isProduction;
}
