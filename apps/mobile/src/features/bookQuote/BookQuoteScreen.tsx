import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo, Animated, Pressable, ScrollView, StyleSheet, Text, View, findNodeHandle,
  type StyleProp, type ViewStyle
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors, layout, radius, typography } from "../../theme";
import type { Language } from "../../types";
import { useMotionPreference } from "../../a2ui/useMotionPreference";
import {
  bookQuoteAttribution, bookQuoteFeatureTitle, bookQuoteSourceLine, bookQuoteText, bookQuoteTitle,
  type BookQuoteBookId, type BookQuoteOfDay
} from "./content";
import { useBookQuoteOfDay, type BookQuoteLoader, type BookQuoteViewState } from "./useBookQuoteOfDay";
import { bookQuoteModel, type ShareRequest } from "../share/shareCardContent";
import {
  isBookQuoteSaved, loadSavedBookQuotes, saveSavedBookQuotes, toggleSavedBookQuote,
  type BookQuoteStorage, type SavedBookQuote
} from "./savedQuotes";
import { PremiumGate, useFeatureAccess, type FeatureAccessService } from "../access";

// "Lời người xưa" (book_quote): one line a day drawn from the whole library, picked by the server for the Vietnam day
// (bookQuoteService: server first, 24 h device cache). Layout and copy: prototype v4
// (docs/design/ux-analysis/book-quote-server-2026-11-29.md §11): date, ref, serif quote, attribution, source line,
// "Chia sẻ" pill, "Lời bình", "Câu hỏi cho bạn", three actions, saved quotes (always readable offline), footnote.
// Without a line it shows one calm state (loading with a skeleton, offline, error or empty); Back always works.

const soft = colors.textSoft;
const body = colors.textBody;

type Props = {
  language: Language;
  /** Opened from a book guide's page: today's line from that book. Otherwise the line of the day from the whole library. */
  book?: BookQuoteBookId;
  /** Account storage. A guest passes nothing and saved quotes stay in memory for this session. */
  storage?: BookQuoteStorage;
  /** Short persona name for the "Hỏi tiếp …" button. */
  personaName: (personaId: string) => string;
  onAskPersona: (quote: BookQuoteOfDay) => void;
  onWriteJournal: (quote: BookQuoteOfDay) => void;
  /** Opens the share sheet. The card carries only the approved quote, its source and its question. */
  onOpenShare?: (request: ShareRequest) => void;
  onEvent?: (name: string, metadata?: Record<string, string | number | boolean>) => void;
  onBack: () => void;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Premium account (App: displayed tier is premium). Only matters when Admin publishes book_quote as Premium. */
  isPremium?: boolean;
  /** Opens the Premium screen from the lock card; without it the card says where Premium lives. */
  onOpenPremium?: () => void;
  /** Free / Premium service (tests); defaults to the app-wide one fed by the start-up check. */
  featureAccessService?: FeatureAccessService;
  /** Line loader (tests); defaults to bookQuoteService.loadBookQuoteOfDay. */
  loadQuote?: BookQuoteLoader;
  /** Clock (tests). */
  now?: () => number;
};

