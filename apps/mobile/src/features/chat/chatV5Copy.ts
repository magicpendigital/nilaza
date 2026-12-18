import type { Language } from "../../types";

/**
 * Copy for the shared chat-room frame «Phòng chat v5» (Lô 1). Every string here is NEW and goes through
 * nilaza-content-review (record: docs/content-reviews/chat-v5-lo1-2026-12-18.json) before it is shown.
 * Rules baked in: no Nil numbers, no countdown, no discount, no pressure; costs are named as «lượt», never money;
 * only 115 is named for emergencies (Owner 31/10/2026).
 */
export type ChatV5Topic = "love" | "career" | "self";

export type ChatV5Copy = {
  menu: {
    open: string;
    history: string;
    historyTitle: string;
    emptyHistory: string;
    saveToJournal: string;
    report: string;
    back: string;
  };
  info: {
    title: string;
    close: string;
    /** Paragraph about the daily conversation limit; shared by guide chat and Oracle, no number on purpose. */
    limitShared: string;
    limitCouncil: string;
    notReal: string;
  };
  actions: { save: string; saved: string; share: string };
  toast: { saved: string; view: string };
  share: { footerGuide: string; footerCouncil: string; footerOracle: string };
  council: {
    subtitleOpen: string;
    subtitleDone: string;
    limitTitle: string;
    limitBody: string;
    limitAction: string;
    synthesisLabel: string;
    openAll: string;
    readMore: string;
    you: string;
  };
  oracle: {
    title: string;
    subtitle: string;
    name: string;
    intro: string;
    capabilitiesLabel: string;
    capabilities: string[];
    startersLabel: string;
    starters: string[];
    startersHint: string;
    doorsLabel: string;
    reopen: string;
    placeholder: string;
    placeholderFollowUp: string;
    limitTitle: string;
    limitBody: string;
    infoLimit: string;
    door: {
      guide: (name: string, topic: ChatV5Topic) => { title: string; text: string };
      tarot: (topic: ChatV5Topic) => { title: string; text: string };
      council: (templateName: string) => { title: string; text: string };
      astrology: (hasBirthDate: boolean) => { title: string; text: string };
    };
  };
};

const topicWord = (language: Language, topic: ChatV5Topic) =>
  language === "vi"
    ? topic === "love" ? "chuyện tình cảm" : topic === "career" ? "công việc" : "điều bạn đang nghĩ"
    : topic === "love" ? "love" : topic === "career" ? "work" : "what is on your mind";

const topicTitle = (language: Language, topic: ChatV5Topic) =>
  language === "vi"
    ? topic === "love" ? "tình cảm" : topic === "career" ? "công việc" : "bản thân"
    : topic === "love" ? "love" : topic === "career" ? "work" : "yourself";

