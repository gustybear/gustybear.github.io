// Opens a course-specific Gemini tutor. No chat requests or questions are collected here.
(() => {
  function initializeCourseAssistants() {
    document.querySelectorAll("[data-course-ai]").forEach((assistant) => {
      if (assistant.dataset.courseAiReady) return;
      assistant.dataset.courseAiReady = "true";

      const launcher = assistant.querySelector("[data-course-ai-open]");
      const dialog = assistant.querySelector("[data-course-ai-dialog]");
      const close = assistant.querySelector("[data-course-ai-close]");

      // The inline Gemini link remains usable without JavaScript or native dialog support.
      if (!launcher || !dialog || !close || typeof dialog.showModal !== "function") return;
      launcher.hidden = false;

      launcher.addEventListener("click", () => {
        if (dialog.open) return;
        dialog.showModal();
        launcher.setAttribute("aria-expanded", "true");
        close.focus();
      });

      close.addEventListener("click", () => dialog.close());

      // Native dialogs contain keyboard focus and handle Escape. Restore the launcher on close.
      dialog.addEventListener("close", () => {
        launcher.setAttribute("aria-expanded", "false");
        launcher.focus({ preventScroll: true });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeCourseAssistants, { once: true });
  } else {
    initializeCourseAssistants();
  }
})();
