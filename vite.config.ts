import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createServer as createHttpServer } from "http";
import type { IncomingMessage, ServerResponse } from "http";
import crypto from "crypto";
import { put } from "@vercel/blob";
import { config as loadDotenv } from "dotenv";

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

function computeToken(): string {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.TOKEN_SECRET ?? pw;
  return crypto
    .createHmac("sha256", secret)
    .update("admin-session")
    .digest("hex");
}

function verifyToken(token: string): boolean {
  try {
    const expected = computeToken();
    return crypto.timingSafeEqual(
      Buffer.from(token) as unknown as Uint8Array,
      Buffer.from(expected) as unknown as Uint8Array,
    );
  } catch {
    return false;
  }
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
    const masterKey = process.env.JSONBIN_KEY;
    if (!binId || !masterKey) return json(500, { error: "Not configured" });
    const upstream = await fetch(
      `https://api.jsonbin.io/v3/b/${binId}/latest`,
      { headers: { "X-Master-Key": masterKey } },
    );
    return json(upstream.status, await upstream.json());
  }

  // POST /api/login
  if (pathname === "/api/login" && method === "POST") {
    const body = JSON.parse((await readBody(req)).toString()) as {
      password?: string;
    };
    const expected = process.env.ADMIN_PASSWORD;
    if (!body.password || !expected || body.password !== expected)
      return json(401, { ok: false });
    return json(200, { ok: true, token: computeToken() });
  }

  // POST /api/publish
  if (pathname === "/api/publish" && method === "POST") {
    if (!verifyToken(authToken)) return json(401, { error: "Unauthorized" });
    const binId = process.env.JSONBIN_ID;
    const masterKey = process.env.JSONBIN_KEY;
    if (!binId || !masterKey) return json(500, { error: "Not configured" });
    const bodyBuf = await readBody(req);
    const upstream = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": masterKey,
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      body: bodyBuf as any,
    });
    return json(
      upstream.status,
      upstream.ok ? { ok: true } : { error: "Upstream error" },
    );
  }

  // POST /api/upload
  if (pathname === "/api/upload" && method === "POST") {
    if (!verifyToken(authToken)) return json(401, { error: "Unauthorized" });
    const filename = (
      (req.headers["x-filename"] ?? "upload") as string
    ).replace(/[^a-zA-Z0-9._-]/g, "_");
    const contentType =
      (req.headers["content-type"] as string | undefined) ??
      "application/octet-stream";
    const bodyBuf = await readBody(req);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const blob = await put(`images/${Date.now()}-${filename}`, bodyBuf as any, {
      access: "public",
      contentType,
    });
    return json(200, { url: blob.url });
  }

  json(404, { error: "Not found" });
}

// Silence unused-import warning — createHttpServer is only referenced in the
// type signature of configureServer; actual usage is implicit via connect.
void createHttpServer;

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
  optimizeDeps: {
    // Scan only from the root entry — avoids picking up old CRA backup files
    entries: ["index.html"],
    // Handle old .js files that still contain JSX syntax
    esbuildOptions: {
      loader: {
        ".js": "jsx",
      },
    },
  },
});
