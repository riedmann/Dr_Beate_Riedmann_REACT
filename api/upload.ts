import type { VercelRequest, VercelResponse } from "@vercel/node";
import { put } from "@vercel/blob";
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

export const config = { api: { bodyParser: false } };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const authHeader = (req.headers.authorization ?? "") as string;
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!verifyToken(token))
    return res.status(401).json({ error: "Unauthorized" });

  const filename =
    (req.headers["x-filename"] as string | undefined) ?? "upload";
  const contentType =
    (req.headers["content-type"] as string | undefined) ??
    "application/octet-stream";

  const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const pathname = `images/${Date.now()}-${sanitized}`;

  try {
    const blob = await put(pathname, req, {
      access: "public",
      contentType,
    });
    return res.status(200).json({ url: blob.url });
  } catch (err) {
    console.error("Blob upload error:", err);
    return res.status(500).json({ error: "Upload failed" });
  }
}
