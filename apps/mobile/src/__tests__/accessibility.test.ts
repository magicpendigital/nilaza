import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import * as ts from "typescript";

// Reads the screens as code, so a new button without a spoken name or with a small target fails here even when no
// other test draws that screen. Preview pages (*Preview.tsx) never ship.
const root = join(__dirname, "../..");
const MINIMUM = 48;

/** Style of a target that stays smaller on purpose, with the reason. */
const SMALLER_ON_PURPOSE: Record<string, string> = {
  notificationIconAction: "34 wide, 6 apart: 40 wide until the buttons are spaced out (needs an approved design)"
};

type Props = Record<string, ts.Expression | true>;
type Style = Record<string, number>;
type Touchable = { at: string; name: string; props: Props; hasText: boolean; style: Style; styleNames: string[]; slop: Style; clip?: Style };

function screenFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return /^__/.test(entry.name) ? [] : screenFiles(path);
    return /\.tsx$/.test(entry.name) && !/(Preview|\.test|testSupport)\.tsx$/.test(entry.name) ? [path] : [];
  });
}

const each = (node: ts.Node, visit: (child: ts.Node) => void): void => {
  visit(node);
  ts.forEachChild(node, (child) => each(child, visit));
};

function read(path: string) {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const at = (node: ts.Node) => `${relative(root, path)}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`;
  const objects: Record<string, ts.ObjectLiteralExpression> = {};
  each(source, (node) => {
    if ((ts.isPropertyAssignment(node) || ts.isVariableDeclaration(node)) && node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
      objects[node.name.getText(source)] = node.initializer;
    }
  });

  const numberIn = (node: ts.Expression): number | undefined => {
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (ts.isPrefixUnaryExpression(node) && ts.isNumericLiteral(node.operand)) return -Number(node.operand.text);
    return /(^|\.)minimumTouchTarget$/.test(node.getText(source)) ? MINIMUM : undefined;
  };
  const numbers = (object: ts.ObjectLiteralExpression): Style => {
    const found: Style = {};
    for (const property of object.properties) {
      const value = ts.isPropertyAssignment(property) ? numberIn(property.initializer) : undefined;
      if (value !== undefined) found[property.name!.getText(source)] = value;
    }
    return found;
  };
  const bare = (value: ts.Expression | true | undefined): ts.Expression | undefined =>
    value && value !== true ? (ts.isJsxExpression(value) ? value.expression : value) : undefined;
  /** Numbers of the styles that always apply; `active && styles.x` is left out. */
  const styleOf = (value: ts.Expression | undefined, names: string[] = []): Style => {
    if (!value) return {};
    if (ts.isArrowFunction(value) && !ts.isBlock(value.body)) return styleOf(value.body, names);
    if (ts.isParenthesizedExpression(value)) return styleOf(value.expression, names);
    if (ts.isArrayLiteralExpression(value)) return Object.assign({}, ...value.elements.map((element) => styleOf(element, names)));
    if (ts.isObjectLiteralExpression(value)) return numbers(value);
    if (!ts.isPropertyAccessExpression(value)) return {};
    names.push(value.name.text);
    return objects[value.name.text] ? numbers(objects[value.name.text]) : {};
  };
  const slopOf = (value: ts.Expression | undefined): Style => {
    if (!value) return {};
    const all = numberIn(value);
    if (all !== undefined) return { top: all, bottom: all, left: all, right: all };
    if (ts.isObjectLiteralExpression(value)) return numbers(value);
    return ts.isIdentifier(value) && objects[value.text] ? numbers(objects[value.text]) : {};
  };
  const propsOf = (node: ts.JsxOpeningLikeElement): Props => Object.fromEntries(node.attributes.properties
    .filter(ts.isJsxAttribute).map((attribute) => [attribute.name.getText(source), attribute.initializer ?? true]));

  const touchables: Touchable[] = [];
  const inputs: { at: string; props: Props }[] = [];
  const frozen: string[] = [];
  const oneLanguage: string[] = [];
  each(source, (node) => {
    // sendLabel = "Gửi" as a default, or accessibilityLabel="Đóng": the same words in both app languages.
    if (ts.isBindingElement(node) && /Label$/.test(node.name.getText(source)) && node.initializer && ts.isStringLiteral(node.initializer) && node.initializer.text) oneLanguage.push(at(node));
    if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return;
    const props = propsOf(node);
    const tag = node.tagName.getText(source);
    const label = bare(props.accessibilityLabel);
    if (label && ts.isStringLiteral(label) && label.text !== "Nilaza") oneLanguage.push(at(node));
    if (props.allowFontScaling && bare(props.allowFontScaling)?.getText(source) === "false") frozen.push(at(node));
    if (tag === "TextInput") inputs.push({ at: at(node), props });
    if (!/^(Pressable|AnimatedPressable|Touchable\w+)$/.test(tag)) return;
    const element = ts.isJsxOpeningElement(node) ? node.parent : node;
    let hasText = false;
    each(element, (child) => {
      if ((ts.isJsxOpeningElement(child) || ts.isJsxSelfClosingElement(child)) && /Text$/.test(child.tagName.getText(source))) hasText = true;
      // {children} or {body}: words drawn by the caller or built just above.
      if (ts.isJsxExpression(child) && child.expression && /^(children|body)$/.test(child.expression.getText(source))) hasText = true;
    });
    const styleNames: string[] = [];
    const style = styleOf(bare(props.style), styleNames);
    let clip: Style | undefined;
    for (let parent: ts.Node | undefined = element.parent; parent && !clip; parent = parent.parent) {
      if (!ts.isJsxElement(parent) || !/ScrollView$/.test(parent.openingElement.tagName.getText(source))) continue;
      const scroll = propsOf(parent.openingElement);
      if (!scroll.horizontal) break;
      clip = styleOf(bare(scroll.contentContainerStyle));
      const rail = parent.children.find(ts.isJsxElement);
      if (rail) clip = { ...clip, ...styleOf(bare(propsOf(rail.openingElement).style)) };
    }
    touchables.push({ at: at(node), name: tag, props, hasText, style, styleNames, slop: slopOf(bare(props.hitSlop)), clip });
  });
  return { touchables, inputs, frozen, oneLanguage };
}

