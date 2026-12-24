import { ReactNode, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleProp, View, ViewStyle } from "react-native";

/**
 * Keeps a chat room's composer above the keyboard. Android 15+ draws edge to edge and no longer resizes the window for
 * the keyboard, so Android pads like iOS. KeyboardAvoidingView only knows its place inside its parent while the keyboard
 * is reported in screen terms, so on Android the room's distance from the top of the app (status bar, banners) is
 * measured and passed as the offset. Where the window still resizes, the overlap is zero and nothing is added.
 */
export function ChatKeyboardView({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const host = useRef<View>(null);
  const [top, setTop] = useState(0);
  if (Platform.OS !== "android") {
    return <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={style}>{children}</KeyboardAvoidingView>;
  }
  return (
    <View
      ref={host}
      collapsable={false}
      onLayout={() => host.current?.measure?.((_x, _y, _width, _height, _pageX, pageY) => { if (Number.isFinite(pageY)) setTop(pageY); })}
      style={{ alignSelf: "stretch", flex: 1, minHeight: 0 }}
    >
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={top} style={style}>{children}</KeyboardAvoidingView>
    </View>
  );
}
