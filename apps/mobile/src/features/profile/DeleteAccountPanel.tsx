import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { alpha, radius, typography, type Palette } from "../../theme";
import { useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";

// Account deletion (Google Play requirement). The person types the phrase themselves; the app then
// sends the machine token. Hidden until the account-delete function and its SQL are deployed.
export const deletePhrase = { vi: "XÓA", en: "DELETE" };
// Vietnamese writes the tone mark on either vowel (XÓA / XOÁ); both are the same word.
const acceptedPhrases = { vi: [deletePhrase.vi, "XOÁ"], en: [deletePhrase.en] };

export function DeleteAccountPanel({ language, onDelete, notice }: {
  language: Language;
  onDelete: () => Promise<string | null>;
  /** Optional extra explanation shown under the main text (e.g. the Google Play subscription notice). */
  notice?: ReactNode;
}) {
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const phrase = vi ? deletePhrase.vi : deletePhrase.en;
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // NFC first: some keyboards send the letter and its tone mark as separate characters.
  const entry = typed.normalize("NFC").trim().toUpperCase();
  const ready = acceptedPhrases[vi ? "vi" : "en"].includes(entry) && !busy;
  return (
    <View style={s.root}>
      <Text style={s.title} accessibilityRole="header">{vi ? "Xóa tài khoản" : "Delete account"}</Text>
      <Text style={s.body}>
        {vi
          ? "Tài khoản và dữ liệu đã đồng bộ (hồ sơ, Nhật ký, trò chuyện, bài đọc AI đã lưu) sẽ bị xóa vĩnh viễn và không khôi phục được. Dữ liệu trên thiết bị này cũng được dọn sạch."
          : "Your account and synced data (profile, Journal, chats, saved AI readings) will be permanently deleted and cannot be restored. Data on this device is cleared too."}
      </Text>
      {notice}
      <Text style={s.label}>{vi ? `Gõ ${phrase} để xác nhận` : `Type ${phrase} to confirm`}</Text>
      <TextInput value={typed} onChangeText={setTyped} autoCapitalize="characters" accessibilityLabel={vi ? `Gõ ${phrase} để xác nhận` : `Type ${phrase} to confirm`} style={s.input} />
      {error ? <Text accessibilityRole="alert" style={s.error}>{error}</Text> : null}
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: !ready }} disabled={!ready} style={[s.danger, !ready && s.disabled]}
        onPress={async () => {
          setBusy(true);
          setError("");
          const failure = await onDelete();
          setBusy(false);
          if (failure) setError(failure);
        }}>
        <Text style={s.dangerText}>{busy ? (vi ? "Đang xóa…" : "Deleting…") : vi ? "Xóa vĩnh viễn" : "Delete permanently"}</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 12, paddingTop: 8 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 28 },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22 },
  label: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, marginTop: 6 },
  input: { minHeight: 52, borderRadius: radius.pill, borderWidth: 1, borderColor: alpha(colors.errorText, 0.5), paddingHorizontal: 18, color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 16, backgroundColor: colors.cardDark },
  error: { color: colors.rose, fontFamily: typography.bodyFontFamily, fontSize: 13.5 },
  danger: { minHeight: 52, borderRadius: radius.pill, backgroundColor: colors.rose, alignItems: "center", justifyContent: "center", marginTop: 6 },
  disabled: { opacity: 0.45 },
  dangerText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 }
});
