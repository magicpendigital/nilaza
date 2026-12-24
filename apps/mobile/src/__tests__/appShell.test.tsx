import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";
import { BackHandler, Platform } from "react-native";

import App from "../../App";
import { AUTH_STORAGE_KEY } from "../auth/localAuth";
import { accountStoragePrefix } from "../auth/sessionStorage";

// Mounts the real App (signed in on this device, onboarded, English, no server) and walks it with the tabs and Android
// Back. The rows record what Back does TODAY, including places the navigation work of 24/12 means to change: when that
// work changes a row on purpose, change the row with it. Any other failure here is a broken screen or route.

/** One thing that is on this screen and on none of the others. */
const placeMarkers = {
  home: () => screen.queryByLabelText("Open chat with this question"),
  explore: () => screen.queryByText("Learn 78 cards"),
  chatList: () => screen.queryByLabelText("Search guides"),
  journal: () => screen.queryByLabelText("Search the journal"),
  me: () => screen.queryByLabelText("Test, open Who am I"),
  oracle: () => screen.queryByLabelText("Message to Oracle"),
  oracleHistory: () => screen.queryByText("Back to Oracle"),
  council: () => screen.queryByLabelText("Write your situation…"),
  councilLibrary: () => screen.queryByText("Career Fog Council"),
  guidePage: () => screen.queryByTestId("guide-info-button"),
  guideRoom: () => screen.queryByLabelText("Pour your thoughts here..."),
  tarotQuestion: () => screen.queryByLabelText("Your question"),
  tarotLibrary: () => screen.queryByLabelText(/of 78 cards learned$/),
  tarotCard: () => screen.queryByLabelText("Next card: The Magician"),
  astrology: () => screen.queryByText("NILAZA · ASTROLOGY"),
  numberMap: () => screen.queryByTestId("numerology-screen"),
  inbox: () => screen.queryByText("Nilaza reminders and updates. Private details always stay inside the app."),
  journalComposer: () => screen.queryByLabelText("Note text"),
  whoAmI: () => screen.queryByLabelText("Make my chart"),
  appearance: () => screen.queryByTestId("appearance-back")
};
type Place = keyof typeof placeMarkers;

const currentPlaces = () => (Object.keys(placeMarkers) as Place[]).filter((place) => placeMarkers[place]() !== null);

const settle = (ms = 500) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });

let backHandlers: Array<() => boolean | null | undefined> = [];
let restore: Array<() => void> = [];

/** Android asks the newest handler first and stops at the first that answers true. false: the app closes. */
async function pressAndroidBack() {
  let handled = false;
  await act(async () => { handled = [...backHandlers].reverse().some((handler) => handler() === true); });
  await settle();
  return handled;
}

const tab = (name: string) => () => fireEvent.press(screen.getByRole("tab", { name }));
const button = (name: string | RegExp) => () => fireEvent.press(screen.getByLabelText(name));
const text = (value: string) => () => fireEvent.press(screen.getByText(value));

async function openApp() {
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
  const journeys: Array<[string, Array<() => void>, Place[]]> = [
    ["Explore > Council", [tab("Explore"), text("Council")], ["council", "chatList", "home"]],
    ["Council > Sample Councils", [tab("Explore"), text("Council"), button("More options"), text("Sample Councils")],
      ["councilLibrary", "council", "chatList", "home"]],
    ["Today > Oracle", [button(/^Ask about someone/)], ["oracle", "chatList", "home"]],
    ["Journal > Oracle", [tab("Journal"), button("Ask Nilaza Oracle")], ["oracle", "chatList", "home"]],
    ["Oracle > Chat history", [button(/^Ask about someone/), button("More options"), text("Chat history")],
      ["oracleHistory", "oracle", "chatList", "home"]],
    ["Chat > guide > room", [tab("Chat"), button("Ines AI. When love is tangled"), button(/^Try asking: I want to be honest/)],
      ["guideRoom", "guidePage", "chatList", "home"]],
    ["Explore > Tarot", [tab("Explore"), text("Draw cards")], ["tarotQuestion", "explore", "home"]],
    ["Journal > Tarot", [tab("Journal"), text("Tarot")], ["tarotQuestion", "journal", "home"]],
    ["Explore > 78 cards > a card", [tab("Explore"), text("Learn 78 cards"), button("The Fool. 0")],
      ["tarotCard", "tarotLibrary", "explore", "home"]],
    ["Today > Astrology", [button(/^Your sky\./)], ["astrology", "explore", "home"]],
    ["Today > Number map", [button("Your number map. Open the Number Map")], ["numberMap", "home"]],
    ["Today > Notifications", [button("Notifications, 0 unread")], ["inbox", "home"]],
    ["Today > writing prompt", [button(/^Write about a relationship/)], ["journalComposer", "journal", "home"]],
    ["Me > Who am I", [tab("Me"), button("Test, open Who am I")], ["whoAmI", "me", "home"]],
    ["Me > Appearance", [tab("Me"), text("Appearance")], ["appearance", "me", "home"]]
  ];

  it.each(journeys)("Android Back: %s", async (_name, taps, [arrival, ...afterBack]) => {
    await openApp();
    for (const tap of taps) {
      tap();
      await settle();
    }
    expect(currentPlaces()).toEqual([arrival]);
    for (const place of afterBack) {
      expect(await pressAndroidBack()).toBe(true);
      expect(currentPlaces()).toEqual([place]);
    }
    expect(await pressAndroidBack()).toBe(false);
  });
});
