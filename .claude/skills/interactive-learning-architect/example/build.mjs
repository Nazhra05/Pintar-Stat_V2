// Turns an example into one HTML file that opens anywhere: pictures and the font of the app inside it.
// From the repo root: node .claude/skills/interactive-learning-architect/example/build.mjs <source.html> <result.html>
import fs from "node:fs";
import path from "node:path";

const [source, result] = process.argv.slice(2);
const html = fs.readFileSync(source, "utf8");
const pictures = JSON.parse(/const PICTURES=(\[[^\]]*\])/.exec(html)[1]);
const inline = (file, type) => `data:${type};base64,${fs.readFileSync(file).toString("base64")}`;
const images = Object.fromEntries(
  pictures.map((name) => [path.basename(name), inline(`public/illustrations/${name}.webp`, "image/webp")])
);

// Poppins as Next.js has prepared it; without a build the page falls back to the font of the system
const folders = [".next/static/css", ".next/static/chunks"].filter((dir) => fs.existsSync(dir));
const sheets = folders.flatMap((dir) => fs.readdirSync(dir).filter((file) => file.endsWith(".css")).map((file) => `${dir}/${file}`));
const faces = new Map();
for (const sheet of sheets)
  for (const [face] of fs.readFileSync(sheet, "utf8").matchAll(/@font-face\s*{[^}]*}/g)) {
    const weight = /font-weight:(400|600|700)\b/.exec(face)?.[1];
    if (!weight || !/font-family:"?Poppins"?;/.test(face) || !/unicode-range:U\+(\?\?|0+-0*FF)/i.test(face)) continue;
    const file = path.basename(/url\(["']?([^)"']+)/.exec(face)[1]);
    faces.set(weight, `@font-face{font-family:Poppins;font-weight:${weight};src:url(${inline(`.next/static/media/${file}`, "font/woff2")}) format("woff2")}`);
  }

fs.writeFileSync(result, html.replace("/*FONTS*/", () => [...faces.values()].join("")).replace("/*IMG*/", () => `const IMG=${JSON.stringify(images)};`));
console.log(`${result}: ${Math.round(fs.statSync(result).size / 1024)} KB, ${pictures.length} pictures, ${faces.size} of 3 font weights`);
