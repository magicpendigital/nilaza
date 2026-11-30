import type { Language } from "../../../types";

// TG1 "Nhịp thời gian" copy (vi + en). Reviewed in docs/content-reviews/tg1-time-horizon-2026-11-30.json
// (three rounds, status draft until the Owner approves). IDs in comments match that record.

export type FitChoice = "fits" | "partly" | "notFit";
export type TierId = "day" | "month" | "year" | "background";

type Copy = {
  kicker: string;
  title: string; // TG1-01
  intro: string; // TG1-02
  how: string; // TG1-03
  tier: Record<TierId, string>; // TG1-04 (row labels; background suffix comes from the formatters below)
  tierSpan: Record<Exclude<TierId, "background">, string>;
  backgroundStageYears: (years: number) => string;
  backgroundFrom: (from: number) => string;
  backgroundAlongside: string;
  howRows: Record<TierId, string>; // TG1-05..08
  howBars: string; // TG1-09
  howAges: string; // TG1-10
  howNotFit: string; // TG1-11
  dayTouch: string; // TG1-12
  monthLayer: string; // TG1-13
  thinkLead: string; // TG1-14
  dayHead: (n: number, dd: string, mm: string) => string;
  monthHead: (n: number, month: number) => string;
  yearHead: (n: number, year: number, title: string) => string;
  yearGeneric: (n: number) => string; // TG1-32
  monthsPassed: (n: number) => string; // TG1-15
  monthsBarLabel: (n: number) => string;
  yearAsk: (n: number) => string; // TG1-16
  yearTooEarly: string; // TG1-17
  choices: Record<FitChoice, string>; // TG1-18
  choicesGroup: string;
  saved: (choice: string, date: string) => string; // TG1-19
  writeJournal: string; // TG1-20
  partlyPrompt: string; // TG1-21
  notePlaceholder: string;
  saveNote: string;
  noteSaved: string;
  noteSaveError: string;
  notFitReply: string; // TG1-22
  notFitPrompt: string;
  notFitButton: string;
  lastTime: (choice: string, date: string) => string; // TG1-23
  noteHidden: string;
  showNote: string;
  hideNote: string;
  chooseAgain: string;
  clear: string;
  clearConfirm: string;
  clearYes: string;
  clearKeep: string;
  saveError: (choice: string) => string; // TG1-24
  retry: string;
  stagesKicker: string; // TG1-25
  stagesOriginal: string;
  stagesFrame: string;
  currentStage: string;
  justStarted: string;
  stageHead: (stage: number, from: number, to: number | null, label: string) => string;
  stageBarLabel: (done: number, total: number) => string;
  stageFirst: (age: number, next: number) => string; // TG1-26
  stageMiddle: (age: number, k: number) => string;
  stageFourth: (age: number, from: number, k: number) => string;
  stageAskFirst: string; // TG1-27
  stageAskLater: string;
  stageJust: (age: number) => string; // TG1-28
  stageTooEarly: string;
  stageRow: (stage: number, label: string) => string;
  stageRowAges: (from: number, to: number | null, year: number) => string; // TG1-29
  challengesKicker: string; // TG1-30
  challengeBadge: string;
  challengeHead: (i: number, value: number, from: number, to: number | null) => string;
  challengeRow: (i: number, value: number) => string;
  challengeRowAges: (from: number, to: number | null) => string;
  footer: string; // TG1-31
  journalButton: string;
};

