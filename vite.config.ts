import { writeFile } from "node:fs/promises";
import path from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { validatePortfolioData } from "./src/fp/portfolioSchema.ts";

const MAX_BODY_BYTES = 1024 * 1024;
const PORTFOLIO_JSON_PATH = path.resolve(
  import.meta.dirname,
  "src/data/portfolio.json",
);

/**
 * Dev-only middleware letting /admin write validated updates straight back to
 * src/data/portfolio.json. Never runs in `vite build` or `vite preview`.
 */
const devAdminSavePlugin = (): Plugin => ({
  name: "bftawfik-dev-admin-save",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/__admin/save", (req, res) => {
      res.setHeader("Content-Type", "application/json");

      if (req.method !== "POST") {
        res.statusCode = 405;
        res.end(JSON.stringify({ error: "Method not allowed" }));
        return;
      }

      const chunks: Buffer[] = [];
      let totalBytes = 0;
      let aborted = false;

      req.on("data", (chunk: Buffer) => {
        totalBytes += chunk.length;
        if (totalBytes > MAX_BODY_BYTES) {
          aborted = true;
          res.statusCode = 413;
          res.end(JSON.stringify({ error: "Payload too large (max 1 MB)" }));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });

      req.on("end", async () => {
        if (aborted) return;

        let parsed: unknown;
        try {
          parsed = JSON.parse(Buffer.concat(chunks).toString("utf-8"));
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: "Invalid JSON syntax" }));
          return;
        }

        const validated = validatePortfolioData(parsed, { strict: true });
        if (!validated.ok) {
          res.statusCode = 422;
          res.end(
            JSON.stringify({
              error: `Schema validation failed: ${validated.error[0] ?? "Invalid data"}`,
              details: validated.error,
            }),
          );
          return;
        }

        try {
          await writeFile(
            PORTFOLIO_JSON_PATH,
            `${JSON.stringify(validated.value, null, 2)}\n`,
            "utf-8",
          );
          res.statusCode = 200;
          res.end(JSON.stringify({ ok: true }));
        } catch {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: "Failed to write portfolio.json" }));
        }
      });
    });
  },
});

export default defineConfig({
  plugins: [react(), devAdminSavePlugin()],
  base: "./",
  build: {
    outDir: "dist",
    sourcemap: false,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
