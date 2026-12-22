// Membuat ikon PWA (PNG) dari SVG vektor. Hanya path/lingkaran — tanpa font, sehingga hasil konsisten.
// Jalankan: npm run icons
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const out = new URL("../public/icons/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const art = (inset) => `
  <circle cx="32" cy="30" r="15" fill="#FFF9ED"/>
  <circle cx="32" cy="30" r="9" fill="#E85D5D"/>
  <path d="M12 50c6-4 10-4 14 0s10 4 14 0 8-4 12 0" stroke="#FFF9ED" stroke-width="3" stroke-linecap="round" fill="none"/>`;

// ikon biasa: sudut membulat
const any = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#38A169"/>${art()}</svg>`;
// maskable: latar penuh, isi dalam zona aman 80% (skala 0.72 di tengah)
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#38A169"/><g transform="translate(32 32) scale(0.72) translate(-32 -32)">${art()}</g></svg>`;
// apple-touch-icon: iOS menerapkan sudut sendiri → latar penuh
const apple = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#38A169"/><g transform="translate(32 32) scale(0.86) translate(-32 -32)">${art()}</g></svg>`;

writeFileSync(`${out}icon.svg`, any);

const jobs = [
  ["icon-192.png", any, 192],
  ["icon-512.png", any, 512],
  ["icon-maskable-192.png", maskable, 192],
  ["icon-maskable-512.png", maskable, 512],
  ["apple-touch-icon.png", apple, 180],
  ["favicon-32.png", any, 32],
];
for (const [name, svg, size] of jobs) {
  await sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toFile(`${out}${name}`);
  console.log("ikon:", name);
}
