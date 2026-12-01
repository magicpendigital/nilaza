import type { Language } from "../../../types";

// TG1 "Nhịp thời gian" copy (vi + en). Reviewed in docs/content-reviews/tg1-time-horizon-2026-11-30.json
// (three rounds). TG1.1 items (TG1-05r..09r, 19r, 29r, 40..48) come from
// docs/content-reviews/tg1-1-how-calc-review-2026-11-30.json, Owner-approved 30/11/2026 ("Duyệt TG1.1").
// IDs in comments match those records. The Cách tính lines are the approved sentences split at "." or ";" only.

export type FitChoice = "fits" | "partly" | "notFit";
export type TierId = "day" | "month" | "year" | "background";

/** A run of text; `{ b }` is a result number shown bold in gold. */
export type CalcSeg = string | { b: string };
export type CalcStep = { head: string; rule?: string; lines: CalcSeg[][] };
/** Values for the Cách tính fold. The "...Text" and "...Prefix" fields already follow the display rule: "→" only when a number changes. */
export type CalcValues = {
  date: string;
  dayText: string; // "15 → 6 (1+5)" or "7"
  monthText: string; // "3" or "12 → 3 (1+2)"
  yearText: string; // "2026 → 1 (2+0+2+6 = 10 → 1)"
  d: number;
  m: number;
  yR: number;
  sumPrefix: string; // "10 → " or "" when the sum is already one digit
  py: number;
  M: number;
  pmPrefix: string;
  pm: number;
  D: number;
  pdPrefix: string;
  pd: number;
  p: [string, string, string, string];
  firstEnd: number;
  root: number;
  /** Life path value before reduction (11 or 22 when master; 33 reduces to 6). */
  lifePath: number;
  p4From: number;
  c: [number, number, number, number];
};
export type CalcCopy = { intro: string; steps: CalcStep[]; closing: string };

type Copy = {
  title: string; // TG1-01
  intro: string; // TG1-02
  how: string; // TG1-03
  tier: Record<TierId, string>; // TG1-04 (row labels; background suffix comes from the formatters below)
  tierSpan: Record<Exclude<TierId, "background">, string>;
  backgroundStageYears: (years: number) => string;
  backgroundFrom: (from: number) => string;
  backgroundAlongside: string;
  howRows: Record<TierId, string>; // TG1-05r..08r
  howBars: string; // TG1-09r
  howNotFit: string; // TG1-11
  calcTitle: string; // TG1-40
  calc: (v: CalcValues) => CalcCopy; // TG1-41..47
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
  saved: (choice: string, date: string) => string; // TG1-19r2 (01/12)
  reviewLine: { before: string; link: string; after: string }; // TG1-48, the link opens the Journal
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
  stagesFrame: string; // TG1-29r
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
  // TG2a (Owner 01/12/2026, board tg2a-NumTop): the user's current numbers above "Đọc thế nào".
  nowLead: string;
  nowLine: (day: number, month: number, year: number, stage: string) => string;
  nowGloss: string;
  nowA11y: (day: number, month: number, year: number, stage: string) => string;
  // TG2a: shown above the year card when Bản đồ số is opened from the Tarot far-span card.
  arrivedCue: string;
};

