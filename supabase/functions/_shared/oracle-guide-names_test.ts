import { ORACLE_GUIDES, ORACLE_GUIDE_NAMES, ORACLE_HIDDEN_GUIDE_NAMES } from "./oracle-guides.generated.ts";
import { guidesNamedIn, hiddenGuideNamedIn, oracleGuideName, unknownGuideNamedIn } from "./oracle-guide-names.ts";

function equal(a: unknown, b: unknown, label = "") { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${label} mismatch: ${JSON.stringify(a)} != ${JSON.stringify(b)}`); }

Deno.test("every offered guide has a name in both languages, and the names are the ones the app shows", () => {
  equal(Object.keys(ORACLE_GUIDE_NAMES).sort(), Object.keys(ORACLE_GUIDES).sort(), "same slugs");
  equal(oracleGuideName("the-mystic", "vi"), "Runa");
  equal(oracleGuideName("the-love-oracle", "en"), "Ines");
  equal(oracleGuideName("laozi", "vi"), "Lão Tử");
  equal(oracleGuideName("laozi", "en"), "Laozi");
  equal(oracleGuideName("sun-tzu", "vi"), "Tôn Tử");
  equal(oracleGuideName("sun-tzu", "en"), "Sun Tzu");
  equal(oracleGuideName("dhammapada", "vi"), "Kinh Pháp Cú");
  equal(oracleGuideName("i-ching", "vi"), "Kinh Dịch");
  for (const names of Object.values(ORACLE_GUIDE_NAMES)) { if (!names.vi || !names.en) throw new Error("missing name"); }
});

Deno.test("finds the guides named in a reply, in Vietnamese or English, whole words only", () => {
  equal(guidesNamedIn("Ines hợp với chuyện tình cảm."), ["the-love-oracle"]);
  equal(guidesNamedIn("Lão Tử và Marcus Aurelius đều nói về bình tĩnh."), ["laozi", "marcus-aurelius"]);
  equal(guidesNamedIn("Laozi would slow you down; Confucius would ask about family."), ["confucius", "laozi"]);
  equal(guidesNamedIn("Hỏi Khổng Tử về chuyện gia đình, hoặc Kinh Dịch về thời điểm."), ["i-ching", "confucius"]);
  equal(guidesNamedIn("Người Dẫn Đường Kinh Pháp Cú nói về tâm."), ["dhammapada"]);
  equal(guidesNamedIn("Mình nghe bạn. Hãy thử một bước nhỏ."), []);
  equal(guidesNamedIn("Inesperado, noah, zoetic và Runaway không phải tên người dẫn."), []);
});

Deno.test("recognises the full old names of the six hidden guides, never a short ordinary word", () => {
  for (const names of Object.values(ORACLE_HIDDEN_GUIDE_NAMES)) {
    for (const name of names) equal(hiddenGuideNamedIn(`Bạn thử hỏi ${name} nhé.`), true, name);
  }
  equal(hiddenGuideNamedIn("Mình bình an, và mình viết nhật ký mỗi tối."), false);
  equal(hiddenGuideNamedIn("Ines và Runa đều ở đây."), false);
});

Deno.test("an unknown name after «người dẫn» or «guide» is caught; known names and ordinary words are not", () => {
  equal(unknownGuideNamedIn("Bạn thử hỏi người dẫn Mira nhé."), true);
  equal(unknownGuideNamedIn("Try the guide Solen for this."), true);
  equal(unknownGuideNamedIn("Bạn thử hỏi người dẫn Lão Tử nhé."), false);
  equal(unknownGuideNamedIn("Try the guide Laozi for this."), false);
  equal(unknownGuideNamedIn("Người dẫn nào hợp với bạn còn tuỳ chuyện bạn kể."), false);
  equal(unknownGuideNamedIn("Mỗi người dẫn của Nilaza có một cách nhìn riêng."), false);
  equal(unknownGuideNamedIn("Hỏi người dẫn Nilaza nào hợp nhất với bạn."), false);
});
