const images = Array.from(
  document.querySelectorAll<HTMLImageElement>(".prose img"),
);

const DURATION = 220;
const EASING = "cubic-bezier(0.2, 0, 0, 1)";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function transformFrom(from: DOMRect, to: DOMRect) {
  const scale = from.width / to.width;
  const x = from.left + from.width / 2 - (to.left + to.width / 2);
  const y = from.top + from.height / 2 - (to.top + to.height / 2);
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

if (images.length > 0) {
  const dialog = document.createElement("dialog");
  dialog.className = "zoom is-hidden";
  const full = document.createElement("img");
  dialog.append(full);
  document.body.append(dialog);

  let source: HTMLImageElement | null = null;
  let closing = false;

  const close = async () => {
    if (!dialog.open || closing) return;
    closing = true;
    if (source && !reducedMotion.matches) {
      dialog.classList.add("is-hidden");
      await full.animate(
        [
          { transform: "none" },
          {
            transform: transformFrom(
              source.getBoundingClientRect(),
              full.getBoundingClientRect(),
            ),
          },
        ],
        { duration: DURATION, easing: EASING },
      ).finished;
    }
    dialog.close();
    closing = false;
  };

  dialog.addEventListener("click", close);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("close", () => {
    dialog.classList.add("is-hidden");
    full.removeAttribute("src");
    source?.focus();
  });

  const open = async (image: HTMLImageElement) => {
    source = image;
    full.src = image.currentSrc || image.src;
    full.alt = image.alt;
    await full.decode().catch(() => {});
    dialog.showModal();
    requestAnimationFrame(() => dialog.classList.remove("is-hidden"));
    if (reducedMotion.matches) return;
    full.animate(
      [
        {
          transform: transformFrom(
            image.getBoundingClientRect(),
            full.getBoundingClientRect(),
          ),
        },
        { transform: "none" },
      ],
      { duration: DURATION, easing: EASING },
    );
  };

  for (const image of images) {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `Zoom image: ${image.alt}`);
    image.addEventListener("click", () => open(image));
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open(image);
      }
    });
  }
}
