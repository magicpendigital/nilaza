// "Lời người xưa" on the server (supabase/migrations/20261129090000_book_quotes.sql + the content packet from
// scripts/build-book-quote-packet.mjs). The text checks always run; the PGlite replay runs when @electric-sql/pglite
// resolves or NILAZA_PGLITE_MODULE names its dist/index.js, and is skipped otherwise. The replay compares the SQL pick
// with the former app pick, still used by the share page (apps/web/src/lib/shareLanding.ts, copied below and pinned by text checks) for
// 400+ consecutive dates, library-wide and per book. Nothing here touches a remote database.
import assert from "node:assert/strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { approvedBooks, buildBookQuotePacket, latestPacket, readBookOrder, readBookQuoteFiles, sha256 } from "./build-book-quote-packet.mjs";

const read = (file) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const migration = read("supabase/migrations/20261129090000_book_quotes.sql");
const contentTs = read("apps/mobile/src/features/bookQuote/content.ts");
const webTs = read("apps/web/src/lib/shareLanding.ts");
const order = readBookOrder();
const files = readBookQuoteFiles();
const packet = buildBookQuotePacket(files, order);

async function loadPglite() {
  const target = process.env.NILAZA_PGLITE_MODULE;
  try { return (await import(target ? pathToFileURL(target).href : "@electric-sql/pglite")).PGlite; } catch { return null; }
}

// --- The pick the app used before the server phase, still in shareLanding.ts (text checks below pin it). ---
function stableHash(input) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}
const visible = (file) => (file.review.status === "approved" ? file.items : []);
const byBook = Object.fromEntries(files.map(({ file }) => [file.book, file]));
function jsPickBook(book, dateKey) {
  const items = byBook[book] ? visible(byBook[book]) : [];
  if (!items.length) return null;
  return { book, id: items[stableHash(`${dateKey}|${book}`) % items.length].id };
}
function jsDaily(dateKey) {
  const pool = order.filter((book) => byBook[book] && visible(byBook[book]).length > 0)
    .flatMap((book) => visible(byBook[book]).map((item) => ({ book, id: item.id })));
  if (!pool.length) return null;
  return pool[stableHash(`${dateKey}|library`) % pool.length];
}
const dateKeyOf = (ms) => new Date(ms).toISOString().slice(0, 10);

test("JS copy matches the share page's pick, and the app keeps the same book order", () => {
  assert.match(webTs, /let hash = 0x811c9dc5;\n\s+for \(let index = 0; index < input\.length; index \+= 1\) \{\n\s+hash \^= input\.charCodeAt\(index\);\n\s+hash = Math\.imul\(hash, 0x01000193\) >>> 0;\n\s+\}\n\s+return hash >>> 0;/);
  assert.match(webTs, /quoteHash\(`\$\{dateKey\}\|library`\) % total/);
  // The app no longer picks a line itself (the server does); it only keeps the order the packet reads.
  assert.ok(!/stableHash|pickBookQuote|dailyBookQuote/.test(contentTs));
  assert.match(contentTs, /export const bookQuoteBookOrder: BookQuoteBookId\[\] = \["dao-duc-kinh", "suy-tuong", "kinh-phap-cu", "binh-phap-ton-tu", "kinh-dich"\];/);
  assert.deepEqual(order, ["dao-duc-kinh", "suy-tuong", "kinh-phap-cu", "binh-phap-ton-tu", "kinh-dich"]);
});

