// Grant funding summaries use literal dollar signs rather than math delimiters.
document.addEventListener("DOMContentLoaded", () => {
  window.renderMathInElement(document.body, {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "$", right: "$", display: false },
      { left: "\\(", right: "\\)", display: false },
      { left: "\\[", right: "\\]", display: true },
    ],
    ignoredClasses: ["no-math"],
    throwOnError: false,
  });
});
