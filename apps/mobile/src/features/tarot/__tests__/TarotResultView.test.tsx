import React from "react";
import { StyleSheet, Text } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { splitSummary, TarotResultDock, TarotResultView, type ResultCard } from "../TarotResultView";

const card = (id: string, position: string, name: string, body: string): ResultCard => ({
  id, position, name, originalName: id, reversed: false, image: { uri: id }, body, keywords: ["lựa chọn"], onOpenImage: jest.fn(), onLearn: jest.fn()
});

test("summary splits into a short heading and the rest", () => {
  expect(splitSummary("Bạn đã sẵn sàng mở lòng. Điều còn thiếu là một cuộc nói chuyện thật với người ấy.")).toEqual({
    title: "Bạn đã sẵn sàng mở lòng.", body: "Điều còn thiếu là một cuộc nói chuyện thật với người ấy."
  });
  expect(splitSummary("Một câu ngắn.")).toEqual({ body: "Một câu ngắn." });
});

test("cards open one at a time, missing blocks stay hidden, and the journal prompt is passed on", () => {
  const cards = [card("The Lovers", "Bạn", "Tình Nhân", "Đoạn AI cho Tình Nhân"), card("Two of Cups", "Mối quan hệ", "Hai Cốc", "Nghĩa có sẵn của Hai Cốc")];
  const onWriteJournal = jest.fn();
  const screen = render(
    <TarotResultView language="vi" question="Mình cần biết điều gì?" cards={cards} summary="Bạn đã sẵn sàng mở lòng. Điều còn thiếu là một cuộc nói chuyện thật."
      sourceLabel="Diễn giải AI theo 2 lá" extraSections={[]} reflection="Lần gần nhất mình thấy an toàn là khi nào?" onWriteJournal={onWriteJournal} />
  );
  expect(screen.getByText("Bạn đã sẵn sàng mở lòng.")).toBeTruthy();
  expect(screen.getByText("Đoạn AI cho Tình Nhân")).toBeTruthy();
  expect(screen.queryByText("Nghĩa có sẵn của Hai Cốc")).toBeNull();
  expect(screen.queryByText("Đọc thêm diễn giải")).toBeNull();
  fireEvent.press(screen.getByRole("button", { name: /Mối quan hệ · Xuôi/ }));
  expect(screen.getByText("Nghĩa có sẵn của Hai Cốc")).toBeTruthy();
  expect(screen.queryByText("Đoạn AI cho Tình Nhân")).toBeNull();
  fireEvent.press(screen.getByText("Học thêm về lá này →"));
  expect(cards[1].onLearn).toHaveBeenCalled();
  fireEvent.press(screen.getByRole("button", { name: "Viết vào Nhật ký" }));
  expect(onWriteJournal).toHaveBeenCalledWith("Lần gần nhất mình thấy an toàn là khi nào?");
});

const freeBlocks = {
  stepByFirstCard: false,
  pairing: {
    headline: "Phần lớn các lá thuộc nhóm Ẩn chính.",
    rules: [{ key: "weight" as const, label: "Trọng lượng", text: "2 lá Ẩn chính trên 3 lá." }, { key: "orientation" as const, label: "Chiều lá", text: "2 lá xuôi, 1 lá ngược." }]
  },
  step: "Viết nháp một tin nhắn, chưa gửi.",
  question: "Điều gì khiến mình ngại nhắn trước?"
};

