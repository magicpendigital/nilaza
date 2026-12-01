import React from "react";
import { act, fireEvent, render, waitFor, within } from "@testing-library/react-native";
import { NumerologyScreen } from "../NumerologyScreen";
import { numerologyStorageKey } from "../store";
import { numerologyContentReviewed, numerologyExtraReviewed } from "../content";

jest.mock("@react-native-community/datetimepicker", () => ({ __esModule: true, default: () => null }));

const memoryStorage = (initial: Record<string, unknown> = {}) => {
  const data: Record<string, unknown> = { ...initial };
  return {
    data,
    loadJson: jest.fn(async (key: string, fallback: unknown) => (key in data ? data[key] : fallback)),
    saveJson: jest.fn(async (key: string, value: unknown) => { data[key] = value; })
  } as any;
};

const enter = (screen: ReturnType<typeof render>, day: string, month: string, year: string) => {
  fireEvent.changeText(screen.getByLabelText("Ngày"), day);
  fireEvent.changeText(screen.getByLabelText("Tháng"), month);
  fireEvent.changeText(screen.getByLabelText("Năm"), year);
};

test("nothing is computed until the date exists", () => {
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="" onBack={jest.fn()} />);
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  expect(screen.queryByTestId("number-lifePath")).toBeNull();
  enter(screen, "29", "2", "2001");
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  expect(screen.queryByTestId("number-lifePath")).toBeNull();
});

test("a guest with a date and no name sees life path 11/2 and the grid, with no name numbers", () => {
  const onEvent = jest.fn();
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="" onEvent={onEvent} onBack={jest.fn()} />);
  enter(screen, "15", "3", "2000");
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  expect(screen.getByLabelText("Số chủ đạo 11/2")).toBeTruthy();
  expect(screen.getByLabelText("Số ngày sinh 6")).toBeTruthy();
  expect(screen.queryByTestId("number-expression")).toBeNull();
  expect(screen.getByText(/Thêm họ tên để xem thêm 3 số/)).toBeTruthy();
  fireEvent.press(screen.getByTestId("numerology-section-chart"));
  expect(screen.getByTestId("numerology-grid").props.accessibilityLabel).toContain("1 ×1");
  expect(screen.getByTestId("arrow-1-2-3")).toBeTruthy();
  expect(JSON.stringify(screen.getByTestId("arrows-empty-note").props.children)).toContain("7-8-9");
  // The draft banner stays until both the approved store and the 26/11 extra copy are approved.
  expect(Boolean(screen.queryByTestId("numerology-draft-note"))).toBe(!(numerologyContentReviewed && numerologyExtraReviewed));
  expect(onEvent).toHaveBeenCalledWith("numerology_computed", { hasName: false });
});

test("with a name the three name numbers appear and the name is saved on the device", async () => {
  const storage = memoryStorage();
  const screen = render(<NumerologyScreen language="vi" storage={storage} initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  fireEvent.changeText(screen.getByLabelText("Họ tên khai sinh"), "Phạm Gia Linh");
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  expect(screen.getByLabelText("Số biểu đạt 8")).toBeTruthy();
  expect(screen.getByLabelText("Số linh hồn 2")).toBeTruthy();
  expect(screen.getByLabelText("Số nhân cách 6")).toBeTruthy();
  await waitFor(() => expect(storage.data[numerologyStorageKey]).toEqual({ schemaVersion: 1, name: "Phạm Gia Linh" }));
});

test("a saved name fills the box", async () => {
  const storage = memoryStorage({ [numerologyStorageKey]: { schemaVersion: 1, name: "Lê Yến" } });
  const screen = render(<NumerologyScreen language="vi" storage={storage} initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  await waitFor(() => expect(screen.getByLabelText("Họ tên khai sinh").props.value).toBe("Lê Yến"));
});

test("the share request carries numbers only: no name, no birth date", () => {
  const onOpenShare = jest.fn();
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onOpenShare={onOpenShare} onBack={jest.fn()} />);
  fireEvent.changeText(screen.getByLabelText("Họ tên khai sinh"), "Phạm Gia Linh");
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  fireEvent.press(screen.getByText("Chia sẻ thẻ"));
  expect(onOpenShare).toHaveBeenCalledTimes(1);
  const request = onOpenShare.mock.calls[0][0];
  const text = JSON.stringify(request);
  expect(request.model.surface).toBe("numerology_map");
  expect(request.model.rows.map((row: { value: string }) => row.value)).toEqual(["11/2", "6", "8"]);
  for (const secret of ["Phạm", "Gia", "Linh", "2000", "03-15"]) expect(text).not.toContain(secret);
});

test("TG1.1 back rule: Edit opens the form, Back from it returns to the same tab, Back on the result leaves", () => {
  const onBack = jest.fn();
  const backHandlerRef: { current: (() => boolean) | null } = { current: null };
  const screen = render(<NumerologyScreen language="en" initialBirthDate="2000-03-15" onBack={onBack} backHandlerRef={backHandlerRef} />);
  fireEvent.press(screen.getByText("See my number map"));
  expect(screen.getByTestId("numerology-meta").props.children).toBe("15/03/2000");
  fireEvent.press(screen.getByTestId("numerology-section-time"));
  fireEvent.press(screen.getByTestId("numerology-edit"));
  expect(screen.getByText("See my number map")).toBeTruthy();
  expect(screen.queryByTestId("numerology-sections")).toBeNull();
  // Android Back goes through the same handler as the on-screen button.
  let handled: boolean | undefined;
  act(() => { handled = backHandlerRef.current?.(); });
  expect(handled).toBe(true);
  expect(onBack).not.toHaveBeenCalled();
  expect(screen.getByTestId("numerology-section-time").props.accessibilityState).toEqual({ selected: true });
  fireEvent.press(screen.getByLabelText("Back"));
  expect(onBack).toHaveBeenCalledTimes(1);
});

test("TG1.1: Back on the form with no result leaves the screen", () => {
  const onBack = jest.fn();
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="" onBack={onBack} />);
  fireEvent.press(screen.getByLabelText("Quay lại"));
  expect(onBack).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Bản đồ số")).toBeTruthy();
  expect(screen.queryByText("BẢN ĐỒ SỐ")).toBeNull();
});

