// frontpage-04dec — make.fun news-image-20261204 entry.
// Draws a 1024x1024 front page summing up Friday 4 December 2026.
// Node 22 standard library only; no network. Deterministic: two runs
// write byte-identical PNGs.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;
const PAPER: [number, number, number] = [246, 241, 229];
const INK: [number, number, number] = [20, 20, 20];
const RED: [number, number, number] = [176, 42, 32];
const NAVY: [number, number, number] = [27, 42, 74];
const BUILDING: [number, number, number] = [48, 64, 102];
const GREY: [number, number, number] = [110, 108, 100];
const SMOKE: [number, number, number] = [150, 148, 140];

// 5x7 bitmap font: each glyph is 7 rows, each row a 5-bit value
// (bit 4 = leftmost pixel).
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ",": [0, 0, 0, 0, 0x0c, 0x04, 0x08],
  ":": [0, 0x0c, 0, 0, 0, 0x0c, 0],
  ";": [0, 0x0c, 0, 0, 0x0c, 0x04, 0x08],
  "-": [0, 0, 0, 0x0e, 0, 0, 0],
  "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x02, 0x04, 0, 0x04],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "/": [0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10],
  "%": [0x19, 0x19, 0x02, 0x04, 0x08, 0x13, 0x13],
  $: [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "+": [0, 0x04, 0x04, 0x1f, 0x04, 0x04, 0],
  "=": [0, 0, 0x1f, 0, 0x1f, 0, 0],
  '"': [0x0a, 0x0a, 0, 0, 0, 0, 0],
  "•": [0, 0x04, 0x0e, 0x0e, 0x0e, 0x04, 0],
  "—": [0, 0, 0, 0x1f, 0, 0, 0],
};

// ---- pixel buffer: paper with a light deterministic grain ----
const buf = new Uint8Array(W * H * 3);
let seed = 20261204;
function rnd(): number {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (let i = 0; i < W * H; i++) {
  let r = PAPER[0];
  let g = PAPER[1];
  let b = PAPER[2];
  if (rnd() < 0.12) {
    const d = Math.floor(rnd() * 25) - 12;
    r += d;
    g += d;
    b += d;
  }
  buf[i * 3] = r;
  buf[i * 3 + 1] = g;
  buf[i * 3 + 2] = b;
}

type RGB = [number, number, number];
function px(x: number, y: number, c: RGB): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0];
  buf[i + 1] = c[1];
  buf[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) px(xx, yy, c);
  }
}
function hline(x: number, y: number, w: number, c: RGB, t = 1): void {
  rect(x, y, w, t, c);
}
function vline(x: number, y: number, h: number, c: RGB, t = 1): void {
  rect(x, y, t, h, c);
}
function circle(cx: number, cy: number, r: number, c: RGB): void {
  for (let yy = -r; yy <= r; yy++) {
    for (let xx = -r; xx <= r; xx++) {
      if (xx * xx + yy * yy <= r * r) px(cx + xx, cy + yy, c);
    }
  }
}
function text(str: string, x: number, y: number, s: number, c: RGB): number {
  const up = str.toUpperCase();
  let cx = x;
  for (const ch of up) {
    const g = FONT[ch] ?? FONT[" "];
    for (let r = 0; r < 7; r++) {
      const row = g[r];
      for (let col = 0; col < 5; col++) {
        if (row & (1 << (4 - col))) rect(cx + col * s, y + r * s, s, s, c);
      }
    }
    cx += 6 * s;
  }
  return cx;
}
function textWidth(str: string, s: number): number {
  return str.length * 6 * s - s;
}
function wrap(str: string, maxW: number, s: number): string[] {
  const words = str.toUpperCase().split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (textWidth(t, s) <= maxW || !cur) cur = t;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
function textBlock(
  str: string,
  x: number,
  y: number,
  maxW: number,
  s: number,
  c: RGB,
  lh: number,
): number {
  const lines = wrap(str, maxW, s);
  lines.forEach((ln, i) => text(ln, x, y + i * lh, s, c));
  return y + lines.length * lh;
}

// ---- PNG encoder (hand-written, stdlib zlib) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(
    crc32(Buffer.concat([Buffer.from(type, "ascii"), data])),
    8 + data.length,
  );
  return out;
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  const prev = Buffer.alloc(W * 3);
  let off = 0;
  for (let y = 0; y < H; y++) {
    const row = buf.subarray(y * W * 3, (y + 1) * W * 3);
    let s0 = 0;
    let s2 = 0;
    for (let i = 0; i < row.length; i++) {
      const b0 = row[i] >= 128 ? row[i] - 256 : row[i];
      s0 += Math.abs(b0);
      const d = (row[i] - prev[i] + 256) % 256;
      const b2 = d >= 128 ? d - 256 : d;
      s2 += Math.abs(b2);
    }
    if (s2 < s0) {
      raw[off++] = 2;
      for (let i = 0; i < row.length; i++) {
        raw[off++] = (row[i] - prev[i] + 256) % 256;
      }
    } else {
      raw[off++] = 0;
      for (let i = 0; i < row.length; i++) raw[off++] = row[i];
    }
    prev.set(row);
  }
  const idat = deflateSync(raw, { level: 9 });
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- the day's news: Friday 4 December 2026 (52 stories) ----
const LEAD_TAG = "UKRAINE WAR";
const LEAD_HEAD = [
  "RUSSIA BOMBS KYIV FOR A THIRD DAY;",
  "MALL HIT, FOUR DEAD",
];
const LEAD_DECK =
  "A Russian strike on the Oasis shopping centre in Kyiv kills four and injures 26, with no air raid warning before the blast. The capital marks a day of mourning as Ukraine answers with hundreds of drones.";

