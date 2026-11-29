import type { Language } from "../../types";
import { astrologySignIds, type AstrologySignId } from "../astrology/contracts";
import { encodeShareCode } from "../../../../../packages/share-contracts/share-short-code";

// Public origin of the Nilaza website. Share links open a public page here; they never open the app.
export const SHARE_ORIGIN = "https://nilaza.magicpendigital.com";

// Every surface is also in the server allow-list (shareEvents.ts); numerology_map and daily_sky were added there on 28/11/2026,
// book_quote (Một câu cho hôm nay) with share cards v2 the same day.
export type ShareSurface = "today_card" | "tarot_reading" | "astro_big3" | "astro_invite" | "numerology_map" | "daily_sky" | "book_quote";
/** card: link sent with a card; invite: comparison invite; qr: the code printed on the card image. */
export type ShareMedium = "card" | "invite" | "qr";

const idAlphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
const cardIdPattern = /^[a-z0-9][a-z0-9-]{1,40}$/;
/** The largest spread in the app has four cards; a share keeps all of them. */
export const MAX_SHARE_CARDS = 4;

/** Random id for one share. It is not derived from the account, device or content, so it counts shares without identifying anyone. */
export function newShareId(random: () => number = Math.random): string {
  let id = "";
  for (let index = 0; index < 8; index += 1) id += idAlphabet[Math.min(idAlphabet.length - 1, Math.floor(random() * idAlphabet.length))];
  return id;
}

export type ShareLinkInput = {
  language: Language;
  surface: ShareSurface;
  id: string;
  /** Public tarot card ids shown on the card (at most four). */
  cardIds?: string[];
  /** Orientation of each card in cardIds (true = reversed), as shown on the card. */
  reversed?: boolean[];
  /** Tarot only: the sharer kept "Kèm ý nghĩa lá bài" on, so the page shows the library meaning. */
  withMeaning?: boolean;
  /** The sender's Sun sign, only when the chart gives a single sign. */
  sunSign?: AstrologySignId | null;
  /** Today's public sky, only for the daily_sky surface. */
  sky?: ShareSkyDay | null;
  /**
   * book_quote only: the Vietnam date (YYYY-MM-DD) of the shared line. The line of a date is public and the same for
   * everyone, so the date says nothing about the sender; the page shows that date's line (within 30 days).
   */
  quoteDate?: string | null;
};

/** Public sky of one calendar day: the same for everyone, so it says nothing about the sender. */
export type ShareSkyDay = { moonSign: AstrologySignId; decan: "early" | "mid" | "late"; phase: string; date: string };

const skyDecans = ["early", "mid", "late"];
const skyPhases = ["new", "waxing_crescent", "first_quarter", "waxing_gibbous", "full", "waning_gibbous", "last_quarter", "waning_crescent"];

/**
 * Website page per surface. Each page has its own preview title and description (Zalo, Messenger), so the path names the
 * variant, not only utm_campaign. The old /share page still reads utm_campaign for links sent before 28/11/2026.
 */
export const sharePagePath: Record<ShareSurface, string> = {
  today_card: "share/card",
  tarot_reading: "share/reading",
  numerology_map: "share/numbers",
  daily_sky: "share/sky",
  // The quote page is built in the website part of share cards v2 (S1b); it must be live before an app build ships this card.
  book_quote: "share/quote",
  astro_big3: "compare",
  astro_invite: "compare"
};

const isTarotSurface = (surface: ShareSurface) => surface === "today_card" || surface === "tarot_reading";

/**
 * Short Tarot address (shortlink option A, Owner 29/11/2026): /c/<code> for a card of the day, /r/<code> for a reading,
 * with /en in front for English. Null when there is no card or a card is outside the fixed list.
 */
function shortTarotUrl(language: Language, surface: ShareSurface, input: Pick<ShareLinkInput, "cardIds" | "reversed" | "withMeaning">, fromQr: boolean): string | null {
  if (!isTarotSurface(surface)) return null;
  const ids = (input.cardIds ?? []).filter((id) => cardIdPattern.test(id)).slice(0, MAX_SHARE_CARDS);
  const code = encodeShareCode(ids.map((id, index) => ({ id, reversed: Boolean(input.reversed?.[index]) })), { withMeaning: Boolean(input.withMeaning), fromQr });
  if (!code) return null;
  return `${SHARE_ORIGIN}${language === "vi" ? "" : "/en"}/${surface === "today_card" ? "c" : "r"}/${code}`;
}

/**
 * Tracked link for one share. Only public card ids, one sign name, the public sky of the day, the surface and a random id
 * leave the device. A number-map link carries no number, name or date.
 * The website forwards the utm_* values to the existing waitlist function, so signups from shares are countable.
 */