const vi: Copy = {
  kicker: "NHỊP THỜI GIAN",
  title: "Bốn tầng thời gian của bạn",
  intro: "Mỗi khối dưới đây nói về một quãng dài ngắn khác nhau. Nhãn ở đầu khối cho biết quãng đó. Không cần đọc hết, xem phần nào chạm tới bạn.",
  how: "Đọc thế nào",
  tier: { day: "HÔM NAY", month: "THÁNG NÀY", year: "NĂM NAY", background: "NỀN NHIỀU NĂM" },
  tierSpan: { day: "1 ngày", month: "khoảng 30 ngày", year: "12 tháng" },
  backgroundStageYears: (years) => `giai đoạn này ${years} năm`,
  backgroundFrom: (from) => `từ tuổi ${from} trở đi`,
  backgroundAlongside: "đi cùng từng giai đoạn",
  howRows: {
    day: "Một cái chạm nhẹ. Đối chiếu được ngay trong ngày.",
    month: "Một nét nghiêng của tháng. Cuối tháng nhìn lại, bạn tự xem có chạm tới mình không.",
    year: "Cả năm là một quãng dài nên khó nói một chủ đề có khớp hay không. Khi nhìn lại, thử nhớ cả những lúc chủ đề ấy không khớp.",
    background: "Một chủ đề nền kéo dài nhiều năm. Một ngày hay một tuần chưa đủ để thấy khớp hay không. Khi nhìn lại cả một quãng, thử nhớ cả những lúc không khớp, vì nhìn lại dễ khiến điều gì cũng có vẻ khớp."
  },
  howBars: "Bốn vạch ở nhãn: càng nhiều vạch vàng, quãng càng dài. Ngày và tháng đổi nhanh nên Nilaza không hỏi “có khớp không”; chỉ hỏi ở năm và ở giai đoạn hiện tại.",
  howAges: "Mốc tuổi tính từ ngày sinh theo cách tính thường dùng trong thần số học hệ Pythagoras: giai đoạn đầu dài hơn hai giai đoạn giữa (mỗi giai đoạn giữa 9 năm), giai đoạn thứ tư kéo dài từ mốc tuổi của nó trở đi.",
  howNotFit: "Thấy không khớp cũng là một ghi nhận có giá trị. Đó không phải là bạn đọc sai, và cũng không phải lỗi ở bạn.",
  dayTouch: "Chỉ là một cái chạm nhẹ, ít trọng lượng.",
  monthLayer: "Đây là lớp nhỏ nằm trong năm cá nhân.",
  thinkLead: "Câu để nghĩ, không cần trả lời ở đây:",
  dayHead: (n, dd, mm) => `Ngày cá nhân ${n} · ${dd}/${mm}`,
  monthHead: (n, month) => `Tháng cá nhân ${n} · tháng ${month}`,
  yearHead: (n, year, title) => `Năm cá nhân ${n} · ${year} · ${title}`,
  yearGeneric: (n) => `Dòng này viết chung cho mọi người cùng năm cá nhân ${n}, nên có thể khớp nhiều, ít hoặc không khớp với bạn.`,
  monthsPassed: (n) => `Năm này đã qua ${n}/12 tháng. Theo cách tính của Nilaza, năm cá nhân đổi vào ngày 1 tháng 1, không đổi theo sinh nhật.`,
  monthsBarLabel: (n) => `Đã qua ${n} trong 12 tháng`,
  yearAsk: (n) => `Nhìn lại ${n} tháng đã qua, phần này có khớp với bạn không, kể cả những lúc không khớp?`,
  yearTooEarly: "Năm cá nhân này mới bắt đầu từ 1 tháng 1. Câu hỏi “có khớp không” hiện từ tháng 3, khi đã có vài tháng để nhìn lại.",
  choices: { fits: "Khớp", partly: "Một phần", notFit: "Không khớp" },
  choicesGroup: "Mức khớp",
  saved: (choice, date) => `Đã ghi “${choice}” · ${date} · chỉ lưu trên máy này, đổi máy thì không mang theo. Bản đồ của bạn không đổi; lựa chọn này để bạn nhìn lại về sau. Bấm nút khác để đổi.`,
  writeJournal: "Viết vài dòng vào Nhật ký",
  partlyPrompt: "Phần nào khớp, phần nào không? Không bắt buộc. Ghi chú chỉ lưu trên máy này.",
  notePlaceholder: "Viết ở đây…",
  saveNote: "Lưu ghi chú",
  noteSaved: "Đã lưu ghi chú trên máy này.",
  noteSaveError: "Chưa lưu được ghi chú vì máy chưa ghi được. Chưa có gì bị mất.",
  notFitReply: "Phần này không khớp với bạn, và điều đó cũng là thông tin. Bạn không cần chấp nhận điều gì không đúng với mình.",
  notFitPrompt: "Nếu muốn: lúc này bạn đang thấy điều gì ở mình? Ghi chú chỉ lưu trên máy này.",
  notFitButton: "Ghi lại điều mình thấy lúc này",
  lastTime: (choice, date) => `Lần trước bạn ghi “${choice}” · ${date}`,
  noteHidden: "Có một ghi chú bạn đã viết, đang ẩn.",
  showNote: "Xem ghi chú",
  hideNote: "Ẩn ghi chú",
  chooseAgain: "Chọn lại",
  clear: "Xóa lựa chọn và ghi chú",
  clearConfirm: "Xóa lựa chọn và ghi chú đã viết? Không khôi phục được.",
  clearYes: "Xóa",
  clearKeep: "Giữ lại",
  saveError: (choice) => `Chưa lưu được lựa chọn “${choice}” vì máy chưa ghi được. Chưa có gì bị mất.`,
  retry: "Thử lưu lại",
  stagesKicker: "CÁC GIAI ĐOẠN LỚN",
  stagesOriginal: "Thần số học gọi đây là “giai đoạn đỉnh cao”.",
  stagesFrame: "Đây là chủ đề nền kéo dài nhiều năm, không mô tả riêng hôm nay hay tuần này. Khoảng tuổi chỉ gần đúng, vì mỗi người đi qua mỗi giai đoạn theo cách riêng.",
  currentStage: "Giai đoạn hiện tại",
  justStarted: "Vừa bước sang",
  stageHead: (stage, from, to, label) => `Giai đoạn ${stage} · ${to === null ? `từ khoảng ${from} tuổi` : `khoảng tuổi ${from}–${to}`} · số ${label}`,
  stageBarLabel: (done, total) => `Đã đi khoảng ${done} trong ${total} năm`,
  stageFirst: (age, next) => `Bạn ${age} tuổi, đã đi khoảng ${age} năm trong giai đoạn này. Theo cách tính, giai đoạn kế tiếp bắt đầu quanh tuổi ${next}.`,
  stageMiddle: (age, k) => `Bạn ${age} tuổi, đang ở năm thứ ${k} trong 9 năm của giai đoạn này.`,
  stageFourth: (age, from, k) => `Bạn ${age} tuổi, đang ở giai đoạn thứ tư, kéo dài từ tuổi ${from} trở đi; bạn đã đi qua khoảng ${k} năm của giai đoạn này.`,
  stageAskFirst: "Nhìn lại những năm gần đây, phần này có khớp với bạn không, kể cả những lúc không khớp?",
  stageAskLater: "Nhìn lại những năm đã qua của giai đoạn này, phần này có khớp với bạn không, kể cả những lúc không khớp?",
  stageJust: (age) => `Bạn ${age} tuổi, giai đoạn này mới bắt đầu quanh năm nay. Mốc tuổi chỉ mang tính ước chừng, và bạn có thể thấy hoặc không thấy bước chuyển nào.`,
  stageTooEarly: "Còn sớm để thấy khớp hay không. Câu hỏi “có khớp không” hiện sau khi bạn đã đi khoảng một năm trong giai đoạn này.",
  stageRow: (stage, label) => `Giai đoạn ${stage} · số ${label}`,
  stageRowAges: (from, to, year) => to === null ? `Từ khoảng ${from} tuổi · từ khoảng năm ${year}` : `Khoảng tuổi ${from}–${to} · từ khoảng năm ${year}`,
  challengesKicker: "THỬ THÁCH ĐI CÙNG",
  challengeBadge: "Có thể đang đi cùng bạn",
  challengeHead: (i, value, from, to) => `Thử thách ${i} · số ${value} · ${to === null ? `từ khoảng ${from} tuổi` : `khoảng tuổi ${from}–${to}`}`,
  challengeRow: (i, value) => `Thử thách ${i} · số ${value}`,
  challengeRowAges: (from, to) => to === null ? `Từ khoảng ${from} tuổi` : `Khoảng tuổi ${from}–${to}`,
  footer: "Thần số học là một khung quen thuộc để tự phản chiếu, không phải khoa học và không dự đoán tương lai. Lựa chọn và ghi chú của bạn chỉ lưu trên máy này.",
  journalButton: "Viết vào Nhật ký"
};

