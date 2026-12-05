import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  THEME_DEFAULT_PREFERENCE,
  deviceThemeKey,
  deviceThemeMigrationKey,
  deviceThemeNoticeKey,
  dismissThemeNotice,
  loadThemePreference,
  normalizeThemePreference,
  resolveInitialTheme,
  resolveThemeScheme,
  saveThemePreference
} from "../themePreference";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

describe("device theme preference", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("accepts only the three known choices", () => {
    expect(normalizeThemePreference("light")).toBe("light");
    expect(normalizeThemePreference("dark")).toBe("dark");
    expect(normalizeThemePreference("system")).toBe("system");
    expect(normalizeThemePreference("sepia")).toBeNull();
    expect(normalizeThemePreference(null)).toBeNull();
  });

  it("keeps the choice across restarts under one device-wide key", async () => {
    await expect(loadThemePreference()).resolves.toBeNull();
    await saveThemePreference("light");
    await expect(AsyncStorage.getItem(deviceThemeKey)).resolves.toBe("light");
    await expect(loadThemePreference()).resolves.toBe("light");
  });

  it("starts Dark while phase 2 is not finished (interim default)", () => {
    expect(THEME_DEFAULT_PREFERENCE).toBe("dark");
    expect(resolveThemeScheme(null, "light")).toBe("dark");
  });

  it("resolves the shown scheme from the choice and the phone", () => {
    expect(resolveThemeScheme("light", "dark")).toBe("light");
    expect(resolveThemeScheme("dark", "light")).toBe("dark");
    expect(resolveThemeScheme("system", "light")).toBe("light");
    expect(resolveThemeScheme("system", "dark")).toBe("dark");
    expect(resolveThemeScheme("system", null)).toBe("dark");
  });

  it("a fresh install stores no choice and owes no notice", async () => {
    await expect(resolveInitialTheme()).resolves.toEqual({ preference: null, noticePending: false });
    await expect(AsyncStorage.getItem(deviceThemeKey)).resolves.toBeNull();
    await expect(AsyncStorage.getItem(deviceThemeMigrationKey)).resolves.toBe("done");
  });

  it("a phone that used the dark-only app stays Dark and is owed the notice once", async () => {
    await AsyncStorage.setItem("nilaza.device.language", "vi");
    await expect(resolveInitialTheme()).resolves.toEqual({ preference: "dark", noticePending: true });
    await expect(AsyncStorage.getItem(deviceThemeKey)).resolves.toBe("dark");
    // Next start: still owed until the person answers it.
    await expect(resolveInitialTheme()).resolves.toEqual({ preference: "dark", noticePending: true });
    await dismissThemeNotice();
    await expect(AsyncStorage.getItem(deviceThemeNoticeKey)).resolves.toBe("done");
    await expect(resolveInitialTheme()).resolves.toEqual({ preference: "dark", noticePending: false });
  });

  it("a choice made before the first check is kept and shows no notice", async () => {
    await AsyncStorage.setItem("nilaza.device.language", "vi");
    await saveThemePreference("system");
    await expect(resolveInitialTheme()).resolves.toEqual({ preference: "system", noticePending: false });
  });
});
