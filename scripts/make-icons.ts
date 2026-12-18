/** Generates PWA icons (gold cross on candlelit night) into public/icons. */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve(__dirname, "..", "public", "icons");

function svg(size: number, padding: number) {
  const s = size;
  const crossH = (s - padding * 2) * 0.72;
  const crossW = crossH * 0.72;
  const bar = crossH * 0.13;
  const x = (s - crossW) / 2;
  const y = (s - crossH) / 2;
  const beamY = y + crossH * 0.28;
  const cx = s / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="70%">
      <stop offset="0" stop-color="#3a2a17"/><stop offset="0.55" stop-color="#17121f"/><stop offset="1" stop-color="#0d0b14"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="40%">
      <stop offset="0" stop-color="#e8c987" stop-opacity="0.45"/><stop offset="1" stop-color="#e8c987" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f6dfa6"/><stop offset="0.5" stop-color="#d4a857"/><stop offset="1" stop-color="#a97d33"/>
    </linearGradient>
  </defs>
  <rect width="${s}" height="${s}" fill="url(#bg)"/>
  <rect width="${s}" height="${s}" fill="url(#glow)"/>
  <rect x="${cx - bar / 2}" y="${y}" width="${bar}" height="${crossH}" rx="${bar * 0.15}" fill="url(#gold)"/>
  <rect x="${x}" y="${beamY}" width="${crossW}" height="${bar}" rx="${bar * 0.15}" fill="url(#gold)"/>
</svg>`;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const jobs: [string, number, number][] = [
    ["icon-192.png", 192, 24],
    ["icon-512.png", 512, 64],
    ["icon-maskable-512.png", 512, 120],
    ["apple-touch-icon.png", 180, 22],
  ];
  for (const [name, size, pad] of jobs) {
    await sharp(Buffer.from(svg(size, pad))).png().toFile(path.join(OUT, name));
  }
  await writeFile(path.join(OUT, "icon.svg"), svg(64, 6));
  console.log("icons written");
}
main();
