import { chatBackMode, journalBackStep, profileBackTarget, signedOutBackStep, trackInFlight } from "../backTargets";

describe("profileBackTarget", () => {
  const base = { returnSection: null, canReturnToChat: false } as const;

  it("leaves the overview to the app and returns subpages to it", () => {
    expect(profileBackTarget({ ...base, section: "overview" })).toBeNull();
    for (const section of ["appearance", "identity", "birth", "privacy", "premium", "account", "deleteAccount", "whoReads", "whoAmI"] as const) {
      expect(profileBackTarget({ ...base, section })).toBe("overview");
    }
  });

  it("returns pages opened from Tôi là ai to where they were opened", () => {
    expect(profileBackTarget({ ...base, section: "twoSystems" })).toBe("whoAmI");
    expect(profileBackTarget({ ...base, section: "birth", returnSection: "whoAmI" })).toBe("whoAmI");
    expect(profileBackTarget({ ...base, section: "premium", returnSection: "twoSystems" })).toBe("twoSystems");
    expect(profileBackTarget({ ...base, section: "whoAmI", returnSection: "twoSystems" })).toBe("overview");
  });

  it("returns «Ai đọc được» to the chat room that opened it", () => {
    expect(profileBackTarget({ ...base, section: "whoReads", canReturnToChat: true })).toBe("chat");
  });
});

describe("journalBackStep", () => {
  it("closes the composer, then an open entry, and leaves the list to the app", () => {
    expect(journalBackStep({ composing: true, saving: false, entryOpen: true })).toBe("closeComposer");
    expect(journalBackStep({ composing: false, saving: false, entryOpen: true })).toBe("closeEntry");
    expect(journalBackStep({ composing: false, saving: false, entryOpen: false })).toBeNull();
  });

  it("keeps the composer while a note is being saved", () => {
    expect(journalBackStep({ composing: true, saving: true, entryOpen: false })).toBe("wait");
  });
});

describe("chatBackMode", () => {
  it("matches the header arrows", () => {
    expect(chatBackMode("room")).toBe("detail");
    for (const mode of ["detail", "oracle", "council", "councilHub"] as const) expect(chatBackMode(mode)).toBe("list");
    expect(chatBackMode("list")).toBeNull();
  });
});

describe("signedOutBackStep", () => {
  it("goes to the previous auth step and leaves the app only from welcome", () => {
    expect(signedOutBackStep({ view: "forgot-password", requestInFlight: false })).toBe("sign-in");
    expect(signedOutBackStep({ view: "sign-in", requestInFlight: false })).toBe("welcome");
    expect(signedOutBackStep({ view: "sign-up", requestInFlight: false })).toBe("welcome");
    expect(signedOutBackStep({ view: "welcome", requestInFlight: true })).toBe("exit");
  });

  it("keeps the form while a request is running", () => {
    expect(signedOutBackStep({ view: "sign-up", requestInFlight: true })).toBe("wait");
  });

  it("counts a request until it settles, also when it fails", async () => {
    const counter = { current: 0 };
    let fail: (error: Error) => void = () => undefined;
    const request = trackInFlight(counter, () => new Promise<void>((_, reject) => { fail = reject; }));
    const pending = request();
    expect(counter.current).toBe(1);
    fail(new Error("offline"));
    await expect(pending).rejects.toThrow("offline");
    expect(counter.current).toBe(0);
  });
});
