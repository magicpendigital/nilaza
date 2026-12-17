import sharedPolicy from "../../../../../packages/agent-config/account-tier-policy.json";
import type { Language } from "../../types";
import type { PlanScreenState } from "./planScreenState";

/**
 * «Gói của bạn» (C3) copy, byte-identical to the Owner-approved file
 * docs/design/ux-analysis/customer-privacy-plan-screens-2026-12-15.copy.json (Owner «Duyệt chữ» 17/12/2026).
 * Keys follow that file. Do not edit a string here without editing the copy file through content review;
 * planScreenState.test.ts compares every frame against it.
 *
 * Flags in this lot: premiumOnSale, premiumFeatures, trialReminder and memoryNotebook are false, so
 * plan.label.soon keeps «Sắp ra mắt», the heading keeps «Dự kiến trong Premium», there is no reminder line,
 * and trial.keepData uses the variant «when memoryNotebook is not open yet» (Journal only).
 */
export type PlanCopyLanguage = "vi" | "en";

export const planCopyLanguage = (language: Language): PlanCopyLanguage => (language === "vi" ? "vi" : "en");

type StaticKey =
  | "plan.header"
  | "closed.chip" | "closed.title" | "closed.body" | "closed.limits" | "closed.after"
  | "trial.start" | "trial.end" | "trial.keepData"
  | "plan.status.free"
  | "plan.free.heading" | "plan.free.card.name" | "plan.free.card.desc" | "plan.free.tarot.name" | "plan.free.chat.name"
  | "plan.limits.note"
  | "plan.premium.heading" | "plan.label.soon"
  | "plan.premium.combined.name" | "plan.premium.combined.desc"
  | "plan.premium.memory.name" | "plan.premium.memory.desc"
  | "plan.premium.deep.name" | "plan.premium.deep.desc"
  | "plan.notsale.title" | "plan.notsale.body"
  | "guest.status" | "guest.body" | "guest.heading" | "guest.cards" | "guest.signs" | "guest.draw" | "guest.footer"
  | "plan.btn.create" | "plan.btn.signin";

type DynamicCopy = {
  "trial.title": (hours: number) => string;
  "trial.nocharge": (hours: number) => string;
  "trial.ended.body": (endTime: string) => string;
  "plan.free.tarot.desc": (dailyLimit: number, retries: number) => string;
  "plan.free.chat.desc": (dailyLimit: number) => string;
};

