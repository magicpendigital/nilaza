import { defineConfig } from "astro/config";

// The light theme applies in two cases: the visitor chose it (<html data-theme="light">), or the visitor
// follows the device and the device asks for light (no data-theme attribute). src/styles/theme-light.css is
// written once for the first case; this plugin appends the same rules for the second case, so the two can
// never drift apart and visitors without JavaScript still follow their device.
const chosenLight = 'html[data-theme="light"]';
const followsDevice = "html:not([data-theme])";
export function withDeviceLightCopy(css) {
  if (!css.includes(chosenLight)) throw new Error("theme-light.css: no html[data-theme=\"light\"] rule found");
  return `${css}\n@media (prefers-color-scheme: light) {\n${css.split(chosenLight).join(followsDevice)}\n}\n`;
}
const themeLightPlugin = {
  name: "nilaza-theme-light",
  enforce: "pre",
  transform(code, id) {
    if (id.split("?")[0].replace(/\\/g, "/").endsWith("/src/styles/theme-light.css")) return { code: withDeviceLightCopy(code), map: null };
  }
};

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || "https://nilaza.magicpendigital.com",
  output: "static",
  trailingSlash: "never",
  // Loopback IPv4 also supports USB adb reverse for physical Android QA.
  server: { host: "127.0.0.1" },
  build: { format: "directory" },
  // iPhone 7 Plus runs iOS 15. Keep the optimizer from replacing classic
  // breakpoints with media-query range syntax (supported only in Safari 16.4+).
  vite: {
    plugins: [themeLightPlugin],
    build: {
      target: ["safari15", "ios15"],
      cssTarget: ["safari15", "ios15"]
    }
  }
});
