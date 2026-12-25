import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Switch, Text, useWindowDimensions, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LARGE_FONT_SCALE } from "../../a2ui/cardSpec";
import { layout, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { GuideFitSettingRow } from "../guideFit/GuideFitSettingRow";
import { whoReadsCopy, whoReadsLanguage } from "../privacy/whoReadsCopy";
import { dailyReminderTimes, reminderTimeLabel, type DailyReminder } from "./dailyReminder";

// Tôi tab (Profile design, Owner decisions 2026-10-31). Rows open the existing detail sections.
export type ProfileHomeProps = {
  language: Language;
  name: string;
  signLabel?: string;
  memberSince?: string;
  stats: { streak: number; journal: number; readings: number };
  goals: string;
  tone: string;
  birth: string;
  languageLabel: string;
  /** Appearance row (theme switch): current choice as text, e.g. "Tối". The row is hidden when onAppearance is missing. */
  appearanceLabel?: string;
  onAppearance?: () => void;
  /** GR1: "Gợi ý người dẫn và hội đồng" switch. The row is hidden when this is missing. */
  guideFit?: { enabled: boolean; onToggle: (enabled: boolean) => void; onOpenData: () => void };
  reminder: DailyReminder;
  onReminderChange: (next: DailyReminder) => void;
  onEdit: () => void;
  /** Lô 4: the name card opens "Tôi là ai". */
  onWhoAmI?: () => void;
  onPreferences: () => void;
  onBirth: () => void;
  onNotifications: () => void;
  onPrivacy: () => void;
  /** C4 «Ai đọc được chuyện bạn kể». The row is hidden when this is missing. */
  onWhoReads?: () => void;
  onUsage: () => void;
  /** "Gói của bạn" row: always shown (C3, Owner design 14/12/2026); this is its detail line, e.g. the plan status. */
  plan?: string;
  onAccount: () => void;
  onHelp: () => void;
  onLegal: () => void;
  onSignOut: () => void;
  /** Shown only once account deletion is available on the server. */
  onDeleteAccount?: () => void;
  onAdmin?: () => void;
  version: string;
};

function Row({ icon, title, detail, onPress, right, danger, testID }: { icon: keyof typeof Ionicons.glyphMap; title: string; detail?: string; onPress?: () => void; right?: ReactNode; danger?: boolean; testID?: string }) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const large = useWindowDimensions().fontScale >= LARGE_FONT_SCALE;
  const body = (
    <>
      <Ionicons name={icon} size={19} color={danger ? colors.errorText : colors.gold} />
      <View style={s.flex}>
        <Text style={[s.rowTitle, danger && s.danger]}>{title}</Text>
        {detail ? <Text numberOfLines={large ? undefined : 2} style={s.rowDetail}>{detail}</Text> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={colors.textFaint} /> : null)}
    </>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" testID={testID} onPress={onPress} style={s.row}>{body}</Pressable>
  ) : (
    <View style={s.row}>{body}</View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const s = useThemedStyles(makeStyles);
  return (
    <View style={s.section}>
      <Text style={s.kicker}>{title}</Text>
      <View style={s.card}>{children}</View>
    </View>
  );
}

