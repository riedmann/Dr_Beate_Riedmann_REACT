import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import type { IncomingMessage, ServerResponse } from "http";
import { put } from "@vercel/blob";
import { config as loadDotenv } from "dotenv";
import {
  createSessionToken,
  passwordMatches,
  verifySessionToken,
} from "./api/_auth.js";
import { isSiteContent } from "./api/_content-schema.js";
import { MAX_UPLOAD_BYTES, imageType } from "./api/_image.js";

// Load secrets from .env and .env.local so the dev API middleware can use them.
loadDotenv({ path: ".env" });
loadDotenv({ path: ".env.local", override: true });

// ---------- helpers shared between dev middleware and production api/ ----------

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-explicit-any
    req.on("end", () => resolve(Buffer.concat(chunks as any)));
    req.on("error", reject);
  });
}

async function handleApi(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const pathname = (req.url ?? "").split("?")[0];
  const method = req.method ?? "GET";
  const authToken = ((req.headers.authorization ?? "") as string).replace(
    /^Bearer\s+/i,
    "",
  );

  const json = (status: number, data: unknown) => {
    res.setHeader("Content-Type", "application/json");
    res.statusCode = status;
    res.end(JSON.stringify(data));
  };

  // GET /api/content
  if (pathname === "/api/content" && method === "GET") {
    const binId = process.env.JSONBIN_ID;
    const accessKey = process.env.JSONBIN_KEY;
    if (!binId || !accessKey) return json(500, { error: "Not configured" });
    const upstream = await fetch(
      `https://api.jsonbin.io/v3/b/${binId}/latest`,
      { headers: { "X-Access-Key": accessKey } },
    );
    return json(upstream.status, await upstream.json());
  }

  // POST /api/login
  if (pathname === "/api/login" && method === "POST") {
    const body = JSON.parse((await readBody(req)).toString()) as {
      password?: string;
    };
    const expected = process.env.ADMIN_PASSWORD;
    if (!body.password || !expected || !passwordMatches(body.password, expected))
      return json(401, { ok: false });
    const token = createSessionToken();
    if (!token) return json(500, { ok: false });
    return json(200, { ok: true, token });
  }

  // POST /api/publish
  if (pathname === "/api/publish" && method === "POST") {
    if (!verifySessionToken(authToken)) return json(401, { error: "Unauthorized" });
    const binId = process.env.JSONBIN_ID;
    const accessKey = process.env.JSONBIN_KEY;
    if (!binId || !accessKey) return json(500, { error: "Not configured" });
    const bodyBuf = await readBody(req);
    let body: unknown;
    try {
      body = JSON.parse(bodyBuf.toString());
    } catch {
      return json(400, { error: "Invalid content" });
    }
    if (!isSiteContent(body)) return json(400, { error: "Invalid content" });
    const upstream = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Access-Key": accessKey,
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      body: JSON.stringify(body) as any,
    });
    return json(
      upstream.status,
      upstream.ok ? { ok: true } : { error: "Upstream error" },
    );
  }

  // POST /api/upload
  if (pathname === "/api/upload" && method === "POST") {
    if (!verifySessionToken(authToken)) return json(401, { error: "Unauthorized" });
    const bodyBuf = await readBody(req);
    if (bodyBuf.length === 0 || bodyBuf.length > MAX_UPLOAD_BYTES)
      return json(413, { error: "Invalid upload size" });
    const type = imageType(bodyBuf);
    if (!type)
      return json(415, { error: "Only JPEG, PNG, GIF, and WebP images are allowed" });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const blob = await put(`images/${Date.now()}-${crypto.randomUUID()}.${type.extension}`, bodyBuf as any, {
      access: "public",
      contentType: type.contentType,
    });
    return json(200, { url: blob.url });
  }

  json(404, { error: "Not found" });
}

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    globals: true,
  },
  plugins: [
    react(),
    {
      name: "dev-api-routes",
      configureServer(server) {
        server.middlewares.use(
          async (
            req: IncomingMessage,
            res: ServerResponse,
            next: () => void,
          ) => {
            if (!req.url?.startsWith("/api/")) return next();
            try {
              await handleApi(req, res);
            } catch (err) {
              console.error("[api]", err);
              res.statusCode = 500;
              res.end(JSON.stringify({ error: "Internal server error" }));
            }
          },
        );
      },
    },
  ],
});
