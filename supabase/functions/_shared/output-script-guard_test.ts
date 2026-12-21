import { outputScriptViolation } from "./output-script-guard.ts";

function equal<T>(actual: T, expected: T, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

Deno.test("accepts Vietnamese with marks, names, digits, punctuation and emoji", () => {
  for (const text of [
    "Mình ở đây cùng bạn. Hôm nay bạn muốn bắt đầu từ đâu?",
    "Lão Tử và Khổng Tử nhìn việc này khác nhau: Tôn Tử bàn về thời điểm.",
    "Rút 3 lá Tarot — không tốn lượt (1/5)! “Ổn” chứ? 🌿✨ © 2026 × 2",
    "Ines, Rowan & Zoe; I Ching, Dhammapada: ưu tiên mục #1."
  ]) equal(outputScriptViolation(text, "vi"), undefined, text);
});

Deno.test("accepts plain English", () => {
  equal(outputScriptViolation("Laozi and Marcus Aurelius would both say: slow down. It's okay — really.", "en"), undefined, "en");
});

Deno.test("rejects Han, kana and hangul with a content-free code", () => {
  equal(outputScriptViolation("Bạn nên hỏi 老子 về chuyện này.", "vi"), "script:han", "han");
  equal(outputScriptViolation("Có thể thử こんにちは nhé.", "vi"), "script:kana", "hiragana");
  equal(outputScriptViolation("Có thể thử カタカナ nhé.", "vi"), "script:kana", "katakana");
  equal(outputScriptViolation("Try 안녕하세요 today.", "en"), "script:hangul", "hangul");
});

Deno.test("rejects Thai, Cyrillic, Arabic, Greek, Hebrew and Devanagari", () => {
  equal(outputScriptViolation("สวัสดี bạn", "vi"), "script:thai", "thai");
  equal(outputScriptViolation("Привет bạn", "vi"), "script:cyrillic", "cyrillic");
  equal(outputScriptViolation("مرحبا bạn", "vi"), "script:arabic", "arabic");
  equal(outputScriptViolation("Γειά σου", "en"), "script:greek", "greek");
  equal(outputScriptViolation("שלום", "en"), "script:hebrew", "hebrew");
  equal(outputScriptViolation("नमस्ते", "en"), "script:devanagari", "devanagari");
});

Deno.test("rejects CJK and full-width punctuation that Unicode files under Common", () => {
  equal(outputScriptViolation("Mình ở đây。Bạn ổn không？", "vi"), "script:cjk_punctuation", "ideographic full stop and full-width question mark");
  equal(outputScriptViolation("「Lão Tử」", "vi"), "script:cjk_punctuation", "corner brackets");
});

Deno.test("the rejection code never contains the offending text", () => {
  const code = outputScriptViolation("Tin nhắn riêng tư 秘密", "vi") ?? "";
  equal(/秘密|riêng tư/.test(code), false, "no content in code");
});

Deno.test("other locales are not checked", () => {
  equal(outputScriptViolation("你好", "zh"), undefined, "zh");
});
