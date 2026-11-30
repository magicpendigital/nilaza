import { NativeModules, Platform, TurboModuleRegistry } from "react-native";
import type { GoogleSignInModule } from "./googleSignIn";

const NATIVE_NAME = "RNGoogleSignin";

function nativeModulePresent(): boolean {
  try {
    if (TurboModuleRegistry.get(NATIVE_NAME)) return true;
  } catch {
    // Older runtimes without the registry fall back to the bridge lookup below.
  }
  return Boolean(NativeModules[NATIVE_NAME]);
}

// Android only (iOS comes later). Expo Go and builds made before the library was added have no native
// module; requiring the library there would throw at import, so the button is simply not shown.
export function loadGoogleSignInModule(): GoogleSignInModule | null {
  if (Platform.OS !== "android" || !nativeModulePresent()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const loaded = require("@react-native-google-signin/google-signin") as Partial<GoogleSignInModule>;
    return loaded.GoogleSignin && loaded.statusCodes
      ? { GoogleSignin: loaded.GoogleSignin, statusCodes: loaded.statusCodes }
      : null;
  } catch {
    return null;
  }
}
