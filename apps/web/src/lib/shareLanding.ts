// Logic for the public pages that share links open (/share and /compare). Everything here is pure and runs in the
// browser: a visitor's birth date is used to find a Sun sign and is never sent anywhere.

export type ZodiacId = "aries" | "taurus" | "gemini" | "cancer" | "leo" | "virgo" | "libra" | "scorpio" | "sagittarius" | "capricorn" | "aquarius" | "pisces";
export type ElementId = "fire" | "earth" | "air" | "water";

// Same order as the app's astrologySignIds, so the element follows from the index.
export const zodiac: { id: ZodiacId; vi: string; en: string; element: ElementId; glyph: string }[] = [
  { id: "aries", vi: "Bạch Dương", en: "Aries", element: "fire", glyph: "♈" },
  { id: "taurus", vi: "Kim Ngưu", en: "Taurus", element: "earth", glyph: "♉" },
  { id: "gemini", vi: "Song Tử", en: "Gemini", element: "air", glyph: "♊" },
  { id: "cancer", vi: "Cự Giải", en: "Cancer", element: "water", glyph: "♋" },
  { id: "leo", vi: "Sư Tử", en: "Leo", element: "fire", glyph: "♌" },
  { id: "virgo", vi: "Xử Nữ", en: "Virgo", element: "earth", glyph: "♍" },
  { id: "libra", vi: "Thiên Bình", en: "Libra", element: "air", glyph: "♎" },
  { id: "scorpio", vi: "Bọ Cạp", en: "Scorpio", element: "water", glyph: "♏" },
  { id: "sagittarius", vi: "Nhân Mã", en: "Sagittarius", element: "fire", glyph: "♐" },
  { id: "capricorn", vi: "Ma Kết", en: "Capricorn", element: "earth", glyph: "♑" },
  { id: "aquarius", vi: "Bảo Bình", en: "Aquarius", element: "air", glyph: "♒" },
  { id: "pisces", vi: "Song Ngư", en: "Pisces", element: "water", glyph: "♓" }
];

export const isZodiacId = (value: unknown): value is ZodiacId => zodiac.some((sign) => sign.id === value);

// First day of each sign in the common tropical calendar, as [month, day]. Dates near a boundary can differ by
// year and birth time, which the page tells the visitor.
const starts: [number, number, ZodiacId][] = [
  [1, 1, "capricorn"], [1, 20, "aquarius"], [2, 19, "pisces"], [3, 21, "aries"], [4, 20, "taurus"], [5, 21, "gemini"],
  [6, 21, "cancer"], [7, 23, "leo"], [8, 23, "virgo"], [9, 23, "libra"], [10, 23, "scorpio"], [11, 22, "sagittarius"], [12, 22, "capricorn"]
];

/** Sun sign for a month (1-12) and day (1-31), or null when the date does not exist. */
export function sunSignOf(month: number, day: number): ZodiacId | null {
  if (!Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1) return null;
  const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  if (day > daysInMonth) return null;
  let found: ZodiacId = "capricorn";
  for (const [startMonth, startDay, id] of starts) if (month > startMonth || (month === startMonth && day >= startDay)) found = id;
  return found;
}

/** Sun sign from an <input type="date"> value (YYYY-MM-DD). Only month and day are read; the year is ignored. */
export function sunSignFromDateInput(value: string): ZodiacId | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  return sunSignOf(Number(match[2]), Number(match[3]));
}

const elementOrder: ElementId[] = ["fire", "earth", "air", "water"];

/** Key of the Owner-approved element pair text, e.g. "fire-air" for Leo and Gemini in either order. */
export function elementPairKey(a: ZodiacId, b: ZodiacId): string {
  const first = zodiac.find((sign) => sign.id === a)!.element;
  const second = zodiac.find((sign) => sign.id === b)!.element;
  return [first, second].sort((x, y) => elementOrder.indexOf(x) - elementOrder.indexOf(y)).join("-");
}

