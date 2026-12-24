import type { ReactNode } from "react";
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { radius, textStyles, type Palette } from "../theme";
import { useThemedStyles } from "../themeContext";

import { Button, type ButtonProps } from "./Button";
import { ScreenHeader } from "./ScreenHeader";
import { useMotionPreference } from "./useMotionPreference";

export type SheetProps = {
  visible: boolean;
  title: string;
  /** Called by Android Back, the area above the sheet and the close button. */
  onClose: () => void;
  /** Spoken name of the ways to close that have no words on screen («Đóng»). */
  closeLabel: string;
  children?: ReactNode;
  /** Buttons under the content, the main one first: it is primary and the others quiet unless "kind" says otherwise. Without any, the sheet shows a close button beside the title. */
  actions?: ButtonProps[];
  testID?: string;
};

/**
 * Bottom sheet (board dot1-Components). Title, content and buttons scroll together, so at large text sizes every button
 * can still be reached. The area behind is a sibling of the sheet, not its parent: a pressable parent would hide the
 * sheet's own text and buttons from a screen reader.
 */
export function Sheet({ actions, children, closeLabel, onClose, testID, title, visible }: SheetProps) {
  const styles = useThemedStyles(makeStyles);
  const reduceMotion = useMotionPreference();
  const insets = useSafeAreaInsets();
  // Android keeps a modal clear of the system bars by itself; adding the inset there would count it twice.
  const bottomInset = Platform.OS === "ios" ? insets.bottom : 0;
  return (
    <Modal animationType={reduceMotion ? "none" : "fade"} onRequestClose={onClose} transparent visible={visible}>
      {/* The flag sits here, not on the sheet: on the sheet, VoiceOver would skip the named close area beside it. */}
      <View accessibilityViewIsModal style={styles.frame} testID={testID ? `${testID}-frame` : undefined}>
        <Pressable accessibilityLabel={closeLabel} accessibilityRole="button" onPress={onClose} style={styles.scrim} testID={testID ? `${testID}-scrim` : undefined} />
        <View style={styles.sheet} testID={testID}>
          <View style={styles.grab} />
          <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(24, bottomInset) }]} keyboardShouldPersistTaps="handled" style={styles.scroll}>
            {actions?.length
              ? <Text accessibilityRole="header" style={styles.title}>{title}</Text>
              : <ScreenHeader kind="sheet" title={title} closeLabel={closeLabel} onClose={onClose} style={styles.header} />}
            {children}
            {actions?.map((action, index) => <Button key={action.label} full {...action} kind={action.kind ?? (index === 0 ? "primary" : "quiet")} />)}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/** Paragraph inside a sheet; "note" is the small line under it. */
export function SheetText({ children, tone = "body" }: { children: ReactNode; tone?: "body" | "note" }) {
  const styles = useThemedStyles(makeStyles);
  return <Text style={tone === "note" ? styles.note : styles.body}>{children}</Text>;
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  frame: { flex: 1, justifyContent: "flex-end" },
  scrim: { backgroundColor: colors.scrim, bottom: 0, left: 0, position: "absolute", right: 0, top: 0 },
  sheet: {
    alignSelf: "center",
    backgroundColor: colors.surfaceContainer,
    borderColor: colors.accentBorder,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderTopWidth: 1,
    // Leaves a strip of the screen behind visible and pressable at any text size.
    maxHeight: "88%",
    maxWidth: 720,
    paddingTop: 8,
    width: "100%"
  },
  grab: { alignSelf: "center", backgroundColor: colors.outline, borderRadius: radius.pill, height: 4, width: 40 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: 12, paddingHorizontal: 20, paddingTop: 12 },
  // The content already has the sheet's side padding.
  header: { paddingLeft: 0, paddingRight: 0 },
  title: { ...textStyles.sectionTitle, color: colors.onSurface },
  body: { ...textStyles.body, color: colors.onSurface },
  note: { ...textStyles.caption, color: colors.onSurfaceVariant }
});
