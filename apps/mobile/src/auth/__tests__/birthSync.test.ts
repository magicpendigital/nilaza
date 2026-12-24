import { birthSignature } from "../birthSync";

it("is empty when there is nothing to upload", () => {
  expect(birthSignature({})).toBe("");
  expect(birthSignature({ birthDate: " ", birthTime: "08:00", birthTimeKnown: false })).toBe("");
});

it("changes only when the person's birth details change", () => {
  const first = birthSignature({ birthDate: "1995-02-01", birthTime: "08:00", birthTimeKnown: true, birthPlace: "Huế" });
  expect(birthSignature({ birthDate: "1995-02-01 ", birthTime: "08:00", birthPlace: "Huế" })).toBe(first);
  expect(birthSignature({ birthDate: "1995-02-02", birthTime: "08:00", birthPlace: "Huế" })).not.toBe(first);
});