test("the birth-date-first link ignores the typed name and does not save it", async () => {
  const storage = memoryStorage();
  const screen = render(<NumerologyScreen language="vi" storage={storage} initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  fireEvent.changeText(screen.getByLabelText("Họ tên khai sinh"), "Phạm Gia Linh");
  fireEvent.press(screen.getByText("Chưa muốn nhập tên? Xem các số từ ngày sinh trước"));
  expect(screen.getByLabelText("Số chủ đạo 11/2")).toBeTruthy();
  expect(screen.queryByTestId("number-expression")).toBeNull();
  await act(async () => {});
  expect(storage.data[numerologyStorageKey]).toBeUndefined();
});

test("tapping a number tile opens its reading, and a grid cell opens its own line", () => {
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  expect(screen.queryByTestId("reading-birthday")).toBeNull();
  fireEvent.press(screen.getByLabelText("Số ngày sinh 6"));
  expect(screen.getByTestId("reading-birthday")).toBeTruthy();
  fireEvent.press(screen.getByTestId("numerology-section-chart"));
  fireEvent.press(screen.getByLabelText("Ô số 7, trống"));
  expect(screen.getByText("Ô số 7 · trống")).toBeTruthy();
});

test("a repeated digit shows once with a count marker, never as '999', and its reading opens by default", () => {
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="1999-09-19" onBack={jest.fn()} />);
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  fireEvent.press(screen.getByTestId("numerology-section-chart"));
  const grid = screen.getByTestId("numerology-grid");
  expect(within(grid).queryByText("999")).toBeNull();
  expect(within(grid).queryByText("99999")).toBeNull();
  expect(within(grid).queryByText("11")).toBeNull();
  expect(screen.getByTestId("cell-count-9").props.children).toBe("×5");
  expect(screen.getByTestId("cell-count-1").props.children).toBe("×2");
  expect(screen.queryByTestId("cell-count-5")).toBeNull();
  expect(screen.getByTestId("chart-summary")).toBeTruthy();
  expect(screen.getByTestId("digit-reading")).toBeTruthy();
  expect(screen.getByTestId("digit-reading-many")).toBeTruthy();
});

test("the result shows no 'only on this phone' notices", () => {
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  fireEvent.press(screen.getByTestId("numerology-section-compat"));
  enter(screen, "15", "9", "1992");
  fireEvent.press(screen.getByText("So hai bản đồ"));
  for (const pattern of [/máy này/i, /trên máy/i, /chỉ lưu/i]) expect(screen.queryAllByText(pattern)).toHaveLength(0);
});

test("the how-it-is-worked-out steps show the master number and its root", () => {
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  fireEvent.press(screen.getByText("Cách tính"));
  const steps = within(screen.getByTestId("numerology-how-steps"));
  expect(steps.getByText(/giữ lại vì là số bậc thầy/)).toBeTruthy();
  expect(steps.getByText(/ghi là 11\/2/)).toBeTruthy();
});

