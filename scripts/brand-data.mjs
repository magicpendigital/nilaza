#!/usr/bin/env node
// Bộ dữ liệu thương hiệu cho marketing.
//   node scripts/brand-data.mjs                 kiểm dữ liệu
//   node scripts/brand-data.mjs --write         xuất lại bản cho mca
//   node scripts/brand-data.mjs --lint <tệp>    kiểm chữ của một nháp
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dir = "packages/growth-nilaza/brand-data";
const read = (p) => readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n");
const json = (p) => JSON.parse(read(p));
const sha = (p) => createHash("sha256").update(readFileSync(join(root, p))).digest("hex");

export function lintText(text, data) {
  const low = text.normalize("NFC").toLowerCase();
  const hits = [...data.bannedWords, ...data.productStatus.neverSay]
    .filter((w) => {
      const word = w.normalize("NFC").toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(?<![\\p{L}\\p{N}])${word}(?![\\p{L}\\p{N}])`, "u").test(low);
    });
  return [...new Set(hits)];
}

export function guideFor(data) {
  const q = (s) => JSON.stringify(s);
  const list = (xs) => xs.map((x) => `  - ${q(x)}`).join("\n");
  const claims = data.claims.map((c) => [
    `  - id: ${c.id}`, `    text: ${q(c.text)}`, `    source: ${c.sourceRef.startsWith("http") ? "public_page" : "ceo"}`,
    `    checked: ${q(c.checked)}`, `    expires: ${q(c.expires)}`, `    status: ${c.status}`].join("\n")).join("\n");
  const c = data.character;
  return `---
name: ${data.identity.name}
colors:
  background: "${data.palette.ivory}"
  text: "${data.palette.charcoal}"
  accent: "${data.palette.teal}"
fonts:
  heading: Playfair Display
  body: Inter
logo: assets/logo-horizontal-charcoal.png
voice: ${q(`${data.voice.traits.join(", ")}. ${data.voice.notes.join(". ")}.`)}
banned_words:
${list(data.bannedWords)}
good_examples:
${list(data.goodExamples.map((g) => g.text))}
claims:
${claims}
forbidden_claims:
${list(data.forbiddenClaims)}
sources:
  colors: ai
  fonts: ai
  logo: ai
  voice: ai
  banned_words: ai
  good_examples: ai
---

<!-- Tệp do scripts/brand-data.mjs xuất từ brand-data.json phiên bản ${data.version}. Không sửa tay. -->

Chữ chuẩn là EB Garamond và Hanken Grotesk. mca chưa có hai chữ này nên khai Playfair Display và Inter thay tạm; ảnh và phim đăng thật phải dùng chữ chuẩn trong repo.

## Sản phẩm
${data.identity.introVi} ${data.productStatus.sayVi} Lời mời duy nhất: «${data.cta.vi}». ${data.cta.onlyWhere}

## Nhân vật
${c.who}
Giữ: ${c.mustKeep.join("; ")}.
Không: ${c.never.join("; ")}.

## Năm dòng nội dung
${data.contentLines.map((l) => `- ${l.name} (${l.sharePercent}%): ${l.tells}; ${l.limit}.`).join("\n")}

## Sản xuất
${data.production.mix} ${data.production.imageText} ${data.production.appScreens}

## Facebook
${data.channels.facebook.caption}. ${data.channels.facebook.publish}.

## Sai một điều là dừng
${data.quality.safetyStop.map((s) => `- ${s}.`).join("\n")}
`;
}

export function check(data, today = new Date().toISOString().slice(0, 10)) {
  const bad = [];
  const brand = json("packages/content/data/brand-identity.json");
  const truth = json("packages/growth-nilaza/product-truth.json");
  if (JSON.stringify(data.palette) !== JSON.stringify(brand.palette)) bad.push("Bảng màu lệch brand-identity.json");
  if (data.identity.taglineVi !== brand.copy.vi.tagline || data.identity.taglineEn !== brand.copy.en.tagline) bad.push("Câu thương hiệu lệch brand-identity.json");
  for (const f of [...data.logo.files, ...data.character.files]) {
    if (!existsSync(join(root, f.path))) bad.push(`Thiếu tệp ${f.path}`);
    else if (sha(f.path) !== f.sha256) bad.push(`Tệp đã đổi so với bản duyệt: ${f.path}`);
    if (data.retired.some((r) => f.path === r.path || (r.path.endsWith("/") && f.path.startsWith(r.path)))) bad.push(`Tệp đang dùng lại nằm trong danh sách bỏ: ${f.path}`);
  }
  for (const f of [data.typography.heading, data.typography.body]) if (!existsSync(join(root, f.path))) bad.push(`Thiếu chữ ${f.path}`);
  for (const c of data.claims) {
    if (c.expires < today) bad.push(`${c.id} hết hạn ${c.expires}`);
    if (c.status !== "approved") continue;
    const src = truth.features.flatMap((f) => f.claims).find((x) => x.id === c.sourceRef.split("#")[1]);
    if (!src) bad.push(`${c.id} ghi đã duyệt nhưng không có trong product-truth.json`);
    else if (!src.status.includes("public") || src.copy.vi !== c.text || src.expiresAt.slice(0, 10) !== c.expires) bad.push(`${c.id} lệch product-truth.json`);
  }
  if (data.productStatus.recheckBy < today) bad.push(`Tình trạng sản phẩm quá hạn kiểm lại (${data.productStatus.recheckBy})`);
  if (data.contentLines.reduce((n, l) => n + l.sharePercent, 0) !== 100) bad.push("Tỷ lệ năm dòng không đủ 100%");
  for (const t of [data.cta.vi, ...data.goodExamples.map((g) => g.text), ...data.claims.map((c) => c.text)]) {
    const hit = lintText(t, data);
    if (hit.length) bad.push(`Câu mẫu «${t}» chứa từ cấm: ${hit.join(", ")}`);
  }
  if (!existsSync(join(root, dir, "mca-guide.md")) || read(`${dir}/mca-guide.md`) !== guideFor(data)) bad.push("mca-guide.md cũ; chạy lại với --write");
  return bad;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = json(`${dir}/brand-data.json`);
  const [mode, file] = process.argv.slice(2);
  if (mode === "--lint") {
    const hits = lintText(readFileSync(resolve(file), "utf8"), data);
    console.log(hits.length ? `Có từ cấm: ${hits.join(", ")}` : "Không có từ cấm.");
    process.exitCode = hits.length ? 1 : 0;
  } else {
    if (mode === "--write") writeFileSync(join(root, dir, "mca-guide.md"), guideFor(data));
    const bad = check(data);
    console.log(bad.length ? bad.map((b) => `- ${b}`).join("\n") : `Bộ dữ liệu thương hiệu ${data.version}: đạt.`);
    process.exitCode = bad.length ? 1 : 0;
  }
}
