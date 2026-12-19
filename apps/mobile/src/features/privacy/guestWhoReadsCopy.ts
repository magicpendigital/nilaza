import type { Language } from "../../types";

/**
 * «Ai đọc được chuyện bạn kể» for guests (C4 frame Pri-V2-35, shown from the «Xem thử Nilaza» top bar), byte-identical to
 * docs/design/ux-analysis/customer-privacy-c4-guest-2026-12-19.copy.json. Keys follow that file.
 * Do not edit a string here without editing the copy file through content review;
 * __tests__/guestWhoReadsCopy.test.ts compares every string against it.
 *
 * The page makes no claim about platform technical logs or analytics of guest requests: only what the copy file says.
 */
export type GuestWhoReadsLanguage = "vi" | "en";

export const guestWhoReadsLanguage = (language: Language): GuestWhoReadsLanguage => (language === "vi" ? "vi" : "en");

export type GuestWhoReadsKey =
  | "c4.title"
  | "c4.kicker"
  | "c4.heading"
  | "c4.v2.summary"
  | "c4.v2.can.title"
  | "c4.v2.can.body"
  | "c4.ai.title"
  | "c4.v2.ai.body"
  | "c4.v2.draw.title"
  | "c4.v2.draw.body"
  | "c4.v2.where.title"
  | "c4.v2.where.body"
  | "c4.delete.title"
  | "c4.v2.delete.body"
  | "c4.help.title"
  | "c4.help.body"
  | "c4.link.createAccount";

export const guestWhoReadsCopy: Record<GuestWhoReadsLanguage, Record<GuestWhoReadsKey, string>> = {
  vi: {
    "c4.title": "Ai đọc được chuyện bạn kể",
    "c4.kicker": "Riêng tư",
    "c4.heading": "Ai đọc được chuyện bạn kể?",
    "c4.v2.summary": "Bạn đang xem Nilaza không cần tài khoản. Ở chế độ này, Nilaza không có Nhật ký hay cuộc trò chuyện nào của bạn, và không đưa gì cho AI.",
    "c4.v2.can.title": "Bạn làm được gì khi chưa có tài khoản?",
    "c4.v2.can.body": "Xem thư viện 78 lá bài, đọc về 12 cung và rút một lá để xem hình, tên và chiều của lá. Ý nghĩa của bài đọc, Nhật ký và trò chuyện với Người dẫn cần có tài khoản.",
    "c4.ai.title": "AI có đọc không?",
    "c4.v2.ai.body": "Không. Khi chưa có tài khoản, Nilaza không đưa gì cho AI. AI chỉ đọc sau khi bạn đăng nhập, ở các tính năng dùng AI, như nhắn cho một Người dẫn.",
    "c4.v2.draw.title": "Rút bài thì máy chủ biết gì?",
    "c4.v2.draw.body": "Khi bạn rút một lá, ứng dụng gửi cho máy chủ một mã ngẫu nhiên của lần cài đặt này (không phải tên, email hay mã tài khoản) cùng kiểu trải bài (một lá) và chủ đề chung. Máy chủ tự tính ngày hôm nay theo giờ Việt Nam, tính ra lá bài và trả lời, không lưu lá bài hay mã này vào cơ sở dữ liệu. Khi rút thành công, lá bài được giữ trên điện thoại này trong ngày. Nếu hôm nay bạn đăng nhập và mở tiếp lá bài này, và tài khoản chưa rút lá nào cùng kiểu trong ngày, lá này trở thành lần rút đầu tiên của tài khoản.",
    "c4.v2.where.title": "Chuyện bạn kể nằm ở đâu?",
    "c4.v2.where.body": "Ở chế độ khách, Nilaza chưa có Nhật ký hay cuộc trò chuyện nào của bạn. Lá bài bạn rút hôm nay và mã ngẫu nhiên của lần cài đặt này nằm trên điện thoại này.",
    "c4.delete.title": "Làm sao để xóa?",
    "c4.v2.delete.body": "Không có Nhật ký hay cuộc trò chuyện nào để xóa. Mã ngẫu nhiên và lá bài hôm nay nằm trên điện thoại này, và mất khi bạn gỡ ứng dụng hoặc xóa dữ liệu ứng dụng trong Cài đặt của Android.",
    "c4.help.title": "Khi cần giúp ngay",
    "c4.help.body": "Nếu bạn hoặc ai đó đang gặp nguy hiểm ngay lúc này, hãy gọi 115.",
    "c4.link.createAccount": "Tạo tài khoản",
  },
  en: {
    "c4.title": "Who can read what you tell Nilaza",
    "c4.kicker": "Privacy",
    "c4.heading": "Who can read what you tell Nilaza?",
    "c4.v2.summary": "You are exploring Nilaza without an account. In this mode Nilaza has no Journal or conversation of yours, and sends nothing to the AI.",
    "c4.v2.can.title": "What can you do without an account?",
    "c4.v2.can.body": "Browse the library of 78 cards, read about the 12 signs and draw one card to see its picture, name and orientation. The meaning of a reading, the Journal and talking with a Guide need an account.",
    "c4.ai.title": "Does the AI read it?",
    "c4.v2.ai.body": "No. Without an account, Nilaza sends nothing to the AI. The AI reads only after you sign in, in features that use AI, such as messaging a Guide.",
    "c4.v2.draw.title": "What does the server know when you draw a card?",
    "c4.v2.draw.body": "When you draw a card, the app sends the server a random code for this installation (not a name, email or account ID), together with the type of spread (one card) and a general topic. The server works out today’s date in Vietnam itself, calculates the card and replies; it does not save the card or this code in its database. When the draw succeeds, the card is kept on this phone for the day. If you sign in today and open this card again, and your account has not yet made the same kind of draw today, this card becomes your account’s first draw of the day.",
    "c4.v2.where.title": "Where is what you tell Nilaza kept?",
    "c4.v2.where.body": "In guest mode, Nilaza has no Journal or conversation of yours. The card you draw today and the random code of this installation are on this phone.",
    "c4.delete.title": "How do I delete?",
    "c4.v2.delete.body": "There is no Journal or conversation to delete. The random code and today’s card are on this phone, and they are lost when you uninstall the app or clear the app’s data in Android settings.",
    "c4.help.title": "When you need help right now",
    "c4.help.body": "If you or someone else is in danger right now, call 115.",
    "c4.link.createAccount": "Create account",
  },
};