const cardIdPattern = /^[a-z0-9][a-z0-9-]{1,40}$/;

/** Card ids from the ?c= parameter that are well formed and present in the published list; at most four (the largest spread). Older links carry one to three. */
export function parseCardIds(param: string | null, known: ReadonlySet<string>): string[] {
  if (!param) return [];
  const result: string[] = [];
  for (const id of param.split(",")) {
    if (cardIdPattern.test(id) && known.has(id) && !result.includes(id)) result.push(id);
    if (result.length === 4) break;
  }
  return result;
}

/** Per-card orientation from ?o= (one 0/1 per card, 1 = reversed). Anything else, or a missing value, reads as upright, so older links still open. */
export function parseOrientations(param: string | null, count: number): boolean[] {
  const valid = typeof param === "string" && /^[01]{1,4}$/.test(param);
  return Array.from({ length: count }, (_, index) => (valid ? param[index] === "1" : false));
}

/** ?m=1 means the sharer chose to include the card meaning. */
export const parseMeaningFlag = (param: string | null): boolean => param === "1";

/** Vietnam calendar day (UTC+7) as YYYY-MM-DD, the day the app's daily draw uses. */
export function vnDateKey(at: Date = new Date()): string {
  return new Date(at.getTime() + 7 * 3600000).toISOString().slice(0, 10);
}

export type WebDraw = { id: string; reversed: boolean; day: string };

/** The visitor's stored draw, only when it is well formed, a known card and from the given day; otherwise null. */
export function readWebDraw(raw: string | null, day: string, known: ReadonlySet<string>): WebDraw | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<WebDraw>;
    if (!value || typeof value.id !== "string" || !cardIdPattern.test(value.id) || !known.has(value.id)) return null;
    if (typeof value.reversed !== "boolean" || value.day !== day) return null;
    return { id: value.id, reversed: value.reversed, day };
  } catch {
    return null;
  }
}

/** One draw for the day: a card not among the friend's, upright or reversed at even odds (as in the app). */
export function drawWebCard(ids: readonly string[], exclude: readonly string[], day: string, random: () => number = defaultRandom): WebDraw {
  const pool = ids.filter((id) => !exclude.includes(id));
  const deck = pool.length ? pool : ids;
  return { id: deck[randomIndex(deck.length, random)], reversed: random() < 0.5, day };
}

const meaningPrefixes = [/^Lá bài gợi\s+/, /^The card suggests\s+/];
/** Library meaning shown under a label ("Hôm nay lá này gợi với bạn"): drop the "Lá bài gợi" opening so it does not repeat the label. */
export function meaningBody(text: string): string {
  for (const prefix of meaningPrefixes) {
    if (prefix.test(text)) {
      const rest = text.replace(prefix, "");
      return rest.charAt(0).toLocaleUpperCase("vi") + rest.slice(1);
    }
  }
  return text;
}

/** Google Play address with an install referrer: the surface, and the visitor's drawn card when there is one. Nothing else. */
export function playReferrerUrl(playUrl: string, draw: WebDraw | null): string {
  const referrer = new URLSearchParams({ utm_source: "share", utm_medium: "web", utm_campaign: "share_landing" });
  if (draw) {
    referrer.set("c", draw.id);
    referrer.set("o", draw.reversed ? "1" : "0");
    referrer.set("d", draw.day);
  }
  return `${playUrl}&referrer=${encodeURIComponent(referrer.toString())}`;
}

// Same list as the app (shareEvents.ts) and the share-events server function.
// book_quote added 28/11/2026 (share cards v2, S1a); its own landing variant comes with S1b.
export const shareSurfaces = ["today_card", "tarot_reading", "astro_big3", "astro_invite", "numerology_map", "daily_sky", "book_quote"] as const;
export type ShareSurface = (typeof shareSurfaces)[number];

