import { createHash } from "crypto";
import cards from "../../../../../../packages/content/data/tarot-cards.json";
import { buildShareQrUrl, buildShareUrl } from "../shareLink";
import { decodeShareCode, encodeShareCode, SHARE_CARD_ORDER } from "../../../../../../packages/share-contracts/share-short-code";

const libraryIds = (cards as { id: string }[]).map((card) => card.id);

it("lists every library card once", () => {
  expect(new Set(SHARE_CARD_ORDER).size).toBe(SHARE_CARD_ORDER.length);
  expect([...SHARE_CARD_ORDER].sort()).toEqual([...libraryIds].sort());
});

it("keeps the order of links already sent (append only)", () => {
  // Changing this hash means a sent link would open a different card. Only add new ids at the end, then extend the check.
  const first78 = SHARE_CARD_ORDER.slice(0, 78).join(",");
  expect(createHash("sha256").update(first78).digest("hex")).toBe("521ac33036add9987027149f10f0334a01eb438ab0f3cbdaf9d70dab6abdd9db");
});

it("encodes position, orientation and the two flags", () => {
  expect(encodeShareCode([{ id: "major-00-fool", reversed: true }], { withMeaning: true })).toBe("001m");
  expect(encodeShareCode([{ id: "major-00-fool", reversed: false }])).toBe("000");
  expect(encodeShareCode([{ id: "minor-pentacles-king", reversed: false }], { fromQr: true })).toBe("250q");
  expect(encodeShareCode([{ id: "major-17-star", reversed: false }, { id: "minor-cups-two", reversed: true }], { withMeaning: true, fromQr: true })).toBe("0h0111mq");
});

it("gives null for no card or a card outside the list", () => {
  expect(encodeShareCode([])).toBeNull();
  expect(encodeShareCode([{ id: "major-17-the-star", reversed: false }])).toBeNull();
});

it("round-trips every card in both orientations", () => {
  for (const id of SHARE_CARD_ORDER) {
    for (const reversed of [false, true]) {
      const code = encodeShareCode([{ id, reversed }], { withMeaning: reversed })!;
      expect(decodeShareCode(code)).toEqual({ cards: [{ id, reversed }], withMeaning: reversed, fromQr: false });
    }
  }
});

it("keeps at most four cards", () => {
  const five = SHARE_CARD_ORDER.slice(0, 5).map((id) => ({ id, reversed: false }));
  expect(decodeShareCode(encodeShareCode(five)!)?.cards).toHaveLength(4);
});

it("rejects malformed, unknown, repeated or oversized codes", () => {
  for (const bad of ["", "00", "0012", "002", "00m", "zz0", "26 0", "000000", "000q m", "000qm", "000mm", "001001001001001", "0A0", "<s>", "000/", "000?x"]) {
    expect(decodeShareCode(bad)).toBeNull();
  }
});

it("builds short Tarot links and keeps other features on their pages", () => {
  const base = { language: "vi" as const, id: "abc12345" };
  expect(buildShareUrl({ ...base, surface: "today_card", cardIds: ["major-00-fool"], withMeaning: true })).toBe("https://nilaza.magicpendigital.com/c/000m");
  expect(buildShareUrl({ ...base, language: "en", surface: "tarot_reading", cardIds: ["major-00-fool", "minor-cups-two"], reversed: [false, true] })).toBe(
    "https://nilaza.magicpendigital.com/en/r/000111"
  );
  expect(buildShareQrUrl("vi", "today_card", { cardIds: ["major-00-fool"], reversed: [true], withMeaning: true })).toBe("https://nilaza.magicpendigital.com/c/001mq");
  // No card: the QR stays the plain try page.
  expect(buildShareQrUrl("vi", "today_card")).toBe("https://nilaza.magicpendigital.com/vi/share/card?utm_source=share&utm_medium=qr&utm_campaign=today_card");
  // A card outside the fixed list keeps the long link, now with orientation and the meaning flag.
  const long = new URL(buildShareUrl({ ...base, surface: "tarot_reading", cardIds: ["major-00-fool", "custom-card"], reversed: [true, false], withMeaning: true }));
  expect(long.pathname).toBe("/vi/share/reading");
  expect(long.searchParams.get("o")).toBe("10");
  expect(long.searchParams.get("m")).toBe("1");
  // Other features never use a short Tarot path.
  expect(new URL(buildShareUrl({ ...base, surface: "numerology_map", cardIds: ["major-00-fool"], withMeaning: true })).pathname).toBe("/vi/share/numbers");
});
