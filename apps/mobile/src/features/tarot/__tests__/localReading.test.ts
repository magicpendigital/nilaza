import cards from "../../../../../../packages/content/data/tarot-cards.json";
import layers from "../../../../../../packages/content/data/tarot-reading-layers.json";
import { composeFreeBlocks, composeLocalReading, deepReadingHook, readingTheme, type LocalReadingCard } from "../localReading";

type RawCard = (typeof cards)[number];
const byId = new Map((cards as RawCard[]).map((card) => [card.id, card]));
const draw = (id: string, reversed = false): LocalReadingCard => ({ ...(byId.get(id) as unknown as LocalReadingCard), reversed });

// Generic advice and disclaimers the Owner rejected on 21/11, plus certainty and healing claims.
const banned = ["AI chưa hoàn tất", "Lá không đọc được suy nghĩ", "không phải kết cục", "chắc chắn sẽ", "định mệnh", "chữa lành", "tiên tri", "will definitely", "destiny"];

// Value report batch B (Owner 2026-11-21, feedback the same day): every part of the free reading names the drawn cards.
describe("local Tarot reading (five layers)", () => {
  it("tells the story of the drawn cards by name and keyword, then the tension worth noticing", () => {
    const reading = composeLocalReading({
      cards: [draw("minor-cups-two"), draw("minor-swords-three", true), draw("minor-cups-six")],
      spread: "love-three", topic: "love", topicLabel: "Tình yêu",
      question: "Mình có nên nhắn lại cho bạn ấy không?", language: "vi"
    });
    expect(reading.summary.startsWith("Với câu hỏi “Mình có nên nhắn lại cho bạn ấy không?”, bạn đang mang vào mối quan hệ đáp lại (Hai Cốc)")).toBe(true);
    expect(reading.summary).toContain("đau lòng đang bị kìm lại (Ba Kiếm)");
    expect(reading.summary).toContain("Nhiều lá Cốc");
    expect(reading.summary).toContain("Điều đáng chú ý nhất: bạn mang đáp lại, còn phía người ấy hiện lên với đau lòng đang bị kìm lại.");
    expect(reading.sections).toEqual([{ key: "small_step", title: layers.stepTitle, body: layers.steps.love.cups }]);
    expect(reading.reflection).toBe(layers.journal.love.cups.vi);
    for (const word of banned) expect(reading.summary).not.toContain(word);
  });

  it("opens each card with its position voice on the card's own keywords", () => {
    const reading = composeLocalReading({
      cards: [draw("minor-wands-eight"), draw("major-16-tower", true), draw("minor-pentacles-four")],
      spread: "situation-challenge-advice", topic: "career", topicLabel: "Công việc", question: "", language: "vi"
    });
    expect(reading.cardInterpretations[1].vi.startsWith("Ma sát quanh sự thật bất ngờ và sụp đổ nằm ở bên trong bạn nhiều hơn bên ngoài.")).toBe(true);
    expect(reading.cardInterpretations[1].vi).toContain(layers.reversedTopics["major-16-tower"].career.vi);
    expect(reading.cardInterpretations[2].en.startsWith("A way worth trying: lean on holding resources and security.")).toBe(true);
    expect(reading.summary.startsWith("Với chủ đề công việc, bạn đang ở giữa chuyển động (Tám Gậy)")).toBe(true);
    for (const body of reading.cardInterpretations) for (const word of banned) expect(body.vi).not.toContain(word);
  });

  it("reads the other person's position through the card's portrait, not a text written to 'you'", () => {
    const reading = composeLocalReading({
      cards: [draw("major-00-fool", true), draw("major-01-magician", true), draw("minor-cups-two", true)],
      spread: "love-three", topic: "love", topicLabel: "Tình yêu", question: "", language: "vi"
    });
    expect(reading.cardInterpretations[0].vi).toContain(layers.reversedTopics["major-00-fool"].love.vi);
    expect(reading.cardInterpretations[1].vi).toContain(byId.get("major-01-magician")!.intro.vi.split("The Magician").join(byId.get("major-01-magician")!.name.vi));
    expect(reading.summary).toContain("Khi nhiều lá ngược");
    expect(reading.summary).toContain("Ẩn chính");
    expect(reading.cardInterpretations[1].vi).not.toContain("The Magician");
    expect(reading.cardInterpretations[1].vi).toContain(byId.get("major-01-magician")!.name.vi);
  });

  it("names element tension and repeated numbers, and handles one card in English", () => {
    const mixed = composeLocalReading({
      cards: [draw("minor-wands-three"), draw("minor-cups-three"), draw("minor-swords-five")],
      spread: "past-present-future", topic: "self", topicLabel: "Self", question: "", language: "en"
    });
    expect(mixed.summary).toContain("Fire and Water appear together");
    expect(mixed.summary).toContain("The number 3 repeats");
    expect(mixed.summary).toContain("from expansion (Three of Wands), through friendship (Three of Cups), toward conflict (Five of Swords)");

    const one = composeLocalReading({
      cards: [draw("major-17-star")], spread: "daily-one", topic: "open", topicLabel: "Open", question: "", language: "en"
    });
    expect(one.summary).toBe("On open, The Star brings today's theme of hope.");
    expect(one.cardInterpretations[0].en.startsWith("Today your card turns on hope and faith.")).toBe(true);
    expect(one.reflection).toBe(layers.journal.open.major.en);
  });

  it("gives Decision and Open questions their own small step and journal question", () => {
    const cardsDrawn = [draw("minor-swords-two"), draw("minor-swords-seven", true), draw("minor-cups-four")];
    const decision = composeLocalReading({ cards: cardsDrawn, spread: "past-present-future", topic: "decision", topicLabel: "Quyết định", question: "", language: "vi" });
    expect(decision.sections[0].body).toEqual(layers.steps.decision.swords);
    expect(decision.reflection).toBe(layers.journal.decision.swords.vi);
    const open = composeLocalReading({ cards: cardsDrawn, spread: "past-present-future", topic: "open", topicLabel: "Mở", question: "", language: "vi" });
    expect(open.sections[0].body).toEqual(layers.steps.open.swords);
    expect(open.reflection).toBe(layers.journal.open.swords.vi);
  });

  it("has a reversed meaning for every card and topic, without English names in Vietnamese", () => {
    for (const card of cards as RawCard[]) {
      for (const topic of ["love", "career", "self"] as const) {
        const reading = composeLocalReading({ cards: [draw(card.id, true)], spread: "daily-one", topic, topicLabel: topic, question: "", language: "vi" });
        expect(reading.cardInterpretations[0].vi).toContain(layers.reversedTopics[card.id as keyof typeof layers.reversedTopics][topic].vi);
        for (const word of banned) expect(reading.cardInterpretations[0].vi).not.toContain(word);
        expect(reading.cardInterpretations[0].vi).not.toContain(card.name.en);
      }
    }
  });

  it("names the two cards in the deep-reading invitation", () => {
    const hook = deepReadingHook([draw("minor-wands-eight"), draw("major-16-tower"), draw("minor-pentacles-four")], "situation-challenge-advice", "vi");
    expect(hook.startsWith("Giữa Tòa Tháp và Bốn Tiền")).toBe(true);
    expect(deepReadingHook([draw("major-17-star")], "daily-one", "vi")).toBe("");
  });

  it("picks the leading energy", () => {
    expect(readingTheme([draw("major-00-fool"), draw("minor-cups-two")])).toBe("major");
    expect(readingTheme([draw("minor-swords-two"), draw("minor-swords-three"), draw("minor-cups-two")])).toBe("swords");
    expect(readingTheme([draw("minor-wands-two"), draw("minor-cups-two"), draw("major-00-fool")])).toBe("wands");
  });
});

