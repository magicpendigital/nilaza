import { googleFailureFromError, googleSignInAvailable, requestGoogleIdToken, resetGoogleSignInForTests } from "../googleSignIn";
import type { GoogleSignInModule } from "../googleSignIn";

const statusCodes = { SIGN_IN_CANCELLED: "SIGN_IN_CANCELLED", IN_PROGRESS: "IN_PROGRESS", PLAY_SERVICES_NOT_AVAILABLE: "PLAY_SERVICES_NOT_AVAILABLE" };

function fakeModule(signIn: GoogleSignInModule["GoogleSignin"]["signIn"], calls: string[] = []): GoogleSignInModule {
  return {
    statusCodes,
    GoogleSignin: {
      configure: jest.fn(() => { calls.push("configure"); }),
      hasPlayServices: jest.fn(async () => { calls.push("hasPlayServices"); return true; }),
      signOut: jest.fn(async () => { calls.push("signOut"); return null; }),
      signIn: jest.fn(async () => { calls.push("signIn"); return signIn(); })
    }
  };
}

beforeEach(() => resetGoogleSignInForTests());

it("shows Google only on Android with a Web client ID and the native module", () => {
  const module = fakeModule(async () => ({ type: "cancelled", data: null }));
  expect(googleSignInAvailable("android", "web-client.apps.googleusercontent.com", module)).toBe(true);
  expect(googleSignInAvailable("ios", "web-client.apps.googleusercontent.com", module)).toBe(false);
  expect(googleSignInAvailable("android", " ", module)).toBe(false);
  expect(googleSignInAvailable("android", undefined, module)).toBe(false);
  expect(googleSignInAvailable("android", "web-client.apps.googleusercontent.com", null)).toBe(false);
});

it("configures once, checks Play services, forgets the last account, then opens the picker", async () => {
  const calls: string[] = [];
  const module = fakeModule(async () => ({ type: "success", data: { idToken: "id-token-fixture" } }), calls);
  await expect(requestGoogleIdToken(module, "web-client")).resolves.toEqual({ kind: "token", idToken: "id-token-fixture" });
  await requestGoogleIdToken(module, "web-client");
  expect(module.GoogleSignin.configure).toHaveBeenCalledTimes(1);
  expect(module.GoogleSignin.configure).toHaveBeenCalledWith({ webClientId: "web-client" });
  expect(module.GoogleSignin.hasPlayServices).toHaveBeenCalledWith({ showPlayServicesUpdateDialog: true });
  expect(calls.slice(0, 4)).toEqual(["configure", "hasPlayServices", "signOut", "signIn"]);
});

it("returns cancelled when the person closes the picker", async () => {
  const module = fakeModule(async () => ({ type: "cancelled", data: null }));
  await expect(requestGoogleIdToken(module, "web-client")).resolves.toEqual({ kind: "cancelled" });
});

it("treats a missing ID token as unavailable", async () => {
  const module = fakeModule(async () => ({ type: "success", data: { idToken: null } }));
  await expect(requestGoogleIdToken(module, "web-client")).resolves.toEqual({ kind: "error", reason: "unavailable" });
});

it("still opens the picker when forgetting the last account fails", async () => {
  const module = fakeModule(async () => ({ type: "success", data: { idToken: "id-token-fixture" } }));
  (module.GoogleSignin.signOut as jest.Mock).mockRejectedValueOnce(new Error("not signed in"));
  await expect(requestGoogleIdToken(module, "web-client")).resolves.toEqual({ kind: "token", idToken: "id-token-fixture" });
});

it("maps Play services, network, cancel and developer errors", async () => {
  const module = fakeModule(async () => ({ type: "cancelled", data: null }));
  (module.GoogleSignin.hasPlayServices as jest.Mock).mockRejectedValueOnce(Object.assign(new Error("missing"), { code: "PLAY_SERVICES_NOT_AVAILABLE" }));
  await expect(requestGoogleIdToken(module, "web-client")).resolves.toEqual({ kind: "error", reason: "play_services" });
  expect(googleFailureFromError({ code: "SIGN_IN_CANCELLED" }, statusCodes)).toEqual({ kind: "cancelled" });
  expect(googleFailureFromError({ code: "IN_PROGRESS" }, statusCodes)).toEqual({ kind: "cancelled" });
  expect(googleFailureFromError({ code: 7 }, statusCodes)).toEqual({ kind: "error", reason: "network" });
  expect(googleFailureFromError(new Error("Network request failed"), statusCodes)).toEqual({ kind: "error", reason: "network" });
  expect(googleFailureFromError({ code: "10" }, statusCodes)).toEqual({ kind: "error", reason: "unavailable" });
  expect(googleFailureFromError("weird", statusCodes)).toEqual({ kind: "error", reason: "unavailable" });
});
