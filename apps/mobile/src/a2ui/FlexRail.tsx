import { useCallback, useMemo, useState, type ReactNode } from "react";
import { type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, ScrollView, StyleSheet, View } from "react-native";

import type { Palette } from "../theme";
import { useThemedStyles } from "../themeContext";
import { CARD_WIDTH, COMPACT_PAIR_WIDTH, INVITE_CARD_WIDTH, RAIL_FADE_WIDTH, RAIL_GAP, RAIL_MIN_HEIGHT } from "./cardSpec";
import { FlexCard, type FlexCardProps } from "./FlexCard";

/**
 * Horizontal row of flexible cards (board flex0-Rail, 17/12/2026): one shared height of at least 208 dp,
 * two compact cards stacked in one column, snapping to the start of each column, and a 36 dp fade at the
 * right edge while more cards remain (on a 360 dp phone the next card may not peek at all, so the fade is
 * what says "there is more"). It owns no data: a screen passes ready cards.
 */
/** A ready card, or (2026-12-24, board nummap2-Main) a feature's own node with the width its column takes. */
export type FlexRailItem = { key: string; card: FlexCardProps } | { key: string; node: ReactNode; width: number };

export type FlexCardItem = Extract<FlexRailItem, { card: FlexCardProps }>;
type Column = { key: string; width: number; cards: FlexCardItem[]; node?: ReactNode };

const FADE_SLICES = 9;

function widthOf(card: FlexCardProps): number {
  if (card.kind === "vertical") return CARD_WIDTH.vertical;
  if (card.kind === "compact") return COMPACT_PAIR_WIDTH;
  if (card.kind === "invite") return INVITE_CARD_WIDTH;
  return CARD_WIDTH.horizontal;
}

/** Groups consecutive compact cards two by two; every other card is its own column. */
export function railColumns(items: FlexRailItem[]): Column[] {
  const columns: Column[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const next = items[i + 1];
    if ("node" in item) {
      columns.push({ key: item.key, width: item.width, cards: [], node: item.node });
    } else if (item.card.kind === "compact" && next && "card" in next && next.card.kind === "compact") {
      columns.push({ key: `${item.key}+${next.key}`, width: COMPACT_PAIR_WIDTH, cards: [item, next] });
      i += 1;
    } else {
      columns.push({ key: item.key, width: widthOf(item.card), cards: [item] });
    }
  }
  return columns;
}

/** Scroll offsets that put each column at the left edge, clamped to the end of the content. */
export function railSnapOffsets(columns: Column[], gutter: number, viewport: number): number[] {
  const content = gutter * 2 + columns.reduce((sum, column) => sum + column.width, 0) + Math.max(0, columns.length - 1) * RAIL_GAP;
  const max = Math.max(0, content - viewport);
  const offsets: number[] = [];
  let x = 0;
  for (const column of columns) {
    if (x < max) offsets.push(x);
    x += column.width + RAIL_GAP;
  }
  offsets.push(max);
  return offsets;
}

export function FlexRail({ items, gutter = 20, fadeColor, accessibilityLabel, testID }: {
  items: FlexRailItem[];
  /** The side padding of the screen the rail sits in. The rail bleeds to the screen edges by this much. */
  gutter?: number;
  /** Colour of the page behind the rail; the fade blends into it. Default: the theme surface. */
  fadeColor?: string;
  accessibilityLabel?: string;
  testID?: string;
}) {
  const s = useThemedStyles(makeStyles);
  const columns = useMemo(() => railColumns(items), [items]);
  const [viewport, setViewport] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const content = gutter * 2 + columns.reduce((sum, column) => sum + column.width, 0) + Math.max(0, columns.length - 1) * RAIL_GAP;
  const snapOffsets = useMemo(() => (viewport > 0 ? railSnapOffsets(columns, gutter, viewport) : undefined), [columns, gutter, viewport]);
  // Whole cards lie beyond the viewport. The trailing side padding alone is not "more cards": a 360 dp phone with 370 dp of content would otherwise tint a card it can almost fully see.
  const moreToRight = viewport > 0 && content - gutter > viewport + 1 && !atEnd;

  const onLayout = useCallback((event: LayoutChangeEvent) => setViewport(event.nativeEvent.layout.width), []);
  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    setAtEnd(contentOffset.x + layoutMeasurement.width >= contentSize.width - 2);
  }, []);

  return (
    <View style={[s.frame, { marginHorizontal: -gutter }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToOffsets={snapOffsets}
        snapToEnd={false}
        onLayout={onLayout}
        onScroll={onScroll}
        scrollEventThrottle={32}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        contentContainerStyle={[s.content, { paddingHorizontal: gutter }]}
      >
        {columns.map((column) => (
          <View key={column.key} style={[s.column, { width: column.width }]}>
            {column.node}
            {column.cards.map(({ key, card }) => <FlexCard key={key} {...card} {...(card.kind === "compact" && column.cards.length === 2 ? { fill: true } : {})} />)}
          </View>
        ))}
      </ScrollView>
      {moreToRight ? (
        <View testID={testID ? `${testID}-fade` : "flex-rail-fade"} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={s.fade}>
          {Array.from({ length: FADE_SLICES }, (_, i) => (
            <View key={i} style={{ flex: 1, backgroundColor: fadeColor ?? s.fallbackFade.backgroundColor, opacity: (i + 1) / FADE_SLICES }} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    frame: { overflow: "hidden" },
    content: { gap: RAIL_GAP, minHeight: RAIL_MIN_HEIGHT, paddingTop: 4, alignItems: "stretch" },
    column: { gap: RAIL_GAP },
    fade: { position: "absolute", top: 0, right: 0, bottom: 0, width: RAIL_FADE_WIDTH, flexDirection: "row" },
    fallbackFade: { backgroundColor: colors.surface }
  });
}
