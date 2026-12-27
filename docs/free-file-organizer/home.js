// Keep the static preview visible when the existing homepage bundle replaces its fallback.
const preview = document.querySelector('[aria-label="Free file organizer"]')?.cloneNode(true);
const root = document.getElementById("root");
function attachPreview() {
  const features = root.querySelector("#features");
  const links = root.querySelectorAll('nav a[href="/tools/"]');
  if (!features || !links.length) return;
  observer.disconnect();
  features.before(preview);
  for (const link of links) {
    if (link.classList.contains("md:hidden")) {
      const brand = link.closest("nav").querySelector("a[href='/']");
      if (brand) brand.style.fontSize = "14px";
      link.href = "/free-file-organizer/";
      link.textContent = "Free Tool";
      link.className = "text-sm font-semibold text-foreground";
      link.style.whiteSpace = "nowrap";
      link.style.fontSize = "12px";
      const desktop = matchMedia("(min-width: 1280px)");
      const resize = () => { link.style.display = desktop.matches ? "none" : "" };
      desktop.addEventListener("change", resize);
      resize();
    } else {
      link.parentElement.style.columnGap = "14px";
      const tool = link.cloneNode(false);
      tool.href = "/free-file-organizer/";
      tool.textContent = "Free Tool";
      link.textContent = "All Tools";
      link.before(tool);
    }
  }
}
const observer = new MutationObserver(attachPreview);
if (preview && root && location.pathname === "/") {
  observer.observe(root, { childList: true, subtree: true });
  attachPreview();
}
