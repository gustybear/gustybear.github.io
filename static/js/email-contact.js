/* Email addresses stay out of page text and mailto attributes until a visitor activates a link.
 * These tokens deter simple scraping; they are not encryption or access control. */
(() => {
  function askSubject(link, recipient, prefix) {
    const dialog = document.createElement("dialog");
    if (typeof dialog.showModal !== "function") {
      const answer = window.prompt("Your subject after " + prefix);
      if (answer?.trim()) compose(recipient, prefix, answer);
      return;
    }
    dialog.id = "email-compose";
    dialog.setAttribute("aria-labelledby", "email-heading");
    dialog.innerHTML = `
      <form>
        <div class="heading">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7 10-7"/>
          </svg>
          <span id="email-heading"></span>
          <button type="button" aria-label="Close">×</button>
        </div>
        <div id="email-prefix">Subject prefix
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>
          </svg>
          <span></span>
        </div>
        <label for="email-topic">Your subject</label>
        <input id="email-topic" aria-describedby="email-prefix" type="text" required autofocus
               placeholder="Enter your subject" maxlength="200" autocomplete="off">
        <div class="actions">
          <button type="button">Cancel</button>
          <button type="submit">Open Email App</button>
        </div>
      </form>`;
    const person = link.closest("td, p") ? null : link.closest("li")?.querySelector("strong") ||
      link.closest("article.person")?.querySelector("h3");
    const name = person?.textContent ||
      link.parentElement.textContent.split("(")[0].split(":").pop().trim();
    dialog.querySelector("#email-heading").textContent = ("Email " + name).trim();
    dialog.querySelector("#email-prefix span").textContent = prefix;
    const input = dialog.querySelector("input");
    for (const button of dialog.querySelectorAll('button[type="button"]'))
      button.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    input.addEventListener("input", () => input.setCustomValidity(""));
    dialog.querySelector("form").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!input.value.trim()) {
        input.setCustomValidity("Enter a subject.");
        input.reportValidity();
        return;
      }
      dialog.close();
      compose(recipient, prefix, input.value);
    });
    document.body.append(dialog);
    dialog.showModal();
  }

  function compose(recipient, prefix, topic) {
    const subject = prefix + " " + topic.trim();
    window.location.assign(recipient + "?subject=" + encodeURIComponent(subject));
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.('a[href*="#email-"]');
    if (
      !link ||
      event.defaultPrevented ||
      event.button > 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    try {
      const bytes = Uint8Array.from(atob(link.getAttribute("href").split("#email-")[1]), (c) =>
        c.charCodeAt(0),
      );
      const destination = new TextDecoder().decode(bytes);
      if (!/^mailto:[^<>\s?]+@[^<>\s?]+\.[^<>\s?]+(?:\?[^<>\r\n]*)?$/.test(destination))
        throw new Error("Invalid email contact");
      const parts = destination.match(/^([^?]+)\?subject=([^&]+)$/);
      const prefix = parts && decodeURIComponent(parts[2]).trim();
      if (prefix && /^\[[^\[\]\r\n]+\]$/.test(prefix))
        askSubject(link, parts[1], prefix);
      else window.location.assign(destination);
    } catch {
      link.setAttribute("title", "Email contact unavailable");
    }
  });
})();
