import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import * as Notifications from "expo-notifications";
import React from "react";
import { BackHandler, Platform } from "react-native";

import { calculateChart } from "../../../../packages/astrology-core/calculator.mjs";
import App from "../../App";
import { SubflowTopBar } from "../a2ui";
import { AUTH_STORAGE_KEY } from "../auth/localAuth";
import { accountStoragePrefix } from "../auth/sessionStorage";
import { astrologyStorageKey, freshAstrologyData } from "../features/astrology/persistence";

jest.mock("expo-notifications", () => ({
  ...jest.requireActual("expo-notifications"),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: () => undefined }))
}));
jest.mock("../features/bookQuote/bookQuoteService", () => ({
  ...jest.requireActual("../features/bookQuote/bookQuoteService"),
  loadBookQuoteOfDay: async () => ({
    status: "fresh",
    quote: {
      dateKey: "2026-12-24", book: "dao-duc-kinh", personaId: "book-harmony-guide",
      bookTitle: { vi: "Đạo Đức Kinh", en: "Tao Te Ching" },
      source: { original: "Đạo Đức Kinh", englishBase: "test", vietnamese: "test" },
      item: {
        id: "ddk-009", ref: { vi: "Chương 9", en: "Chapter 9" }, quote: { vi: "Dừng đúng lúc.", en: "Stop in time." },
        gloss: { vi: "Biết dừng.", en: "Knowing when to stop." }, question: { vi: "Dừng việc gì?", en: "What could you stop?" }
      }
    }
  })
}));

// Mounts the real App (signed in on this device, onboarded, English, no server) and walks it with the tabs, Android Back
// and the arrows on screen. A failure here is a broken screen, a broken route, or Back landing somewhere else.

/** One thing that is on this screen and on none of the others. */
const profilePage = (title: string) => () => (screen.UNSAFE_queryAllByType(SubflowTopBar).some((bar) => bar.props.title === title) ? title : null);
const astrologyReport = () => (screen.queryByText("NILAZA · ASTROLOGY") ? screen.queryByText(/^Chat with /) : null);
const sky = () => screen.queryByText("The Moon's next 7 days");
const placeMarkers = {
  home: () => screen.queryByLabelText("Open chat with this question"),
  explore: () => screen.queryByText("Learn 78 cards"),
  chatList: () => screen.queryByLabelText("Search guides"),
  journal: () => screen.queryByLabelText("Search the journal"),
  me: () => screen.queryByLabelText("Test, open Who am I"),
  oracle: () => screen.queryByLabelText("Message to Oracle"),
  oracleHistory: () => screen.queryByText("Back to Oracle"),
  oracleArchive: () => screen.queryByText(/^When History goes over 20 chats/),
  council: () => screen.queryByLabelText(/^(Write your situation|Ask the council more)…$/),
  councilLibrary: () => screen.queryByText("A Council is a few guides looking at one thing from different sides."),
  councilPreview: () => screen.queryByText("How the Council works"),
  guidePage: () => screen.queryByTestId("guide-info-button"),
  guideRoom: () => screen.queryByLabelText("Pour your thoughts here..."),
  tarotQuestion: () => screen.queryByLabelText("Your question"),
  tarotLibrary: () => screen.queryByLabelText(/of 78 cards learned$/),
  tarotCard: () => screen.queryByLabelText("Next card: The Magician"),
  astrology: () => (sky() || astrologyReport() ? null : screen.queryByText("NILAZA · ASTROLOGY")),
  astrologyReport,
  sky,
  numberMap: () => (screen.queryByTestId("numerology-meta") ? null : screen.queryByTestId("numerology-screen")),
  numberMapResult: () => screen.queryByTestId("numerology-meta"),
  bookQuote: () => screen.queryByTestId("book-quote-screen"),
  inbox: () => screen.queryByText("Nilaza reminders and updates. Private details always stay inside the app."),
  journalComposer: () => screen.queryByLabelText("Note text"),
  journalEntry: () => screen.queryByText("Private note"),
  tarotStart: () => screen.queryByText("Learn Tarot first"),
  tarotResult: () => screen.queryByText("Ask further"),
  whoAmI: profilePage("Who am I"),
  twoSystems: profilePage("Two systems, one you"),
  myNotifications: profilePage("Notifications"),
  whoReads: profilePage("Who can read what you tell Nilaza"),
  appearance: () => screen.queryByTestId("appearance-back")
};
type Place = keyof typeof placeMarkers;

