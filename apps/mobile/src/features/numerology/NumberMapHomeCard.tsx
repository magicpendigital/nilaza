// 2026-12-24 (Lot 1, board nummap2-Main): the Number Map shortcut, first card of "Dành cho bạn" on Home.
// Without a saved report it shows the life path number; with one it offers one question of the report per day.
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { alpha, radius, typography, type Palette } from "../../theme";
import { useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { buildNumerologyMap } from "./calc";
import { fill, numberBlock } from "./content";
import { shortReportDate } from "./NumerologyReport";
import { pageCopy } from "./reportContent";
import { useSavedNumerologyReport, type ReportStorage } from "./reportStore";

/** Questions that read as a reproach on the Home screen are kept for the report itself. */
const heavy = /chưa dám|không dám|afraid|not dare/i;

export function homeQuestion(questions: string[], now: Date): string | undefined {
  const usable = questions.filter((question) => !heavy.test(question));
  if (!usable.length) return undefined;
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
  return usable[day % usable.length];
}

export function NumberMapHomeCard({ language, now, birthDate, storage, locked = false, onOpen, onReadReport, onWrite }: {
  language: Language; now: Date; birthDate: string;
  /** Account storage; a guest has no saved report. */
  storage?: ReportStorage;
  /** Premium is on sale and this account is free. */
  locked?: boolean;
  onOpen: () => void;
  onReadReport: () => void;
  onWrite: (prompt: string) => void;
}) {
  const s = useThemedStyles(makeStyles);
  const copy = pageCopy(language).home;
  const { report } = useSavedNumerologyReport(storage);
  const lifePath = buildNumerologyMap(birthDate)?.lifePath;
  const question = report ? homeQuestion(report.questions, now) : undefined;

  if (report && question) {
    return (
      <View testID="home-number-map" style={s.card}>
        <Text style={s.kicker}>{fill(copy.reportKicker, { date: shortReportDate(report.createdAt) }).toUpperCase()}</Text>
        <Text style={s.label}>{copy.questionLabel}</Text>
        <Text style={s.question} numberOfLines={4}>{question}</Text>
        <View style={s.pair}>
          <Pressable hitSlop={{ bottom: 4, top: 4 }} testID="home-number-map-write" accessibilityRole="button" accessibilityLabel={`${copy.write}: ${question}`} onPress={() => onWrite(question)} style={s.primary}>
            <Text style={s.primaryText}>{copy.write}</Text>
          </Pressable>
          <Pressable hitSlop={{ bottom: 4, top: 4 }} testID="home-number-map-read" accessibilityRole="button" onPress={onReadReport} style={s.secondary}>
            <Text style={s.secondaryText}>{copy.read}</Text>
          </Pressable>
        </View>
        <Text style={s.hint}>{copy.daily}</Text>
      </View>
    );
  }

  const title = lifePath ? numberBlock(lifePath, language).title : undefined;
  return (
    <Pressable testID="home-number-map" accessibilityRole="button" onPress={onOpen} style={s.card}
      accessibilityLabel={[copy.kicker, lifePath ? `${lifePath.label}, ${title}` : "", copy.open].filter(Boolean).join(". ")}>
      <View style={s.head}>
        <Text style={s.kicker}>{copy.kicker.toUpperCase()}</Text>
        {locked ? <Text style={s.chip}>{copy.chipFree}</Text> : null}
      </View>
      {lifePath ? (
        <View style={s.numberRow}>
          <Text style={s.number}>{lifePath.label}</Text>
          <Text style={s.title}>{title}</Text>
        </View>
      ) : null}
      <Text style={s.body}>{locked ? `${copy.body} ${copy.bodyPremium}` : copy.body}</Text>
      <View style={[s.primary, s.start]}><Text style={s.primaryText}>{`${copy.open} →`}</Text></View>
    </Pressable>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  card: { flexGrow: 1, gap: 8, padding: 16, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: alpha(colors.gold, 0.35) },
  head: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  kicker: { color: colors.tealOnDark, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11, letterSpacing: 1.5 },
  chip: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11.5, borderWidth: 1, borderColor: alpha(colors.gold, 0.5), borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  numberRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  number: { color: colors.gold, fontFamily: typography.headlineRegularFontFamily, fontSize: 48, lineHeight: 54 },
  title: { flex: 1, color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 21, lineHeight: 26 },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20 },
  label: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  question: { color: colors.gold, fontFamily: typography.bodyItalicFontFamily, fontSize: 15, lineHeight: 22 },
  hint: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 17 },
  pair: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  start: { alignSelf: "flex-start", marginTop: "auto" },
  primary: { minHeight: 40, borderRadius: 20, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  primaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 },
  secondary: { minHeight: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  secondaryText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 }
});