export function buildShareUrl(input: ShareLinkInput): string {
  // Tarot: the short address replaces the long one. The page reads the card, orientation and meaning flag from the path.
  const short = shortTarotUrl(input.language, input.surface, input, false);
  if (short) return short;
  const locale = input.language === "vi" ? "vi" : "en";
  const isAstro = input.surface === "astro_big3" || input.surface === "astro_invite";
  const params = new URLSearchParams();
  if (isAstro) {
    if (input.sunSign && (astrologySignIds as readonly string[]).includes(input.sunSign)) params.set("s", input.sunSign);
  } else if (input.surface === "daily_sky") {
    const sky = input.sky;
    if (sky && (astrologySignIds as readonly string[]).includes(sky.moonSign) && skyDecans.includes(sky.decan) && skyPhases.includes(sky.phase) && /^\d{4}-\d{2}-\d{2}$/.test(sky.date)) {
      params.set("m", sky.moonSign);
      params.set("k", sky.decan);
      params.set("p", sky.phase);
      params.set("d", sky.date);
    }
  } else if (input.surface === "book_quote") {
    if (input.quoteDate && /^\d{4}-\d{2}-\d{2}$/.test(input.quoteDate)) params.set("d", input.quoteDate);
  } else if (input.surface !== "numerology_map") {
    const cards = (input.cardIds ?? []).filter((id) => cardIdPattern.test(id)).slice(0, MAX_SHARE_CARDS);
    if (cards.length) {
      params.set("c", cards.join(","));
      if (input.reversed?.some(Boolean)) params.set("o", cards.map((_, index) => (input.reversed?.[index] ? "1" : "0")).join(""));
      if (input.withMeaning) params.set("m", "1");
    }
  }
  params.set("utm_source", "share");
  params.set("utm_medium", input.surface === "astro_invite" ? "invite" : "card");
  params.set("utm_campaign", input.surface);
  params.set("utm_content", /^[a-z0-9]{6,12}$/.test(input.id) ? input.id : newShareId());
  return `${SHARE_ORIGIN}/${locale}/${sharePagePath[input.surface] ?? "share"}?${params.toString()}`;
}

/**
 * Address encoded in the QR on the card image. Tarot: the short address of the shown cards with "q" at the end, so the page
 * can tell a scan from a sent link; the cards are already printed on the image.
 * Other features: the feature's try page with three enumerated utm values and nothing else.
 * No card id, sign, sky, share id, name or date, so the code stays short enough to scan from a phone screen and says nothing
 * about the sender.
 */
export function buildShareQrUrl(language: Language, surface: ShareSurface, cards: Pick<ShareLinkInput, "cardIds" | "reversed" | "withMeaning"> = {}): string {
  const short = shortTarotUrl(language, surface, cards, true);
  if (short) return short;
  const locale = language === "vi" ? "vi" : "en";
  const params = new URLSearchParams({ utm_source: "share", utm_medium: "qr", utm_campaign: surface });
  return `${SHARE_ORIGIN}/${locale}/${sharePagePath[surface] ?? "share"}?${params.toString()}`;
}

/**
 * One line printed on the card next to the QR: an invitation to try the feature, written per feature (share cards v2).
 * The quote line was chosen by the Owner on 28/11/2026; the others follow the proposal's draft table.
 */
export function shareInviteLine(language: Language, surface: ShareSurface): string {
  const vi = language === "vi";
  switch (surface) {
    case "book_quote":
      return vi ? "Nhận một câu mỗi sáng từ kho tri thức cổ" : "Get one line each morning from the old books";
    case "numerology_map":
      return vi ? "Còn bạn là số mấy? Tính trong 10 giây" : "What is your number? Find out in 10 seconds";
    case "tarot_reading":
      return vi ? "Bạn thử trải xem mình ra những lá nào?" : "Try a spread and see which cards you get";
    case "daily_sky":
      return vi ? "Trăng hôm nay ở cung nào?" : "Which sign is the Moon in today?";
    case "astro_big3":
      return vi ? "Big 3 của bạn là gì?" : "What is your Big 3?";
    case "astro_invite":
      return vi ? "Bản đồ sao của hai mình hợp nhau ở đâu?" : "Where do our star charts line up?";
    case "today_card":
    default:
      return vi ? "Bạn rút thử xem lá của bạn là gì?" : "Draw yours and see which card you get";
  }
}

/** Plain readable address printed on the card image; it carries no tracking. */
export const SHARE_DISPLAY_ADDRESS = "nilaza.magicpendigital.com";

