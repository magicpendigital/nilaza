import { Platform } from "react-native";

import { googleWebClientId, isSupabaseAuthConfigured } from "../runtimeConfig";
import { LocalAuthState } from "../types";
import { GoogleFailureReason, GoogleSignInModule, googleSignInAvailable, isNetworkError, requestGoogleIdToken } from "./googleSignIn";
import { loadGoogleSignInModule } from "./googleSignInModule";
import { signInWithSupabaseGoogle } from "./supabaseAuth";

export type GoogleAccountResult =
  | { status: "signed_in"; authState: LocalAuthState & { status: "signed_in" } }
  | { status: "cancelled" }
  | { status: "error"; reason: GoogleFailureReason };

const googleModule = loadGoogleSignInModule();

/** True only on an Android build that has the native module, a Web client ID and Supabase auth. */
export const googleSignInEnabled =
  isSupabaseAuthConfigured && googleSignInAvailable(Platform.OS, googleWebClientId, googleModule);

/** Picker → ID token → Supabase session. Never throws: AuthFlow shows the reason under the Google button. */
export async function signInWithGoogleAccount(
  module: GoogleSignInModule | null = googleModule,
  webClientId: string | undefined = googleWebClientId,
): Promise<GoogleAccountResult> {
  if (!module || !webClientId) return { status: "error", reason: "unavailable" };
  const token = await requestGoogleIdToken(module, webClientId);
  if (token.kind === "cancelled") return { status: "cancelled" };
  if (token.kind === "error") return { status: "error", reason: token.reason };
  try {
    const result = await signInWithSupabaseGoogle(token.idToken);
    const authState = result?.authState;
    if (authState?.status === "signed_in") return { status: "signed_in", authState };
    return { status: "error", reason: "unavailable" };
  } catch (error) {
    return { status: "error", reason: isNetworkError(error) ? "network" : "unavailable" };
  }
}