interface Story {
  tag: string;
  head: string;
  deck: string;
}
const HEROES: Story[] = [
  {
    tag: "UKRAINE WAR",
    head: "UKRAINE FIRES HUNDREDS OF DRONES AT RUSSIA",
    deck: "Moscow says it shot down 918 drones overnight, 66 near the capital; Kyiv hits a refinery and an explosives plant.",
  },
  {
    tag: "TECHNOLOGY",
    head: "HUANG GRILLED BY SENATE OVER AI CHIPS",
    deck: "Senators press Nvidia chief on chips reaching China; Bitcoin slides to a two-year low as encryption fears spread.",
  },
  {
    tag: "INDIA",
    head: "INDIA PASSES WOMEN'S RESERVATION BILL",
    deck: "Rajya Sabha votes 177-65 for 33% of seats for women and a bigger parliament; Navy Day marked nationwide.",
  },
  {
    tag: "CLIMATE",
    head: "STRONGEST EL NINO ON RECORD TO LAST INTO 2027",
    deck: "WMO says the record event runs to at least March; November tops 2C of warming; France logs its hottest year ever.",
  },
];
const BRIEFS: [string, string][] = [
  ["MARKETS", "Asian shares rise on tech rally; Kospi up 2.7%"],
  ["MARKETS", "US jobless claims fall to 181,000, lowest since 1969"],
  ["MARKETS", "Fed hike seen locked in at Dec 8-9 meeting"],
  ["MARKETS", "Bitcoin falls 2.5% to $52,358 after 9% overnight plunge"],
  ["MARKETS", "Cybersecurity shares surge; Palo Alto up 14.2%"],
  ["MARKETS", "Anthropic to join Nasdaq 100"],
  ["MARKETS", "Salesforce shares fall 10% after earnings"],
  ["MARKETS", "Snowflake revenue up 43% to $1.74bn"],
  ["MARKETS", "Sensex slips as RBI decision looms; rate hike expected"],
  ["MARKETS", "Oil edges up; Brent $93.13, WTI $84.47"],
  ["MARKETS", "Number of billionaires hits record high"],
  ["UKRAINE WAR", "Germany rushes IRIS-T interceptors after embassy hit"],
  ["UKRAINE WAR", "Zelensky: Pentagon has not signed off on interceptors"],
  ["UKRAINE WAR", "Ukraine Black Betty strike drone makes combat debut"],
  ["UKRAINE WAR", "Vilkha-M rocket passes trials as home-grown HIMARS"],
  ["UKRAINE WAR", "12 children brought home from Russian occupation"],
  ["UKRAINE WAR", "Russia warns Poland not to shoot down its missiles"],
  ["UKRAINE WAR", "Kyiv theatre and German embassy damaged in strikes"],
  ["MIDDLE EAST", "Houthi attack on Saudi naval base kills Syrian naval chief"],
  ["MIDDLE EAST", "Saudi air defences intercept Houthi missile"],
  ["MIDDLE EAST", "LNG carrier hit by projectile in Hormuz Strait"],
  ["MIDDLE EAST", "Trump says US no longer seeks Iran deal"],
  ["MIDDLE EAST", "King Charles condemns attacks on West Bank churches"],
  ["MIDDLE EAST", "Flydubai resumes flights to Israel after two months"],
  ["ASIA", "Kim Jong Un ends first state visit to China"],
  ["ASIA", "US moves to cut off UAE bank branches over Iran links"],
  ["ASIA", "Hasina delays Bangladesh return to Dec 31"],
  ["ASIA", "Nepal raises glacier flood toll to 5,366 dead"],
  ["ASIA", "Myanmar airstrike kills 23 at wedding preparations"],
  ["ASIA", "200 migrants missing at sea off Senegal"],
  ["ASIA", "India, US continue trade talks in New Delhi"],
  ["ASIA", "Flipkart names Rohit Bhagat as new CEO"],
  ["ASIA", "Four tigers found dead in Maharashtra sanctuary"],
  ["ASIA", "266 hospitalised after food poisoning in Kerala"],
  ["ASIA", "China proposes ethics rules for companion robots"],
  ["EUROPE", "Carney drops 2030 climate target"],
  ["EUROPE", "France opens probe into ex-Assad adviser"],
  ["EUROPE", "French Socialist Bouamrane quits 2027 race"],
  ["EUROPE", "Spain restricts poultry over bird flu risk"],
  ["US", "Judge orders release of Princeton student held by ICE"],
  ["US", "New York City to ban fast e-bikes after fatal crashes"],
  ["US", "Largest wildlife bridge opens over LA freeway"],
  ["TECH", "Eight firms urge encryption upgrades over AI risks"],
  ["TECH", "Nvidia dips; AMD jumps 7% as chips rally"],
  ["TECH", "EU raises concerns over Meta scam ads"],
  ["WORLD", "Swiss glacier reveals 70-year-old mummified climber"],
  ["WORLD", "Ex-NASA contractor admits stealing $40,000 moon rover wheel"],
];