/** The page layout a share link opens. Big 3 and invite links open /compare and have no variant here. */
export const shareVariants = ["card", "reading", "numbers", "sky", "quote"] as const;
export type ShareVariant = (typeof shareVariants)[number];
export const isShareVariant = (value: unknown): value is ShareVariant => (shareVariants as readonly unknown[]).includes(value);

const variantBySurface: Partial<Record<ShareSurface, ShareVariant>> = { today_card: "card", tarot_reading: "reading", numerology_map: "numbers", daily_sky: "sky", book_quote: "quote" };

/** Link preview title and description (Zalo, Messenger) per variant. Static, so it never repeats what was shared. */
export function shareMeta(locale: "vi" | "en", variant: ShareVariant | "auto"): { title: string; description: string } {
  const vi = locale === "vi";
  switch (variant) {
    case "reading":
      return vi
        ? { title: "Một trải bài từ người bạn trên Nilaza", description: "Xem những lá bạn của bạn vừa trải, rồi rút lá của bạn hôm nay ngay trên trình duyệt. Tarot để tự soi chiếu, không là lời dự đoán." }
        : { title: "A card spread from a friend on Nilaza", description: "See the cards your friend laid out, then draw your card for today right in your browser. Tarot for reflection, not prediction." };
    case "numbers":
      return vi
        ? { title: "Con số chủ đạo của bạn là gì? — Nilaza", description: "Một người bạn vừa xem bản đồ số trên Nilaza. Nhập ngày sinh để xem con số của bạn; ngày sinh chỉ được tính trên trình duyệt, không gửi đi." }
        : { title: "What is your life path number? — Nilaza", description: "A friend just looked at their number map on Nilaza. Enter a birth date to see yours; it is calculated in your browser and never sent." };
    case "sky":
      return vi
        ? { title: "Bầu trời hôm nay từ Nilaza", description: "Mặt Trăng đang ở cung nào và gợi nhịp gì cho ngày của bạn. Một dòng để tự soi chiếu, không là lời dự đoán." }
        : { title: "Today's sky from Nilaza", description: "Which sign the Moon is in and what pace it suggests for your day. A line to reflect on, not a prediction." };
    case "quote":
      return vi
        ? { title: "Một câu cho hôm nay từ Nilaza", description: "Một câu trích từ sách cổ và một câu hỏi để tự ngẫm. Đọc câu hôm nay, rồi xem câu của những cuốn sách khác ngay trên trình duyệt." }
        : { title: "A line for today from Nilaza", description: "One line from an old book and one question to sit with. Read today's line, then see the other books' lines right in your browser." };
    case "card":
    case "auto":
    default:
      return vi
        ? { title: "Một lá bài từ người bạn trên Nilaza", description: "Một người bạn vừa chia sẻ lá bài của họ. Xem lá đó, rồi rút lá của bạn hôm nay ngay trên trình duyệt để chậm lại một nhịp." }
        : { title: "A card from a friend on Nilaza", description: "A friend just shared their card. See it, then draw your card for today right in your browser and slow down for a moment." };
  }
}

/** Variant for the old /share address, which every surface used before 28/11/2026: read from utm_campaign, card by default. */
export function variantFromSearch(search: string): ShareVariant {
  const campaign = new URLSearchParams(search).get("utm_campaign");
  return (campaign && variantBySurface[campaign as ShareSurface]) || "card";
}

