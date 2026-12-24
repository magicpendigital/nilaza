// Chữ của «Thư viện Hội đồng», theo bản vẽ Owner duyệt 24/12/2026 (chat-library-history-2026-12-24).
// Ví dụ kết quả nằm ở councilLibrarySamples.json: bản sao nguyên văn của nội dung đã rà (docs/content-reviews),
// có bài kiểm so từng chữ. Muốn đổi thì rà lại nội dung trước.
import { Language } from "../../types";
import samples from "./councilLibrarySamples.json";

type Bilingual = { vi: string; en: string };

export type CouncilSample = {
  userQuestion: Bilingual;
  guides: { slug: string; roleLabel: Bilingual; say: Bilingual }[];
  nextStep: Bilingual;
};

type TemplateCopy = { chip: Bilingual; use: Bilingual; steps: Bilingual[]; asks: Bilingual[] };

export const councilSamples = samples as Record<string, CouncilSample>;

/** Only templates with reviewed copy are listed; a new template needs its own review first. */
export const councilTemplateCopy: Record<string, TemplateCopy> = {
  love_confusion: {
    chip: { vi: "Tình cảm", en: "Relationships" },
    use: { vi: "Khi lòng còn rối về một mối quan hệ, hoặc chưa biết nên nhắn gì.", en: "When a relationship feels unclear, or you do not know what to say." },
    steps: [
      { vi: "Tóm lại chuyện của bạn, không thêm điều bạn chưa nói.", en: "Sums up your situation without adding what you did not say." },
      { vi: "Mỗi người dẫn đưa một góc nhìn riêng, ngắn gọn.", en: "Each guide gives one short, distinct view." },
      { vi: "Gom điểm chung, chỗ còn căng và một bước nhỏ nhẹ nhàng.", en: "Gathers common ground, the tension, and one gentle small step." }
    ],
    asks: [
      { vi: "Người ấy lúc nhắn lúc không, mình nên làm gì?", en: "They text sometimes and not others. What should I do?" },
      { vi: "Mình muốn nói thật nhưng sợ làm họ buồn.", en: "I want to be honest but fear hurting them." }
    ]
  },
  career_fog: {
    chip: { vi: "Công việc", en: "Work" },
    use: { vi: "Khi chưa rõ nên đi hướng nào trong công việc, hoặc đang mất động lực.", en: "When your next step at work is unclear, or motivation has dipped." },
    steps: [
      { vi: "Làm rõ bạn đang chọn giữa những gì và còn thiếu thông tin gì.", en: "Clarifies what you are choosing between and what is missing." },
      { vi: "Các người dẫn nhìn qua mục đích, cách nói chuyện và nhịp bên trong.", en: "Guides look through purpose, communication and inner pace." },
      { vi: "Kết bằng một thử nghiệm nhỏ làm được trong tuần này.", en: "Ends with one small experiment for this week." }
    ],
    asks: [
      { vi: "Mình có nên đổi việc khi chưa chắc chắn?", en: "Should I change jobs when I am not sure?" },
      { vi: "Dạo này mình mất động lực làm việc.", en: "I have lost my drive at work lately." }
    ]
  }
};

