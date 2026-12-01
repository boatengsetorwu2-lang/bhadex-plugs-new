(() => {
  "use strict";
  const links = [
    { href: "/marketplace.html", label: "Store", icon: "▦" },
    { href: "/gift-cards.html", label: "Gift Cards", icon: "◇" },
    { href: "/track.html", label: "Track", icon: "⌁" },
    { href: "/account.html", label: "Account", icon: "○" }
  ];
  const path = location.pathname.toLowerCase();
  const active = path.includes("gift-cards") ? "/gift-cards.html" :
    path.includes("track") ? "/track.html" :
    path.includes("account") ? "/account.html" : "/marketplace.html";

  const brand = document.querySelector(".topbar .brand, .container .brand");
  if (brand && !brand.querySelector("img[data-app-brand]")) {
    const img = document.createElement("img");
    img.src = "/icons/bhadex-app-icon.svg";
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.dataset.appBrand = "true";
    img.className = "app-brand-icon";
    brand.insertBefore(img, brand.firstChild);
  }

  const nav = document.createElement("nav");
  nav.className = "app-bottom-nav";
  nav.setAttribute("aria-label", "App navigation");
  links.forEach(item => {
    const a = document.createElement("a");
    a.href = item.href;
    a.className = item.href === active ? "active" : "";
    if (item.href === active) a.setAttribute("aria-current", "page");
    const icon = document.createElement("span");
    icon.className = "app-nav-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = item.icon;
    const label = document.createElement("span");
    label.textContent = item.label;
    a.append(icon, label);
    nav.appendChild(a);
  });
  document.body.appendChild(nav);

  document.documentElement.classList.add("bhadex-app-mode");
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.classList.add("app-page-enter");
    window.setTimeout(() => document.body.classList.remove("app-page-enter"), 420);
  }
})();