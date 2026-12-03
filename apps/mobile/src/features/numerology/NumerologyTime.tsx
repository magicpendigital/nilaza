import React, { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, findNodeHandle, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, typography } from "../../theme";
import { useMotionPreference } from "../../a2ui/useMotionPreference";
import type { Language } from "../../types";
import { challenges, completedAge, currentPinnacleIndex, localToday, personalCycles, pinnacles, reduceNumber, type CalendarDay, type NumerologyMap, type Pinnacle } from "./calc";
import { challengeFrame, challengeLine, personalDayLine, personalMonthLine, personalYearBlock, pinnacleNumberLine, pinnacleStageLine } from "./content";
import { tg1Copy, type CalcSeg, type CalcValues, type FitChoice, type TierId } from "./copy/tg1";
import {
  emptyTimeFit,
  entryFor,
  loadTimeFit,
  saveTimeFit,
  stageCycleKey,
  timeFitNoteMax,
  withEntry,
  withoutEntry,
  yearCycleKey,
  type FitEntry,
  type FitScope,
  type TimeFitState,
  type TimeFitStorage
} from "./timeFit";

// TG1 "Nhịp thời gian" (Owner design approval 30/11/2026, canvas boards tg1-Main and tg1-States), revised by TG1.1
// (Owner "Duyệt TG1.1" 30/11/2026, boards tg11-Main and tg11-Devices): shorter "Đọc thế nào", a collapsed "Cách tính"
// fold built from calc.ts, the line saying where a saved choice shows again (with a link to the Journal), stage 1
// length = toAge + 1 years, type scale and font-scale caps from tg11-Devices.
// Numbers come from calc.ts on the device. The fit choice and note are kept in this device's account storage only;
// a guest has no account storage, so the fit question is not shown to a guest.

const teal = colors.tealOnDark;
const card = colors.surfaceContainer;
const low = colors.surfaceLow;
const goldHairline = "rgba(201, 164, 92, 0.5)";

type Copy = ReturnType<typeof tg1Copy>;

// tg11-Devices font-scale caps: navigation chrome (chips) 1.3, headings, buttons and rows 1.5, reading text uncapped.
const capChrome = 1.3;
const capHead = 1.5;

type Props = {
  map: NumerologyMap;
  language: Language;
  /** For tests; defaults to the device's local date. */
  today?: CalendarDay;
  /** Account storage. A guest passes nothing and no fit question is shown. */
  storage?: TimeFitStorage;
  onWriteJournal?: (prompt: string) => void;
  /** Opens the Journal list (TG1-48 link "mục Nhật ký"). */
  onOpenJournal?: () => void;
  /** TG2a: opened from the Tarot far-span card; shows a cue above the year card. */
  arrivedFromTarot?: boolean;
  /** TG2a: once, after layout, report the year card's window y so the screen can scroll to it. */
  focusYear?: boolean;
  onFocusYear?: (windowY: number) => void;
};

const pad = (n: number) => String(n).padStart(2, "0");
const shortDate = (iso: string) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

const digitSum = (n: number) => String(n).split("").reduce((sum, d) => sum + Number(d), 0);

/** "1+5" or "2+0+2+6 = 10 → 1": the digit steps of a one-digit reduction (no 11/22), for the Cách tính fold. */
export function digitSteps(n: number): string {
  let text = String(n).split("").join("+");
  const chain: number[] = [];
  let value = digitSum(n);
  while (value > 9) {
    chain.push(value);
    value = digitSum(value);
  }
  if (chain.length) text += ` = ${chain.join(" → ")} → ${value}`;
  return text;
}

/** Display rule of TG1.1: "→" and the bracketed steps only when the number changes. */
const reducedText = (raw: number) => {
  const value = reduceNumber(raw, false);
  return raw === value ? String(raw) : `${raw} → ${value} (${digitSteps(raw)})`;
};
const sumPrefix = (sum: number, result: number) => (sum === result ? "" : `${sum} → `);

