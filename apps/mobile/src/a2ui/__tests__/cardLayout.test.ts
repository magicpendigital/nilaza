import { chooseCardLayout } from "../cardLayout";
import { CARD_WIDTH, COMPACT_IMAGE_SIZE, EXPANDED_TEXT_MIN_CHARS, FRAME_RATIO, HORIZONTAL_FRAME, RAIL_MIN_HEIGHT, RAIL_PEEK, RATIO_LANDSCAPE_MIN, RATIO_PORTRAIT_MAX, VERTICAL_FRAME } from "../cardSpec";

describe("chooseCardLayout (boards lo0-Flex-Rules v2)", () => {
  it.each([
    ["landscape 3:2 picture", { image: { width: 1024, height: 683 } }, "vertical"],
    ["landscape 16:10 picture", { image: { width: 1280, height: 800 } }, "vertical"],
    ["rail art 1024 x 640", { image: { width: 1024, height: 640 } }, "vertical"],
    ["portrait 2:3 picture (zodiac, deck cover)", { image: { width: 900, height: 1350 } }, "horizontal"],
    ["portrait 4:5 picture", { image: { width: 800, height: 1000 } }, "horizontal"],
    ["deck cover 640 x 960", { image: { width: 640, height: 960 } }, "horizontal"],
    ["square picture", { image: { width: 512, height: 512 } }, "compact"],
    ["no picture", { image: null }, "data"],
    ["missing required data wins over everything", { image: { width: 1024, height: 640 }, missingRequired: true, parts: 3, descriptionLength: 400 }, "invite"],
    ["two parts", { image: { width: 1024, height: 640 }, parts: 2 }, "expanded"],
    ["long reading without picture", { image: null, descriptionLength: 200 }, "expanded"]
  ])("%s", (_name, input, kind) => {
    expect(chooseCardLayout(input)).toBe(kind);
  });

  it("edges: ratio exactly 1.2 is vertical, exactly 0.85 is horizontal, just inside is compact", () => {
    expect(chooseCardLayout({ image: { width: RATIO_LANDSCAPE_MIN * 100, height: 100 } })).toBe("vertical");
    expect(chooseCardLayout({ image: { width: RATIO_LANDSCAPE_MIN * 100 - 1, height: 100 } })).toBe("compact");
    expect(chooseCardLayout({ image: { width: RATIO_PORTRAIT_MAX * 100, height: 100 } })).toBe("horizontal");
    expect(chooseCardLayout({ image: { width: RATIO_PORTRAIT_MAX * 100 + 1, height: 100 } })).toBe("compact");
  });

  it("edges: exactly 90 characters stays a normal card, 91 becomes expanded", () => {
    expect(chooseCardLayout({ image: null, descriptionLength: EXPANDED_TEXT_MIN_CHARS })).toBe("data");
    expect(chooseCardLayout({ image: null, descriptionLength: EXPANDED_TEXT_MIN_CHARS + 1 })).toBe("expanded");
    expect(chooseCardLayout({ image: null, parts: 1 })).toBe("data");
  });

  it("a picture with an unusable size falls back to vertical so the whole picture still shows", () => {
    for (const image of [{ width: 0, height: 100 }, { width: 100, height: 0 }, { width: -5, height: 10 }, { width: Number.NaN, height: 10 }, { width: Infinity, height: 10 }]) {
      expect(chooseCardLayout({ image })).toBe("vertical");
    }
  });

  it("is a pure function: the same input gives the same answer and the input is not changed", () => {
    const input = { image: { width: 900, height: 1350 }, parts: 1, descriptionLength: 40 };
    const copy = JSON.parse(JSON.stringify(input));
    expect(chooseCardLayout(input)).toBe(chooseCardLayout(input));
    expect(input).toEqual(copy);
  });
});

describe("cardSpec numbers (boards lo0-Flex-Rules v2)", () => {
  it("keeps the measured widths and frames", () => {
    expect(CARD_WIDTH).toEqual({ vertical: 144, horizontal: 280, data: 200, expanded: 280 });
    expect(VERTICAL_FRAME).toEqual({ width: 144, height: 96 });
    expect(FRAME_RATIO.vertical).toBeCloseTo(1.5, 5);
    expect(HORIZONTAL_FRAME.width).toBe(138);
    expect(HORIZONTAL_FRAME.height).toBeCloseTo(207, 5);
    expect(COMPACT_IMAGE_SIZE).toBe(48);
    expect(RAIL_MIN_HEIGHT).toBe(208);
    expect(RAIL_PEEK).toBe(28);
  });

  it("a vertical card frame is the same 3:2 frame the Home rail uses today (150-wide card, 100 high)", () => {
    expect(VERTICAL_FRAME.width / VERTICAL_FRAME.height).toBeCloseTo(150 / 100, 5);
  });
});