const currentPlaces = () => (Object.keys(placeMarkers) as Place[]).filter((place) => placeMarkers[place]() !== null);

const settle = (ms = 500) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });

let backHandlers: Array<() => boolean | null | undefined> = [];
let restore: Array<() => void> = [];

/** The back arrow on screen, or false where the page has none (the tabs). */
async function pressArrow() {
  const subpage = screen.UNSAFE_queryAllByType(SubflowTopBar)[0];
  const arrow = screen.queryAllByLabelText(/^(Back|← Back)$/)[0] ?? screen.queryByText("← Back");
  if (!subpage && !arrow) return false;
  await act(async () => { if (subpage) subpage.props.onLeft(); else fireEvent.press(arrow!); });
  await settle();
  return true;
}

/** Android asks the newest handler first and stops at the first that answers true. false: the app closes. */
async function pressAndroidBack() {
  let handled = false;
  await act(async () => { handled = [...backHandlers].reverse().some((handler) => handler() === true); });
  await settle();
  return handled;
}

const tab = (name: string) => () => fireEvent.press(screen.getByRole("tab", { name }));
const button = (name: string | RegExp) => () => fireEvent.press(screen.getByLabelText(name));
const text = (value: string | RegExp) => () => fireEvent.press(screen.getByText(value));
/** Android Back as a step on the way, in a list of taps. */
const back = () => { act(() => { [...backHandlers].reverse().some((handler) => handler() === true); }); };

type Seed = Record<string, unknown>;
const store = (seed: Seed) => AsyncStorage.multiSet(
  Object.entries(seed).map(([key, value]): [string, string] => [`${accountStoragePrefix("local-test")}${key.replace(/^nilaza\./, "")}`, JSON.stringify(value)])
);

async function openApp(seed: Seed = {}) {
  await store(seed);
  render(<App />);
  await settle(2000);
  expect(currentPlaces()).toEqual(["home"]);
}

beforeEach(async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 24, 9) });
  backHandlers = [];
  const platform = jest.replaceProperty(Platform, "OS", "android");
  const backHandler = jest.spyOn(BackHandler, "addEventListener").mockImplementation((_event, handler) => {
    backHandlers.push(handler);
    return { remove: () => { backHandlers = backHandlers.filter((item) => item !== handler); } };
  });
  restore = [() => platform.restore(), () => backHandler.mockRestore()];
  await AsyncStorage.clear();
  await AsyncStorage.multiSet([
    [AUTH_STORAGE_KEY, JSON.stringify({
      version: 2, status: "signed_in", user: { id: "local-test", name: "Test", email: "test@example.com", provider: "email" }
    })],
    [`${accountStoragePrefix("local-test")}profile`, JSON.stringify({
      onboarded: true, nickname: "Test", language: "en", goals: ["love"], tone: "gentle", currentStreak: 0, lastActivityDate: ""
    })]
  ]);
});

afterEach(() => {
  restore.forEach((undo) => undo());
  jest.useRealTimers();
});

/** The guide Explore suggests; its row comes first under «Talk with a guide». */
const firstGuide = () => fireEvent.press(screen.getAllByText(/./).filter((node) => node.props.numberOfLines === 1 && node.props.style?.fontSize === 15)[0]);

