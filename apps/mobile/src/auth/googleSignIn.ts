// Native Google sign-in on Android (Owner decision 29/11/2026). The app only asks Google for an ID
// token and hands it to Supabase; it never stores Google tokens or sees the Google password.

/** The parts of @react-native-google-signin/google-signin (legacy GoogleSignin API, v16) the app uses. */
export type GoogleSignInModule = {
  GoogleSignin: {
    configure(options: { webClientId: string }): void;
    hasPlayServices(options?: { showPlayServicesUpdateDialog?: boolean }): Promise<boolean>;
    signIn(): Promise<{ type: "success"; data: { idToken: string | null } } | { type: "cancelled"; data: null }>;
    signOut(): Promise<null>;
  };
  statusCodes: {
    SIGN_IN_CANCELLED: string;
    IN_PROGRESS: string;
    PLAY_SERVICES_NOT_AVAILABLE: string;
  };
};

export type GoogleFailureReason = "network" | "play_services" | "unavailable";

export type GoogleIdTokenResult =
  | { kind: "token"; idToken: string }
  | { kind: "cancelled" }
  | { kind: "error"; reason: GoogleFailureReason };

/** What AuthFlow needs to show after a Google attempt. */
export type GoogleSignInOutcome =
  | { status: "signed_in" }
  | { status: "cancelled" }
  | { status: "error"; reason: GoogleFailureReason };

// Google Play services status codes on Android (CommonStatusCodes).
const ANDROID_NETWORK_ERROR = "7";

/** The button shows only where sign-in can work: Android, a configured Web client ID and the native module. */
export function googleSignInAvailable(os: string, webClientId: string | undefined, module: GoogleSignInModule | null): boolean {
  return os === "android" && Boolean(webClientId?.trim()) && module !== null;
}

function codeOf(error: unknown): string | undefined {
  if (!error || typeof error !== "object" || !("code" in error)) return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" || typeof code === "number" ? String(code) : undefined;
}

export function googleFailureFromError(error: unknown, statusCodes: GoogleSignInModule["statusCodes"]): GoogleIdTokenResult {
  const code = codeOf(error);
  if (code === statusCodes.SIGN_IN_CANCELLED || code === statusCodes.IN_PROGRESS) return { kind: "cancelled" };
  if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) return { kind: "error", reason: "play_services" };
  if (code === ANDROID_NETWORK_ERROR || isNetworkError(error)) return { kind: "error", reason: "network" };
  // DEVELOPER_ERROR (wrong SHA-1 or client ID) and anything unknown share one message.
  return { kind: "error", reason: "unavailable" };
}

export function isNetworkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  return ["network request failed", "failed to fetch", "networkrequestfailed", "timed out", "network error"].some((part) => message.includes(part));
}

let configuredClientId: string | null = null;

/** Opens Google's own account picker and returns an ID token. */
export async function requestGoogleIdToken(module: GoogleSignInModule, webClientId: string): Promise<GoogleIdTokenResult> {
  const { GoogleSignin, statusCodes } = module;
  try {
    if (configuredClientId !== webClientId) {
      GoogleSignin.configure({ webClientId });
      configuredClientId = webClientId;
    }
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // Forget the last Google choice so the picker always asks which account (shared phones, account switch).
    await GoogleSignin.signOut().catch(() => null);
    const response = await GoogleSignin.signIn();
    if (response.type === "cancelled") return { kind: "cancelled" };
    const idToken = response.data.idToken;
    // No ID token means the Web client ID is not the one the Android client belongs to.
    if (!idToken) return { kind: "error", reason: "unavailable" };
    return { kind: "token", idToken };
  } catch (error) {
    return googleFailureFromError(error, statusCodes);
  }
}

/** For tests: the next request configures the module again. */
export function resetGoogleSignInForTests() {
  configuredClientId = null;
}