const vi: ChatV5Copy = {
  menu: {
    open: "Thêm tùy chọn",
    history: "Lịch sử trò chuyện",
    historyTitle: "Tiếp tục cuộc trò chuyện",
    emptyHistory: "Chưa có cuộc trò chuyện cũ ở đây.",
    saveToJournal: "Lưu vào Nhật ký",
    report: "Báo cáo nội dung",
    back: "Quay lại"
  },
  info: {
    title: "Giới thiệu AI & giới hạn",
    close: "Đã hiểu",
    limitShared: "Mỗi ngày có một số lượt trò chuyện với AI; người dẫn và Oracle dùng chung số lượt này. Lượt mới mở lại vào ngày mai.",
    limitCouncil: "Hội đồng mở 1 lần mỗi ngày, kèm vài câu hỏi tiếp trong cùng cuộc. Lượt mới mở lại vào ngày mai.",
    notReal: "Người dẫn, Hội đồng và Oracle là AI, không phải người thật hay chuyên gia. AI có thể trả lời chưa đúng hoặc chưa phù hợp, và không thể biết chắc điều sẽ xảy ra. Câu trả lời không thay thế bác sĩ, luật sư hay chuyên gia."
  },
  actions: { save: "Lưu", saved: "Đã lưu", share: "Chia sẻ" },
  toast: { saved: "Đã lưu vào Nhật ký", view: "Xem" },
  share: { footerGuide: "Nilaza", footerCouncil: "Hội đồng Nilaza", footerOracle: "Nilaza Oracle" },
  council: {
    subtitleOpen: "AI mô phỏng · 1 lượt mỗi ngày",
    subtitleDone: "AI mô phỏng · hết lượt hôm nay",
    limitTitle: "Hôm nay bạn đã dùng 1 lượt Hội đồng.",
    limitBody: "Lượt Hội đồng mới mở lại vào ngày mai. Nếu hôm nay bạn còn lượt trò chuyện, bạn có thể nói chuyện với một người dẫn.",
    limitAction: "Mở danh sách người dẫn",
    synthesisLabel: "Tổng hợp của Hội đồng",
    openAll: "Mở tất cả",
    readMore: "Đọc thêm",
    you: "Bạn"
  },
  oracle: {
    title: "Nilaza Oracle",
    subtitle: "Trợ lý AI của Nilaza",
    name: "Oracle",
    intro: "Mình là Oracle, trợ lý AI của Nilaza. Mình không đoán tương lai; mình giúp bạn tìm đúng chỗ trong app: người dẫn, Tarot, Chiêm tinh, Hội đồng, Nhật ký.",
    capabilitiesLabel: "Mình giúp được",
    capabilities: [
      "Gợi ý người dẫn hợp với điều bạn đang nghĩ",
      "Giải thích Nilaza có gì và dùng thế nào",
      "Mở Tarot, Chiêm tinh hay Hội đồng phù hợp với chủ đề của bạn",
      "Giúp bạn lưu điều quan trọng vào Nhật ký"
    ],
    startersLabel: "Thử hỏi",
    starters: ["Nilaza có gì cho mình?", "Mình đang rối, nên bắt đầu từ đâu?", "Người dẫn nào hợp với mình?"],
    startersHint: "Chạm vào một câu là gửi ngay.",
    doorsLabel: "Mình có thể mở giúp bạn",
    reopen: "Mở lại",
    placeholder: "Nói với Oracle…",
    placeholderFollowUp: "Nhắn tiếp cho Oracle…",
    limitTitle: "Lượt trò chuyện với AI hôm nay đã hết.",
    limitBody: "Lượt mới mở lại vào ngày mai. Bạn vẫn có thể xem lại các gợi ý Oracle đã mở, rút bài Tarot và viết Nhật ký. Nếu bạn đang gặp nguy hiểm, hãy gọi 115 ngay.",
    infoLimit: "Oracle dùng chung lượt trò chuyện hằng ngày với người dẫn.",
    door: {
      guide: (name, topic) => ({
        title: `Hỏi ${name}`,
        text: `Trò chuyện về ${topicWord("vi", topic)}. Mình gửi kèm một tóm tắt ngắn; bạn xem lại được ở đầu phòng chat.`
      }),
      tarot: (topic) => ({
        title: `Rút bài Tarot về ${topicTitle("vi", topic)}`,
        text: "Mở Tarot ở bước chọn trải bài. Bạn tự chọn lá."
      }),
      council: (templateName) => ({
        title: `Hội đồng «${templateName}»`,
        text: "3 góc nhìn · dùng 1 lượt Hội đồng hôm nay, kèm vài câu hỏi tiếp. Mình điền sẵn câu hỏi; chỉ tính lượt khi bạn bấm gửi."
      }),
      astrology: (hasBirthDate) => ({
        title: "Mở Chiêm tinh",
        text: hasBirthDate
          ? "Mở Chiêm tinh với chủ đề này. Ngày sinh chỉ dùng trong màn Chiêm tinh, không gửi cho Oracle."
          : "Cần ngày sinh của bạn. Bạn nhập ở màn Chiêm tinh; ngày sinh không được gửi vào cuộc trò chuyện với Oracle."
      }),
    }
  }
};

