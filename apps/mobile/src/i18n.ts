import { Language, LocalizedList, LocalizedText } from "./types";

export const fallbackLanguage: Language = "en";
export const defaultLanguage: Language = "vi";

export const languageOptions: Array<{ code: Language; label: string; viLabel: string; nativeLabel: string; enabled: boolean }> = [
  { code: "vi", label: "Vietnamese", viLabel: "Tiếng Việt", nativeLabel: "Tiếng Việt", enabled: true },
  { code: "en", label: "English", viLabel: "Tiếng Anh", nativeLabel: "English", enabled: true },
  { code: "zh-Hans", label: "Chinese", viLabel: "Tiếng Trung", nativeLabel: "简体中文", enabled: false },
  { code: "ja", label: "Japanese", viLabel: "Tiếng Nhật", nativeLabel: "日本語", enabled: false },
  { code: "ko", label: "Korean", viLabel: "Tiếng Hàn", nativeLabel: "한국어", enabled: false }
];

export function normalizeLanguage(language?: string): Language {
  return languageOptions.some((item) => item.code === language) ? (language as Language) : defaultLanguage;
}

// First launch follows the phone: Vietnamese phones get Vietnamese, every other
// phone language gets English (Owner decision 15/11/2026). If the device
// locale cannot be read, keep the Vietnamese default.
export function languageFromDeviceLocales(locales: Array<{ languageCode?: string | null }> | undefined): Language {
  const code = locales?.find((item) => typeof item?.languageCode === "string" && item.languageCode)?.languageCode?.toLowerCase();
  if (!code) return defaultLanguage;
  return code === "vi" ? "vi" : "en";
}

export function detectDeviceLanguage(): Language {
  try {
    // Loaded lazily so modules that only format text never pull in the native module.
    const { getLocales } = require("expo-localization") as typeof import("expo-localization");
    return languageFromDeviceLocales(getLocales());
  } catch {
    return defaultLanguage;
  }
}

function languageFallbacks(language: Language): Language[] {
  return language === fallbackLanguage ? [fallbackLanguage] : [language, fallbackLanguage];
}

export function localizedText(value: LocalizedText | undefined, language: Language, fallback = ""): string {
  if (!value) return fallback;

  for (const code of languageFallbacks(language)) {
    const text = value[code];
    if (typeof text === "string" && text.trim()) return text;
  }

  return fallback;
}

const localeTags: Record<Language, string> = { vi: "vi-VN", en: "en-US", "zh-Hans": "zh-Hans", ja: "ja-JP", ko: "ko-KR" };

// Format in the app language rather than the device default, which showed
// "10/28/2026, 12:49:37 AM" inside the Vietnamese UI.
export function formatLocalDate(value: string | number | Date, language: Language): string {
  return new Date(value).toLocaleDateString(localeTags[language], { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatLocalDateTime(value: string | number | Date, language: Language): string {
  const date = new Date(value);
  const time = date.toLocaleTimeString(localeTags[language], { hour: "2-digit", minute: "2-digit", hour12: language === "en" });
  return `${formatLocalDate(date, language)} ${time}`;
}

// "Hôm nay" / "Hôm qua" / "3 ngày trước", then a plain date after a week.
export function relativeDayLabel(value: string | number | Date, now: Date, language: Language): string {
  const date = new Date(value);
  const startOf = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(date)) / 86_400_000);
  const vi = language === "vi";
  if (days <= 0) return vi ? "Hôm nay" : "Today";
  if (days === 1) return vi ? "Hôm qua" : "Yesterday";
  if (days < 7) return vi ? `${days} ngày trước` : `${days} days ago`;
  return formatLocalDate(date, language);
}

export function localizedList(value: LocalizedList | undefined, language: Language): string[] {
  if (!value) return [];

  for (const code of languageFallbacks(language)) {
    const list = value[code];
    if (Array.isArray(list) && list.length > 0) {
      return list;
    }
  }

  return [];
}

// Appearance (light / dark / follow the phone). Wording from the Owner-approved design
// theme-switch-2026-12-05; the website uses the same three names in the same order.
export type AppearanceOption = "light" | "dark" | "system";
export const appearanceOptionOrder: readonly AppearanceOption[] = ["light", "dark", "system"];

export function appearanceCopy(language: Language) {
  const vi = language === "vi";
  return {
    title: vi ? "Giao diện" : "Appearance",
    back: vi ? "Quay lại Tôi" : "Back to Me",
    groupLabel: vi ? "Chọn giao diện" : "Choose appearance",
    options: {
      light: { title: vi ? "Sáng" : "Light", description: vi ? "Nền sáng, chữ đậm" : "Light background, dark text" },
      dark: { title: vi ? "Tối" : "Dark", description: vi ? "Nền tối, chữ sáng" : "Dark background, light text" },
      system: { title: vi ? "Theo thiết bị" : "Device", description: vi ? "Theo điện thoại của bạn, sáng hay tối" : "Follows your phone, light or dark" }
    },
    alwaysDarkNote: vi ? "Lá bài và ảnh chia sẻ luôn nền tối." : "Cards and share images always have a dark background.",
    deviceOnlyNote: vi ? "Lựa chọn chỉ lưu trên điện thoại này." : "Your choice is saved on this phone only.",
    noticeLead: vi ? "Mới:" : "New:",
    noticeBody: vi ? "Nilaza có thêm giao diện Sáng." : "Nilaza now has a Light appearance.",
    noticeTry: vi ? "Xem thử" : "Take a look",
    noticeLater: vi ? "Để sau" : "Later",
    cardsDarkHint: vi ? "Lá bài luôn hiện trên nền tối, kể cả khi bạn chọn Sáng." : "Cards always show on a dark background, even when you choose Light.",
    understood: vi ? "Đã hiểu" : "Got it"
  };
}

export function appearanceOptionLabel(option: AppearanceOption, language: Language): string {
  return appearanceCopy(language).options[option].title;
}

/** "Đang dùng: Tối." for a fixed choice, "Đang theo điện thoại: tối." when following the phone. */
export function appearanceStatus(option: AppearanceOption, shown: "light" | "dark", language: Language): string {
  const vi = language === "vi";
  if (option === "system") {
    return vi ? `Đang theo điện thoại: ${shown === "light" ? "sáng" : "tối"}.` : `Following your phone: ${shown}.`;
  }
  return vi ? `Đang dùng: ${option === "light" ? "Sáng" : "Tối"}.` : `Now using: ${option === "light" ? "Light" : "Dark"}.`;
}

/** Line under the share preview: the image is always dark, and says so when the app is light. */
export function shareAlwaysDarkNote(appIsLight: boolean, language: Language): string {
  const vi = language === "vi";
  if (appIsLight) {
    return vi
      ? "Ảnh chia sẻ luôn nền tối, dù bạn đang dùng giao diện Sáng. Người nhận sẽ thấy đúng như ảnh xem trước này."
      : "Share images always have a dark background, even while you use the Light appearance. The recipient sees exactly this preview.";
  }
  return vi
    ? "Ảnh chia sẻ luôn nền tối. Người nhận sẽ thấy đúng như ảnh xem trước này."
    : "Share images always have a dark background. The recipient sees exactly this preview.";
}
