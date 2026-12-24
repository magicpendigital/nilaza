import { splitSmallStep } from "../smallStep";

describe("splitSmallStep", () => {
  it("splits the Bản 4 sentence out of the reply and keeps the rest around it", () => {
    expect(splitSmallStep("Nghe bạn đang giữ điều đó lâu rồi.\n\nMột bước nhỏ thôi: tối nay, viết ra một câu.\n\nBạn thấy sao?")).toEqual({
      before: "Nghe bạn đang giữ điều đó lâu rồi.",
      step: "Tối nay, viết ra một câu.",
      after: "Bạn thấy sao?"
    });
  });

  it("keeps a closing question outside the block, also in the middle of a paragraph", () => {
    expect(splitSmallStep("Chuyện này nặng thật. Một bước nhỏ: ghi lại một lần bạn đã dám nói. Bạn nhớ lần nào không?")).toEqual({
      before: "Chuyện này nặng thật.",
      step: "Ghi lại một lần bạn đã dám nói.",
      after: "Bạn nhớ lần nào không?"
    });
  });

  it("handles bold, list and English labels, and keeps a meaningful tail", () => {
    expect(splitSmallStep("**Một bước nhỏ:** đi bộ mười phút.")?.step).toBe("Đi bộ mười phút.");
    expect(splitSmallStep("**Bước nhỏ**: đi bộ mười phút.")?.step).toBe("Đi bộ mười phút.");
    expect(splitSmallStep("**Một bước nhỏ: đi bộ mười phút.**")?.step).toBe("Đi bộ mười phút.");
    expect(splitSmallStep("- Một bước nhỏ cho tối nay: tắt điện thoại.")?.step).toBe("Cho tối nay: tắt điện thoại.");
    expect(splitSmallStep("I hear you. One small step: write one line tonight.")).toEqual({
      before: "I hear you.",
      step: "Write one line tonight.",
      after: ""
    });
  });

  it("leaves a reply alone when there is no labelled step", () => {
    expect(splitSmallStep("Hãy thử một bước nhỏ.")).toBeNull();
    expect(splitSmallStep("Mình nghĩ một bước nhỏ tối nay là đủ.")).toBeNull();
    expect(splitSmallStep("Nhiều người bỏ qua bước nhỏ: nghỉ.")).toBeNull();
    expect(splitSmallStep("Một bước nhỏ: bạn muốn thử gì tối nay?")).toBeNull();
    expect(splitSmallStep("Một bước nhỏ:")).toBeNull();
  });
});