export function BookQuoteScreen({ language, book, storage, personaName, onAskPersona, onWriteJournal, onOpenShare, onEvent, onBack, contentContainerStyle, isPremium = false, onOpenPremium, featureAccessService, loadQuote, now }: Props) {
  const vi = language === "vi";
  // Free / Premium switch (Admin, Owner publishes). Default config: Free for everyone, so nothing changes until a
  // Premium setting is published. Saved quotes stay outside the gate: what a user saved is never hidden.
  const access = useFeatureAccess("book_quote", { isPremium, service: featureAccessService });
  const { state, retrying, retry } = useBookQuoteOfDay({ book, load: loadQuote, now });
  const reduceMotion = useMotionPreference();
  const [saved, setSaved] = useState<SavedBookQuote[]>([]);
  const savedTouched = useRef(false);
  const scrollRef = useRef<ScrollView>(null);
  const savedY = useRef(0);
  const savedHeaderRef = useRef<Text>(null);
  const quoteRef = useRef<Text>(null);
  const focusQuote = useRef(false);
  const opened = useRef(false);
  const fade = useRef(new Animated.Value(1)).current;
  const quote = state.status === "ready" ? state.quote : null;
  const title = bookQuoteFeatureTitle(language);

  useEffect(() => {
    if (!quote) return;
    if (!opened.current) {
      opened.current = true;
      onEvent?.("book_quote_opened", { book: quote.book });
    }
    if (!reduceMotion) {
      fade.setValue(0);
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    }
    if (focusQuote.current) {
      focusQuote.current = false;
      const node = quoteRef.current ? findNodeHandle(quoteRef.current) : null;
      if (node) AccessibilityInfo.setAccessibilityFocus?.(node);
    }
    // Once per line shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote?.item.id, quote?.dateKey]);

  useEffect(() => {
    if (!storage) return;
    let live = true;
    void loadSavedBookQuotes(storage).then((items) => {
      if (live && !savedTouched.current) setSaved(items);
    });
    return () => { live = false; };
  }, [storage]);

  const persist = (next: SavedBookQuote[]) => {
    savedTouched.current = true;
    setSaved(next);
    if (storage) void saveSavedBookQuotes(storage, next).catch(() => undefined);
  };

  const toggleSave = () => {
    if (!quote) return;
    const entry: SavedBookQuote = {
      id: quote.item.id,
      book: quote.book,
      dateKey: quote.dateKey,
      savedAt: new Date().toISOString(),
      ref: bookQuoteText(quote.item, "ref", language),
      quote: bookQuoteText(quote.item, "quote", language)
    };
    const wasSaved = isBookQuoteSaved(saved, entry.id);
    persist(toggleSavedBookQuote(saved, entry));
    onEvent?.("book_quote_saved", { book: quote.book, saved: !wasSaved });
  };

  const onRetry = async () => {
    if (retrying) return;
    focusQuote.current = true;
    const next = await retry();
    if (next.status !== "ready") focusQuote.current = false;
    AccessibilityInfo.announceForAccessibility?.(retryAnnouncement(next, language));
  };

  const readSaved = () => {
    scrollRef.current?.scrollTo?.({ y: Math.max(0, savedY.current - 8), animated: !reduceMotion });
    const node = savedHeaderRef.current ? findNodeHandle(savedHeaderRef.current) : null;
    if (node) AccessibilityInfo.setAccessibilityFocus?.(node);
  };

  const isSaved = quote ? isBookQuoteSaved(saved, quote.item.id) : false;

  return (
    <ScrollView ref={scrollRef} testID="book-quote-screen" style={s.flex} contentContainerStyle={[s.screen, contentContainerStyle]}>
      <Header language={language} onBack={onBack} />
      <Text accessibilityRole="header" style={s.title}>{title}</Text>

      <PremiumGate access={access} language={language} onOpenPremium={onOpenPremium}>
        {quote ? (
          <Animated.View testID="book-quote-loaded" style={{ opacity: fade }}>
            <Text style={s.date}>{formatDateKey(quote.dateKey, language)}</Text>
            {state.status === "ready" && state.offline ? (
              <View testID="book-quote-cached-note" style={s.cachedNote}>
                <Ionicons name="cloud-offline-outline" size={14} color={colors.moon} accessible={false} />
                <Text style={s.cachedNoteText}>{vi ? "Không có mạng · đây vẫn là câu hôm nay, đã tải sẵn trên máy bạn" : "No connection · this is still today's line, already on your phone"}</Text>
              </View>
            ) : null}
            <Text style={s.ref}>{bookQuoteText(quote.item, "ref", language)}</Text>
            <Text ref={quoteRef} testID="book-quote-text" style={s.quote}>{`“${bookQuoteText(quote.item, "quote", language)}”`}</Text>
            <Text style={s.attribution}>{`— ${bookQuoteAttribution(quote.book, language)}`}</Text>
            <Text testID="book-quote-source" style={s.translator}>
              {bookQuoteSourceLine(quote.book, bookQuoteText(quote.item, "quote", language), language, quote.file.source.englishBase)}
            </Text>
            {onOpenShare ? (
              <Pressable testID="book-quote-share" accessibilityRole="button" accessibilityLabel={vi ? "Chia sẻ câu này" : "Share this line"}
                onPress={() => onOpenShare(bookQuoteShareRequest(quote, language))} style={s.sharePill}>
                <Ionicons name="share-social-outline" size={18} color={colors.gold} accessible={false} />
                <Text style={s.sharePillText}>{vi ? "Chia sẻ" : "Share"}</Text>
              </Pressable>
            ) : null}

            <View style={s.section}>
              <Text accessibilityRole="header" style={s.sectionTitle}>{vi ? "Lời bình" : "Commentary"}</Text>
              <Text style={s.body}>{bookQuoteText(quote.item, "gloss", language)}</Text>
            </View>
            <View style={s.section}>
              <Text accessibilityRole="header" style={s.sectionTitle}>{vi ? "Câu hỏi cho bạn" : "A question for you"}</Text>
              <Text style={s.question}>{bookQuoteText(quote.item, "question", language)}</Text>
            </View>

            <View style={s.actions}>
              <Pressable accessibilityRole="button" onPress={() => onAskPersona(quote)} style={s.primary}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.charcoal} accessible={false} />
                <Text style={s.primaryText}>{vi ? `Hỏi tiếp ${personaName(quote.file.personaId)}` : `Ask ${personaName(quote.file.personaId)} more`}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => onWriteJournal(quote)} style={s.secondary}>
                <Ionicons name="create-outline" size={18} color={colors.gold} accessible={false} />
                <Text style={s.secondaryText}>{vi ? "Viết vào nhật ký" : "Write in journal"}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityState={{ selected: isSaved }}
                accessibilityLabel={isSaved ? (vi ? "Đã lưu. Bỏ lưu câu này" : "Saved. Remove this quote") : (vi ? "Lưu câu này" : "Save this quote")}
                onPress={toggleSave} style={s.secondary}>
                <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={18} color={colors.gold} accessible={false} />
                <Text style={s.secondaryText}>{isSaved ? (vi ? "Đã lưu" : "Saved") : (vi ? "Lưu câu này" : "Save this quote")}</Text>
              </Pressable>
            </View>
          </Animated.View>
        ) : (
          <QuoteState state={state} language={language} retrying={retrying} onRetry={onRetry} onReadSaved={readSaved} />
        )}
      </PremiumGate>

      <View testID="book-quote-saved" style={s.savedSection} onLayout={(event) => { savedY.current = event.nativeEvent.layout.y; }}>
        <Text ref={savedHeaderRef} accessibilityRole="header" style={s.kicker}>{vi ? "CÂU BẠN ĐÃ LƯU" : "YOUR SAVED QUOTES"}</Text>
        <Text style={s.note}>{vi ? "Câu đã lưu nằm trên máy bạn, đọc được cả khi không có mạng." : "Saved quotes stay on your phone and can be read without a connection."}</Text>
        {saved.length ? saved.map((item) => (
          <View key={item.id} style={s.savedCard}>
            <View style={s.flex}>
              <Text style={s.savedMeta}>{`${bookQuoteTitle(item.book, language)} · ${item.ref}`}</Text>
              <Text style={s.savedQuote}>{item.quote}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={vi ? `Bỏ lưu: ${item.ref}` : `Remove: ${item.ref}`}
              onPress={() => persist(saved.filter((entry) => entry.id !== item.id))} style={s.iconButton}>
              <Ionicons name="close" size={18} color={colors.moon} />
            </Pressable>
          </View>
        )) : (
          <Text testID="book-quote-saved-empty" style={s.savedEmpty}>
            {vi ? "Bạn chưa lưu câu nào. Khi gặp câu hợp với mình, bấm “Lưu câu này” để giữ lại." : "You have not saved a quote yet. When a line speaks to you, tap “Save this quote” to keep it."}
          </Text>
        )}
        {!storage && saved.length ? <Text style={s.note}>{vi ? "Bạn đang dùng thử: câu đã lưu chỉ giữ đến khi đóng ứng dụng." : "Guest mode: saved quotes are kept until you close the app."}</Text> : null}
      </View>

      <Text style={s.footnote}>{vi ? "Mỗi ngày chỉ một câu, chọn từ kho sách xưa. Ngày mai sẽ là một câu khác." : "Just one line a day, drawn from the old books. Tomorrow brings another."}</Text>
      <Text style={s.boundary}>{vi ? "Nội dung để giải trí và tự phản chiếu; không thay thế hỗ trợ chuyên môn." : "For entertainment and self-reflection; not a substitute for professional support."}</Text>
    </ScrollView>
  );
}

