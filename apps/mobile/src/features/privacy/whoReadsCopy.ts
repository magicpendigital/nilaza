import providerDisclosure from "../../../../../packages/agent-config/ai-provider-disclosure.json";
import type { Language } from "../../types";

/**
 * «Ai đọc được chuyện bạn kể» (C4, trimmed version for signed-in users), byte-identical to
 * docs/design/ux-analysis/customer-privacy-c4-trimmed-2026-12-18.copy.json. Keys follow that file.
 * Do not edit a string here without editing the copy file through content review;
 * __tests__/whoReadsCopy.test.ts compares every string against it.
 *
 * The three archive strings of the approved 17/12 copy (c4.keep.archive.body, c4.keep.notices.body,
 * c4.link.archived) are left out on purpose: they describe server-side archiving of guide chats, which does
 * not exist. c4.keep.nodelete.body covers what the device does delete (Oracle «Đã lưu trữ», 40/20 limits).
 * {providerList} comes from packages/agent-config/ai-provider-disclosure.json; {supportEmail} from the build
 * configuration (never written in the repo). Without a support email the fallback c4.delete.server.noEmail is used.
 */
export type WhoReadsLanguage = "vi" | "en";

export const whoReadsLanguage = (language: Language): WhoReadsLanguage => (language === "vi" ? "vi" : "en");

export type WhoReadsKey =
  | "c4.title" | "c4.kicker" | "c4.heading" | "c4.v1.summary"
  | "c4.v1.seen.title" | "c4.v1.seen.body"
  | "c4.team.title" | "c4.tag.pending" | "c4.team.body"
  | "c4.ai.title" | "c4.ai.body"
  | "c4.sent.title" | "c4.sent.lead"
  | "c4.sent.item.messages" | "c4.sent.item.profile" | "c4.sent.item.time" | "c4.sent.item.handoff"
  | "c4.sent.notSent" | "c4.sent.other" | "c4.suggest.body" | "c4.carry.body"
  | "c4.retain.title" | "c4.retain.body"
  | "c4.notebook.title" | "c4.tag.soon" | "c4.notebook.body"
  | "c4.council.title" | "c4.council.body"
  | "c4.where.title"
  | "c4.where.profile.label" | "c4.where.profile.body" | "c4.chip.both"
  | "c4.where.journal.label" | "c4.where.journal.body"
  | "c4.where.oracle.label" | "c4.where.oracle.body" | "c4.chip.device"
  | "c4.where.chat.label" | "c4.where.chat.body"
  | "c4.where.ai.label" | "c4.where.ai.body" | "c4.chip.server"
  | "c4.where.numerology.label" | "c4.where.numerology.body"
  | "c4.where.notebook.label" | "c4.where.notebook.body"
  | "c4.where.backup.label" | "c4.where.backup.body"
  | "c4.keep.title" | "c4.keep.nodelete.body"
  | "c4.delete.title" | "c4.delete.device.body" | "c4.delete.server.body" | "c4.delete.server.noEmail"
  | "c4.delete.after.body" | "c4.delete.backup.body"
  | "c4.help.title" | "c4.help.body";

