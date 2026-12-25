import React from "react";
import { act, fireEvent, render, waitFor, within } from "@testing-library/react-native";
import { NumerologyReport } from "../NumerologyReport";
import { NumerologyScreen } from "../NumerologyScreen";
import { SavedNumerologyReportRow } from "../SavedReportRow";
import { buildNumerologyMap, localToday } from "../calc";
import { buildReportPayload } from "../aiPayload";
import { allReportText, numerologyReportReviewed } from "../reportContent";
import { numerologyReportStorageKey, readSavedReport, reportNumbersHash } from "../reportStore";

const memoryStorage = (initial: Record<string, unknown> = {}) => {
  const data: Record<string, unknown> = { ...initial };
  return {
    data,
    loadJson: jest.fn(async (key: string, fallback: unknown) => (key in data ? data[key] : fallback)),
    saveJson: jest.fn(async (key: string, value: unknown) => { data[key] = value; })
  } as any;
};

const name = "Phạm Gia Linh";
const map = buildNumerologyMap("2000-03-15", name)!;
const currentHash = () => reportNumbersHash(buildReportPayload(map, localToday(), "vi"));
const result = {
  sections: [
    { id: "you", title: "Con người bạn", body: "Đoạn AI phần một.", blockIds: ["numbers.2"] },
    { id: "name", title: "Họ tên của bạn", body: "Đoạn AI về họ tên.", blockIds: ["numbers.8"] },
    { id: "chart", title: "Biểu đồ ngày sinh", body: "Đoạn AI về biểu đồ.", blockIds: ["digits.1"] },
    { id: "year", title: "Năm nay và tháng này", body: "Đoạn AI về năm.", blockIds: ["personalYear.1"] },
    { id: "pinnacle", title: "Chặng đang đi", body: "Đoạn AI về chặng.", blockIds: ["pinnacles.stages.1"] },
    { id: "relationship", title: "Trong các mối quan hệ", body: "Đoạn AI về quan hệ.", blockIds: ["relationship.numbers.2"] },
    { id: "questions", title: "Ba câu hỏi để viết", body: "Ba câu để bạn viết.", blockIds: ["numbers.2.question"] }
  ],
  questions: ["Câu thứ nhất?", "Câu thứ hai?", "Câu thứ ba?"],
  language: "vi" as const,
  promptVersion: "2026-11-28-numerology-report-v1",
  createdAt: "2026-11-28T03:00:00.000Z"
};

const savedStore = (hash = currentHash()) => memoryStorage({ [numerologyReportStorageKey]: { schemaVersion: 1, numbersHash: hash, ...result } });

test("without a request function: Sắp có and the list of seven parts, with lines from the person's own numbers", () => {
  const screen = render(<NumerologyReport map={map} language="vi" />);
  expect(screen.getByTestId("numerology-report-soon").props.children).toBe("Sắp có");
  for (const id of ["you", "name", "chart", "year", "pinnacle", "relationship", "questions"]) expect(screen.getByTestId(`numerology-report-part-${id}`)).toBeTruthy();
  expect(within(screen.getByTestId("numerology-report-part-chart")).getByText(/^Trong ngày sinh của bạn có mặt: 1, 2, 3, 5\./)).toBeTruthy();
  expect(screen.queryByTestId("numerology-report-action")).toBeNull();
  expect(screen.queryByTestId("numerology-report-consent")).toBeNull();
  expect(screen.queryByText(/\d+:\d+:\d+/)).toBeNull(); // no countdown anywhere
  if (!numerologyReportReviewed) expect(screen.getByTestId("numerology-report-draft")).toBeTruthy();
});

