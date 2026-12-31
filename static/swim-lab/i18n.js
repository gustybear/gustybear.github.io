/** Presentation-only language helpers. Model parameters and values stay unchanged. */
export function language(value = globalThis.document?.documentElement?.lang || "en") {
  return /^zh(?:-|$)/i.test(value) ? "zh" : "en";
}

export function tr(english, chinese, locale = language()) {
  return language(locale) === "zh" ? chinese : english;
}

/** Switch editions without losing the active rhythm or iframe context. */
export function languageURL(href, settings, targetLocale, inFrame = false) {
  const url = new URL(href);
  url.pathname = language(targetLocale) === "zh" ? "/swim-lab/zh/" : "/swim-lab/";
  const embedded = inFrame || url.searchParams.get("embed") === "1";
  url.search = embedded ? "?embed=1" : "";
  url.hash = new URLSearchParams(settings).toString();
  return url.href;
}
