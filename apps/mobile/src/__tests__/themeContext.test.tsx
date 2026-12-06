import React from "react";
import { Pressable, Text } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colors as darkColors, lightColors } from "../theme";
import { LightReadyGate, ThemeProvider, ThemeScope, useBlockLight, useTheme, useThemedStyles } from "../themeContext";
import { deviceThemeKey } from "../themePreference";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const makeStyles = (colors: typeof darkColors) => ({ page: { backgroundColor: colors.charcoal } });

function Probe({ id = "probe" }: { id?: string }) {
  const { scheme, appScheme, preference, setPreference } = useTheme();
  const s = useThemedStyles(makeStyles);
  return (
    <Pressable testID={id} onPress={() => setPreference("light")}>
      <Text testID={`${id}-text`}>{`${scheme}|${appScheme}|${preference}|${s.page.backgroundColor}`}</Text>
    </Pressable>
  );
}

function Blocker({ active }: { active: boolean }) {
  useBlockLight(active);
  return null;
}

const textOf = (view: ReturnType<typeof render>, id = "probe") => view.getByTestId(`${id}-text`).props.children as string;

describe("theme context", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("gives the dark palette without a provider", () => {
    const view = render(<Probe />);
    expect(textOf(view)).toBe(`dark|dark|dark|${darkColors.charcoal}`);
  });

  it("hands the chosen palette to every screen (phase 2: no dark-only screens left)", () => {
    const view = render(<ThemeProvider initialPreference="light"><Probe /></ThemeProvider>);
    expect(textOf(view)).toBe(`light|light|light|${lightColors.charcoal}`);
  });

  it("keeps a part wrapped in a dark-only scope dark (share card screens)", () => {
    const view = render(
      <ThemeProvider initialPreference="light">
        <ThemeScope lightReady><Probe id="ready" /></ThemeScope>
        <ThemeScope lightReady={false}><Probe id="notready" /></ThemeScope>
      </ThemeProvider>
    );
    expect(textOf(view, "ready")).toBe(`light|light|light|${lightColors.charcoal}`);
    expect(textOf(view, "notready")).toBe(`dark|light|light|${darkColors.charcoal}`);
  });

  it("applies a new choice at once and stores it on the phone", async () => {
    const view = render(<ThemeProvider initialPreference="dark"><ThemeScope lightReady><Probe /></ThemeScope></ThemeProvider>);
    expect(textOf(view)).toContain("dark|dark|dark");
    fireEvent.press(view.getByTestId("probe"));
    expect(textOf(view)).toBe(`light|light|light|${lightColors.charcoal}`);
    await act(async () => { await Promise.resolve(); });
    await expect(AsyncStorage.getItem(deviceThemeKey)).resolves.toBe("light");
  });

  it("can still force a gated part dark while a blocker is mounted", () => {
    const tree = (blocked: boolean, base = true) => (
      <ThemeProvider initialPreference="light">
        <LightReadyGate base={base}><Probe /><Blocker active={blocked} /></LightReadyGate>
      </ThemeProvider>
    );
    const view = render(tree(false));
    expect(textOf(view)).toContain("light|light");
    view.rerender(tree(true));
    expect(textOf(view)).toContain("dark|light");
    view.rerender(tree(false));
    expect(textOf(view)).toContain("light|light");
    view.rerender(tree(false, false));
    expect(textOf(view)).toContain("dark|light");
  });
});