test("Premium on sale and a free account: locked rows, the way to Premium, and no request", () => {
  const onOpenPremium = jest.fn();
  const onRequestReport = jest.fn();
  const screen = render(<NumerologyReport map={map} language="vi" storage={memoryStorage()} onRequestReport={onRequestReport} locked onOpenPremium={onOpenPremium} />);
  return waitFor(() => expect(screen.getByTestId("numerology-report-premium")).toBeTruthy()).then(() => {
    expect(screen.queryByTestId("numerology-report-consent")).toBeNull();
    expect(within(screen.getByTestId("numerology-report-part-chart")).getByText(/Con số nào trong đó bạn thấy giống mình nhất\?/)).toBeTruthy();
    fireEvent.press(screen.getByTestId("numerology-report-premium"));
    expect(onOpenPremium).toHaveBeenCalledTimes(1);
    expect(onRequestReport).not.toHaveBeenCalled();
  });
});

test("Premium flow: consent, one request with numbers only, the report is saved on the device and read on the page", async () => {
  const storage = memoryStorage();
  const onRequestReport = jest.fn(async () => ({ kind: "report" as const, report: result }));
  const onWriteJournal = jest.fn();
  const screen = render(<NumerologyReport map={map} language="vi" storage={storage} onRequestReport={onRequestReport} onWriteJournal={onWriteJournal} />);
  await waitFor(() => expect(screen.getByTestId("numerology-report-consent")).toBeTruthy());
  const consent = within(screen.getByTestId("numerology-report-consent"));
  expect(consent.getByText(/họ tên và ngày sinh không đi kèm/)).toBeTruthy();
  expect(consent.getByText(/nhiều nhà cung cấp/)).toBeTruthy();
  fireEvent.press(screen.getByTestId("numerology-report-cancel"));
  expect(onRequestReport).not.toHaveBeenCalled();
  expect(screen.queryByTestId("numerology-report-consent")).toBeNull();
  fireEvent.press(screen.getByTestId("numerology-report-action"));
  await act(async () => { fireEvent.press(screen.getByTestId("numerology-report-send")); });

  expect(onRequestReport).toHaveBeenCalledTimes(1);
  const sent = JSON.stringify((onRequestReport.mock.calls[0] as unknown[])[0]);
  for (const secret of [name, "Linh", "2000", "15/03"]) expect(sent).not.toContain(secret);
  expect(screen.getByText("Đoạn AI phần một.")).toBeTruthy(); // part 1 open by default
  fireEvent.press(screen.getByTestId("numerology-report-chip-chart"));
  expect(within(screen.getByTestId("numerology-report-part-chart")).getByText("Đoạn AI về biểu đồ.")).toBeTruthy();
  fireEvent.press(screen.getByTestId("numerology-report-chip-questions"));
  expect(screen.getByText("3. Câu thứ ba?")).toBeTruthy();
  fireEvent.press(screen.getByTestId("numerology-report-journal-2"));
  expect(onWriteJournal).toHaveBeenCalledWith("Câu thứ ba?", { open: expect.arrayContaining(["you", "questions"]), question: 2 });
  expect(screen.getByTestId("numerology-report-ai-label")).toBeTruthy();

  const saved = readSavedReport(storage.data[numerologyReportStorageKey]);
  expect(saved?.numbersHash).toBe(currentHash());
  expect(saved?.sections).toHaveLength(7);
  expect(JSON.stringify(storage.data[numerologyReportStorageKey])).not.toContain("Linh");
});

test("a saved report is on the page with no way 'back'; Tạo lại asks first, older numbers are said so", async () => {
  const onRequestReport = jest.fn();
  const first = render(<NumerologyReport map={map} language="vi" storage={savedStore()} onRequestReport={onRequestReport} />);
  await waitFor(() => expect(first.getByTestId("numerology-report-created").props.children).toBe("Tạo 28/11"));
  expect(first.queryByText("Quay lại Bản đồ số")).toBeNull();
  expect(first.getByTestId("numerology-report-same")).toBeTruthy();
  fireEvent.press(first.getByTestId("numerology-report-action"));
  expect(within(first.getByTestId("numerology-report-consent")).getByText(/thay cho bản đang lưu/)).toBeTruthy();
  fireEvent.press(first.getByTestId("numerology-report-cancel"));
  expect(onRequestReport).not.toHaveBeenCalled();
  first.unmount();

  const second = render(<NumerologyReport map={map} language="vi" storage={savedStore("00000000")} onRequestReport={jest.fn()} />);
  await waitFor(() => expect(second.getByTestId("numerology-report-stale")).toBeTruthy());
  expect(second.queryByTestId("numerology-report-same")).toBeNull();
  expect(second.queryByText(/^Dựa trên:/)).toBeNull(); // never describe an older text with today's numbers
});

