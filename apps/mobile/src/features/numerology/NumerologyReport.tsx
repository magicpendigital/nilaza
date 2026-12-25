// 2026-12-24 (Lot 1, board nummap2-NumBefore / nummap2-NumAfter): the Number Map report is part of the page itself, not a
// card that opens and closes.
//
// - No saved report: the seven parts as a list, each with a gold line filled from the person's own numbers (no AI).
//   Signed in: the consent box → ai-numerology-report. Premium on sale and a free account: locked rows and the way to
//   Premium. The server still decides the tier (premium_required → the Premium note and locked rows).
// - Saved report: it is read on the page (contents chips, one card per part, create again, delete).
//   2026-12-25 (page num-fix-2026-12-24): long text in short paragraphs, the birth-date grid in part 3, chips that follow
//   the scroll, and a way back to part 7 after writing in the Journal.
// - The report is saved on this device (reportStore.ts). Without a request function (a guest, no backend) or while the
//   server says feature_paused/content_not_approved, the page says "Sắp có" and makes no request.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { alpha, radius, typography, type Palette } from "../../theme";
import { useThemedStyles, useTheme } from "../../themeContext";
import type { Language } from "../../types";
import type { NumerologyReportOutcome } from "../../backendClient";
import { chatV5Copy } from "../chat/chatV5Copy";
import { buildReportPayload, reportSectionIds, type ReportPayload, type ReportSectionId } from "./aiPayload";
import { gridLayout, localToday, type NumerologyMap } from "./calc";
import { fill } from "./content";
import { numerologyPageReviewed, numerologyReportReviewed, pageCopy, reportCopyText, reportSectionHint, reportSectionTitle, type ReportCopy } from "./reportContent";
import { chartQuestion, reportHeadline, reportWrittenFrom } from "./reportHeadlines";
import { readingParagraphs, sectionAt } from "./reportLayout";
import { deleteSavedReport, loadSavedReport, reportNumbersHash, saveReport, type ReportStorage, type SavedNumerologyReport } from "./reportStore";

type RequestState =
  | { kind: "idle" } | { kind: "consent" } | { kind: "loading" } | { kind: "soon" } | { kind: "premium" }
  | { kind: "limit" } | { kind: "blocked" } | { kind: "unavailable" };

/** What the screen needs: the pinned contents chips, and whether the saved report matches today's numbers. */
export type ReportTocState = { selected: ReportSectionId; current: boolean };

/** Where the person was when they went to write: the parts left open and the question (0-2). */
export type ReportPlace = { open: ReportSectionId[]; question: number };
/** Coming back from the Journal; `written` is set only when a note was saved. */
export type ReportResume = { open: ReportSectionId[]; written?: number };

type Props = {
  map: NumerologyMap;
  language: Language;
  /** Account storage. Without it (a guest) nothing can be saved, so the report stays "Sắp có". */
  storage?: ReportStorage;
  onRequestReport?: (payload: ReportPayload) => Promise<NumerologyReportOutcome>;
  onWriteJournal?: (prompt: string, place: ReportPlace) => void;
  resume?: ReportResume;
  /** False once the screen has already scrolled back, so a tab change does not scroll again. */
  scrollToResume?: boolean;
  onResumed?: () => void;
  /** Shown between the parts and the saved-report row, only while the report matches today's numbers. */
  beforeFooter?: React.ReactNode;
  /** Set to a function that marks the part at the given window y, so the chips follow the scroll. */
  spyRef?: { current: ((line: number) => void) | null };
  onOpenPrivacy?: () => void;
  /** Premium is on sale and this account is free. */
  locked?: boolean;
  onOpenPremium?: () => void;
  /** The "how the numbers are worked out" block, shown inside the chart part. */
  how?: React.ReactNode;
  /** Opened from "Đọc báo cáo": scroll to the report once it has loaded. */
  focus?: boolean;
  /** Window y of a view the screen should scroll to. */
  onScrollTo?: (windowY: number) => void;
  /** Reports the pinned contents state; null when there is no saved report. */
  onToc?: (toc: ReportTocState | null) => void;
  /** Set to a function that measures the contents chips, so the screen knows when to pin them. */
  tocProbeRef?: { current: ((done: (windowY: number) => void) => void) | null };
  /** Set to the jump function of the pinned chips. */
  jumpRef?: { current: ((id: ReportSectionId) => void) | null };
};

