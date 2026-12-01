import React from "react";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { buildNumerologyMap } from "../calc";
import { NumerologyTime, YEAR_HIGHLIGHT_MS, calcValues, digitSteps } from "../NumerologyTime";
import { StyleSheet } from "react-native";
import { colors } from "../../../theme";
import { tg1Copy } from "../copy/tg1";
import { numerologyTimeFitStorageKey, readTimeFit, timeFitNoteMax } from "../timeFit";

// TG1 "Nhịp thời gian": boards tg1-Main and tg1-States (Owner design approval 30/11/2026).

const map = buildNumerologyMap("2000-03-15")!;
const nov = { year: 2026, month: 11, day: 23 };

function makeStorage(initial: Record<string, unknown> = {}) {
  const data: Record<string, unknown> = { ...initial };
  const box = { data, fail: false } as { data: Record<string, unknown>; fail: boolean; loadJson: any; saveJson: any };
  box.loadJson = jest.fn(async (key: string, fallback: unknown) => (key in data ? data[key] : fallback));
  box.saveJson = jest.fn(async (key: string, value: unknown) => {
    if (box.fail) throw new Error("disk full");
    data[key] = value;
  });
  return box;
}

const vi = tg1Copy("vi");

async function renderTime(props: Partial<React.ComponentProps<typeof NumerologyTime>> = {}) {
  const screen = render(<NumerologyTime map={map} language="vi" today={nov} {...props} />);
  await act(async () => { await Promise.resolve(); });
  return screen;
}

describe("TG1 layout", () => {
  test("labels each block by span, keeps the order day, month, year, background, and shows the explainer on a first visit", async () => {
    const storage = makeStorage();
    const screen = await renderTime({ storage });
    expect(screen.getByText(vi.title)).toBeTruthy();
    expect(screen.getAllByLabelText("HÔM NAY · 1 ngày").length).toBeGreaterThan(0); // explainer row + day card
    expect(screen.getByText("Ngày cá nhân 8 · 23/11")).toBeTruthy();
    expect(screen.getByText("Tháng cá nhân 3 · tháng 11")).toBeTruthy();
    expect(screen.getByText("Năm cá nhân 1 · 2026 · Năm gieo hạt")).toBeTruthy();
    expect(screen.getByText(vi.yearGeneric(1))).toBeTruthy();
    expect(screen.getByText(vi.monthsPassed(10))).toBeTruthy();
    expect(screen.getByText("Bạn 26 tuổi, đã đi khoảng 26 năm trong giai đoạn này. Theo cách tính, giai đoạn kế tiếp bắt đầu quanh tuổi 35.")).toBeTruthy();
    expect(screen.getAllByLabelText("NỀN NHIỀU NĂM · giai đoạn này 35 năm").length).toBeGreaterThan(0); // stages chip
    expect(screen.getByTestId("time-how-body")).toBeTruthy();
    expect(screen.getByText(vi.footer)).toBeTruthy();
    // Opening the explainer once is remembered on this device.
    await waitFor(() => expect(readTimeFit(storage.data[numerologyTimeFitStorageKey]).howSeen).toBe(true));
  });

  test("the explainer is collapsed on later visits and opens in place", async () => {
    const storage = makeStorage({ [numerologyTimeFitStorageKey]: { schemaVersion: 1, howSeen: true, entries: {} } });
    const screen = await renderTime({ storage });
    expect(screen.queryByTestId("time-how-body")).toBeNull();
    fireEvent.press(screen.getByTestId("time-how"));
    expect(screen.getByTestId("time-how-body")).toBeTruthy();
  });

  test("days and months never ask; a guest gets no fit question at all", async () => {
    const screen = await renderTime();
    expect(screen.queryByTestId("fit-year")).toBeNull();
    expect(screen.queryByTestId("fit-stage")).toBeNull();
    expect(screen.getByTestId("personal-day")).toBeTruthy();
  });

  test("in January and February the year question waits", async () => {
    const screen = await renderTime({ storage: makeStorage(), today: { year: 2027, month: 2, day: 10 } });
    expect(screen.getByTestId("fit-year-too-early")).toBeTruthy();
    expect(screen.queryByTestId("fit-year")).toBeNull();
    expect(screen.getByTestId("fit-stage")).toBeTruthy();
  });

  test("other stages and challenges are rows that open in place", async () => {
    const screen = await renderTime({ storage: makeStorage() });
    expect(screen.getByText("Khoảng tuổi 35–43 · từ khoảng năm 2035")).toBeTruthy();
    expect(screen.getByText("Thử thách 1 · số 3 · khoảng tuổi 0–34")).toBeTruthy();
    expect(screen.getByText(vi.challengeBadge)).toBeTruthy();
    fireEvent.press(screen.getByLabelText("Giai đoạn 2 · số 8. Khoảng tuổi 35–43 · từ khoảng năm 2035"));
    expect(screen.getByTestId("pinnacle-2").props.children).toBeTruthy();
  });

  test("a stage that just began does not ask yet; a middle stage counts year k of 9", async () => {
    const just = await renderTime({ storage: makeStorage(), today: { year: 2035, month: 4, day: 1 } });
    expect(just.getByText(vi.justStarted)).toBeTruthy();
    expect(just.getByTestId("fit-stage-too-early")).toBeTruthy();
    expect(just.queryByTestId("fit-stage")).toBeNull();
    just.unmount();
    const mid = await renderTime({ storage: makeStorage(), today: { year: 2038, month: 6, day: 1 } });
    expect(mid.getByText("Bạn 38 tuổi, đang ở năm thứ 4 trong 9 năm của giai đoạn này.")).toBeTruthy();
    expect(mid.getByText(vi.stageAskLater)).toBeTruthy();
  });

  test("English uses year or years correctly", async () => {
    const screen = await renderTime({ language: "en", storage: makeStorage(), today: { year: 2054, month: 6, day: 1 } });
    expect(screen.getByText("You are 54, in the fourth stage, which runs from age 53 onward; you are about 1 year into it.")).toBeTruthy();
  });
});

