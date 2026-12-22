import type { VercelRequest, VercelResponse } from "@vercel/node";
import { verifySessionToken } from "./_auth.js";
import { isSiteContent } from "./_content-schema.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const authHeader = (req.headers.authorization ?? "") as string;
  const token = authHeader.replace(/^Bearer\s+/i, "");

  if (!verifySessionToken(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  let content: unknown = req.body;
  if (typeof content === "string") {
    try {
      content = JSON.parse(content);
    } catch {
      return res.status(400).json({ error: "Invalid content" });
    }
  }
  if (!isSiteContent(content)) {
    return res.status(400).json({ error: "Invalid content" });
  }

  const binId = process.env.JSONBIN_ID;
  const accessKey = process.env.JSONBIN_KEY;

  if (!binId || !accessKey) {
    return res.status(500).json({ error: "Server not configured" });
  }

  try {
    const upstream = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Access-Key": accessKey,
      },
      body: JSON.stringify(content),
    });
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: "Upstream error" });
    }
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: "Publish failed" });
  }
}
