// Jest only, for App.tsx. Metro bundles image folders through `require.context`, which Jest does not have, so an App
// mounted in a test gets an empty context (images resolve to undefined). The app itself never loads this file.
const babelJest = require("babel-jest").default;

const emptyContext = "((..._args) => Object.assign(() => undefined, { keys: () => [] }))(";
const withEmptyContexts = (source) => source.replace(/\brequire\.context\(/g, () => emptyContext);

module.exports = {
  createTransformer(options) {
    const transformer = babelJest.createTransformer(options);
    return {
      ...transformer,
      process: (source, file, jestOptions) => transformer.process(withEmptyContexts(source), file, jestOptions),
      getCacheKey: (source, file, jestOptions) => transformer.getCacheKey(withEmptyContexts(source), file, jestOptions)
    };
  }
};
