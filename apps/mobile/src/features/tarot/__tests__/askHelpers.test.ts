import { detectTarotTopic, isFarSpanQuestion, nearerTarotQuestion, suggestTarotQuestion } from "../askHelpers";

test("topic follows the question, with or without Vietnamese tones", () => {
  expect(detectTarotTopic("Người ấy có thật lòng với mình không?")).toBe("love");
  expect(detectTarotTopic("nguoi ay co that long voi minh khong")).toBe("love");
  expect(detectTarotTopic("Sếp có đánh giá cao dự án của mình?")).toBe("career");
  expect(detectTarotTopic("Có nên nghỉ việc để đi học không?")).toBe("decision");
  expect(detectTarotTopic("Vì sao dạo này mình thấy mệt?")).toBe("self");
  expect(detectTarotTopic("Should I take the offer?")).toBe("decision");
  expect(detectTarotTopic("")).toBeNull();
  expect(detectTarotTopic("Hôm nay trời đẹp")).toBeNull();
});

test("untoned single syllables do not trigger a topic by accident", () => {
  expect(detectTarotTopic("Sao mình thấy yếu đuối thì phải?")).toBeNull();
  expect(detectTarotTopic("Mình vô tình làm sai")).toBeNull();
  expect(detectTarotTopic("Vì sao mình mệt mỏi?")).toBe("self");
});

test("mind-reading questions get a self-focused reframe and an honest note", () => {
  const suggestion = suggestTarotQuestion("Người ấy có thật lòng với mình không?", "love", "vi");
  expect(suggestion?.question).toBe("Mình cần biết điều gì để cảm thấy an toàn trong mối quan hệ này?");
  expect(suggestion?.note).toContain("không đọc được suy nghĩ");
  expect(suggestTarotQuestion("Người yêu cũ có quay lại không?", "love", "vi")?.question).toContain("dù người ấy có quay lại hay không");
});

test("prediction questions get a topic reframe; open questions are left alone", () => {
  expect(suggestTarotQuestion("Khi nào mình được thăng chức?", "career", "vi")?.question).toContain("công việc");
  expect(suggestTarotQuestion("When will I find a job?", "career", "en")?.note).toContain("doesn't predict");
  expect(suggestTarotQuestion("Mình cần chú ý điều gì trong tuần này?", "self", "vi")).toBeNull();
  expect(suggestTarotQuestion("ok", "self", "vi")).toBeNull();
});

test("TG2a: multi-year questions count as far-span, with or without tones; one year or the past does not", () => {
  for (const q of [
    "Sự nghiệp của mình 5 năm tới sẽ ra sao?",
    "su nghiep cua minh 5 nam toi se ra sao",
    "Mười năm nữa mình sẽ ở đâu?",
    "Vài năm tới chuyện tình cảm của mình thế nào?",
    "Về già mình sẽ sống ra sao?",
    "Tương lai xa của mình thế nào?",
    "Where will I be in five years?",
    "What does the next few years hold for my career?",
    "Will we last in the long run?"
  ]) expect([q, isFarSpanQuestion(q)]).toEqual([q, true]);
  for (const q of [
    "Năm sau mình có nên đổi việc không?",
    "Mình cần chú ý điều gì trong tuần này?",
    "What about next year at work?",
    "I moved here two years ago, should I stay?",
    "My son is ten years old, how can I support him?",
    "5 năm",
    ""
  ]) expect([q, isFarSpanQuestion(q)]).toEqual([q, false]);
});

test("TG2a: the nearer question is one per topic and keeps to a few weeks", () => {
  expect(nearerTarotQuestion("career", "vi")).toBe("Trong vài tuần tới, mình nên chú ý điều gì cho công việc?");
  for (const topic of ["love", "career", "decision", "self"] as const) {
    expect(nearerTarotQuestion(topic, "vi")).toMatch(/^Trong vài tuần tới, /);
    expect(nearerTarotQuestion(topic, "en")).toMatch(/^In the next few weeks, /);
    expect(isFarSpanQuestion(nearerTarotQuestion(topic, "vi"))).toBe(false);
    expect(isFarSpanQuestion(nearerTarotQuestion(topic, "en"))).toBe(false);
  }
});
