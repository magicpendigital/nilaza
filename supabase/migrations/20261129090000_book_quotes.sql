-- "Lời người xưa" (book_quote) on the server, phase A (Owner decisions 28-29/11/2026, docs/proposals/
-- STARTUP_GATE_SERVER_CONTENT_2026-11-27.vi.md "Việc 2"). Record: docs/feature-plans/book-quote-server-2026-11-29.json.
-- - public.book_quote_books / public.book_quote_items: the approved books and their lines (Nilaza's translation,
--   commentary and question). Written only by Owner-approved content packets
--   (supabase/content-packets/book-quotes/, built by scripts/build-book-quote-packet.mjs from the approved files in
--   packages/content/data/book-quotes/). Clients never read the tables: RLS on, no policies, no client grants.
-- - get_book_quote_of_day(book_input, date_input): anon + authenticated. Returns the ONE line of one day,
--   library-wide (book_input null) or from one book, or null (unknown / inactive book, empty library).
--   date_input null = today in Vietnam (Asia/Ho_Chi_Minh, server clock). A share link may ask for the day it was shared:
--   only dates from Vietnam today - 30 days through Vietnam today are honoured; any other date (future, older, or
--   null) falls back to Vietnam today. The answer's dateKey always says which day was used, so a caller can tell a
--   fallback apart. The device date is never trusted beyond that 31-day window, so nobody can walk the calendar to
--   pull other lines (at most 31 days x (library + each book) lines are reachable at any moment).
-- - The pick is the app's pick (apps/mobile/src/features/bookQuote/content.ts dailyBookQuote / pickBookQuote, and
--   apps/web/src/lib/shareLanding.ts): FNV-1a 32-bit over '<YYYY-MM-DD>|library' across every active line of every
--   active book in book order (sort_order) then file order (position), modulo the count; '<YYYY-MM-DD>|<book>' within
--   one book. The JS hashes UTF-16 code units; the hashed strings are ASCII only (date + book id, enforced by the
--   book id check below), so one character = one code unit = one byte. scripts/book-quote-sql.test.mjs replays this
--   file in PGlite and compares the SQL pick with the JS pick over 400+ dates.
-- Nothing is applied by this file on its own: it needs Owner approval to run. The content packet is approved and run
-- separately (by its sha256) after this file.
-- Rollback (Owner-approved; apps then get an error from the RPC and show their offline / cached state, so roll back
-- only together with a build that no longer calls it):
--   drop function if exists public.get_book_quote_of_day(text, date), nilaza_private.book_quote_of_date(date, text),
--     nilaza_private.book_quote_hash(text);
--   drop table if exists public.book_quote_items, public.book_quote_books;
create schema if not exists nilaza_private;

create table public.book_quote_books (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(id) <= 64),
  sort_order integer not null check (sort_order >= 0),
  persona_id text not null check (char_length(persona_id) between 1 and 120),
  title_vi text not null check (char_length(title_vi) between 1 and 300),
  title_en text not null check (char_length(title_en) between 1 and 300),
  source_original text not null check (char_length(source_original) <= 1000),
  source_english_base text not null check (char_length(source_english_base) <= 1000),
  source_vietnamese text not null check (char_length(source_vietnamese) <= 1000),
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create unique index book_quote_books_active_order on public.book_quote_books(sort_order) where active;

create table public.book_quote_items (
  book_id text not null references public.book_quote_books(id) on delete cascade,
  item_id text not null check (char_length(item_id) between 1 and 120),
  -- Index of the line in its file (0-based). Active lines of one book never share a position.
  position integer not null check (position >= 0),
  ref_vi text not null check (char_length(ref_vi) between 1 and 300),
  ref_en text not null check (char_length(ref_en) between 1 and 300),
  quote_vi text not null check (char_length(quote_vi) between 1 and 4000),
  quote_en text not null check (char_length(quote_en) between 1 and 4000),
  gloss_vi text not null check (char_length(gloss_vi) between 1 and 4000),
  gloss_en text not null check (char_length(gloss_en) between 1 and 4000),
  question_vi text not null check (char_length(question_vi) between 1 and 4000),
  question_en text not null check (char_length(question_en) between 1 and 4000),
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (book_id, item_id)
);
create unique index book_quote_items_active_position on public.book_quote_items(book_id, position) where active;