export function calcValues(map: NumerologyMap, today: CalendarDay): CalcValues {
  const { birth } = map;
  const single = (n: number) => reduceNumber(n, false);
  const cycles = personalCycles(birth, today);
  const stages = pinnacles(birth);
  const d = single(birth.day);
  const m = single(birth.month);
  const yR = single(today.year);
  const sum = d + m + yR;
  return {
    date: `${pad(birth.day)}/${pad(birth.month)}/${birth.year}`,
    dayText: reducedText(birth.day),
    monthText: reducedText(birth.month),
    yearText: reducedText(today.year),
    d,
    m,
    yR,
    sumPrefix: sumPrefix(sum, cycles.year),
    py: cycles.year,
    M: today.month,
    pmPrefix: sumPrefix(cycles.year + today.month, cycles.month),
    pm: cycles.month,
    D: today.day,
    pdPrefix: sumPrefix(cycles.month + today.day, cycles.day),
    pd: cycles.day,
    p: [stages[0].number.label, stages[1].number.label, stages[2].number.label, stages[3].number.label],
    firstEnd: stages[0].toAge ?? 0,
    root: map.lifePath.root,
    lifePath: map.lifePath.value,
    p4From: stages[3].fromAge,
    c: challenges(birth)
  };
}

export const YEAR_HIGHLIGHT_MS = 2000;