const files = [join(root, "App.tsx"), ...screenFiles(join(root, "src"))].map(read);
const touchables = files.flatMap((file) => file.touchables);
const inputs = files.flatMap((file) => file.inputs);

describe("accessibility of every screen", () => {
  it("reads the real screens", () => {
    expect(touchables.length).toBeGreaterThan(400);
    expect(inputs.length).toBeGreaterThan(20);
  });

  it("gives everything that can be pressed a role", () => {
    expect(touchables.filter(({ props }) => !props.accessibilityRole && !props.role).map(({ at }) => at)).toEqual([]);
  });

  it("gives everything that can be pressed a name: words inside, or a spoken label", () => {
    expect(touchables.filter(({ props, hasText }) => !hasText && !props.accessibilityLabel).map(({ at }) => at)).toEqual([]);
  });

  it("gives every text box a spoken label", () => {
    expect(inputs.filter(({ props }) => !props.accessibilityLabel).map(({ at }) => at)).toEqual([]);
  });

  it("never fixes a spoken label in one language", () => {
    expect(files.flatMap((file) => file.oneLanguage)).toEqual([]);
  });

  it("keeps every target with a set size at 48 or more, counting the press area around it", () => {
    const small = touchables.flatMap(({ at, style, styleNames, slop }) => {
      if (styleNames.some((name) => SMALLER_ON_PURPOSE[name])) return [];
      const height = style.minHeight ?? style.height;
      const width = style.height !== undefined ? style.width : undefined;
      return [
        ...(height !== undefined && height + (slop.top ?? 0) + (slop.bottom ?? 0) < MINIMUM ? [`${at} height ${height}`] : []),
        ...(width !== undefined && width + (slop.left ?? 0) + (slop.right ?? 0) < MINIMUM ? [`${at} width ${width}`] : [])
      ];
    });
    expect(small).toEqual([]);
  });

  it("leaves room for the press area inside a sideways row, which clips presses at its edge", () => {
    const clipped = touchables.filter(({ clip, slop }) => clip && (
      (slop.top ?? 0) > (clip.paddingTop ?? clip.paddingVertical ?? clip.padding ?? 0)
      || (slop.bottom ?? 0) > (clip.paddingBottom ?? clip.paddingVertical ?? clip.padding ?? 0)));
    expect(clipped.map(({ at }) => at)).toEqual([]);
  });

  it("never stops text from growing with the phone's text size", () => {
    expect(files.flatMap((file) => file.frozen)).toEqual([]);
  });
});