export function ProfileHome(props: ProfileHomeProps) {
  const { language, reminder } = props;
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const [timesOpen, setTimesOpen] = useState(false);
  const subtitle = [props.signLabel, props.memberSince ? (vi ? `bạn đồng hành từ ${props.memberSince}` : `with Nilaza since ${props.memberSince}`) : undefined].filter(Boolean).join(" · ");
  const stats = [
    { value: props.stats.streak, label: vi ? "ngày liên tiếp" : "day streak" },
    { value: props.stats.journal, label: vi ? "mục Nhật ký" : "journal entries" },
    { value: props.stats.readings, label: vi ? "lần trải bài" : "readings" }
  ];
  return (
    <View style={s.root}>
      <Text style={s.title} accessibilityRole="header">{vi ? "Tôi" : "Me"}</Text>
      <View style={s.identity}>
        <Pressable accessibilityRole={props.onWhoAmI ? "button" : undefined} disabled={!props.onWhoAmI} onPress={props.onWhoAmI}
          accessibilityLabel={props.onWhoAmI ? (vi ? `${props.name}, mở Tôi là ai` : `${props.name}, open Who am I`) : undefined}
          style={s.identityCard}>
          <View style={s.avatar}><Text style={s.avatarText}>{props.name.slice(0, 1).toUpperCase()}</Text></View>
          <View style={s.flex}>
            <Text style={s.name}>{props.name}</Text>
            {subtitle ? <Text style={s.rowDetail}>{subtitle}</Text> : null}
            {props.onWhoAmI ? <Text style={s.whoAmI}>{vi ? "Tôi là ai ›" : "Who am I ›"}</Text> : null}
          </View>
        </Pressable>
        <Pressable hitSlop={4} accessibilityRole="button" accessibilityLabel={vi ? "Sửa tên và ngôn ngữ" : "Edit name and language"} onPress={props.onEdit} style={s.edit}>
          <Text style={s.editText}>{vi ? "Sửa" : "Edit"}</Text>
        </Pressable>
      </View>
      {stats.every((item) => item.value === 0) ? (
        <View style={s.firstSteps}>
          <Text style={s.firstStepsTitle}>{vi ? "Hành trình của bạn bắt đầu từ đây" : "Your journey starts here"}</Text>
          <Text style={s.rowDetail}>
            {vi
              ? "Lật lá hôm nay ở tab Hôm nay hoặc viết một dòng vào Nhật ký. Chuỗi ngày, số mục Nhật ký và lần trải bài sẽ hiện ở đây."
              : "Turn today's card on the Today tab or write a line in your Journal. Your streak, journal entries and readings will show here."}
          </Text>
        </View>
      ) : (
      <View style={s.stats}>
        {stats.map((item) => (
          <View key={item.label} style={s.stat} accessible accessibilityLabel={`${item.value} ${item.label}`}>
            <Text style={s.statValue}>{item.value}</Text>
            <Text style={s.statLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
      )}

      <Section title={vi ? "Cá nhân hóa" : "Personalisation"}>
        <Row icon="sparkles-outline" title={vi ? "Mục tiêu" : "Goals"} detail={props.goals} onPress={props.onPreferences} />
        <Row icon="chatbubble-ellipses-outline" title={vi ? "Giọng trò chuyện" : "Conversation tone"} detail={props.tone} onPress={props.onPreferences} />
        <Row icon="calendar-outline" title={vi ? "Ngày sinh, tên & bản đồ" : "Birth date, name & maps"} detail={props.birth} onPress={props.onBirth} />
        <Row icon="language-outline" title={vi ? "Ngôn ngữ" : "Language"} detail={props.languageLabel} onPress={props.onEdit} />
        {props.guideFit ? (
          <GuideFitSettingRow language={language} enabled={props.guideFit.enabled} onToggle={props.guideFit.onToggle} onOpenData={props.guideFit.onOpenData} />
        ) : null}
        {props.onAppearance ? (
          <Row icon="contrast-outline" testID="profile-appearance-row" title={vi ? "Giao diện" : "Appearance"} detail={props.appearanceLabel} onPress={props.onAppearance} />
        ) : null}
      </Section>

      <Section title={vi ? "Thông báo" : "Notifications"}>
        <Row icon="notifications-outline" title={vi ? "Nhắc lá bài hôm nay" : "Today's card reminder"}
          detail={vi ? `Mỗi ngày lúc ${reminderTimeLabel(reminder)}` : `Every day at ${reminderTimeLabel(reminder)}`}
          onPress={() => setTimesOpen((open) => !open)}
          right={<Switch accessibilityLabel={vi ? "Nhắc lá bài hôm nay" : "Today's card reminder"} value={reminder.enabled}
            onValueChange={(enabled) => props.onReminderChange({ ...reminder, enabled })} trackColor={{ true: colors.gold, false: colors.trackOff }} thumbColor={colors.onTeal} />} />
        {timesOpen ? (
          <View style={s.times} accessibilityRole="radiogroup">
            {dailyReminderTimes.map((time) => {
              const active = time.hour === reminder.hour && time.minute === reminder.minute;
              return (
                <Pressable hitSlop={{ bottom: 4, top: 4 }} key={reminderTimeLabel(time)} accessibilityRole="radio" accessibilityState={{ checked: active }}
                  onPress={() => props.onReminderChange({ ...reminder, ...time, enabled: true })} style={[s.time, active && s.timeActive]}>
                  <Text style={[s.timeText, active && s.timeTextActive]}>{reminderTimeLabel(time)}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        <Row icon="options-outline" title={vi ? "Thông báo khác" : "Other notifications"} onPress={props.onNotifications} />
      </Section>

      <Section title={vi ? "Riêng tư & dữ liệu" : "Privacy & data"}>
        {props.onWhoReads ? (
          <Row icon="eye-outline" testID="profile-who-reads-row" title={whoReadsCopy[whoReadsLanguage(language)]["c4.title"]} onPress={props.onWhoReads} />
        ) : null}
        <Row icon="shield-checkmark-outline" title={vi ? "Xuất hoặc xóa dữ liệu trên máy" : "Export or delete data on this device"} onPress={props.onPrivacy} />
      </Section>

      <Section title={vi ? "Tài khoản" : "Account"}>
        <Row icon="diamond-outline" testID="profile-plan-row" title={vi ? "Gói của bạn" : "Your plan"} detail={props.plan} onPress={props.onUsage} />
        <Row icon="flash-outline" title={vi ? "Năng lượng hôm nay" : "Today's energy"}
          detail={vi ? "Lượt dùng AI còn lại trong ngày" : "AI uses left today"} onPress={props.onUsage} />
        <Row icon="help-circle-outline" title={vi ? "Trợ giúp" : "Help"} onPress={props.onHelp} />
        <Row icon="document-text-outline" title={vi ? "Điều khoản & Quyền riêng tư" : "Terms & Privacy"} onPress={props.onLegal} />
        {props.onAdmin ? <Row icon="construct-outline" title={vi ? "Trung tâm quản trị" : "Admin centre"} onPress={props.onAdmin} /> : null}
        <Row icon="settings-outline" title={vi ? "Cài đặt khác" : "More settings"} onPress={props.onAccount} />
        <Row icon="log-out-outline" title={vi ? "Đăng xuất" : "Sign out"} onPress={props.onSignOut} />
        {props.onDeleteAccount ? <Row icon="trash-outline" title={vi ? "Xóa tài khoản" : "Delete account"} onPress={props.onDeleteAccount} danger /> : null}
      </Section>

      <Text style={s.footer}>{`Nilaza ${props.version} · ${vi ? "Nội dung để giải trí và tự phản chiếu" : "For entertainment and self-reflection"}`}</Text>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 16, paddingTop: 8 },
  flex: { flex: 1, minWidth: 0 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 36, lineHeight: 40 },
  identity: { flexDirection: "row", alignItems: "center", gap: 14 },
  identityCard: { flex: 1, minWidth: 0, minHeight: layout.minimumTouchTarget, flexDirection: "row", alignItems: "center", gap: 14 },
  whoAmI: { color: colors.link, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12.5, marginTop: 4 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.gold, fontFamily: typography.headlineRegularFontFamily, fontSize: 26 },
  name: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 24 },
  edit: { minHeight: 40, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, justifyContent: "center" },
  editText: { color: colors.textBody, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5 },
  stats: { flexDirection: "row", gap: 8 },
  firstSteps: { padding: 14, borderRadius: radius.card, backgroundColor: colors.cardDark, gap: 4 },
  firstStepsTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 18 },
  stat: { flex: 1, minWidth: 0, padding: 12, borderRadius: radius.card, backgroundColor: colors.cardDark, gap: 2 },
  statValue: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 26 },
  statLabel: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12 },
  section: { gap: 8 },
  kicker: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase" },
  card: { borderRadius: radius.card, backgroundColor: colors.cardDark, overflow: "hidden" },
  row: { minHeight: layout.minimumTouchTarget + 12, paddingHorizontal: 14, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.hairline },
  rowTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5 },
  rowDetail: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  danger: { color: colors.errorText },
  times: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 14, paddingVertical: 10 },
  time: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, justifyContent: "center" },
  timeActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  timeText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 13.5 },
  timeTextActive: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily },
  footer: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, textAlign: "center", marginTop: 4 }
});