const yearsEn = (k: number) => (k === 1 ? "1 year" : `${k} years`);

const en: Copy = {
  kicker: "TIMING",
  title: "Your four layers of time",
  intro: "Each block below covers a span of a different length. The label at the top of each block tells you which span. You don't need to read it all; look at whatever speaks to you.",
  how: "How to read this",
  tier: { day: "TODAY", month: "THIS MONTH", year: "THIS YEAR", background: "MANY-YEAR BACKGROUND" },
  tierSpan: { day: "1 day", month: "about 30 days", year: "12 months" },
  backgroundStageYears: (years) => `this stage lasts ${years} years`,
  backgroundFrom: (from) => `from age ${from} onward`,
  backgroundAlongside: "runs alongside each stage",
  howRows: {
    day: "A light touch. You can check it against your day the same day.",
    month: "A lean for the month. At the end of the month, look back and see for yourself whether it touched you.",
    year: "A whole year is a long stretch, so it's hard to say whether one theme fits. When you look back, try to recall the times it didn't fit too.",
    background: "A background theme lasting many years. A day or a week is not enough to tell whether it fits. When you look back over a whole stretch, try to recall the times it did not fit too, because hindsight makes almost anything seem to fit."
  },
  howBars: "The four bars on each label: the more gold bars, the longer the span. Days and months change quickly, so Nilaza doesn't ask “does it fit”; it only asks about the year and the current stage.",
  howAges: "The ages come from your birth date by the method commonly used in Pythagorean-system numerology: the first stage is longer than the two middle ones (9 years each), and the fourth stage runs on from its starting age.",
  howNotFit: "Finding that something doesn't fit is a useful observation too. It doesn't mean you read it wrong, and it isn't a fault in you.",
  dayTouch: "Only a light touch, with little weight.",
  monthLayer: "This is a smaller layer inside the personal year.",
  thinkLead: "A question to think about, no need to answer here:",
  dayHead: (n, dd, mm) => `Personal day ${n} · ${dd}/${mm}`,
  monthHead: (n, month) => `Personal month ${n} · month ${month}`,
  yearHead: (n, year, title) => `Personal year ${n} · ${year} · ${title}`,
  yearGeneric: (n) => `This line is written for everyone in personal year ${n}, so it may fit you a lot, a little, or not at all.`,
  monthsPassed: (n) => `Months passed this year: ${n} of 12. In Nilaza's method, the personal year changes on 1 January, not on your birthday.`,
  monthsBarLabel: (n) => `${n} of 12 months passed`,
  yearAsk: (n) => `Looking back at the past ${n} months, does this fit you, including the times it didn't?`,
  yearTooEarly: "This personal year only began on 1 January. The “does it fit” question appears from March, once there are a few months to look back on.",
  choices: { fits: "Fits", partly: "Partly", notFit: "Doesn't fit" },
  choicesGroup: "How well it fits",
  saved: (choice, date) => `Saved “${choice}” · ${date} · kept on this device only, and it won't move to a new phone. Your map doesn't change; this choice is for you to look back on later. Tap another button to change it.`,
  writeJournal: "Write a few lines in your Journal",
  partlyPrompt: "Which part fits, which part doesn't? Optional. The note is kept on this device only.",
  notePlaceholder: "Write here…",
  saveNote: "Save note",
  noteSaved: "Note saved on this device.",
  noteSaveError: "Couldn't save the note because the device couldn't write it. Nothing has been lost.",
  notFitReply: "This part doesn't fit you, and that is information too. You don't need to accept anything that isn't true for you.",
  notFitPrompt: "If you like: what are you noticing about yourself right now? The note is kept on this device only.",
  notFitButton: "Note what I'm noticing now",
  lastTime: (choice, date) => `Last time you chose “${choice}” · ${date}`,
  noteHidden: "There is a note you wrote, hidden.",
  showNote: "Show note",
  hideNote: "Hide note",
  chooseAgain: "Choose again",
  clear: "Clear choice and note",
  clearConfirm: "Clear your choice and written note? This can't be undone.",
  clearYes: "Clear",
  clearKeep: "Keep",
  saveError: (choice) => `Couldn't save “${choice}” because the device couldn't write it. Nothing has been lost.`,
  retry: "Try saving again",
  stagesKicker: "THE MAJOR STAGES",
  stagesOriginal: "Numerology calls these “pinnacles”.",
  stagesFrame: "This is a background theme lasting many years; it doesn't describe today or this week. The age ranges are approximate, because everyone moves through each stage in their own way.",
  currentStage: "Current stage",
  justStarted: "Just begun",
  stageHead: (stage, from, to, label) => `Stage ${stage} · ${to === null ? `from about age ${from}` : `about ages ${from}–${to}`} · number ${label}`,
  stageBarLabel: (done, total) => `About ${done} of ${total} years`,
  stageFirst: (age, next) => `You are ${age}, about ${yearsEn(age)} into this stage. By this method, the next stage begins around age ${next}.`,
  stageMiddle: (age, k) => `You are ${age}, in year ${k} of the 9 years of this stage.`,
  stageFourth: (age, from, k) => `You are ${age}, in the fourth stage, which runs from age ${from} onward; you are about ${yearsEn(k)} into it.`,
  stageAskFirst: "Looking back at the recent years, does this fit you, including the times it didn't?",
  stageAskLater: "Looking back over this stage so far, does it fit you, including the times it didn't?",
  stageJust: (age) => `You are ${age}, and this stage began around this year. The ages are approximate, and you may or may not notice any shift.`,
  stageTooEarly: "It's early to tell whether it fits. The “does it fit” question appears once you are about a year into this stage.",
  stageRow: (stage, label) => `Stage ${stage} · number ${label}`,
  stageRowAges: (from, to, year) => to === null ? `From about age ${from} · from about ${year}` : `About ages ${from}–${to} · from about ${year}`,
  challengesKicker: "CHALLENGES ALONG THE WAY",
  challengeBadge: "May be with you now",
  challengeHead: (i, value, from, to) => `Challenge ${i} · number ${value} · ${to === null ? `from about age ${from}` : `about ages ${from}–${to}`}`,
  challengeRow: (i, value) => `Challenge ${i} · number ${value}`,
  challengeRowAges: (from, to) => to === null ? `From about age ${from}` : `About ages ${from}–${to}`,
  footer: "Numerology is a familiar frame for self-reflection; it is not science and does not predict the future. Your choices and notes are kept on this device only.",
  journalButton: "Write in Journal"
};

export function tg1Copy(language: Language): Copy {
  return language === "vi" ? vi : en;
}