export const planScreenCopy: Record<PlanCopyLanguage, Record<StaticKey, string> & DynamicCopy> = {
  vi: {
    "plan.header": "Gói của bạn",
    "closed.chip": "Giai đoạn thử nghiệm kín",
    "closed.title": "Bạn đang được mở Premium trong giai đoạn thử nghiệm",
    "closed.body": "Trong giai đoạn thử nghiệm kín, mọi tài khoản đã đăng nhập đều được mở các tính năng Premium hiện có. Không thu tiền, không cần thẻ.",
    "closed.limits": "Trong giai đoạn này, hạn mức hằng ngày của bạn giống gói Free.",
    "closed.after": "Khi giai đoạn thử nghiệm kết thúc, tài khoản của bạn về gói Free.",
    "trial.title": (hours) => `Dùng thử Premium ${hours} giờ`,
    "trial.start": "Bắt đầu",
    "trial.end": "Kết thúc",
    "trial.nocharge": (hours) => `Nilaza không tự thu tiền. Hết ${hours} giờ, bạn sẽ tự động trở về gói Free, không cần làm gì.`,
    // Variant «when memoryNotebook is not open yet».
    "trial.keepData": "Sau khi bản dùng thử kết thúc, Nhật ký của bạn, kể cả các bài đọc Premium đã lưu, vẫn được giữ.",
    "trial.ended.body": (endTime) => `Bản dùng thử Premium đã kết thúc lúc ${endTime}. Mọi thứ trong gói Free vẫn dùng như trước.`,
    "plan.status.free": "Bạn đang dùng gói Free",
    "plan.free.heading": "Gói Free gồm",
    "plan.free.card.name": "Lá bài hôm nay",
    "plan.free.card.desc": "Mỗi ngày một lá.",
    "plan.free.tarot.name": "Trải Tarot",
    "plan.free.tarot.desc": (dailyLimit, retries) => `${dailyLimit} lần đọc bằng AI mỗi ngày, thêm ${retries} lần thử lại nếu gặp lỗi.`,
    "plan.free.chat.name": "Trò chuyện với Người dẫn",
    "plan.free.chat.desc": (dailyLimit) => `Tối đa ${dailyLimit} tin nhắn mỗi ngày.`,
    "plan.limits.note": "Mỗi ngày tính theo giờ Việt Nam. Hạn mức tính theo từng tài khoản và có thể thay đổi.",
    "plan.premium.heading": "Dự kiến trong Premium",
    "plan.label.soon": "Sắp ra mắt",
    "plan.premium.combined.name": "Đọc kết hợp con số",
    "plan.premium.combined.desc": "Người dẫn đọc lá bài cùng ngày sinh và các con số của bạn trong một lần đọc.",
    "plan.premium.memory.name": "Bộ nhớ qua các phiên",
    "plan.premium.memory.desc": "Người dẫn nhớ điều bạn đã kể nhờ Sổ ghi nhớ, để bạn không phải kể lại từ đầu.",
    "plan.premium.deep.name": "Đọc sâu",
    "plan.premium.deep.desc": "Lời giải nghĩa dài và nhiều tầng hơn cho một lá bài hay một câu hỏi.",
    "plan.notsale.title": "Premium chưa mở bán",
    "plan.notsale.body": "Premium chưa có giá. Bạn không phải trả khoản nào.",
    "guest.status": "Bạn đang dùng Nilaza khi chưa có tài khoản",
    "guest.body": "Gói của bạn gắn với tài khoản. Bạn có thể tạo tài khoản khi nào muốn.",
    "guest.heading": "Khi chưa có tài khoản, bạn xem được",
    "guest.cards": "Thư viện 78 lá bài",
    "guest.signs": "Giới thiệu 12 cung",
    "guest.draw": "Rút một lá: xem hình, tên và chiều bài",
    "guest.footer": "Tạo tài khoản để nhận bài đọc cho câu hỏi của bạn, trò chuyện với Người dẫn và lưu Nhật ký.",
    "plan.btn.create": "Tạo tài khoản",
    "plan.btn.signin": "Đăng nhập",
  },
  en: {
    "plan.header": "Your plan",
    "closed.chip": "Closed test period",
    "closed.title": "Premium is open to you during the test",
    "closed.body": "During the closed test, every signed-in account has the existing Premium features unlocked. No money is charged and no card is needed.",
    "closed.limits": "During this period your daily limits are the same as on the Free plan.",
    "closed.after": "When the closed test ends, your account returns to the Free plan.",
    "trial.title": (hours) => `${hours}-hour Premium trial`,
    "trial.start": "Starts",
    "trial.end": "Ends",
    "trial.nocharge": (hours) => `Nilaza does not charge you automatically. When the ${hours} hours are up, you return to the Free plan automatically, with nothing to do.`,
    // Variant «when memoryNotebook is not open yet».
    "trial.keepData": "After the trial ends, your Journal, including saved Premium readings, is kept.",
    "trial.ended.body": (endTime) => `Your Premium trial ended at ${endTime}. Everything in the Free plan works as before.`,
    "plan.status.free": "You are on the Free plan",
    "plan.free.heading": "The Free plan includes",
    "plan.free.card.name": "Today’s card",
    "plan.free.card.desc": "One card a day.",
    "plan.free.tarot.name": "Tarot spread",
    // Wording approved for the current numbers (1 reading, 2 retries); other numbers need a copy review.
    "plan.free.tarot.desc": (dailyLimit, retries) => `${dailyLimit} AI reading a day, plus ${retries} retries if a reading fails.`,
    "plan.free.chat.name": "Chat with a Guide",
    "plan.free.chat.desc": (dailyLimit) => `Up to ${dailyLimit} messages a day.`,
    "plan.limits.note": "Each day is counted on Vietnam time. Limits are counted per account and may change.",
    "plan.premium.heading": "Planned for Premium",
    "plan.label.soon": "Coming soon",
    "plan.premium.combined.name": "Reading with your numbers",
    "plan.premium.combined.desc": "The Guide reads your card together with your birth date and your numbers in one reading.",
    "plan.premium.memory.name": "Memory across sessions",
    "plan.premium.memory.desc": "Guides remember what you told them through the Memory notebook, so you do not have to start over.",
    "plan.premium.deep.name": "Deep reading",
    "plan.premium.deep.desc": "A longer, more layered explanation for a card or a question.",
    "plan.notsale.title": "Premium is not on sale yet",
    "plan.notsale.body": "Premium has no price yet. You do not have to pay anything.",
    "guest.status": "You are using Nilaza without an account",
    "guest.body": "Your plan belongs to an account. You can create an account whenever you want.",
    "guest.heading": "Without an account you can see",
    "guest.cards": "The library of 78 cards",
    "guest.signs": "Introductions to the 12 signs",
    "guest.draw": "Draw a card: see the picture, name and orientation",
    "guest.footer": "Create an account to get a reading for your question, chat with a Guide and keep a Journal.",
    "plan.btn.create": "Create account",
    "plan.btn.signin": "Sign in",
  },
};