function retryAnnouncement(state: BookQuoteViewState, language: Language): string {
  const vi = language === "vi";
  if (state.status === "ready") return vi ? "Đã có câu hôm nay." : "Today's line is here.";
  if (state.status === "offline") return vi ? "Vẫn chưa có mạng. Bạn thử lại sau nhé." : "Still no connection. Please try again later.";
  if (state.status === "empty") return vi ? "Nội dung đang được hoàn thiện." : "This content is being finished.";
  return vi ? "Vẫn chưa mở được câu hôm nay." : "Today's line still could not be opened.";
}

function QuoteState({ state, language, retrying, onRetry, onReadSaved }: {
  state: BookQuoteViewState; language: Language; retrying: boolean; onRetry: () => void; onReadSaved: () => void;
}) {
  const vi = language === "vi";
  if (state.status === "loading") {
    return (
      <View testID="book-quote-loading" accessibilityLiveRegion="polite" style={s.loading}>
        <Text accessibilityRole="text" style={s.loadingText}>
          {state.slow
            ? (vi ? "Mạng hơi chậm, câu sẽ hiện ngay khi tải xong." : "The connection is slow; the line will appear as soon as it arrives.")
            : (vi ? "Đang lấy câu hôm nay…" : "Getting today's line…")}
        </Text>
        <View accessible={false} importantForAccessibility="no-hide-descendants">
          {skeletonBars.map((bar, index) => (
            <View key={index} style={[s.bar, { width: bar.width as `${number}%`, height: bar.height, marginTop: bar.marginTop }]} />
          ))}
        </View>
      </View>
    );
  }
  if (state.status === "empty" || state.status === "ready") {
    return <Text testID="book-quote-empty" style={s.empty}>{vi ? "Nội dung đang được hoàn thiện." : "This content is being finished."}</Text>;
  }
  const offline = state.status === "offline";
  const copy = offline
    ? {
        title: vi ? "Câu hôm nay chưa về tới máy" : "Today's line has not reached your phone yet",
        body: vi ? "Có mạng lại thì bấm Thử lại nhé. Trong lúc chờ, bạn có thể đọc lại những câu đã lưu." : "Tap Try again once you are back online. Meanwhile, you can reread the quotes you saved."
      }
    : {
        title: vi ? "Chưa mở được câu hôm nay" : "Today's line could not be opened",
        body: vi ? "Nilaza đang bận một chút. Bạn thử lại sau ít phút nhé. Trong lúc chờ, câu bạn đã lưu vẫn ở bên dưới." : "Nilaza is a little busy. Please try again in a few minutes. Meanwhile, your saved quotes are still below."
      };
  return (
    <View testID={offline ? "book-quote-offline" : "book-quote-error"} accessibilityLiveRegion="polite" style={s.messageCard}>
      <Ionicons name={offline ? "cloud-offline-outline" : "hourglass-outline"} size={28} color={colors.moon} accessible={false} />
      <Text accessibilityRole="header" style={s.messageTitle}>{copy.title}</Text>
      <Text style={s.messageBody}>{copy.body}</Text>
      <Pressable testID="book-quote-retry" accessibilityRole="button" disabled={retrying}
        accessibilityState={{ disabled: retrying, busy: retrying }} onPress={onRetry} style={[s.primary, retrying && s.busy]}>
        <Ionicons name="refresh" size={18} color={colors.charcoal} accessible={false} />
        <Text style={s.primaryText}>{retrying ? (vi ? "Đang thử lại…" : "Trying again…") : (vi ? "Thử lại" : "Try again")}</Text>
      </Pressable>
      <Pressable testID="book-quote-read-saved" accessibilityRole="button" onPress={onReadSaved} style={s.secondary}>
        <Ionicons name="bookmark-outline" size={18} color={colors.gold} accessible={false} />
        <Text style={s.secondaryText}>{vi ? "Đọc câu đã lưu" : "Read saved quotes"}</Text>
      </Pressable>
    </View>
  );
}

