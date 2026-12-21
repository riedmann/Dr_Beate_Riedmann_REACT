import type { VercelRequest, VercelResponse } from "@vercel/node";
import { put } from "@vercel/blob";
import { verifySessionToken } from "./_auth.js";
import { MAX_UPLOAD_BYTES, imageType } from "./_image.js";

async function readUpload(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    length += buffer.length;
    if (length > MAX_UPLOAD_BYTES) throw new Error("too-large");
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

export const config = { api: { bodyParser: false } };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const authHeader = (req.headers.authorization ?? "") as string;
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!verifySessionToken(token))
    return res.status(401).json({ error: "Unauthorized" });

  const length = Number(req.headers["content-length"] ?? 0);
  if (!Number.isFinite(length) || length <= 0 || length > MAX_UPLOAD_BYTES)
    return res.status(413).json({ error: "Invalid upload size" });

  try {
    const data = await readUpload(req);
    const type = imageType(data);
    if (!type) return res.status(415).json({ error: "Only JPEG, PNG, GIF, and WebP images are allowed" });
    const blob = await put(`images/${Date.now()}-${crypto.randomUUID()}.${type.extension}`, data, {
      access: "public",
      contentType: type.contentType,
    });
    return res.status(200).json({ url: blob.url });
  } catch (err) {
    console.error("Blob upload error:", err);
    return res.status(500).json({ error: "Upload failed" });
  }
}