test("a name with digits or symbols gets a gentle note and still works", () => {
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  fireEvent.changeText(screen.getByLabelText("Họ tên khai sinh"), "Linh 2");
  expect(screen.getByText(/Tên có ký tự lạ/)).toBeTruthy();
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  expect(screen.getByTestId("number-expression")).toBeTruthy();
});

test("the screen makes no network request", async () => {
  const fetchMock = jest.fn(() => { throw new Error("network"); });
  const original = globalThis.fetch;
  (globalThis as { fetch: unknown }).fetch = fetchMock;
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  await act(async () => { fireEvent.press(screen.getByText("Xem bản đồ số của mình")); });
  expect(fetchMock).not.toHaveBeenCalled();
  (globalThis as { fetch: unknown }).fetch = original;
});

describe("Lô 5: Nhịp thời gian, Hợp số, Lời nhắn riêng", () => {
  afterEach(() => jest.useRealTimers());

  test("Nhịp thời gian shows the personal year, month, day, four pinnacle stages and four challenges for 15/03/2000", () => {
    jest.useFakeTimers({ now: new Date(2026, 10, 23, 12) });
    const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
    fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
    fireEvent.press(screen.getByTestId("numerology-section-time"));
    expect(screen.getByTestId("numerology-time")).toBeTruthy();
    expect(screen.getByText("Năm cá nhân 1 · 2026 · Năm gieo hạt")).toBeTruthy();
    expect(screen.getByText("Tháng cá nhân 3 · tháng 11")).toBeTruthy();
    expect(screen.getByText("Ngày cá nhân 8 · 23/11")).toBeTruthy();
    expect(screen.getByText("Giai đoạn 1 · khoảng tuổi 0–34 · số 9")).toBeTruthy();
    expect(screen.getByText("Giai đoạn 2 · số 8")).toBeTruthy();
    expect(screen.getByText("Giai đoạn 3 · số 8")).toBeTruthy();
    expect(screen.getByText("Giai đoạn 4 · số 5")).toBeTruthy();
    expect(screen.getByText("Từ khoảng 53 tuổi · từ khoảng năm 2053")).toBeTruthy();
    expect(within(screen.getByTestId("pinnacle-1")).getByTestId("pinnacle-current")).toBeTruthy();
    expect(screen.getAllByTestId("pinnacle-current")).toHaveLength(1);
    expect(screen.getByText("Thử thách 1 · số 3 · khoảng tuổi 0–34")).toBeTruthy();
    expect(screen.getByText("Thử thách 4 · số 1")).toBeTruthy();
    // A guest has no account storage, so no fit question is shown.
    expect(screen.queryByTestId("fit-year")).toBeNull();
  });

  test("Hợp số compares without a score or percentage, and the other person's data stays out of storage and events", async () => {
    const storage = memoryStorage();
    const onEvent = jest.fn();
    const onOpenShare = jest.fn();
    const screen = render(<NumerologyScreen language="vi" storage={storage} initialBirthDate="2000-03-15" onEvent={onEvent} onOpenShare={onOpenShare} onBack={jest.fn()} />);
    fireEvent.changeText(screen.getByLabelText("Họ tên khai sinh"), "Phạm Gia Linh");
    fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
    fireEvent.press(screen.getByTestId("numerology-section-compat"));
    enter(screen, "29", "2", "1996");
    fireEvent.changeText(screen.getByLabelText("Họ tên khai sinh người ấy"), "Đỗ Ngọc Duy");
    fireEvent.press(screen.getByText("So hai bản đồ"));
    const results = screen.getByTestId("compat-results");
    expect(screen.getByTestId("compat-lifePath")).toBeTruthy();
    expect(screen.getByTestId("compat-soulUrge")).toBeTruthy();
    expect(screen.getByTestId("compat-expression")).toBeTruthy();
    expect(within(results).getAllByText("Điểm chung").length).toBe(3);
    expect(within(results).getAllByText("Còn căng").length).toBe(3);
    expect(screen.getByTestId("compat-duo")).toBeTruthy();
    expect(within(results).getAllByText("Điều mỗi người cần").length).toBe(3);
    expect(within(results).getAllByText("Câu hỏi cho hai người").length).toBe(3);
    for (const pattern of [/%/, /\d+\s*\/\s*(10|100)\b/, /điểm số|xếp hạng|score|rank/i, /(^|[^\p{L}])(hợp|khắc)([^\p{L}]|$)/iu]) {
      expect(within(results).queryAllByText(pattern)).toHaveLength(0);
    }
    expect(onEvent).toHaveBeenCalledWith("numerology_compat_compared");
    fireEvent.press(screen.getByText("Chia sẻ thẻ"));
    await act(async () => {});

    const secrets = ["1996", "29/02", "02-29", "Đỗ", "Ngọc", "Duy", "DUY", "NGOC"];
    const stored = JSON.stringify(storage.saveJson.mock.calls);
    const events = JSON.stringify(onEvent.mock.calls);
    const shared = JSON.stringify(onOpenShare.mock.calls);
    for (const secret of secrets) {
      expect(stored).not.toContain(secret);
      expect(events).not.toContain(secret);
      expect(shared).not.toContain(secret);
    }
    const compared = onEvent.mock.calls.filter(([name]) => name === "numerology_compat_compared");
    expect(compared).toEqual([["numerology_compat_compared"]]);
  });

  test("going back to the form drops the other person's date", () => {
    const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
    fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
    fireEvent.press(screen.getByTestId("numerology-section-compat"));
    enter(screen, "15", "9", "1992");
    fireEvent.press(screen.getByText("So hai bản đồ"));
    expect(screen.getByTestId("compat-results")).toBeTruthy();
    fireEvent.press(screen.getByTestId("numerology-edit"));
    fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
    expect(screen.queryByTestId("compat-results")).toBeNull();
    fireEvent.press(screen.getByTestId("numerology-section-compat"));
    expect(screen.queryByTestId("compat-results")).toBeNull();
    expect(screen.getByLabelText("Năm").props.value).toBe("");
  });

  test("Lời nhắn riêng is a 'Sắp có' card and makes no request", async () => {
    const fetchMock = jest.fn(() => { throw new Error("network"); });
    const original = globalThis.fetch;
    (globalThis as { fetch: unknown }).fetch = fetchMock;
    const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
    await act(async () => { fireEvent.press(screen.getByText("Xem bản đồ số của mình")); });
    expect(within(screen.getByTestId("private-message-card")).getByText("Lời nhắn riêng")).toBeTruthy();
    expect(screen.getByTestId("private-message-soon").props.children).toBe("Sắp có");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByTestId("private-message-action")).toBeNull();
    (globalThis as { fetch: unknown }).fetch = original;
  });

  test("Lời nhắn riêng asks for consent first and sends numbers and block ids only", async () => {
    const request = jest.fn(async () => ({ kind: "message" as const, message: "Một lời nhắn ngắn cho hôm nay.", blockIds: ["numbers.3"] }));
    const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onRequestPrivateMessage={request} onBack={jest.fn()} />);
    fireEvent.changeText(screen.getByLabelText("Họ tên khai sinh"), "Nguyễn Văn An");
    await act(async () => { fireEvent.press(screen.getByText("Xem bản đồ số của mình")); });
    expect(screen.queryByTestId("private-message-soon")).toBeNull();
    fireEvent.press(screen.getByTestId("private-message-action"));
    expect(within(screen.getByTestId("private-message-consent")).getByText(/ở lại trên điện thoại này/)).toBeTruthy();
    expect(request).not.toHaveBeenCalled();
    fireEvent.press(screen.getByTestId("private-message-cancel"));
    expect(screen.queryByTestId("private-message-consent")).toBeNull();
    expect(request).not.toHaveBeenCalled();
    fireEvent.press(screen.getByTestId("private-message-action"));
    await act(async () => { fireEvent.press(screen.getByTestId("private-message-send")); });
    expect(request).toHaveBeenCalledTimes(1);
    const sent = JSON.stringify((request.mock.calls[0] as unknown[])[0]);
    expect(sent).not.toMatch(/Nguy|NGUY|Văn|VAN|"An"|2000|03-15|15\/03/);
    expect(Object.keys((request.mock.calls[0] as unknown[])[0] as object)).toEqual(["version", "feature", "language", "numbers", "blockIds"]);
    expect(within(screen.getByTestId("private-message-result")).getByText("Một lời nhắn ngắn cho hôm nay.")).toBeTruthy();
    expect(screen.queryByTestId("private-message-action")).toBeNull();
  });

  test("Lời nhắn riêng goes back to 'Sắp có' while paused and shows retry after a failure", async () => {
    const request = jest.fn()
      .mockResolvedValueOnce({ kind: "unavailable", reason: "busy" })
      .mockResolvedValueOnce({ kind: "premium_required" });
    const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onRequestPrivateMessage={request} onBack={jest.fn()} />);
    await act(async () => { fireEvent.press(screen.getByText("Xem bản đồ số của mình")); });
    fireEvent.press(screen.getByTestId("private-message-action"));
    await act(async () => { fireEvent.press(screen.getByTestId("private-message-send")); });
    expect(screen.getByTestId("private-message-error")).toBeTruthy();
    await act(async () => { fireEvent.press(screen.getByTestId("private-message-retry")); });
    expect(screen.getByTestId("private-message-note").props.children).toBe("Lời nhắn riêng nằm trong gói Premium.");
    expect(screen.queryByTestId("private-message-action")).toBeNull();

    const paused = jest.fn(async () => ({ kind: "soon" as const }));
    const other = render(<NumerologyScreen language="en" initialBirthDate="2000-03-15" onRequestPrivateMessage={paused} onBack={jest.fn()} />);
    await act(async () => { fireEvent.press(other.getByText("See my number map")); });
    fireEvent.press(other.getByTestId("private-message-action"));
    await act(async () => { fireEvent.press(other.getByTestId("private-message-send")); });
    expect(other.getByTestId("private-message-soon").props.children).toBe("Coming soon");
    expect(other.queryByTestId("private-message-action")).toBeNull();
  });
});

