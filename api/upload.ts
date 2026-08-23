import type { VercelRequest, VercelResponse } from "@vercel/node";
import { put } from "@vercel/blob";
import { verifySessionToken } from "./auth.js";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function imageType(data: Buffer): { contentType: string; extension: string } | null {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { contentType: "image/jpeg", extension: "jpg" };
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { contentType: "image/png", extension: "png" };
  if (data.subarray(0, 6).toString("ascii") === "GIF87a" || data.subarray(0, 6).toString("ascii") === "GIF89a") return { contentType: "image/gif", extension: "gif" };
  if (data.subarray(0, 4).toString("ascii") === "RIFF" && data.subarray(8, 12).toString("ascii") === "WEBP") return { contentType: "image/webp", extension: "webp" };
  return null;
}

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