const en: ChatV5Copy = {
  menu: {
    open: "More options",
    history: "Chat history",
    historyTitle: "Continue a chat",
    emptyHistory: "No earlier chat here yet.",
    saveToJournal: "Save to Journal",
    report: "Report content",
    back: "Back"
  },
  info: {
    title: "About the AI & limits",
    close: "Got it",
    limitShared: "Each day there is a set number of AI chat turns; guides and Oracle share them. New turns open tomorrow.",
    limitCouncil: "The Council opens once a day, with a few follow-up questions in the same session. A new one opens tomorrow.",
    notReal: "Guides, the Council and Oracle are AI, not real people or experts. The AI can be wrong or unsuitable, and cannot know what will happen. Its answers do not replace a doctor, lawyer or other professional."
  },
  actions: { save: "Save", saved: "Saved", share: "Share" },
  toast: { saved: "Saved to Journal", view: "View" },
  share: { footerGuide: "Nilaza", footerCouncil: "Nilaza Council", footerOracle: "Nilaza Oracle" },
  council: {
    subtitleOpen: "AI simulation · 1 turn a day",
    subtitleDone: "AI simulation · no turns left today",
    limitTitle: "You used today's Council turn.",
    limitBody: "A new Council turn opens tomorrow. If you still have chat turns today, you can talk with a guide.",
    limitAction: "Open the guide list",
    synthesisLabel: "Council summary",
    openAll: "Open all",
    readMore: "Read more",
    you: "You"
  },
  oracle: {
    title: "Nilaza Oracle",
    subtitle: "Nilaza's AI assistant",
    name: "Oracle",
    intro: "I'm Oracle, Nilaza's AI assistant. I don't predict the future; I help you find the right place in the app: guides, Tarot, Astrology, Council, Journal.",
    capabilitiesLabel: "I can help with",
    capabilities: [
      "Suggest a guide that fits what you are thinking about",
      "Explain what Nilaza has and how to use it",
      "Open the Tarot, Astrology or Council that fits your topic",
      "Help you save what matters to your Journal"
    ],
    startersLabel: "Try asking",
    starters: ["What does Nilaza have for me?", "I feel lost. Where do I start?", "Which guide suits me?"],
    startersHint: "Tapping a question sends it right away.",
    doorsLabel: "I can open this for you",
    reopen: "Open again",
    placeholder: "Talk to Oracle…",
    placeholderFollowUp: "Message Oracle…",
    limitTitle: "Today's AI chat turns are used up.",
    limitBody: "New turns open tomorrow. You can still look back at the suggestions Oracle already opened, draw Tarot cards and write in your Journal. If you are in danger, call 115 now.",
    infoLimit: "Oracle shares the daily chat turns with the guides.",
    door: {
      guide: (name, topic) => ({
        title: `Ask ${name}`,
        text: `Talk about ${topicWord("en", topic)}. I send a short summary along; you can read it again at the top of the chat.`
      }),
      tarot: (topic) => ({
        title: `Draw Tarot cards about ${topicTitle("en", topic)}`,
        text: "Opens Tarot at the spread step. You choose the cards."
      }),
      council: (templateName) => ({
        title: `Council «${templateName}»`,
        text: "3 perspectives · uses 1 Council turn today, with a few follow-up questions. Your question is filled in; a turn is only used when you press send."
      }),
      astrology: (hasBirthDate) => ({
        title: "Open Astrology",
        text: hasBirthDate
          ? "Opens Astrology with this topic. Your birth date is only used on the Astrology screen, not sent to Oracle."
          : "Needs your birth date. You enter it on the Astrology screen; it is not sent into your chat with Oracle."
      }),
    }
  }
};

export function chatV5Copy(language: Language): ChatV5Copy {
  return language === "vi" ? vi : en;
}
