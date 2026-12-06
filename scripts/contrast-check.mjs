#!/usr/bin/env node
// Small-text contrast check (Owner rule 06/12/2026): text below 14px must reach 7:1 in both themes.
// Dependency-free. Reads the two palettes from apps/mobile/src/theme.ts and applies the WCAG 2.x
// relative-luminance formula, compositing translucent tints over the surface below them.
//
//   node scripts/contrast-check.mjs            print the table, exit 1 when a required pair is below its minimum
//   node scripts/contrast-check.mjs --markdown print the table as Markdown
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const themeSource = fs.readFileSync(path.join(root, "apps/mobile/src/theme.ts"), "utf8");

function readPalette(name) {
  const match = new RegExp(`export const ${name}[^=]*= \\{([\\s\\S]*?)\\n\\};`).exec(themeSource);
  if (!match) throw new Error(`Palette ${name} not found in theme.ts`);
  const palette = {};
  for (const entry of match[1].matchAll(/^\s*(\w+):\s*"([^"]+)"/gm)) palette[entry[1]] = entry[2];
  return palette;
}

export function parseColor(value) {
  const v = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(v)) return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1);
  const m = /^rgba?\(([^)]+)\)$/.exec(v);
  if (m) {
    const p = m[1].split(",").map(Number);
    return [p[0], p[1], p[2], p[3] === undefined ? 1 : p[3]];
  }
  throw new Error(`Unsupported colour: ${value}`);
}

