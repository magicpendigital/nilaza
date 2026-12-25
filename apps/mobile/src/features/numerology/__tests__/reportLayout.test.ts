import { readingParagraphs, sectionAt } from "../reportLayout";

const sentence = "Bạn có thể nghiêng về việc chăm chút và giữ cho mọi thứ xung quanh được ổn thỏa.";

test("a long block is shown two sentences at a time and no word is lost", () => {
  const body = [sentence, "Số 1.5 không bị cắt đôi!", sentence, "Bạn thấy sao?", sentence].join(" ");
  const parts = readingParagraphs(body);
  expect(parts).toHaveLength(3);
  expect(parts.join(" ")).toBe(body);
  expect(parts[0]).toContain("Số 1.5 không bị cắt đôi!");
});

test("short paragraphs and the model's own line breaks stay as they are", () => {
  expect(readingParagraphs("Một. Hai. Ba.\n\nBốn.")).toEqual(["Một. Hai. Ba.", "Bốn."]);
  expect(readingParagraphs("a".repeat(400))).toEqual(["a".repeat(400)]);
});

test("the part being read is the last one above the reading line", () => {
  const tops = [{ id: "you" as const, top: 100 }, { id: "name" as const, top: 500 }, { id: "chart" as const, top: 900 }];
  expect(sectionAt(tops, 50)).toBe("you");
  expect(sectionAt(tops, 500)).toBe("name");
  expect(sectionAt(tops, 2000)).toBe("chart");
  expect(sectionAt([], 0)).toBeNull();
});