describe("TG1 fit choice (device only)", () => {
  test("no button is preselected; Khớp saves at once with the date and offers the Journal", async () => {
    const storage = makeStorage();
    const onWriteJournal = jest.fn();
    const screen = await renderTime({ storage, onWriteJournal });
    for (const choice of ["fits", "partly", "notFit"]) {
      expect(screen.getByTestId(`fit-year-${choice}`).props.accessibilityState).toMatchObject({ selected: false });
    }
    await act(async () => { fireEvent.press(screen.getByTestId("fit-year-fits")); });
    expect(screen.getByTestId("fit-year-fits").props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByTestId("fit-year-saved").props.children).toContain("Đã ghi “Khớp”");
    const saved = readTimeFit(storage.data[numerologyTimeFitStorageKey]);
    expect(saved.entries.year).toMatchObject({ scope: "year", cycleKey: "2026-1", choice: "fits" });
    fireEvent.press(screen.getByTestId("fit-year-journal"));
    expect(onWriteJournal).toHaveBeenCalledWith(vi.yearAsk(10));
  });

  test("Một phần opens an optional note; the note is saved on the device and capped", async () => {
    const storage = makeStorage();
    const screen = await renderTime({ storage });
    await act(async () => { fireEvent.press(screen.getByTestId("fit-stage-partly")); });
    fireEvent.changeText(screen.getByTestId("fit-stage-note"), "Phần đầu khớp.");
    await act(async () => { fireEvent.press(screen.getByTestId("fit-stage-note-save")); });
    expect(screen.getByTestId("fit-stage-note-saved")).toBeTruthy();
    expect(readTimeFit(storage.data[numerologyTimeFitStorageKey]).entries.stage).toMatchObject({ choice: "partly", note: "Phần đầu khớp.", cycleKey: "1-9-0" });
    expect(screen.getByTestId("fit-stage-note").props.maxLength).toBe(timeFitNoteMax);
  });

  test("Không khớp answers without defending the reading and only opens a note on request", async () => {
    const screen = await renderTime({ storage: makeStorage() });
    await act(async () => { fireEvent.press(screen.getByTestId("fit-year-notFit")); });
    expect(screen.getByText(vi.notFitReply)).toBeTruthy();
    expect(screen.queryByTestId("fit-year-note")).toBeNull();
    fireEvent.press(screen.getByTestId("fit-year-note-open"));
    expect(screen.getByTestId("fit-year-note")).toBeTruthy();
  });

  test("return visit: last choice with date, note hidden until asked, choose again, clear after confirm", async () => {
    const storage = makeStorage({ [numerologyTimeFitStorageKey]: { schemaVersion: 1, howSeen: true, entries: {
      stage: { scope: "stage", cycleKey: "1-9-0", choice: "notFit", note: "Ghi chú riêng.", savedAt: "2026-11-29T08:00:00.000Z" }
    } } });
    const screen = await renderTime({ storage });
    expect(screen.getByTestId("fit-stage-last").props.children).toBe("Lần trước bạn ghi “Không khớp” · 29/11/2026");
    expect(screen.queryByText("Ghi chú riêng.")).toBeNull();
    fireEvent.press(screen.getByTestId("fit-stage-toggle-note"));
    expect(screen.getByText("Ghi chú riêng.")).toBeTruthy();
    fireEvent.press(screen.getByTestId("fit-stage-clear"));
    expect(screen.getByText(vi.clearConfirm)).toBeTruthy();
    fireEvent.press(screen.getByTestId("fit-stage-clear-keep"));
    expect(readTimeFit(storage.data[numerologyTimeFitStorageKey]).entries.stage).toBeTruthy();
    fireEvent.press(screen.getByTestId("fit-stage-clear"));
    await act(async () => { fireEvent.press(screen.getByTestId("fit-stage-clear-yes")); });
    expect(readTimeFit(storage.data[numerologyTimeFitStorageKey]).entries.stage).toBeUndefined();
    expect(screen.getByTestId("fit-stage-notFit").props.accessibilityState).toMatchObject({ selected: false });
  });

  test("Chọn lại shows the three buttons with the saved one pressed", async () => {
    const storage = makeStorage({ [numerologyTimeFitStorageKey]: { schemaVersion: 1, howSeen: true, entries: {
      year: { scope: "year", cycleKey: "2026-1", choice: "fits", savedAt: "2026-11-29T08:00:00.000Z" }
    } } });
    const screen = await renderTime({ storage });
    fireEvent.press(screen.getByTestId("fit-year-again"));
    expect(screen.getByTestId("fit-year-fits").props.accessibilityState).toMatchObject({ selected: true });
  });

  test("a choice from last year is not shown as this year's", async () => {
    const storage = makeStorage({ [numerologyTimeFitStorageKey]: { schemaVersion: 1, howSeen: true, entries: {
      year: { scope: "year", cycleKey: "2025-9", choice: "fits", savedAt: "2025-11-29T08:00:00.000Z" }
    } } });
    const screen = await renderTime({ storage });
    expect(screen.queryByTestId("fit-year-last")).toBeNull();
    expect(screen.getByTestId("fit-year-fits").props.accessibilityState).toMatchObject({ selected: false });
  });

  test("save error: nothing looks chosen, the message names the choice, and Thử lưu lại works", async () => {
    const storage = makeStorage({ [numerologyTimeFitStorageKey]: { schemaVersion: 1, howSeen: true, entries: {} } });
    const screen = await renderTime({ storage });
    storage.fail = true;
    await act(async () => { fireEvent.press(screen.getByTestId("fit-year-fits")); });
    expect(screen.getByTestId("fit-year-error").props.children).toBe(vi.saveError("Khớp"));
    expect(screen.getByTestId("fit-year-fits").props.accessibilityState).toMatchObject({ selected: false });
    storage.fail = false;
    await act(async () => { fireEvent.press(screen.getByTestId("fit-year-retry")); });
    expect(screen.queryByTestId("fit-year-error")).toBeNull();
    expect(screen.getByTestId("fit-year-saved")).toBeTruthy();
  });
});

