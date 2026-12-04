(function () {
  "use strict";
  async function showAnnouncement() {
    try {
      const response = await fetch("/api/features/public", {
        headers: { "Accept": "application/json" },
        cache: "no-store"
      });
      if (!response.ok) return;
      const data = await response.json();
      const item = Array.isArray(data.announcements) ? data.announcements[0] : null;
      if (!item || !item.message) return;

      const noticeKey = "bhadex-announcement-dismissed:" + String(item.id || item.created_at || item.message);
      try { if (sessionStorage.getItem(noticeKey) === "1") return; } catch (_) {}

      if (!document.getElementById("bhadex-announcement-banner-style")) {
        const style = document.createElement("style");
        style.id = "bhadex-announcement-banner-style";
        style.textContent = ".announcement-bar{position:relative;z-index:9999;display:flex;align-items:center;justify-content:center;gap:12px;min-height:44px;padding:11px 54px 11px 18px;background:linear-gradient(100deg,#a90019,#ff263d,#a90019);color:#fff;text-align:center;font:700 13px/1.45 Arial,sans-serif;box-sizing:border-box}.announcement-bar a{color:#fff;text-decoration:underline;text-underline-offset:3px}.announcement-dismiss{position:absolute;right:12px;top:50%;transform:translateY(-50%);width:30px;height:30px;padding:0;border:1px solid rgba(255,255,255,.4);border-radius:50%;background:rgba(0,0,0,.16);color:#fff;font-size:20px;line-height:1;cursor:pointer}@media(max-width:560px){.announcement-bar{font-size:12px;padding:10px 48px 10px 12px;gap:8px}}";
        document.head.appendChild(style);
      }

      const bar = document.createElement("aside");
      bar.className = "announcement-bar";
      bar.setAttribute("role", "status");
      bar.setAttribute("aria-label", "BHADEX PLUGS announcement");
      const message = document.createElement("span");
      message.textContent = item.message;

      if (item.link_url) {
        try {
          const url = new URL(item.link_url, window.location.origin);
          if (url.protocol === "https:" || url.protocol === "http:") {
            const link = document.createElement("a");
            link.href = url.href;
            link.textContent = "Learn more";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            bar.append(message, link);
          } else {
            bar.appendChild(message);
          }
        } catch (_) { bar.appendChild(message); }
      } else {
        bar.appendChild(message);
      }

      const close = document.createElement("button");
      close.type = "button";
      close.className = "announcement-dismiss";
      close.setAttribute("aria-label", "Dismiss announcement");
      close.textContent = "×";
      close.addEventListener("click", function () {
        try { sessionStorage.setItem(noticeKey, "1"); } catch (_) {}
        bar.remove();
      });
      bar.appendChild(close);

      const header = document.querySelector(".topbar");
      if (header && header.parentNode) header.parentNode.insertBefore(bar, header);
      else document.body.insertBefore(bar, document.body.firstChild);
    } catch (_) {
      // The rest of the website remains usable if announcements are unavailable.
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showAnnouncement, { once: true });
  } else {
    showAnnouncement();
  }
})();