const at = "2026-12-23T08:00:00.000Z";
const chartInput = {
  revision: 1, date: "2000-01-01", time: "12:00", precision: "exact" as const,
  place: { id: "fixture", source: "test", confirmed: true as const, latitude: 21, longitude: 105, timezone: "Asia/Ho_Chi_Minh" }
};
const reportQuestion = "What would you like to try?";
const seeds = {
  report: {
    "nilaza.birthProfile": { birthDate: "2000-01-01", birthTime: "12:00", birthTimeUnknown: false, birthPlace: "Fixture", consentVersion: "test" },
    "nilaza.numerology.report.v1": {
      schemaVersion: 1, numbersHash: "fixture", createdAt: at, language: "en", promptVersion: "test",
      sections: [{ id: "questions", title: "Questions", body: "Three questions.", blockIds: [] }],
      questions: [reportQuestion, reportQuestion, reportQuestion]
    }
  },
  birth: { "nilaza.birthProfile": { birthDate: "2000-01-01", birthTime: "12:00", birthTimeUnknown: false, birthPlace: "Fixture", consentVersion: "test" } },
  chart: { [astrologyStorageKey]: { ...freshAstrologyData(), nextRevision: 2, reports: [{ id: "chart-1", createdAt: at, placeName: "Fixture", input: chartInput, chart: calculateChart(chartInput) }] } },
  oracle: (...kinds: string[]) => ({
    "nilaza.oracleTurns": [
      { id: "turn-user", role: "user", text: "I want to understand us", createdAt: at },
      {
        id: "turn-oracle", role: "oracle", text: "Here is a thought.", createdAt: at, intent: "reflect",
        actionCards: kinds.map((kind) => ({ id: kind, kind, label: { en: kind, vi: kind }, detail: { en: kind, vi: kind }, icon: "sparkles-outline", target: "oracle", enabled: true })),
        handoffContext: { sourceType: "oracle", sourceId: "turn-user", userMessage: "I want to understand us", safeSummary: "Wants to understand a relationship", suggestedPersonaSlug: "the-love-oracle" }
      }
    ]
  }),
  tarotEntry: {
    "nilaza.journal": [{
      id: "entry-tarot", sourceType: "tarot", sourceId: "reading-1", title: "My saved reading", summary: "A calm start", createdAt: at,
      sourceSnapshot: { type: "tarot_reading", readingId: "reading-1", deckId: "rose-mirror", spread: "daily-one", topic: "self", question: "", cards: [{ cardId: "major-00-fool", orientation: "upright", spread: "daily-one" }], synthesis: { en: "A calm start", vi: "Khởi đầu" }, language: "en" }
    }]
  },
  chatEntry: {
    "nilaza.messages": [
      { id: "message-1", personaId: "archetype-the-love-oracle", role: "user", text: "Hello", createdAt: at },
      { id: "message-2", personaId: "archetype-the-love-oracle", role: "guide", text: "Hello to you", createdAt: at }
    ],
    "nilaza.journal": [{ id: "entry-chat", sourceType: "chat", sourceId: "message-2", title: "A line from Ines", summary: "Hello to you", createdAt: at, sourceSnapshot: { type: "chat_message", personaId: "archetype-the-love-oracle" } }]
  },
  archivedChats: {
    "nilaza.oracleHistory.v1": {
      version: 1, purged: 0, settings: { hideTitles: false, reminderSeen: true, historySeen: true, librarySeen: true },
      conversations: [{ id: "chat-a", archivedAt: at }, { id: "chat-b", archivedAt: at }]
    },
    "nilaza.oracleHistory.v1.chat.chat-a": [{ id: "a1", role: "user", text: "First old chat", createdAt: at }, { id: "a2", role: "oracle", text: "First answer", createdAt: at }],
    "nilaza.oracleHistory.v1.chat.chat-b": [{ id: "b1", role: "user", text: "Second old chat", createdAt: at }, { id: "b2", role: "oracle", text: "Second answer", createdAt: at }],
    "nilaza.journal": [{ id: "entry-oracle", sourceType: "chat", sourceId: "a2", title: "A line from Oracle", summary: "First answer", createdAt: at, sourceSnapshot: { type: "oracle_turn" } }]
  },
  notice: (targetRoute: string) => ({
    "nilaza.inAppNotifications": [{ id: "notice-1", type: "daily_reflection", title: { en: "A notice", vi: "Tin" }, body: { en: "Body", vi: "Nội dung" }, channel: "in_app", status: "read", targetRoute, createdAt: at }]
  }),
  council: {
    "nilaza.aiCouncilSessions.v2": [{
      id: "council-1", createdAt: at, updatedAt: at, followUps: [], guestPersonaIds: [], templateId: "career-fog", title: "A choice", guideCount: 3, turnCount: 2,
      turns: [
        { id: "c1", role: "user", text: "Should I move?" },
        { id: "c2", role: "guide", text: "Look at what you would miss.", personaId: "archetype-the-love-oracle", kind: "opening" }
      ]
    }]
  }
};

