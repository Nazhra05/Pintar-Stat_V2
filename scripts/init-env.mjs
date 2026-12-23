import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const envPath = path.join(rootDir, ".env");
const examplePath = path.join(rootDir, ".env.example");

if (fs.existsSync(envPath)) {
  console.log(".env already exists; skipped.");
  process.exit(0);
}

if (!fs.existsSync(examplePath)) {
  console.error(".env.example not found.");
  process.exit(1);
}

fs.copyFileSync(examplePath, envPath);
const template = fs.readFileSync(examplePath, "utf8");
const secret = crypto.randomBytes(32).toString("hex");
const rendered = template.replace("REPLACE_WITH_64_HEX_CHARS", secret);
fs.writeFileSync(envPath, rendered, { encoding: "utf8", mode: 0o600 });
console.log(".env initialized from .env.example with generated AUTH_SECRET. Fill in CLIENT_ID, CLIENT_SECRET, and ADMIN_EMAIL.");
