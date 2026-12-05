import "./env.js";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { healthRouter } from "./routes/health.js";
import { aiRecipeRouter } from "./routes/aiRecipe.js";
import { nudgesRouter } from "./routes/nudges.js";
import { attachLiveProxy } from "./live/liveProxy.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
attachLiveProxy(server);

app.use(express.json());
app.use(healthRouter);
app.use(aiRecipeRouter);
app.use(nudgesRouter);

// Return 404 JSON for unmatched /api/* routes
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Serve built client PWA static files + SPA fallback when client/dist exists
const clientDistDir = path.resolve(__dirname, "../../client/dist");
const clientIndexHtml = path.join(clientDistDir, "index.html");

if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.use((req, res, next) => {
    if (
      req.method === "GET" &&
      req.path !== "/api" &&
      !req.path.startsWith("/api/") &&
      fs.existsSync(clientIndexHtml)
    ) {
      res.sendFile(clientIndexHtml);
      return;
    }
    next();
  });
}

const port = Number(process.env.PORT) || 8080;
const host = "0.0.0.0";

server.listen(port, host, () => {
  console.log(`Server listening on http://${host}:${port}`);
});

const shutdown = (signal: NodeJS.Signals) => {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close((err) => {
    if (err) {
      console.error("Error during server shutdown:", err);
      process.exit(1);
    }
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