test("delete asks once; Giữ lại keeps it, Xóa empties the key and leaves one create button", async () => {
  const storage = savedStore();
  const screen = render(<NumerologyReport map={map} language="vi" storage={storage} onRequestReport={jest.fn()} />);
  await waitFor(() => expect(screen.getByTestId("numerology-report-delete")).toBeTruthy());
  fireEvent.press(screen.getByTestId("numerology-report-delete"));
  fireEvent.press(screen.getByTestId("numerology-report-keep"));
  expect(storage.saveJson).not.toHaveBeenCalled();
  fireEvent.press(screen.getByTestId("numerology-report-delete"));
  await act(async () => { fireEvent.press(screen.getByTestId("numerology-report-confirm-delete")); });
  expect(storage.data[numerologyReportStorageKey]).toBeNull();
  expect(screen.getByTestId("numerology-report-action")).toBeTruthy();
});

test("premium_required shows the Premium note and locked rows; soon turns the page into Sắp có", async () => {
  const premium = render(<NumerologyReport map={map} language="vi" storage={memoryStorage()} onRequestReport={jest.fn(async () => ({ kind: "premium_required" as const }))} />);
  await waitFor(() => expect(premium.getByTestId("numerology-report-send")).toBeTruthy());
  await act(async () => { fireEvent.press(premium.getByTestId("numerology-report-send")); });
  expect(premium.getByTestId("numerology-report-note").props.children).toBe("Báo cáo tổng hợp nằm trong gói Premium.");
  expect(premium.getByTestId("numerology-report-locked")).toBeTruthy();
  premium.unmount();

  const soon = render(<NumerologyReport map={map} language="vi" storage={memoryStorage()} onRequestReport={jest.fn(async () => ({ kind: "soon" as const }))} />);
  await waitFor(() => expect(soon.getByTestId("numerology-report-send")).toBeTruthy());
  await act(async () => { fireEvent.press(soon.getByTestId("numerology-report-send")); });
  expect(soon.getByTestId("numerology-report-soon")).toBeTruthy();
  expect(soon.queryByTestId("numerology-report-action")).toBeNull();
});

test("a failure offers Thử lại and never saves anything", async () => {
  const storage = memoryStorage();
  const onRequestReport = jest.fn(async () => ({ kind: "unavailable" as const, reason: "busy" as const }));
  const screen = render(<NumerologyReport map={map} language="vi" storage={storage} onRequestReport={onRequestReport} />);
  await waitFor(() => expect(screen.getByTestId("numerology-report-send")).toBeTruthy());
  await act(async () => { fireEvent.press(screen.getByTestId("numerology-report-send")); });
  expect(screen.getByTestId("numerology-report-retry")).toBeTruthy();
  expect(screen.queryByTestId("numerology-report-send")).toBeNull();
  expect(storage.saveJson).not.toHaveBeenCalled();
});

