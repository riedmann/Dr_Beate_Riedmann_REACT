import crypto from "crypto";

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

type SessionPayload = {
  exp: number;
  nonce: string;
};

function getSecret(): string | null {
  return process.env.TOKEN_SECRET ?? null;
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    crypto.timingSafeEqual(
      leftBuffer as unknown as Uint8Array,
      rightBuffer as unknown as Uint8Array,
    )
  );
}

function signature(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function passwordMatches(password: string, expected: string): boolean {
  return safeEqual(password, expected);
}

export function createSessionToken(): string | null {
  const secret = getSecret();
  if (!secret) return null;

  const payload = Buffer.from(
    JSON.stringify({
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(16).toString("base64url"),
    } satisfies SessionPayload),
  ).toString("base64url");

  return `${payload}.${signature(payload, secret)}`;
}

export function verifySessionToken(token: string): boolean {
  const secret = getSecret();
  const [payload, providedSignature, ...rest] = token.split(".");
  if (!secret || !payload || !providedSignature || rest.length > 0) return false;
  if (!safeEqual(providedSignature, signature(payload, secret))) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;
    return (
      typeof decoded.exp === "number" &&
      Number.isSafeInteger(decoded.exp) &&
      decoded.exp > Date.now() &&
      typeof decoded.nonce === "string" &&
      decoded.nonce.length >= 16
    );
  } catch {
    return false;
  }
}
