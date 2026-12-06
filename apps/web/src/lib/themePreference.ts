// Theme preference of the public website (light / dark / follow the device).
// The choice lives in this browser only (localStorage); nothing is sent anywhere.
// "system" is never stored: it is the absence of a stored value, so a visitor who
// never touched the switch, or whose storage is blocked, simply follows the device.

export type ThemeChoice = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

/** Display order decided by the Owner (05/12/2026): Sáng · Tối · Theo thiết bị. */
export const themeChoices: readonly ThemeChoice[] = ["light", "dark", "system"];
export const THEME_STORAGE_KEY = "nilaza-theme";
export const THEME_ATTRIBUTE = "data-theme";
/** Set on <html> by the pre-paint script; the switch is shown only when it is present (no JavaScript, no switch). */
export const THEME_READY_ATTRIBUTE = "data-theme-ready";
export const LIGHT_QUERY = "(prefers-color-scheme: light)";
/** Browser bar colour per theme (page surface). */
export const themeColors: Record<ResolvedTheme, string> = { dark: "#151416", light: "#f7f1e6" };

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "setItem" | "removeItem">;
type ThemeRoot = { setAttribute(name: string, value: string): void; removeAttribute(name: string): void };

/** Anything other than the two explicit themes means "follow the device". */
export function parseThemeChoice(value: unknown): ThemeChoice {
  return value === "light" || value === "dark" ? value : "system";
}

function defaultStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined; // Access itself can throw when storage is blocked.
  }
}

export function readThemeChoice(storage: ReadableStorage | undefined = defaultStorage()): ThemeChoice {
  try {
    return parseThemeChoice(storage?.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

/** Returns false when the browser refused to remember the choice (private mode, blocked storage). */
export function writeThemeChoice(choice: ThemeChoice, storage: WritableStorage | undefined = defaultStorage()): boolean {
  if (!storage) return false;
  try {
    if (parseThemeChoice(choice) === "system") storage.removeItem(THEME_STORAGE_KEY);
    else storage.setItem(THEME_STORAGE_KEY, choice);
    return true;
  } catch {
    return false;
  }
}

export function resolveTheme(choice: ThemeChoice, deviceIsLight: boolean): ResolvedTheme {
  if (choice === "light" || choice === "dark") return choice;
  return deviceIsLight ? "light" : "dark";
}

/** An explicit choice is an attribute on <html>; following the device is the absence of it. */
export function applyThemeChoice(choice: ThemeChoice, root: ThemeRoot): void {
  if (choice === "light" || choice === "dark") root.setAttribute(THEME_ATTRIBUTE, choice);
  else root.removeAttribute(THEME_ATTRIBUTE);
}

/** Arrow-key movement inside the group of three; wraps at both ends. Other keys return null. */
export function choiceForKey(current: ThemeChoice, key: string): ThemeChoice | null {
  const index = themeChoices.indexOf(parseThemeChoice(current));
  const last = themeChoices.length - 1;
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return themeChoices[index === last ? 0 : index + 1];
    case "ArrowLeft":
    case "ArrowUp":
      return themeChoices[index === 0 ? last : index - 1];
    case "Home":
      return themeChoices[0];
    case "End":
      return themeChoices[last];
    default:
      return null;
  }
}

/** Tiny script placed in <head>: applies a stored choice before the first paint, so the page never flashes
    the other theme. It only accepts the two known values and never writes HTML. */
export const prePaintScript =
  `(function(){var d=document.documentElement;d.setAttribute(${JSON.stringify(THEME_READY_ATTRIBUTE)},"");` +
  `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});` +
  `if(t==="light"||t==="dark"){d.setAttribute(${JSON.stringify(THEME_ATTRIBUTE)},t);` +
  `var c=t==="light"?${JSON.stringify(themeColors.light)}:${JSON.stringify(themeColors.dark)};` +
  `var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute("content",c)}` +
  `}catch(e){}})();`;
