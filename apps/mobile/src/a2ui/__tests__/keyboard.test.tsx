import { render } from "@testing-library/react-native";
import { KeyboardAvoidingView, Platform, Text } from "react-native";

import { ChatKeyboardView } from "../keyboard";

const os = Platform.OS;
afterEach(() => { Platform.OS = os; });

it("pads for the keyboard on Android too (edge to edge no longer resizes the window)", () => {
  Platform.OS = "android";
  const view = render(<ChatKeyboardView><Text>composer</Text></ChatKeyboardView>);
  expect(view.UNSAFE_getByType(KeyboardAvoidingView).props.behavior).toBe("padding");
});

it("leaves iOS as it was", () => {
  Platform.OS = "ios";
  const view = render(<ChatKeyboardView><Text>composer</Text></ChatKeyboardView>);
  expect(view.UNSAFE_getByType(KeyboardAvoidingView).props).toMatchObject({ behavior: "padding" });
  expect(view.UNSAFE_getByType(KeyboardAvoidingView).props.keyboardVerticalOffset).toBeUndefined();
});
