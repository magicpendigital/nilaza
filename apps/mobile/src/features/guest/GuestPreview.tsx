import Ionicons from "@expo/vector-icons/Ionicons";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { BackHandler, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { alpha, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { CardLibrary, type LibraryCard } from "../tarot/CardLibrary";
import { drawRandomCards, type RandomSource } from "../tarot/randomDraw";
import { GuestWhoReadsScreen } from "../privacy/GuestWhoReadsScreen";
import { guestWhoReadsCopy, guestWhoReadsLanguage } from "../privacy/guestWhoReadsCopy";

// Xem thử không cần tài khoản (analysis N-01, Owner decision 2026-10-31): static content only, the
// 78-card library with meanings and the 12 sign guides. Nothing here calls AI or stores data.
// Tarot v2 pack 0 (Owner 2026-11-16, Q2): a guest can also draw a card here and see its picture, name and orientation,
// but not the meaning of the reading; the meaning asks for an account.
// Pack 1 (Owner 2026-11-16, option A): the card is issued by the server for this device and day (onDrawGuestCard), so after
// sign-in the account keeps the same card and only the AI analysis is left. Offline or without the server secret the card is a
// local preview that is not kept, and the screen says so.
// C4 (Owner 19/12/2026): the eye icon in the top bar opens «Ai đọc được chuyện bạn kể» for guests; Back closes it.
type Tab = "cards" | "draw" | "signs";

export function GuestPreview({ language, deckName, cards, renderCard, signs, renderSign, onCreateAccount, onSignIn, onExit, onDrawGuestCard, random }: {
  language: Language;
  deckName: string;
  cards: LibraryCard[];
  renderCard: (cardId: string, open: (cardId: string) => void) => ReactNode;
  signs: { id: string; name: string }[];
  renderSign: (signId: string) => ReactNode;
  onCreateAccount: () => void;
  onSignIn: () => void;
  onExit: () => void;
  /** Asks the server for this device's card of the day (and stores it); null or a throw means "use the local preview". */
  onDrawGuestCard?: () => Promise<{ cardId: string; reversed: boolean } | null>;
  /** Test seam for the local preview draw. */
  random?: RandomSource;
}) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const [tab, setTab] = useState<Tab>("cards");
  const [cardId, setCardId] = useState<string | null>(null);
  const [signId, setSignId] = useState<string | null>(null);
  const [drawn, setDrawn] = useState<{ card: LibraryCard; reversed: boolean; kept: boolean } | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);
  const detailOpen = Boolean(tab === "cards" ? cardId : signId);
  const back = () => {
    if (privacyOpen) {
      setPrivacyOpen(false);
      return;
    }
    if (detailOpen) {
      setCardId(null);
      setSignId(null);
      return;
    }
    onExit();
  };
  const backRef = useRef(back);
  backRef.current = back;
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => { backRef.current(); return true; });
    return () => subscription.remove();
  }, []);
  useEffect(() => { scrollRef.current?.scrollTo?.({ y: 0, animated: false }); }, [tab, cardId, signId, privacyOpen]);
  const openCard = (id: string) => setCardId(id);
  const drawOne = async () => {
    if (drawing) return;
    setDrawing(true);
    try {
      let issued: { cardId: string; reversed: boolean } | null = null;
      if (onDrawGuestCard) {
        try { issued = await onDrawGuestCard(); } catch { issued = null; }
      }
      const known = issued ? cards.find((card) => card.id === issued!.cardId) : undefined;
      if (known && issued) { setDrawn({ card: known, reversed: issued.reversed, kept: true }); return; }
      const pick = drawRandomCards(1, cards.length, { random })[0];
      if (pick) setDrawn({ card: cards[pick.index], reversed: pick.reversed, kept: false });
    } finally {
      setDrawing(false);
    }
  };

  return (
    <View style={s.root}>
      <View style={s.top}>
        <Pressable accessibilityRole="button" accessibilityLabel={vi ? "Quay lại" : "Back"} onPress={back} style={s.iconButton}>
          <Ionicons name="arrow-back-outline" size={20} color={colors.ivory} />
        </Pressable>
        <Text style={s.topTitle}>{vi ? "Xem thử Nilaza" : "Explore Nilaza"}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={guestWhoReadsCopy[guestWhoReadsLanguage(language)]["c4.title"]}
          accessibilityState={{ selected: privacyOpen }}
          onPress={() => setPrivacyOpen(true)}
          style={s.iconButton}
          testID="guest-privacy-button"
        >
          <Ionicons name="eye-outline" size={20} color={colors.gold} />
        </Pressable>
      </View>
      {!detailOpen && !privacyOpen ? (
        <View accessibilityRole="tablist" style={s.tabs}>
          {([["cards", vi ? "78 lá bài" : "78 cards"], ["draw", vi ? "Rút bài" : "Draw"], ["signs", vi ? "12 cung" : "12 signs"]] as const).map(([id, label]) => (
            <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} onPress={() => setTab(id)} style={[s.tab, tab === id && s.tabActive]}>
              <Text style={[s.tabText, tab === id && s.tabTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <ScrollView ref={scrollRef} contentContainerStyle={s.content}>
        {privacyOpen ? (
          <GuestWhoReadsScreen language={language} onCreateAccount={onCreateAccount} />
        ) : tab === "draw" ? (
          <View style={s.drawBox}>
            <Text accessibilityRole="header" style={s.detailTitle}>{vi ? "Rút một lá cho bạn" : "Draw a card for you"}</Text>
            <Text style={s.drawLead}>{vi
              ? "Hít một hơi, nghĩ về điều bạn đang bận lòng, rồi rút. Xem lá bài là miễn phí; ý nghĩa của bài đọc dành cho tài khoản Nilaza."
              : "Take a breath, think of what is on your mind, then draw. Seeing the card is free; the meaning of the reading is for Nilaza accounts."}</Text>
            {drawn ? (
              <View style={s.drawResult}>
                <Image source={drawn.card.image} resizeMode="contain" style={[s.drawImage, drawn.reversed && s.drawImageReversed]}
                  accessibilityLabel={`${drawn.card.name}. ${drawn.reversed ? (vi ? "Lá ngược" : "Reversed") : (vi ? "Lá xuôi" : "Upright")}`} />
                <Text style={s.drawName}>{drawn.card.name}</Text>
                <Text style={s.drawSub}>{[drawn.card.sub, drawn.reversed ? (vi ? "Ngược" : "Reversed") : (vi ? "Xuôi" : "Upright")].filter(Boolean).join(" · ")}</Text>
                <Text style={s.drawNote}>{drawn.kept
                  ? (vi ? "Lá này đã được giữ cho bạn hôm nay. Đăng nhập trong hôm nay để mở bài đọc đúng lá này."
                    : "This card is kept for you today. Sign in today to open the reading of this very card.")
                  : (vi ? "Chưa kết nối được máy chủ nên đây chỉ là lá xem thử. Khi đăng nhập, lá bài sẽ được rút lại."
                    : "The server could not be reached, so this is only a preview card. When you sign in, the card is drawn again.")}</Text>
                <View style={s.lockPanel}>
                  <Ionicons name="lock-closed-outline" size={20} color={colors.gold} accessible={false} />
                  <Text style={s.lockTitle}>{vi ? "Ý nghĩa của bài đọc dành cho tài khoản" : "The meaning of the reading is for accounts"}</Text>
                  <Text style={s.lockBody}>{vi
                    ? "Đăng nhập để xem lá này nói gì về câu hỏi của bạn, lưu vào Nhật ký và hỏi sâu hơn."
                    : "Sign in to see what this card says about your question, keep it in your Journal and go deeper."}</Text>
                  <View style={s.dockRow}>
                    <Pressable accessibilityRole="button" onPress={onSignIn} style={[s.dockButton, s.dockSecondary]}>
                      <Text style={s.dockSecondaryText}>{vi ? "Đăng nhập để xem ý nghĩa" : "Sign in to see the meaning"}</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={onCreateAccount} style={[s.dockButton, s.dockPrimary]}>
                      <Text style={s.dockPrimaryText}>{vi ? "Tạo tài khoản" : "Create account"}</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ) : null}
            {drawn?.kept ? (
              <Text style={s.drawNote}>{vi ? "Mỗi chủ đề một lá mỗi ngày. Ngày mai bạn rút lá mới." : "One card per topic each day. Tomorrow you draw a new one."}</Text>
            ) : (
              <Pressable accessibilityRole="button" accessibilityState={{ busy: drawing, disabled: drawing }} disabled={drawing} onPress={() => { void drawOne(); }} style={[s.drawButton, drawn && s.drawButtonQuiet, drawing && s.drawBusy]}>
                <Text style={[s.drawButtonText, drawn && s.drawButtonTextQuiet]}>{drawing ? (vi ? "Đang rút..." : "Drawing...") : drawn ? (vi ? "Rút lại" : "Draw again") : (vi ? "Rút một lá" : "Draw a card")}</Text>
              </Pressable>
            )}
          </View>
        ) : tab === "cards"
          ? cardId ? renderCard(cardId, openCard) : <CardLibrary language={language} deckName={deckName} cards={cards} onOpen={openCard} onPreview={openCard} />
          : signId ? (
            <View>
              <Text accessibilityRole="header" style={s.detailTitle}>{signs.find((sign) => sign.id === signId)?.name}</Text>
              {renderSign(signId)}
            </View>
          ) : (
            <View style={s.signGrid}>
              {signs.map((sign) => (
                <Pressable key={sign.id} accessibilityRole="button" onPress={() => setSignId(sign.id)} style={s.signChip}>
                  <Text style={s.signText}>{sign.name}</Text>
                </Pressable>
              ))}
            </View>
          )}
      </ScrollView>
      {privacyOpen ? null : (
      <View style={s.dock}>
        <Text style={s.dockText}>
          {vi ? "Tạo tài khoản để rút bài, trò chuyện với người dẫn đường và lưu Nhật ký." : "Create an account to draw cards, talk with guides and keep a Journal."}
        </Text>
        <View style={s.dockRow}>
          <Pressable accessibilityRole="button" onPress={onSignIn} style={[s.dockButton, s.dockSecondary]}>
            <Text style={s.dockSecondaryText}>{vi ? "Đăng nhập" : "Sign in"}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onCreateAccount} style={[s.dockButton, s.dockPrimary]}>
            <Text style={s.dockPrimaryText}>{vi ? "Tạo tài khoản" : "Create account"}</Text>
          </Pressable>
        </View>
      </View>
      )}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.charcoal },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingTop: 12, paddingBottom: 4 },
  iconButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  topTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 16 },
  tabs: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingBottom: 8 },
  tab: { minHeight: 40, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center" },
  tabActive: { backgroundColor: colors.ivory, borderColor: colors.ivory },
  tabText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  tabTextActive: { color: colors.charcoal },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  detailTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 32, lineHeight: 38, marginBottom: 12 },
  drawBox: { gap: 12, paddingTop: 4 },
  drawLead: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 23 },
  drawResult: { alignItems: "center", gap: 8, paddingTop: 8 },
  drawImage: { width: 190, height: 327 },
  drawImageReversed: { transform: [{ rotate: "180deg" }] },
  drawName: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 28, lineHeight: 32, textAlign: "center" },
  drawSub: { color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 13.5, textAlign: "center" },
  lockPanel: { alignSelf: "stretch", gap: 8, padding: 16, marginTop: 8, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.gold, 0.45), backgroundColor: colors.cardDark },
  lockTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15.5 },
  lockBody: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 21 },
  drawButton: { minHeight: 52, borderRadius: radius.pill, backgroundColor: colors.ivory, alignItems: "center", justifyContent: "center", marginTop: 8 },
  drawButtonQuiet: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.outline },
  drawNote: { color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20, textAlign: "center" },
  drawBusy: { opacity: 0.6 },
  drawButtonText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15.5 },
  drawButtonTextQuiet: { color: colors.ivory },
  signGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingTop: 8 },
  signChip: { minHeight: 48, minWidth: "30%", flexGrow: 1, paddingHorizontal: 14, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.gold, 0.4), alignItems: "center", justifyContent: "center", backgroundColor: colors.cardDark },
  signText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5 },
  dock: { padding: 16, gap: 10, borderTopWidth: 1, borderTopColor: alpha(colors.ivory, 0.12), backgroundColor: colors.cardDark },
  dockText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 19 },
  dockRow: { flexDirection: "row", gap: 10 },
  dockButton: { flex: 1, minHeight: 48, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  dockPrimary: { backgroundColor: colors.ivory },
  dockPrimaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5 },
  dockSecondary: { borderWidth: 1, borderColor: colors.outline },
  dockSecondaryText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5 }
});