describe("28/11: section bar and journal", () => {
  test("the result opens on Bạn, and each section shows only its own part", () => {
    const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
    fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
    expect(screen.getByTestId("numerology-section-you").props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByTestId("number-lifePath")).toBeTruthy();
    expect(screen.queryByTestId("numerology-grid")).toBeNull();
    expect(screen.queryByTestId("numerology-time")).toBeNull();
    fireEvent.press(screen.getByTestId("numerology-section-chart"));
    expect(screen.getByTestId("numerology-grid")).toBeTruthy();
    expect(screen.queryByTestId("number-lifePath")).toBeNull();
    fireEvent.press(screen.getByTestId("numerology-section-time"));
    expect(screen.getByTestId("numerology-time")).toBeTruthy();
    fireEvent.press(screen.getByTestId("numerology-section-compat"));
    expect(screen.getByText("So hai bản đồ")).toBeTruthy();
  });

  test("Viết vào Nhật ký passes the approved question only, never the date or name", () => {
    const onWriteJournal = jest.fn();
    const onEvent = jest.fn();
    const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onWriteJournal={onWriteJournal} onEvent={onEvent} onBack={jest.fn()} />);
    fireEvent.changeText(screen.getByLabelText("Họ tên khai sinh"), "Nguyễn Văn An");
    fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
    fireEvent.press(screen.getByTestId("numerology-write-journal"));
    expect(onWriteJournal).toHaveBeenCalledTimes(1);
    const prompt = (onWriteJournal.mock.calls[0] as unknown[])[0] as string;
    expect(prompt.length).toBeGreaterThan(5);
    expect(prompt).not.toMatch(/Nguy|Văn|2000|15\/03/);
    expect(onEvent).toHaveBeenCalledWith("numerology_journal_opened");
  });

  test("without a journal handler there is no journal button", () => {
    const screen = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
    fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
    expect(screen.queryByTestId("numerology-write-journal")).toBeNull();
  });
});

