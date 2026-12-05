import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Animated, StatusBar, StyleSheet, useColorScheme } from "react-native";
import { useMotionPreference } from "./a2ui/useMotionPreference";
import { colors as darkColors, lightColors, type Palette, type ThemeScheme } from "./theme";
import {
  THEME_DEFAULT_PREFERENCE,
  THEME_SWITCH_ENABLED,
  dismissThemeNotice,
  resolveInitialTheme,
  resolveThemeScheme,
  saveThemePreference,
  type ThemePreference
} from "./themePreference";

export const THEME_FADE_MS = 200;

export type ThemeValue = {
  /** Palette for the place this component is rendered in: dark unless inside a light-ready ThemeScope. */
  colors: Palette;
  /** Scheme of that palette. */
  scheme: ThemeScheme;
  /** Scheme the user's choice resolves to, even where the current screen is still dark-only. */
  appScheme: ThemeScheme;
  /** Scheme reported by the phone. */
  deviceScheme: ThemeScheme;
  /** Stored choice, or the default when nothing was chosen. */
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  /** False while the feature constant is off: no Appearance row, always dark. */
  enabled: boolean;
  /** True while the one-time notice on Today is still owed. */
  noticePending: boolean;
  dismissNotice: () => void;
};

const noop = () => undefined;

// Components rendered without a provider (tests, isolated previews) get the dark palette,
// exactly what they rendered before the theme switch existed.
const fallbackValue: ThemeValue = {
  colors: darkColors,
  scheme: "dark",
  appScheme: "dark",
  deviceScheme: "dark",
  preference: THEME_DEFAULT_PREFERENCE,
  setPreference: noop,
  enabled: false,
  noticePending: false,
  dismissNotice: noop
};

const ThemeContext = createContext<ThemeValue>(fallbackValue);

export function paletteFor(scheme: ThemeScheme): Palette {
  return scheme === "light" ? lightColors : darkColors;
}

/**
 * Holds the choice for the whole app. Children still get the DARK palette: only a ThemeScope with
 * lightReady hands out the light one, so a screen that was not converted can never be half light.
 */
export function ThemeProvider({ children, initialPreference }: { children: React.ReactNode; initialPreference?: ThemePreference | null }) {
  const reported = useColorScheme();
  const deviceScheme: ThemeScheme = reported === "light" ? "light" : "dark";
  const [stored, setStored] = useState<ThemePreference | null>(initialPreference ?? null);
  const [noticePending, setNoticePending] = useState(false);
  const chosen = useRef(false);

  useEffect(() => {
    if (!THEME_SWITCH_ENABLED || initialPreference !== undefined) return;
    let active = true;
    void resolveInitialTheme().then((initial) => {
      if (!active) return;
      // A choice made before storage answered wins over what storage held.
      if (!chosen.current) setStored(initial.preference);
      setNoticePending(initial.noticePending);
    });
    return () => { active = false; };
  }, [initialPreference]);

  const setPreference = useCallback((preference: ThemePreference) => {
    chosen.current = true;
    setStored(preference);
    void saveThemePreference(preference);
  }, []);

  const dismissNotice = useCallback(() => {
    setNoticePending(false);
    void dismissThemeNotice();
  }, []);

  const appScheme = resolveThemeScheme(stored, deviceScheme);
  const value = useMemo<ThemeValue>(() => ({
    colors: darkColors,
    scheme: "dark",
    appScheme,
    deviceScheme,
    preference: stored ?? THEME_DEFAULT_PREFERENCE,
    setPreference,
    enabled: THEME_SWITCH_ENABLED,
    noticePending: THEME_SWITCH_ENABLED && noticePending,
    dismissNotice
  }), [appScheme, deviceScheme, stored, setPreference, noticePending, dismissNotice]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Marks a part of the tree as having a light version. Inside it the palette follows the user's
 * choice; with lightReady false it stays dark. The shared scaffold renders ThemeFade for the change of scheme.
 */
export function ThemeScope({ lightReady, children }: { lightReady: boolean; children: React.ReactNode }) {
  const parent = useContext(ThemeContext);
  const scheme: ThemeScheme = lightReady ? parent.appScheme : "dark";
  const value = useMemo<ThemeValue>(() => ({ ...parent, colors: paletteFor(scheme), scheme }), [parent, scheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

const LightBlockContext = createContext<(delta: 1 | -1) => void>(noop);

/**
 * ThemeScope for the main scaffold. `base` says whether the current tab has a light version; a part
 * of that tab that was not converted yet (a sub-screen) calls useBlockLight(true) and the whole
 * scaffold stays dark while it is shown.
 */
export function LightReadyGate({ base, children }: { base: boolean; children: React.ReactNode }) {
  const [blockers, setBlockers] = useState(0);
  const change = useCallback((delta: 1 | -1) => setBlockers((count) => Math.max(0, count + delta)), []);
  return (
    <LightBlockContext.Provider value={change}>
      <ThemeScope lightReady={base && blockers === 0}>{children}</ThemeScope>
    </LightBlockContext.Provider>
  );
}

/** Keeps the surrounding LightReadyGate dark while `active` is true. Runs before paint, so no light frame is shown. */
export function useBlockLight(active: boolean) {
  const change = useContext(LightBlockContext);
  useLayoutEffect(() => {
    if (!active) return;
    change(1);
    return () => change(-1);
  }, [active, change]);
}

/**
 * Covers its parent with the previous background and fades it out over 200 ms when the scheme
 * changes; nothing is drawn when the phone asks for reduced motion (the switch is instant).
 */
export function ThemeFade() {
  const { scheme } = useContext(ThemeContext);
  const reduceMotion = useMotionPreference();
  const previous = useRef(scheme);
  const opacity = useRef(new Animated.Value(0)).current;
  const [from, setFrom] = useState<ThemeScheme | null>(null);

  useEffect(() => {
    if (previous.current === scheme) return;
    const old = previous.current;
    previous.current = scheme;
    if (reduceMotion) { setFrom(null); return; }
    setFrom(old);
    opacity.setValue(1);
    const animation = Animated.timing(opacity, { toValue: 0, duration: THEME_FADE_MS, useNativeDriver: true });
    animation.start(({ finished }) => { if (finished) setFrom(null); });
    return () => animation.stop();
  }, [scheme, reduceMotion, opacity]);

  if (!from) return null;
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="theme-fade"
      style={[StyleSheet.absoluteFill, { backgroundColor: paletteFor(from).charcoal, opacity }]}
    />
  );
}

export function useTheme(): ThemeValue {
  return useContext(ThemeContext);
}

const styleCache = new WeakMap<object, WeakMap<Palette, unknown>>();

/**
 * Styles built from the active palette. `makeStyles` must be a module-level function; its result
 * is built once per palette and shared by every component that uses it.
 */
export function useThemedStyles<T>(makeStyles: (colors: Palette) => T): T {
  const { colors } = useTheme();
  let perPalette = styleCache.get(makeStyles);
  if (!perPalette) {
    perPalette = new WeakMap();
    styleCache.set(makeStyles, perPalette);
  }
  if (!perPalette.has(colors)) perPalette.set(colors, makeStyles(colors));
  return perPalette.get(colors) as T;
}

/** Status bar that follows the palette of the place it is rendered in. */
export function ThemedStatusBar() {
  const { colors, scheme } = useTheme();
  return <StatusBar barStyle={scheme === "light" ? "dark-content" : "light-content"} backgroundColor={colors.charcoal} />;
}
