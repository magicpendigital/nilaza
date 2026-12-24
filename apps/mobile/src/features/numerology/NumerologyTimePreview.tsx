// Dev-only preview of TG1 "Nhịp thời gian" (open /__preview/numerology-time in `npm run web`).
// Used to compare the build with the approved boards tg1-Main / tg1-States without an account.
// Query: ?lang=en, ?birth=YYYY-MM-DD, ?today=YYYY-MM-DD. Storage is in memory only.
// TG1.1: ?full=1 shows the whole Bản đồ số screen (title bar, tabs, Sửa, back) for the tg11-Devices board.
// Lot 1 (24/12): with ?full=1, ?report=saved | new | locked shows the report states of the nummap2 boards;
// ?home=1 shows the Home shortcut card. The sample report text is made up, never a real one.
import React, { useMemo } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../themeContext";
import { buildNumerologyMap } from "./calc";
import { NumerologyTime } from "./NumerologyTime";
import { NumerologyScreen } from "./NumerologyScreen";
import { NumberMapHomeCard } from "./NumberMapHomeCard";
import { buildReportPayload, reportSectionIds } from "./aiPayload";
import { localToday } from "./calc";
import { reportSectionTitle } from "./reportContent";
import { numerologyReportStorageKey, reportNumbersHash } from "./reportStore";

function param(name: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

const sampleReport = (language: "vi" | "en") => ({
  sections: reportSectionIds.map((id) => ({ id, title: reportSectionTitle(id, language), blockIds: [],
    body: "Đoạn chữ mẫu cho bản xem thử, không phải nội dung thật của báo cáo.\nĐoạn thứ hai để thấy khoảng cách giữa các đoạn." })),
  questions: ["Câu hỏi mẫu thứ nhất bạn muốn viết?", "Câu hỏi mẫu thứ hai?", "Câu hỏi mẫu thứ ba?"],
  language, promptVersion: "preview", createdAt: "2026-12-22T03:00:00.000Z"
});

export default function NumerologyTimePreview() {
  const { colors } = useTheme();
  const language = param("lang") === "en" ? "en" : "vi";
  const map = useMemo(() => buildNumerologyMap(param("birth") ?? "2000-03-15")!, []);
  const todayParam = param("today");
  const today = todayParam ? (() => { const [y, m, d] = todayParam.split("-").map(Number); return { year: y, month: m, day: d }; })() : undefined;
  const storage = useMemo(() => {
    const data: Record<string, unknown> = {};
    if (param("report") === "saved") {
      data[numerologyReportStorageKey] = { schemaVersion: 1, numbersHash: reportNumbersHash(buildReportPayload(map, localToday(), language)), ...sampleReport(language) };
    }
    return {
      loadJson: async <T,>(key: string, fallback: T) => (key in data ? (data[key] as T) : fallback),
      saveJson: async (key: string, value: unknown) => { data[key] = value; }
    };
  }, []);
  const guest = param("guest") === "1";
  const report = param("report");
  if (param("home") === "1") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
        <View style={{ width: 340, padding: 20, gap: 16 }}>
          {[undefined, storage].map((store, index) => (
            <View key={index} style={{ width: 300, minHeight: 208 }}>
              <NumberMapHomeCard language={language} now={new Date()} birthDate={param("birth") ?? "2000-03-15"} storage={store as any}
                locked onOpen={() => undefined} onReadReport={() => undefined} onWrite={() => undefined} />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }
  if (param("full") === "1") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.charcoal }}>
        <View style={{ flex: 1, width: "100%", maxWidth: 720, alignSelf: "center" }}>
          <NumerologyScreen language={language} initialBirthDate={param("birth") ?? "2000-03-15"} storage={guest ? undefined : (storage as any)}
            onOpenShare={() => undefined} onWriteJournal={() => undefined} onOpenJournal={() => undefined} onBack={() => undefined}
            premiumLocked={report === "locked"} onOpenPremium={() => undefined} onOpenPrivacy={() => undefined}
            onRequestReport={report ? async () => ({ kind: "report" as const, report: sampleReport(language) }) : undefined} />
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View>
          <NumerologyTime map={map} language={language} today={today} storage={guest ? undefined : (storage as any)} onWriteJournal={() => undefined} onOpenJournal={() => undefined} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