test("the three free blocks come after the personal note and before the paid parts, each marked free", () => {
  const cards = [card("The Lovers", "Bạn", "Tình Nhân", "Đoạn AI"), card("Two of Cups", "Mối quan hệ", "Hai Cốc", "Nghĩa có sẵn")];
  const onWriteJournal = jest.fn();
  const screen = render(
    <TarotResultView language="vi" question="" cards={cards} summary="Bạn đã sẵn sàng mở lòng. Điều còn thiếu là một cuộc nói chuyện thật." sourceLabel="" extraSections={[]}
      reflection="" freeBlocks={freeBlocks} onWriteJournal={onWriteJournal} freeNote={<Text>LOI_NHAN_RIENG</Text>}>
      <Text>PHAN_TRA_PHI</Text>
    </TarotResultView>
  );
  const order = ["LOI_NHAN_RIENG", "Các lá nói gì với nhau", "Một bước nhỏ, nếu bạn muốn", "Câu hỏi để viết", "PHAN_TRA_PHI", "Từng lá"].map((label) => label);
  const json = JSON.stringify(screen.toJSON());
  const positions = order.slice(0, 5).map((label) => json.indexOf(label));
  expect(positions.every((index) => index >= 0)).toBe(true);
  expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  expect(screen.getAllByText("Miễn phí")).toHaveLength(3);
  expect(screen.getByText("Trọng lượng")).toBeTruthy();
  expect(screen.getByText("2 lá xuôi, 1 lá ngược.")).toBeTruthy();
  expect(screen.getByText("Viết nháp một tin nhắn, chưa gửi.")).toBeTruthy();
  expect(screen.getByText("Soạn sẵn theo chủ đề bạn chọn và năng lượng nổi bật của trải bài này.")).toBeTruthy();
  expect(screen.getByText("Ghép theo quy tắc cố định từ Ẩn chính hay Ẩn phụ, bộ, chiều lá và nguyên tố của từng lá. Câu chữ soạn sẵn, không phải AI viết riêng cho lượt bài này. Gợi ý để soi chiếu, không phải lời phán.")).toBeTruthy();
  expect(screen.getByText("Câu hỏi soạn sẵn trong thư viện, không phải AI viết riêng cho lượt bài này.")).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Viết vào Nhật ký" }));
  expect(onWriteJournal).toHaveBeenCalledWith("Điều gì khiến mình ngại nhắn trước?");
});

test("an AI-written reflection is kept and labelled as AI, and a single card hides the pairing block", () => {
  const screen = render(
    <TarotResultView language="vi" question="" cards={[card("The Star", "Thông điệp", "Ngôi Sao", "Đoạn AI")]} summary="Một câu ngắn." sourceLabel="" extraSections={[]}
      reflection="Câu hỏi do AI viết?" reflectionIsAi freeBlocks={{ ...freeBlocks, pairing: null }} />
  );
  expect(screen.queryByText("Các lá nói gì với nhau")).toBeNull();
  expect(screen.getByText("“Câu hỏi do AI viết?”")).toBeTruthy();
  expect(screen.getByText(/AI viết riêng cho câu hỏi này/)).toBeTruthy();
  expect(screen.getAllByText("Miễn phí")).toHaveLength(2);
});

test("a reopened saved reading with no recorded status does not claim the question was not written by AI", () => {
  const screen = render(
    <TarotResultView language="vi" question="" cards={[card("The Star", "Thông điệp", "Ngôi Sao", "Đoạn AI")]} summary="Một câu ngắn." sourceLabel="" extraSections={[]}
      reflection="Điều gì còn đọng lại?" reflectionSourceUnknown freeBlocks={{ ...freeBlocks, pairing: null }} />
  );
  expect(screen.getByText("“Điều gì còn đọng lại?”")).toBeTruthy();
  expect(screen.queryByText(/không do AI/)).toBeNull();
  expect(screen.queryByText(/không dùng AI/)).toBeNull();
  expect(screen.getByText("Gợi ý để soi chiếu, không phải lời phán.")).toBeTruthy();
});

test("when the suits are evenly matched the step line says it follows the first card, in both languages", () => {
  const vi = render(<TarotResultView language="vi" question="" cards={[card("a", "A", "Hai Cốc", "x")]} summary="Một câu ngắn." sourceLabel="" extraSections={[]} reflection="" freeBlocks={{ ...freeBlocks, stepByFirstCard: true }} />);
  expect(vi.getByText("Soạn sẵn theo chủ đề bạn chọn và lá Ẩn phụ đầu tiên của trải bài này (các bộ đang ngang nhau).")).toBeTruthy();
  expect(vi.queryByText(/năng lượng nổi bật/)).toBeNull();
  const en = render(<TarotResultView language="en" question="" cards={[card("a", "A", "Two of Cups", "x")]} summary="Short." sourceLabel="" extraSections={[]} reflection="" freeBlocks={{ ...freeBlocks, stepByFirstCard: true }} />);
  expect(en.getByText("Prepared for the topic you chose and the first Minor Arcana card of this spread (the suits are evenly matched).")).toBeTruthy();
});

test("in a crisis or blocked state none of the three free blocks is rendered, so the safety card stands alone", () => {
  const screen = render(
    <TarotResultView language="vi" question="" cards={[card("a", "A", "Hai Cốc", "x")]} summary="Một câu ngắn." sourceLabel="" extraSections={[]} reflection="Câu hỏi?" freeBlocks={freeBlocks}
      hideFreeBlocks onWriteJournal={jest.fn()} freeNote={<Text>THE_115</Text>} />
  );
  expect(screen.getByText("THE_115")).toBeTruthy();
  expect(screen.queryByText("Các lá nói gì với nhau")).toBeNull();
  expect(screen.queryByText("Một bước nhỏ, nếu bạn muốn")).toBeNull();
  expect(screen.queryByText("Câu hỏi để viết")).toBeNull();
  expect(screen.queryByText("Miễn phí")).toBeNull();
  expect(screen.queryByRole("button", { name: "Viết vào Nhật ký" })).toBeNull();
});

