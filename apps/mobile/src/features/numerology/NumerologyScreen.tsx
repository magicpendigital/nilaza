import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { alpha, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { BirthDateFields } from "../astrology/BirthFields";
import { numerologyModel, type ShareRequest } from "../share/shareCardContent";
import { buildNumerologyMap, gridLayout, localToday, reduceNumber, type ArrowId, type NumerologyMap, type NumerologyNumber } from "./calc";
import { arrowLabel, arrowNotes, arrowText, chartCopy, digitReading, fill, kindFrame, kindTitle, numberBlock, numerologyContentReviewed, numerologyExtraReviewed, type NumerologyKind } from "./content";
import type { ReportPlace, ReportResume } from "./NumerologyReport";
import { cleanName, loadSavedName, nameMaxLength, saveName, type NumerologyStorage } from "./store";
import { NumerologyCompat, PrivateMessageSoon } from "./NumerologyCompat";
import { NumerologyTime } from "./NumerologyTime";
import { buildPrivateMessagePayload, type PrivateMessagePayload, type ReportPayload } from "./aiPayload";
import type { NumerologyMessageOutcome, NumerologyReportOutcome } from "../../backendClient";
import { NumerologyReport, ReportToc, type ReportTocState } from "./NumerologyReport";
import { pageCopy } from "./reportContent";
import type { ReportSectionId } from "./aiPayload";
import { loadSavedReport, type ReportStorage } from "./reportStore";

type Props = {
  language: Language;
  /** Account storage for the name. A guest passes nothing and the name stays in memory. */
  storage?: NumerologyStorage;
  /** YYYY-MM-DD from the profile, or empty. */
  initialBirthDate: string;
  onBirthDateChange?: (value: string) => void;
  onOpenShare?: (request: ShareRequest) => void;
  onEvent?: (name: string, metadata?: Record<string, string | number | boolean>) => void;
  /** Signed-in accounts only: sends the private-message payload (numbers and block ids, never the name or birth date). */
  onRequestPrivateMessage?: (payload: PrivateMessagePayload) => Promise<NumerologyMessageOutcome>;
  /** 2026-11-28: signed-in accounts only: sends the report payload (numbers, digits present, arrows and block ids). */
  onRequestReport?: (payload: ReportPayload) => Promise<NumerologyReportOutcome>;
  /** Opens the Journal pre-filled with an approved question; the name, date and numbers are not passed.
   *  `place` is given for a question of the report, so the person can be brought back to it. */
  onWriteJournal?: (prompt: string, place?: ReportPlace) => void;
  /** Coming back from the Journal: reopen the report at its questions. */
  resume?: ReportResume;
  /** True while the page shows a report written from today's numbers (the floating Oracle button steps aside). */
  onCurrentReportChange?: (shown: boolean) => void;
  /** TG1.1: "mục Nhật ký" under a saved choice opens the Journal list. */
  onOpenJournal?: () => void;
  /** TG1.1: App's Android Back asks the screen first; true means the screen handled it. */
  backHandlerRef?: { current: (() => boolean) | null };
  /** TG2a: opened from the Tarot far-span card: compute from the profile date and open on Nhịp at the year card. */
  openOnTime?: boolean;
  /** Opened from "Đọc báo cáo" (Home, Tôi là ai): compute from the profile date and scroll to the saved report. */
  openReport?: boolean;
  /** Premium is on sale and this account is free: parts 2-7 are shown locked. */
  premiumLocked?: boolean;
  onOpenPremium?: () => void;
  /** "Ai đọc được chuyện bạn kể" from the consent box. */
  onOpenPrivacy?: () => void;
  onBack: () => void;
};

const capChrome = 1.3;

type ResultSection = "you" | "chart" | "time" | "compat";

// Characters that are neither letters nor spaces: digits and symbols are skipped by the calculation, so say so.
const oddNameChars = /[0-9_@#$%^&*()+=<>/\\|~`!?;:,"[\]{}]/;

export function NumerologyScreen({ language, storage, initialBirthDate, onBirthDateChange, onOpenShare, onEvent, onRequestPrivateMessage, onRequestReport, onWriteJournal, onOpenJournal, backHandlerRef, openOnTime = false, openReport = false, premiumLocked = false, onOpenPremium, onOpenPrivacy, onBack, resume, onCurrentReportChange }: Props) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const [birthDate, setBirthDate] = useState(initialBirthDate);
  const [name, setName] = useState("");
  const [map, setMap] = useState<NumerologyMap | null>(null);
  const [shownName, setShownName] = useState("");
  // "Sửa" keeps the result in memory so back from the input returns to it on the same tab.
  const [editing, setEditing] = useState(false);
  const [section, setSection] = useState<ResultSection>(openOnTime && !resume ? "time" : "you");
  const [scrolled, setScrolled] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const scrollY = useRef(0);
  // TG2a: the scroll to the year card happens once per visit, not each time the Nhịp tab remounts.
  const [yearFocusDone, setYearFocusDone] = useState(false);
  // The saved report's contents chips are pinned here once the page has scrolled past their place.
  const [toc, setToc] = useState<ReportTocState | null>(null);
  const [pinToc, setPinToc] = useState(false);
  const tocProbeRef = useRef<((done: (windowY: number) => void) => void) | null>(null);
  const jumpRef = useRef<((id: ReportSectionId) => void) | null>(null);
  const nameTouched = useRef(false);
  const showResult = Boolean(map) && !editing;
  const currentReport = showResult && Boolean(toc?.current);
  // Scroll back once per visit, not each time the "you" tab is opened again.
  const [resumeDone, setResumeDone] = useState(false);
  // The chips follow the scroll. A jump made by the app pauses that until the next drag, so a tapped chip keeps its
  // mark even when its part is too near the end to reach the top.
  const userScrolling = useRef(true);
  const spyRef = useRef<((line: number) => void) | null>(null);

  useEffect(() => {
    onCurrentReportChange?.(currentReport);
  }, [currentReport]);
  useEffect(() => () => onCurrentReportChange?.(false), []);

  const handleBack = () => {
    if (map && editing) {
      setEditing(false);
      return true;
    }
    onBack();
    return true;
  };
  if (backHandlerRef) backHandlerRef.current = handleBack;
  useEffect(() => () => {
    if (backHandlerRef) backHandlerRef.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    onEvent?.("numerology_opened");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!storage) return;
    let live = true;
    void Promise.all([loadSavedName(storage), loadSavedReport(storage as ReportStorage)]).then(([saved, report]) => {
      // Never overwrite what the person already typed while the saved name was loading.
      if (live && saved && !nameTouched.current) setName(saved);
      // A saved report is the content of this page: show the result without asking to compute again.
      if (live && (openOnTime || openReport || (report && !nameTouched.current))) computeFrom(saved ?? "", false);
    });
    return () => { live = false; };
  }, [storage]);

  const changeBirth = (value: string) => {
    setBirthDate(value);
    if (value) onBirthDateChange?.(value);
  };

  const computeFrom = (used: string, save: boolean) => {
    const next = buildNumerologyMap(birthDate, used);
    if (!next) return;
    setMap(next);
    setEditing(false);
    setSection(openOnTime ? "time" : "you");
    setShownName(next.name ? cleanName(used).trim() : "");
    if (save && storage) void saveName(storage, used);
    onEvent?.("numerology_computed", { hasName: Boolean(next.name) });
  };
  // `withName` false is the "see the numbers from the birth date first" path: the typed name is neither used nor saved.
  const compute = (withName: boolean) => computeFrom(withName ? name : "", withName);
  // TG2a: a guest from Tarot with a profile date goes straight to Nhịp; with storage this waits for the saved name.
  useEffect(() => {
    if ((openOnTime || openReport) && !storage) computeFrom("", false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const withScrollTop = (done: (top: number) => void) => {
    const view = scrollRef.current as unknown as { measureInWindow?: (cb: (x: number, y: number) => void) => void } | null;
    view?.measureInWindow?.((_x, top) => done(top));
  };
  const scrollToWindowY = (windowY: number) => withScrollTop((top) => {
    userScrolling.current = false;
    scrollRef.current?.scrollTo({ y: Math.max(0, scrollY.current + windowY - top - 12), animated: false });
  });
  const focusYear = (windowY: number) => {
    setYearFocusDone(true);
    scrollToWindowY(windowY);
  };
  // Measured while scrolling, so blocks that change height above the report cannot leave a stale position behind.
  const checkPin = () => tocProbeRef.current?.((chipsY) => withScrollTop((top) => setPinToc(chipsY < top - 4)));

  const share = map && showResult && onOpenShare ? () => onOpenShare(shareRequest(map, language)) : undefined;
  const changeSection = (next: ResultSection) => {
    userScrolling.current = true;
    setSection(next);
    setPinToc(false);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y;
    const next = event.nativeEvent.contentOffset.y > 8;
    if (next !== scrolled) setScrolled(next);
    checkPin();
    // A part counts as "being read" once its top is in the upper part of the page.
    if (userScrolling.current && section === "you") withScrollTop((top) => spyRef.current?.(top + 120));
  };
  const dateText = map ? `${String(map.birth.day).padStart(2, "0")}/${String(map.birth.month).padStart(2, "0")}/${map.birth.year}` : "";

  return (
    <View testID="numerology-screen" style={s.root}>
      <View style={[s.pinned, scrolled && s.pinnedLine]}>
        <View style={s.bar}>
          <Pressable testID="numerology-back" accessibilityRole="button" accessibilityLabel={vi ? "Quay lại" : "Back"} onPress={handleBack} style={s.iconButton}>
            <Ionicons name="chevron-back" size={24} color={colors.ivory} />
          </Pressable>
          <Text accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={capChrome} style={s.barTitle}>{vi ? "Bản đồ số" : "Number map"}</Text>
          {share ? (
            <Pressable accessibilityRole="button" accessibilityLabel={vi ? "Chia sẻ thẻ số chủ đạo" : "Share life path card"} onPress={share} style={s.iconButton}>
              <Ionicons name="share-outline" size={22} color={colors.ivory} />
            </Pressable>
          ) : (
            <View style={s.iconButton} />
          )}
        </View>
        {showResult ? <View style={s.tabsWrap}><SectionBar value={section} onChange={changeSection} language={language} /></View> : null}
        {showResult && section === "you" && toc && pinToc ? (
          <View style={s.pinnedToc}><ReportToc idPrefix="pinned-" language={language} selected={toc.selected} onPick={(id) => jumpRef.current?.(id)} /></View>
        ) : null}
      </View>
      <ScrollView ref={scrollRef} style={s.scroll} contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled"
        onScroll={onScroll} scrollEventThrottle={32} onScrollBeginDrag={() => { userScrolling.current = true; }}>
        {!(numerologyContentReviewed && numerologyExtraReviewed) ? (
          <Text testID="numerology-draft-note" style={s.draft}>
            {vi ? "Bản thử: phần diễn giải đang chờ người duyệt chuyên môn. Hãy đọc như một gợi ý để tự soi." : "Test version: the readings are waiting for an expert reviewer. Read them as prompts for reflection."}
          </Text>
        ) : null}
        {map && showResult ? (<>
          <View style={s.metaline}>
            <Text testID="numerology-meta" style={s.metaText}>{shownName ? `${shownName} · ${dateText}` : dateText}</Text>
            <Pressable testID="numerology-edit" accessibilityRole="button" accessibilityLabel={vi ? "Sửa ngày sinh và họ tên" : "Edit birth date and name"}
              onPress={() => setEditing(true)} style={s.edit}>
              <Text maxFontSizeMultiplier={1.5} style={s.editText}>{vi ? "Sửa" : "Edit"}</Text>
            </Pressable>
          </View>
          <Result map={map} language={language} section={section} onShare={share} onAddName={() => setEditing(true)}
            // No metadata: the other person's date, name and numbers never reach an event.
            onCompared={() => onEvent?.("numerology_compat_compared")} onRequestPrivateMessage={onRequestPrivateMessage}
            reportStorage={storage as ReportStorage | undefined} onOpenJournal={onOpenJournal}
            arrivedFromTarot={openOnTime} focusYear={openOnTime && !yearFocusDone} onFocusYear={focusYear}
            hasReport={toc !== null} currentReport={Boolean(toc?.current)} onCompare={() => changeSection("compat")}
            report={(beforeFooter) => <NumerologyReport map={map} language={language} storage={storage as ReportStorage | undefined} onRequestReport={onRequestReport}
              onWriteJournal={onWriteJournal ? (prompt, place) => { onEvent?.("numerology_journal_opened"); onWriteJournal(prompt, place); } : undefined}
              resume={resume} scrollToResume={!resumeDone} onResumed={() => setResumeDone(true)} beforeFooter={beforeFooter} spyRef={spyRef}
              onOpenPrivacy={onOpenPrivacy} locked={premiumLocked} onOpenPremium={onOpenPremium}
              how={<HowTo title={pageCopy(language).page.calcLink} open={vi ? "Mở ra để xem" : "Open to see"} lines={howLines(map, vi)} />}
              focus={openReport && !resume} onScrollTo={scrollToWindowY} onToc={setToc} tocProbeRef={tocProbeRef} jumpRef={jumpRef} />}
            onWriteJournal={onWriteJournal ? (prompt) => { onEvent?.("numerology_journal_opened"); onWriteJournal(prompt); } : undefined} />
        </>) : (
          <Input
            language={language}
            birthDate={birthDate}
            birthPrefilled={Boolean(initialBirthDate)}
            name={name}
            onBirthDate={changeBirth}
            onName={(value) => { nameTouched.current = true; setName(cleanName(value)); }}
            onCompute={compute}
          />
        )}
      </ScrollView>
    </View>
  );
}

function shareRequest(map: NumerologyMap, language: Language): ShareRequest {
  const block = numberBlock(map.lifePath, language);
  return {
    model: numerologyModel({
      language,
      lifePath: map.lifePath.label,
      birthday: map.birthday.label,
      expression: map.name?.expression.label,
      lifePathTitle: block.title,
      lifePathRoot: map.lifePath.root,
      light: block.light,
      question: block.question
    }),
    primary: "image"
  };
}

function Input({ language, birthDate, birthPrefilled, name, onBirthDate, onName, onCompute }: {
  language: Language; birthDate: string; birthPrefilled: boolean; name: string;
  onBirthDate: (value: string) => void; onName: (value: string) => void; onCompute: (withName: boolean) => void;
}) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const [how, setHow] = useState(false);
  const ready = Boolean(buildNumerologyMap(birthDate));
  return (
    <View style={s.stack}>
      <View style={s.stackSm}>
        <Text accessibilityRole="header" style={s.h1}>{vi ? "Bản đồ số của bạn" : "Your number map"}</Text>
        <Text style={s.lead}>
          {vi ? "Chỉ cần ngày sinh là có kết quả. Thêm họ tên khai sinh để có thêm các số từ tên." : "A birth date is enough. Add your birth name to get the numbers from your name too."}
        </Text>
      </View>
      <View>
        <BirthDateFields language={language} value={birthDate} onChange={onBirthDate} label={vi ? "Ngày sinh (dương lịch)" : "Birth date (Gregorian)"} />
        {birthPrefilled ? <Text style={[s.hint, s.gapTop]}>{vi ? "Đã có từ hồ sơ của bạn nên không phải nhập lại." : "Already in your profile, so there is nothing to retype."}</Text> : null}
      </View>
      <View>
        <View style={s.labelRow}>
          <Text style={s.label}>{vi ? "Họ tên khai sinh" : "Birth name"}</Text>
          <Text style={s.optional}>{vi ? "Không bắt buộc" : "Optional"}</Text>
        </View>
        <TextInput
          accessibilityLabel={vi ? "Họ tên khai sinh" : "Birth name"}
          value={name}
          onChangeText={onName}
          maxLength={nameMaxLength}
          autoCapitalize="words"
          autoCorrect={false}
          placeholder={vi ? "Ví dụ: Nguyễn Khánh Linh" : "For example: Nguyen Khanh Linh"}
          placeholderTextColor={colors.textDim}
          style={s.input}
        />
        {oddNameChars.test(name) ? (
          <Text accessibilityRole="alert" style={[s.hint, s.warn, s.gapTop]}>
            {vi ? "Tên có ký tự lạ (số, ký hiệu). Các ký tự đó được bỏ qua khi tính." : "The name has odd characters (digits, symbols). They are skipped in the calculation."}
          </Text>
        ) : null}
        <Text style={[s.hint, s.gapTop]}>
          {vi
            ? "Dùng tên trên giấy khai sinh. Tên thường gọi sẽ cho kết quả khác. Dấu tiếng Việt (ă â ê ô ơ ư đ) được xử lý tự động."
            : "Use the name on your birth certificate. A nickname gives different numbers. Vietnamese accents are handled automatically."}
        </Text>
      </View>
      <View>
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: !ready }} disabled={!ready} onPress={() => onCompute(true)} style={[s.primary, !ready && s.disabled]}>
          <Text style={s.primaryText}>{vi ? "Xem bản đồ số của mình" : "See my number map"}</Text>
        </Pressable>
        {!ready ? <Text style={[s.hint, s.gapTop, s.center]}>{vi ? "Nhập ngày sinh hợp lệ để xem bản đồ." : "Enter a valid birth date to see the map."}</Text> : null}
        <View style={s.links}>
          <Pressable hitSlop={{ top: 4 }} accessibilityRole="button" accessibilityState={{ disabled: !ready }} disabled={!ready} onPress={() => onCompute(false)} style={[s.link, !ready && s.disabled]}>
            <Text style={s.linkText}>{vi ? "Chưa muốn nhập tên? Xem các số từ ngày sinh trước" : "Not ready to add a name? See the birth-date numbers first"}</Text>
          </Pressable>
          <Pressable hitSlop={{ bottom: 4 }} accessibilityRole="button" accessibilityState={{ expanded: how }} onPress={() => setHow((value) => !value)} style={s.link}>
            <Text style={[s.linkText, s.linkSoft]}>{vi ? "Nilaza tính thế nào?" : "How does Nilaza work this out?"}</Text>
          </Pressable>
        </View>
        {how ? (
          <Text testID="numerology-how" style={[s.hint, s.explain]}>
            {vi
              ? "Cách đọc kiểu Pythagoras: chữ cái có giá trị từ 1 đến 9 (A=1 … I=9, J=1 … R=9, S=1 … Z=8). Các số được cộng rồi rút về một chữ số, trừ 11 và 22 được giữ lại. Chữ Y là nguyên âm khi từ không có A, E, I, O, U."
              : "A Pythagorean-style reading: letters carry values from 1 to 9 (A=1 … I=9, J=1 … R=9, S=1 … Z=8). Numbers are added and reduced to one digit, except 11 and 22 which are kept. Y is a vowel only in a word with no A, E, I, O or U."}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const sumOfDigits = (n: number) => String(n).split("").reduce((sum, d) => sum + Number(d), 0);

// "15 → 1 + 5 = 6"; a single digit or a kept master number stands alone.
function partLine(label: string, n: number, vi: boolean) {
  const value = reduceNumber(n);
  if (n === value) return `${label} ${String(n).padStart(2, "0")} → ${value}${n > 9 ? (vi ? ", giữ lại" : ", kept") : ""}`;
  return `${label} ${n} → ${String(n).split("").join(" + ")} = ${sumOfDigits(n)}${sumOfDigits(n) === value ? "" : ` → ${value}`}`;
}

function howLines(map: NumerologyMap, vi: boolean) {
  const { day, month, year } = map.birth;
  const parts = [reduceNumber(day), reduceNumber(month), reduceNumber(year)];
  const total = parts[0] + parts[1] + parts[2];
  const lp = map.lifePath;
  const lines = [partLine(vi ? "Ngày" : "Day", day, vi), partLine(vi ? "Tháng" : "Month", month, vi), partLine(vi ? "Năm" : "Year", year, vi)];
  if (lp.master) {
    lines.push(vi ? `${parts.join(" + ")} = ${total}, giữ lại vì là số bậc thầy` : `${parts.join(" + ")} = ${total}, kept as a master number`);
    lines.push(vi ? `${String(lp.value).split("").join(" + ")} = ${lp.root}, số gốc đi kèm, ghi là ${lp.label}` : `${String(lp.value).split("").join(" + ")} = ${lp.root}, the root number, written ${lp.label}`);
  } else {
    lines.push(`${parts.join(" + ")} = ${total}${total === lp.value ? "" : ` → ${lp.value}`}`);
  }
  return lines;
}

function SectionBar({ value, onChange, language }: { value: ResultSection; onChange: (next: ResultSection) => void; language: Language }) {
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const { width, fontScale } = useWindowDimensions();
  const grid = fontScale >= 1.3 || width < 360;
  const items: { id: ResultSection; label: string }[] = [
    { id: "you", label: vi ? "Bạn" : "You" },
    { id: "chart", label: vi ? "Biểu đồ" : "Chart" },
    { id: "time", label: vi ? "Nhịp" : "Timing" },
    { id: "compat", label: vi ? "Hợp số" : "Match" }
  ];
  return (
    <View testID="numerology-sections" accessibilityRole="tablist" style={[s.segments, grid && s.segmentsGrid]}>
      {items.map((item) => {
        const on = item.id === value;
        return (
          <Pressable hitSlop={{ bottom: 4, top: 4 }} key={item.id} testID={`numerology-section-${item.id}`} accessibilityRole="tab" accessibilityState={{ selected: on }}
            onPress={() => onChange(item.id)} style={[s.segment, grid && s.segmentGrid, on && s.segmentOn]}>
            <Text numberOfLines={grid ? 2 : 1} maxFontSizeMultiplier={capChrome} style={[s.segmentText, grid && s.center, on && s.segmentTextOn]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Result({ map, language, section, onShare, onAddName, onCompared, onRequestPrivateMessage, reportStorage, report, hasReport, currentReport, onCompare, onWriteJournal, onOpenJournal, arrivedFromTarot, focusYear, onFocusYear }: { map: NumerologyMap; language: Language; section: ResultSection; onShare?: () => void; onAddName: () => void; onCompared?: () => void;
  onRequestPrivateMessage?: Props["onRequestPrivateMessage"]; reportStorage?: ReportStorage; report: (beforeFooter: ReactNode) => ReactNode; hasReport: boolean; currentReport: boolean; onCompare: () => void; onWriteJournal?: (prompt: string) => void; onOpenJournal?: () => void;
  arrivedFromTarot?: boolean; focusYear?: boolean; onFocusYear?: (windowY: number) => void }) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const [picked, setPicked] = useState<NumerologyKind | null>(null);
  const present = Object.keys(map.grid.counts).map(Number).sort((a, b) => a - b);
  // Open on the most repeated digit (the lowest one on a tie), so a "×3" cell is read first.
  const [digit, setDigit] = useState<number | null>(present.reduce<number | null>((best, d) => (best === null || map.grid.counts[d] > map.grid.counts[best] ? d : best), null));
  const notes = arrowNotes(language);
  const lifeBlock = numberBlock(map.lifePath, language);
  const [headline, root] = map.lifePath.label.split("/");
  const tiles: { kind: NumerologyKind; number: NumerologyNumber; from: string }[] = [
    { kind: "birthday", number: map.birthday, from: vi ? "Từ ngày sinh" : "From birth date" },
    ...(map.name
      ? ([
          { kind: "soulUrge", number: map.name.soulUrge, from: vi ? "Từ tên khai sinh" : "From birth name" },
          { kind: "expression", number: map.name.expression, from: vi ? "Từ tên khai sinh" : "From birth name" },
          { kind: "personality", number: map.name.personality, from: vi ? "Từ tên khai sinh" : "From birth name" }
        ] as const)
      : [])
  ];
  const pickedTile = tiles.find((tile) => tile.kind === picked);
  const hasEmptyCells = present.length < 9;
  const [others, setOthers] = useState(false);
  const page = pageCopy(language).page;
  const numberTiles = (
    <>
      <View style={s.tileGrid}>
        {tiles.map((tile) => (
          <Pressable
            key={tile.kind}
            testID={`number-${tile.kind}`}
            accessibilityRole="button"
            accessibilityLabel={`${kindTitle(tile.kind, language)} ${tile.number.label}`}
            accessibilityState={{ selected: picked === tile.kind }}
            onPress={() => setPicked(picked === tile.kind ? null : tile.kind)}
            style={[s.tile, currentReport && s.tileInner, picked === tile.kind && s.tileOn]}
          >
            <Text style={s.tileFrom}>{tile.from}</Text>
            <Text style={s.tileKind}>{kindTitle(tile.kind, language)}</Text>
            <Text style={s.tileNumber}>{tile.number.label}</Text>
          </Pressable>
        ))}
        {!map.name ? (
          <Pressable accessibilityRole="button" onPress={onAddName} style={[s.tile, s.addName]}>
            <Text style={s.addNameText}>{vi ? "Thêm họ tên để xem thêm 3 số: biểu đạt, linh hồn, nhân cách" : "Add a name to see 3 more numbers: expression, soul urge, personality"}</Text>
          </Pressable>
        ) : null}
      </View>
      {pickedTile ? <NumberReading kind={pickedTile.kind} number={pickedTile.number} language={language} /> : <Text style={s.hint}>{vi ? "Chạm một số để đọc." : "Tap a number to read it."}</Text>}
    </>
  );
  const privateMessage = (
    <PrivateMessageSoon language={language} onRequestMessage={onRequestPrivateMessage
      ? () => onRequestPrivateMessage(buildPrivateMessagePayload(map, localToday(), language)) : undefined} />
  );
  // Board numfix-Tail: with a current report, only what the report does not already say stays below it.
  const afterReport = (
    <View testID="numerology-after-report" style={s.stackSm}>
      <View style={s.others}>
        <Pressable testID="numerology-other-numbers" accessibilityRole="button" accessibilityState={{ expanded: others }} onPress={() => setOthers((value) => !value)} style={s.othersHead}>
          <Text style={s.othersNumber}>{map.birthday.label}</Text>
          <View style={s.flex}>
            <Text style={s.howTitle}>{page.otherTitle}</Text>
            <Text style={s.hint}>{fill(map.name ? page.otherNamed : page.otherNoName, { n: map.birthday.label })}</Text>
          </View>
          <Ionicons name={others ? "chevron-up" : "chevron-down"} size={18} color={colors.textSmall} />
        </Pressable>
        {others ? <View style={s.othersBody}>{numberTiles}</View> : null}
      </View>
      {privateMessage}
    </View>
  );
  const disclaimer = vi
    ? "Thần số học là một khung truyền thống để tự phản chiếu, không phải khoa học và không dự đoán tương lai."
    : "Numerology is a traditional frame for self-reflection, not science and not a forecast.";
  return (
    <View style={s.stack}>
      {section === "you" ? (<>
      <View style={s.stackSm}>
        <View testID="number-lifePath" style={s.hero}>
          <View style={s.heroHead}>
            <Text accessibilityLabel={`${kindTitle("lifePath", language)} ${map.lifePath.label}`} style={s.heroNumber}>
              {headline}
              {root ? <Text style={s.heroRoot}>{`/${root}`}</Text> : null}
            </Text>
            <View style={s.flex}>
              <Text style={s.heroLabel}>{kindTitle("lifePath", language)}</Text>
              <Text style={s.heroTitle}>{lifeBlock.title}</Text>
              {onShare ? (
                <Pressable hitSlop={4} testID="numerology-hero-share" accessibilityRole="button" onPress={onShare} style={s.heroShare}>
                  <Ionicons name="share-outline" size={16} color={colors.ivory} />
                  <Text style={s.heroShareText}>{pageCopy(language).page.share}</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
          {hasReport ? (
            <Pressable hitSlop={2} testID="numerology-hero-compare" accessibilityRole="button" onPress={onCompare} style={s.compareRow}>
              <Text style={[s.heroBody, s.flex]}>{pageCopy(language).page.compare}</Text>
              <Text style={s.compareText}>{`${pageCopy(language).page.compareOpen} ›`}</Text>
            </Pressable>
          ) : <Text style={s.heroBody}>{lifeBlock.leans}</Text>}
          {lifeBlock.masterNote ? <Text style={[s.hint, s.gapTop]}>{lifeBlock.masterNote}</Text> : null}
        </View>
      </View>

      {report(afterReport)}

      {currentReport ? null : (<>
      <HowTo title={vi ? "Cách tính" : "How it is worked out"} open={vi ? "Mở ra để xem từng bước" : "Open to see each step"} lines={howLines(map, vi)} />

      {numberTiles}

      <View style={s.twoCol}>
        <View style={[s.pro, s.flex]}>
          <Text style={[s.proTitle, { color: colors.tealOnDark }]}>{vi ? "ĐIỂM MẠNH" : "STRENGTHS"}</Text>
          <Text style={s.proText}>{lifeBlock.light}</Text>
        </View>
        <View style={[s.pro, s.proWatch, s.flex]}>
          <Text style={[s.proTitle, { color: colors.gold }]}>{vi ? "ĐIỀU ĐỂ Ý" : "WORTH WATCHING"}</Text>
          <Text style={s.proText}>{lifeBlock.trap}</Text>
        </View>
      </View>
      {privateMessage}
      </>)}
      </>) : null}

      {section === "chart" ? (<>

      <View style={s.section}>
        <Text style={s.kicker}>{vi ? "BIỂU ĐỒ NGÀY SINH" : "BIRTH-DATE CHART"}</Text>
        <Text accessibilityRole="header" style={s.h2}>{vi ? "Những con số có mặt trong ngày sinh của bạn" : "The numbers present in your birth date"}</Text>
      </View>
      <ChartSummary counts={map.grid.counts} language={language} />
      <Grid counts={map.grid.counts} language={language} selected={digit} onSelect={setDigit} />
      <Text style={[s.hint, s.center]}>{vi ? "Chạm một ô để đọc. Số 0 trong ngày sinh không có ô riêng." : "Tap a cell to read it. A 0 in the birth date has no cell of its own."}</Text>
      {digit ? <DigitReading digit={digit} count={map.grid.counts[digit] ?? 0} language={language} /> : null}
      {hasEmptyCells ? <Text style={s.hint}>{chartCopy("emptyHint", language)}</Text> : null}
      {map.grid.full.map((id) => <ArrowCard key={id} id={id} language={language} />)}
      {map.grid.empty.length ? <Text testID="arrows-empty-note" style={s.hint}>{`${notes.empty} ${vi ? "Ở bạn, các đường trống là" : "For you, the empty lines are"} ${map.grid.empty.join(", ")}.`}</Text> : null}
      <Text style={s.hint}>{notes.label}</Text>
      </>) : null}

      {section === "time" ? <NumerologyTime map={map} language={language} storage={reportStorage} onWriteJournal={onWriteJournal} onOpenJournal={onOpenJournal} arrivedFromTarot={arrivedFromTarot} focusYear={focusYear} onFocusYear={onFocusYear} /> : null}
      {section === "compat" ? <NumerologyCompat map={map} language={language} onCompared={onCompared} /> : null}

      {/* TG1: the time tab has its own journal button and footer (board tg1-Main). */}
      {section === "you" && currentReport ? <Text testID="numerology-disclaimer" style={s.footer}>{disclaimer}</Text> : null}
      {section !== "time" && !(section === "you" && currentReport) ? <View style={s.section}>
        {onShare ? (
          <Pressable accessibilityRole="button" onPress={onShare} style={s.primary}>
            <Text style={s.primaryText}>{vi ? "Chia sẻ thẻ" : "Share card"}</Text>
          </Pressable>
        ) : null}
        <Text style={[s.hint, s.gapTop]}>{`${vi ? "Câu hỏi để viết: " : "A question to write on: "}${lifeBlock.question}`}</Text>
        {onWriteJournal ? (
          <Pressable testID="numerology-write-journal" accessibilityRole="button" onPress={() => onWriteJournal(lifeBlock.question)} style={[s.secondary, s.gapTop]}>
            <Ionicons name="create-outline" size={18} color={colors.gold} />
            <Text style={s.secondaryText}>{vi ? "Viết vào Nhật ký" : "Write in Journal"}</Text>
          </Pressable>
        ) : null}
        <Text style={[s.footer, s.gapTop]}>{disclaimer}</Text>
      </View> : null}
    </View>
  );
}

function HowTo({ title, open, lines }: { title: string; open: string; lines: string[] }) {
  const s = useThemedStyles(makeStyles);
  const [shown, setShown] = useState(false);
  return (
    <View style={s.how}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: shown }} onPress={() => setShown((value) => !value)} style={s.howHead}>
        <Text style={s.howTitle}>{title}</Text>
        <Text style={s.optional}>{shown ? "" : open}</Text>
      </Pressable>
      {shown ? <View testID="numerology-how-steps" style={s.howBody}>{lines.map((line) => <Text key={line} style={s.howLine}>{line}</Text>)}</View> : null}
    </View>
  );
}

function NumberReading({ kind, number, language }: { kind: NumerologyKind; number: NumerologyNumber; language: Language }) {
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const block = numberBlock(number, language);
  return (
    <View testID={`reading-${kind}`} style={s.panel}>
      <Text style={s.panelKicker}>{`${kindTitle(kind, language)} · ${number.label}`}</Text>
      <Text style={s.readingTitle}>{block.title}</Text>
      <Text style={s.hint}>{kindFrame(kind, language)}</Text>
      <Text style={s.panelBody}>{block.leans}</Text>
      {block.masterNote ? <Text style={s.hint}>{block.masterNote}</Text> : null}
      <Text style={s.panelBody}><Text style={s.bold}>{vi ? "Mặt sáng: " : "Light side: "}</Text>{block.light}</Text>
      <Text style={s.panelBody}><Text style={s.bold}>{vi ? "Dễ vấp: " : "Where you may stumble: "}</Text>{block.trap}</Text>
      <Text style={s.question}>{block.question}</Text>
    </View>
  );
}

function ArrowCard({ id, language }: { id: ArrowId; language: Language }) {
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  return (
    <View testID={`arrow-${id}`} style={s.arrow}>
      <Text style={s.arrowKicker}>{`${vi ? "Mũi tên" : "Arrow"} ${id} · ${vi ? "đủ cả ba ô" : "all three cells"}`}</Text>
      <Text style={s.panelBody}>{`${arrowLabel(id, language)}: ${arrowText(id, language)}`}</Text>
    </View>
  );
}

function DigitReading({ digit, count, language }: { digit: number; count: number; language: Language }) {
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const reading = digitReading(digit, count, language);
  const state = count === 0 ? (vi ? "trống" : "empty") : count === 1 ? (vi ? "có mặt" : "present") : `${vi ? "có mặt" : "present"} ${fill(chartCopy("times", language), { count })}`;
  return (
    <View testID="digit-reading" style={s.panel}>
      <Text style={s.panelKicker}>{`${vi ? "Ô số" : "Cell"} ${digit} · ${state}`}</Text>
      <Text style={s.readingTitle}>{reading.title}</Text>
      <Text style={s.panelBody}>{reading.body}</Text>
      {reading.many ? <Text testID="digit-reading-many" style={[s.panelBody, s.manyNote]}>{reading.many}</Text> : null}
    </View>
  );
}

function ChartSummary({ counts, language }: { counts: Record<number, number>; language: Language }) {
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const present = gridLayout.flat().filter((d) => (counts[d] ?? 0) > 0);
  const max = Math.max(0, ...present.map((d) => counts[d]));
  const strongest = present.filter((d) => counts[d] === max).sort((a, b) => a - b);
  const rows = gridLayout.map((row) => ({ row, total: row.reduce((sum, d) => sum + (counts[d] ?? 0), 0) }));
  const top = Math.max(...rows.map((r) => r.total));
  const topRows = rows.filter((r) => r.total === top);
  const lines = [fill(chartCopy("presentCount", language), { n: present.length })];
  if (max > 1) lines.push(fill(chartCopy("strongest", language), { digit: strongest.join(vi ? " và " : " and "), count: max }));
  else if (present.length) lines.push(chartCopy("noRepeat", language));
  if (top > 0 && topRows.length === 1) {
    const id = [...topRows[0].row].sort((a, b) => a - b).join("-") as ArrowId;
    lines.push(fill(chartCopy("row", language), { label: arrowLabel(id, language), digits: topRows[0].row.join(" · ") }));
  }
  return (
    <View testID="chart-summary" style={s.summary}>
      {lines.map((line) => <Text key={line} style={s.summaryLine}>{line}</Text>)}
      {max > 1 ? <Text style={s.hint}>{chartCopy("repeatHint", language)}</Text> : null}
    </View>
  );
}

// Top row 3-6-9, middle 2-5-8, bottom 1-4-7. A digit that is absent is dashed and dim. A repeated digit is written
// once with a "×3" marker: writing it three times ("999") read as a different number on the Owner's phone test.
function Grid({ counts, language, selected, onSelect }: { counts: Record<number, number>; language: Language; selected: number | null; onSelect: (digit: number) => void }) {
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const label = gridLayout.flat().map((digit) => (counts[digit] ? `${digit} ×${counts[digit]}` : `${digit} ${vi ? "trống" : "empty"}`)).join(", ");
  return (
    <View accessibilityLabel={`${vi ? "Biểu đồ ngày sinh" : "Birth-date chart"}: ${label}`} testID="numerology-grid" style={s.grid}>
      {gridLayout.map((row) => (
        <View key={row.join("")} style={s.gridRow}>
          {row.map((digit) => {
            const count = counts[digit] ?? 0;
            return (
              <Pressable
                key={digit}
                accessibilityRole="button"
                accessibilityLabel={`${vi ? "Ô số" : "Cell"} ${digit}, ${count ? (vi ? "có mặt" : "present") : vi ? "trống" : "empty"}${count > 1 ? (vi ? `, ${count} lần` : `, ${count} times`) : ""}`}
                accessibilityState={{ selected: selected === digit }}
                onPress={() => onSelect(digit)}
                style={[s.cell, count > 0 ? s.cellOn : s.cellOff, selected === digit && s.cellPicked]}
              >
                <Text style={[s.cellDigit, count === 0 && s.cellDim]}>{digit}</Text>
                {count > 1 ? <Text testID={`cell-count-${digit}`} style={s.cellCount}>{`×${count}`}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { flex: 1, minHeight: 0 },
  scroll: { flex: 1, minHeight: 0 },
  // 96: room for the floating Oracle launcher so it never covers the last row (board tg11-Devices).
  screen: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 96, gap: 16 },
  pinned: { backgroundColor: colors.charcoal },
  pinnedLine: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: alpha(colors.ivory, 0.12) },
  bar: { height: 56, paddingHorizontal: 4, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  barTitle: { flex: 1, minWidth: 0, textAlign: "center", color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 16, lineHeight: 22 },
  metaline: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  metaText: { flex: 1, minWidth: 0, color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 20 },
  edit: { minWidth: 48, minHeight: 48, paddingHorizontal: 8, alignItems: "center", justifyContent: "center" },
  editText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20 },
  stack: { gap: 16 },
  stackSm: { gap: 8 },
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: "center" },
  gapTop: { marginTop: 8 },
  iconButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  draft: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18, padding: 10, borderRadius: radius.card, borderWidth: 1, borderStyle: "dashed", borderColor: alpha(colors.ivory, 0.2) },
  h1: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 32, lineHeight: 36 },
  h2: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 26, lineHeight: 31 },
  lead: { color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 22 },
  labelRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 },
  label: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  optional: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12 },
  input: { minHeight: 54, borderRadius: 14, borderWidth: 1, borderColor: colors.outline, paddingHorizontal: 16, color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 17, backgroundColor: colors.cardDark },
  hint: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 19 },
  warn: { color: colors.gold },
  primary: { minHeight: 54, borderRadius: 27, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  primaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 16 },
  disabled: { opacity: 0.45 },
  links: { marginTop: 6, alignItems: "center" },
  link: { minHeight: 44, justifyContent: "center", paddingHorizontal: 8 },
  secondary: { minHeight: 48, borderRadius: 24, borderWidth: 1, borderColor: alpha(colors.gold, 0.5), flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 18 },
  secondaryText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 },
  // Tabs: 8/16 around, capped at 480 and centred on a tablet (board tg11-Devices).
  segments: { flexDirection: "row", padding: 4, gap: 4, borderRadius: radius.pill, backgroundColor: colors.cardDark, width: "100%", maxWidth: 480 },
  tabsWrap: { paddingHorizontal: 16, paddingVertical: 8, alignItems: "center" },
  segmentsGrid: { flexWrap: "wrap", gap: 8, padding: 0, borderRadius: radius.card, backgroundColor: "transparent" },
  segment: { flex: 1, minWidth: 0, minHeight: 40, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  segmentGrid: { flexBasis: "45%", minHeight: 48, borderRadius: radius.card, backgroundColor: colors.cardDark, paddingVertical: 6 },
  segmentOn: { backgroundColor: alpha(colors.gold, 0.2) },
  segmentText: { color: colors.textSoft, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20 },
  segmentTextOn: { color: colors.ivory },
  linkText: { color: colors.gold, fontFamily: typography.bodyFontFamily, fontSize: 14, textAlign: "center" },
  linkSoft: { color: colors.textSoft },
  explain: { marginTop: 4, padding: 12, borderRadius: radius.card, backgroundColor: colors.cardDark },
  kicker: { color: colors.tealOnDark, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11, letterSpacing: 1.5 },
  section: { marginTop: 12, gap: 8 },
  hero: { padding: 20, borderRadius: radius.card, backgroundColor: colors.cardDark, gap: 14 },
  heroHead: { flexDirection: "row", alignItems: "flex-end", gap: 16 },
  heroNumber: { color: colors.gold, fontFamily: typography.headlineRegularFontFamily, fontSize: 96, lineHeight: 96 },
  heroRoot: { color: colors.textSoft, fontFamily: typography.headlineRegularFontFamily, fontSize: 40 },
  heroLabel: { color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 12 },
  heroTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 22, lineHeight: 26, marginTop: 2 },
  heroBody: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 24 },
  how: { borderRadius: radius.card, backgroundColor: colors.cardDark, paddingHorizontal: 16 },
  pinnedToc: { paddingHorizontal: 16, paddingBottom: 6 },
  heroShare: { minHeight: 40, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, marginTop: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline },
  heroShareText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 },
  compareRow: { minHeight: 44, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: alpha(colors.ivory, 0.16), paddingTop: 8 },
  compareText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5 },
  howHead: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  howTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  howBody: { paddingBottom: 14, gap: 2 },
  howLine: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 23 },
  tileGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { flexBasis: "47%", flexGrow: 1, padding: 14, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: "transparent" },
  tileOn: { borderColor: colors.gold },
  tileFrom: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 11.5 },
  tileKind: { color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 13, marginTop: 4 },
  tileNumber: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 36, lineHeight: 42, marginTop: 2 },
  addName: { backgroundColor: "transparent", borderStyle: "dashed", borderColor: alpha(colors.gold, 0.5), justifyContent: "center", minHeight: 48 },
  addNameText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5, lineHeight: 19 },
  others: { borderRadius: radius.card, backgroundColor: colors.cardDark, paddingHorizontal: 16 },
  othersHead: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  othersNumber: { color: colors.gold, fontFamily: typography.headlineRegularFontFamily, fontSize: 34, lineHeight: 40 },
  othersBody: { paddingBottom: 14, gap: 10 },
  tileInner: { borderColor: alpha(colors.ivory, 0.16) },
  twoCol: { flexDirection: "row", gap: 10 },
  pro: { padding: 14, borderRadius: radius.card, backgroundColor: alpha(colors.tealOnDark, 0.12), gap: 6 },
  proWatch: { backgroundColor: alpha(colors.labelGold, 0.12) },
  proTitle: { fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, letterSpacing: 0.6 },
  proText: { color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20 },
  panel: { padding: 16, borderRadius: radius.card, backgroundColor: colors.cardDark, gap: 8 },
  panelKicker: { color: colors.rose, fontFamily: typography.bodyFontFamily, fontSize: 12 },
  panelBody: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 22 },
  readingTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 22, lineHeight: 27 },
  bold: { fontFamily: typography.bodySemiBoldFontFamily },
  question: { color: colors.gold, fontFamily: typography.bodyItalicFontFamily, fontSize: 14.5, lineHeight: 21 },
  arrow: { padding: 16, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.gold, 0.4), gap: 6 },
  arrowKicker: { color: colors.gold, fontFamily: typography.bodyFontFamily, fontSize: 12 },
  grid: { alignSelf: "center", gap: 8 },
  gridRow: { flexDirection: "row", gap: 8 },
  cell: { width: 82, height: 78, borderRadius: radius.card, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  cellOn: { backgroundColor: alpha(colors.gold, 0.14), borderColor: colors.gold },
  cellOff: { borderStyle: "dashed", borderColor: alpha(colors.ivory, 0.22) },
  cellPicked: { borderWidth: 2 },
  cellDigit: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 30 },
  cellDim: { color: colors.textFaint },
  cellCount: { position: "absolute", top: 6, right: 8, color: colors.charcoal, backgroundColor: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11.5, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8, overflow: "hidden" },
  manyNote: { paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: colors.gold },
  summary: { padding: 16, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.tealOnDark, 0.25), gap: 6 },
  summaryLine: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 22 },
  footer: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 19, textAlign: "center" }
});