alter table public.book_quote_books enable row level security;
alter table public.book_quote_items enable row level security;
-- No policies: the app and the share page read one line at a time through get_book_quote_of_day().
revoke all on table public.book_quote_books, public.book_quote_items from public, anon, authenticated, service_role;
grant select on table public.book_quote_books, public.book_quote_items to service_role;
comment on table public.book_quote_books is 'Approved "Lời người xưa" books. Written only by Owner-approved content packets; read by clients only through get_book_quote_of_day().';
comment on table public.book_quote_items is 'Approved "Lời người xưa" lines in file order (position). Written only by Owner-approved content packets; read by clients only through get_book_quote_of_day().';

-- FNV-1a 32-bit, identical to the app's stableHash for ASCII input: xor each character code, multiply by 16777619,
-- keep the low 32 bits. hash < 2^32 and the prime < 2^25, so the product fits in bigint before the mask.
create function nilaza_private.book_quote_hash(input text) returns bigint
language plpgsql immutable strict set search_path = '' as $$
declare
  hash bigint := 2166136261;
  char_index integer;
begin
  for char_index in 1 .. char_length(input) loop
    hash := ((hash # ascii(substr(input, char_index, 1))) * 16777619) & 4294967295;
  end loop;
  return hash;
end;
$$;

-- The line of a given date. Internal: lets tests replay any date; clients only reach it through
-- get_book_quote_of_day(), which passes Vietnam today or a date inside its 31-day window.
create function nilaza_private.book_quote_of_date(date_input date, book_input text default null) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  date_key text := to_char(date_input, 'YYYY-MM-DD');
  scope text;
  total integer;
  pick integer;
  result jsonb;
begin
  if date_input is null then return null; end if;
  if book_input is not null then
    if not exists (select 1 from public.book_quote_books b where b.id = book_input and b.active) then return null; end if;
    scope := book_input;
  else
    scope := 'library';
  end if;

  select count(*) into total
  from public.book_quote_items i join public.book_quote_books b on b.id = i.book_id
  where i.active and b.active and (book_input is null or b.id = book_input);
  if total = 0 then return null; end if;
  pick := (nilaza_private.book_quote_hash(date_key || '|' || scope) % total)::integer;

  select jsonb_build_object(
    'dateKey', date_key,
    'book', p.book_id,
    'personaId', p.persona_id,
    'bookTitle', jsonb_build_object('vi', p.title_vi, 'en', p.title_en),
    'source', jsonb_build_object('original', p.source_original, 'englishBase', p.source_english_base, 'vietnamese', p.source_vietnamese),
    'item', jsonb_build_object(
      'id', p.item_id,
      'ref', jsonb_build_object('vi', p.ref_vi, 'en', p.ref_en),
      'quote', jsonb_build_object('vi', p.quote_vi, 'en', p.quote_en),
      'gloss', jsonb_build_object('vi', p.gloss_vi, 'en', p.gloss_en),
      'question', jsonb_build_object('vi', p.question_vi, 'en', p.question_en)))
  into result
  from (
    select b.persona_id, b.title_vi, b.title_en, b.source_original, b.source_english_base, b.source_vietnamese, i.*,
      (row_number() over (order by b.sort_order, i.position) - 1)::integer as pool_index
    from public.book_quote_items i join public.book_quote_books b on b.id = i.book_id
    where i.active and b.active and (book_input is null or b.id = book_input)
  ) p
  where p.pool_index = pick;
  return result;
end;
$$;

-- The one read the app and the share page make (guest or signed in).
-- book_input null = the line of the day from the whole library; a book id = that book's line; anything else = null.
-- date_input null = today in Vietnam; a date from Vietnam today - 30 days through today = that day's line (share links);
-- any other date (future or older) falls back to today. dateKey in the answer is the day actually used.
create function public.get_book_quote_of_day(book_input text default null, date_input date default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  with today as (select (now() at time zone 'Asia/Ho_Chi_Minh')::date as d)
  select nilaza_private.book_quote_of_date(
    case when date_input is not null and date_input between today.d - 30 and today.d then date_input else today.d end,
    book_input)
  from today;
$$;

comment on function public.get_book_quote_of_day(text, date) is 'Lời người xưa: the one line of a day (library-wide, or one book). anon and authenticated. date_input null or outside Vietnam today-30..today = Vietnam today; dateKey says the day used. Null when the book is unknown or inactive or nothing is published.';

revoke all on function nilaza_private.book_quote_hash(text), nilaza_private.book_quote_of_date(date, text) from public, anon, authenticated;
revoke all on function public.get_book_quote_of_day(text, date) from public, anon, authenticated;
grant execute on function public.get_book_quote_of_day(text, date) to anon, authenticated;