export const skyDecans = ["early", "mid", "late"] as const;
export type SkyDecan = (typeof skyDecans)[number];
export const skyPhases = ["new", "waxing_crescent", "first_quarter", "waxing_gibbous", "full", "waning_gibbous", "last_quarter", "waning_crescent"] as const;
export type SkyPhase = (typeof skyPhases)[number];
/** Phase names as the app shows them (apps/mobile/src/features/home/moonPhase.ts); a test keeps the two in step. */
export const sharePhaseNames: Record<SkyPhase, { vi: string; en: string }> = {
  new: { vi: "Trăng mới", en: "New moon" },
  waxing_crescent: { vi: "Trăng lưỡi liềm đầu", en: "Waxing crescent" },
  first_quarter: { vi: "Trăng thượng huyền", en: "First quarter" },
  waxing_gibbous: { vi: "Trăng gần tròn", en: "Waxing gibbous" },
  full: { vi: "Trăng tròn", en: "Full moon" },
  waning_gibbous: { vi: "Trăng khuyết dần", en: "Waning gibbous" },
  last_quarter: { vi: "Trăng hạ huyền", en: "Last quarter" },
  waning_crescent: { vi: "Trăng lưỡi liềm cuối", en: "Waning crescent" }
};
export type SharedSky = { moonSign: ZodiacId; decan: SkyDecan; phase: SkyPhase; date: { year: number; month: number; day: number } };

/**
 * The public sky of the day from a daily_sky link (?m=&k=&p=&d=). All four must be valid or nothing is used, so a
 * changed address cannot put free text on the page. These values are the same for everyone on that day.
 */
export function parseSharedSky(search: string): SharedSky | null {
  const params = new URLSearchParams(search);
  const moonSign = params.get("m");
  const decan = params.get("k");
  const phase = params.get("p");
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(params.get("d") ?? "");
  if (!isZodiacId(moonSign) || !(skyDecans as readonly string[]).includes(decan ?? "") || !(skyPhases as readonly string[]).includes(phase ?? "") || !date) return null;
  const [year, month, day] = [Number(date[1]), Number(date[2]), Number(date[3])];
  if (year < 2020 || year > 2100 || month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return null;
  return { moonSign, decan: decan as SkyDecan, phase: phase as SkyPhase, date: { year, month, day } };
}

/** A small random index for the visitor's own draw; crypto when the browser has it. */
export function randomIndex(length: number, random: () => number = defaultRandom): number {
  return Math.min(length - 1, Math.floor(random() * length));
}
function defaultRandom(): number {
  const cryptoApi = (globalThis as { crypto?: { getRandomValues?: (array: Uint32Array) => Uint32Array } }).crypto;
  if (cryptoApi?.getRandomValues) return cryptoApi.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
  return Math.random();
}

/** card: link sent with a card image; invite: comparison invite; qr: the code printed on the card image. */
export const shareMediums = ["card", "invite", "qr"] as const;
export type ShareMedium = (typeof shareMediums)[number];
export type ShareArrival = { fromShare: boolean; surface: ShareSurface | null; medium: ShareMedium | null };

/** Whether the visit came from a Nilaza share link, using only enumerated utm values. */
export function readShareArrival(search: string): ShareArrival {
  const params = new URLSearchParams(search);
  const fromShare = params.get("utm_source") === "share";
  const surface = params.get("utm_campaign");
  const medium = params.get("utm_medium");
  return {
    fromShare,
    surface: fromShare && (shareSurfaces as readonly string[]).includes(surface ?? "") ? (surface as ShareSurface) : null,
    medium: fromShare && (shareMediums as readonly string[]).includes(medium ?? "") ? (medium as ShareMedium) : null
  };
}

export type ShortSharePath = { variant: "card" | "reading"; code: string };

/**
 * Short Tarot address (shortlink option A, Owner 29/11/2026): /c/<code> for a card of the day, /r/<code> for a reading,
 * optionally after /vi or /en. Cloudflare Pages serves the card or reading page there with a 200 rewrite (public/_redirects).
 * Only the shape is checked here; the page decodes the code with decodeShareCode from packages/share-contracts/share-short-code.ts (shared with the app).
 */
export function parseShortPath(pathname: string): ShortSharePath | null {
  const match = /^\/(?:(?:vi|en)\/)?([cr])\/([0-9a-z]{3,14})\/?$/.exec(pathname);
  return match ? { variant: match[1] === "c" ? "card" : "reading", code: match[2] } : null;
}

/** A short path stands for utm_source=share, its surface, and the card or qr medium ("q" at the end of the code). */
export function shortArrival(path: ShortSharePath, fromQr: boolean): ShareArrival {
  return { fromShare: true, surface: path.variant === "card" ? "today_card" : "tarot_reading", medium: fromQr ? "qr" : "card" };
}

/** Arrival for any share page: utm values in the query (long links, other features), else a short Tarot path. */
export function shareArrivalAt(pathname: string, search: string): ShareArrival {
  const fromQuery = readShareArrival(search);
  if (fromQuery.fromShare) return fromQuery;
  const path = parseShortPath(pathname);
  return path ? shortArrival(path, path.code.endsWith("q")) : fromQuery;
}

/**
 * Invite link a visitor sends from the web compare page (Owner 03/12/2026: per-channel marketing data). Same utm shape as the app's
 * invite link (source share, medium invite, campaign astro_invite, content = a random id) plus utm_term=web so web-sent invites
 * can be told from app-sent ones. It carries the Sun sign only: never the birth date and nothing else from the page.
 */
export function webInviteUrl(origin: string, locale: string, sign: ZodiacId, id: string): string {
  const params = new URLSearchParams({ s: sign, utm_source: "share", utm_medium: "invite", utm_campaign: "astro_invite", utm_content: id, utm_term: "web" });
  return `${origin}/${locale}/compare?${params.toString()}`;
}

/** Random 8-character id (lowercase letters and digits, like the app's) for utm_content; it identifies no person. */
export function newInviteId(random: (bytes: Uint8Array) => Uint8Array = (bytes) => crypto.getRandomValues(bytes)): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from(random(new Uint8Array(8)), (byte) => alphabet[byte % alphabet.length]).join("");
}