const copy = {
  vi: {
    listTitle: "Hội đồng mẫu",
    previewTitle: "Xem trước Hội đồng",
    subtitle: "AI mô phỏng",
    subtitleDone: "AI mô phỏng · Hội đồng: hết lượt hôm nay",
    previewSubtitle: "AI mô phỏng · xem thử, không tính lượt",
    intro: "Mỗi ngày 1 lượt Hội đồng. Xem thử không tốn lượt, chỉ tốn khi bạn gửi câu hỏi.",
    introGuides: "Mỗi Hội đồng là vài người dẫn cùng nhìn một chuyện từ những phía khác nhau.",
    open: "Mở phòng",
    openRoom: "Mở phòng Hội đồng",
    openRoomHint: "Bạn xem và sửa câu hỏi trước khi gửi. Chỉ tính 1 lượt khi bạn bấm gửi.",
    reopens: "Mở lại từ 00:00 ngày mai",
    notReal: "Người dẫn là AI mô phỏng lấy cảm hứng từ phong cách của một số nhân vật, không phải người thật.",
    doneTitle: "Hôm nay Hội đồng đã họp cho bạn. Hẹn bạn lúc 00:00 ngày mai.",
    doneBody: "Bạn vẫn xem được mọi Hội đồng và trò chuyện với một người dẫn.",
    doneLink: "Trò chuyện với một người dẫn",
    emptyTitle: "Chưa có Hội đồng mẫu nào.",
    emptyBody: "Bạn vẫn có thể mang một câu hỏi vào phòng Hội đồng.",
    who: "Ai ngồi trong Hội đồng",
    whoNote: "AI mô phỏng, lấy cảm hứng từ phong cách của một số nhân vật; không phải người thật.",
    how: "Hội đồng làm việc thế nào",
    diffTitle: "Khác gì trò chuyện với một người dẫn?",
    diffBody: "Một người dẫn cho bạn một giọng. Hội đồng cho bạn vài giọng cùng lúc, rồi gom lại thành một bức tranh.",
    example: "Ví dụ (người dùng giả định)",
    step: "Một bước nhỏ",
    exampleFoot: "Minh họa, không phải kết quả của bạn. Các người dẫn là AI mô phỏng, lấy cảm hứng từ phong cách của các nhân vật, không phải người thật.",
    asks: "Ví dụ câu hỏi (chạm để điền, bạn sửa được)",
    infoAi: "Người dẫn và Hội đồng là AI mô phỏng, không phải người thật. AI không biết điều sẽ xảy ra và không thay bác sĩ hay luật sư.",
    infoBrowse: "Xem các Hội đồng mẫu không tốn lượt nào.",
    infoSummary: "Hội đồng không tự đọc Lịch sử Oracle của bạn. Chỉ nội dung trong ô nhập khi bạn bấm gửi mới được gửi đi; bạn có thể sửa phần tóm tắt được điền sẵn trong ô nhập trước khi gửi.",
    entryTitle: "Xem các Hội đồng mẫu",
    entryHint: "Xem miễn phí · không tính lượt",
    menuLabel: "Hội đồng mẫu",
    newBadge: "MỚI"
  },
  en: {
    listTitle: "Sample Councils",
    previewTitle: "Council preview",
    subtitle: "AI simulation",
    subtitleDone: "AI simulation · Council: no turns left today",
    previewSubtitle: "AI simulation · browsing, no turn",
    intro: "One Council a day. Browsing costs no turn; a turn counts only when you send a question.",
    introGuides: "A Council is a few guides looking at one thing from different sides.",
    open: "Open the room",
    openRoom: "Open the Council room",
    openRoomHint: "You review and edit the question before sending. 1 turn counts only when you send.",
    reopens: "Reopens at 00:00 tomorrow",
    notReal: "Guides are AI simulations inspired by the style of certain figures, not real people.",
    doneTitle: "Today’s Council has met for you. See you at 00:00 tomorrow.",
    doneBody: "You can still browse every Council and chat with a guide.",
    doneLink: "Chat with a guide",
    emptyTitle: "There are no sample Councils yet.",
    emptyBody: "You can still bring a question into the Council room.",
    who: "Who is on the Council",
    whoNote: "AI simulations inspired by the style of certain figures; not real people.",
    how: "How the Council works",
    diffTitle: "How is this different from chatting with one guide?",
    diffBody: "One guide gives you one voice. A Council gives you several at once, then gathers them into one picture.",
    example: "Example (an imagined person)",
    step: "One small step",
    exampleFoot: "An illustration, not your result. The guides are AI simulations inspired by the style of figures, not the real people.",
    asks: "Example questions (tap to fill in, you can edit)",
    infoAi: "Guides and Councils are AI simulations, not real people. AI cannot know what will happen and does not replace a doctor or lawyer.",
    infoBrowse: "Browsing sample Councils costs no turn.",
    infoSummary: "The Council does not read your Oracle history on its own. Only what is in the input box when you press send is sent; you can edit the pre-filled summary in the input box before sending.",
    entryTitle: "Browse sample Councils",
    entryHint: "Free to view · uses no turn",
    menuLabel: "Sample Councils",
    newBadge: "NEW"
  }
};

export const councilLibraryCopy = (language: Language) => copy[language === "vi" ? "vi" : "en"];