export function NumerologyTime({ map, language, today = localToday(), storage, onWriteJournal, onOpenJournal, arrivedFromTarot = false, focusYear = false, onFocusYear }: Props) {
  const c = tg1Copy(language);
  const { fontScale, width } = useWindowDimensions();
  const stack = fontScale >= 1.5 || (fontScale >= 1.3 && width < 400);
  const cycles = personalCycles(map.birth, today);
  const year = personalYearBlock(cycles.year, language);
  const stages = pinnacles(map.birth);
  const currentIndex = currentPinnacleIndex(map.birth, today);
  const current = stages[currentIndex];
  const age = completedAge(map.birth, today);
  const tests = challenges(map.birth);

  const [fit, setFit] = useState<TimeFitState | null>(storage ? null : emptyTimeFit);
  const [howOpen, setHowOpen] = useState(true);
  const [calcOpen, setCalcOpen] = useState(false);
  const fitRef = useRef<TimeFitState>(emptyTimeFit);
  // TG2a arrival from Tarot: scroll to the year card (via the screen), focus its heading, gold border for 2 s.
  const reduceMotion = useMotionPreference();
  const anchorRef = useRef<View>(null);
  const yearHeadRef = useRef<Text>(null);
  const [laidOut, setLaidOut] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const focused = useRef(false);

  useEffect(() => {
    if (!storage) return;
    let active = true;
    void loadTimeFit(storage).then((loaded) => {
      if (!active) return;
      fitRef.current = loaded;
      setFit(loaded);
      setHowOpen(!loaded.howSeen);
      if (!loaded.howSeen) {
        const seen = { ...loaded, howSeen: true };
        fitRef.current = seen;
        void saveTimeFit(storage, seen).catch(() => undefined);
      }
    });
    return () => { active = false; };
  }, [storage]);

  const persist = useCallback(async (next: TimeFitState) => {
    if (!storage) return false;
    try {
      await saveTimeFit(storage, next);
      fitRef.current = next;
      setFit(next);
      return true;
    } catch {
      return false;
    }
  }, [storage]);

  const saveChoice = (scope: FitScope, cycleKey: string) => async (choice: FitChoice) => {
    const before = entryFor(fitRef.current, scope, cycleKey);
    return persist(withEntry(fitRef.current, { scope, cycleKey, choice, note: before?.note, savedAt: new Date().toISOString() }));
  };
  const saveNote = (scope: FitScope, cycleKey: string) => async (note: string) => {
    const before = entryFor(fitRef.current, scope, cycleKey);
    if (!before) return false;
    return persist(withEntry(fitRef.current, { ...before, note }));
  };
  const clear = (scope: FitScope) => async () => persist(withoutEntry(fitRef.current, scope));

  const monthsPassed = today.month - 1;
  const yearKey = yearCycleKey(today.year, cycles.year);
  const stageKey = stageCycleKey(current.stage, current.number.label, current.fromAge);
  const yearsInStage = age - current.fromAge;
  const justStarted = current.stage > 1 && yearsInStage < 1;
  const stageMeta = justStarted
    ? c.stageJust(age)
    : current.stage === 1
      ? c.stageFirst(age, (current.toAge ?? 0) + 1)
      : current.stage === 4
        ? c.stageFourth(age, current.fromAge, yearsInStage)
        : c.stageMiddle(age, yearsInStage + 1);
  // Stage 1 runs from age 0 through toAge inclusive, so it lasts toAge + 1 years (35 years when it ends at 34).
  const stageBar = current.toAge === null || justStarted
    ? null
    : current.stage === 1
      ? { done: age, total: current.toAge + 1 }
      : { done: yearsInStage, total: 9 };
  const backgroundSpan = current.toAge === null
    ? c.backgroundFrom(current.fromAge)
    : c.backgroundStageYears(current.stage === 1 ? current.toAge + 1 : 9);
  const calc = calcOpen ? c.calc(calcValues(map, today)) : null;

  const ready = Boolean(storage) && fit !== null;

  // Wait for the saved state (it can fold "Đọc thế nào" and move the card) and the layout, then go once.
  const loaded = fit !== null;
  useEffect(() => {
    if (!focusYear || focused.current || !loaded || !laidOut) return;
    focused.current = true;
    const frame = setTimeout(() => {
      anchorRef.current?.measureInWindow?.((_x, y) => onFocusYear?.(y));
      const node = yearHeadRef.current ? findNodeHandle(yearHeadRef.current) : null;
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }, 0);
    // The border shows only when motion is allowed; the preference may resolve after this runs.
    setHighlight(true);
    return () => clearTimeout(frame);
  }, [focusYear, loaded, laidOut, onFocusYear]);
  useEffect(() => {
    if (!highlight) return;
    const timer = setTimeout(() => setHighlight(false), YEAR_HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [highlight]);
  const askProps = { c, stack, onWriteJournal, onOpenJournal };

  return (
    <View testID="numerology-time" style={s.stack}>
      <View style={s.sec}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={capHead} style={[s.h1, width < 360 && s.h1Narrow]}>{c.title}</Text>
        <Text style={s.body}>{c.intro}</Text>
        <View
          testID="time-now"
          accessible
          accessibilityLabel={c.nowA11y(cycles.day, cycles.month, cycles.year, current.number.label)}
          style={s.now}
        >
          <Text maxFontSizeMultiplier={capHead} style={s.nowLead}>{c.nowLead}</Text>
          <Text testID="time-now-line" maxFontSizeMultiplier={capHead} style={s.nowLine}>{c.nowLine(cycles.day, cycles.month, cycles.year, current.number.label)}</Text>
          <Text style={s.meta}>{c.nowGloss}</Text>
        </View>
        <Pressable
          testID="time-how"
          accessibilityRole="button"
          accessibilityState={{ expanded: howOpen }}
          onPress={() => setHowOpen((open) => !open)}
          style={s.how}
        >
          <Text maxFontSizeMultiplier={capHead} style={s.howText}>{c.how}</Text>
          <Ionicons name={howOpen ? "chevron-up" : "chevron-down"} size={18} color={colors.onSurface} />
        </Pressable>
        {howOpen ? (
          <View testID="time-how-body" style={s.howBody}>
            {(["day", "month", "year", "background"] as TierId[]).map((tier) => (
              <View key={tier} style={s.howRow}>
                <Chip tier={tier} span={tier === "background" ? "" : c.tierSpan[tier]} c={c} />
                <Text style={s.meta}>{c.howRows[tier]}</Text>
              </View>
            ))}
            <Text style={s.meta}>{c.howBars}</Text>
            <Text style={s.meta}>{c.howNotFit}</Text>
          </View>
        ) : null}
        <Pressable
          testID="time-calc"
          accessibilityRole="button"
          accessibilityState={{ expanded: calcOpen }}
          onPress={() => setCalcOpen((open) => !open)}
          style={s.how}
        >
          <Text maxFontSizeMultiplier={capHead} style={s.howText}>{c.calcTitle}</Text>
          <Ionicons name={calcOpen ? "chevron-up" : "chevron-down"} size={18} color={colors.onSurface} />
        </Pressable>
        {calc ? (
          <View testID="time-calc-body" style={s.howBody}>
            <Text style={s.meta}>{calc.intro}</Text>
            {calc.steps.map((step) => (
              <View key={step.head} style={s.step}>
                <Text style={s.stepHead}>{step.head}</Text>
                {step.rule ? <Text style={s.stepRule}>{step.rule}</Text> : null}
                {step.lines.map((line, i) => <CalcLine key={i} segs={line} />)}
              </View>
            ))}
            <Text style={s.meta}>{calc.closing}</Text>
          </View>
        ) : null}
      </View>

      <View style={s.sec}>
        <View testID="personal-day" style={s.card}>
          <Chip tier="day" span={c.tierSpan.day} c={c} />
          <Text accessibilityRole="header" maxFontSizeMultiplier={capHead} style={s.h2}>{c.dayHead(cycles.day, pad(today.day), pad(today.month))}</Text>
          <Text style={s.body}>{`${personalDayLine(cycles.day, language)} ${c.dayTouch}`}</Text>
        </View>

        <View testID="personal-month" style={s.card}>
          <Chip tier="month" span={c.tierSpan.month} c={c} />
          <Text accessibilityRole="header" maxFontSizeMultiplier={capHead} style={s.h2}>{c.monthHead(cycles.month, today.month)}</Text>
          <Text style={s.body}>{`${personalMonthLine(cycles.month, language)} ${c.monthLayer}`}</Text>
        </View>

        {arrivedFromTarot ? (
          <View testID="time-arrived-anchor" ref={anchorRef} onLayout={() => setLaidOut(true)}>
            <Text testID="time-arrived-cue" style={s.meta}>{c.arrivedCue}</Text>
          </View>
        ) : null}
        <View
          ref={arrivedFromTarot ? undefined : anchorRef}
          onLayout={arrivedFromTarot ? undefined : () => setLaidOut(true)}
          testID="personal-year"
          style={[s.card, highlight && !reduceMotion && s.cardHighlight]}
        >
          <Chip tier="year" span={c.tierSpan.year} c={c} />
          <Text ref={yearHeadRef} accessibilityRole="header" maxFontSizeMultiplier={capHead} style={s.h2}>{c.yearHead(cycles.year, today.year, year.title)}</Text>
          <Text style={s.body}>{year.leans}</Text>
          <Text style={s.meta}>{c.yearGeneric(cycles.year)}</Text>
          <Text style={s.meta}>{c.thinkLead}</Text>
          <Text style={s.q}>{year.question}</Text>
          <Bar done={monthsPassed} total={12} label={c.monthsBarLabel(monthsPassed)} />
          <Text style={s.meta}>{c.monthsPassed(monthsPassed)}</Text>
          {today.month < 3 ? (
            <Text testID="fit-year-too-early" style={s.meta}>{c.yearTooEarly}</Text>
          ) : ready ? (
            <FitAsk
              key={yearKey}
              testID="fit-year"
              question={c.yearAsk(monthsPassed)}
              entry={entryFor(fit!, "year", yearKey)}
              onChoose={saveChoice("year", yearKey)}
              onSaveNote={saveNote("year", yearKey)}
              onClear={clear("year")}
              {...askProps}
            />
          ) : null}
        </View>
      </View>

      <View style={[s.sec, s.secGap]}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={capChrome} style={s.kicker}>{c.stagesKicker}</Text>
        <Chip tier="background" span={backgroundSpan} c={c} />
        <Text style={s.meta}>{c.stagesOriginal}</Text>
        <Text style={s.body}>{c.stagesFrame}</Text>
        <View testID={`pinnacle-${current.stage}`} style={[s.card, s.cardNow]}>
          <Text testID="pinnacle-current" style={s.badge}>{justStarted ? c.justStarted : c.currentStage}</Text>
          <Text accessibilityRole="header" maxFontSizeMultiplier={capHead} style={s.h2}>{c.stageHead(current.stage, current.fromAge, current.toAge, current.number.label)}</Text>
          {stageBar ? <Bar done={stageBar.done} total={stageBar.total} label={c.stageBarLabel(stageBar.done, stageBar.total)} /> : null}
          <Text style={s.meta}>{stageMeta}</Text>
          <Text style={s.body}>{`${pinnacleStageLine(current.stage, language)} ${pinnacleNumberLine(current.number, language)}`}</Text>
          {justStarted ? (
            <Text testID="fit-stage-too-early" style={s.meta}>{c.stageTooEarly}</Text>
          ) : ready ? (
            <FitAsk
              key={stageKey}
              testID="fit-stage"
              question={current.stage === 1 ? c.stageAskFirst : c.stageAskLater}
              entry={entryFor(fit!, "stage", stageKey)}
              onChoose={saveChoice("stage", stageKey)}
              onSaveNote={saveNote("stage", stageKey)}
              onClear={clear("stage")}
              {...askProps}
            />
          ) : null}
        </View>
        {stages.map((stage, index) => index === currentIndex ? null : (
          <StageRow key={stage.stage} stage={stage} birthYear={map.birth.year} language={language} c={c} />
        ))}
      </View>

      <View style={[s.sec, s.secGap]}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={capChrome} style={s.kicker}>{c.challengesKicker}</Text>
        <Chip tier="background" span={c.backgroundAlongside} c={c} />
        <Text style={s.body}>{challengeFrame(language)}</Text>
        {tests.map((value, index) => {
          const span = stages[index];
          if (index === currentIndex) {
            return (
              <View key={index} testID={`challenge-${index + 1}`} style={[s.card, s.cardNow]}>
                <Text style={s.badge}>{c.challengeBadge}</Text>
                <Text accessibilityRole="header" maxFontSizeMultiplier={capHead} style={s.h2}>{c.challengeHead(index + 1, value, span.fromAge, span.toAge)}</Text>
                <Text style={s.body}>{challengeLine(value, language)}</Text>
              </View>
            );
          }
          return (
            <Row
              key={index}
              testID={`challenge-${index + 1}`}
              title={c.challengeRow(index + 1, value)}
              sub={c.challengeRowAges(span.fromAge, span.toAge)}
            >
              <Text style={s.body}>{challengeLine(value, language)}</Text>
            </Row>
          );
        })}
      </View>

      <View style={s.foot}>
        {onWriteJournal ? (
          <Pressable testID="numerology-write-journal" accessibilityRole="button" onPress={() => onWriteJournal(year.question)} style={s.btnPrimary}>
            <Text maxFontSizeMultiplier={capHead} style={s.btnPrimaryText}>{c.journalButton}</Text>
          </Pressable>
        ) : null}
        <Text style={s.legal}>{c.footer}</Text>
      </View>
    </View>
  );
}

function Chip({ tier, span, c }: { tier: TierId; span: string; c: Copy }) {
  const on = { day: 1, month: 2, year: 3, background: 4 }[tier];
  return (
    <View style={s.chip} accessible accessibilityLabel={span ? `${c.tier[tier]} · ${span}` : c.tier[tier]}>
      <View style={s.scale} importantForAccessibility="no-hide-descendants">
        {[4, 6, 9, 12].map((height, i) => <View key={i} style={[s.scaleBar, { height }, i < on && s.scaleOn]} />)}
      </View>
      <Text maxFontSizeMultiplier={capChrome} style={s.chipText}>
        {c.tier[tier]}
        {span ? <Text style={s.chipSpan}>{` · ${span}`}</Text> : null}
      </Text>
    </View>
  );
}

function Bar({ done, total, label }: { done: number; total: number; label: string }) {
  const pct = total > 0 ? Math.max(0, Math.min(1, done / total)) : 0;
  return (
    <View style={s.bar} accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: total, now: Math.max(0, Math.min(total, done)) }}>
      <View style={[s.barFill, { width: `${Math.round(pct * 100)}%` }]} />
    </View>
  );
}

