import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(
  _req: VercelRequest,
  res: VercelResponse,
) {
  const binId = process.env.JSONBIN_ID;
  const masterKey = process.env.JSONBIN_KEY;

  if (!binId || !masterKey) {
    return res.status(500).json({ error: "Server not configured" });
  }

  try {
    const upstream = await fetch(
      `https://api.jsonbin.io/v3/b/${binId}/latest`,
      { headers: { "X-Master-Key": masterKey } },
    );
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: "Upstream error" });
    }
    const data = await upstream.json();
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: "Failed to fetch content" });
  }
}
