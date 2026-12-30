/* Email addresses stay out of page text and mailto attributes until a visitor activates a link.
 * These tokens deter simple scraping; they are not encryption or access control. */
(() => {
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
      window.location.assign(destination);
    } catch {
      link.setAttribute("title", "Email contact unavailable");
    }
  });
})();
