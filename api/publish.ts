import type { VercelRequest, VercelResponse } from "@vercel/node";
import crypto from "crypto";

function verifyToken(token: string): boolean {
  const adminPw = process.env.ADMIN_PASSWORD;
  if (!adminPw) return false;
  const secret = process.env.TOKEN_SECRET ?? adminPw;
  const expected = crypto
    .createHmac("sha256", secret)
    .update("admin-session")
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(token) as unknown as Uint8Array,
      Buffer.from(expected) as unknown as Uint8Array,
    );
  } catch {
    return false;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const authHeader = (req.headers.authorization ?? "") as string;
  const token = authHeader.replace(/^Bearer\s+/i, "");

  if (!verifyToken(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const binId = process.env.JSONBIN_ID;
  const masterKey = process.env.JSONBIN_KEY;

  if (!binId || !masterKey) {
    return res.status(500).json({ error: "Server not configured" });
  }

  try {
    const upstream = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": masterKey,
      },
      body: JSON.stringify(req.body),
    });
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: "Upstream error" });
    }
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: "Publish failed" });
  }
}