export function luminance([r, g, b]) {
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function over(front, back) {
  return [0, 1, 2].map((i) => front[i] * front[3] + back[i] * (1 - front[3])).concat(1);
}

export function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const palettes = { dark: readPalette("colors"), light: readPalette("lightColors") };

// A colour is a palette role ("textSmall"), a role with opacity ("teal@0.18") or a literal ("#eee4d2").
function resolve(theme, token) {
  const [name, opacity] = token.split("@");
  const base = parseColor(name.startsWith("#") || name.startsWith("rgb") ? name : palettes[theme][name] ?? (() => { throw new Error(`Unknown role ${name}`); })());
  return opacity === undefined ? base : [base[0], base[1], base[2], base[3] * Number(opacity)];
}

// [area, theme, text, layers from the page upwards, minimum, note]
const pairs = [
  // App, light theme
  ["App", "light", "textSmall", ["charcoal"], 7, "chữ nhỏ trên nền trang"],
  ["App", "light", "textSmall", ["cardDark"], 7, "chữ nhỏ trên thẻ"],
  ["App", "light", "labelGold", ["charcoal"], 7, "nhãn nhỏ (trước là nâu vàng) trên nền trang"],
  ["App", "light", "labelGold", ["cardDark"], 7, "nhãn nhỏ trên thẻ"],
  ["App", "light", "gold", ["charcoal"], 7, "nhãn xanh cổ vịt trên nền trang"],
  ["App", "light", "textMid", ["surfaceHigh"], 7, "chữ nhỏ trên ô nổi #EEE4D2"],
  ["App", "light", "textMid", ["charcoal", "accentSoft"], 7, "chữ nhỏ trên ô xanh nhạt"],
  ["App", "light", "textMid", ["charcoal", "selection"], 7, "chữ nhỏ trên dòng đang chọn"],
  ["App", "light", "textBody", ["charcoal", "teal@0.22"], 7, "chữ nhỏ trên ô xanh đậm hơn"],
  ["App", "light", "ivory", ["charcoal", "accentSoft"], 7, "nhãn tab đang chọn"],
  ["App", "light", "charcoal", ["errorText"], 4.5, "nút Xóa: chữ 15px trên nền đỏ"],
  ["App", "light", "errorText", ["charcoal"], 4.5, "dòng báo lỗi 14px (không còn là chữ nhỏ)"],
  // App, dark theme
  ["App", "dark", "textSmall", ["charcoal"], 7, "chữ nhỏ trên nền trang"],
  ["App", "dark", "textSmall", ["cardDark"], 7, "chữ nhỏ trên thẻ"],
  ["App", "dark", "labelGold", ["charcoal"], 7, "nhãn vàng trên nền trang"],
  ["App", "dark", "labelGold", ["cardDark"], 7, "nhãn vàng trên thẻ"],
  ["App", "dark", "labelGold", ["panel"], 7, "nhãn vàng trên bảng"],
  ["App", "dark", "labelGold", ["surfaceContainer"], 7, "nhãn vàng trên ô chứa"],
  ["App", "dark", "textMid", ["surfaceHigh"], 7, "chữ nhỏ trên ô nổi"],
  ["App", "dark", "textMid", ["surfaceHighest"], 7, "chữ nhỏ trên ô nổi cao nhất"],
  ["App", "dark", "textMid", ["cardDark", "accentSoft"], 7, "chữ nhỏ trên ô vàng nhạt"],
  ["App", "dark", "textMid", ["cardDark", "selection"], 7, "chữ nhỏ trên dòng đang chọn"],
  ["App", "dark", "textBody", ["cardDark", "rose@0.16"], 7, "chữ nhỏ trên ô hồng nhạt"],
  ["App", "dark", "ivory", ["cardDark", "accentSoft"], 7, "nhãn tab đang chọn"],
  ["App", "dark", "charcoal", ["errorText"], 4.5, "nút Xóa: chữ 15px trên nền đỏ hồng"],
  ["App", "dark", "errorText", ["cardDark"], 4.5, "dòng báo lỗi 14px (không còn là chữ nhỏ)"],
  // Website (apps/web/src/styles), light theme and the cream sections of the dark theme
  ["Web", "light", "#55504c", ["#f7f1e6"], 7, "chữ rất nhỏ trên nền trang"],
  ["Web", "light", "#55504c", ["#fffaf1"], 7, "chữ rất nhỏ trên thẻ"],
  ["Web", "light", "#0e5a5a", ["#f7f1e6"], 7, "nhãn xanh trên nền trang"],
  ["Web", "light", "#0e5a5a", ["#fffaf1"], 7, "nhãn xanh trên thẻ"],
  ["Web", "light", "#4a4648", ["#eee4d2"], 7, "nhãn nhỏ trên dải #EEE4D2"],
  ["Web", "light", "#151416", ["#eee4d2", "rgba(14, 90, 90, 0.08)"], 7, "nhãn trạng thái Đã có"],
  ["Web", "light", "#151416", ["#eee4d2", "rgba(201, 164, 92, 0.12)"], 7, "nhãn Beta trên dải #EEE4D2"],
  ["Web", "light", "#151416", ["#fffaf1", "rgba(201, 164, 92, 0.12)"], 7, "nhãn Beta trên thẻ"],
  ["Web", "light", "#0e5a5a", ["#eee4d2"], 4.5, "liên kết 14px trên dải #EEE4D2 (không còn là chữ nhỏ)"]
];

const rows = pairs.map(([area, theme, text, layers, minimum, note]) => {
  let bg = null;
  for (const layer of layers) {
    const colour = resolve(theme, layer);
    bg = bg ? over(colour, bg) : colour;
  }
  const fg = over(resolve(theme, text), bg);
  const ratio = contrast(fg, bg);
  return { area, theme, text, on: layers.join(" + "), ratio, minimum, note, pass: ratio >= minimum };
});

const markdown = process.argv.includes("--markdown");
if (markdown) {
  console.log("| Nơi | Giao diện | Chữ | Nền | Tỷ lệ | Mức cần | Ghi chú |");
  console.log("|---|---|---|---|---|---|---|");
  for (const r of rows) console.log(`| ${r.area} | ${r.theme === "light" ? "Sáng" : "Tối"} | ${r.text} | ${r.on} | ${r.ratio.toFixed(2)}:1 | ${r.minimum}:1 | ${r.note} |`);
} else {
  for (const r of rows) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.ratio.toFixed(2).padStart(5)} (>= ${r.minimum})  ${r.area} ${r.theme.padEnd(5)} ${r.text} on ${r.on} — ${r.note}`);
}
const failed = rows.filter((r) => !r.pass);
if (failed.length) {
  console.error(`${failed.length} pair(s) below the required contrast.`);
  process.exit(1);
}
if (!markdown) console.log(`Contrast check passed: ${rows.length} pairs.`);
