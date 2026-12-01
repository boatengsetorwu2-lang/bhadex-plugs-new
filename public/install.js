(() => {
  let deferredPrompt = null;
  const button = document.getElementById("installAppBtn");
  if (!button) return;
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const showButton = () => { button.hidden = isStandalone(); };
  showButton();
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    button.hidden = isStandalone();
    button.textContent = "↓ Install App";
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    button.hidden = true;
    button.textContent = "Installed";
  });
  button.addEventListener("click", async () => {
    if (isStandalone()) { button.hidden = true; return; }
    if (!deferredPrompt) {
      alert("To install BHADEX PLUGS on Android: open Chrome's ⋮ menu and choose 'Install app' or 'Add to Home screen'. If that option is missing, wait for the website to finish loading and try again.");
      return;
    }
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    showButton();
  });
})();