const utmKeys =["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

/** utm values the waitlist form forwards: from the query as before, or, for a short Tarot path, its three enumerated values. */
export function shareUtm(pathname: string, search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const fromQuery: Record<string, string> = {};
  for (const key of utmKeys) {
    const value = params.get(key);
    if (value) fromQuery[key] = value;
  }
  if (Object.keys(fromQuery).length) return fromQuery;
  const path = parseShortPath(pathname);
  if (!path) return {};
  const fromQr = path.code.endsWith("q");
  return { utm_source: "share", utm_medium: fromQr ? "qr" : "card", utm_campaign: path.variant === "card" ? "today_card" : "tarot_reading" };
}

// "Lời người xưa": the same daily line as the app. Since the server phase (docs/feature-plans/book-quote-server-2026-11-29.json)
// the app gets its line from the server (get_book_quote_of_day in supabase/migrations/20261129090000_book_quotes.sql);
// this page keeps the approved lines it embeds and picks with the same hash, which scripts/book-quote-sql.test.mjs
// compares with the SQL pick. The link carries the Vietnam date of the shared line (?d=YYYY-MM-DD), so a friend sees the
// line that was shared for up to 30 days; nothing personal is in the link.

/** Local calendar date as YYYY-MM-DD (kept for older callers; the quote page uses the Vietnam day, vnDateKey). */
export function quoteDateKey(at: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

/** How many days back a shared quote link still opens its own line (the server answers the same window). */
export const QUOTE_LINK_MAX_AGE_DAYS = 30;

const dayNumber = (dateKey: string): number | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (year < 2020 || year > 2100 || month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return null;
  return Date.UTC(year, month - 1, day) / 86400000;
};

/** Days from a calendar date to today (both YYYY-MM-DD); null when either is not a real date. */
export function quoteDateAgeDays(dateKey: string, today: string): number | null {
  const shared = dayNumber(dateKey);
  const now = dayNumber(today);
  return shared === null || now === null ? null : now - shared;
}

export type QuoteLinkDate = { status: "today" | "shared"; dateKey: string } | { status: "invalid" };

/**
 * The date a quote link asks for. No d= means today (Vietnam day). A real date from today back to 30 days opens that
 * day's line; anything else (malformed, not a real date, in the future, older than 30 days) is "invalid".
 */
export function parseQuoteDate(search: string, today: string = vnDateKey()): QuoteLinkDate {
  const param = new URLSearchParams(search).get("d");
  if (param === null || param === "") return { status: "today", dateKey: today };
  const age = quoteDateAgeDays(param, today);
  if (age === null || age < 0 || age > QUOTE_LINK_MAX_AGE_DAYS) return { status: "invalid" };
  return { status: age === 0 ? "today" : "shared", dateKey: param };
}

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "29/11/2026" in Vietnamese, "November 29, 2026" in English. */
export function formatQuoteDate(dateKey: string, locale: "vi" | "en"): string {
  const [year, month, day] = dateKey.split("-");
  return locale === "vi" ? `${day}/${month}/${year}` : `${monthNames[Number(month) - 1]} ${Number(day)}, ${year}`;
}

/** "Lão Tử · Đạo Đức Kinh · Chương 9", or "Kinh Pháp Cú · Phẩm Hiền Trí · kệ 82" when the author is the book ("The I Ching" / "I Ching" too). */
export function quoteSourceLine(author: string, title: string, ref: string): string {
  const bare = (value: string) => value.replace(/^The /, "");
  return bare(author) === bare(title) ? `${title} · ${ref}` : `${author} · ${title} · ${ref}`;
}

/** The approved line the page shows when a link cannot be opened (Owner-approved prototype v4). */
export const quoteFallback = { book: "kinh-phap-cu", itemId: "pc-082" } as const;

/** FNV-1a 32-bit, identical to the server pick (and to the app's former stableHash). */
export function quoteHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/** Index of the line a book shows on a date (the server's per-book pick). */
export function quoteItemIndex(book: string, dateKey: string, count: number): number {
  return count > 0 ? quoteHash(`${dateKey}|${book}`) % count : -1;
}

/**
 * The one line of the day from the whole library (the server's library pick, Owner 28/11/2026): every approved line of
 * every book, in app book order, picked by one hash of the date. `counts` is the number of lines of each book shown.
 */
export function quoteLibraryPick(dateKey: string, counts: readonly number[]): { bookIndex: number; itemIndex: number } | null {
  const total = counts.reduce((sum, count) => sum + Math.max(0, count), 0);
  if (!total) return null;
  let index = quoteHash(`${dateKey}|library`) % total;
  for (let bookIndex = 0; bookIndex < counts.length; bookIndex += 1) {
    const count = Math.max(0, counts[bookIndex]);
    if (index < count) return { bookIndex, itemIndex: index };
    index -= count;
  }
  return null;
}

/** Books in the app's order (bookQuoteBookOrder), with the app's short tab labels and author lines. */
export const quoteBooks = [
  { id: "dao-duc-kinh", label: { vi: "Đạo Đức Kinh", en: "Tao Te Ching" }, author: { vi: "Lão Tử", en: "Laozi" } },
  { id: "suy-tuong", label: { vi: "Suy tưởng", en: "Meditations" }, author: { vi: "Marcus Aurelius", en: "Marcus Aurelius" } },
  { id: "kinh-phap-cu", label: { vi: "Pháp Cú", en: "Dhammapada" }, author: { vi: "Kinh Pháp Cú", en: "The Dhammapada" } },
  { id: "binh-phap-ton-tu", label: { vi: "Binh pháp", en: "Art of War" }, author: { vi: "Tôn Tử", en: "Sunzi" } },
  { id: "kinh-dich", label: { vi: "Kinh Dịch", en: "I Ching" }, author: { vi: "Kinh Dịch", en: "The I Ching" } }
] as const;