// Prototype v4 skeleton: date, ref, three quote lines, attribution, then two body lines.
const skeletonBars = [
  { width: "46%", height: 14, marginTop: 0 }, { width: "30%", height: 12, marginTop: 10 },
  { width: "100%", height: 22, marginTop: 14 }, { width: "92%", height: 22, marginTop: 8 }, { width: "64%", height: 22, marginTop: 8 },
  { width: "40%", height: 12, marginTop: 8 }, { width: "100%", height: 14, marginTop: 18 }, { width: "88%", height: 14, marginTop: 8 }
];

/** Share card for today's quote: book title and reference as the source, plus the item's own question and date. */
export function bookQuoteShareRequest(quote: BookQuoteOfDay, language: Language): ShareRequest {
  const ref = bookQuoteText(quote.item, "ref", language);
  const title = bookQuoteTitle(quote.book, language);
  return {
    model: bookQuoteModel({
      language,
      quote: bookQuoteText(quote.item, "quote", language),
      source: ref ? `${title} · ${ref}` : title,
      question: bookQuoteText(quote.item, "question", language)
    }),
    primary: "image",
    // The Vietnam date of the shared line (server date), so the web page shows the same line.
    quoteDate: quote.dateKey
  };
}

function Header({ language, onBack }: { language: Language; onBack: () => void }) {
  const vi = language === "vi";
  return (
    <View style={s.header}>
      <Pressable accessibilityRole="button" accessibilityLabel={vi ? "Quay lại" : "Back"} onPress={onBack} hitSlop={8} style={s.iconButton}>
        <Ionicons name="chevron-back" size={22} color={colors.ivory} />
      </Pressable>
      <Text style={s.headerKicker}>{vi ? "SOI CHIẾU" : "REFLECT"}</Text>
      <View style={s.iconButton} />
    </View>
  );
}

