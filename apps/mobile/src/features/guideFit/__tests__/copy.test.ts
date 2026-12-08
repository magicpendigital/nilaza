import fs from "fs";
import path from "path";
import { guideFitCopy } from "../copy";
import { GUIDE_FIT_MESSAGE_COUNT } from "../gates";

const repoRoot = path.resolve(__dirname, "../../../../../..");

describe("guide-fit copy", () => {
  it("matches docs/design/guide-recommender/copy-drafts.json (run scripts/gen-guide-fit-copy.mjs when this fails)", () => {
    const drafts = JSON.parse(fs.readFileSync(path.join(repoRoot, "docs/design/guide-recommender/copy-drafts.json"), "utf8"));
    const expected = Object.fromEntries(drafts.items.map((item: { id: string; vi: string; en: string }) => [item.id, { vi: item.vi, en: item.en }]));
    expect(guideFitCopy).toEqual(expected);
  });

  it("has a Vietnamese and an English line for every id", () => {
    for (const [id, line] of Object.entries(guideFitCopy)) {
      expect(`${id}:${line.vi.trim().length > 0}`).toBe(`${id}:true`);
      expect(`${id}:${line.en.trim().length > 0}`).toBe(`${id}:true`);
    }
  });

  it("reads as many messages as the server does", () => {
    const server = fs.readFileSync(path.join(repoRoot, "supabase/functions/_shared/guide-fit.ts"), "utf8");
    const match = /export const GUIDE_FIT_MESSAGE_COUNT = (\d+);/.exec(server);
    expect(Number(match?.[1])).toBe(GUIDE_FIT_MESSAGE_COUNT);
  });
});
