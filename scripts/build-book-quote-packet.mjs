#!/usr/bin/env node
// "Lời người xưa" content packet (record docs/feature-plans/book-quote-server-2026-11-29.json).
// Turns the APPROVED files in packages/content/data/book-quotes/ (review.status === "approved", the app's draft gate in
// apps/mobile/src/features/bookQuote/content.ts) into one idempotent SQL packet for the tables of
// supabase/migrations/20261129090000_book_quotes.sql:
//   - every book and line is first marked inactive, then the approved ones are upserted as active with their book order
//     (bookQuoteBookOrder in content.ts) and file order (position), so lines or books no longer approved disappear;
//   - one transaction, deterministic text (no timestamps inside; only the file name carries the date).
// Usage:
//   node scripts/build-book-quote-packet.mjs            write supabase/content-packets/book-quotes/book-quotes-<YYYYMMDD>.sql
//                                                       (Vietnam date) unless the latest packet already has this content
//   node scripts/build-book-quote-packet.mjs --date 20261129
//   node scripts/build-book-quote-packet.mjs --check    fail when the latest committed packet differs from the files
// Prints the packet's sha256 (LF bytes). Nothing here touches a database: the Owner approves the sha256 and runs it.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const bookQuoteDataDir = path.join(root, "packages/content/data/book-quotes");
export const bookQuotePacketDir = path.join(root, "supabase/content-packets/book-quotes");
const contentTsPath = path.join(root, "apps/mobile/src/features/bookQuote/content.ts");
const textFields = ["ref", "quote", "gloss", "question"];

/** bookQuoteBookOrder as written in content.ts (the app's book order is the single source). */
export function readBookOrder(source = fs.readFileSync(contentTsPath, "utf8")) {
  const match = /export const bookQuoteBookOrder:[^=]*=\s*\[([^\]]*)\]/.exec(source);
  if (!match) throw new Error("bookQuoteBookOrder not found in content.ts");
  const order = [...match[1].matchAll(/"([a-z0-9-]+)"/g)].map((entry) => entry[1]);
  if (!order.length || new Set(order).size !== order.length) throw new Error("bookQuoteBookOrder is empty or repeats a book");
  return order;
}

