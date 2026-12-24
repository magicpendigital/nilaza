import { chatBackMode, journalBackStep, popReturn, profileBackTarget, pushReturn, signedOutBackStep, trackInFlight, type ReturnPlace, type ReturnStep } from "../backTargets";

describe("return places", () => {
  const home: ReturnPlace = { screen: "home" };
  const explore: ReturnPlace = { screen: "explore" };
  const tarot: ReturnPlace = { screen: "tarot" };
  const oracle: ReturnPlace = { screen: "chat", chatMode: "oracle", personaId: "ines" };
  const room = (personaId: string): ReturnPlace => ({ screen: "chat", chatMode: "room", personaId });
  const open = (...jumps: Array<[ReturnPlace, ReturnPlace]>) => jumps.reduce<ReturnStep[]>((steps, [from, to]) => pushReturn(steps, from, to), []);

  it("returns one place at a time, newest first, then to nothing", () => {
    const entry: ReturnPlace = { screen: "journal", journalEntryId: "entry-1" };
    const first = popReturn(open([explore, entry], [entry, room("ines")]));
    expect(first.place).toEqual(entry);
    const second = popReturn(first.rest);
    expect(second.place).toEqual(explore);
    expect(popReturn(second.rest)).toEqual({ place: undefined, rest: [] });
  });

  it("adds nothing for the page already shown or a double tap", () => {
    expect(open([oracle, { ...oracle, personaId: "other" }])).toEqual([]);
    expect(open([room("ines"), room("ines")])).toEqual([]);
    expect(open([home, oracle], [home, oracle])).toHaveLength(1);
    expect(open([room("ines"), room("noah")])).toHaveLength(1);
  });

  it("forgets an older Tarot page when another reading opens, and keeps the way out around it", () => {
    const journal: ReturnPlace = { screen: "journal" };
    expect(open([explore, tarot], [tarot, oracle], [oracle, tarot])).toEqual([{ from: explore, to: oracle }, { from: oracle, to: tarot }]);
    expect(open([explore, tarot], [tarot, journal]).map((step) => step.from)).toEqual([explore, tarot]);
  });

  it("leaves no step from a page to itself when a second reading opens from the same page", () => {
    const entry: ReturnPlace = { screen: "journal", journalEntryId: "entry-1" };
    expect(open([entry, tarot], [tarot, { screen: "journal" }], [entry, tarot])).toEqual([{ from: entry, to: tarot }]);
    expect(open([home, oracle], [oracle, tarot], [tarot, oracle], [oracle, tarot])).toEqual([{ from: home, to: oracle }, { from: oracle, to: tarot }]);
  });

  it("keeps a bounded number of places", () => {
    const jumps = Array.from({ length: 20 }, (_, index): [ReturnPlace, ReturnPlace] => [room(`g${index}`), room(`g${index + 1}`)]);
    const steps = open(...jumps);
    expect(steps).toHaveLength(8);
    expect(popReturn(steps).place).toEqual(room("g19"));
  });
});

describe("profileBackTarget", () => {
  const base = { returnSection: null } as const;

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

  it("leaves Tôi from the section another screen opened", () => {
    for (const section of ["whoReads", "premium", "appearance"] as const) {
      expect(profileBackTarget({ ...base, section, openedSection: section })).toBeNull();
    }
    expect(profileBackTarget({ ...base, section: "birth", openedSection: "premium" })).toBe("overview");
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
    for (const mode of ["detail", "oracle", "council"] as const) expect(chatBackMode(mode)).toBe("list");
    expect(chatBackMode("list")).toBeNull();
  });

  it("leaves Chat from the view another place opened, but not from the views under it", () => {
    for (const chatMode of ["room", "detail", "oracle", "council"] as const) {
      expect(chatBackMode(chatMode, { opened: { screen: "chat", chatMode } })).toBeNull();
    }
    expect(chatBackMode("room", { opened: { screen: "chat", chatMode: "detail" } })).toBe("detail");
    expect(chatBackMode("oracleHistory", { opened: { screen: "chat", chatMode: "oracle" } })).toBe("oracle");
    expect(chatBackMode("councilLibrary", { libraryOrigin: "council", opened: { screen: "chat", chatMode: "council" } })).toBe("council");
  });

  it("returns an archived chat to History, unless it was opened from another place", () => {
    const opened = { screen: "chat", chatMode: "oracle" } as const;
    expect(chatBackMode("oracle", { archivedChatId: "chat-1", opened })).toBe("oracleArchive");
    expect(chatBackMode("oracle", { archivedChatId: "chat-1", opened: { ...opened, archivedChatId: "chat-1" } })).toBeNull();
    // Another archived chat was picked from the list since; or a message was sent, so the chat is the open one again.
    expect(chatBackMode("oracle", { archivedChatId: "chat-2", opened: { ...opened, archivedChatId: "chat-1" } })).toBe("oracleArchive");
    expect(chatBackMode("oracle", { opened: { ...opened, archivedChatId: "chat-1" } })).toBeNull();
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
