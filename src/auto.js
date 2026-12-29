// Add this script to a page and every <pre class="storydown"> becomes a moving storyboard:
// <script type="module" src="https://cdn.jsdelivr.net/gh/ilhamfachrudin-24/storydown/src/auto.js"></script>
import { storydown } from "./index.js";

for (const pre of document.querySelectorAll("pre.storydown")) {
  const picture = new Image();
  picture.alt = pre.textContent.trim();
  picture.style.cssText = "display:block;width:100%;height:auto";
  picture.src = `data:image/svg+xml,${encodeURIComponent(storydown(pre.textContent))}`;
  pre.replaceWith(picture);
}
