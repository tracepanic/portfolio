const images = Array.from(
  document.querySelectorAll<HTMLImageElement>(".prose img"),
);

if (images.length > 0) {
  const dialog = document.createElement("dialog");
  dialog.className = "zoom";
  const full = document.createElement("img");
  dialog.append(full);
  document.body.append(dialog);

  dialog.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    full.removeAttribute("src");
  });

  for (const image of images) {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `Zoom image: ${image.alt}`);

    const open = () => {
      full.src = image.currentSrc || image.src;
      full.alt = image.alt;
      dialog.showModal();
    };

    image.addEventListener("click", open);
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  }
}
