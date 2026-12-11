import { useState } from "react";
import { Image, type ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { layout, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";

// Trò chuyện hub (ChatHub design, 2026-10-31): continue, Oracle, Council, then the guides. Guides sit on three shelves with a counter
// (persona roster v4, Owner-approved 10/12/2026); the plan labels follow the account (see shelfCounterLabel).
export type HubCategory = "all" | "love" | "healing" | "sages" | "books";
export type HubShelf = "masters" | "nilaza" | "books";
const shelfOrder: HubShelf[] = ["masters", "nilaza", "books"];

export type HubGuide = {
  id: string;
  name: string;
  tagline: string;
  thumbnail: ImageSourcePropType;
  comingSoon: boolean;
  /** "book" cards carry a book badge and say "Sách" to screen readers, so books and characters are told apart without colour. */
  kind?: "book" | "guide";
  /** Which shelf the guide sits on; a guide without one goes to "Người dẫn của Nilaza". */
  shelf?: HubShelf;
  /** Needs a plan the viewer does not have, and Premium is on sale: the card carries the "Premium" label. Never set for a Premium account. */
  premiumLocked?: boolean;
  /** Tint over borrowed placeholder art so two guides sharing one image still look different (until their own art exists). */
  artTint?: string;
};

export type HubRecent = { title: string; snippet: string; updatedAt: string; thumbnail?: ImageSourcePropType; icon: "sparkles-outline" | "people-outline" | "chatbubble-ellipses-outline" };

/**
 * Counter on a shelf header. A Premium account (or any account while Premium is not on sale) sees a plain count, never a
 * "miễn phí / free" word; only a free account that can buy Premium sees how many guides are open and how many need it.
 */
export function shelfCounterLabel(total: number, locked: number, showPlanLabels: boolean, language: Language) {
  const vi = language === "vi";
  if (!showPlanLabels) return vi ? `${total} người dẫn` : `${total} ${total === 1 ? "guide" : "guides"}`;
  const open = total - locked;
  const parts: string[] = [];
  if (open > 0) parts.push(vi ? `${open} miễn phí` : `${open} free`);
  if (locked > 0) parts.push(vi ? `${locked} cần Premium` : `${locked} need Premium`);
  return parts.join(" · ");
}

const shelfText: Record<HubShelf, { vi: [string, string]; en: [string, string] }> = {
  masters: { vi: ["Bậc thầy xưa", "AI lấy cảm hứng từ sách của các nhà tư tưởng xưa"], en: ["Great Minds", "AI inspired by the books of past thinkers"] },
  nilaza: { vi: ["Người dẫn của Nilaza", "Nhân vật AI do Nilaza tạo, mỗi người một cách đi cùng bạn"], en: ["Nilaza Guides", "AI characters made by Nilaza, each with their own way"] },
  books: { vi: ["Tủ sách", "AI trò chuyện quanh một cuốn sách kinh điển"], en: ["The Bookshelf", "AI that talks around one classic book"] }
};

export function relativeDayLabel(iso: string, now: Date, language: Language) {
  const vi = language === "vi";
  const then = new Date(iso);
  const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(then)) / 86400000);
  if (days <= 0) return vi ? "hôm nay" : "today";
  if (days === 1) return vi ? "hôm qua" : "yesterday";
  if (days < 7) return vi ? `${days} ngày trước` : `${days} days ago`;
  return then.toLocaleDateString(vi ? "vi-VN" : "en-GB", { day: "2-digit", month: "2-digit" });
}

// The hub unmounts whenever the reader switches tabs or opens a guide; the chosen filter lives here so it survives
// until the app is closed (Owner device test 28/11: the "Sách" filter reset after a tab switch).
let rememberedCategory: HubCategory = "all";

/** Test helper: forget the remembered filter. */
export function resetChatHubMemory() {
  rememberedCategory = "all";
}

