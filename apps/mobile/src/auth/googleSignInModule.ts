import type { GoogleSignInModule } from "./googleSignIn";

// Web (and any non-native bundle): no Google sign-in, and the native library stays out of the bundle.
// The native build resolves googleSignInModule.native.ts instead.
export function loadGoogleSignInModule(): GoogleSignInModule | null {
  return null;
}