export function readBookQuoteFiles(dir = bookQuoteDataDir) {
  return fs.readdirSync(dir).filter((name) => name.endsWith(".json")).sort()
    .map((name) => ({ name, file: JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")) }));
}

const isText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max && !value.includes("\u0000");
const isText2 = (value, max) => Boolean(value) && isText(value.vi, max) && isText(value.en, max);

function checkFile(name, file, order) {
  const where = `${name}`;
  if (!order.includes(file.book)) throw new Error(`${where}: book ${file.book} is not in bookQuoteBookOrder`);
  if (`${file.book}.json` !== name) throw new Error(`${where}: file name does not match book ${file.book}`);
  if (!isText(file.personaId, 120)) throw new Error(`${where}: personaId missing`);
  if (!isText2(file.title, 300)) throw new Error(`${where}: title missing`);
  for (const key of ["original", "englishBase", "vietnamese"]) {
    if (typeof file.source?.[key] !== "string" || file.source[key].length > 1000) throw new Error(`${where}: source.${key} missing`);
  }
  if (!Array.isArray(file.items) || !file.items.length) throw new Error(`${where}: no items`);
  const ids = new Set();
  for (const item of file.items) {
    if (!isText(item?.id, 120) || ids.has(item.id)) throw new Error(`${where}: missing or repeated item id ${item?.id}`);
    ids.add(item.id);
    if (!isText2(item.ref, 300)) throw new Error(`${where}: ${item.id} ref missing`);
    for (const key of ["quote", "gloss", "question"]) if (!isText2(item[key], 4000)) throw new Error(`${where}: ${item.id} ${key} missing`);
  }
}

/** Only approved files, in book order. Drafts and "reviewed" files are never imported. */
export function approvedBooks(files, order) {
  const approved = files.filter(({ file }) => file?.review?.status === "approved");
  for (const { name, file } of approved) checkFile(name, file, order);
  const seen = new Set();
  for (const { file } of approved) {
    if (seen.has(file.book)) throw new Error(`book ${file.book} appears twice`);
    seen.add(file.book);
  }
  return approved.map(({ file }) => file).sort((a, b) => order.indexOf(a.book) - order.indexOf(b.book));
}

const sql = (value) => `'${String(value).replace(/'/g, "''")}'`;

export function buildBookQuotePacket(files, order) {
  const books = approvedBooks(files, order);
  if (!books.length) throw new Error("No approved book quote file: refusing to build a packet that would hide everything");
  const total = books.reduce((sum, file) => sum + file.items.length, 0);
  const lines = [
    "-- \"Lời người xưa\" content packet, generated by scripts/build-book-quote-packet.mjs from the approved files in",
    "-- packages/content/data/book-quotes/. Do not edit by hand: regenerate and check with --check.",
    "-- Needs supabase/migrations/20261129090000_book_quotes.sql applied first. Needs Owner approval to run (by sha256).",
    "-- Idempotent: marks every book and line inactive, then upserts the approved ones as active, in one transaction.",
    `-- Books (book order): ${books.map((file) => `${file.book} ${file.items.length}`).join(", ")}; lines: ${total}.`,
    "begin;",
    "set local standard_conforming_strings = on;",
    "update public.book_quote_items set active = false, updated_at = now() where active;",
    "update public.book_quote_books set active = false, updated_at = now() where active;",
    "insert into public.book_quote_books (id, sort_order, persona_id, title_vi, title_en, source_original, source_english_base, source_vietnamese, active) values",
    books.map((file) => `  (${[file.book, order.indexOf(file.book), file.personaId, file.title.vi, file.title.en,
      file.source.original, file.source.englishBase, file.source.vietnamese].map((value) => typeof value === "number" ? String(value) : sql(value)).join(", ")}, true)`).join(",\n"),
    "on conflict (id) do update set sort_order = excluded.sort_order, persona_id = excluded.persona_id, title_vi = excluded.title_vi,",
    "  title_en = excluded.title_en, source_original = excluded.source_original, source_english_base = excluded.source_english_base,",
    "  source_vietnamese = excluded.source_vietnamese, active = true, updated_at = now();"
  ];
  for (const file of books) {
    lines.push(
      `-- ${file.book}: ${file.items.length} lines`,
      "insert into public.book_quote_items (book_id, item_id, position, ref_vi, ref_en, quote_vi, quote_en, gloss_vi, gloss_en, question_vi, question_en, active) values",
      file.items.map((item, position) => `  (${[sql(file.book), sql(item.id), String(position),
        ...textFields.flatMap((key) => [sql(item[key].vi), sql(item[key].en)])].join(", ")}, true)`).join(",\n"),
      "on conflict (book_id, item_id) do update set position = excluded.position, ref_vi = excluded.ref_vi, ref_en = excluded.ref_en,",
      "  quote_vi = excluded.quote_vi, quote_en = excluded.quote_en, gloss_vi = excluded.gloss_vi, gloss_en = excluded.gloss_en,",
      "  question_vi = excluded.question_vi, question_en = excluded.question_en, active = true, updated_at = now();"
    );
  }
  const expected = books.map((file) => `(${sql(file.book)}, ${file.items.length})`).join(", ");
  lines.push(
    "-- Stop (and roll back) unless exactly these books and line counts are active.",
    "do $$",
    "begin",
    `  if (select count(*) from public.book_quote_books where active) <> ${books.length}`,
    `    or (select count(*) from public.book_quote_items where active) <> ${total}`,
    "    or exists (",
    `      select 1 from (values ${expected}) as expected(book_id, line_count)`,
    "      where expected.line_count <> (select count(*) from public.book_quote_items i where i.book_id = expected.book_id and i.active))",
    "  then",
    "    raise exception 'book quote packet: active counts do not match';",
    "  end if;",
    "end",
    "$$;",
    "commit;",
    ""
  );
  return lines.join("\n");
}

export const sha256 = (text) => crypto.createHash("sha256").update(text.replace(/\r\n/g, "\n"), "utf8").digest("hex");

/** Today's date in Vietnam (UTC+7, no DST) as YYYYMMDD. */
export function vietnamDateStamp(now = new Date()) {
  return new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10).replace(/-/g, "");
}

export function latestPacket(dir = bookQuotePacketDir) {
  if (!fs.existsSync(dir)) return null;
  const names = fs.readdirSync(dir).filter((name) => /^book-quotes-\d{8}\.sql$/.test(name)).sort();
  return names.length ? path.join(dir, names[names.length - 1]) : null;
}

function main(args) {
  const packet = buildBookQuotePacket(readBookQuoteFiles(), readBookOrder());
  const latest = latestPacket();
  const latestText = latest ? fs.readFileSync(latest, "utf8").replace(/\r\n/g, "\n") : null;
  const relative = (file) => path.relative(root, file).replace(/\\/g, "/");
  if (args.includes("--check")) {
    if (!latest) {
      console.error("Book quote packet check failed: no packet in supabase/content-packets/book-quotes/. Run node scripts/build-book-quote-packet.mjs.");
      process.exit(1);
    }
    if (latestText !== packet) {
      console.error(`Book quote packet check failed: ${relative(latest)} differs from the approved files. Run node scripts/build-book-quote-packet.mjs.`);
      process.exit(1);
    }
    console.log(`Book quote packet is current: ${relative(latest)} sha256 ${sha256(packet)}`);
    return;
  }
  if (latestText === packet) {
    console.log(`Book quote packet unchanged: ${relative(latest)} sha256 ${sha256(packet)}`);
    return;
  }
  const dateIndex = args.indexOf("--date");
  const stamp = dateIndex >= 0 ? args[dateIndex + 1] : vietnamDateStamp();
  if (!/^\d{8}$/.test(stamp ?? "")) throw new Error("--date needs YYYYMMDD");
  fs.mkdirSync(bookQuotePacketDir, { recursive: true });
  const target = path.join(bookQuotePacketDir, `book-quotes-${stamp}.sql`);
  fs.writeFileSync(target, packet, "utf8");
  console.log(`Wrote ${relative(target)} sha256 ${sha256(packet)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`Book quote packet failed: ${error.message}`);
    process.exit(1);
  }
}