export const whoReadsCopy: Record<WhoReadsLanguage, Record<WhoReadsKey, string>> = {
  vi: {
    "c4.title": "Ai đọc được chuyện bạn kể",
    "c4.kicker": "Riêng tư",
    "c4.heading": "Ai đọc được chuyện bạn kể?",
    "c4.v1.summary": "Trong ứng dụng, chỉ tài khoản của bạn xem được chuyện bạn kể. AI đọc tin nhắn của bạn để trả lời, và có vài điều Nilaza chưa xác nhận. Trang này nói rõ từng điều.",
    "c4.v1.seen.title": "Ai xem được trong ứng dụng?",
    "c4.v1.seen.body": "Chỉ bạn, khi bạn đăng nhập. Người dùng khác không thấy gì của bạn.",
    "c4.team.title": "Đội Nilaza có đọc không?",
    "c4.tag.pending": "Chờ xác nhận",
    "c4.team.body": "Nilaza chưa xác nhận điều này: có ai trong đội mở được nội dung của bạn hay không, khi nào, và mỗi lần mở được ghi lại ra sao. Nếu có điều bạn muốn giữ riêng, hãy cân nhắc trước khi gửi.",
    "c4.ai.title": "AI có đọc không?",
    "c4.ai.body": "Có, để trả lời bạn. Khi bạn nhắn cho Oracle hoặc một Người dẫn, tin nhắn đi qua máy chủ Nilaza tới một nhà cung cấp AI rồi tới mô hình viết câu trả lời. Nhà cung cấp này do Nilaza chọn và có thể đổi theo thời gian. Khi bên đó gặp lỗi, Nilaza có thể chuyển sang một nhà cung cấp khác, qua OpenRouter (một dịch vụ trung gian). Các tính năng AI khác như Tarot, chiêm tinh, thần số học cũng đi theo cách tương tự. Nilaza đã cấu hình nhiều nhà cung cấp, hiện gồm {providerList}; không phải bên nào trong danh sách cũng nhận tin nhắn của bạn, và danh sách có thể thay đổi.",
    "c4.sent.title": "Nilaza gửi gì cho AI?",
    "c4.sent.lead": "Mỗi lần bạn nhắn cho Oracle hoặc một Người dẫn, Nilaza gửi:",
    "c4.sent.item.messages": "tin nhắn của bạn và vài lượt gần nhất của cuộc trò chuyện đó, để Người dẫn theo được mạch chuyện;",
    "c4.sent.item.profile": "tên gọi, mục tiêu và giọng trò chuyện bạn đã chọn trong hồ sơ;",
    "c4.sent.item.time": "ngày giờ hiện tại theo giờ Việt Nam;",
    "c4.sent.item.handoff": "nếu bạn bấm hỏi tiếp từ một nội dung trong ứng dụng, như bài Tarot, Chiêm tinh, thông điệp hôm nay hay trích dẫn: câu hỏi lúc đó, các lá bài hoặc vị trí chính và phần tóm tắt của nội dung đó.",
    "c4.sent.notSent": "Nilaza không gửi ngày sinh, giờ sinh và nơi sinh của bạn trong trò chuyện, và không gửi nội dung Nhật ký cho AI.",
    "c4.sent.other": "Thông điệp hôm nay dùng tên gọi, mục tiêu, giọng trò chuyện và nhãn tâm trạng của mục Nhật ký mới nhất trong 24 giờ, chỉ nhãn, không có tiêu đề hay chữ bạn viết.\n\nCác bước AI trong Tarot (bài đọc, ghi chú, gợi ý cách đọc) gửi câu hỏi của bạn và các lá bài rút được. Bài đọc Chiêm tinh bằng AI gửi các vị trí đã tính sẵn và câu hỏi bạn nhập (nếu có); Bản đồ số bằng AI gửi các con số đã tính sẵn. Hai bài đọc này không gửi ngày, giờ hay nơi sinh bạn đã nhập trong hồ sơ.",
    "c4.suggest.body": "Nếu «Gợi ý người dẫn và hội đồng» đang bật (mặc định là bật), Nilaza dùng AI đọc vài tin nhắn gần nhất của bạn để chọn gợi ý. Bạn tắt được ở Tôi → Cá nhân hóa → Gợi ý người dẫn và hội đồng.",
    "c4.carry.body": "Khi bạn mở cuộc trò chuyện mới từ một gợi ý và để ô «Mang theo tin nhắn vừa rồi và bản tóm tắt cuộc trò chuyện trước» được chọn, Nilaza dùng AI đọc các lượt gần nhất của cuộc trước (tối đa 8 lượt) để viết một bản tóm tắt ngắn. Nếu chưa kịp, Nilaza gửi tối đa 3 tin gần nhất.",
    "c4.retain.title": "Nhà cung cấp AI có giữ tin nhắn của bạn không?",
    "c4.retain.body": "Tin nhắn trò chuyện được máy chủ Nilaza gửi tới nhà cung cấp AI chính hoặc, khi chuyển sang nhà cung cấp khác, qua OpenRouter. Với OpenRouter, Nilaza yêu cầu chỉ dùng nơi chạy mô hình tuyên bố không lưu và không thu thập dữ liệu; với đường gửi tới nhà cung cấp chính, Nilaza không gửi yêu cầu tương tự. Mỗi nhà cung cấp giữ gì, trong bao lâu và có dùng để huấn luyện mô hình hay không là do điều khoản của họ, và Nilaza chưa xác nhận được những điều này.",
    "c4.notebook.title": "Sổ ghi nhớ có được gửi cho AI không?",
    "c4.tag.soon": "Sắp ra mắt",
    "c4.notebook.body": "Sổ ghi nhớ chưa mở. Khi mở, các dòng trong Sổ sẽ được đưa cho AI để Người dẫn nhớ bạn. Nilaza sẽ ghi rõ trước khi mở.",
    "c4.council.title": "Hội đồng có gửi cho AI không?",
    "c4.council.body": "Có. Câu hỏi của bạn và các lượt gần nhất của cuộc Hội đồng được gửi cho AI để các Người dẫn trong Hội đồng cùng trả lời, kèm mục tiêu và giọng trò chuyện của bạn. Cách xử lý như phần trên.",
    "c4.where.title": "Dữ liệu của bạn nằm ở đâu",
    "c4.where.profile.label": "Hồ sơ của bạn",
    "c4.where.profile.body": "Tên gọi, mục tiêu và thông tin ngày, giờ, nơi sinh bạn nhập được lưu trên điện thoại và đồng bộ lên máy chủ khi bạn đăng nhập.",
    "c4.chip.both": "Máy này và máy chủ",
    "c4.where.journal.label": "Nhật ký",
    "c4.where.journal.body": "Lưu trên máy này. Khi bạn đăng nhập và có mạng, Nhật ký cũng được đồng bộ lên máy chủ.",
    "c4.where.oracle.label": "Trò chuyện với Oracle",
    "c4.where.oracle.body": "Chỉ lưu trên máy này; tin nhắn vẫn được gửi cho AI để trả lời.",
    "c4.chip.device": "Máy này",
    "c4.where.chat.label": "Trò chuyện với Người dẫn và Hội đồng",
    "c4.where.chat.body": "Lưu trên máy chủ ở dạng văn bản thường, không được mã hóa riêng cho từng người dùng. Điện thoại cũng giữ một bản.",
    "c4.where.ai.label": "Bài đọc Tarot và Chiêm tinh bằng AI",
    "c4.where.ai.body": "Lưu trên máy chủ. Với Tarot, gồm câu hỏi bạn nhập, các lá bài và lời giải; với Chiêm tinh là bài đọc đã tạo.",
    "c4.chip.server": "Máy chủ",
    "c4.where.numerology.label": "Báo cáo Bản đồ số đã lưu",
    "c4.where.numerology.body": "Chỉ trên điện thoại này.",
    "c4.where.notebook.label": "Sổ ghi nhớ",
    "c4.where.notebook.body": "Sẽ nằm trên máy chủ, cùng chỗ với cuộc trò chuyện.",
    "c4.where.backup.label": "Bản sao lưu của hệ thống",
    "c4.where.backup.body": "Nilaza chưa xác nhận hệ thống có bản sao lưu nào chứa chuyện bạn kể hay không, và giữ trong bao lâu.",
    "c4.keep.title": "Giữ bao lâu?",
    "c4.keep.nodelete.body": "Trên máy này, cuộc trò chuyện Oracle trong «Đã lưu trữ» bị xóa khi đến hạn, vào lúc bạn mở ứng dụng. Mỗi cuộc Oracle chỉ giữ 40 tin gần nhất, và trên máy chỉ giữ 20 phiên Hội đồng gần nhất. Trên máy chủ, hiện Nilaza chưa tự động xóa cuộc trò chuyện nào.",
    "c4.delete.title": "Làm sao để xóa?",
    "c4.delete.device.body": "Trên máy này: vào Tôi → Riêng tư & dữ liệu → «Xuất hoặc xóa dữ liệu trên máy». Xóa Nhật ký ở đó cũng gửi yêu cầu xóa lên tài khoản khi có mạng. Xóa lịch sử trò chuyện ở đó chỉ xóa bản trên máy; bản đã đồng bộ trên máy chủ vẫn còn và có thể hiện lại ở lần đồng bộ sau.",
    "c4.delete.server.body": "Khi đã đăng nhập, bạn xóa được tài khoản ngay trong ứng dụng: vào Tôi → Tài khoản → «Xóa tài khoản». Việc này xóa tài khoản trên máy chủ cùng hồ sơ, Nhật ký, cuộc trò chuyện với Người dẫn và Hội đồng, bài đọc Tarot và Chiêm tinh bằng AI. Nếu cần hỗ trợ, hãy gửi email tới {supportEmail} từ địa chỉ bạn dùng để đăng nhập, để Nilaza biết đúng tài khoản.",
    "c4.delete.server.noEmail": "Khi đã đăng nhập, bạn xóa được tài khoản ngay trong ứng dụng: vào Tôi → Tài khoản → «Xóa tài khoản». Việc này xóa tài khoản trên máy chủ cùng hồ sơ, Nhật ký, cuộc trò chuyện với Người dẫn và Hội đồng, bài đọc Tarot và Chiêm tinh bằng AI.",
    "c4.delete.after.body": "Sau khi xóa, bạn không lấy lại được.",
    "c4.delete.backup.body": "Nilaza chưa xác nhận bản sao lưu của hệ thống hay nhà cung cấp AI còn giữ gì sau khi bạn xóa.",
    "c4.help.title": "Khi cần giúp ngay",
    "c4.help.body": "Nếu bạn hoặc ai đó đang gặp nguy hiểm ngay lúc này, hãy gọi 115.",
  },
  en: {
    "c4.title": "Who can read what you tell Nilaza",
    "c4.kicker": "Privacy",
    "c4.heading": "Who can read what you tell Nilaza?",
    "c4.v1.summary": "In the app, only your account can see what you tell Nilaza. The AI reads your messages to reply to you, and there are a few things Nilaza has not confirmed yet. This page says which, one by one.",
    "c4.v1.seen.title": "Who can see it in the app?",
    "c4.v1.seen.body": "Only you, when you are signed in. Other people using the app cannot see anything of yours.",
    "c4.team.title": "Does the Nilaza team read it?",
    "c4.tag.pending": "Awaiting confirmation",
    "c4.team.body": "Nilaza has not confirmed this yet: whether anyone on the team can open your content, when, and how each time is recorded. If there is something you want to keep private, please think before you send it.",
    "c4.ai.title": "Does the AI read it?",
    "c4.ai.body": "Yes, to reply to you. When you message the Oracle or a Guide, the message goes through the Nilaza server to an AI provider and then to the model that writes the reply. Nilaza chooses this provider and may change it over time. If that provider has a problem, Nilaza may switch to another one, through OpenRouter (an intermediary service). Other AI features such as Tarot, astrology and numerology work in a similar way. Nilaza has set up several providers, currently including {providerList}; not every provider on the list receives your messages, and the list may change.",
    "c4.sent.title": "What does Nilaza send to the AI?",
    "c4.sent.lead": "Each time you message the Oracle or a Guide, Nilaza sends:",
    "c4.sent.item.messages": "your message and the last few turns of that conversation, so the Guide can follow the thread;",
    "c4.sent.item.profile": "the name, goals and conversation tone you chose in your profile;",
    "c4.sent.item.time": "the current date and time in Vietnam;",
    "c4.sent.item.handoff": "if you tap to ask more from something in the app, such as a Tarot or Astrology reading, today’s insight or a quote: the question you asked then, the cards or main placements, and the summary of that content.",
    "c4.sent.notSent": "Nilaza does not send your birth date, time or place in chat, and does not send your Journal text to the AI.",
    "c4.sent.other": "Today’s insight uses your name, goals, conversation tone and the mood label of your newest Journal entry from the last 24 hours: the label only, never the title or what you wrote.\n\nThe AI steps in Tarot (the reading, the note, the suggestion of how to read) send your question and the cards you drew. An AI Astrology reading sends the positions already calculated and the question you typed (if any); an AI Numerology reading sends the numbers already calculated. Neither of these readings sends the birth date, time or place you entered in your profile.",
    "c4.suggest.body": "If “Guide and Council suggestions” is on (it is on by default), Nilaza uses AI to read your last few messages to choose suggestions. You can turn it off in Me → Personalise → Guide and Council suggestions.",
    "c4.carry.body": "When you open a new conversation from a suggestion and leave “Bring your last message and a summary of the previous conversation” ticked, Nilaza uses AI to read the latest turns of the earlier conversation (up to 8 turns) and write a short summary. If it is not ready in time, Nilaza sends at most the last 3 messages.",
    "c4.retain.title": "Do the AI providers keep your messages?",
    "c4.retain.body": "Chat messages are sent by the Nilaza server to the main AI provider or, if Nilaza switches to another provider, through OpenRouter. For OpenRouter, Nilaza asks to use only model hosts that state they do not store or collect data; for the route to the main provider, Nilaza makes no similar request. What each provider keeps, for how long, and whether it uses messages to train models depends on its own terms, and Nilaza has not confirmed these things yet.",
    "c4.notebook.title": "Is the Memory notebook sent to the AI?",
    "c4.tag.soon": "Coming soon",
    "c4.notebook.body": "The Memory notebook is not open yet. When it opens, its lines will be given to the AI so the Guide can remember you. Nilaza will say so clearly before it opens.",
    "c4.council.title": "Does the Council send it to the AI?",
    "c4.council.body": "Yes. Your question and the latest turns of the Council session are sent to the AI so the Guides in the Council can answer together, along with your goals and conversation tone. It is handled as described above.",
    "c4.where.title": "Where your data is kept",
    "c4.where.profile.label": "Your profile",
    "c4.where.profile.body": "The name, goals and birth date, time and place you enter are saved on your phone and synced to the server when you are signed in.",
    "c4.chip.both": "This device and the server",
    "c4.where.journal.label": "Journal",
    "c4.where.journal.body": "Saved on this device. When you are signed in and online, the Journal is also synced to the server.",
    "c4.where.oracle.label": "Talking with the Oracle",
    "c4.where.oracle.body": "Saved on this device only; your messages are still sent to the AI so it can reply.",
    "c4.chip.device": "This device",
    "c4.where.chat.label": "Talking with a Guide and the Council",
    "c4.where.chat.body": "Saved on the server as plain text, not separately encrypted for each user. Your phone keeps a copy too.",
    "c4.where.ai.label": "Tarot and Astrology AI readings",
    "c4.where.ai.body": "Stored on the server. For Tarot this includes the question you typed, the cards and the interpretation; for Astrology, the reading that was created.",
    "c4.chip.server": "Server",
    "c4.where.numerology.label": "Saved Numerology chart report",
    "c4.where.numerology.body": "On this phone only.",
    "c4.where.notebook.label": "Memory notebook",
    "c4.where.notebook.body": "It will be kept on the server, in the same place as the conversation.",
    "c4.where.backup.label": "System backups",
    "c4.where.backup.body": "Nilaza has not confirmed whether the system keeps any backup that contains what you tell Nilaza, or for how long.",
    "c4.keep.title": "How long is it kept?",
    "c4.keep.nodelete.body": "On this device, archived Oracle chats are deleted when they reach their deletion date, at the time you open the app. Each Oracle chat keeps only its latest 40 messages, and this device keeps only the 20 most recent Council sessions. On the server, Nilaza does not currently delete any conversation automatically.",
    "c4.delete.title": "How do I delete?",
    "c4.delete.device.body": "On this device: go to Me → Privacy & data → “Export or delete data on this device”. Clearing the Journal there also sends a delete request to your account when you are online. Clearing chat history there removes only the copy on this device; the synced copy on the server stays and may load again on the next sync.",
    "c4.delete.server.body": "When you are signed in, you can delete your account in the app: go to Me → Account → “Delete account”. This removes your account on the server together with your profile, Journal, Guide and Council conversations, and Tarot and Astrology AI readings. If you need help, please email {supportEmail} from the address you sign in with, so Nilaza knows which account it is.",
    "c4.delete.server.noEmail": "When you are signed in, you can delete your account in the app: go to Me → Account → “Delete account”. This removes your account on the server together with your profile, Journal, Guide and Council conversations, and Tarot and Astrology AI readings.",
    "c4.delete.after.body": "Once deleted, you cannot get it back.",
    "c4.delete.backup.body": "Nilaza has not confirmed what system backups or AI providers may still hold after you delete.",
    "c4.help.title": "When you need help right now",
    "c4.help.body": "If you or someone else is in danger right now, call 115.",
  },
};