describe("readTimeFit", () => {
  test("drops unknown shapes, bad choices and caps notes", () => {
    expect(readTimeFit(null).entries).toEqual({});
    expect(readTimeFit({ schemaVersion: 2 }).entries).toEqual({});
    const state = readTimeFit({ schemaVersion: 1, howSeen: true, entries: {
      year: { scope: "year", cycleKey: "2026-1", choice: "maybe", savedAt: "2026-11-29T08:00:00.000Z" },
      stage: { scope: "stage", cycleKey: "1-9-0", choice: "partly", note: "x".repeat(5000), savedAt: "2026-11-29T08:00:00.000Z" }
    } });
    expect(state.entries.year).toBeUndefined();
    expect(state.entries.stage?.note).toHaveLength(timeFitNoteMax);
  });
});

describe("TG1.1 Cách tính and review line", () => {
  test("digit steps show the arrow only when the number changes", () => {
    expect(digitSteps(15)).toBe("1+5");
    expect(digitSteps(2026)).toBe("2+0+2+6 = 10 → 1");
    const v = calcValues(map, nov);
    expect(v.date).toBe("15/03/2000");
    expect(v.dayText).toBe("15 → 6 (1+5)");
    expect(v.monthText).toBe("3");
    expect(v.yearText).toBe("2026 → 1 (2+0+2+6 = 10 → 1)");
    expect([v.d, v.m, v.yR, v.py, v.pm, v.pd]).toEqual([6, 3, 1, 1, 3, 8]);
    expect(v.sumPrefix).toBe("10 → ");
    expect(v.p).toEqual(["9", "8", "8", "5"]);
    expect([v.firstEnd, v.root, v.p4From]).toEqual([34, 2, 53]);
    expect(v.c).toEqual([3, 4, 1, 1]);
  });

  test("TG1.2 B4: the age line names a master life path and its reduction; other paths stay short", () => {
    const ageLine = (birth: string, lang: "vi" | "en") => {
      const steps = tg1Copy(lang).calc(calcValues(buildNumerologyMap(birth)!, nov)).steps;
      return steps[4].lines[0].map((seg) => (typeof seg === "string" ? seg : seg.b)).join("");
    };
    expect(calcValues(map, nov).lifePath).toBe(11);
    expect(ageLine("2000-03-15", "vi")).toBe("giai đoạn 1 kéo đến hết tuổi 34 (36 − 2). Số chủ đạo của bạn là 11; khi tính mốc tuổi, số này được rút về một chữ số (11 → 2).");
    expect(ageLine("2000-03-15", "en")).toContain("Your life path number is 11; when working out age milestones, it is reduced to one digit (11 → 2).");
    expect(ageLine("1990-03-15", "vi")).toBe("giai đoạn 1 kéo đến hết tuổi 35 (36 − số chủ đạo 1).");
    expect(ageLine("1990-03-15", "en")).toBe("stage 1 runs through age 35 (36 − your life path number 1).");
  });

  test("TG1.2 B1 and B5 copy", () => {
    expect(tg1Copy("vi").saved("Khớp", "01/12/2026")).toBe("Đã ghi “Khớp” · 01/12/2026 · chỉ lưu trên máy này.");
    expect(tg1Copy("vi").stagesOriginal).toContain("không có nghĩa bạn đang ở lúc cao nhất");
    expect(tg1Copy("en").stagesOriginal).toContain("doesn't mean you are at your highest point");
  });

  test("the Cách tính fold starts closed and opens on tap", async () => {
    const screen = await renderTime({ storage: makeStorage() });
    expect(screen.queryByTestId("time-calc-body")).toBeNull();
    expect(screen.getByTestId("time-calc").props.accessibilityState).toMatchObject({ expanded: false });
    fireEvent.press(screen.getByTestId("time-calc"));
    expect(screen.getByTestId("time-calc-body")).toBeTruthy();
    expect(screen.getByTestId("time-calc").props.accessibilityState).toMatchObject({ expanded: true });
    expect(screen.queryByText("NHỊP THỜI GIAN")).toBeNull();
  });

  test("after a saved choice, mục Nhật ký opens the Journal", async () => {
    const onOpenJournal = jest.fn();
    const screen = await renderTime({ storage: makeStorage(), onOpenJournal });
    await act(async () => { fireEvent.press(screen.getByTestId("fit-year-fits")); });
    expect(screen.getByTestId("fit-year-review")).toBeTruthy();
    fireEvent.press(screen.getByTestId("fit-year-open-journal"));
    expect(onOpenJournal).toHaveBeenCalledTimes(1);
  });
});