test("every action in the free blocks is at least 48 points tall and the English copy is complete", () => {
  const screen = render(
    <TarotResultView language="en" question="" cards={[card("The Star", "Message", "The Star", "AI paragraph"), card("Two of Cups", "You", "Two of Cups", "Library")]} summary="Short." sourceLabel="" extraSections={[]}
      reflection="" freeBlocks={freeBlocks} onWriteJournal={jest.fn()} />
  );
  const write = screen.getByRole("button", { name: "Write in Journal" });
  expect(StyleSheet.flatten(write.props.style).minHeight).toBeGreaterThanOrEqual(48);
  expect(screen.getByText("What the cards say to each other")).toBeTruthy();
  expect(screen.getByText("One small step, if you like")).toBeTruthy();
  expect(screen.getAllByText("Free")).toHaveLength(3);
});

test("each card says whether its paragraph is the reading for this question or the general meaning (analysis TA-08)", () => {
  const cards = [{ ...card("The Lovers", "Bạn", "Tình Nhân", "Đoạn AI cho Tình Nhân"), bodySource: "reading" as const },
    { ...card("Two of Cups", "Mối quan hệ", "Hai Cốc", "Nghĩa có sẵn của Hai Cốc"), bodySource: "library" as const }];
  const screen = render(
    <TarotResultView language="vi" question="" cards={cards} summary="Một câu ngắn." sourceLabel="" extraSections={[]} reflection="" />
  );
  expect(screen.getByText("Vì sao lá này ở vị trí Bạn")).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: /Mối quan hệ · Xuôi/ }));
  expect(screen.getByText("Ý nghĩa truyền thống của lá")).toBeTruthy();
});

test("the original card name is the title with the Vietnamese name under it (Owner decision 2026-11-02)", () => {
  const cards = [{ ...card("minor-swords-six", "Quá khứ", "Six of Swords", "Đoạn AI"), originalName: "Sáu Kiếm" }];
  const screen = render(<TarotResultView language="vi" question="" cards={cards} summary="Một câu ngắn." sourceLabel="" extraSections={[]} reflection="" />);
  expect(screen.getAllByText("Six of Swords").length).toBeGreaterThanOrEqual(2);
  expect(screen.getAllByText("Sáu Kiếm").length).toBeGreaterThanOrEqual(2);
  expect(screen.getByRole("imagebutton", { name: /Quá khứ: Six of Swords, Sáu Kiếm, Xuôi/ })).toBeTruthy();
});

test("dock saves, asks further and keeps share and report behind the menu", () => {
  const props = { onSave: jest.fn(), onAskFurther: jest.fn(), onShare: jest.fn(), onReport: jest.fn() };
  const screen = render(<TarotResultDock language="vi" {...props} />);
  fireEvent.press(screen.getByRole("button", { name: "Lưu trải bài" }));
  fireEvent.press(screen.getByRole("button", { name: "Hỏi tiếp" }));
  expect(screen.queryByText("Báo cáo nội dung")).toBeNull();
  fireEvent.press(screen.getByRole("button", { name: /Thêm: chia sẻ ảnh/ }));
  fireEvent.press(screen.getByText("Báo cáo nội dung"));
  expect(props.onSave).toHaveBeenCalled();
  expect(props.onAskFurther).toHaveBeenCalled();
  expect(props.onReport).toHaveBeenCalled();
  expect(props.onShare).not.toHaveBeenCalled();
});

test("a Premium account sees the same blocks without any Miễn phí / Free tag", () => {
  for (const language of ["vi", "en"] as const) {
    const screen = render(
      <TarotResultView language={language} question="" cards={[card("The Lovers", "Bạn", "Tình Nhân", "Đoạn AI"), card("Two of Cups", "Mối quan hệ", "Hai Cốc", "Nghĩa có sẵn")]}
        summary="Một câu ngắn." sourceLabel="" extraSections={[]} reflection="" freeBlocks={freeBlocks} hideFreeLabels />
    );
    expect(screen.getByText("Viết nháp một tin nhắn, chưa gửi.")).toBeTruthy();
    expect(screen.queryByText(/Miễn phí|^Free$/i)).toBeNull();
  }
});
