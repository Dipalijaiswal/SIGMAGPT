import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, "public");
const outputDir = path.join(root, "dist");
const backendUrl = (process.env.BACKEND_URL || "http://localhost:3000").replace(/\/$/, "");

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });
cpSync(publicDir, outputDir, { recursive: true });
writeFileSync(
    path.join(outputDir, "config.js"),
    `window.SIGMAGPT_API_URL = ${JSON.stringify(backendUrl)};\n`,
);

console.log(`Frontend built with API URL: ${backendUrl}`);