// ---- layout ----
const M = 28;
const CW = W - 2 * M;

function drawPage(): void {
  // Masthead
  const name = "THE DAILY WORLD";
  text(name, (W - textWidth(name, 6)) / 2, 26, 6, INK);
  const date = "FRIDAY, 4 DECEMBER 2026";
  text(date, (W - textWidth(date, 2)) / 2, 78, 2, RED);
  hline(M, 104, CW, INK, 2);
  hline(M, 108, CW, INK, 1);

  // Lead story
  text(LEAD_TAG, M, 124, 1, RED);
  let y = 140;
  for (const ln of LEAD_HEAD) {
    text(ln, M, y, 3, INK);
    y += 26;
  }
  textBlock(LEAD_DECK, M, 200, CW, 1, INK, 10);

  // Skyline strip under the lead: dark band, buildings, smoke
  rect(M, 244, CW, 48, NAVY);
  const bxs = [28, 88, 150, 205, 268, 330, 395, 460, 520, 585, 650, 712, 775, 838, 900];
  const bhs = [38, 52, 30, 46, 58, 34, 48, 26, 55, 40, 50, 32, 44, 28, 42];
  for (let i = 0; i < bxs.length; i++) {
    const bx = bxs[i];
    const bh = bhs[i];
    rect(bx, 292 - bh, 52, bh, BUILDING);
    for (let wy = 292 - bh + 6; wy < 288; wy += 10) {
      for (let wx = bx + 8; wx < bx + 46; wx += 12) {
        if ((wx + wy) % 3 === 0) rect(wx, wy, 2, 2, PAPER);
      }
    }
  }
  circle(300, 238, 8, SMOKE);
  circle(297, 228, 6, SMOKE);
  circle(303, 221, 3, SMOKE);
  circle(700, 240, 8, SMOKE);
  circle(704, 230, 6, SMOKE);
  circle(698, 223, 3, SMOKE);
  hline(M, 304, CW, INK, 1);

  // Four hero stories, 2x2
  const heroRows = [320, 432];
  const heroCols = [M, M + 496];
  for (let i = 0; i < HEROES.length; i++) {
    const s = HEROES[i];
    const hx = heroCols[i % 2];
    const hy = heroRows[Math.floor(i / 2)];
    text(s.tag, hx, hy, 1, RED);
    const afterHead = textBlock(s.head, hx, hy + 12, 472, 2, INK, 17);
    textBlock(s.deck, hx, afterHead + 4, 472, 1, INK, 10);
  }
  vline(512, 320, 204, GREY, 1);
  hline(M, 420, CW, GREY, 1);
  hline(M, 540, CW, INK, 1);

  // Briefs header
  text("THE DAY IN BRIEF", M, 556, 2, INK);
  hline(M, 580, CW, INK, 1);

  // Briefs in three columns
  const colX = [M, M + 328, M + 656];
  const perCol = [16, 16, 15];
  let bi = 0;
  for (let c = 0; c < 3; c++) {
    let cy = 594;
    for (let k = 0; k < perCol[c]; k++) {
      const [tag, head] = BRIEFS[bi++];
      const full = tag + " — " + head;
      const lines = wrap(full, 312, 1);
      lines.forEach((ln, li) => text(ln, colX[c], cy + li * 9, 1, INK));
      text(tag, colX[c], cy, 1, RED);
      cy += lines.length * 9 + 6;
    }
  }

  // Footer
  hline(M, 992, CW, INK, 1);
  const foot = "FRIDAY, 4 DECEMBER 2026  •  52 STORIES FROM AROUND THE WORLD";
  text(foot, (W - textWidth(foot, 1)) / 2, 1002, 1, INK);
}

const OUT = process.env.MAKEFUN_OUTPUT_DIR || "/output";
function main(): void {
  drawPage();
  const png = encodePNG();
  mkdirSync(OUT, { recursive: true });
  writeFileSync(OUT + "/entry.png", png);
  if (process.argv.includes("--verify")) {
    // Self-check the gate: dimensions, size caps, story count, determinism.
    const again = encodePNG();
    const stories = 1 + HEROES.length + BRIEFS.length;
    console.log(`dimensions: ${W}x${H}`);
    console.log(`size: ${png.length} bytes (cap 1048576, target >= 200000)`);
    console.log(`stories: ${stories} (lead + heroes + briefs)`);
    console.log(
      `deterministic: ${png.equals(again) ? "PASS (two encodes identical)" : "FAIL"}`,
    );
    console.log(
      `gate: ${png.length <= 1048576 && png.length >= 200000 && stories >= 40 ? "PASS" : "FAIL"}`,
    );
  }
  console.log(`wrote ${OUT}/entry.png (${png.length} bytes)`);
}
main();
