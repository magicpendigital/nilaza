import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";

import {
  THEME_ATTRIBUTE,
  THEME_READY_ATTRIBUTE,
  THEME_STORAGE_KEY,
  applyThemeChoice,
  choiceForKey,
  parseThemeChoice,
  prePaintScript,
  readThemeChoice,
  resolveTheme,
  themeChoices,
  themeColors,
  writeThemeChoice
} from "../src/lib/themePreference.ts";

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => { data.set(key, String(value)); },
    removeItem: (key) => { data.delete(key); }
  };
}
const blockedStorage = {
  getItem() { throw new Error("blocked"); },
  setItem() { throw new Error("blocked"); },
  removeItem() { throw new Error("blocked"); }
};
function fakeRoot() {
  const attributes = new Map();
  return {
    attributes,
    setAttribute: (name, value) => { attributes.set(name, value); },
    removeAttribute: (name) => { attributes.delete(name); }
  };
}

test("order is Sáng, Tối, Theo thiết bị", () => {
  assert.deepEqual([...themeChoices], ["light", "dark", "system"]);
});

test("unknown stored values mean follow the device", () => {
  for (const value of [null, undefined, "", "system", "LIGHT", "sepia", "<script>", 1, {}]) {
    assert.equal(parseThemeChoice(value), "system");
  }
  assert.equal(parseThemeChoice("light"), "light");
  assert.equal(parseThemeChoice("dark"), "dark");
});

test("read returns the stored choice and ignores junk", () => {
  assert.equal(readThemeChoice(memoryStorage()), "system");
  assert.equal(readThemeChoice(memoryStorage({ [THEME_STORAGE_KEY]: "light" })), "light");
  assert.equal(readThemeChoice(memoryStorage({ [THEME_STORAGE_KEY]: "dark" })), "dark");
  assert.equal(readThemeChoice(memoryStorage({ [THEME_STORAGE_KEY]: "purple" })), "system");
});

test("write stores light and dark, and removes the key for the device option", () => {
  const storage = memoryStorage();
  assert.equal(writeThemeChoice("light", storage), true);
  assert.equal(storage.data.get(THEME_STORAGE_KEY), "light");
  assert.equal(writeThemeChoice("dark", storage), true);
  assert.equal(storage.data.get(THEME_STORAGE_KEY), "dark");
  assert.equal(writeThemeChoice("system", storage), true);
  assert.equal(storage.data.has(THEME_STORAGE_KEY), false);
  assert.equal(writeThemeChoice("purple", storage), true);
  assert.equal(storage.data.has(THEME_STORAGE_KEY), false);
});

test("blocked or missing storage never throws", () => {
  assert.equal(readThemeChoice(blockedStorage), "system");
  assert.equal(writeThemeChoice("light", blockedStorage), false);
  assert.equal(writeThemeChoice("system", blockedStorage), false);
  assert.equal(readThemeChoice(undefined), "system");
  assert.equal(writeThemeChoice("dark", undefined), false);
});

test("resolve follows the device only for the device option", () => {
  assert.equal(resolveTheme("system", true), "light");
  assert.equal(resolveTheme("system", false), "dark");
  assert.equal(resolveTheme("light", false), "light");
  assert.equal(resolveTheme("dark", true), "dark");
});

test("apply sets the attribute for an explicit choice and removes it for the device option", () => {
  const root = fakeRoot();
  applyThemeChoice("light", root);
  assert.equal(root.attributes.get(THEME_ATTRIBUTE), "light");
  applyThemeChoice("dark", root);
  assert.equal(root.attributes.get(THEME_ATTRIBUTE), "dark");
  applyThemeChoice("system", root);
  assert.equal(root.attributes.has(THEME_ATTRIBUTE), false);
});

test("arrow keys move through the three options and wrap", () => {
  assert.equal(choiceForKey("light", "ArrowRight"), "dark");
  assert.equal(choiceForKey("dark", "ArrowDown"), "system");
  assert.equal(choiceForKey("system", "ArrowRight"), "light");
  assert.equal(choiceForKey("light", "ArrowLeft"), "system");
  assert.equal(choiceForKey("system", "ArrowUp"), "dark");
  assert.equal(choiceForKey("dark", "Home"), "light");
  assert.equal(choiceForKey("dark", "End"), "system");
  assert.equal(choiceForKey("dark", "Tab"), null);
  assert.equal(choiceForKey("dark", "a"), null);
});

function runPrePaint(localStorage) {
  const root = fakeRoot();
  const metas = [fakeRoot(), fakeRoot()];
  const context = { document: { documentElement: root, querySelectorAll: () => metas } };
  if (localStorage) context.localStorage = localStorage;
  vm.runInNewContext(prePaintScript, context);
  return { root, metas };
}

test("pre-paint script applies a stored choice and the browser bar colour", () => {
  for (const theme of ["light", "dark"]) {
    const { root, metas } = runPrePaint(memoryStorage({ [THEME_STORAGE_KEY]: theme }));
    assert.equal(root.attributes.get(THEME_ATTRIBUTE), theme);
    assert.equal(root.attributes.has(THEME_READY_ATTRIBUTE), true);
    for (const meta of metas) assert.equal(meta.attributes.get("content"), themeColors[theme]);
  }
});

test("pre-paint script leaves the device in charge without a valid stored choice", () => {
  for (const storage of [memoryStorage(), memoryStorage({ [THEME_STORAGE_KEY]: "purple" }), blockedStorage, null]) {
    const { root, metas } = runPrePaint(storage);
    assert.equal(root.attributes.has(THEME_ATTRIBUTE), false);
    assert.equal(root.attributes.has(THEME_READY_ATTRIBUTE), true);
    for (const meta of metas) assert.equal(meta.attributes.has("content"), false);
  }
});

test("pre-paint script stays tiny", () => {
  assert.ok(prePaintScript.length < 600, `pre-paint script is ${prePaintScript.length} characters`);
});