describe("App shell", () => {
  it("opens each main tab, and Back from a tab returns to Today", async () => {
    await openApp();
    for (const [name, place] of [["Explore", "explore"], ["Chat", "chatList"], ["Journal", "journal"], ["Me", "me"], ["Today", "home"]] as const) {
      tab(name)();
      await settle();
      expect(currentPlaces()).toEqual([place]);
      expect(await pressAndroidBack()).toBe(place !== "home");
      expect(currentPlaces()).toEqual(["home"]);
    }
  });

  /** Taps from Today, then the screens in order: where the taps end, then after each Back until Back closes the app. */
  const journeys: Array<[string, Array<() => void>, Place[], Seed?]> = [
    ["Explore > Council", [tab("Explore"), text("Council")], ["council", "explore", "home"]],
    ["Council > Sample Councils", [tab("Explore"), text("Council"), button("More options"), text("Sample Councils")],
      ["councilLibrary", "council", "explore", "home"]],
    ["Council > a guide's chat", [tab("Explore"), text("Council"), button("Chat with this guide")], ["guideRoom", "council", "explore", "home"], seeds.council],
    ["Oracle > Sample Councils > Council", [tab("Me"), button("Ask Nilaza Oracle"), button("Browse sample Councils"), text("Career Fog Council"), text("Open the Council room")],
      ["council", "councilPreview", "councilLibrary", "oracle", "me", "home"], seeds.oracle("open_council")],
    ["Guide page > Council", [tab("Chat"), button("Aristotle AI. When you need direction"), text("Council")], ["council", "guidePage", "chatList", "home"]],
    ["Oracle > Who can read", [button(/^Ask about someone/), button("About the AI & limits"), text("Who can read what you tell Nilaza")], ["whoReads", "oracle", "home"]],
    ["Explore > guides, See all", [tab("Explore"), text("See all")], ["chatList", "explore", "home"]],
    ["Explore > a guide", [tab("Explore"), firstGuide], ["guidePage", "explore", "home"]],
    ["Explore > a guide > room", [tab("Explore"), firstGuide, () => fireEvent.press(screen.getAllByLabelText(/^Try asking: /)[0])], ["guideRoom", "guidePage", "explore", "home"]],
    ["Today > Oracle", [button(/^Ask about someone/)], ["oracle", "home"]],
    ["Today > Ask", [button("Open chat with this question")], ["oracle", "home"]],
    ["Journal > Oracle", [tab("Journal"), button("Ask Nilaza Oracle")], ["oracle", "journal", "home"]],
    ["Me > Oracle", [tab("Me"), button("Ask Nilaza Oracle")], ["oracle", "me", "home"]],
    ["Oracle > Chat history", [button(/^Ask about someone/), button("More options"), text("Chat history")],
      ["oracleHistory", "oracle", "home"]],
    ["Oracle > ask a guide", [tab("Me"), button("Ask Nilaza Oracle"), button(/^Ask .*, an AI guide/)], ["guideRoom", "oracle", "me", "home"], seeds.oracle("ask_guide")],
    ["Oracle > guide list > a guide", [tab("Me"), button("Ask Nilaza Oracle"), button(/^See the guide list/), button(/^Ines AI\. /)],
      ["guidePage", "chatList", "oracle", "me", "home"], seeds.oracle("browse_guides")],
    ["Oracle > Council", [tab("Me"), button("Ask Nilaza Oracle"), button(/^Council «/)], ["council", "oracle", "me", "home"], seeds.oracle("open_council")],
    ["Oracle > Astrology", [tab("Me"), button("Ask Nilaza Oracle"), button(/^Open Astrology/)], ["astrology", "oracle", "me", "home"], seeds.oracle("cast_astrology")],
    ["Chat > guide > room", [tab("Chat"), button("Ines AI. When love is tangled"), button(/^Try asking: I want to be honest/)],
      ["guideRoom", "guidePage", "chatList", "home"]],
    ["Explore > Tarot", [tab("Explore"), text("Draw cards")], ["tarotQuestion", "explore", "home"]],
    ["Journal > Tarot", [tab("Journal"), text("Tarot")], ["tarotQuestion", "journal", "home"]],
    ["Explore > 78 cards > a card", [tab("Explore"), text("Learn 78 cards"), button("The Fool. 0")],
      ["tarotCard", "tarotLibrary", "explore", "home"]],
    ["Journal entry > Tarot > Ask further", [tab("Journal"), text("My saved reading"), text("Reopen source"), text("Ask further")],
      ["guideRoom", "tarotResult", "journalEntry", "journal", "home"], seeds.tarotEntry],
    ["Tarot > Write in Journal", [tab("Journal"), text("My saved reading"), text("Reopen source"), text("Write in Journal")],
      ["journalComposer", "journal", "tarotResult", "journalEntry", "journal", "home"], seeds.tarotEntry],
    ["Journal entry > Tarot > Write in Journal > the entry > Tarot again",
      [tab("Journal"), text("My saved reading"), text("Reopen source"), text("Write in Journal"), back, text("My saved reading"), text("Reopen source")],
      ["tarotResult", "journalEntry", "journal", "home"], seeds.tarotEntry],
    ["Journal entry > its archived Oracle chat", [tab("Journal"), text("A line from Oracle"), text("Reopen source")],
      ["oracle", "journalEntry", "journal", "home"], seeds.archivedChats],
    ["Journal entry > its archived Oracle chat > another archived chat",
      [tab("Journal"), text("A line from Oracle"), text("Reopen source"), button("More options"), text("Chat history"),
        text("View archived conversations (2)"), text("Second old chat")],
      ["oracle", "oracleArchive", "oracleHistory", "oracle", "journalEntry", "journal", "home"], seeds.archivedChats],
    ["Journal entry > its chat", [tab("Journal"), text("A line from Ines"), text("Reopen source")],
      ["guideRoom", "journalEntry", "journal", "home"], seeds.chatEntry],
    ["Today > Astrology", [button(/^Your sky\./)], ["astrology", "home"]],
    ["Explore > Astrology", [tab("Explore"), text("Your sky")], ["astrology", "explore", "home"]],
    ["Explore > Today's sky > Write in Journal", [tab("Explore"), button(/^Today's sky/), text("Write in Journal")],
      ["journalComposer", "journal", "sky", "explore", "home"]],
    ["Who am I > a saved chart > its guide", [tab("Me"), button("Test, open Who am I"), button(/^View Chart/), text(/^Chat with /)],
      ["guideRoom", "astrologyReport", "astrology", "whoAmI", "me", "home"], seeds.chart],
    ["Today > Number map", [button("Your number map. Open the Number Map")], ["numberMap", "home"]],
    ["Number map > Write in Journal", [button(/^Your number map/), () => fireEvent.press(screen.getByTestId("numerology-write-journal"))],
      ["journalComposer", "journal", "numberMapResult", "home"], seeds.birth],
    ["Who am I > Number map", [tab("Me"), button("Test, open Who am I"), button("View number map")], ["numberMap", "whoAmI", "me", "home"], seeds.birth],
    ["Two systems > Make my chart", [tab("Me"), button("Test, open Who am I"), text("Two systems, one you"), () => fireEvent.press(screen.getAllByText("Make my chart")[0])],
      ["astrology", "twoSystems", "whoAmI", "me", "home"], seeds.birth],
    ["Explore > Book quote > its guide", [tab("Explore"), button(/^Words of the ancients/), text(/^Ask .* more$/)],
      ["guideRoom", "bookQuote", "explore", "home"]],
    ["Today > Notifications", [button("Notifications, 0 unread")], ["inbox", "home"]],
    ["Notifications > Oracle", [button(/^Notifications, /), button("Open content: A notice")], ["oracle", "inbox", "home"], seeds.notice("chat")],
    ["Notifications > Journal", [button(/^Notifications, /), button("Open content: A notice")], ["journal", "inbox", "home"], seeds.notice("journal")],
    ["Notifications > Tarot", [button(/^Notifications, /), button("Open content: A notice")], ["tarotStart", "inbox", "home"], seeds.notice("tarot")],
    ["Notifications > Astrology", [button(/^Notifications, /), button("Open content: A notice")], ["astrology", "inbox", "home"], seeds.notice("astrology")],
    ["Today > writing prompt", [button(/^Write about a relationship/)], ["journalComposer", "home"]],
    ["Today > report question > Write in Journal", [() => fireEvent.press(screen.getByTestId("home-number-map-write"))],
      ["journalComposer", "home"], seeds.report],
    ["Today > writing prompt, then the Journal tab", [button(/^Write about a relationship/), tab("Journal")], ["journalComposer", "journal", "home"]],
    ["Me > Who am I", [tab("Me"), button("Test, open Who am I")], ["whoAmI", "me", "home"]],
    ["Who am I > Make my chart", [tab("Me"), button("Test, open Who am I"), button("Make my chart")], ["astrology", "whoAmI", "me", "home"]],
    ["Me > Other notifications > Open Notifications", [tab("Me"), text("Other notifications"), text("Open Notifications")],
      ["inbox", "myNotifications", "me", "home"]],
    ["Today > theme notice > Appearance", [() => fireEvent.press(screen.getByTestId("theme-notice-try"))], ["appearance", "home"]],
    ["Me > Appearance", [tab("Me"), text("Appearance")], ["appearance", "me", "home"]]
  ];

  describe.each([["Android Back", false], ["the arrow on screen", true]])("%s", (_way, useArrow) => {
    it.each(journeys.map(([name, taps, places, seed]) => ({ name, taps, places, seed })))("$name", async ({ taps, places: [arrival, ...afterBack], seed }) => {
      await openApp(seed);
      for (const tap of taps) {
        tap();
        await settle();
      }
      expect(currentPlaces()).toEqual([arrival]);
      const path: Place[][] = []; // [] where Back closed the app
      for (const _place of afterBack) {
        const handled = (useArrow && await pressArrow()) || await pressAndroidBack();
        path.push(handled ? currentPlaces() : []);
      }
      expect(path).toEqual(afterBack.map((place) => [place]));
      expect(await pressAndroidBack()).toBe(false);
    });
  });

  it("returns to the same guide's page after another guide was opened from the Council", async () => {
    await openApp(seeds.council);
    for (const tap of [tab("Chat"), button("Aristotle AI. When you need direction"), text("Council"), button("Chat with this guide")]) {
      tap();
      await settle();
    }
    expect(currentPlaces()).toEqual(["guideRoom"]);
    await pressAndroidBack();
    await pressAndroidBack();
    expect(currentPlaces()).toEqual(["guidePage"]);
    expect(screen.queryByText("Chat with Aristotle")).not.toBeNull();
  });

  it("names the buttons and the text box of an open journal entry in the app language", async () => {
    await openApp(seeds.tarotEntry);
    for (const tap of [tab("Journal"), text("My saved reading")]) {
      tap();
      await settle();
    }
    expect(screen.getByLabelText("Back")).toBeTruthy();
    expect(screen.getByLabelText("Delete this entry")).toBeTruthy();
    expect(screen.getByLabelText("Private note").props.multiline).toBe(true);
  });

  it("keeps a note written from Today on the Journal, and the next one closes back to the Journal", async () => {
    await openApp();
    for (const tap of [button(/^Write about a relationship/), () => fireEvent.changeText(screen.getByLabelText("Note text"), "A quiet line"), text("Save to journal")]) {
      tap();
      await settle(1000);
    }
    expect(currentPlaces()).toEqual(["journal"]);
    text("Write a few lines")();
    await settle();
    expect(currentPlaces()).toEqual(["journalComposer"]);
    for (const place of ["journal", "home"]) {
      expect(await pressAndroidBack()).toBe(true);
      expect(currentPlaces()).toEqual([place]);
    }
  });

  it("forgets the way back when a tab is pressed", async () => {
    await openApp(seeds.birth);
    for (const tap of [button(/^Your number map/), () => fireEvent.press(screen.getByTestId("numerology-write-journal")), tab("Journal")]) {
      tap();
      await settle();
    }
    expect(currentPlaces()).toEqual(["journalComposer"]);
    for (const place of ["journal", "home"]) {
      expect(await pressAndroidBack()).toBe(true);
      expect(currentPlaces()).toEqual([place]);
    }
    expect(await pressAndroidBack()).toBe(false);
  });

  it("forgets the way back when the person signs out", async () => {
    await openApp(seeds.notice("profile"));
    for (const tap of [button(/^Notifications, /), button("Open content: A notice")]) {
      tap();
      await settle();
    }
    expect(currentPlaces()).toEqual(["me"]);
    text("Sign out")();
    await settle(2000);
    expect(currentPlaces()).toEqual([]);
    expect(await pressAndroidBack()).toBe(false);
  });

  it("names the back arrow of a Me page in the app's language", async () => {
    await openApp();
    for (const tap of [tab("Me"), text("Other notifications")]) {
      tap();
      await settle();
    }
    expect(screen.getByLabelText("Back")).toBeTruthy();
    expect(screen.queryByLabelText("Quay lại")).toBeNull();
  });

  it.each([
    ["chat", "oracle"], ["journal", "journal"], ["profile", "me"], ["tarot", "tarotStart"], ["astrology", "astrology"]
  ] as const)("a push that opens %s returns to the page it interrupted", async (targetRoute, arrival) => {
    await openApp();
    const [tapPush] = jest.mocked(Notifications.addNotificationResponseReceivedListener).mock.lastCall!;
    for (const tap of [tab("Explore"), text("Your numbers")]) {
      tap();
      await settle();
    }
    await act(async () => tapPush({ notification: { request: { content: { data: { targetRoute } } } } } as unknown as Notifications.NotificationResponse));
    await settle();
    expect(currentPlaces()).toEqual([arrival]);
    for (const place of ["numberMap", "explore", "home"]) {
      expect(await pressAndroidBack()).toBe(true);
      expect(currentPlaces()).toEqual([place]);
    }
  });
});
