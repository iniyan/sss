// Generates tasteful placeholder images for the slots the client will fill.
// Never overwrites an existing file: drop the real image in with the same name.
//   node scripts/placeholders.mjs
import { existsSync, mkdirSync } from "node:fs";
import sharp from "sharp";

const dir = new URL("../public/images/", import.meta.url);
mkdirSync(dir, { recursive: true });

const board = (w, h, size, a, b) => {
  let s = "";
  for (let y = 0; y < h; y += size)
    for (let x = 0; x < w; x += size)
      if (((x + y) / size) % 2 === 0) s += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${a}"/>`;
  return `<rect width="${w}" height="${h}" fill="${b}"/>${s}`;
};

const hero = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs>
    <radialGradient id="g" cx="50%" cy="38%" r="70%">
      <stop offset="0" stop-color="#2b2925"/><stop offset="1" stop-color="#0c0c0c"/>
    </radialGradient>
    <linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#111" stop-opacity="0"/><stop offset="1" stop-color="#111" stop-opacity=".95"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <g opacity=".14" transform="translate(0 ${h * 0.62}) skewX(-18)">${board(w * 1.6, h * 0.4, 75, "#F5F0E6", "transparent")}</g>
  <rect width="${w}" height="${h}" fill="url(#f)"/>
  <text x="50%" y="47%" text-anchor="middle" font-family="Georgia, serif" font-size="${w * 0.42}" fill="#F5F0E6" opacity=".92">♞</text>
  <text x="50%" y="${h - 70}" text-anchor="middle" font-family="Helvetica, Arial" font-size="22" letter-spacing="6" fill="#E6DCC8" opacity=".55">FILM STILL · public/images/hero.webp</text>
</svg>`;

const dialogue = (n, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <rect width="${w}" height="${h}" fill="${n === 2 ? "#111111" : "#E6DCC8"}"/>
  <g opacity="${n === 2 ? ".08" : ".18"}">${board(w, 90, 45, n === 2 ? "#F5F0E6" : "#111", "transparent")}</g>
  <text x="90" y="${h * 0.42}" font-family="Georgia, serif" font-size="320" fill="${n === 2 ? "#1F6F5C" : "#C8372D"}" opacity=".9">“</text>
  <rect x="90" y="${h * 0.5}" width="${w * 0.66}" height="26" rx="13" fill="${n === 2 ? "#F5F0E6" : "#111"}" opacity=".85"/>
  <rect x="90" y="${h * 0.5 + 52}" width="${w * 0.52}" height="26" rx="13" fill="${n === 2 ? "#F5F0E6" : "#111"}" opacity=".6"/>
  <rect x="90" y="${h * 0.5 + 104}" width="${w * 0.38}" height="26" rx="13" fill="${n === 2 ? "#F5F0E6" : "#111"}" opacity=".35"/>
  <text x="90" y="${h - 90}" font-family="Helvetica, Arial" font-size="26" letter-spacing="5" fill="${n === 2 ? "#E6DCC8" : "#6B655B"}">DIALOGUE CARD ${n} · dialogue-${n}.webp</text>
</svg>`;

// hero.webp is optional in the current design; generate it only if asked.
const jobs = [
  ...(process.argv.includes("--hero") ? [["hero.webp", hero(1200, 1500)]] : []),
  ...[1, 2, 3].map((n) => [`dialogue-${n}.webp`, dialogue(n, 1080, 1350)]),
];

for (const [name, svg] of jobs) {
  const out = new URL(name, dir);
  if (existsSync(out)) {
    console.log("keep", name);
    continue;
  }
  await sharp(Buffer.from(svg)).webp({ quality: 72 }).toFile(out.pathname);
  console.log("made", name);
}