describe("TG2a Số của bạn lúc này and arrival from Tarot", () => {
  test("the current numbers sit above Đọc thế nào with a gloss and one TalkBack label", async () => {
    const screen = await renderTime({ storage: makeStorage() });
    const stage = calcValues(map, nov).p[0];
    expect(screen.getByText(vi.nowLead)).toBeTruthy();
    expect(screen.getByTestId("time-now-line").props.children).toBe(`Ngày 8 · Tháng 3 · Năm 1 · Giai đoạn hiện tại: số ${stage}`);
    expect(screen.getByText(vi.nowGloss)).toBeTruthy();
    expect(screen.getByLabelText(`Số của bạn lúc này: ngày cá nhân 8, tháng cá nhân 3, năm cá nhân 1, giai đoạn đời hiện tại là số ${stage}`)).toBeTruthy();
    const json = JSON.stringify(screen.toJSON());
    expect(json.indexOf(vi.nowLead)).toBeLessThan(json.indexOf(vi.how));
  });

  test("no cue and no highlight on a normal visit", async () => {
    const screen = await renderTime({ storage: makeStorage() });
    expect(screen.queryByTestId("time-arrived-cue")).toBeNull();
    expect(StyleSheet.flatten(screen.getByTestId("personal-year").props.style).borderColor).not.toBe(colors.gold);
  });

  test("from Tarot: the cue sits above the year card, which glows gold for 2 s", async () => {
    jest.useFakeTimers();
    try {
      const screen = render(<NumerologyTime map={map} language="vi" today={nov} arrivedFromTarot focusYear onFocusYear={jest.fn()} />);
      expect(screen.getByText(vi.arrivedCue)).toBeTruthy();
      fireEvent(screen.getByTestId("time-arrived-anchor"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 360, height: 40 } } });
      await act(async () => { await Promise.resolve(); });
      expect(StyleSheet.flatten(screen.getByTestId("personal-year").props.style).borderColor).toBe(colors.gold);
      act(() => { jest.advanceTimersByTime(YEAR_HIGHLIGHT_MS); });
      expect(StyleSheet.flatten(screen.getByTestId("personal-year").props.style).borderColor).not.toBe(colors.gold);
    } finally {
      jest.useRealTimers();
    }
  });
});
