// Dev-only preview of TG1 "Nhịp thời gian" (open /__preview/numerology-time in `npm run web`).
// Used to compare the build with the approved boards tg1-Main / tg1-States without an account.
// Query: ?lang=en, ?birth=YYYY-MM-DD, ?today=YYYY-MM-DD. Storage is in memory only.
// TG1.1: ?full=1 shows the whole Bản đồ số screen (title bar, tabs, Sửa, back) for the tg11-Devices board.
import React, { useMemo } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../themeContext";
import { buildNumerologyMap } from "./calc";
import { NumerologyTime } from "./NumerologyTime";
import { NumerologyScreen } from "./NumerologyScreen";

function param(name: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

export default function NumerologyTimePreview() {
  const { colors } = useTheme();
  const language = param("lang") === "en" ? "en" : "vi";
  const map = useMemo(() => buildNumerologyMap(param("birth") ?? "2000-03-15")!, []);
  const todayParam = param("today");
  const today = todayParam ? (() => { const [y, m, d] = todayParam.split("-").map(Number); return { year: y, month: m, day: d }; })() : undefined;
  const storage = useMemo(() => {
    const data: Record<string, unknown> = {};
    return {
      loadJson: async <T,>(key: string, fallback: T) => (key in data ? (data[key] as T) : fallback),
      saveJson: async (key: string, value: unknown) => { data[key] = value; }
    };
  }, []);
  const guest = param("guest") === "1";
  if (param("full") === "1") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.charcoal }}>
        <View style={{ flex: 1, width: "100%", maxWidth: 720, alignSelf: "center" }}>
          <NumerologyScreen language={language} initialBirthDate={param("birth") ?? "2000-03-15"} storage={guest ? undefined : (storage as any)}
            onOpenShare={() => undefined} onWriteJournal={() => undefined} onOpenJournal={() => undefined} onBack={() => undefined} />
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
