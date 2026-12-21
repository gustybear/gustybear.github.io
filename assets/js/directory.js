// Keep the image preview available to pointer and keyboard users alike.
document.addEventListener("DOMContentLoaded", () => {
  const directory = document.querySelector(".facility-list-page");
  if (!directory) return;
  const images = [directory.querySelector("#topImage"), directory.querySelector("#bottomImage")];
  const facilityDirectory = directory.classList.contains("facility-directory");
  const imageSection = directory.querySelector(".facility-images-section");
  const cards = [...directory.querySelectorAll(".facility-item")];
  function preview(card) {
    const title = card.querySelector(".facility-item-title")?.textContent.trim() || "";
    const urls = [card.dataset.imageTop, card.dataset.imageBottom];
    if (facilityDirectory && urls[1] === urls[0]) urls[1] = "";
    if (facilityDirectory) {
      imageSection?.classList.toggle("single-image", urls.filter(Boolean).length === 1);
    }
    urls.forEach((url, index) => {
      const image = images[index];
      if (!image) return;
      if (facilityDirectory) image.closest(".image-container").hidden = !url;
      image.hidden = !url;
      if (url) {
        image.src = url;
        image.alt = `${title} — image ${index + 1}`;
      } else {
        image.removeAttribute("src");
        image.alt = "";
      }
    });
  }
  const initial = cards.find((card) => card.dataset.imageTop || card.dataset.imageBottom);
  if (initial) preview(initial);
  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => preview(card));
    card.closest("a")?.addEventListener("focus", () => preview(card));
  });
});
