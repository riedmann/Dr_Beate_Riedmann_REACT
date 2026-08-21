import type { VercelRequest, VercelResponse } from "@vercel/node";
import crypto from "crypto";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { password } = req.body as { password?: string };
  const expected = process.env.ADMIN_PASSWORD;

  if (!password || !expected || password !== expected) {
    return res.status(401).json({ ok: false });
  }

  const secret = process.env.TOKEN_SECRET ?? expected;
  const token = crypto
    .createHmac("sha256", secret)
    .update("admin-session")
    .digest("hex");

  return res.status(200).json({ ok: true, token });
}
