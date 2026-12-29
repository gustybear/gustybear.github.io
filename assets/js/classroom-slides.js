// Site adapter for the native Hugo Blox Reveal module. Configuration accepts
// the module's snake_case options; the runtime and math assets stay on this site.
import * as params from "@params";

function camelCaseKeys(value) {
  if (Array.isArray(value)) return value.map(camelCaseKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [
        key.replace(/[-_]([a-z])/g, (_, letter) => letter.toUpperCase()),
        camelCaseKeys(child),
      ]),
    );
  }
  return value;
}

const options = camelCaseKeys(params.slides?.reveal_options || {});
// Mermaid and third-party menus are not loaded by this self-hosted adapter.
// Use native Reveal overview (Esc), search (Ctrl/Cmd+Shift+F), and speaker notes (S).
delete options.menuEnabled;
Reveal.initialize({
  width: 1280,
  height: 720,
  margin: 0.07,
  minScale: 0.2,
  maxScale: 1.5,
  controls: true,
  progress: true,
  slideNumber: "c/t",
  hash: true,
  history: true,
  keyboard: true,
  center: false,
  transition: "none",
  scrollActivationWidth: 0,
  ...options,
  katex: { ...(options.katex || {}), local: params.katexURL },
  plugins: [RevealMarkdown, RevealSearch, RevealNotes, RevealMath.KaTeX, RevealZoom],
}).then(() => {
  document.body.dataset.slidesReady = "true";
});