/** Public values a share message may mention. They come from the card library or the calculated chart, never from what the person typed. */
export type ShareMessageDetail = { cardNames?: string[]; signName?: string };

const cleanName = (name: string) => name.replace(/\s+/g, " ").trim().slice(0, 40);

function joinNames(names: string[], vi: boolean): string {
  if (names.length <= 1) return names[0] ?? "";
  const last = names[names.length - 1];
  return `${names.slice(0, -1).join(", ")} ${vi ? "và" : "and"} ${last}`;
}

/**
 * Text sent with the tracked link. It speaks as the person sharing, leaves a question open for the reader, and carries no
 * system-style disclaimer. It never includes the question, notes, mood, birth data or names: only a public card name or a
 * calculated Sun sign name may appear, and only when the caller passes one.
 */
export function shareLinkMessage(language: Language, surface: ShareSurface, url: string, detail: ShareMessageDetail = {}): string {
  const vi = language === "vi";
  const names = (detail.cardNames ?? []).map(cleanName).filter(Boolean).slice(0, MAX_SHARE_CARDS);
  const sign = detail.signName ? cleanName(detail.signName) : "";
  let lead: string;
  if (surface === "astro_invite") {
    lead = vi
      ? `${sign ? `Mặt Trời của mình ở ${sign}, còn bạn? ` : ""}Mình tò mò bản đồ sao của hai đứa mình hợp nhau ở điểm nào. Vào so với mình nhé.`
      : `${sign ? `My Sun is in ${sign}. What about yours? ` : ""}I am curious where our star charts line up. Come compare with me.`;
  } else if (surface === "astro_big3") {
    lead = sign
      ? vi
        ? `Mặt Trời của mình ở ${sign}. Bạn đoán xem Mặt Trăng và cung mọc của mình ở đâu? Xem bản đồ sao của bạn đi.`
        : `My Sun is in ${sign}. Guess where my Moon and Rising are? Go see your own chart.`
      : vi
        ? "Mình vừa xem bản đồ sao của mình và có vài điều làm mình bất ngờ. Bạn xem của bạn đi?"
        : "I just looked at my star chart and a few things surprised me. Want to see yours?";
  } else if (surface === "daily_sky") {
    lead = vi
      ? "Hôm nay mình đọc bầu trời trên Nilaza và có một dòng làm mình nghĩ về nhịp của ngày. Bạn xem bầu trời hôm nay gợi gì cho bạn?"
      : "I read today's sky on Nilaza and one line made me think about the pace of the day. Want to see what it brings up for you?";
  } else if (surface === "book_quote") {
    lead = vi
      ? "Sáng nay mình đọc được câu này trên Nilaza và cứ nghĩ mãi. Bạn đọc thử xem câu của bạn hôm nay là gì?"
      : "I read this line on Nilaza this morning and keep thinking about it. Want to see today's line for you?";
  } else if (surface === "numerology_map") {
    lead = vi
      ? "Mình vừa xem bản đồ số của mình và có một nét làm mình phải gật gù. Bạn thử xem bản đồ số của bạn đi?"
      : "I just looked at my number map and one thing made me nod. Want to see yours?";
  } else if (surface === "tarot_reading") {
    lead = names.length === 1
      ? vi
        ? `Mình vừa rút lá ${names[0]}, và có một câu trong lời giải làm mình phải dừng lại. Bạn rút thử xem?`
        : `I just drew ${names[0]} and one line in the reading made me stop. Want to draw yours?`
      : names.length > 1
        ? vi
          ? `Mình vừa trải ${joinNames(names, true)}, và có một lá làm mình phải dừng lại. Bạn thử trải xem bạn ra những lá nào?`
          : `I just laid out ${joinNames(names, false)}, and one card made me stop. Try a spread and see which cards you get.`
        : vi
          ? "Mình vừa trải một vòng bài, và có một lá làm mình phải dừng lại. Bạn thử trải xem bạn ra những lá nào?"
          : "I just did a card spread and one card made me stop. Try one and see which cards you get.";
  } else {
    lead = names.length
      ? vi
        ? `Hôm nay mình rút được lá ${names[0]}. Đọc xong mình ngồi nghĩ mất một lúc. Bạn rút thử xem lá của bạn là gì?`
        : `I pulled ${names[0]} today and it made me stop and think. Pull yours and see what it says?`
      : vi
        ? "Hôm nay mình vừa rút một lá bài và ngồi nghĩ mất một lúc. Bạn rút thử xem lá của bạn là gì?"
        : "I pulled a card today and it made me stop and think. Pull yours and see what it says?";
  }
  return `${lead}\n${url}`;
}
