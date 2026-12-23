import { useEffect } from "react";

// Preview mode only: blocks right-click "Save image", drag-to-desktop and the iOS
// long-press save menu on photos. Stops casual saving, not screenshots.
function isProtected(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest("img, picture, video, svg image, [data-protect]")) return true;
  return getComputedStyle(target).backgroundImage.includes("url(");
}

export function PreviewGuard() {
  useEffect(() => {
    const block = (e: Event) => {
      if (isProtected(e.target)) e.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    const style = document.createElement("style");
    style.textContent =
      "img,picture,video{-webkit-user-drag:none;user-select:none;-webkit-touch-callout:none}";
    document.head.appendChild(style);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
      style.remove();
    };
  }, []);
  return null;
}