test("TG2a: opened from Tarot with a profile date, a guest lands on Nhịp with the cue; otherwise the screen opens as before", () => {
  const fromTarot = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" openOnTime onBack={jest.fn()} />);
  expect(fromTarot.getByTestId("numerology-time")).toBeTruthy();
  expect(fromTarot.getByTestId("time-arrived-cue")).toBeTruthy();
  const normal = render(<NumerologyScreen language="vi" initialBirthDate="2000-03-15" onBack={jest.fn()} />);
  expect(normal.queryByTestId("numerology-time")).toBeNull();
});

test("TG2a: from Tarot without a birth date the input comes first, then Nhịp", () => {
  const screen = render(<NumerologyScreen language="vi" initialBirthDate="" openOnTime onBack={jest.fn()} />);
  expect(screen.queryByTestId("numerology-time")).toBeNull();
  enter(screen, "15", "3", "2000");
  fireEvent.press(screen.getByText("Xem bản đồ số của mình"));
  expect(screen.getByTestId("numerology-time")).toBeTruthy();
});

test("TG2a: from Tarot with a saved name, the map waits for the name and still opens on Nhịp", async () => {
  const storage = memoryStorage();
  const screen = render(<NumerologyScreen language="vi" storage={storage} initialBirthDate="2000-03-15" openOnTime onBack={jest.fn()} />);
  await waitFor(() => expect(screen.getByTestId("numerology-time")).toBeTruthy());
});
