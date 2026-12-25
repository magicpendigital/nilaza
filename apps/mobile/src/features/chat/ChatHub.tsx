import { useState } from "react";
import { Image, type ImageSourcePropType, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LARGE_FONT_SCALE } from "../../a2ui/cardSpec";
import { layout, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { isMoreNeed, moreNeedIds, needLabel, needResultCount, primaryNeedIds, searchResultCount } from "./guideRoster";

// Trò chuyện hub, persona roster v4 (Owner-approved boards persona-v4-Hub and Hub-2, 10/12/2026): search, need chips, the
// "Dành cho bạn lúc này" strip, Oracle, three shelves of 4:5 cards with a counter, and the Council entry at the bottom.
// The plan labels follow the account (see shelfCounterLabel); the screen carries no text over a picture except the lock badge.
export type HubNeed = "all" | string;
export type HubShelf = "masters" | "nilaza" | "books";
const shelfOrder: HubShelf[] = ["masters", "nilaza", "books"];

export type HubGuide = {
  id: string;
  name: string;
  /** Line 3 of the card (italic nickname). */
  tagline: string;
  thumbnail: ImageSourcePropType;
  /** 4:5 card picture; the thumbnail is used when a guide has none. */
  cover?: ImageSourcePropType;
  comingSoon: boolean;
  /** "book" cards say "Sách" to screen readers, so books and characters are told apart without colour. */
  kind?: "book" | "guide";
  /** Which shelf the guide sits on; a guide without one goes to "Người dẫn của Nilaza". */
  shelf?: HubShelf;
  /** Needs a plan the viewer does not have, and Premium is on sale: the card carries the "Premium" label. Never set for a Premium account. */
  premiumLocked?: boolean;
  /** Tint over borrowed placeholder art so two guides sharing one image still look different (until their own art exists). */
  artTint?: string;
  /** Line 1 of the card: "Role · Voice" with a coloured dot. */
  role?: string;
  voice?: string;
  accent?: string;
  /** Line 4 of the card: "Hợp khi …". */
  fitWhen?: string;
  /** Need ids (love, work, decision, tired, calm, self, family, astrology) the guide fits. */
  needTags?: string[];
};

/** One item of the "Dành cho bạn lúc này" strip: a guide (or Oracle / Council when that was the last chat). */
export type HubForYou = {
  key: string;
  name: string;
  thumbnail?: ImageSourcePropType;
  icon?: "sparkles-outline" | "people-outline";
  line: string;
  /** Show the "AI" chip next to the name (guides, not Oracle or Council). */
  ai: boolean;
  onPress: () => void;
};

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

// The hub unmounts whenever the reader switches tabs or opens a guide; the chosen need lives here so it survives
// until the app is closed (Owner device test 28/11: the filter reset after a tab switch).
let rememberedNeed: HubNeed = "all";

/** Test helper: forget the remembered need. */
export function resetChatHubMemory() {
  rememberedNeed = "all";
}

/** At 150% text or more the board lists guides in one column of rows instead of two columns of cards. */
const ROW_LAYOUT_FONT_SCALE = 1.4;

export function ChatHub({ language, forYou, councilThumbnails, guides, showPlanLabels = false, matches, onOracle, onCouncil, onOpenGuide }: {
  language: Language;
  forYou: HubForYou[];
  councilThumbnails: ImageSourcePropType[];
  guides: HubGuide[];
  /** True only for a free account while Premium is on sale: shows "miễn phí / cần Premium" in the shelf counters. */
  showPlanLabels?: boolean;
  /** Search match for a guide id and the typed text. */
  matches: (guideId: string, query: string) => boolean;
  onOracle: () => void;
  onCouncil: () => void;
  onOpenGuide: (guideId: string) => void;
}) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const { fontScale } = useWindowDimensions();
  const rows = fontScale >= ROW_LAYOUT_FONT_SCALE;
  const large = fontScale >= LARGE_FONT_SCALE;
  const vi = language === "vi";
  const [need, setNeedState] = useState<HubNeed>(rememberedNeed);
  const [moreOpen, setMoreOpen] = useState(isMoreNeed(rememberedNeed));
  const [query, setQuery] = useState("");
  const setNeed = (next: HubNeed) => {
    rememberedNeed = next;
    setNeedState(next);
    if (isMoreNeed(next)) setMoreOpen(true);
  };
  const trimmed = query.trim();
  const searching = trimmed.length > 0;
  // Open guides first, locked ones last; the original order is kept inside each group.
  const openFirst = (list: HubGuide[]) => [...list.filter((guide) => !guide.premiumLocked), ...list.filter((guide) => guide.premiumLocked)];
  const visible = openFirst(guides.filter((guide) => (need === "all" || (guide.needTags ?? []).includes(need)) && (!searching || matches(guide.id, trimmed))));
  const shelved = need === "all" && !searching;
  const shelves = shelfOrder
    .map((shelf) => ({ shelf, items: visible.filter((guide) => (guide.shelf ?? "nilaza") === shelf) }))
    .filter((entry) => entry.items.length > 0);
  const showCouncilAtEnd = shelved || ((need === "work" || need === "decision") && !searching);

  const renderGuide = (guide: HubGuide) => {
    const dim = guide.comingSoon;
    const label = [
      guide.kind === "book" ? (vi ? "Sách: " : "Book: ") : "",
      guide.name, " AI. ", guide.tagline,
      guide.fitWhen ? `. ${guide.fitWhen}` : "",
      guide.comingSoon ? (vi ? ". Sắp ra mắt" : ". Coming soon") : "",
      guide.premiumLocked ? (vi ? ". Cần Premium, chạm để xem trước" : ". Needs Premium, tap to preview") : ""
    ].join("");
    return (
      <Pressable key={guide.id} accessibilityRole="button" accessibilityLabel={label} onPress={() => onOpenGuide(guide.id)}
        style={[s.card, rows && s.cardRow]}>
        <View style={[s.cover, rows && s.coverRow, dim && s.dim]}>
          <Image source={guide.cover ?? guide.thumbnail} style={s.coverImage} resizeMode="cover" />
          {guide.artTint ? <View testID={`hub-art-tint-${guide.id}`} style={[s.artTint, { backgroundColor: guide.artTint }]} /> : null}
          {guide.premiumLocked ? (
            <View testID={`hub-lock-${guide.id}`} style={s.lockBadge}>
              <Ionicons name="lock-closed" size={11} color={colors.labelGold} />
              <Text style={s.lockText}>Premium</Text>
            </View>
          ) : null}
        </View>
        <View style={[s.cardText, rows && s.flex]}>
          {guide.role ? (
            <View style={s.vtagRow}>
              <View testID={`hub-dot-${guide.id}`} style={[s.dot, { backgroundColor: guide.accent ?? colors.gold }]} />
              <Text style={s.vtag}>{guide.role}{guide.voice ? ` · ${guide.voice}` : ""}</Text>
            </View>
          ) : null}
          <View style={s.nameRow}>
            <Text numberOfLines={large ? undefined : 2} style={[s.name, s.flexShrink]}>{guide.name}</Text>
            <View style={s.aiChip}><Text style={s.aiChipText}>AI</Text></View>
          </View>
          <Text numberOfLines={large ? undefined : 3} style={s.tagline}>{guide.comingSoon ? (vi ? "Sắp ra mắt" : "Coming soon") : guide.tagline}</Text>
          {guide.fitWhen ? <Text numberOfLines={large ? undefined : 3} style={s.fitWhen}>{guide.fitWhen}</Text> : null}
        </View>
      </Pressable>
    );
  };
  const renderGrid = (items: HubGuide[]) => <View style={[s.grid, rows && s.gridRows]}>{items.map(renderGuide)}</View>;

  const oracleCard = (
    <Pressable accessibilityRole="button" onPress={onOracle} style={s.oracle}>
      <Ionicons name="sparkles-outline" size={22} color={colors.gold} />
      <View style={s.flex}>
        <Text style={s.oracleTitle}>{vi ? "Chưa biết hỏi ai? Kể trước đã" : "Not sure who to ask? Tell it first"}</Text>
        <Text style={s.meta}>{vi ? "Nilaza Oracle nghe rồi gợi ý người hợp với bạn" : "Nilaza Oracle listens, then suggests a guide"}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
    </Pressable>
  );
  const councilCard = (
    <Pressable accessibilityRole="button" onPress={onCouncil} style={s.council}>
      <View style={s.avatarStack}>
        {councilThumbnails.slice(0, 3).map((source, index) => (
          <Image key={index} source={source} style={[s.stackAvatar, { left: index * 20 }]} />
        ))}
      </View>
      <View style={s.flex}>
        <Text style={s.councilTitle}>{vi ? "Hội đồng" : "Council"}</Text>
        <Text style={s.meta}>{vi ? "Nhiều người dẫn cùng soi một quyết định của bạn" : "Several guides look at one decision with you"}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
    </Pressable>
  );

  const chipLabel = (id: string) => needLabel(id, language);
  const renderNeedChip = (id: string) => {
    const active = need === id;
    return (
      <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: active }} hitSlop={4} onPress={() => setNeed(id)} style={[s.chip, active && s.chipActive]}>
        {active ? <Ionicons name="checkmark" size={14} color={colors.charcoal} /> : null}
        <Text style={[s.chipText, active && s.chipTextActive]}>{chipLabel(id)}</Text>
      </Pressable>
    );
  };

  return (
    <View style={s.root}>
      <Text style={s.title} accessibilityRole="header">{vi ? "Trò chuyện" : "Chat"}</Text>
      <View style={s.searchBox}>
        <Ionicons name="search" size={18} color={colors.textFaint} />
        <TextInput value={query} onChangeText={setQuery} accessibilityLabel={vi ? "Tìm người dẫn" : "Search guides"}
          placeholder={vi ? "Tìm người dẫn" : "Search guides"} placeholderTextColor={colors.textFaint} style={s.searchInput} returnKeyType="search" />
        {searching ? (
          <Pressable accessibilityRole="button" accessibilityLabel={vi ? "Xóa chữ đang tìm" : "Clear search"} hitSlop={{ bottom: 15, left: 10, right: 20, top: 15 }} onPress={() => setQuery("")}>
            <Ionicons name="close-circle" size={18} color={colors.textFaint} />
          </Pressable>
        ) : null}
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel={vi ? "Bạn đang cần gì lúc này?" : "What do you need right now?"} style={s.chips}>
        <Pressable accessibilityRole="button" accessibilityState={{ selected: need === "all" }} hitSlop={4} onPress={() => setNeed("all")} style={[s.chip, need === "all" && s.chipActive]}>
          {need === "all" ? <Ionicons name="checkmark" size={14} color={colors.charcoal} /> : null}
          <Text style={[s.chipText, need === "all" && s.chipTextActive]}>{vi ? "Tất cả" : "All"}</Text>
        </Pressable>
        {primaryNeedIds.map(renderNeedChip)}
        {moreOpen ? moreNeedIds.map(renderNeedChip) : null}
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: moreOpen }} accessibilityLabel={moreOpen ? (vi ? "Thu gọn" : "Show fewer") : (vi ? "Xem thêm 4 điều khác" : "4 more needs")}
          hitSlop={4} onPress={() => setMoreOpen((open) => !open)} style={[s.chip, s.chipMore]}>
          <Text style={s.chipText}>{moreOpen ? (vi ? "Thu gọn" : "Fewer") : (vi ? "Thêm 4" : "More 4")}</Text>
          <Ionicons name={moreOpen ? "chevron-up" : "chevron-down"} size={14} color={colors.textBody} />
        </Pressable>
      </View>

      {shelved && forYou.length ? (
        <View style={s.section}>
          <Text style={s.kicker}>{vi ? "Dành cho bạn lúc này" : "For you right now"}</Text>
          <View style={[s.forYouRow, rows && s.forYouRows]}>
            {forYou.map((item) => (
              <Pressable key={item.key} accessibilityRole="button" accessibilityLabel={`${item.name}${item.ai ? " AI" : ""}. ${item.line}`} onPress={item.onPress} style={[s.forYouItem, rows && s.forYouItemRow]}>
                {item.thumbnail ? <View style={[s.forYouThumb, rows && s.forYouThumbRow]}><Image source={item.thumbnail} style={s.coverImage} resizeMode="cover" /></View> : (
                  <View style={[s.forYouThumb, rows && s.forYouThumbRow, s.forYouIcon]}><Ionicons name={item.icon ?? "sparkles-outline"} size={22} color={colors.gold} /></View>
                )}
                <View style={[s.forYouText, rows && s.flex]}>
                  <View style={s.nameRow}>
                    <Text numberOfLines={large ? undefined : 2} style={[s.forYouName, s.flexShrink]}>{item.name}</Text>
                    {item.ai ? <View style={s.aiChip}><Text style={s.aiChipText}>AI</Text></View> : null}
                  </View>
                  <Text numberOfLines={large ? undefined : 3} style={s.forYouLine}>{item.line}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {shelved || !visible.length ? oracleCard : null}

      <View style={s.section}>
        {shelved ? shelves.map(({ shelf, items }) => (
          <View key={shelf} style={s.shelf}>
            <View style={s.shelfHead}>
              <Text accessibilityRole="header" style={s.shelfTitle}>{shelfText[shelf][vi ? "vi" : "en"][0]}</Text>
              <Text style={s.shelfCount}>{shelfCounterLabel(items.length, items.filter((guide) => guide.premiumLocked).length, showPlanLabels, language)}</Text>
            </View>
            <Text style={s.meta}>{shelfText[shelf][vi ? "vi" : "en"][1]}</Text>
            {renderGrid(items)}
          </View>
        )) : visible.length ? (
          <View style={s.shelf}>
            <Text accessibilityRole="header" style={s.resultCount}>
              {searching ? searchResultCount(visible.length, trimmed, language) : need !== "all" ? needResultCount(visible.length, language) : ""}
            </Text>
            {renderGrid(visible)}
          </View>
        ) : (
          <View testID="hub-empty" style={s.empty}>
            <Text style={s.emptyTitle}>{searching ? (vi ? `Chưa tìm thấy «${trimmed}»` : `Nothing found for “${trimmed}”`) : (vi ? "Chưa có người dẫn hợp với điều này." : "No guide fits this yet.")}</Text>
            <Text style={s.meta}>{vi ? "Thử tìm bằng tên người dẫn, hoặc xóa chữ để chọn điều bạn đang cần." : "Try a guide's name, or clear the text to pick what you need."}</Text>
            {searching ? (
              <Pressable accessibilityRole="button" onPress={() => setQuery("")} style={s.emptyButton}>
                <Text style={s.emptyButtonText}>{vi ? "Xóa chữ đang tìm" : "Clear search"}</Text>
              </Pressable>
            ) : (
              <Pressable accessibilityRole="button" onPress={() => setNeed("all")} style={s.emptyButton}>
                <Text style={s.emptyButtonText}>{vi ? "Xem tất cả" : "See all"}</Text>
              </Pressable>
            )}
          </View>
        )}
        {showCouncilAtEnd ? councilCard : null}
        <Text style={s.note}>{vi ? "Người dẫn là AI lấy cảm hứng từ nhân vật, cuốn sách hoặc chủ đề, không phải người thật, tác giả hay đại diện chính thức." : "Guides are AI inspired by figures, books or themes, not real people, authors or official representatives."}</Text>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 14, paddingTop: 8 },
  flex: { flex: 1, minWidth: 0 },
  flexShrink: { flexShrink: 1 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 36, lineHeight: 40 },
  searchBox: { minHeight: 48, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, backgroundColor: colors.cardDark, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 10 },
  searchInput: { flex: 1, minHeight: layout.minimumTouchTarget, color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 15 },
  section: { gap: 10 },
  kicker: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase" },
  meta: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 17 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" },
  chipMore: { borderStyle: "dashed" },
  chipActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 13.5 },
  chipTextActive: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily },
  forYouRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  forYouItem: { flex: 1, minWidth: 0, gap: 6 },
  forYouText: { gap: 6 },
  // Large text: one guide per row, picture beside the words (approved board, 150% frame).
  forYouRows: { flexDirection: "column", alignItems: "stretch" },
  forYouItemRow: { flex: 0, flexDirection: "row", alignItems: "center", gap: 12 },
  forYouThumbRow: { width: 56 },
  forYouThumb: { width: "100%", aspectRatio: 1, borderRadius: radius.card, overflow: "hidden" },
  forYouIcon: { backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" },
  forYouName: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5, lineHeight: 17 },
  forYouLine: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 16 },
  oracle: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: colors.accentBorder },
  oracleTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 20 },
  council: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: colors.accentBorder, marginTop: 8 },
  avatarStack: { width: 84, height: 44 },
  stackAvatar: { position: "absolute", top: 0, width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.cardDark },
  councilTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 16, columnGap: 12, marginTop: 8 },
  gridRows: { flexDirection: "column", flexWrap: "nowrap" },
  card: { width: "47.5%", gap: 8 },
  cardRow: { width: "100%", flexDirection: "row", alignItems: "flex-start", gap: 12 },
  cover: { width: "100%", aspectRatio: 4 / 5, borderRadius: 8, overflow: "hidden", backgroundColor: colors.cardDark },
  coverRow: { width: 96 },
  coverImage: { width: "100%", height: "100%" },
  artTint: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 0.38 },
  dim: { opacity: 0.55 },
  cardText: { gap: 3 },
  vtagRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  vtag: { flexShrink: 1, color: colors.textSmall, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 16, letterSpacing: 0.8, textTransform: "uppercase" },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  name: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 19 },
  aiChip: { paddingHorizontal: 6, minHeight: 18, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.accentBorder, alignItems: "center", justifyContent: "center" },
  aiChipText: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 16 },
  tagline: { color: colors.textBody, fontFamily: typography.headlineRegularFontFamily, fontStyle: "italic", fontSize: 14, lineHeight: 19 },
  fitWhen: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 16 },
  lockBadge: { position: "absolute", top: 8, right: 8, flexDirection: "row", alignItems: "center", gap: 4, minHeight: 22, paddingHorizontal: 8, borderRadius: radius.pill, backgroundColor: colors.charcoal, borderWidth: 1, borderColor: colors.accentBorder },
  lockText: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 16 },
  shelf: { gap: 4, marginTop: 10 },
  shelfHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 10 },
  shelfTitle: { flexShrink: 1, color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 21, lineHeight: 26 },
  shelfCount: { color: colors.textSmall, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12.5, lineHeight: 17, textAlign: "right" },
  resultCount: { color: colors.textSmall, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13, lineHeight: 18 },
  empty: { gap: 8, paddingVertical: 12 },
  emptyTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 20, lineHeight: 26 },
  emptyButton: { alignSelf: "flex-start", minHeight: layout.minimumTouchTarget, paddingHorizontal: 18, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.accentBorder, alignItems: "center", justifyContent: "center" },
  emptyButtonText: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  note: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 18, marginTop: 8 }
});
