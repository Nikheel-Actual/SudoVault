// SudoVault website. Progressive enhancement only: without JavaScript every tab panel (features, docs) shows, stacked.

// Tabs (WAI-ARIA tabs pattern): click or use arrow keys / Home / End to switch.
document.querySelectorAll("[data-tabs]").forEach((root) => {
  const bar = root.querySelector('[role="tablist"]');
  const tabs = [...bar.querySelectorAll('[role="tab"]')];
  const indicator = bar.querySelector(".ftab-indicator");
  const panel = (tab) => document.getElementById(tab.getAttribute("aria-controls"));

  // The bar is a vertical list on wide screens and a horizontal strip on narrow ones (see styles.css).
  const isVertical = () => getComputedStyle(bar).flexDirection === "column";

  const moveIndicator = (tab) => {
    if (!indicator) return;
    const v = isVertical();
    bar.setAttribute("aria-orientation", v ? "vertical" : "horizontal");
    indicator.style.width = v ? "" : tab.offsetWidth + "px";
    indicator.style.height = v ? tab.offsetHeight + "px" : "";
    indicator.style.transform = v ? `translateY(${tab.offsetTop}px)` : `translateX(${tab.offsetLeft}px)`;
    // In the horizontal strip, scroll so the selected tab is fully visible (without scrolling the page).
    if (!v) {
      const left = tab.offsetLeft - 4, right = tab.offsetLeft + tab.offsetWidth + 4;
      if (left < bar.scrollLeft) bar.scrollLeft = left;
      else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth;
    }
  };

  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      panel(t).hidden = !on;
    });
    moveIndicator(tab);
    if (focus) tab.focus();
  };

  bar.hidden = false;
  root.classList.add("is-tabbed");
  select(tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0], false);

  // data-tabs="hash" keeps the address bar on the open tab, so it can be shared.
  const remember = (tab) => {
    if (root.dataset.tabs === "hash") history.replaceState(null, "", "#" + tab.getAttribute("aria-controls"));
  };

  bar.addEventListener("click", (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) { select(tab, false); remember(tab); }
  });

  bar.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const tab = tabs[(next + tabs.length) % tabs.length];
    select(tab, true);
    remember(tab);
  });

  // Deep links: #doc-relays (a panel's id) opens that tab and scrolls to it.
  const openFromHash = () => {
    const tab = tabs.find((t) => "#" + t.getAttribute("aria-controls") === location.hash);
    if (!tab) return;
    select(tab, false);
    root.scrollIntoView({ block: "start" });
  };
  openFromHash();
  window.addEventListener("hashchange", openFromHash);

  // Keep the indicator under the active tab when fonts load or the window resizes.
  const resync = () => moveIndicator(tabs.find((t) => t.getAttribute("aria-selected") === "true"));
  window.addEventListener("resize", resync);
  document.fonts?.ready.then(resync);
});

// Nav dropdowns (<details>): close after picking a link, on a click elsewhere, or with Escape.
document.querySelectorAll(".nav-menu").forEach((menu) => {
  const close = () => menu.removeAttribute("open");
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { close(); a.blur(); }));
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) close(); });
  menu.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) { close(); menu.querySelector("summary").focus(); }
  });
});

// Features, Install and Docs are left off the home page. Each shows only when opened from the menu or a
// link to it (or to something inside it, like a docs topic). Without JavaScript both show as normal.
// In-page links update this before the browser scrolls, so it never lands on a hidden or moving spot.
(() => {
  const onDemand = ["features", "install", "docs"].map((id) => document.getElementById(id)).filter(Boolean);
  if (!onDemand.length) return;
  // Sections between the hero and the closing panel alternate plain / shaded; redo it for the ones showing.
  const striped = [...document.querySelectorAll("main > section")].filter((s) => !s.matches(".hero, .closing"));
  const targetOf = (hash) => (hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null);
  const apply = (hash) => {
    const t = targetOf(hash);
    let changed = false;
    onDemand.forEach((s) => {
      const hide = !(t && s.contains(t));
      if (s.hidden !== hide) { s.hidden = hide; changed = true; }
    });
    striped.filter((s) => !s.hidden).forEach((s, i) => s.classList.toggle("alt", i % 2 === 0));
    if (changed) window.dispatchEvent(new Event("resize")); // tab indicators measure themselves again
    return changed;
  };
  apply(location.hash);
  // Page loaded at another section: hiding these moved it, so go back to it.
  if (location.hash) targetOf(location.hash)?.scrollIntoView();
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (a) apply(a.getAttribute("href"));
  }, true);
  // Back and forward buttons.
  window.addEventListener("hashchange", () => { if (apply(location.hash)) targetOf(location.hash)?.scrollIntoView(); });
})();

// Screenshots: a click zooms the picture over the page instead of opening the PNG.
// Click anywhere, or press Escape, to close. Without JavaScript the links still open the image.
(() => {
  const links = [...document.querySelectorAll('a[href^="screenshots/"]')].filter((a) => a.querySelector("img"));
  if (!links.length || typeof HTMLDialogElement !== "function") return;
  const box = document.createElement("dialog");
  box.className = "zoom";
  box.setAttribute("aria-label", "Enlarged screenshot");
  const img = document.createElement("img");
  box.append(img);
  document.body.append(box);
  let opener = null;
  const close = () => {
    box.classList.remove("open");
    setTimeout(() => { box.close(); opener?.focus(); }, 160);
  };
  links.forEach((a) => a.addEventListener("click", (e) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // new tab etc. still work
    e.preventDefault();
    const small = a.querySelector("img");
    opener = a;
    img.src = a.getAttribute("href");
    img.alt = small.alt;
    box.showModal();
    requestAnimationFrame(() => box.classList.add("open"));
  }));
  box.addEventListener("click", close);
  box.addEventListener("cancel", (e) => { e.preventDefault(); close(); }); // Escape
})();

// Blocks fade up gently as they scroll into view (not the hero or the screenshots).
(() => {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const blocks = document.querySelectorAll("main > section:not(.hero, #screens) :is(.section-head, .tiers, .callout, .levels, .ftabs, .split, .compare-scroll, .compare-notes, .steps, .note, .docs, .faq, .closing-panel)");
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px" });
  blocks.forEach((b) => { b.classList.add("reveal"); seen.observe(b); });
})();