test("the Number Map page opens straight on the result when a report is saved", async () => {
  const storage = savedStore();
  const screen = render(<NumerologyScreen language="vi" storage={storage} initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  await waitFor(() => expect(screen.getByTestId("numerology-report-delete")).toBeTruthy());
  expect(screen.getByTestId("number-lifePath")).toBeTruthy();
  expect(screen.getByTestId("numerology-hero-compare")).toBeTruthy();
});

test("WhoAmI row: Xem lại shows the saved text, Xóa asks once before deleting", async () => {
  const onDelete = jest.fn();
  const report = { schemaVersion: 1 as const, numbersHash: "abc", ...result };
  const screen = render(<SavedNumerologyReportRow report={report} language="vi" onDelete={onDelete} />);
  expect(screen.getByText("Báo cáo tổng hợp Bản đồ số")).toBeTruthy();
  fireEvent.press(screen.getByTestId("whoami-numerology-report-view"));
  expect(within(screen.getByTestId("saved-report-body")).getByText("Đoạn AI về quan hệ.")).toBeTruthy();
  fireEvent.press(screen.getByTestId("whoami-numerology-report-delete"));
  expect(screen.getByText("Xóa báo cáo đã lưu?")).toBeTruthy();
  fireEvent.press(screen.getByTestId("whoami-numerology-report-keep"));
  expect(onDelete).not.toHaveBeenCalled();
  fireEvent.press(screen.getByTestId("whoami-numerology-report-delete"));
  fireEvent.press(screen.getByTestId("whoami-numerology-report-confirm-delete"));
  expect(onDelete).toHaveBeenCalledTimes(1);
});

test("report copy is bilingual and free of fate words", () => {
  const text = allReportText();
  expect(text.every((line) => line.trim().length > 0)).toBe(true);
  for (const line of text) expect(line).not.toMatch(/định mệnh|số phận|chắc chắn sẽ|destiny|fate|you will definitely/i);
});

test("2026-12-14: leaving while the report is being written, then coming back, shows it creating and sends nothing twice", async () => {
  const storage = memoryStorage();
  let finish: () => void = () => {};
  const onRequestReport = jest.fn(() => new Promise<{ kind: "report"; report: typeof result }>((resolve) => { finish = () => resolve({ kind: "report", report: result }); }));
  const first = render(<NumerologyReport map={map} language="vi" storage={storage} onRequestReport={onRequestReport} />);
  await waitFor(() => expect(first.getByTestId("numerology-report-send")).toBeTruthy());
  await act(async () => { fireEvent.press(first.getByTestId("numerology-report-send")); });
  expect(onRequestReport).toHaveBeenCalledTimes(1);
  first.unmount(); // Back: the request is not cancelled

  const again = render(<NumerologyReport map={map} language="vi" storage={storage} onRequestReport={onRequestReport} />);
  await waitFor(() => expect(again.getByTestId("numerology-report-loading")).toBeTruthy());
  expect(again.queryByTestId("numerology-report-action")).toBeNull();
  expect(onRequestReport).toHaveBeenCalledTimes(1);

  await act(async () => { finish(); });
  await waitFor(() => expect(again.getByText("Đoạn AI phần một.")).toBeTruthy());
  expect(readSavedReport(storage.data[numerologyReportStorageKey])?.numbersHash).toBe(currentHash());
  expect(onRequestReport).toHaveBeenCalledTimes(1);
});

test("2026-12-25: part 3 draws the birth-date grid and says what the dashed cells are", async () => {
  const screen = render(<NumerologyReport map={map} language="vi" storage={savedStore()} onRequestReport={jest.fn()} />);
  await waitFor(() => expect(screen.getByTestId("numerology-report-toggle-chart")).toBeTruthy());
  fireEvent.press(screen.getByTestId("numerology-report-toggle-chart"));
  const grid = screen.getByTestId("numerology-report-grid");
  // 15/03/2000: 1, 2, 3 and 5 once each.
  expect(grid.props.accessibilityLabel).toBe("3 ×1, 6 trống, 9 trống, 2 ×1, 5 ×1, 8 trống, 1 ×1, 4 trống, 7 trống");
  const legend = screen.getByTestId("numerology-report-grid-legend").props.children as string;
  expect(legend).toMatch(/Ô nét đứt: không có/);
  expect(legend.includes("đường trống")).toBe(map.grid.empty.length > 0);
});

test("2026-12-25: back from the Journal, part 7 is open and the saved question is marked", async () => {
  const onScrollTo = jest.fn();
  const onResumed = jest.fn();
  const screen = render(<NumerologyReport map={map} language="vi" storage={savedStore()} onWriteJournal={jest.fn()} onScrollTo={onScrollTo} onResumed={onResumed}
    resume={{ open: ["you", "questions"], written: 1 }} />);
  await waitFor(() => expect(screen.getByTestId("numerology-report-wrote-1")).toBeTruthy());
  expect(screen.queryByTestId("numerology-report-wrote-0")).toBeNull();
  expect(screen.getByTestId("numerology-report-chip-questions").props.accessibilityState).toEqual({ selected: true });
  await waitFor(() => expect(onResumed).toHaveBeenCalledTimes(1));
});

test("2026-12-25: closing the writing box without saving marks nothing", async () => {
  const screen = render(<NumerologyReport map={map} language="vi" storage={savedStore()} onWriteJournal={jest.fn()} resume={{ open: ["questions"] }} />);
  await waitFor(() => expect(screen.getByTestId("numerology-report-journal-0")).toBeTruthy());
  expect(screen.queryByText(/Bạn vừa viết câu này/)).toBeNull();
});

test("2026-12-25: with a current report the page no longer repeats it below", async () => {
  const onCurrentReportChange = jest.fn();
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" storage={savedStore(reportNumbersHash(buildReportPayload(buildNumerologyMap("2000-03-15", "")!, localToday(), "vi")))}
    onWriteJournal={jest.fn()} onOpenShare={jest.fn()} onCurrentReportChange={onCurrentReportChange} onBack={jest.fn()} />);
  await waitFor(() => expect(screen.getByTestId("numerology-after-report")).toBeTruthy());
  await waitFor(() => expect(onCurrentReportChange).toHaveBeenLastCalledWith(true));
  expect(screen.queryByText("Chia sẻ thẻ")).toBeNull();
  expect(screen.queryByText("Cách tính")).toBeNull();
  expect(screen.queryByText("ĐIỂM MẠNH")).toBeNull();
  expect(screen.queryByTestId("numerology-write-journal")).toBeNull();
  expect(screen.getByTestId("numerology-disclaimer")).toBeTruthy();
  expect(screen.queryByTestId("number-birthday")).toBeNull();
  fireEvent.press(screen.getByTestId("numerology-other-numbers"));
  fireEvent.press(screen.getByTestId("number-birthday"));
  expect(screen.getByTestId("reading-birthday")).toBeTruthy();
  fireEvent.press(screen.getByTestId("numerology-report-delete"));
  await act(async () => { fireEvent.press(screen.getByTestId("numerology-report-confirm-delete")); });
  await waitFor(() => expect(onCurrentReportChange).toHaveBeenLastCalledWith(false));
  expect(screen.queryByTestId("numerology-after-report")).toBeNull();
  expect(screen.getByText("Chia sẻ thẻ")).toBeTruthy();
});