const viWeekdays = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const enWeekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const enMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "Thứ Bảy, 29 tháng 11" / "Saturday, November 29" for the line's (Vietnam) date. */
export function formatBookQuoteDate(dateKey: string, language: Language): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return dateKey;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return language === "vi" ? `${viWeekdays[weekday]}, ${day} tháng ${month}` : `${enWeekdays[weekday]}, ${enMonths[month - 1]} ${day}`;
}
const formatDateKey = formatBookQuoteDate;

const s = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  screen: { width: "100%", maxWidth: 760, alignSelf: "center", paddingBottom: 48 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  iconButton: { minWidth: layout.minimumTouchTarget, minHeight: layout.minimumTouchTarget, alignItems: "center", justifyContent: "center" },
  headerKicker: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11, letterSpacing: 1.5 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 32, lineHeight: 38, marginTop: 4 },
  date: { color: soft, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 19, marginTop: 24 },
  cachedNote: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  cachedNoteText: { flexShrink: 1, color: colors.moon, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18 },
  ref: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 18, letterSpacing: 1, marginTop: 6, textTransform: "uppercase" },
  quote: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontStyle: "italic", fontSize: 22, lineHeight: 31, marginTop: 12 },
  attribution: { color: body, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20, marginTop: 14 },
  translator: { color: soft, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18, marginTop: 2 },
  sharePill: { alignSelf: "flex-start", minHeight: layout.minimumTouchTarget, flexDirection: "row", gap: 8, alignItems: "center", borderRadius: radius.pill, borderWidth: 1, borderColor: colors.gold, paddingHorizontal: 18, paddingVertical: 10, marginTop: 14 },
  sharePillText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20 },
  section: { marginTop: 24, paddingTop: 20, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  sectionTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 20, lineHeight: 26 },
  kicker: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11, lineHeight: 16, letterSpacing: 1.5 },
  body: { color: body, fontFamily: typography.bodyFontFamily, fontSize: 16, lineHeight: 24 },
  question: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 21, lineHeight: 28 },
  actions: { marginTop: 28, gap: 10 },
  primary: { minHeight: 52, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderRadius: radius.pill, backgroundColor: colors.ivory, paddingHorizontal: 18, paddingVertical: 12 },
  primaryText: { flexShrink: 1, color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 20, textAlign: "center" },
  secondary: { minHeight: 52, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderRadius: radius.pill, borderWidth: 1, borderColor: colors.gold, paddingHorizontal: 18, paddingVertical: 12 },
  secondaryText: { flexShrink: 1, color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 20, textAlign: "center" },
  busy: { opacity: 0.6 },
  loading: { marginTop: 24, gap: 12 },
  loadingText: { color: soft, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 19 },
  bar: { backgroundColor: colors.surfaceHigh, borderRadius: radius.card },
  messageCard: { marginTop: 24, gap: 12, backgroundColor: colors.surfaceContainer, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, paddingVertical: 24, paddingHorizontal: 16 },
  messageTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 22, lineHeight: 28 },
  messageBody: { color: body, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22, marginBottom: 4 },
  savedSection: { marginTop: 32, gap: 10 },
  savedCard: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: colors.surfaceContainer, borderRadius: radius.card, paddingVertical: 12, paddingLeft: 14, paddingRight: 4 },
  savedMeta: { color: soft, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 17 },
  savedQuote: { color: body, fontFamily: typography.headlineRegularFontFamily, fontSize: 17, lineHeight: 24, marginTop: 4 },
  savedEmpty: { color: colors.moon, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 21 },
  note: { color: soft, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18 },
  footnote: { color: soft, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18, marginTop: 32, textAlign: "center" },
  boundary: { color: colors.moon, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 17, marginTop: 10, textAlign: "center" },
  empty: { color: colors.moon, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22, marginTop: 24 }
});
