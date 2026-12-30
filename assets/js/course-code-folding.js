// Keep source examples intact; without JavaScript every example remains visible.
(() => {
  const content = document.querySelector(".article-content, .content[data-pagefind-body]");
  if (!content || content.dataset.codeFoldingReady) return;
  content.dataset.codeFoldingReady = "true";

  const examples = [];
  content.querySelectorAll("pre > code").forEach((code) => {
    if (code.closest("details, .mermaid, .markmap")) return;
    const source = code.textContent.replace(/\r\n/g, "\n").replace(/\n$/, "");
    const lines = source ? source.split("\n").length : 0;
    if (lines < 16) return;

    // Move the existing wrapper, retaining highlighting, line anchors and copy buttons.
    const block = code.closest(".highlight") || code.parentElement;
    const details = document.createElement("details");
    details.className = "course-code-fold";
    const summary = document.createElement("summary");
    const closedLabel = document.createElement("span");
    closedLabel.className = "course-code-show";
    closedLabel.textContent = "Show example";
    const openLabel = document.createElement("span");
    openLabel.className = "course-code-hide";
    openLabel.textContent = "Hide example";
    const size = document.createElement("span");
    size.className = "course-code-size";
    size.textContent = ` · ${lines} lines`;
    summary.append(closedLabel, openLabel, size);
    block.before(details);
    details.append(summary, block);
    examples.push(details);
  });
  if (!examples.length) return;

  const toolbar = document.createElement("div");
  toolbar.className = "course-code-controls not-prose";
  const hint = document.createElement("span");
  hint.textContent = "Long examples are folded for easier reading.";
  const toggleAll = document.createElement("button");
  toggleAll.type = "button";
  toolbar.append(hint, toggleAll);
  const title = content.querySelector("h1");
  if (title) title.after(toolbar);
  else content.prepend(toolbar);

  const updateButton = () => {
    toggleAll.textContent = examples.every((example) => example.open)
      ? "Collapse all examples"
      : "Expand all examples";
  };
  toggleAll.addEventListener("click", () => {
    const open = examples.some((example) => !example.open);
    examples.forEach((example) => (example.open = open));
    updateButton();
  });
  examples.forEach((example) => example.addEventListener("toggle", updateButton));
  updateButton();

  // A direct link to a highlighted line must reveal its containing example.
  const revealAnchor = () => {
    if (!location.hash) return;
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    const example = target?.closest("details.course-code-fold");
    if (example) {
      example.open = true;
      target.scrollIntoView();
    }
  };
  revealAnchor();
  window.addEventListener("hashchange", revealAnchor);

  // Print the complete examples, then restore the reader's individual choices.
  let printState;
  const expandForPrint = () => {
    if (printState) return;
    printState = examples.map((example) => example.open);
    examples.forEach((example) => (example.open = true));
  };
  const restoreAfterPrint = () => {
    if (!printState) return;
    examples.forEach((example, index) => (example.open = printState[index]));
    printState = undefined;
    updateButton();
  };
  window.addEventListener("beforeprint", expandForPrint);
  window.addEventListener("afterprint", restoreAfterPrint);
  const printMedia = window.matchMedia("print");
  printMedia.addEventListener("change", (event) => {
    if (event.matches) expandForPrint();
    else restoreAfterPrint();
  });
  if (printMedia.matches) expandForPrint();
})();