// 2026-12-14: leaving the screen does not cancel the request. Remember it outside the screen so a reopened page shows
// "creating" instead of an idle button (a second tap would send a second request), then picks up the saved report.
let reportInFlight: { storage: ReportStorage; hash: string; done: Promise<void> } | null = null;

export const formatReportDate = (iso: string, language: Language) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString(language === "vi" ? "vi-VN" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
};

/** Day and month as "22/12" in both languages (the vi-VN day-month format would print "22-12"). */
export const shortReportDate = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
};

type Measurable = { measureInWindow?: (callback: (x: number, y: number) => void) => void };
const measure = (view: unknown, done: (windowY: number) => void) => {
  (view as Measurable | null)?.measureInWindow?.((_x, y) => done(y));
};

export function NumerologyReport({ map, language, storage, onRequestReport, onWriteJournal, onOpenPrivacy, locked = false, onOpenPremium, how, focus = false, onScrollTo, onToc, tocProbeRef, jumpRef, resume, scrollToResume = true, onResumed, beforeFooter, spyRef }: Props) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const text = reportCopyText(language);
  const page = pageCopy(language);
  const [loaded, setLoaded] = useState(!storage);
  const [saved, setSaved] = useState<SavedNumerologyReport | null>(null);
  const [state, setState] = useState<RequestState>({ kind: "idle" });
  const [later, setLater] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [open, setOpen] = useState<ReportSectionId[]>(resume?.open ?? ["you"]);
  const [selected, setSelected] = useState<ReportSectionId>(resume ? "questions" : "you");
  const wrap = useRef<View>(null);
  const partTops = useRef<Partial<Record<ReportSectionId, number>>>({});
  const resumed = useRef(false);
  const busy = useRef(false);
  const focused = useRef(false);
  const head = useRef<View>(null);
  const chips = useRef<View>(null);
  const parts = useRef<Partial<Record<ReportSectionId, View | null>>>({});
  const payload = useMemo(() => buildReportPayload(map, localToday(), language), [map, language]);
  const hash = useMemo(() => reportNumbersHash(payload), [payload]);

  useEffect(() => {
    if (!storage) return;
    let alive = true;
    void loadSavedReport(storage).then((report) => { if (alive) { setSaved(report); setLoaded(true); } });
    const pending = reportInFlight;
    if (pending && pending.storage === storage && pending.hash === hash) {
      setState({ kind: "loading" });
      void pending.done.then(() => loadSavedReport(storage)).then((report) => {
        if (!alive) return;
        setSaved(report);
        setState({ kind: "idle" });
      });
    }
    return () => { alive = false; };
  }, [storage, hash]);

  const live = Boolean(onRequestReport && storage) && state.kind !== "soon";
  const current = saved !== null && saved.numbersHash === hash;
  const stale = saved !== null && !current;
  const sections = new Map((saved?.sections ?? []).map((section) => [section.id, section]));
  const hasReport = saved !== null;

  useEffect(() => { onToc?.(hasReport ? { selected, current } : null); }, [hasReport, selected, current, onToc]);

  const jump = (id: ReportSectionId) => {
    setSelected(id);
    setOpen((ids) => (ids.includes(id) ? ids : [...ids, id]));
    // After the part has opened and the layout settled.
    setTimeout(() => measure(parts.current[id], (y) => onScrollTo?.(y)), 0);
  };
  if (jumpRef) jumpRef.current = jump;
  if (tocProbeRef) tocProbeRef.current = (done) => measure(chips.current, done);
  // One measurement per scroll step: the parts report their own place inside the report as they are laid out.
  if (spyRef) spyRef.current = (line) => measure(wrap.current, (wrapY) => {
    const tops = reportSectionIds.flatMap((id) => (partTops.current[id] === undefined ? [] : [{ id, top: wrapY + (partTops.current[id] as number) }]));
    const next = sectionAt(tops, line);
    if (next) setSelected(next);
  });

  // "Đọc báo cáo": after the report has loaded and the top of the page has settled around it.
  useEffect(() => {
    if (!focus || !hasReport || focused.current) return;
    const timer = setTimeout(() => {
      focused.current = true;
      measure(head.current, (y) => onScrollTo?.(y));
    }, 120);
    return () => clearTimeout(timer);
  }, [focus, hasReport]);

  // Back from the Journal: the same part, once the report has loaded.
  useEffect(() => {
    if (!resume || !scrollToResume || !hasReport || resumed.current) return;
    const timer = setTimeout(() => {
      resumed.current = true;
      measure(parts.current.questions, (y) => onScrollTo?.(y));
      onResumed?.();
    }, 120);
    return () => clearTimeout(timer);
  }, [resume, scrollToResume, hasReport]);

  const send = async () => {
    if (!onRequestReport || !storage || busy.current || reportInFlight) return;
    busy.current = true;
    let finish: () => void = () => {};
    reportInFlight = { storage, hash, done: new Promise<void>((resolve) => { finish = resolve; }) };
    setState({ kind: "loading" });
    let outcome: NumerologyReportOutcome;
    try { outcome = await onRequestReport(payload); } catch { outcome = { kind: "unavailable", reason: "busy" }; }
    busy.current = false;
    if (outcome.kind === "report") {
      let next: SavedNumerologyReport = { schemaVersion: 1, numbersHash: hash, ...outcome.report };
      try { next = await saveReport(storage, outcome.report, hash); } catch { /* shown now; saving is retried on the next report */ }
      reportInFlight = null;
      finish();
      setSaved(next);
      setState({ kind: "idle" });
    } else if (outcome.kind === "soon") setState({ kind: "soon" });
    else if (outcome.kind === "premium_required") setState({ kind: "premium" });
    else if (outcome.kind === "daily_limit") setState({ kind: "limit" });
    else if (outcome.kind === "blocked") setState({ kind: "blocked" });
    else setState({ kind: "unavailable" });
    if (reportInFlight) { reportInFlight = null; finish(); }
  };

  const remove = async () => {
    if (!storage) return;
    setDeleting(false);
    await deleteSavedReport(storage);
    setSaved(null);
    setLater(true);
    setOpen(["you"]);
    setSelected("you");
  };

  const providers = chatV5Copy(language).info.aiReadsB;
  const note = state.kind === "premium" ? text.premiumNote : state.kind === "limit" ? text.dailyLimit : state.kind === "blocked" ? text.blocked : null;
  const drafts = !numerologyReportReviewed || !numerologyPageReviewed ? <Text testID="numerology-report-draft" style={s.draft}>{text.draftNote}</Text> : null;

  const consent = (onLater: () => void, replacing: boolean) => (
    <View testID="numerology-report-consent" style={s.consent}>
      <Text style={s.label}>{text.consentTitle}</Text>
      <Text style={s.body}>{text.consentBody}</Text>
      <Text style={s.hint}>{providers}</Text>
      {replacing ? <Text style={s.body}>{page.page.replaceNote}</Text> : null}
      <Pressable testID="numerology-report-send" accessibilityRole="button" onPress={() => void send()} style={s.primary}>
        <Text style={s.primaryText}>{page.page.create}</Text>
      </Pressable>
      <Pressable testID="numerology-report-cancel" accessibilityRole="button" onPress={onLater} style={s.secondary}>
        <Text style={s.secondaryText}>{text.consentCancel}</Text>
      </Pressable>
      {onOpenPrivacy ? (
        <Pressable hitSlop={2} testID="numerology-report-privacy" accessibilityRole="link" onPress={onOpenPrivacy} style={s.link}>
          <Text style={s.linkText}>{`${page.page.privacyLink} ›`}</Text>
        </Pressable>
      ) : null}
      <Text style={[s.hint, s.center]}>{page.page.perDay}</Text>
    </View>
  );

  const feedback = (
    <>
      {state.kind === "loading" ? (
        <View testID="numerology-report-loading" style={s.loadingRow} accessibilityLiveRegion="polite">
          <ActivityIndicator color={colors.tealOnDark} />
          <Text style={[s.hint, s.flex]}>{text.loading}</Text>
        </View>
      ) : null}
      {note ? <Text testID="numerology-report-note" style={s.body} accessibilityLiveRegion="polite">{note}</Text> : null}
      {state.kind === "unavailable" ? (
        <View testID="numerology-report-error" style={s.stack}>
          <Text style={s.body} accessibilityLiveRegion="polite">{text.unavailable}</Text>
          <Pressable testID="numerology-report-retry" accessibilityRole="button" onPress={() => void send()} style={s.secondary}>
            <Text style={s.secondaryText}>{text.retry}</Text>
          </Pressable>
        </View>
      ) : null}
    </>
  );

  if (!loaded) return null;

  if (!saved) {
    const closed = locked || state.kind === "premium";
    const listed = reportSectionIds.slice(1, closed || !live ? 7 : 5);
    return (
      <View testID="numerology-report" style={s.wrap}>
        <View style={s.head}>
          <Text accessibilityRole="header" style={s.title}>{text.title}</Text>
          {live ? <Text style={s.hint}>{page.page.meta}</Text> : <Text testID="numerology-report-soon" style={s.badge}>{text.soon}</Text>}
        </View>
        <Text style={s.hint}>{page.page.intro}</Text>
        {drafts}
        {live && !closed && state.kind === "idle" && !later ? consent(() => setLater(true), false) : null}
        {live && !closed && state.kind === "idle" && later ? (
          <Pressable testID="numerology-report-action" accessibilityRole="button" onPress={() => setLater(false)} style={s.primary}>
            <Text style={s.primaryText}>{page.page.create}</Text>
          </Pressable>
        ) : null}
        {feedback}
        <View testID="numerology-report-list" style={s.list}>
          {closed || !live ? (
            <View testID="numerology-report-part-you" style={s.row}>
              <Text style={s.rowTitle}>{`1 · ${reportSectionTitle("you", language)}`}</Text>
              <Text style={s.rowFree}>{page.page.part1Free}</Text>
            </View>
          ) : null}
          {listed.map((id) => {
            const index = reportSectionIds.indexOf(id) + 1;
            const headline = reportHeadline(id, map, payload, language);
            const line = headline && closed && id === "chart" ? `${headline} ${chartQuestion(payload, language)}` : headline;
            return (
              <View key={id} testID={`numerology-report-part-${id}`} style={s.row}>
                <View style={s.rowHead}>
                  <Text style={[s.rowTitle, s.flex]}>
                    {`${index} · ${reportSectionTitle(id, language)}`}
                    {!closed && live ? <Text style={s.rowState}>{` · ${page.page.notYet}`}</Text> : null}
                  </Text>
                  {closed ? <Ionicons name="lock-closed-outline" size={14} color={colors.textSmall} /> : null}
                </View>
                {id === "name" && !map.name ? <Text style={s.hint}>{text.noName}</Text>
                  : line ? <Text style={s.gold}>{line}</Text>
                  : <Text style={s.hint}>{reportSectionHint(id, language)}</Text>}
              </View>
            );
          })}
          {!closed && live ? <Text testID="numerology-report-later-parts" style={[s.hint, s.row]}>{page.page.laterParts}</Text> : null}
        </View>
        {closed ? (
          <>
            {onOpenPremium && state.kind !== "premium" ? (
              <Pressable testID="numerology-report-premium" accessibilityRole="button" onPress={onOpenPremium} style={s.primary}>
                <Text style={s.primaryText}>{page.page.lockedCta}</Text>
              </Pressable>
            ) : <Text testID="numerology-report-locked" style={[s.hint, s.center]}>{text.lockedNote}</Text>}
            <Text style={[s.hint, s.center]}>{page.page.headlineSource}</Text>
            <Text style={[s.hint, s.center]}>{page.page.fullSource}</Text>
          </>
        ) : null}
        {!live ? <Text style={s.body}>{text.soonBody}</Text> : null}
      </View>
    );
  }

  const counts = map.grid.counts;
  const emptyLines = map.grid.empty.join(language === "vi" ? " và " : " and ");

  return (
    <View ref={wrap} collapsable={false} testID="numerology-report" style={s.wrap}>
      <View ref={head} collapsable={false} style={s.head}>
        <Text accessibilityRole="header" style={s.title}>{page.page.reportHeading}</Text>
        <Text testID="numerology-report-created" style={s.created}>{fill(page.page.createdShort, { date: shortReportDate(saved.createdAt) })}</Text>
      </View>
      {current
        ? <Text testID="numerology-report-same" style={s.hint}>{page.page.sameNumbers}</Text>
        : <Text testID="numerology-report-stale" style={s.body}>{text.regenerateHint}</Text>}
      {drafts}
      <Text testID="numerology-report-ai-label" style={s.hint}>{text.aiLabel}</Text>

      <View ref={chips} collapsable={false}>
        <ReportToc language={language} selected={selected} onPick={jump} />
      </View>

      {reportSectionIds.map((id, position) => {
        const section = sections.get(id);
        const shown = open.includes(id);
        const headline = current ? reportHeadline(id, map, payload, language) : undefined;
        const title = `${position + 1} · ${reportSectionTitle(id, language)}`;
        const preview = headline ?? (id === "name" ? reportSectionHint(id, language) : undefined);
        const from = current && section ? reportWrittenFrom(id, payload, language) : undefined;
        const next = reportSectionIds[position + 1];
        return (
          <View key={id} ref={(view) => { parts.current[id] = view; }} collapsable={false} testID={`numerology-report-part-${id}`} style={s.part}
            onLayout={(event) => { partTops.current[id] = event.nativeEvent.layout.y; }}>
            <Pressable testID={`numerology-report-toggle-${id}`} accessibilityRole="button" accessibilityState={{ expanded: shown }}
              onPress={() => { setSelected(id); setOpen((ids) => (shown ? ids.filter((other) => other !== id) : [...ids, id])); }} style={s.partHead}>
              <View style={s.flex}>
                <Text style={s.kicker}>{title.toUpperCase()}</Text>
                {!shown && preview ? <Text style={s.preview}>{preview}</Text> : null}
              </View>
              <Ionicons name={shown ? "chevron-up" : "chevron-down"} size={18} color={colors.textSmall} />
            </Pressable>
            {shown ? (
              <View style={s.partBody}>
                <Text accessibilityRole="header" style={s.partTitle}>{headline ?? section?.title ?? reportSectionTitle(id, language)}</Text>
                {from ? <Text style={s.hint}>{from}</Text> : null}
                {id === "chart" && current ? (
                  <>
                    <View testID="numerology-report-grid" style={s.grid} accessible
                      accessibilityLabel={gridLayout.flat().map((digit) => (counts[digit] ? `${digit} ×${counts[digit]}` : `${digit} ${language === "vi" ? "trống" : "empty"}`)).join(", ")}>
                      {gridLayout.map((row) => (
                        <View key={row.join("")} style={s.gridRow}>
                          {row.map((digit) => {
                            const count = counts[digit] ?? 0;
                            return (
                              <View key={digit} style={[s.cell, count > 0 ? s.cellOn : s.cellOff]}>
                                <Text style={[s.cellDigit, count === 0 && s.cellDim]}>{digit}</Text>
                                {count > 1 ? <Text style={s.cellCount}>{`×${count}`}</Text> : null}
                              </View>
                            );
                          })}
                        </View>
                      ))}
                    </View>
                    <Text testID="numerology-report-grid-legend" style={s.hint}>
                      {emptyLines ? `${page.page.gridLegend} ${fill(page.page.gridEmptyLines, { lines: emptyLines })}` : page.page.gridLegend}
                    </Text>
                    {how}
                  </>
                ) : null}
                {section
                  ? readingParagraphs(section.body).map((paragraph, index) => <Text key={index} selectable style={s.body}>{paragraph}</Text>)
                  : <Text style={s.hint}>{id === "name" && !map.name ? text.noName : reportSectionHint(id, language)}</Text>}
                {id === "questions" && section ? saved.questions.map((question, index) => (
                  <View key={index} style={s.ask}>
                    <Text selectable style={s.question}>{`${index + 1}. ${question}`}</Text>
                    {resume?.written === index ? <Text testID={`numerology-report-wrote-${index}`} style={s.wrote}>{`✓ ${page.page.justWrote}`}</Text> : null}
                    {onWriteJournal ? (
                      <Pressable testID={`numerology-report-journal-${index}`} accessibilityRole="button" accessibilityLabel={`${page.home.write}: ${question}`} onPress={() => onWriteJournal(question, { open, question: index })} style={s.secondary}>
                        <Text style={s.secondaryText}>{page.home.write}</Text>
                      </Pressable>
                    ) : null}
                  </View>
                )) : null}
                {next ? (
                  <Pressable hitSlop={2} testID={`numerology-report-next-${id}`} accessibilityRole="button" onPress={() => jump(next)} style={s.next}>
                    <Text style={s.linkText}>{`${fill(page.page.next, { title: `${position + 2} · ${reportSectionTitle(next, language)}` })} ›`}</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}

      {current ? beforeFooter : null}

      <View testID="numerology-report-saved" style={s.footerRow}>
        <Text style={s.hint}>{page.page.saved}</Text>
        {live && state.kind === "idle" ? (
          <Pressable hitSlop={2} testID="numerology-report-action" accessibilityRole="button" onPress={() => { setDeleting(false); setState({ kind: "consent" }); }} style={s.link}>
            <Text style={s.linkText}>{text.regenerate}</Text>
          </Pressable>
        ) : null}
        <Pressable hitSlop={2} testID="numerology-report-delete" accessibilityRole="button" onPress={() => setDeleting(true)} style={s.link}>
          <Text style={[s.linkText, s.dangerText]}>{page.page.remove}</Text>
        </Pressable>
      </View>
      {live && state.kind === "idle" ? <Text style={[s.hint, s.center]}>{`${page.page.perDay} ${page.page.replaceNote}`}</Text> : null}
      {deleting ? (
        <View testID="numerology-report-confirm" style={s.confirm}>
          <Text style={s.label}>{text.deleteTitle}</Text>
          <Text style={s.body}>{text.deleteBody}</Text>
          <Text style={s.body}>{page.page.perDay}</Text>
          <Pressable testID="numerology-report-confirm-delete" accessibilityRole="button" onPress={() => void remove()} style={s.secondary}>
            <Text style={[s.secondaryText, s.dangerText]}>{text.delete}</Text>
          </Pressable>
          <Pressable testID="numerology-report-keep" accessibilityRole="button" onPress={() => setDeleting(false)} style={s.primary}>
            <Text style={s.primaryText}>{page.page.keep}</Text>
          </Pressable>
        </View>
      ) : null}
      {state.kind === "consent" && live ? consent(() => setState({ kind: "idle" }), true) : null}
      {feedback}
    </View>
  );
}

/** The contents chips; the screen pins a second copy above the scroll. */
export function ReportToc({ language, selected, onPick, idPrefix = "" }: { language: Language; selected: ReportSectionId; onPick: (id: ReportSectionId) => void; idPrefix?: string }) {
  const s = useThemedStyles(makeStyles);
  const chips = pageCopy(language).chips;
  const row = useRef<ScrollView>(null);
  const places = useRef<Partial<Record<ReportSectionId, number>>>({});
  // The chip of the part being read stays in view.
  const reveal = (id: ReportSectionId) => {
    const x = places.current[id];
    if (x !== undefined) row.current?.scrollTo({ x: Math.max(0, x - 16), animated: true });
  };
  useEffect(() => { reveal(selected); }, [selected]);
  return (
    <ScrollView ref={row} testID={`${idPrefix}numerology-report-toc`} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
      {reportSectionIds.map((id, index) => {
        const on = id === selected;
        return (
          <Pressable hitSlop={{ bottom: 4, top: 4 }} key={id} testID={`${idPrefix}numerology-report-chip-${id}`} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onPick(id)} style={[s.chip, on && s.chipOn]}
            onLayout={(event) => { places.current[id] = event.nativeEvent.layout.x; if (on) reveal(id); }}>
            <Text maxFontSizeMultiplier={1.3} style={[s.chipText, on && s.chipTextOn]}>{`${index + 1} · ${chips[id]}`}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Read-only view of a saved report (WhoAmI "Xem lại"): the AI parts in order, then the three questions. */
export function SavedReportBody({ report, language }: { report: SavedNumerologyReport; language: Language }) {
  const s = useThemedStyles(makeStyles);
  const text: ReportCopy = reportCopyText(language);
  return (
    <View testID="saved-report-body" style={s.stack}>
      <Text style={s.hint}>{text.aiLabel}</Text>
      {report.sections.map((section) => (
        <View key={section.id} style={[s.part, s.savedPart]}>
          <Text style={s.kicker}>{fill(text.partLabel, { n: reportSectionIds.indexOf(section.id) + 1 }).toUpperCase()}</Text>
          <Text style={s.partTitle}>{section.title}</Text>
          <Text selectable style={s.body}>{section.body}</Text>
          {section.id === "questions" ? report.questions.map((question, index) => (
            <Text key={index} selectable style={s.question}>{`${index + 1}. ${question}`}</Text>
          )) : null}
        </View>
      ))}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  wrap: { marginTop: 4, gap: 10 },
  head: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 24, lineHeight: 29, flexShrink: 1 },
  created: { color: colors.tealOnDark, fontFamily: typography.bodyFontFamily, fontSize: 12.5 },
  badge: { color: colors.charcoal, backgroundColor: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11.5, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, overflow: "hidden" },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 23 },
  hint: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 19 },
  gold: { color: colors.gold, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20 },
  center: { textAlign: "center" },
  draft: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18, padding: 10, borderRadius: radius.card, borderWidth: 1, borderStyle: "dashed", borderColor: alpha(colors.ivory, 0.2) },
  kicker: { color: colors.tealOnDark, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11, letterSpacing: 1.5 },
  list: { borderRadius: radius.card, backgroundColor: colors.cardDark, overflow: "hidden" },
  row: { paddingHorizontal: 16, paddingVertical: 12, gap: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: alpha(colors.ivory, 0.12) },
  rowHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  rowTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20 },
  rowState: { color: colors.textSmall, fontFamily: typography.bodyFontFamily },
  rowFree: { color: colors.tealOnDark, fontFamily: typography.bodyFontFamily, fontSize: 12.5 },
  part: { borderRadius: radius.card, backgroundColor: colors.cardDark, overflow: "hidden" },
  savedPart: { padding: 14, gap: 8 },
  partHead: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  preview: { color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20, marginTop: 4 },
  partBody: { paddingHorizontal: 16, paddingBottom: 16, gap: 10 },
  partTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 21, lineHeight: 27 },
  grid: { gap: 8, width: "100%", maxWidth: 240 },
  gridRow: { flexDirection: "row", gap: 8 },
  cell: { flex: 1, minHeight: 52, borderRadius: radius.card, borderWidth: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 3 },
  cellOn: { backgroundColor: alpha(colors.gold, 0.14), borderColor: colors.gold },
  cellOff: { borderStyle: "dashed", borderColor: alpha(colors.ivory, 0.22) },
  cellDigit: { color: colors.gold, fontFamily: typography.headlineRegularFontFamily, fontSize: 24 },
  cellDim: { color: colors.textFaint, fontSize: 18 },
  cellCount: { color: colors.textSoft, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11 },
  wrote: { color: colors.tealOnDark, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 },
  ask: { gap: 8 },
  question: { color: colors.gold, fontFamily: typography.bodyItalicFontFamily, fontSize: 14.5, lineHeight: 21 },
  next: { minHeight: 44, justifyContent: "center", alignItems: "flex-end" },
  chips: { gap: 8, paddingVertical: 4, paddingRight: 24 },
  chip: { minHeight: 40, justifyContent: "center", paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline },
  chipOn: { backgroundColor: alpha(colors.gold, 0.2), borderColor: alpha(colors.gold, 0.5) },
  chipText: { color: colors.textSoft, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 },
  chipTextOn: { color: colors.ivory },
  footerRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 16 },
  link: { minHeight: 44, justifyContent: "center", alignItems: "center", paddingHorizontal: 4 },
  linkText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  dangerText: { color: colors.errorText },
  consent: { padding: 16, gap: 10, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.gold, 0.5) },
  confirm: { padding: 16, gap: 10, borderRadius: radius.card, backgroundColor: alpha(colors.errorText, 0.08) },
  stack: { gap: 10 },
  flex: { flex: 1, minWidth: 0 },
  label: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  primary: { minHeight: 54, borderRadius: 27, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  primaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 16, textAlign: "center" },
  secondary: { minHeight: 48, borderRadius: 24, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  secondaryText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, textAlign: "center" },
  loadingRow: { flexDirection: "row", alignItems: "center", gap: 10 }
});