const vi: Copy = {
  title: "Bốn tầng thời gian của bạn",
  intro: "Mỗi khối dưới đây nói về một quãng dài ngắn khác nhau. Nhãn ở đầu khối cho biết quãng đó. Không cần đọc hết, xem phần nào chạm tới bạn.",
  how: "Đọc thế nào",
  tier: { day: "HÔM NAY", month: "THÁNG NÀY", year: "NĂM NAY", background: "NỀN NHIỀU NĂM" },
  tierSpan: { day: "1 ngày", month: "khoảng 30 ngày", year: "12 tháng" },
  backgroundStageYears: (years) => `giai đoạn này ${years} năm`,
  backgroundFrom: (from) => `từ tuổi ${from} trở đi`,
  backgroundAlongside: "đi cùng từng giai đoạn",
  howRows: {
    day: "Một cái chạm nhẹ, chỉ nói về hôm nay.",
    month: "Nét nghiêng của tháng. Cuối tháng, bạn tự xem có chạm tới mình không.",
    year: "Một quãng dài. Khi nhìn lại, thử nhớ cả những lúc không khớp.",
    background: "Chủ đề nền kéo dài nhiều năm. Nhìn lại dễ khiến điều gì cũng có vẻ khớp, nên thử nhớ cả những lúc không khớp."
  },
  howBars: "Càng nhiều vạch vàng cạnh tên mục, quãng càng dài. Ngày và tháng quá ngắn để nói khớp hay không, nên Nilaza chỉ hỏi ở năm và ở giai đoạn hiện tại.",
  howNotFit: "Thấy không khớp cũng là một ghi nhận có giá trị. Đó không phải là bạn đọc sai, và cũng không phải lỗi ở bạn.",
  calcTitle: "Cách tính",
  calc: (v) => ({
    intro: `Các số dưới đây tính từ ngày sinh ${v.date} của bạn, theo một cách tính thường gặp trong thần số học hệ Pythagoras; các nguồn có thể khác nhau đôi chút. Mỗi phần được rút gọn bằng cách cộng các chữ số với nhau. Đây chỉ là phép tính để bạn nhìn lại mình, không phải kết quả đo hay lời báo trước.`,
    steps: [
      {
        head: "Năm cá nhân:",
        rule: "rút ngày sinh, tháng sinh và năm hiện tại về một chữ số rồi cộng.",
        lines: [
          [`Ngày ${v.dayText}, tháng ${v.monthText}, năm ${v.yearText}.`],
          [`${v.d} + ${v.m} + ${v.yR} = ${v.sumPrefix}`, { b: String(v.py) }, ". Đổi vào ngày 1 tháng 1."]
        ]
      },
      { head: "Tháng cá nhân:", lines: [[`năm cá nhân ${v.py} + tháng hiện tại ${v.M} = ${v.pmPrefix}`, { b: String(v.pm) }, "."]] },
      { head: "Ngày cá nhân:", lines: [[`tháng cá nhân ${v.pm} + ngày hôm nay ${v.D} = ${v.pdPrefix}`, { b: String(v.pd) }, "."]] },
      {
        head: "Số của các giai đoạn:",
        rule: "rút gọn ngày, tháng, năm sinh trước khi cộng; riêng ở phần này, 11 và 22 được giữ nguyên chứ không rút tiếp.",
        lines: [
          ["Giai đoạn 1 = tháng + ngày sinh (", { b: v.p[0] }, ");"],
          ["giai đoạn 2 = ngày + năm sinh (", { b: v.p[1] }, ");"],
          ["giai đoạn 3 = số giai đoạn 1 + số giai đoạn 2 (", { b: v.p[2] }, ");"],
          ["giai đoạn 4 = tháng + năm sinh (", { b: v.p[3] }, ")."],
          ["Kết quả cũng rút gọn như vậy: giữ 11 và 22, còn 33 rút thành 6."]
        ]
      },
      {
        head: "Mốc tuổi:",
        lines: [
          ["giai đoạn 1 kéo đến hết tuổi ", { b: String(v.firstEnd) }, v.lifePath !== v.root
            ? ` (36 − ${v.root}). Số chủ đạo của bạn là ${v.lifePath}; khi tính mốc tuổi, số này được rút về một chữ số (${v.lifePath} → ${v.root}).`
            : ` (36 − số chủ đạo ${v.root}).`],
          ["Giai đoạn 2 và 3 mỗi giai đoạn 9 năm."],
          ["Giai đoạn 4 từ tuổi ", { b: String(v.p4From) }, " trở đi."],
          ["Một số tài liệu tính mốc này hơi khác. Các mốc chỉ là cách chia để nhìn lại, không nói điều gì xảy ra vào tuổi đó."]
        ]
      },
      {
        head: "Thử thách:",
        rule: "rút ngày, tháng, năm sinh về một chữ số (11 → 2, 22 → 4), rồi lấy số lớn trừ số nhỏ.",
        lines: [
          ["Thử thách 1 = tháng và ngày sinh (", { b: String(v.c[0]) }, ");"],
          ["2 = ngày và năm sinh (", { b: String(v.c[1]) }, ");"],
          ["3 = hiệu của thử thách 1 và 2 (", { b: String(v.c[2]) }, ");"],
          ["4 = tháng và năm sinh (", { b: String(v.c[3]) }, ")."],
          ["Số 0 cũng là một thử thách."]
        ]
      }
    ],
    closing: "“Hệ Pythagoras” là tên gọi quen dùng của thần số học hiện đại; tên gọi này không có nghĩa là cách tính được truyền lại nguyên vẹn từ Pythagoras thời cổ đại. Mốc tuổi tính theo công thức; cách mỗi người sống qua một giai đoạn thì khác nhau."
  }),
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
  saved: (choice, date) => `Đã ghi “${choice}” · ${date} · chỉ lưu trên máy này.`,
  reviewLine: {
    before: "Lần sau mở lại, lựa chọn này vẫn hiện ở đây và bản đồ của bạn không đổi. Điều bạn viết ra nằm trong ",
    link: "mục Nhật ký",
    after: "."
  },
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
  stagesOriginal: "Trong thần số học, bốn chặng này được gọi là “giai đoạn đỉnh cao” (pinnacle). Đây chỉ là tên của một quãng đời, không có nghĩa bạn đang ở lúc cao nhất.",
  stagesFrame: "Đây là chủ đề nền kéo dài nhiều năm, không mô tả riêng hôm nay hay tuần này. Mốc tuổi tính theo công thức (xem “Cách tính”); cách mỗi người sống qua một giai đoạn thì khác nhau.",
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
  journalButton: "Viết vào Nhật ký",
  nowLead: "Số của bạn lúc này:",
  nowLine: (day, month, year, stage) => `Ngày ${day} · Tháng ${month} · Năm ${year} · Giai đoạn hiện tại: số ${stage}`,
  nowGloss: "Số ngày, tháng, năm cá nhân và số của giai đoạn bạn đang đi qua. Chỉ là một góc nhìn để ngẫm, không phải câu trả lời.",
  nowA11y: (day, month, year, stage) => `Số của bạn lúc này: ngày cá nhân ${day}, tháng cá nhân ${month}, năm cá nhân ${year}, giai đoạn đời hiện tại là số ${stage}`,
  arrivedCue: "Xem Hôm nay, Tháng này và “Số của bạn lúc này” ở phía trên."
};