test("2026-12-25: a report written from older numbers keeps the page as it was", async () => {
  const onCurrentReportChange = jest.fn();
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" storage={savedStore("00000000")} onOpenShare={jest.fn()} onCurrentReportChange={onCurrentReportChange} onBack={jest.fn()} />);
  await waitFor(() => expect(screen.getByTestId("numerology-report-stale")).toBeTruthy());
  expect(screen.queryByTestId("numerology-after-report")).toBeNull();
  expect(screen.getByText("Chia sẻ thẻ")).toBeTruthy();
  expect(onCurrentReportChange).not.toHaveBeenCalledWith(true);
});

test("2026-12-25: a signed-in account keeps the private message and Tạo lại under a current report, delete last", async () => {
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" storage={savedStore(reportNumbersHash(buildReportPayload(buildNumerologyMap("2000-03-15", "")!, localToday(), "vi")))}
    onRequestReport={jest.fn()} onRequestPrivateMessage={jest.fn()} onBack={jest.fn()} />);
  await waitFor(() => expect(screen.getByTestId("numerology-after-report")).toBeTruthy());
  expect(within(screen.getByTestId("numerology-after-report")).getByTestId("private-message-card")).toBeTruthy();
  expect(screen.getAllByTestId("private-message-card")).toHaveLength(1);
  expect(screen.getByTestId("numerology-report-action")).toBeTruthy();
});
