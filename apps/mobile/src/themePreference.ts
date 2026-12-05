import AsyncStorage from "@react-native-async-storage/async-storage";

// Appearance chosen on this device: light, dark, or follow the phone ("system").
// Device-only by design (Owner decision 05/12/2026): it is not part of the account,
// is never sent to the server and does not follow the user to another phone.
export type ThemePreference = "light" | "dark" | "system";

export const themePreferences: readonly ThemePreference[] = ["light", "dark", "system"];

/**
 * One switch for the whole feature. false hides the Appearance row and the one-time notice
 * and forces Dark everywhere, without removing any code.
 */
export const THEME_SWITCH_ENABLED = true;

/**
 * INTERIM DEFAULT (Owner confirmed 05/12/2026). The Owner chose "follow the device" as the default,
 * but while only the main screens have a light version (phase GD1) a new install on a light phone
 * would see dark welcome and sign-in screens and then a light Today. Until phase GD2 is done the
 * app therefore starts Dark when nothing was chosen. Change this to "system" when GD2 is complete.
 */
export const THEME_DEFAULT_PREFERENCE: ThemePreference = "dark";

export const deviceThemeKey = "nilaza.device.theme";
/** "done" once the first-open check below has run on this install. */
export const deviceThemeMigrationKey = "nilaza.device.themeMigration";
/** "pending" while the one-time notice on Today is still owed; "done" after the user answered it. */
export const deviceThemeNoticeKey = "nilaza.device.themeNotice";

// Keys that exist only on a phone where the app was already used before this update.
// Their values are never read here, only whether they exist.
const priorUseKeys = ["nilaza.device.language", "nilaza.auth.v2", "nilaza.auth.v1", "nilaza.bootstrap.v1"];

export function normalizeThemePreference(value: unknown): ThemePreference | null {
  return typeof value === "string" && (themePreferences as readonly string[]).includes(value) ? value as ThemePreference : null;
}

export async function loadThemePreference(): Promise<ThemePreference | null> {
  try {
    return normalizeThemePreference(await AsyncStorage.getItem(deviceThemeKey));
  } catch {
    return null;
  }
}

export async function saveThemePreference(preference: ThemePreference): Promise<void> {
  try {
    await AsyncStorage.setItem(deviceThemeKey, preference);
  } catch {
    // Best effort: the choice still applies until the app is closed.
  }
}

export type InitialTheme = { preference: ThemePreference | null; noticePending: boolean };

/**
 * Reads the stored choice and, once per install, applies the migration rule (Owner 05/12/2026):
 * a phone that already used the dark-only app and has no stored choice is kept on Dark and is
 * owed the one-time notice on Today; a fresh install stores nothing and uses the default.
 */
export async function resolveInitialTheme(): Promise<InitialTheme> {
  try {
    const [stored, migration, notice] = await Promise.all([
      AsyncStorage.getItem(deviceThemeKey),
      AsyncStorage.getItem(deviceThemeMigrationKey),
      AsyncStorage.getItem(deviceThemeNoticeKey)
    ]);
    const preference = normalizeThemePreference(stored);
    if (migration === "done") return { preference, noticePending: notice === "pending" };
    if (preference) {
      await AsyncStorage.setItem(deviceThemeMigrationKey, "done");
      return { preference, noticePending: false };
    }
    const traces = await Promise.all(priorUseKeys.map((key) => AsyncStorage.getItem(key)));
    const usedBefore = traces.some((value) => value !== null);
    if (!usedBefore) {
      await AsyncStorage.setItem(deviceThemeMigrationKey, "done");
      return { preference: null, noticePending: false };
    }
    await AsyncStorage.multiSet([[deviceThemeKey, "dark"], [deviceThemeNoticeKey, "pending"], [deviceThemeMigrationKey, "done"]]);
    return { preference: "dark", noticePending: true };
  } catch {
    // Storage unavailable: behave like no choice; the check runs again next time.
    return { preference: null, noticePending: false };
  }
}

export async function dismissThemeNotice(): Promise<void> {
  try {
    await AsyncStorage.setItem(deviceThemeNoticeKey, "done");
  } catch {
    // Best effort: the notice may show once more after a restart.
  }
}

/** The scheme actually shown for a preference and the scheme reported by the phone. */
export function resolveThemeScheme(preference: ThemePreference | null, deviceScheme: "light" | "dark" | null | undefined): "light" | "dark" {
  if (!THEME_SWITCH_ENABLED) return "dark";
  const effective = preference ?? THEME_DEFAULT_PREFERENCE;
  if (effective === "system") return deviceScheme === "light" ? "light" : "dark";
  return effective;
}
