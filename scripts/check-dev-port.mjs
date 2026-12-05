import { createServer } from "node:net";

const port = Number(process.env.PORT) || 8080;
const probe = createServer();
probe.once("error", error => {
  if (error.code !== "EADDRINUSE") throw error;
  console.error(`API port ${port} is already in use. If this app is already running, use the URL in its Vite terminal. Otherwise stop the process using that port or set PORT before running npm run dev.`);
  process.exitCode = 1;
});
probe.listen(port, "0.0.0.0", () => probe.close());