const yearsEn = (k: number) => (k === 1 ? "1 year" : `${k} years`);

const en: Copy = {
  title: "Your four layers of time",
  intro: "Each block below covers a span of a different length. The label at the top of each block tells you which span. You don't need to read it all; look at whatever speaks to you.",
  how: "How to read this",
  tier: { day: "TODAY", month: "THIS MONTH", year: "THIS YEAR", background: "MANY-YEAR BACKGROUND" },
  tierSpan: { day: "1 day", month: "about 30 days", year: "12 months" },
  backgroundStageYears: (years) => `this stage lasts ${years} years`,
  backgroundFrom: (from) => `from age ${from} onward`,
  backgroundAlongside: "runs alongside each stage",
  howRows: {
    day: "A light touch, about today only.",
    month: "A lean for the month. At the end of the month, see for yourself whether it touched you.",
    year: "A long stretch. When you look back, try to recall the times it didn't fit too.",
    background: "A background theme lasting many years. Hindsight makes almost anything seem to fit, so try to recall the times it didn't too."
  },
  howBars: "The more gold bars beside a section's name, the longer the span. A day or a month is too short to say whether something fits, so Nilaza only asks about the year and the current stage.",
  howNotFit: "Finding that something doesn't fit is a useful observation too. It doesn't mean you read it wrong, and it isn't a fault in you.",
  calcTitle: "How it's calculated",
  calc: (v) => ({
    intro: `The numbers below come from your birth date ${v.date}, by one common method in Pythagorean-system numerology; sources differ slightly. Each part is reduced by adding its digits together. This is only a calculation to help you reflect, not a measurement or a forecast.`,
    steps: [
      {
        head: "Personal year:",
        rule: "reduce your birth day, birth month and the current year to one digit, then add.",
        lines: [
          [`Day ${v.dayText}, month ${v.monthText}, year ${v.yearText}.`],
          [`${v.d} + ${v.m} + ${v.yR} = ${v.sumPrefix}`, { b: String(v.py) }, ". It changes on 1 January."]
        ]
      },
      { head: "Personal month:", lines: [[`personal year ${v.py} + current month ${v.M} = ${v.pmPrefix}`, { b: String(v.pm) }, "."]] },
      { head: "Personal day:", lines: [[`personal month ${v.pm} + today's date ${v.D} = ${v.pdPrefix}`, { b: String(v.pd) }, "."]] },
      {
        head: "Stage numbers:",
        rule: "reduce your birth day, month and year before adding; in this part only, 11 and 22 are kept rather than reduced further.",
        lines: [
          ["Stage 1 = birth month + day (", { b: v.p[0] }, ");"],
          ["stage 2 = day + birth year (", { b: v.p[1] }, ");"],
          ["stage 3 = stage 1 number + stage 2 number (", { b: v.p[2] }, ");"],
          ["stage 4 = birth month + birth year (", { b: v.p[3] }, ")."],
          ["Results are reduced the same way: 11 and 22 are kept, 33 becomes 6."]
        ]
      },
      {
        head: "Ages:",
        lines: [
          ["stage 1 runs through age ", { b: String(v.firstEnd) }, v.lifePath !== v.root
            ? ` (36 − ${v.root}). Your life path number is ${v.lifePath}; when working out age milestones, it is reduced to one digit (${v.lifePath} → ${v.root}).`
            : ` (36 − your life path number ${v.root}).`],
          ["Stages 2 and 3 last 9 years each."],
          ["Stage 4 runs from age ", { b: String(v.p4From) }, " onward."],
          ["Some sources set these ages slightly differently. The ages are only a way to divide time for reflection; they don't say anything happens at that age."]
        ]
      },
      {
        head: "Challenges:",
        rule: "reduce your birth day, month and year to one digit (11 → 2, 22 → 4), then take the larger number minus the smaller.",
        lines: [
          ["Challenge 1 = birth month and day (", { b: String(v.c[0]) }, ");"],
          ["2 = day and birth year (", { b: String(v.c[1]) }, ");"],
          ["3 = the difference between challenges 1 and 2 (", { b: String(v.c[2]) }, ");"],
          ["4 = birth month and birth year (", { b: String(v.c[3]) }, ")."],
          ["0 is a challenge too."]
        ]
      }
    ],
    closing: "“Pythagorean system” is the usual name in modern numerology; the name does not mean this way of calculating was handed down intact from the ancient Pythagoras. The ages follow the formula; how each person lives through a stage differs."
  }),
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
  saved: (choice, date) => `Saved “${choice}” · ${date} · on this device only.`,
  reviewLine: {
    before: "Next time you come back, your choice will still show here, and your map won't change. Anything you write down is in the ",
    link: "Journal section",
    after: "."
  },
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
  stagesOriginal: "In numerology these four stages are called “pinnacles”. The name simply labels a stretch of life; it doesn't mean you are at your highest point.",
  stagesFrame: "This is a background theme lasting many years; it doesn't describe today or this week. The ages follow the formula (see “How it's calculated”); how each person lives through a stage differs.",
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
  journalButton: "Write in Journal",
  nowLead: "Your numbers right now:",
  nowLine: (day, month, year, stage) => `Day ${day} · Month ${month} · Year ${year} · Current stage: number ${stage}`,
  nowGloss: "Your personal day, month and year numbers, and the number of the life stage you are in. Just one angle to reflect on, not an answer.",
  nowA11y: (day, month, year, stage) => `Your numbers right now: personal day ${day}, personal month ${month}, personal year ${year}, current life stage number ${stage}`,
  arrivedCue: "See Today, This month and “Your numbers right now” above."
};

export function tg1Copy(language: Language): Copy {
  return language === "vi" ? vi : en;
}
