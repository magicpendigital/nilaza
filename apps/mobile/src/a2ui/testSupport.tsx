// Used by the tests of this folder only.
import type { ReactElement, ReactNode } from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import { ThemeProvider } from "../themeContext";

export const inTheme = (theme: "dark" | "light", element: ReactElement) => render(element as never, {
  wrapper: ({ children }: { children: ReactNode }) => <ThemeProvider initialPreference={theme}>{children}</ThemeProvider>
});

export const styleOf = (node: { props: { style?: unknown } }) => (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<string, any>;

type Json = { type: string; props: Record<string, any>; children: (Json | string)[] | null };

/**
 * When text wraps, its box grows and a large corner radius cuts into the first and last letters. The deepest cut on the
 * line nearest the corner, against the side padding. A box that draws nothing (quiet button) has no corner to see.
 */
function cornersCutText(style: Record<string, any>): boolean {
  const drawn = style.backgroundColor || style.overflow === "hidden" || (style.borderWidth && style.borderColor !== "transparent");
  const r = drawn ? style.borderRadius ?? 0 : 0;
  const top = Math.min(r, style.paddingVertical ?? style.padding ?? 0);
  return r - Math.sqrt(r * r - (r - top) ** 2) > (style.paddingHorizontal ?? style.padding ?? 0);
}

/**
 * Everything that would cut or freeze text when the phone uses large text: line limits, scale caps, fixed heights,
 * corners that reach the letters, and words in a row that can neither shrink nor move to the next line.
 */
export function textLimits(tree: unknown): string[] {
  const found: string[] = [];
  const holdsText = (node: Json | string): boolean => typeof node === "string" || node.type === "Text" || (node.children ?? []).some(holdsText);
  const visit = (node: Json | string | null) => {
    if (!node || typeof node === "string") return;
    const style = StyleSheet.flatten(node.props.style) ?? {};
    if (node.type === "Text") {
      for (const key of ["numberOfLines", "maxFontSizeMultiplier"]) if (node.props[key]) found.push(key);
      if (node.props.allowFontScaling === false) found.push("allowFontScaling");
    }
    if (holdsText(node) && cornersCutText(style)) found.push(`radius ${style.borderRadius}`);
    if (style.flexDirection === "row" && style.flexWrap !== "wrap") {
      for (const child of node.children ?? []) {
        if (typeof child === "string" || !holdsText(child)) continue;
        const own = StyleSheet.flatten(child.props.style) ?? {};
        if (!own.flex && !own.flexShrink) found.push("row child cannot shrink");
      }
    }
    if (typeof style.height === "number" && holdsText(node)) found.push(`height ${style.height}`);
    node.children?.forEach(visit);
  };
  (Array.isArray(tree) ? tree : [tree]).forEach(visit);
  return found;
}
