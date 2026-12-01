(() => {
  "use strict";
  const button = document.getElementById("installAppBtn");
  if (!button) return;

  let installPrompt = null;
  let promptHandled = false;
  const isInstalled = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true;

  const setButton = (label, visible = true) => {
    button.hidden = !visible || isInstalled();
    button.disabled = false;
    const textNode = button.querySelector("span:last-child");
    if (textNode) textNode.textContent = label;
    else button.textContent = label;
  };

  setButton("Install App", true);

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    promptHandled = false;
    setButton("Install App", true);
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    promptHandled = true;
    setButton("Installed", false);
  });

  button.addEventListener("click", async () => {
    if (isInstalled()) {
      setButton("Installed", false);
      return;
    }

    if (!installPrompt) {
      const isAndroid = /Android/i.test(navigator.userAgent);
      const isChrome = /Chrome\/\d+/i.test(navigator.userAgent) && !/Edg|OPR|SamsungBrowser/i.test(navigator.userAgent);
      if (isAndroid && isChrome) {
        alert("Chrome has not made the direct install prompt available yet. Please open this page in Chrome, wait for it to finish loading, then try again. If Chrome still does not offer Install, use ⋮ > Add to Home screen. This is a Chrome restriction, not a payment or account issue.");
      } else {
        alert("For the direct install button, open BHADEX PLUGS in Google Chrome on Android. Other browsers may only offer their own Add to Home Screen option.");
      }
      return;
    }

    const prompt = installPrompt;
    installPrompt = null;
    button.disabled = true;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice && choice.outcome === "accepted") {
        setButton("Installing…", false);
      } else {
        setButton("Install App", true);
      }
    } catch (error) {
      setButton("Install App", true);
      alert("Chrome could not start installation. Please reload the page and try again.");
    } finally {
      button.disabled = false;
    }
  });

  const updateInstallState = () => {
    if (isInstalled()) setButton("Installed", false);
  };
  window.addEventListener("pageshow", updateInstallState);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateInstallState();
  });
})();