/** Provider names from the public disclosure file, in file order. */
export const disclosedProviderNames: string[] = providerDisclosure.providers.map((provider) => provider.name);

/** Proper names, joined the same way in both languages so no new words are added to the approved copy. */
export const formatProviderList = (names: string[]): string => names.join(", ");

export function fillWhoReadsPlaceholders(text: string, values: { providerList?: string; supportEmail?: string }): string {
  let out = text;
  if (values.providerList !== undefined) out = out.split("{providerList}").join(values.providerList);
  if (values.supportEmail !== undefined) out = out.split("{supportEmail}").join(values.supportEmail);
  return out;
}

/** A trimmed, non-empty support address, or undefined (then the shorter fallback string c4.delete.server.noEmail is shown). */
export const normalizeSupportEmail = (value: string | undefined | null): string | undefined => {
  const trimmed = typeof value === "string" ? value.trim() : "";
  return trimmed ? trimmed : undefined;
};

export type WhoReadsLine = { k: WhoReadsKey; text: string };

/** One block inside a section, in screen order. A chip is always drawn before its body text. */
export type WhoReadsBlock =
  | { kind: "text"; line: WhoReadsLine; chip?: WhoReadsLine }
  | { kind: "bullets"; items: WhoReadsLine[] }
  | { kind: "row"; label: WhoReadsLine; chip: WhoReadsLine; body: WhoReadsLine };