export function ChatHub({ language, now, recent, councilThumbnails, guides, showPlanLabels = false, matches, onOpenRecent, onOracle, onCouncil, onOpenGuide }: {
  language: Language;
  now: Date;
  recent?: HubRecent;
  councilThumbnails: ImageSourcePropType[];
  guides: HubGuide[];
  /** True only for a free account while Premium is on sale: shows "miễn phí / cần Premium" in the shelf counters. */
  showPlanLabels?: boolean;
  matches: (guideId: string, category: HubCategory, query: string) => boolean;
  onOpenRecent: () => void;
  onOracle: () => void;
  onCouncil: () => void;
  onOpenGuide: (guideId: string) => void;
}) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const [category, setCategoryState] = useState<HubCategory>(rememberedCategory);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const setCategory = (next: HubCategory) => {
    rememberedCategory = next;
    setCategoryState(next);
  };
  // Open guides first, locked ones last; the original order is kept inside each group.
  const openFirst = (list: HubGuide[]) => [...list.filter((guide) => !guide.premiumLocked), ...list.filter((guide) => guide.premiumLocked)];
  const visible = openFirst(guides.filter((guide) => matches(guide.id, category, query)));
  const shelved = category === "all" && !query.trim();
  const shelves = shelfOrder
    .map((shelf) => ({ shelf, items: visible.filter((guide) => (guide.shelf ?? "nilaza") === shelf) }))
    .filter((entry) => entry.items.length > 0);
  const renderGuide = (guide: HubGuide) => (
    <Pressable key={guide.id} accessibilityRole="button"
      accessibilityLabel={`${guide.kind === "book" ? (vi ? "Sách: " : "Book: ") : ""}${guide.name}. ${guide.tagline}${guide.comingSoon ? (vi ? ". Sắp ra mắt" : ". Coming soon") : ""}${guide.premiumLocked ? (vi ? ". Cần Premium, chạm để xem trước" : ". Needs Premium, tap to preview") : ""}`}
      onPress={() => onOpenGuide(guide.id)} style={s.cell}>
      <View style={[s.avatarWrap, guide.comingSoon && s.dim]}>
        <Image source={guide.thumbnail} style={s.gridAvatar} />
        {guide.artTint ? <View testID={`hub-art-tint-${guide.id}`} style={[s.artTint, { backgroundColor: guide.artTint }]} /> : null}
        {guide.kind === "book" ? (
          <View testID={`hub-book-badge-${guide.id}`} style={s.bookBadge}>
            <Ionicons name="book-outline" size={13} color={colors.gold} />
          </View>
        ) : null}
      </View>
      <Text numberOfLines={2} style={s.gridName}>{guide.name}</Text>
      <Text numberOfLines={2} style={s.gridTagline}>{guide.comingSoon ? (vi ? "Sắp ra mắt" : "Coming soon") : guide.tagline}</Text>
      {guide.premiumLocked ? (
        <View testID={`hub-lock-${guide.id}`} style={s.lockPill}>
          <Ionicons name="lock-closed" size={11} color={colors.labelGold} />
          <Text style={s.lockText}>Premium</Text>
        </View>
      ) : null}
    </Pressable>
  );
  const categories: { id: HubCategory; label: string }[] = [
    { id: "all", label: vi ? "Tất cả" : "All" },
    { id: "love", label: vi ? "Tình cảm" : "Love" },
    { id: "healing", label: vi ? "Chữa lành" : "Healing" },
    { id: "sages", label: vi ? "Triết gia" : "Philosophers" },
    { id: "books", label: vi ? "Sách" : "Books" }
  ];

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.title} accessibilityRole="header">{vi ? "Trò chuyện" : "Chat"}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={vi ? "Tìm người dẫn hoặc chủ đề" : "Search guides or topics"}
          accessibilityState={{ expanded: searchOpen }} onPress={() => { setSearchOpen((open) => !open); setQuery(""); }} style={s.iconButton}>
          <Ionicons name={searchOpen ? "close" : "search"} size={20} color={colors.ivory} />
        </Pressable>
      </View>
      {searchOpen ? (
        <TextInput autoFocus value={query} onChangeText={setQuery} accessibilityLabel={vi ? "Tìm người dẫn hoặc chủ đề" : "Search guides or topics"}
          placeholder={vi ? "Tìm người dẫn hoặc chủ đề…" : "Search guides or topics…"} placeholderTextColor={colors.textFaint} style={s.search} />
      ) : null}

      {recent && !searchOpen ? (
        <View style={s.section}>
          <Text style={s.kicker}>{vi ? "Tiếp tục" : "Continue"}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`${vi ? "Tiếp tục" : "Continue"} ${recent.title}`} onPress={onOpenRecent} style={s.recent}>
            {recent.thumbnail ? <Image source={recent.thumbnail} style={s.recentAvatar} /> : (
              <View style={[s.recentAvatar, s.recentIcon]}><Ionicons name={recent.icon} size={20} color={colors.gold} /></View>
            )}
            <View style={s.flex}>
              <View style={s.recentTop}>
                <Text numberOfLines={1} style={[s.recentTitle, s.flex]}>{recent.title}</Text>
                <Text style={s.meta}>{relativeDayLabel(recent.updatedAt, now, language)}</Text>
              </View>
              {recent.snippet ? <Text numberOfLines={1} style={s.recentSnippet}>“{recent.snippet}”</Text> : null}
            </View>
          </Pressable>
        </View>
      ) : null}

      {!searchOpen ? (
        <>
          <View style={s.oracle}>
            <View style={s.oracleTitleRow}>
              <Ionicons name="sparkles-outline" size={22} color={colors.onFillAccent} />
              <Text style={s.oracleTitle}>Nilaza Oracle</Text>
            </View>
            <Text style={s.oracleBody}>{vi ? "Kể điều đang xảy ra. Oracle gợi ý nên trải bài, hỏi một người dẫn hay viết vài dòng." : "Tell what is happening. Oracle suggests a spread, a guide to ask or a few lines to write."}</Text>
            <Pressable accessibilityRole="button" onPress={onOracle} style={s.oracleButton}>
              <Text style={s.oracleButtonText}>{vi ? "Bắt đầu kể" : "Start telling"}</Text>
            </Pressable>
          </View>
          <Pressable accessibilityRole="button" onPress={onCouncil} style={s.council}>
            <View style={s.avatarStack}>
              {councilThumbnails.slice(0, 3).map((source, index) => (
                <Image key={index} source={source} style={[s.stackAvatar, { left: index * 20 }]} />
              ))}
            </View>
            <View style={s.flex}>
              <Text style={s.councilTitle}>{vi ? "Hội đồng 3 góc nhìn" : "Three-view council"}</Text>
              <Text style={s.meta}>{vi ? "Ba người dẫn cùng soi một quyết định" : "Three guides look at one decision"}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
          </Pressable>
        </>
      ) : null}

      <View style={s.section}>
        <Text style={s.kicker}>{vi ? "Người dẫn" : "Guides"}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipScroll} contentContainerStyle={s.chips}>
          {categories.map((item) => {
            const active = item.id === category;
            return (
              <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: active }} hitSlop={4} onPress={() => setCategory(item.id)} style={[s.chip, active && s.chipActive]}>
                {active ? <Ionicons name="checkmark" size={14} color={colors.charcoal} /> : null}
              <Text style={[s.chipText, active && s.chipTextActive]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        {shelved ? shelves.map(({ shelf, items }) => (
          <View key={shelf} style={s.shelf}>
            <View style={s.shelfHead}>
              <Text accessibilityRole="header" style={s.shelfTitle}>{shelfText[shelf][vi ? "vi" : "en"][0]}</Text>
              <Text style={s.shelfCount}>{shelfCounterLabel(items.length, items.filter((guide) => guide.premiumLocked).length, showPlanLabels, language)}</Text>
            </View>
            <Text style={s.meta}>{shelfText[shelf][vi ? "vi" : "en"][1]}</Text>
            <View style={s.grid}>{items.map(renderGuide)}</View>
          </View>
        )) : <View style={s.grid}>{visible.map(renderGuide)}</View>}
        {!visible.length ? (
          <Text style={s.meta}>
            {category === "books"
              ? (vi ? "Chưa có sách phù hợp. Thử từ khóa khác hoặc xem Tất cả." : "No book matches. Try another word or see All.")
              : (vi ? "Chưa có người dẫn phù hợp. Thử nhóm hoặc từ khóa khác." : "No guide matches. Try another group or word.")}
          </Text>
        ) : null}
        <Text style={s.note}>{vi ? "Người dẫn là AI lấy cảm hứng từ nhân vật, cuốn sách hoặc chủ đề, không phải người thật, tác giả hay đại diện chính thức." : "Guides are AI inspired by figures, books or themes, not real people, authors or official representatives."}</Text>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 14, paddingTop: 8 },
  flex: { flex: 1, minWidth: 0 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 36, lineHeight: 40 },
  iconButton: { width: layout.minimumTouchTarget, height: layout.minimumTouchTarget, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center" },
  search: { minHeight: 48, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.accentBorder, backgroundColor: colors.cardDark, paddingHorizontal: 18, color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 15 },
  section: { gap: 10 },
  kicker: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase" },
  meta: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 17 },
  recent: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: colors.hairline },
  recentAvatar: { width: 48, height: 48, borderRadius: 24 },
  recentIcon: { backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" },
  recentTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  recentTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 },
  recentSnippet: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 13.5, marginTop: 3 },
  oracle: { padding: 18, borderRadius: radius.card, backgroundColor: colors.ivory, gap: 8 },
  oracleTitleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  oracleTitle: { color: colors.charcoal, fontFamily: typography.headlineRegularFontFamily, fontSize: 23 },
  oracleBody: { color: colors.onFillBody, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 21 },
  oracleButton: { marginTop: 6, minHeight: 48, borderRadius: radius.pill, backgroundColor: colors.charcoal, alignItems: "center", justifyContent: "center" },
  oracleButtonText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5 },
  council: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: colors.accentBorder },
  avatarStack: { width: 84, height: 44 },
  stackAvatar: { position: "absolute", top: 0, width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.cardDark },
  councilTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 },
  chipScroll: { flexGrow: 0 },
  chips: { gap: 8 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" },
  chipActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 13.5 },
  chipTextActive: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily },
  grid: { flexDirection: "row", flexWrap: "wrap", rowGap: 18, marginTop: 6 },
  cell: { width: "33.333%", alignItems: "center", gap: 6, paddingHorizontal: 5 },
  avatarWrap: { width: 76, height: 76 },
  gridAvatar: { width: 76, height: 76, borderRadius: 38 },
  artTint: { position: "absolute", top: 0, left: 0, width: 76, height: 76, borderRadius: 38, opacity: 0.38 },
  bookBadge: { position: "absolute", right: -2, bottom: -2, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.charcoal, borderWidth: 1, borderColor: colors.gold, alignItems: "center", justifyContent: "center" },
  dim: { opacity: 0.55 },
  gridName: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5, lineHeight: 17, textAlign: "center" },
  gridTagline: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 16, textAlign: "center" },
  shelf: { gap: 4, marginTop: 10 },
  shelfHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 10 },
  shelfTitle: { flexShrink: 1, color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 21, lineHeight: 26 },
  shelfCount: { color: colors.textSmall, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12.5, lineHeight: 17, textAlign: "right" },
  lockPill: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 22, paddingHorizontal: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.accentBorder },
  lockText: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11.5, lineHeight: 15 },
  note: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 18, marginTop: 8 }
});