function Row({ testID, title, sub, children }: { testID: string; title: string; sub: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <View testID={testID} style={s.row}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${title}. ${sub}`} onPress={() => setOpen((v) => !v)} style={s.rowHead}>
        <View style={s.rowMain}>
          <Text maxFontSizeMultiplier={capHead} style={s.rowTitle}>{title}</Text>
          <Text maxFontSizeMultiplier={capHead} style={s.rowSub}>{sub}</Text>
        </View>
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={colors.muted} />
      </Pressable>
      {open ? <View style={s.rowBody}>{children}</View> : null}
    </View>
  );
}

function StageRow({ stage, birthYear, language, c }: { stage: Pinnacle; birthYear: number; language: Language; c: Copy }) {
  return (
    <Row
      testID={`pinnacle-${stage.stage}`}
      title={c.stageRow(stage.stage, stage.number.label)}
      sub={c.stageRowAges(stage.fromAge, stage.toAge, birthYear + stage.fromAge)}
    >
      <Text style={s.body}>{`${pinnacleStageLine(stage.stage, language)} ${pinnacleNumberLine(stage.number, language)}`}</Text>
    </Row>
  );
}

type AskProps = {
  testID: string;
  question: string;
  entry?: FitEntry;
  c: Copy;
  stack: boolean;
  onChoose: (choice: FitChoice) => Promise<boolean>;
  onSaveNote: (note: string) => Promise<boolean>;
  onClear: () => Promise<boolean>;
  onWriteJournal?: (prompt: string) => void;
  onOpenJournal?: () => void;
};

function CalcLine({ segs }: { segs: CalcSeg[] }) {
  return (
    <Text style={s.stepMath}>
      {segs.map((seg, i) => (typeof seg === "string" ? seg : <Text key={i} style={s.stepResult}>{seg.b}</Text>))}
    </Text>
  );
}

/** Board tg1-States: none chosen, saved Fits / Partly / Doesn't fit, return visit with the note hidden, choose again, clear, save error. */
function FitAsk({ testID, question, entry, c, stack, onChoose, onSaveNote, onClear, onWriteJournal, onOpenJournal }: AskProps) {
  // A choice saved on an earlier visit opens in the return view; a choice made now shows its reply.
  const [mode, setMode] = useState<"return" | "choose" | "replied">(entry ? "return" : "choose");
  const [failed, setFailed] = useState<FitChoice | null>(null);
  const [busy, setBusy] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [draft, setDraft] = useState(entry?.note ?? "");
  const [noteState, setNoteState] = useState<"idle" | "saved" | "failed">("idle");
  const [showNote, setShowNote] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const choose = async (choice: FitChoice) => {
    if (busy) return;
    setBusy(true);
    const ok = await onChoose(choice);
    setBusy(false);
    setFailed(ok ? null : choice);
    if (ok) {
      setMode("replied");
      setNoteOpen(choice === "partly");
      setNoteState("idle");
    }
  };
  const saveNote = async () => {
    if (busy) return;
    setBusy(true);
    const ok = await onSaveNote(draft);
    setBusy(false);
    setNoteState(ok ? "saved" : "failed");
  };
  const clear = async () => {
    if (busy) return;
    setBusy(true);
    const ok = await onClear();
    setBusy(false);
    if (ok) {
      setConfirmClear(false);
      setMode("choose");
      setDraft("");
      setShowNote(false);
      setNoteOpen(false);
      setNoteState("idle");
    }
  };

  if (mode === "return" && entry) {
    return (
      <View testID={testID} style={s.ask}>
        <Text testID={`${testID}-last`} style={s.askQ}>{c.lastTime(c.choices[entry.choice], shortDate(entry.savedAt))}</Text>
        {entry.note ? (
          <>
            <Text style={s.meta}>{c.noteHidden}</Text>
            {showNote ? <Text testID={`${testID}-note-text`} style={s.body}>{entry.note}</Text> : null}
            <Btn testID={`${testID}-toggle-note`} label={showNote ? c.hideNote : c.showNote} onPress={() => setShowNote((v) => !v)} />
          </>
        ) : null}
        <Btn testID={`${testID}-again`} label={c.chooseAgain} onPress={() => setMode("choose")} />
        {confirmClear ? (
          <View testID={`${testID}-confirm`} style={s.alert} accessibilityRole="alert">
            <Text style={s.alertText}>{c.clearConfirm}</Text>
            <View style={[s.choices, stack && s.choicesStack]}>
              <Btn testID={`${testID}-clear-yes`} label={c.clearYes} onPress={clear} flex={!stack} />
              <Btn testID={`${testID}-clear-keep`} label={c.clearKeep} onPress={() => setConfirmClear(false)} flex={!stack} />
            </View>
          </View>
        ) : (
          <Pressable testID={`${testID}-clear`} accessibilityRole="button" onPress={() => setConfirmClear(true)} style={s.link}>
            <Text maxFontSizeMultiplier={capHead} style={s.linkText}>{c.clear}</Text>
          </Pressable>
        )}
      </View>
    );
  }

  const selected = failed ? null : entry?.choice ?? null;
  return (
    <View testID={testID} style={s.ask}>
      <Text style={s.askQ}>{question}</Text>
      <View style={[s.choices, stack && s.choicesStack]} accessibilityRole="radiogroup" accessibilityLabel={c.choicesGroup}>
        {(["fits", "partly", "notFit"] as FitChoice[]).map((choice) => {
          const on = selected === choice;
          return (
            <Pressable
              key={choice}
              testID={`${testID}-${choice}`}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled: busy }}
              onPress={() => void choose(choice)}
              style={[s.choice, !stack && s.flex, on && s.choiceOn]}
            >
              <Text maxFontSizeMultiplier={capHead} style={[s.choiceText, on && s.choiceTextOn]}>{c.choices[choice]}</Text>
            </Pressable>
          );
        })}
      </View>

      {failed ? (
        <>
          <Text testID={`${testID}-error`} accessibilityRole="alert" style={[s.alert, s.alertText]}>{c.saveError(c.choices[failed])}</Text>
          <Btn testID={`${testID}-retry`} label={c.retry} onPress={() => void choose(failed)} />
        </>
      ) : null}

      {!failed && mode === "replied" && entry ? (
        <>
          <Text testID={`${testID}-saved`} accessibilityLiveRegion="polite" style={s.meta}>{c.saved(c.choices[entry.choice], shortDate(entry.savedAt))}</Text>
          <Text testID={`${testID}-review`} style={s.meta}>
            {c.reviewLine.before}
            {onOpenJournal ? (
              <Text testID={`${testID}-open-journal`} accessibilityRole="link" onPress={onOpenJournal} style={s.inlineLink}>{c.reviewLine.link}</Text>
            ) : c.reviewLine.link}
            {c.reviewLine.after}
          </Text>
          {entry.choice === "fits" && onWriteJournal ? (
            <Pressable testID={`${testID}-journal`} accessibilityRole="button" onPress={() => onWriteJournal(question)} style={s.link}>
              <Text maxFontSizeMultiplier={capHead} style={s.linkText}>{c.writeJournal}</Text>
            </Pressable>
          ) : null}
          {entry.choice === "partly" ? <Text style={s.meta}>{c.partlyPrompt}</Text> : null}
          {entry.choice === "notFit" ? (
            <>
              <Text style={s.body}>{c.notFitReply}</Text>
              <Text style={s.meta}>{c.notFitPrompt}</Text>
              {!noteOpen ? <Btn testID={`${testID}-note-open`} label={c.notFitButton} onPress={() => setNoteOpen(true)} /> : null}
            </>
          ) : null}
          {noteOpen && entry.choice !== "fits" ? (
            <>
              <TextInput
                testID={`${testID}-note`}
                accessibilityLabel={entry.choice === "partly" ? c.partlyPrompt : c.notFitPrompt}
                value={draft}
                onChangeText={(text) => { setDraft(text); setNoteState("idle"); }}
                placeholder={c.notePlaceholder}
                placeholderTextColor={colors.muted}
                multiline
                maxLength={timeFitNoteMax}
                style={s.field}
              />
              <Btn testID={`${testID}-note-save`} label={c.saveNote} onPress={() => void saveNote()} />
              {noteState === "saved" ? <Text testID={`${testID}-note-saved`} accessibilityLiveRegion="polite" style={s.meta}>{c.noteSaved}</Text> : null}
              {noteState === "failed" ? <Text accessibilityRole="alert" style={[s.alert, s.alertText]}>{c.noteSaveError}</Text> : null}
            </>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

function Btn({ testID, label, onPress, flex }: { testID: string; label: string; onPress: () => void; flex?: boolean }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={[s.btn, flex && s.flex]}>
      <Text maxFontSizeMultiplier={capHead} style={s.btnText}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  stack: { gap: 12 },
  sec: { marginTop: 8, gap: 12 },
  secGap: { marginTop: 20 },
  kicker: { color: teal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 17, letterSpacing: 1.7 },
  h1: { color: colors.onSurface, fontFamily: typography.headlineRegularFontFamily, fontSize: 28, lineHeight: 36 },
  h1Narrow: { fontSize: 26, lineHeight: 34 },
  h2: { color: colors.onSurface, fontFamily: typography.headlineRegularFontFamily, fontSize: 22, lineHeight: 30 },
  body: { color: colors.onSurface, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 24 },
  meta: { color: colors.muted, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 20 },
  q: { color: colors.onSurface, fontFamily: typography.bodyItalicFontFamily, fontSize: 18, lineHeight: 27 },
  how: { minHeight: 48, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.outline, borderRadius: 999, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  howText: { color: colors.onSurface, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22 },
  howBody: { gap: 12, padding: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: low },
  howRow: { gap: 4 },
  step: { gap: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
  stepHead: { color: teal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13, lineHeight: 20, letterSpacing: 0.5 },
  stepRule: { color: colors.muted, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 21 },
  stepMath: { color: colors.onSurface, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 23 },
  stepResult: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily },
  card: { gap: 10, padding: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: card },
  cardNow: { borderColor: goldHairline },
  cardHighlight: { borderColor: colors.gold },
  now: { gap: 4, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: goldHairline, borderRadius: 8 },
  nowLead: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13, lineHeight: 20 },
  nowLine: { color: colors.onSurface, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 22 },
  chip: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1, borderColor: colors.border, borderRadius: 999, maxWidth: "100%" },
  chipText: { flexShrink: 1, color: colors.onSurface, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 18, letterSpacing: 0.5 },
  chipSpan: { color: colors.muted, fontFamily: typography.bodyFontFamily, letterSpacing: 0 },
  scale: { flexDirection: "row", alignItems: "flex-end", gap: 2, height: 12 },
  scaleBar: { width: 3, borderRadius: 1, backgroundColor: "rgba(247, 241, 230, 0.22)" },
  scaleOn: { backgroundColor: colors.gold },
  badge: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999, overflow: "hidden", backgroundColor: colors.gold, color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 18 },
  bar: { height: 6, borderRadius: 999, backgroundColor: "rgba(247, 241, 230, 0.14)", overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 999, backgroundColor: colors.gold },
  ask: { gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  askQ: { color: colors.onSurface, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 21 },
  choices: { flexDirection: "row", gap: 8 },
  choicesStack: { flexDirection: "column" },
  flex: { flex: 1 },
  choice: { minHeight: 48, paddingHorizontal: 8, paddingVertical: 6, borderWidth: 1, borderColor: colors.outline, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  choiceOn: { borderColor: colors.ivory, backgroundColor: colors.ivory },
  choiceText: { color: colors.onSurface, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22, textAlign: "center" },
  choiceTextOn: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily },
  link: { minHeight: 48, justifyContent: "center", alignSelf: "flex-start" },
  linkText: { color: colors.gold, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22 },
  inlineLink: { color: teal, textDecorationLine: "underline" },
  btn: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: colors.outline, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  btnText: { color: colors.onSurface, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22, textAlign: "center" },
  btnPrimary: { minHeight: 54, borderRadius: 27, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  btnPrimaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 16, lineHeight: 22 },
  field: { minHeight: 88, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: colors.outline, borderRadius: 8, backgroundColor: low, color: colors.onSurface, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22, textAlignVertical: "top" },
  alert: { padding: 12, borderWidth: 1, borderColor: "rgba(201, 164, 92, 0.45)", borderRadius: 8, gap: 10 },
  alertText: { color: colors.onSurface, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20 },
  row: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: low },
  rowHead: { minHeight: 56, paddingHorizontal: 14, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  rowMain: { flex: 1, gap: 2 },
  rowTitle: { color: colors.onSurface, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22 },
  rowSub: { color: colors.muted, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 19 },
  rowBody: { paddingHorizontal: 14, paddingBottom: 14 },
  foot: { marginTop: 16, gap: 12 },
  legal: { color: colors.muted, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 19, textAlign: "center" }
});
