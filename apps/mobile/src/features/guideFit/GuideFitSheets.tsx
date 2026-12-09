import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { alpha, radius, typography, type Palette } from "../../theme";
import { useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import type { GuideFitCopyId } from "./copy";
import { guideFitLang, guideFitText } from "./text";
import { GUIDE_FIT_MESSAGE_COUNT } from "./gates";

// GR1 (2026-12-08), boards gf-Sheet-Settings and gf-Chip-Guide: the "Why?" sheet, the one-time notice before the first read,
// and the sheet that shows the summary a new guide reads. Every sheet has a close button; none animates.

const text = (id: GuideFitCopyId, language: Language) => guideFitText(id, language);
const withCount = (value: string) => value.replace("{N}", String(GUIDE_FIT_MESSAGE_COUNT));

/** The link sentence at the end of GF-14, split off so it can be a real link to the data page. */
const DATA_LINK = { vi: "Xem cách xử lý dữ liệu.", en: "See how data is handled." } as const;
export function splitDataLink(body: string, language: Language): { lead: string; link?: string } {
  const link = DATA_LINK[guideFitLang(language)];
  return body.endsWith(link) ? { lead: body.slice(0, body.length - link.length).trimEnd(), link } : { lead: body };
}

function SheetFrame({ visible, onRequestClose, title, children }: { visible: boolean; onRequestClose: () => void; title: string; children: ReactNode }) {
  const s = useThemedStyles(makeStyles);
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onRequestClose}>
      <View style={s.backdrop}>
        <View style={s.sheet} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
            <Text style={s.title} accessibilityRole="header">{title}</Text>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function Button({ label, onPress, testID }: { label: string; onPress: () => void; testID?: string }) {
  const s = useThemedStyles(makeStyles);
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.button} testID={testID}>
      <Text style={s.buttonText}>{label}</Text>
    </Pressable>
  );
}

export type GuideFitWhySheetProps = {
  visible: boolean;
  language: Language;
  /** Fixed topic label (GF-18..GF-25) for a topic the chip may name; undefined for sensitive topics. */
  topicLabel?: string;
  onClose: () => void;
  /** Turns the whole feature off (the same switch as in Tôi). */
  onTurnOff: () => void;
};

export function GuideFitWhySheet({ visible, language, topicLabel, onClose, onTurnOff }: GuideFitWhySheetProps) {
  const s = useThemedStyles(makeStyles);
  return (
    <SheetFrame visible={visible} onRequestClose={onClose} title={text("GF-27", language)}>
      <Text style={s.body}>{withCount(text("GF-09", language))}</Text>
      {topicLabel ? <Text style={s.body} testID="guide-fit-why-topic">{text("GF-42", language).replace("{nhãn}", topicLabel).replace("{label}", topicLabel)}</Text> : null}
      <Text style={s.body}>{text("GF-48", language)}</Text>
      <Button label={text("GF-10", language)} onPress={onTurnOff} testID="guide-fit-turn-off" />
      <Button label={text("GF-53", language)} onPress={onClose} testID="guide-fit-why-close" />
    </SheetFrame>
  );
}

export type GuideFitNoticeSheetProps = {
  visible: boolean;
  language: Language;
  onGotIt: () => void;
  onTurnOff: () => void;
  /** Android Back: closes without answering; the notice comes back next time and nothing is read meanwhile. */
  onDismiss: () => void;
  onOpenData: () => void;
};

export function GuideFitNoticeSheet({ visible, language, onGotIt, onTurnOff, onDismiss, onOpenData }: GuideFitNoticeSheetProps) {
  const s = useThemedStyles(makeStyles);
  const { lead, link } = splitDataLink(withCount(text("GF-14", language)), language);
  return (
    <SheetFrame visible={visible} onRequestClose={onDismiss} title={text("GF-13", language)}>
      <Text style={s.body}>{lead}{link ? " " : ""}{link ? (
        <Text accessibilityRole="link" onPress={onOpenData} style={s.link} testID="guide-fit-notice-link">{link}</Text>
      ) : null}</Text>
      <Text style={s.body}>{text("GF-48", language)}</Text>
      <View style={s.pair}>
        <Pressable accessibilityRole="button" onPress={onGotIt} style={s.pairButton} testID="guide-fit-notice-ok">
          <Text style={s.buttonText}>{text("GF-41", language)}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onTurnOff} style={s.pairButton} testID="guide-fit-notice-off">
          <Text style={s.buttonText}>{text("GF-43", language)}</Text>
        </Pressable>
      </View>
    </SheetFrame>
  );
}

export type GuideFitSummarySheetProps = {
  visible: boolean;
  language: Language;
  /** Exactly the text the new guide reads. */
  summary: string;
  onRemove: () => void;
  onClose: () => void;
};

export function GuideFitSummarySheet({ visible, language, summary, onRemove, onClose }: GuideFitSummarySheetProps) {
  const s = useThemedStyles(makeStyles);
  return (
    <SheetFrame visible={visible} onRequestClose={onClose} title={text("GF-49", language)}>
      <Text style={s.body} selectable testID="guide-fit-summary-text">{summary}</Text>
      <Button label={text("GF-52", language)} onPress={onRemove} testID="guide-fit-summary-remove" />
      <Button label={text("GF-53", language)} onPress={onClose} testID="guide-fit-summary-close" />
    </SheetFrame>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.55)" },
  sheet: { maxHeight: "85%", borderTopLeftRadius: radius.card * 2, borderTopRightRadius: radius.card * 2, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: alpha(colors.gold, 0.35) },
  content: { padding: 20, gap: 12 },
  title: { color: colors.ivory, fontFamily: typography.headlineFontFamily, fontSize: 22, lineHeight: 28 },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22 },
  link: { color: colors.link, fontFamily: typography.bodySemiBoldFontFamily, textDecorationLine: "underline" },
  button: { minHeight: 48, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  buttonText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, textAlign: "center" },
  // Equal size and equal weight: neither answer is the "nicer" one (design: no confirm-shaming).
  pair: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pairButton: { flexGrow: 1, flexBasis: 140, minHeight: 48, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 }
});
