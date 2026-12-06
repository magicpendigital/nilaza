import React, { useMemo, useRef, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { shareAlwaysDarkNote } from "../../i18n";
import { colors, layout } from "../../theme";
import { useTheme } from "../../themeContext";
import type { Language } from "../../types";
import { copyShareText, shareCardImage, shareLinkText, type ShareOutcome } from "./captureShareCard";
import type { ShareCardModel } from "./shareCardContent";
import type { ShareFormat } from "./shareEvents";
import { buildShareQrUrl, buildShareUrl, shareLinkMessage, type ShareLinkInput } from "./shareLink";
import { ShareCardView } from "./ShareCardView";

export type ShareEventName = "share_tapped" | "share_completed";
export type ShareEventMeta = { surface: string; action: "image" | "link"; outcome?: "returned" | "unavailable" | "failed"; /** Image shares only. */ format?: ShareFormat };

type Props = {
  visible: boolean;
  language: Language;
  model: ShareCardModel;
  /** Public values the link may carry, fixed once per opening so the same share id is used for both buttons. */
  link: ShareLinkInput;
  /** Invite flows lead with the link; card flows lead with the image. */
  primary?: "image" | "link";
  onClose: () => void;
  onEvent: (name: ShareEventName, meta: ShareEventMeta) => void;
};

export function ShareCardSheet({ visible, language, model, link, primary = "image", onClose, onEvent }: Props) {
  const vi = language === "vi";
  // The share screen and the image are dark in both themes (Owner decision 05/12/2026); one line says so.
  const { appScheme, enabled: themeSwitchEnabled } = useTheme();
  const cardRef = useRef<View>(null);
  const { width } = useWindowDimensions();
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [busy, setBusy] = useState(false);
  // Post 4:5 first: Facebook feed, Zalo and Messenger are the first channels (Owner, 28/11/2026).
  const [format, setFormat] = useState<ShareFormat>("post");
  const postWidth = Math.max(240, Math.min(360, width - 48));
  // The 9:16 preview is narrower so the whole card and the buttons stay close on a phone screen; the image is still 1080x1920.
  const cardWidth = format === "story" ? Math.round(postWidth * 0.72) : postWidth;
  // T2 (Owner, 28/11/2026): Tarot shares get "Kèm ý nghĩa lá bài", on by default. It controls both the meaning line on the
  // image and the meaning flag in the link and QR, so the page shows the meaning only when the image does.
  const tarot = model.surface === "today_card" || model.surface === "tarot_reading";
  const [withMeaning, setWithMeaning] = useState(true);
  const includeMeaning = tarot && withMeaning;
  const url = useMemo(() => buildShareUrl({ ...link, withMeaning: includeMeaning }), [link, includeMeaning]);
  const qrUrl = useMemo(
    () => buildShareQrUrl(language, model.surface, { cardIds: link.cardIds, reversed: link.reversed, withMeaning: includeMeaning }),
    [language, model.surface, link, includeMeaning]
  );
  const shownModel = useMemo(() => (tarot && !withMeaning ? { ...model, message: "" } : model), [model, tarot, withMeaning]);

  const finish = (action: "image" | "link", outcome: ShareOutcome, copied = false) => {
    onEvent("share_completed", { surface: model.surface, action, outcome, ...(action === "image" ? { format } : {}) });
    setBusy(false);
    setStatusIsError(outcome !== "returned");
    setStatus(
      outcome === "failed"
        ? vi ? "Chưa chia sẻ được. Bạn thử lại hoặc dùng nút gửi link." : "Could not share. Try again or use the link button."
        : outcome === "unavailable"
          ? vi ? "Thiết bị này chưa hỗ trợ chia sẻ ảnh. Hãy dùng nút gửi link." : "Image sharing is not available here. Use the link button."
          : copied
            ? vi ? "Đã sao chép lời nhắn kèm link. Nếu ứng dụng bạn chọn không hiện lời nhắn cùng ảnh, hãy dán vào tin nhắn." : "Message and link copied. If the app you chose does not show the message with the image, paste it into your message."
            : ""
    );
  };

  const shareImage = async () => {
    if (busy) return;
    setBusy(true);
    setStatus("");
    onEvent("share_tapped", { surface: model.surface, action: "image", format });
    // The message travels with the image. It is also copied first, because some apps (Facebook, Messenger) drop the text of an image share.
    const message = shareLinkMessage(language, model.surface, url, model);
    const copied = await copyShareText(message);
    finish("image", await shareCardImage(cardRef, vi ? "Chia sẻ thẻ Nilaza" : "Share your Nilaza card", message, format), copied);
  };

  const shareLink = async () => {
    if (busy) return;
    setBusy(true);
    setStatus("");
    onEvent("share_tapped", { surface: model.surface, action: "link" });
    finish("link", await shareLinkText(shareLinkMessage(language, model.surface, url, model), "Nilaza"));
  };

  const imageButton = { label: vi ? "Chia sẻ ảnh" : "Share image", onPress: shareImage };
  const linkButton = { label: primary === "link" ? (vi ? "Gửi lời mời" : "Send invite") : vi ? "Gửi kèm link" : "Send link", onPress: shareLink };
  const [first, second] = primary === "link" ? [linkButton, imageButton] : [imageButton, linkButton];

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
      <View style={styles.root}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>{vi ? "Chia sẻ" : "Share"}</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel={vi ? "Khổ ảnh" : "Image size"} style={styles.formats}>
            {formatOptions.map((option) => {
              const selected = option.id === format;
              return (
                <Pressable
                  key={option.id}
                  testID={`share-format-${option.id}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected, disabled: busy }}
                  disabled={busy}
                  onPress={() => setFormat(option.id)}
                  style={[styles.format, selected && styles.formatActive]}
                >
                  <Text style={[styles.formatText, selected && styles.formatTextActive]}>{vi ? option.vi : option.en}</Text>
                </Pressable>
              );
            })}
          </View>
          {tarot ? (
            <Pressable
              testID="share-meaning-toggle"
              accessibilityRole="switch"
              accessibilityState={{ checked: withMeaning, disabled: busy }}
              accessibilityHint={vi ? "Bật thì ảnh và link có câu ý nghĩa của lá bài." : "When on, the image and the link include the card meaning."}
              disabled={busy}
              onPress={() => setWithMeaning((value) => !value)}
              style={styles.toggle}
            >
              <Text style={styles.toggleLabel}>{vi ? "Kèm ý nghĩa lá bài" : "Include the card meaning"}</Text>
              <View style={[styles.track, withMeaning && styles.trackOn]}>
                <View style={[styles.thumb, withMeaning && styles.thumbOn]} />
              </View>
            </Pressable>
          ) : null}
          <View style={styles.cardWrap}>
            <ShareCardView ref={cardRef} model={shownModel} width={cardWidth} format={format} qrUrl={qrUrl} />
          </View>
          {themeSwitchEnabled ? <Text testID="share-always-dark-note" style={styles.darkNote}>{shareAlwaysDarkNote(appScheme === "light", language)}</Text> : null}
          <Text style={styles.privacy}>
            {vi
              ? "Thẻ chỉ có nội dung công khai của thư viện. Câu hỏi, ghi chú, tâm trạng và thông tin sinh của bạn không được gửi đi."
              : "The card only has public library content. Your question, notes, mood and birth details are not sent."}
          </Text>
          <Text style={styles.privacy}>
            {vi
              ? "Ảnh được gửi kèm lời nhắn và link của bạn. Nếu ứng dụng nhận không hiện lời nhắn, lời nhắn đã được sao chép sẵn để bạn dán."
              : "The image goes with a message and your link. If the receiving app does not show the message, it is already copied so you can paste it."}
          </Text>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} onPress={first.onPress} style={[styles.primary, busy && styles.disabled]}>
            <Text style={styles.primaryText}>{first.label}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} onPress={second.onPress} style={[styles.secondary, busy && styles.disabled]}>
            <Text style={styles.secondaryText}>{second.label}</Text>
          </Pressable>
          {status ? <Text accessibilityLiveRegion="polite" style={[styles.status, statusIsError ? null : styles.statusOk]}>{status}</Text> : null}
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.close}>
            <Text style={styles.closeText}>{vi ? "Đóng" : "Close"}</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

const formatOptions: { id: ShareFormat; vi: string; en: string }[] = [
  { id: "post", vi: "Bài đăng 4:5", en: "Post 4:5" },
  { id: "story", vi: "Story 9:16", en: "Story 9:16" }
];

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.charcoal },
  content: { padding: 24, alignItems: "center", gap: 14 },
  title: { color: colors.ivory, fontFamily: "EBGaramond_500Medium", fontSize: 28, alignSelf: "flex-start" },
  cardWrap: { alignItems: "center" },
  formats: { flexDirection: "row", gap: 8, alignSelf: "stretch" },
  format: { flex: 1, minHeight: layout.minimumTouchTarget, borderRadius: 8, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", paddingHorizontal: 10 },
  formatActive: { backgroundColor: colors.ivory, borderColor: colors.ivory },
  formatText: { color: colors.ivory, fontFamily: "HankenGrotesk_500Medium", fontSize: 14 },
  formatTextActive: { color: colors.charcoal, fontFamily: "HankenGrotesk_600SemiBold" },
  darkNote: { color: colors.textBody, fontFamily: "HankenGrotesk_400Regular", fontSize: 15, lineHeight: 22, textAlign: "center" },
  privacy: { color: colors.muted, fontFamily: "HankenGrotesk_400Regular", fontSize: 13, lineHeight: 19, textAlign: "center" },
  primary: { minHeight: layout.minimumTouchTarget, alignSelf: "stretch", borderRadius: 8, backgroundColor: colors.ivory, alignItems: "center", justifyContent: "center" },
  primaryText: { color: colors.charcoal, fontFamily: "HankenGrotesk_600SemiBold", fontSize: 16 },
  secondary: { minHeight: layout.minimumTouchTarget, alignSelf: "stretch", borderRadius: 8, borderWidth: 1, borderColor: colors.gold, alignItems: "center", justifyContent: "center" },
  secondaryText: { color: colors.gold, fontFamily: "HankenGrotesk_600SemiBold", fontSize: 16 },
  toggle: { minHeight: layout.minimumTouchTarget, alignSelf: "stretch", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  toggleLabel: { flex: 1, color: colors.ivory, fontFamily: "HankenGrotesk_500Medium", fontSize: 15 },
  track: { width: 44, height: 26, borderRadius: 13, borderWidth: 1, borderColor: colors.border, padding: 2, justifyContent: "center" },
  trackOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  thumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.muted },
  thumbOn: { backgroundColor: colors.charcoal, alignSelf: "flex-end" },
  disabled: { opacity: 0.6 },
  statusOk: { color: colors.moon },
  status: { color: colors.errorText, fontFamily: "HankenGrotesk_400Regular", fontSize: 13, textAlign: "center" },
  close: { minHeight: layout.minimumTouchTarget, alignItems: "center", justifyContent: "center" },
  closeText: { color: colors.moon, fontFamily: "HankenGrotesk_500Medium", fontSize: 15 }
});
