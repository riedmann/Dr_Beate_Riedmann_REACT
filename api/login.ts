import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createSessionToken, passwordMatches } from "./_auth.js";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function clientKey(req: VercelRequest): string {
  const forwarded = req.headers["x-forwarded-for"];
  return (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0].trim() ?? "unknown";
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { password } = req.body as { password?: string };
  const expected = process.env.ADMIN_PASSWORD;
  const key = clientKey(req);
  const now = Date.now();
  for (const [storedKey, storedAttempt] of failedAttempts) {
    if (storedAttempt.resetAt <= now) failedAttempts.delete(storedKey);
  }
  if (failedAttempts.size > 10_000) failedAttempts.clear();
  const attempt = failedAttempts.get(key);
  if (attempt && attempt.resetAt > now && attempt.count >= MAX_ATTEMPTS) {
    res.setHeader("Retry-After", Math.ceil((attempt.resetAt - now) / 1000));
    return res.status(429).json({ ok: false });
  }

  if (!password || !expected || !passwordMatches(password, expected)) {
    const next = attempt && attempt.resetAt > now ? attempt : { count: 0, resetAt: now + WINDOW_MS };
    failedAttempts.set(key, { ...next, count: next.count + 1 });
    return res.status(401).json({ ok: false });
  }

  failedAttempts.delete(key);
  const token = createSessionToken();
  if (!token) return res.status(500).json({ ok: false });

  return res.status(200).json({ ok: true, token });
}