/** Free-plan numbers come from the shared tier policy, never hard-coded in the copy. */
export type PlanLimits = { tarotDailyLimit: number; tarotRetries: number; chatDailyLimit: number };

export const planLimits: PlanLimits = {
  tarotDailyLimit: sharedPolicy.tarotAi.dailyLimit,
  tarotRetries: sharedPolicy.tarotAi.failedAttemptAllowance,
  chatDailyLimit: sharedPolicy.personaChat.dailyLimit,
};

const englishMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad2 = (value: number) => String(value).padStart(2, "0");

/**
 * {startTime}/{endTime}: the phone's own time zone (local Date getters), written the way the copy file shows
 * (vi: 21:30 15/12; en: 9:30 pm, 15 Dec). Built by hand so every phone prints the same shape.
 */
export function formatPlanMoment(date: Date, language: PlanCopyLanguage): string {
  const hours = date.getHours();
  const minutes = pad2(date.getMinutes());
  if (language === "vi") return `${pad2(hours)}:${minutes} ${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}`;
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${hours < 12 ? "am" : "pm"}, ${date.getDate()} ${englishMonths[date.getMonth()]}`;
}

export type PlanLine = { k: string; text: string };
export type PlanItem = { name: PlanLine; desc: PlanLine; chip?: PlanLine };

/** What PlanScreen draws, in the order of the approved frame. */
export type PlanScreenModel = {
  header: PlanLine;
  status: { chip?: PlanLine; title?: PlanLine; times?: Array<{ label: PlanLine; value: PlanLine }>; body: PlanLine[] };
  guest?: { heading: PlanLine; items: PlanLine[]; footer: PlanLine; create: PlanLine; signIn: PlanLine };
  free?: { heading: PlanLine; items: PlanItem[]; note: PlanLine };
  premium?: { heading: PlanLine; items: PlanItem[] };
  notSale?: { title: PlanLine; body: PlanLine };
};

export function buildPlanScreenModel(state: PlanScreenState, language: PlanCopyLanguage, limits: PlanLimits = planLimits): PlanScreenModel {
  const t = planScreenCopy[language];
  const line = (k: StaticKey): PlanLine => ({ k, text: t[k] });
  const header = line("plan.header");

  if (state.id === "guest") {
    return {
      header,
      status: { title: line("guest.status"), body: [line("guest.body")] },
      guest: {
        heading: line("guest.heading"),
        items: [line("guest.cards"), line("guest.signs"), line("guest.draw")],
        footer: line("guest.footer"),
        create: line("plan.btn.create"),
        signIn: line("plan.btn.signin"),
      },
    };
  }

  const free = {
    heading: line("plan.free.heading"),
    items: [
      { name: line("plan.free.card.name"), desc: line("plan.free.card.desc") },
      { name: line("plan.free.tarot.name"), desc: { k: "plan.free.tarot.desc", text: t["plan.free.tarot.desc"](limits.tarotDailyLimit, limits.tarotRetries) } },
      { name: line("plan.free.chat.name"), desc: { k: "plan.free.chat.desc", text: t["plan.free.chat.desc"](limits.chatDailyLimit) } },
    ],
    note: line("plan.limits.note"),
  };
  const premium = {
    heading: line("plan.premium.heading"),
    items: (["combined", "memory", "deep"] as const).map((id) => ({
      name: line(`plan.premium.${id}.name`),
      desc: line(`plan.premium.${id}.desc`),
      chip: line("plan.label.soon"),
    })),
  };
  const notSale = { title: line("plan.notsale.title"), body: line("plan.notsale.body") };

  if (state.id === "closedTest") {
    return {
      header,
      status: { chip: line("closed.chip"), title: line("closed.title"), body: [line("closed.body"), line("closed.limits"), line("closed.after")] },
      free, premium, notSale,
    };
  }
  if (state.id === "trial" && state.trialStartsAt && state.trialEndsAt && state.trialHours !== undefined) {
    const hours = state.trialHours;
    return {
      header,
      status: {
        title: { k: "trial.title", text: t["trial.title"](hours) },
        times: [
          { label: line("trial.start"), value: { k: "trial.starttime", text: formatPlanMoment(state.trialStartsAt, language) } },
          { label: line("trial.end"), value: { k: "trial.endtime", text: formatPlanMoment(state.trialEndsAt, language) } },
        ],
        body: [{ k: "trial.nocharge", text: t["trial.nocharge"](hours) }, line("trial.keepData")],
      },
      free, premium, notSale,
    };
  }
  if (state.id === "afterTrial" && state.trialEndsAt) {
    return {
      header,
      status: {
        title: line("plan.status.free"),
        body: [{ k: "trial.ended.body", text: t["trial.ended.body"](formatPlanMoment(state.trialEndsAt, language)) }, line("trial.keepData")],
      },
      free, premium, notSale,
    };
  }
  // free, or a trial/afterTrial state without its times (fails closed to the plain Free frame P5).
  return { header, status: { title: line("plan.status.free"), body: [] }, free, premium, notSale };
}

/** Every line of the model in screen order (used by the copy test and by PlanScreen's test). */
export function planScreenModelLines(model: PlanScreenModel): PlanLine[] {
  const lines: PlanLine[] = [model.header];
  if (model.status.chip) lines.push(model.status.chip);
  if (model.status.title) lines.push(model.status.title);
  for (const time of model.status.times ?? []) lines.push(time.label, time.value);
  lines.push(...model.status.body);
  if (model.guest) lines.push(model.guest.heading, ...model.guest.items, model.guest.footer, model.guest.create, model.guest.signIn);
  if (model.free) {
    lines.push(model.free.heading);
    for (const item of model.free.items) lines.push(item.name, item.desc);
    lines.push(model.free.note);
  }
  if (model.premium) {
    lines.push(model.premium.heading);
    for (const item of model.premium.items) lines.push(item.name, item.desc, ...(item.chip ? [item.chip] : []));
  }
  if (model.notSale) lines.push(model.notSale.title, model.notSale.body);
  return lines;
}

/** Detail line of the «Gói của bạn» row in Tôi, from the same approved strings. */
export function planRowDetail(state: PlanScreenState, language: PlanCopyLanguage): string | undefined {
  const t = planScreenCopy[language];
  if (state.id === "closedTest") return t["closed.chip"];
  if (state.id === "trial" && state.trialHours !== undefined) return t["trial.title"](state.trialHours);
  if (state.id === "guest") return undefined;
  return t["plan.status.free"];
}