// Lô 2a (Owner approved the redrawn result screen 2026-12-03): the three free blocks are computed, not invented.
describe("free blocks after the personal note", () => {
  const positions = ["Điều đang diễn ra", "Điều đang cản", "Hướng nên cân nhắc"];

  it("pairs a Major-heavy love draw by weight, suit and orientation, as in the approved design", () => {
    const blocks = composeFreeBlocks({ cards: [draw("minor-cups-two"), draw("major-09-hermit", true), draw("major-17-star")], positions, topic: "love", language: "vi" });
    expect(blocks.pairing?.headline).toBe("Phần lớn các lá thuộc nhóm Ẩn chính, gợi ý đây là một giai đoạn có sức nặng hơn chuyện thường ngày.");
    expect(blocks.pairing?.rules.map((rule) => rule.key)).toEqual(["weight", "suit", "orientation"]);
    const [weight, suit, orientation] = blocks.pairing?.rules ?? [];
    expect(weight.label).toBe("Trọng lượng");
    expect(weight.text).toBe("Có 2 trong 3 lá là Ẩn chính (Ẩn Sĩ và Ngôi Sao). Ẩn chính thường được đọc như những chủ đề lớn, có sức nặng.");
    expect(suit.label).toBe("Bộ");
    expect(suit.text).toBe("Một lá thuộc Bộ Cốc (Hai Cốc), ở vị trí “Điều đang diễn ra”: thường nói về cảm xúc và các mối quan hệ (nguyên tố Nước).");
    expect(orientation.label).toBe("Chiều lá");
    expect(orientation.text).toContain("2 lá xuôi, 1 lá ngược.");
    expect(orientation.text).toContain("Lá ngược: Ẩn Sĩ, ở vị trí “Điều đang cản” (chủ đề “");
    expect(orientation.text).toContain("— thường được đọc là đi vào trong, chậm lại hoặc đang dịu đi).");
    expect(orientation.text).not.toContain("đang bị kìm lại");
  });

  it("states the weight with its own template when Major Arcana are the minority, in both languages", () => {
    const five = [draw("major-17-star"), draw("minor-cups-two"), draw("minor-wands-eight"), draw("major-09-hermit"), draw("minor-swords-three")];
    const vi = composeFreeBlocks({ cards: five, topic: "self", language: "vi" }).pairing?.rules[0].text;
    expect(vi).toBe("Có 2 trong 5 lá là Ẩn chính (Ngôi Sao và Ẩn Sĩ); các lá còn lại là Ẩn phụ, thường được đọc như chuyện thường ngày.");
    const en = composeFreeBlocks({ cards: five, topic: "self", language: "en" }).pairing?.rules[0].text;
    expect(en).toBe("2 of the 5 cards are Major Arcana (The Star and The Hermit); the rest are Minor Arcana, which are usually read as everyday matters.");
  });

  it("lists every suit present in spread order, with the word Bộ and curly-quoted positions", () => {
    const three = [draw("minor-swords-three"), draw("minor-pentacles-four"), draw("minor-cups-two")];
    const blocks = composeFreeBlocks({ cards: three, positions, topic: "self", language: "vi" });
    const suit = blocks.pairing?.rules.find((rule) => rule.key === "suit")?.text ?? "";
    expect(suit).toContain("Bộ Kiếm");
    expect(suit).toContain("Bộ Tiền");
    expect(suit).toContain("Bộ Cốc");
    expect(suit.indexOf("Bộ Kiếm")).toBeLessThan(suit.indexOf("Bộ Tiền"));
    expect(suit.indexOf("Bộ Tiền")).toBeLessThan(suit.indexOf("Bộ Cốc"));
    expect(suit).toContain("nguyên tố Khí");
    expect(suit).toContain("nguyên tố Đất");
    expect(suit).toContain("nguyên tố Nước");
    expect(suit).not.toContain("Nhóm");
    const en = composeFreeBlocks({ cards: three, positions: ["What is happening", "What blocks", "Direction"], topic: "self", language: "en" }).pairing?.rules.find((rule) => rule.key === "suit")?.text ?? "";
    expect(en).toContain("One card from Cups (Two of Cups), in the position “Direction”: usually speaks of feelings and relationships (the element Water).");
    expect(en).toContain("from Pentacles");
  });

  it("joins several positions of one suit with 'và' / 'and' and never cuts a suit", () => {
    const four = [draw("minor-cups-two"), draw("minor-cups-six"), draw("minor-wands-eight"), draw("minor-swords-three")];
    const labels = ["Quá khứ", "Hiện tại", "Điều cản", "Hướng đi"];
    const vi = composeFreeBlocks({ cards: four, positions: labels, topic: "self", language: "vi" }).pairing?.rules.find((rule) => rule.key === "suit")?.text ?? "";
    expect(vi).toContain("2 lá thuộc Bộ Cốc (Hai Cốc và Sáu Cốc), ở các vị trí “Quá khứ” và “Hiện tại”");
    expect(vi).toContain("Bộ Gậy");
    expect(vi).toContain("Bộ Kiếm");
    const en = composeFreeBlocks({ cards: four, positions: ["Past", "Present", "Block", "Way"], topic: "self", language: "en" }).pairing?.rules.find((rule) => rule.key === "suit")?.text ?? "";
    expect(en).toContain("in the positions “Past” and “Present”");
  });

  it("names the two cards behind an element tension", () => {
    const blocks = composeFreeBlocks({ cards: [draw("minor-wands-eight"), draw("minor-cups-two")], positions: ["A", "B"], topic: "self", language: "vi" });
    const notice = blocks.pairing?.rules.find((rule) => rule.key === "notice")?.text ?? "";
    expect(notice).toContain("Theo nguyên tố truyền thống: Lửa — Tám Gậy; Nước — Hai Cốc.");
  });

  it("adds a worth-noticing rule only when the library notices a pairing (Fire and Water here)", () => {
    const blocks = composeFreeBlocks({ cards: [draw("minor-wands-eight"), draw("minor-cups-two")], positions: ["A", "B"], topic: "self", language: "vi" });
    expect(blocks.pairing?.rules.map((rule) => rule.key)).toEqual(["weight", "suit", "orientation", "notice"]);
    const tension = layers.combinations.elementTension["fire-water"].vi;
    expect(blocks.pairing?.rules[3].text.startsWith(tension.charAt(0).toUpperCase() + tension.slice(1))).toBe(true);
  });

  it("uses the prepared step and journal question of the topic and the leading energy", () => {
    const blocks = composeFreeBlocks({ cards: [draw("minor-cups-two"), draw("minor-cups-six"), draw("minor-swords-three", true)], positions, topic: "love", language: "vi" });
    expect(blocks.step).toBe(layers.steps.love.cups.vi);
    expect(blocks.question).toBe(layers.journal.love.cups.vi);
    expect(blocks.pairing?.rules.find((rule) => rule.key === "suit")?.text).toContain("2 lá thuộc Bộ Cốc");
    const english = composeFreeBlocks({ cards: [draw("minor-cups-two"), draw("minor-cups-six")], positions, topic: "career", language: "en" });
    expect(english.step).toBe(layers.steps.career.cups.en);
    expect(english.pairing?.rules[0].label).toBe("Weight");
  });

  it("reads a draw with no Major Arcana and no reversed card without inventing a tension", () => {
    const blocks = composeFreeBlocks({ cards: [draw("minor-wands-eight"), draw("minor-cups-two")], topic: "self", language: "vi" });
    const [weight, , orientation] = blocks.pairing?.rules ?? [];
    expect(weight.text).toContain("Không lá nào thuộc Ẩn chính");
    expect(orientation.text).toBe("Cả 2 lá đều xuôi.");
    expect(blocks.pairing?.headline).toBe("Các lá trải ra nhiều hướng, như có vài lực cùng kéo bạn một lúc.");
  });

  it("describes reversed cards as a convention and adds the many-reversed note only from two reversed cards (r >= 2 and half or more)", () => {
    const text = (cards: LocalReadingCard[], language: "vi" | "en" = "vi") =>
      composeFreeBlocks({ cards, positions: language === "en" ? ["What is happening", "What blocks", "Direction"] : positions, topic: "open", language }).pairing?.rules.find((rule) => rule.key === "orientation")?.text ?? "";
    const many = text([draw("major-16-tower", true), draw("minor-cups-two", true), draw("major-17-star")]);
    expect(many).not.toContain("đang bị kìm lại");
    expect(many).toContain("Lá ngược là một cách đọc không phải ai cũng dùng.");
    expect(many).toContain(layers.combinations.reversedMajority.vi);
    expect(layers.combinations.reversedMajority.vi.startsWith("Khi nhiều lá ngược, người ta thường đọc là")).toBe(true);
    // One reversed card out of two is half, but not "many": no majority note, still the convention line.
    const one = text([draw("major-16-tower", true), draw("minor-cups-two")]);
    expect(one).toContain("Lá ngược là một cách đọc không phải ai cũng dùng.");
    expect(one).not.toContain(layers.combinations.reversedMajority.vi);
    // No reversed card: neither line.
    const none = text([draw("major-16-tower"), draw("minor-cups-two")]);
    expect(none).not.toContain("Lá ngược");
    expect(none).not.toContain(layers.combinations.reversedMajority.vi);
    // Two of three reversed: the note appears.
    expect(text([draw("major-16-tower", true), draw("minor-cups-two", true), draw("minor-wands-two")])).toContain(layers.combinations.reversedMajority.vi);
    const english = text([draw("minor-cups-two"), draw("major-09-hermit", true), draw("major-17-star")], "en");
    expect(english).toContain("Reversed: The Hermit, in the position “What blocks”");
    expect(english).toContain("usually read as turned inward, slowed down or easing");
    expect(english).toContain("Reversals are a reading convention not every reader uses.");
  });

  it("keeps the many-reversed library line and the summary condition consistent (r >= 2)", () => {
    const reading = composeLocalReading({ cards: [draw("major-16-tower", true), draw("minor-cups-two")], spread: "love-three", topic: "love", topicLabel: "Tình yêu", question: "", language: "vi" });
    expect(reading.summary).not.toContain("Khi nhiều lá ngược");
  });

  it("has nothing to pair with a single card but still gives the step and the question", () => {
    const blocks = composeFreeBlocks({ cards: [draw("major-17-star")], positions: ["Thông điệp"], topic: "open", language: "vi" });
    expect(blocks.pairing).toBeNull();
    expect(blocks.step).not.toBe("");
    expect(blocks.question).not.toBe("");
  });

  it("keeps the banned wording out of every block", () => {
    const blocks = composeFreeBlocks({ cards: [draw("major-16-tower", true), draw("minor-swords-three"), draw("minor-swords-ten")], positions, topic: "decision", language: "vi" });
    const text = [blocks.pairing?.headline, ...(blocks.pairing?.rules.map((rule) => rule.text) ?? []), blocks.step, blocks.question].join(" ");
    for (const word of banned) expect(text).not.toContain(word);
  });
});
