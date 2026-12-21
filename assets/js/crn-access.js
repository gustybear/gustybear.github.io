// A per-semester reveal prompt. Each page load starts with all CRNs hidden.
(() => {
  function initializeCrnAccess() {
    document.querySelectorAll(".crn-access").forEach((gate) => {
      if (gate.dataset.crnReady) return;
      gate.dataset.crnReady = "true";

      const form = gate.querySelector("[data-crn-form]");
      const input = form.querySelector('input[type="password"]');
      const submit = form.querySelector('button[type="submit"]');
      const instructions = gate.querySelector("[data-crn-instructions]");
      const status = gate.querySelector("[data-crn-status]");
      const results = gate.querySelector("[data-crn-results]");
      const hide = gate.querySelector("[data-crn-hide]");

      if (!window.crypto?.subtle) {
        status.textContent = "Open this page using HTTPS in a current browser to reveal the CRNs.";
        return;
      }
      submit.disabled = false;

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        submit.disabled = true;
        status.textContent = "";
        input.removeAttribute("aria-invalid");
        try {
          const digest = await window.crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(input.value),
          );
          const hash = Array.from(new Uint8Array(digest), (byte) =>
            byte.toString(16).padStart(2, "0"),
          ).join("");
          if (hash !== gate.dataset.passcodeHash) {
            status.textContent = "Incorrect passcode. Check capitalization and try again.";
            input.setAttribute("aria-invalid", "true");
            input.focus();
            input.select();
            return;
          }
          input.value = "";
          form.hidden = true;
          instructions.hidden = true;
          results.hidden = false;
          status.textContent = "CRNs revealed.";
          results.focus({ preventScroll: true });
        } catch {
          status.textContent = "Unable to check the passcode. Reload the page and try again.";
        } finally {
          submit.disabled = false;
        }
      });

      hide.addEventListener("click", () => {
        results.hidden = true;
        form.hidden = false;
        instructions.hidden = false;
        input.value = "";
        input.removeAttribute("aria-invalid");
        status.textContent = "CRNs hidden.";
        input.focus();
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeCrnAccess, { once: true });
  } else {
    initializeCrnAccess();
  }
})();
