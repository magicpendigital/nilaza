import { StyleSheet, Text, View } from "react-native";
import { PrimaryButton, SecondaryButton, StatusChip } from "../../a2ui";
import { radius, typography, type Palette } from "../../theme";
import { useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { buildPlanScreenModel, planCopyLanguage, type PlanItem, type PlanLimits } from "./planScreenCopy";
import type { PlanScreenState } from "./planScreenState";

/**
 * «Gói của bạn» (Tôi › Gói của bạn, C3) while Premium is not on sale. Owner design 14/12/2026, copy 17/12/2026.
 * No countdown, price, buy button or discount; the Premium items are a plain list with «Sắp ra mắt».
 */
export function PlanScreen({ state, language, showHeader = true, limits, onCreateAccount, onSignIn }: {
  state: PlanScreenState;
  language: Language;
  /** False when the screen's top bar already shows «Gói của bạn». */
  showHeader?: boolean;
  limits?: PlanLimits;
  onCreateAccount?: () => void;
  onSignIn?: () => void;
}) {
  const s = useThemedStyles(makeStyles);
  const model = buildPlanScreenModel(state, planCopyLanguage(language), limits);
  const { status } = model;

  const item = ({ name, desc, chip }: PlanItem) => (
    <View key={name.k} style={s.item} accessible>
      <View style={s.itemHead}>
        <Text style={s.itemName}>{name.text}</Text>
        {chip ? <StatusChip label={chip.text} /> : null}
      </View>
      <Text style={s.body}>{desc.text}</Text>
    </View>
  );

  return (
    <View style={s.root} testID={`plan-screen-${state.id}`}>
      {showHeader ? <Text style={s.header} accessibilityRole="header">{model.header.text}</Text> : null}

      <View style={s.card}>
        {status.chip ? <StatusChip label={status.chip.text} /> : null}
        {status.title ? <Text style={s.title} accessibilityRole="header">{status.title.text}</Text> : null}
        {status.times?.map((time) => (
          <View key={time.label.k} style={s.timeRow} accessible>
            <Text style={s.label}>{time.label.text}</Text>
            <Text style={s.timeValue}>{time.value.text}</Text>
          </View>
        ))}
        {status.body.map((line) => <Text key={line.k} style={s.body}>{line.text}</Text>)}
      </View>

      {model.guest ? (
        <View style={s.card}>
          <Text style={s.heading} accessibilityRole="header">{model.guest.heading.text}</Text>
          {model.guest.items.map((line) => <Text key={line.k} style={s.itemName}>{line.text}</Text>)}
          <Text style={s.body}>{model.guest.footer.text}</Text>
          {onCreateAccount ? <PrimaryButton label={model.guest.create.text} onPress={onCreateAccount} /> : null}
          {onSignIn ? <SecondaryButton label={model.guest.signIn.text} onPress={onSignIn} /> : null}
        </View>
      ) : null}

      {model.free ? (
        <View style={s.card}>
          <Text style={s.heading} accessibilityRole="header">{model.free.heading.text}</Text>
          {model.free.items.map(item)}
          <Text style={s.note}>{model.free.note.text}</Text>
        </View>
      ) : null}

      {model.premium ? (
        <View style={s.card}>
          <Text style={s.heading} accessibilityRole="header">{model.premium.heading.text}</Text>
          {model.premium.items.map(item)}
        </View>
      ) : null}

      {model.notSale ? (
        <View style={s.card}>
          <Text style={s.title} accessibilityRole="header">{model.notSale.title.text}</Text>
          <Text style={s.body}>{model.notSale.body.text}</Text>
        </View>
      ) : null}
    </View>
  );
}

// No fixed heights and no line limits: every line wraps at large font sizes.
const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 12, marginBottom: 16 },
  header: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 28, lineHeight: 34 },
  card: { borderRadius: radius.card, backgroundColor: colors.cardDark, padding: 14, gap: 10 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 20, lineHeight: 26 },
  heading: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 16, letterSpacing: 1 },
  label: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 18 },
  timeRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 12, rowGap: 2 },
  timeValue: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 20 },
  item: { gap: 4, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  itemHead: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  itemName: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5, lineHeight: 20, flexShrink: 1 },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20 },
  note: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 17 },
});
