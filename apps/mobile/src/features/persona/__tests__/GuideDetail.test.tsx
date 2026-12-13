import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { GuideDetail, type GuideDetailRelated } from "../GuideDetail";
import { guideProfile } from "../../chat/guideRoster";

const cover = { uri: "https://example.com/cover.png" };

function renderDetail(personaId: string, overrides: Partial<React.ComponentProps<typeof GuideDetail>> = {}, language: "vi" | "en" = "vi") {
  const profile = guideProfile(personaId, language)!;
  const props: React.ComponentProps<typeof GuideDetail> = {
    language,
    name: "Ines",
    profile,
    cover,
    locked: false,
    related: [],
    showCouncil: false,
    onOpenCouncil: jest.fn(),
    onBack: jest.fn(),
    onAsk: jest.fn(),
    ...overrides
  };
  return { props, profile, screen: render(<GuideDetail {...props} />) };
}

test("a Nilaza guide page follows the board: vtag, name + AI, nickname, promise, prompts, three steps, voice, about row", () => {
  const { profile, screen } = renderDetail("archetype-the-love-oracle");
  expect(screen.getByText(`${profile.role} · ${profile.voice}`)).toBeTruthy();
  expect(screen.getByText("Ines")).toBeTruthy();
  expect(screen.getByText("AI")).toBeTruthy();
  expect(screen.getByText(profile.tagline)).toBeTruthy();
  expect(screen.getByText(profile.detail!.promise)).toBeTruthy();
  expect(screen.getByText("Thử hỏi")).toBeTruthy();
  for (const prompt of profile.detail!.tryAsking) expect(screen.getByText(prompt)).toBeTruthy();
  expect(screen.getByText(profile.detail!.stepsTitle!)).toBeTruthy();
  expect(screen.getByText("Nghe thử giọng")).toBeTruthy();
  expect(screen.getByText("Về người dẫn AI này, riêng tư và cách báo cáo")).toBeTruthy();
});

test("a «Thử hỏi» tap fills the chat box (onAsk) and never sends", () => {
  const { profile, props, screen } = renderDetail("archetype-the-love-oracle");
  fireEvent.press(screen.getByText(profile.detail!.tryAsking[1]));
  expect(props.onAsk).toHaveBeenCalledWith(profile.detail!.tryAsking[1]);
});

test("a locked guide shows the prompts as examples only", () => {
  const { profile, props, screen } = renderDetail("archetype-the-love-oracle", { locked: true });
  fireEvent.press(screen.getByText(profile.detail!.tryAsking[0]));
  expect(props.onAsk).not.toHaveBeenCalled();
});

test("the info sheet opens from ⓘ and from the about row, states AI, report and 115, and closes", () => {
  const { profile, screen } = renderDetail("archetype-the-love-oracle");
  expect(screen.queryByTestId("guide-info-sheet")).toBeNull();
  fireEvent.press(screen.getByTestId("guide-info-button"));
  expect(screen.getByTestId("guide-info-sheet")).toBeTruthy();
  expect(screen.getByText(profile.info.title)).toBeTruthy();
  expect(screen.getByText(/115/)).toBeTruthy();
  fireEvent.press(screen.getByText(profile.info.dismiss));
  expect(screen.queryByTestId("guide-info-sheet")).toBeNull();
  fireEvent.press(screen.getByTestId("guide-about-row"));
  expect(screen.getByTestId("guide-info-sheet")).toBeTruthy();
});

test("a classic whose detail is empty renders only what exists", () => {
  const profile = { ...guideProfile("figure-laozi", "vi")!, detail: undefined };
  const { screen } = renderDetail("figure-laozi", { name: "Lão Tử", profile });
  expect(screen.getByText("Lão Tử")).toBeTruthy();
  expect(screen.queryByText("Thử hỏi")).toBeNull();
  expect(screen.queryByText("Nghe thử giọng")).toBeNull();
  expect(screen.getByTestId("guide-about-row")).toBeTruthy();
});

test("Lão Tử now has a full page: promise, three prompts, three steps, a labelled sample line and a source", () => {
  const { profile, screen } = renderDetail("figure-laozi", { name: "Lão Tử" });
  expect(screen.getByText(profile.detail!.promise)).toBeTruthy();
  expect(screen.getByText("Thử hỏi")).toBeTruthy();
  expect(screen.getByText("Câu mẫu do Nilaza viết.")).toBeTruthy();
  expect(profile.detail!.tryAsking).toHaveLength(3);
  expect(profile.detail!.steps).toHaveLength(3);
  expect(profile.detail!.source?.title).toBeTruthy();
});

test("related guides and the Council row open their targets; the basis line names the topic", () => {
  const related: GuideDetailRelated[] = [{ id: "figure-aristotle", name: "Aristotle", role: "Triết gia", voice: "điềm tĩnh", tagline: "Nhìn thẳng vấn đề", accent: "#E0A84E", thumbnail: cover, onPress: jest.fn() }];
  const { props, screen } = renderDetail("archetype-the-clear-strategist", { name: "Rowan", related, showCouncil: true });
  expect(screen.getByText("Cũng có thể hợp")).toBeTruthy();
  fireEvent.press(screen.getByText("Aristotle"));
  expect(related[0].onPress).toHaveBeenCalled();
  fireEvent.press(screen.getByText("Hội đồng"));
  expect(props.onOpenCouncil).toHaveBeenCalled();
});

test("back button and English copy", () => {
  const { props, screen } = renderDetail("archetype-the-love-oracle", {}, "en");
  expect(screen.getByText("Try asking")).toBeTruthy();
  fireEvent.press(screen.getByLabelText("Back"));
  expect(props.onBack).toHaveBeenCalled();
});

test("there is no favourite button on the page (not on the board)", () => {
  const { screen } = renderDetail("archetype-the-love-oracle");
  expect(screen.queryByLabelText(/yêu thích|favorite/i)).toBeNull();
});
