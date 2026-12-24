import type { Language } from "../../types";

/**
 * Copy for the shared chat-room frame «Phòng chat v5» (Lô 1, Lô 1.2). Every string here is NEW and goes through
 * nilaza-content-review (records: docs/content-reviews/chat-v5-lo1-2026-12-18.json and
 * chat-v5-lo12-cv1-5-2026-12-19.json) before it is shown.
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
    /**
     * S30 (Owner 21/12/2026): two short paragraphs for the ⓘ sheet of every AI room, shown only when the message really
     * goes to AI. Wording chosen by the Owner and reviewed in docs/content-reviews/s30-info-sheet-2026-12-21.json; the
     * provider names are fixed text on purpose (not {providerList}). Do not add claims about storage, deletion or privacy.
     */
    aiReadsA: string;
    aiReadsB: string;
    /** Label of the link row to the privacy page, shared by the Council and the guide chat (Oracle keeps oracle.infoPrivacyLink). */
    privacyLink: string;
  };
  actions: { save: string; saved: string; share: string };
  smallStepTitle: string;
  toast: { saved: string; view: string };
  share: { footerGuide: string; footerCouncil: string };
  council: {
    subtitleOpen: string;
    /** Follow-up turns left today, as counted by the server; never a fixed number. */
    subtitleLeft: (turns: number) => string;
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
    /** Says a tapped starter only fills the message box (CV4). */
    startersHint: string;
    doorsLabel: string;
    reopen: string;
    placeholder: string;
    placeholderFollowUp: string;
    limitTitle: string;
    limitBody: string;
    infoLimit: string;
    /** Link row in the ⓘ sheet to the privacy page «Ai đọc được chuyện bạn kể» (CV5), and the line a guest sees instead. */
    infoPrivacyLink: string;
    infoPrivacyGuest: string;
    /** Chip on the guide door: the guide is an AI (CV2). */
    aiBadge: string;
    /**
     * One door says what opens (title, text) and what it uses (price, CV3): «{kích hoạt} · {mức dùng}».
     * No number of turns is printed (Admin can change it), no Nil, no countdown, no discount.
     * The guide door adds a reason line (CV2): the topic is named only when the guide really fits it.
     */
    door: {
      guide: (name: string, reason?: "love" | "career") => { title: string; a11yTitle: string; reason: string; text: string; price: string };
      tarot: (topic: ChatV5Topic) => { title: string; text: string; price: string };
      council: (templateName: string) => { title: string; text: string; price: string };
      astrology: (hasBirthDate: boolean) => { title: string; text: string; price: string };
      /** «Xem danh sách người dẫn»: opens the Guides page, nothing is sent and no turn is used (Bản 4). */
      guideList: { title: string; text: string; price: string };
    };
  };
};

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
    notReal: "Người dẫn, Hội đồng và Oracle là AI, không phải người thật hay chuyên gia. AI có thể trả lời chưa đúng hoặc chưa phù hợp, và không thể biết chắc điều sẽ xảy ra. Câu trả lời không thay thế bác sĩ, luật sư hay chuyên gia.",
    aiReadsA: "AI có đọc không? Có, để trả lời bạn. Tin nhắn của bạn đi qua máy chủ Nilaza tới một nhà cung cấp AI rồi tới mô hình viết câu trả lời.",
    aiReadsB: "Nilaza dùng nhiều nhà cung cấp, hiện có Anthropic, Google (Gemini), OpenAI và một số bên khác; danh sách có thể thay đổi.",
    privacyLink: "Ai đọc được chuyện bạn kể"
  },
  actions: { save: "Lưu", saved: "Đã lưu", share: "Chia sẻ" },
  smallStepTitle: "Một bước nhỏ, nếu bạn muốn",
  toast: { saved: "Đã lưu vào Nhật ký", view: "Xem" },
  share: { footerGuide: "Nilaza", footerCouncil: "Hội đồng Nilaza" },
  council: {
    subtitleOpen: "AI mô phỏng",
    subtitleLeft: (turns) => `AI mô phỏng · còn ${turns} lượt hỏi tiếp hôm nay`,
    subtitleDone: "AI mô phỏng · hết lượt hôm nay",
    limitTitle: "Hôm nay bạn đã dùng 1 lượt Hội đồng.",
    limitBody: "Lượt mới mở lại vào ngày mai. Bạn vẫn có thể trò chuyện với một người dẫn.",
    limitAction: "Trò chuyện với một người dẫn",
    synthesisLabel: "Tổng hợp của Hội đồng",
    openAll: "Mở tất cả",
    readMore: "Đọc thêm",
    you: "Bạn"
  },
  oracle: {
    title: "Nilaza Oracle",
    subtitle: "Trợ lý AI của Nilaza",
    name: "Oracle",
    intro: "Mình là Oracle, trợ lý AI của Nilaza. Mình giúp bạn tìm đúng chỗ trong app: người dẫn, Tarot, Chiêm tinh, Hội đồng, Nhật ký.",
    capabilitiesLabel: "Mình giúp được",
    capabilities: [
      "Gợi ý người dẫn hợp với điều bạn đang nghĩ",
      "Giải thích Nilaza có gì và dùng thế nào",
      "Mở đúng Tarot, Chiêm tinh hay Hội đồng cho chủ đề của bạn",
      "Lưu điều quan trọng vào Nhật ký"
    ],
    startersLabel: "Thử hỏi",
    starters: ["Nilaza có gì cho mình?", "Mình đang rối, nên bắt đầu từ đâu?", "Người dẫn nào hợp với mình?"],
    startersHint: "Chạm một câu để điền sẵn vào ô nhập. Bạn sửa được, rồi bấm gửi khi sẵn sàng.",
    doorsLabel: "Mình có thể mở giúp bạn",
    reopen: "Mở lại",
    placeholder: "Nói với Oracle…",
    placeholderFollowUp: "Nhắn tiếp cho Oracle…",
    limitTitle: "Lượt trò chuyện với AI hôm nay đã hết.",
    limitBody: "Lượt mới mở lại vào ngày mai. Bạn vẫn có thể xem lại các gợi ý Oracle đã mở, rút bài Tarot và viết Nhật ký. Nếu bạn đang gặp nguy hiểm, hãy gọi 115 ngay.",
    infoLimit: "Oracle dùng chung lượt trò chuyện hằng ngày với người dẫn.",
    infoPrivacyLink: "Ai đọc được chuyện bạn kể",
    infoPrivacyGuest: "Đăng nhập để xem trang «Ai đọc được chuyện bạn kể».",
    aiBadge: "AI",
    door: {
      guide: (name, reason) => ({
        title: `Hỏi ${name}`,
        a11yTitle: `Hỏi ${name}, người dẫn AI`,
        reason: reason === "love"
          ? `Mình gợi ý ${name} vì bạn vừa nhắc đến chuyện tình cảm.`
          : reason === "career"
            ? `Mình gợi ý ${name} vì bạn vừa nhắc đến chuyện công việc.`
            : "Đây là một gợi ý để bạn thử; bạn đổi người dẫn lúc nào cũng được.",
        text: `Nếu bạn mở, ${name} (AI) nhận một bản tóm tắt ngắn để hiểu bối cảnh; bạn xem lại được ở đầu cuộc trò chuyện.`,
        price: "Mỗi tin bạn gửi · dùng lượt trò chuyện hằng ngày"
      }),
      tarot: (topic) => ({
        title: `Rút bài Tarot về ${topicTitle("vi", topic)}`,
        text: "Mở Tarot ở bước chọn trải bài. Bạn tự chọn lá.",
        price: "Rút bài không tốn lượt · giải thích AI sâu có lượt riêng mỗi ngày"
      }),
      council: (templateName) => ({
        title: `Hội đồng «${templateName}»`,
        text: "Nhiều góc nhìn. Mình điền sẵn câu hỏi; chỉ tính lượt khi bạn bấm gửi.",
        price: "Khi bạn gửi · 1 lượt Hội đồng, không trừ lượt trò chuyện"
      }),
      astrology: (hasBirthDate) => ({
        title: "Mở Chiêm tinh",
        text: hasBirthDate
          ? "Mở Chiêm tinh với chủ đề này. Ngày sinh chỉ dùng trong màn Chiêm tinh, không gửi cho Oracle."
          : "Cần ngày sinh của bạn. Bạn nhập ở màn Chiêm tinh; ngày sinh không được gửi vào cuộc trò chuyện với Oracle.",
        price: "Xem lá số không tốn lượt · giải thích AI có lượt riêng mỗi ngày"
      }),
      guideList: {
        title: "Xem danh sách người dẫn",
        text: "Mở trang Người dẫn để chọn người hợp với bạn.",
        price: "Chỉ xem · không tốn lượt"
      },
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
    notReal: "Guides, the Council and Oracle are AI, not real people or experts. The AI can be wrong or unsuitable, and cannot know what will happen. Its answers do not replace a doctor, lawyer or other professional.",
    aiReadsA: "Does the AI read it? Yes, to reply to you. Your message goes through the Nilaza server to an AI provider, then to the model that writes the reply.",
    aiReadsB: "Nilaza uses several providers, currently including Anthropic, Google (Gemini), OpenAI and others; the list can change.",
    privacyLink: "Who can read what you tell Nilaza"
  },
  actions: { save: "Save", saved: "Saved", share: "Share" },
  smallStepTitle: "One small step, if you like",
  toast: { saved: "Saved to Journal", view: "View" },
  share: { footerGuide: "Nilaza", footerCouncil: "Nilaza Council" },
  council: {
    subtitleOpen: "AI simulation",
    subtitleLeft: (turns) => `AI simulation · ${turns} follow-up ${turns === 1 ? "turn" : "turns"} left today`,
    subtitleDone: "AI simulation · no turns left today",
    limitTitle: "You used today's Council turn.",
    limitBody: "A new turn opens tomorrow. You can still talk with a guide.",
    limitAction: "Talk with a guide",
    synthesisLabel: "Council summary",
    openAll: "Open all",
    readMore: "Read more",
    you: "You"
  },
  oracle: {
    title: "Nilaza Oracle",
    subtitle: "Nilaza's AI assistant",
    name: "Oracle",
    intro: "I'm Oracle, Nilaza's AI assistant. I help you find the right place in the app: guides, Tarot, Astrology, Council, Journal.",
    capabilitiesLabel: "I can help with",
    capabilities: [
      "Suggest a guide that fits what you are thinking about",
      "Explain what Nilaza has and how to use it",
      "Open the right Tarot, Astrology or Council for your topic",
      "Save what matters to your Journal"
    ],
    startersLabel: "Try asking",
    starters: ["What does Nilaza have for me?", "I feel lost. Where do I start?", "Which guide suits me?"],
    startersHint: "Tap a question to fill it into the message box. You can edit it, then press send when you are ready.",
    doorsLabel: "I can open this for you",
    reopen: "Open again",
    placeholder: "Talk to Oracle…",
    placeholderFollowUp: "Message Oracle…",
    limitTitle: "Today's AI chat turns are used up.",
    limitBody: "New turns open tomorrow. You can still look back at the suggestions Oracle already opened, draw Tarot cards and write in your Journal. If you are in danger, call 115 now.",
    infoLimit: "Oracle shares the daily chat turns with the guides.",
    infoPrivacyLink: "Who can read what you tell Nilaza",
    infoPrivacyGuest: "Sign in to see the page «Who can read what you tell Nilaza».",
    aiBadge: "AI",
    door: {
      guide: (name, reason) => ({
        title: `Ask ${name}`,
        a11yTitle: `Ask ${name}, an AI guide`,
        reason: reason === "love"
          ? `I suggest ${name} because you just mentioned love.`
          : reason === "career"
            ? `I suggest ${name} because you just mentioned work.`
            : "This is only a suggestion to try; you can switch guides any time.",
        text: `If you open it, ${name} (AI) gets a short summary to understand the context; you can read it again at the top of the chat.`,
        price: "Each message you send · uses your daily chat turns"
      }),
      tarot: (topic) => ({
        title: `Draw Tarot cards about ${topicTitle("en", topic)}`,
        text: "Opens Tarot at the spread step. You choose the cards.",
        price: "Drawing cards uses no turns · the deep AI explanation has its own daily turn"
      }),
      council: (templateName) => ({
        title: `Council «${templateName}»`,
        text: "Several perspectives. Your question is filled in; a turn is only used when you press send.",
        price: "When you send · 1 Council turn, not taken from your chat turns"
      }),
      astrology: (hasBirthDate) => ({
        title: "Open Astrology",
        text: hasBirthDate
          ? "Opens Astrology with this topic. Your birth date is only used on the Astrology screen, not sent to Oracle."
          : "Needs your birth date. You enter it on the Astrology screen; it is not sent into your chat with Oracle.",
        price: "Viewing your chart uses no turns · the AI explanation has its own daily turn"
      }),
      guideList: {
        title: "See the guide list",
        text: "Opens the Guides page so you can pick the one that suits you.",
        price: "View only · uses no turns"
      },
    }
  }
};

export function chatV5Copy(language: Language): ChatV5Copy {
  return language === "vi" ? vi : en;
}