export type WhoReadsSectionName =
  | "seen" | "team" | "ai" | "sent" | "retain" | "notebook" | "council" | "where" | "keep" | "delete" | "help";

export type WhoReadsSection = { name: WhoReadsSectionName; title: WhoReadsLine; chip?: WhoReadsLine; blocks: WhoReadsBlock[] };

export type WhoReadsModel = {
  /** Top-bar title of the sub-screen (not repeated in the page body). */
  title: WhoReadsLine;
  kicker: WhoReadsLine;
  heading: WhoReadsLine;
  summary: WhoReadsLine;
  sections: WhoReadsSection[];
};

export function buildWhoReadsModel(
  language: WhoReadsLanguage,
  options: { providerNames?: string[]; supportEmail?: string } = {}
): WhoReadsModel {
  const t = whoReadsCopy[language];
  const providerList = formatProviderList(options.providerNames ?? disclosedProviderNames);
  const supportEmail = normalizeSupportEmail(options.supportEmail);
  const line = (k: WhoReadsKey): WhoReadsLine => ({ k, text: fillWhoReadsPlaceholders(t[k], { providerList, supportEmail }) });
  const text = (k: WhoReadsKey, chip?: WhoReadsKey): WhoReadsBlock => ({ kind: "text", line: line(k), ...(chip ? { chip: line(chip) } : {}) });
  const row = (id: string, chip: WhoReadsKey): WhoReadsBlock => ({
    kind: "row",
    label: line(`c4.where.${id}.label` as WhoReadsKey),
    chip: line(chip),
    body: line(`c4.where.${id}.body` as WhoReadsKey),
  });

  const sections: WhoReadsSection[] = [
    { name: "seen", title: line("c4.v1.seen.title"), blocks: [text("c4.v1.seen.body")] },
    { name: "team", title: line("c4.team.title"), chip: line("c4.tag.pending"), blocks: [text("c4.team.body")] },
    { name: "ai", title: line("c4.ai.title"), blocks: [text("c4.ai.body")] },
    {
      name: "sent",
      title: line("c4.sent.title"),
      blocks: [
        text("c4.sent.lead"),
        { kind: "bullets", items: [line("c4.sent.item.messages"), line("c4.sent.item.profile"), line("c4.sent.item.time"), line("c4.sent.item.handoff")] },
        text("c4.sent.notSent"),
        text("c4.sent.other"),
        text("c4.suggest.body"),
        text("c4.carry.body"),
      ],
    },
    { name: "retain", title: line("c4.retain.title"), chip: line("c4.tag.pending"), blocks: [text("c4.retain.body")] },
    { name: "notebook", title: line("c4.notebook.title"), chip: line("c4.tag.soon"), blocks: [text("c4.notebook.body")] },
    { name: "council", title: line("c4.council.title"), blocks: [text("c4.council.body")] },
    {
      name: "where",
      title: line("c4.where.title"),
      blocks: [
        row("profile", "c4.chip.both"),
        row("journal", "c4.chip.both"),
        row("oracle", "c4.chip.device"),
        row("chat", "c4.chip.both"),
        row("ai", "c4.chip.server"),
        row("numerology", "c4.chip.device"),
        row("notebook", "c4.tag.soon"),
        row("backup", "c4.tag.pending"),
      ],
    },
    { name: "keep", title: line("c4.keep.title"), blocks: [text("c4.keep.nodelete.body")] },
    {
      name: "delete",
      title: line("c4.delete.title"),
      blocks: [
        text("c4.delete.device.body"),
        ...(supportEmail
          ? [text("c4.delete.server.body")]
          : [text("c4.delete.server.noEmail")]),
        text("c4.delete.after.body"),
        text("c4.delete.backup.body", "c4.tag.pending"),
      ],
    },
    { name: "help", title: line("c4.help.title"), blocks: [text("c4.help.body")] },
  ];

  return { title: line("c4.title"), kicker: line("c4.kicker"), heading: line("c4.heading"), summary: line("c4.v1.summary"), sections };
}

/** Every copy line of the model in screen order (chips included). */
export function whoReadsModelLines(model: WhoReadsModel): WhoReadsLine[] {
  const lines: WhoReadsLine[] = [model.kicker, model.heading, model.summary];
  for (const section of model.sections) {
    lines.push(section.title);
    if (section.chip) lines.push(section.chip);
    for (const block of section.blocks) {
      if (block.kind === "text") lines.push(...(block.chip ? [block.chip] : []), block.line);
      else if (block.kind === "bullets") lines.push(...block.items);
      else if (block.kind === "row") lines.push(block.label, block.chip, block.body);
    }
  }
  return lines;
}
