import { textStyles } from "../../theme";

it("is the approved scale of eight styles, none under 12 and none with a second weight", () => {
  expect(Object.values(textStyles).map(({ fontSize, lineHeight }) => `${fontSize}/${lineHeight}`)).toEqual(["32/40", "24/31", "20/26", "20/28", "16/24", "14/20", "13/19", "12/17"]);
  for (const style of Object.values(textStyles)) expect(style).not.toHaveProperty("fontWeight");
});