test("migration text: RLS on, no policies, revokes, definer + search_path, only the public getter is granted", () => {
  for (const table of ["book_quote_books", "book_quote_items"]) {
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security;`));
  }
  assert.ok(!/create policy/i.test(migration));
  assert.match(migration, /revoke all on table public\.book_quote_books, public\.book_quote_items from public, anon, authenticated, service_role;/);
  assert.match(migration, /grant select on table public\.book_quote_books, public\.book_quote_items to service_role;/);
  assert.ok(!/grant [^;]* on table [^;]* to [^;]*(anon|authenticated)/i.test(migration));
  assert.match(migration, /needs Owner approval to run/);
  assert.match(migration, /^-- Rollback \(Owner-approved/m);
  for (const body of migration.split("create function ").slice(1)) {
    assert.match(body.slice(0, 300), /set search_path = ''/, body.slice(0, 60));
  }
  assert.match(migration, /create function public\.get_book_quote_of_day\(book_input text default null, date_input date default null\) returns jsonb\nlanguage sql stable security definer set search_path = ''/);
  assert.match(migration, /\(now\(\) at time zone 'Asia\/Ho_Chi_Minh'\)::date/);
  // A client date is honoured only inside Vietnam today - 30 .. today; anything else falls back to today.
  assert.match(migration, /case when date_input is not null and date_input between today\.d - 30 and today\.d then date_input else today\.d end/);
  const publicFunctions = migration.match(/create function public\.[a-z_]+\([^)]*\)/g);
  assert.deepEqual(publicFunctions, ["create function public.get_book_quote_of_day(book_input text default null, date_input date default null)"]);
  const grants = migration.match(/grant execute on function [^;]*;/g) ?? [];
  assert.deepEqual(grants, ["grant execute on function public.get_book_quote_of_day(text, date) to anon, authenticated;"]);
  assert.match(migration, /revoke all on function nilaza_private\.book_quote_hash\(text\), nilaza_private\.book_quote_of_date\(date, text\) from public, anon, authenticated;/);
  assert.match(migration, /revoke all on function public\.get_book_quote_of_day\(text, date\) from public, anon, authenticated;/);
  assert.ok(!/security definer/.test(migration.slice(migration.indexOf("create function nilaza_private.book_quote_of_date"), migration.indexOf("create function public.get_book_quote_of_day"))));
  assert.ok(!/delete from|drop table(?! if exists)/i.test(migration.replace(/^--.*$/gm, "")));
});

test("packet: deterministic, matches the committed file, approved content only", () => {
  assert.equal(buildBookQuotePacket(files, order), packet);
  const latest = latestPacket();
  assert.ok(latest, "no committed packet");
  assert.equal(read(latest), packet, "committed packet is stale: run node scripts/build-book-quote-packet.mjs");
  assert.match(sha256(packet), /^[0-9a-f]{64}$/);
  assert.ok(!/\d{4}-\d{2}-\d{2}T|\b20\d{6}\b/.test(packet), "no timestamp inside the packet");
  assert.match(packet, /^begin;$/m);
  assert.match(packet, /^commit;\n$/m);
  // Every approved line is in, nothing else.
  for (const file of approvedBooks(files, order)) {
    for (const item of file.items) assert.ok(packet.includes(`('${file.book}', '${item.id}', `), item.id);
  }
  // A draft file is never imported, even next to approved ones.
  const draft = structuredClone(files[0]);
  draft.file.review.status = "draft";
  draft.file.items = draft.file.items.map((item) => ({ ...item, id: `${item.id}-draftonly`, quote: { vi: "BẢN NHÁP KHÔNG ĐƯỢC LÊN", en: "DRAFT MUST NOT SHIP" } }));
  const withDraft = buildBookQuotePacket([draft, ...files.slice(1)], order);
  assert.ok(!withDraft.includes("draftonly") && !withDraft.includes("DRAFT MUST NOT SHIP"));
  assert.ok(!withDraft.includes(`('${draft.file.book}', 0,`));
  // Only drafts: refuse rather than hide everything.
  assert.throws(() => buildBookQuotePacket([draft], order), /No approved/);
});

const baseSchema = `
create role anon; create role authenticated; create role service_role bypassrls;
create schema nilaza_private;
`;

test("PGlite: SQL pick = JS pick for 400+ dates, library and each book; shape, nulls, privileges, idempotent packet", async (t) => {
  const PGlite = await loadPglite();
  if (!PGlite) { t.skip("PGlite not installed; set NILAZA_PGLITE_MODULE to @electric-sql/pglite/dist/index.js"); return; }
  const db = await PGlite.create();
  try {
    await db.exec(baseSchema);
    await db.exec(migration);
    const asRole = (role, sql, params = []) => db.transaction(async (tx) => {
      await tx.exec(`set local role ${role}`);
      return (await tx.query(sql, params)).rows;
    });
    const ofDate = async (dateKey, book = null) =>
      (await db.query("select nilaza_private.book_quote_of_date($1::date, $2) as q", [dateKey, book])).rows[0].q;

    // Empty library: null for everyone.
    assert.equal(await ofDate("2026-11-29"), null);
    assert.equal((await asRole("anon", "select public.get_book_quote_of_day() as q"))[0].q, null);

    // FNV-1a in SQL equals the JS hash on the strings the pick uses.
    for (const input of ["", "a", "2026-11-29|library", "2026-11-29|kinh-dich", "1999-12-31|dao-duc-kinh"]) {
      const sqlHash = (await db.query("select nilaza_private.book_quote_hash($1) as h", [input])).rows[0].h;
      assert.equal(Number(sqlHash), stableHash(input), input);
    }

    await db.exec(packet);
    await db.exec(packet); // idempotent
    const counts = (await db.query("select (select count(*) from public.book_quote_books where active)::int as books, (select count(*) from public.book_quote_items where active)::int as items, (select count(*) from public.book_quote_items)::int as rows")).rows[0];
    const approved = approvedBooks(files, order);
    const total = approved.reduce((sum, file) => sum + file.items.length, 0);
    assert.deepEqual(counts, { books: approved.length, items: total, rows: total });

    // 420 consecutive dates (crosses month and year ends and the 2028 leap day), library + every approved book.
    const start = Date.UTC(2026, 10, 1);
    let compared = 0;
    for (let day = 0; day < 420; day += 1) {
      const dateKey = dateKeyOf(start + day * 86400000);
      const expected = jsDaily(dateKey);
      const actual = await ofDate(dateKey);
      assert.deepEqual({ book: actual.book, id: actual.item.id }, expected, `library ${dateKey}`);
      compared += 1;
      for (const file of approved) {
        const bookExpected = jsPickBook(file.book, dateKey);
        const bookActual = await ofDate(dateKey, file.book);
        assert.deepEqual({ book: bookActual.book, id: bookActual.item.id }, bookExpected, `${file.book} ${dateKey}`);
        compared += 1;
      }
    }
    assert.equal(compared, 420 * (approved.length + 1));
    // A few far dates too.
    for (const dateKey of ["2024-02-29", "2030-01-01", "2099-12-31"]) {
      assert.equal((await ofDate(dateKey)).item.id, jsDaily(dateKey).id, dateKey);
    }

    // Unknown, blank or malformed book -> null.
    for (const book of ["unknown-book", "", "Kinh-Dich", "kinh-dich ", "library", "x".repeat(500)]) {
      assert.equal(await ofDate("2026-11-29", book), null, JSON.stringify(book));
      assert.equal((await asRole("anon", "select public.get_book_quote_of_day($1) as q", [book]))[0].q, null);
    }

    // Public function: today's Vietnam date, documented shape, same line as the internal pick for that date.
    const vnToday = dateKeyOf(Date.now() + 7 * 3600000);
    for (const role of ["anon", "authenticated"]) {
      const quote = (await asRole(role, "select public.get_book_quote_of_day() as q"))[0].q;
      const serverDate = (await db.query("select to_char((now() at time zone 'Asia/Ho_Chi_Minh')::date, 'YYYY-MM-DD') as d")).rows[0].d;
      assert.equal(serverDate, vnToday);
      assert.equal(quote.dateKey, vnToday);
      assert.deepEqual(Object.keys(quote).sort(), ["book", "bookTitle", "dateKey", "item", "personaId", "source"]);
      assert.deepEqual(Object.keys(quote.item).sort(), ["gloss", "id", "question", "quote", "ref"]);
      for (const key of ["ref", "quote", "gloss", "question"]) assert.deepEqual(Object.keys(quote.item[key]).sort(), ["en", "vi"]);
      assert.deepEqual(Object.keys(quote.bookTitle).sort(), ["en", "vi"]);
      assert.deepEqual(Object.keys(quote.source).sort(), ["englishBase", "original", "vietnamese"]);
      assert.equal(quote.item.id, jsDaily(vnToday).id);
      const file = byBook[quote.book];
      const item = file.items.find((entry) => entry.id === quote.item.id);
      assert.deepEqual(quote.item, { id: item.id, ref: item.ref, quote: item.quote, gloss: item.gloss, question: item.question });
      assert.equal(quote.personaId, file.personaId);
      assert.deepEqual(quote.bookTitle, file.title);
      assert.deepEqual(quote.source, file.source);
      const bookQuote = (await asRole(role, "select public.get_book_quote_of_day('kinh-dich') as q"))[0].q;
      assert.equal(bookQuote.book, "kinh-dich");
      assert.equal(bookQuote.item.id, jsPickBook("kinh-dich", vnToday).id);
    }

    // Share-link date: inside Vietnam today - 30 .. today it is honoured; null, future or older falls back to today.
    const vnDay = (offset) => dateKeyOf(Date.now() + 7 * 3600000 + offset * 86400000);
    const call = async (role, book, date) =>
      (await asRole(role, "select public.get_book_quote_of_day($1, $2::date) as q", [book, date]))[0].q;
    for (const role of ["anon", "authenticated"]) {
      for (const offset of [0, -1, -7, -29, -30]) {
        const dateKey = vnDay(offset);
        const quote = await call(role, null, dateKey);
        assert.equal(quote.dateKey, dateKey, `past ${offset}`);
        assert.deepEqual({ book: quote.book, id: quote.item.id }, jsDaily(dateKey), `past ${offset}`);
        const bookQuote = await call(role, "kinh-phap-cu", dateKey);
        assert.equal(bookQuote.dateKey, dateKey);
        assert.equal(bookQuote.item.id, jsPickBook("kinh-phap-cu", dateKey).id);
      }
      const today = await call(role, null, null);
      assert.equal(today.dateKey, vnToday);
      assert.deepEqual(today, (await asRole(role, "select public.get_book_quote_of_day() as q"))[0].q);
      for (const date of [vnDay(1), vnDay(2), vnDay(365), vnDay(-31), vnDay(-400), "1900-01-01", "2999-12-31"]) {
        const quote = await call(role, null, date);
        assert.equal(quote.dateKey, vnToday, `fallback ${date}`);
        assert.deepEqual(quote, today, `fallback ${date}`);
        assert.equal((await call(role, "kinh-dich", date)).dateKey, vnToday);
      }
      assert.equal(await call(role, "unknown-book", vnDay(-1)), null);
      // Not a date at all: refused by the parameter type, nothing returned.
      await assert.rejects(call(role, null, "not-a-date"));
    }

    // Clients cannot read the tables, call the internal pick (any date) or the hash.
    for (const role of ["anon", "authenticated"]) {
      await assert.rejects(asRole(role, "select * from public.book_quote_books"));
      await assert.rejects(asRole(role, "select * from public.book_quote_items"));
      await assert.rejects(asRole(role, "select nilaza_private.book_quote_of_date('2027-01-01'::date, null)"));
      await assert.rejects(asRole(role, "select nilaza_private.book_quote_hash('x')"));
      await assert.rejects(asRole(role, "insert into public.book_quote_books(id, sort_order, persona_id, title_vi, title_en, source_original, source_english_base, source_vietnamese) values ('x', 9, 'p', 't', 't', '', '', '')"));
    }
    assert.equal((await asRole("service_role", "select count(*)::int as n from public.book_quote_items where active"))[0].n, total);

    // A later packet without one book hides it: its line is null and the library pick moves to the remaining books.
    const dropped = order[1];
    const smaller = buildBookQuotePacket(files.filter(({ file }) => file.book !== dropped), order);
    await db.exec(smaller);
    assert.equal(await ofDate("2026-11-29", dropped), null);
    const remaining = Object.fromEntries(Object.entries(byBook).filter(([book]) => book !== dropped));
    for (let day = 0; day < 60; day += 1) {
      const dateKey = dateKeyOf(start + day * 86400000);
      const pool = order.filter((book) => remaining[book]).flatMap((book) => remaining[book].items.map((item) => item.id));
      assert.equal((await ofDate(dateKey)).item.id, pool[stableHash(`${dateKey}|library`) % pool.length], dateKey);
    }
    // Re-applying the full packet restores it exactly.
    await db.exec(packet);
    assert.equal((await ofDate("2026-11-29", dropped)).item.id, jsPickBook(dropped, "2026-11-29").id);
    assert.equal((await ofDate("2026-11-29")).item.id, jsDaily("2026-11-29").id);
  } finally {
    await db.close();
  }
});
