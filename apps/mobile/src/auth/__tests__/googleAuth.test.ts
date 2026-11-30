import { signInWithGoogleAccount } from "../googleAuth";
import { resetGoogleSignInForTests } from "../googleSignIn";
import type { GoogleSignInModule } from "../googleSignIn";
import { signInWithSupabaseGoogle } from "../supabaseAuth";

jest.mock("../googleSignInModule", () => ({ loadGoogleSignInModule: () => null }));
jest.mock("../supabaseAuth", () => ({ signInWithSupabaseGoogle: jest.fn() }));
jest.mock("../../runtimeConfig", () => ({ isSupabaseAuthConfigured: true, googleWebClientId: undefined }));

const supabaseGoogle = signInWithSupabaseGoogle as jest.Mock;
const statusCodes = { SIGN_IN_CANCELLED: "SIGN_IN_CANCELLED", IN_PROGRESS: "IN_PROGRESS", PLAY_SERVICES_NOT_AVAILABLE: "PLAY_SERVICES_NOT_AVAILABLE" };

function moduleReturning(response: Awaited<ReturnType<GoogleSignInModule["GoogleSignin"]["signIn"]>>): GoogleSignInModule {
  return {
    statusCodes,
    GoogleSignin: {
      configure: jest.fn(),
      hasPlayServices: jest.fn(async () => true),
      signOut: jest.fn(async () => null),
      signIn: jest.fn(async () => response)
    }
  };
}

const signedIn = { version: 2, status: "signed_in", user: { id: "G", name: "Luna", email: "g@example.test", provider: "google" } };

beforeEach(() => { resetGoogleSignInForTests(); supabaseGoogle.mockReset(); });

it("is unavailable without the native module or Web client ID", async () => {
  await expect(signInWithGoogleAccount()).resolves.toEqual({ status: "error", reason: "unavailable" });
  await expect(signInWithGoogleAccount(moduleReturning({ type: "cancelled", data: null }), undefined)).resolves.toEqual({ status: "error", reason: "unavailable" });
});

it("hands the ID token to Supabase and returns the signed-in account", async () => {
  supabaseGoogle.mockResolvedValueOnce({ authState: signedIn });
  await expect(signInWithGoogleAccount(moduleReturning({ type: "success", data: { idToken: "id-token-fixture" } }), "web-client"))
    .resolves.toEqual({ status: "signed_in", authState: signedIn });
  expect(supabaseGoogle).toHaveBeenCalledWith("id-token-fixture");
});

it("returns cancelled without calling Supabase", async () => {
  await expect(signInWithGoogleAccount(moduleReturning({ type: "cancelled", data: null }), "web-client")).resolves.toEqual({ status: "cancelled" });
  expect(supabaseGoogle).not.toHaveBeenCalled();
});

it("maps Supabase failures to network or unavailable and never throws", async () => {
  const module = moduleReturning({ type: "success", data: { idToken: "id-token-fixture" } });
  supabaseGoogle.mockRejectedValueOnce(new Error("Network request failed"));
  await expect(signInWithGoogleAccount(module, "web-client")).resolves.toEqual({ status: "error", reason: "network" });
  supabaseGoogle.mockRejectedValueOnce(new Error("Provider is not enabled"));
  await expect(signInWithGoogleAccount(module, "web-client")).resolves.toEqual({ status: "error", reason: "unavailable" });
  supabaseGoogle.mockResolvedValueOnce(null);
  await expect(signInWithGoogleAccount(module, "web-client")).resolves.toEqual({ status: "error", reason: "unavailable" });
});
