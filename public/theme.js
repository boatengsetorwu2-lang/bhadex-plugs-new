(() => {
  const key = "bhadex-theme";
  const saved = localStorage.getItem(key);
  if (saved === "light") document.documentElement.dataset.theme = "light";
  const addToggle = () => {
    const nav = document.querySelector(".topbar nav");
    if (!nav || document.getElementById("themeToggle")) return;
    const button = document.createElement("button");
    button.id = "themeToggle";
    button.type = "button";
    button.className = "theme-toggle";
    const update = () => {
      const light = document.documentElement.dataset.theme === "light";
      button.textContent = light ? "☾ Dark mode" : "☀ Light mode";
      button.setAttribute("aria-pressed", String(light));
    };
    button.addEventListener("click", () => {
      const light = document.documentElement.dataset.theme !== "light";
      if (light) { document.documentElement.dataset.theme = "light"; localStorage.setItem(key,"light"); }
      else { delete document.documentElement.dataset.theme; localStorage.setItem(key,"dark"); }
      update();
    });
    nav.appendChild(button); update();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",addToggle); else addToggle();
})();