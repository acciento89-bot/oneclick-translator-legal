(() => {
  document.documentElement.classList.add("js");
  const config = window.ONECLICK_CONFIG || {};
  const placeholders = new Set([
    "PASTE_YOUR_DISCORD_INSTALL_URL_HERE",
    "PASTE_YOUR_APP_DIRECTORY_URL_HERE",
    "PASTE_YOUR_SUPPORT_SERVER_INVITE_HERE"
  ]);

  const bindConfiguredLink = (selector, value) => {
    document.querySelectorAll(selector).forEach((element) => {
      const valid =
        typeof value === "string" &&
        value.startsWith("https://") &&
        !placeholders.has(value);

      if (valid) {
        element.href = value;
        element.target = "_blank";
        element.rel = "noopener noreferrer";
      } else {
        element.href = "#";
        element.classList.add("disabled-link");
        element.addEventListener("click", (event) => {
          event.preventDefault();
          alert("Add the real Discord URL in site-config.js before publishing.");
        });
      }
    });
  };

  bindConfiguredLink(".install-link", config.installUrl);
  bindConfiguredLink(".directory-link", config.appDirectoryUrl);
  bindConfiguredLink(".support-server-link", config.supportServerUrl);

  const setLanguage = (language) => {
    const selected = language === "de" ? "de" : "en";
    document.documentElement.lang = selected;

    document.querySelectorAll("[data-en][data-de]").forEach((element) => {
      const value = element.dataset[selected];
      if (value) element.textContent = value;
    });

    document.querySelectorAll("[data-language]").forEach((button) => {
      const active = button.dataset.language === selected;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    document.querySelectorAll("[data-en-href][data-de-href]").forEach((element) => { element.href = element.getAttribute(`data-${selected}-href`); });
    const url = new URL(window.location.href);
    url.searchParams.set("lang", selected);
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  };

  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => {
      setLanguage(button.dataset.language);
    });
  });

  const selectedLanguage = new URL(window.location.href).searchParams.get("lang");
  const browserLanguage = navigator.language?.toLowerCase().startsWith("de")
    ? "de"
    : "en";
  setLanguage(["en", "de"].includes(selectedLanguage) ? selectedLanguage : browserLanguage);

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  const setMenu = (open) => {
    toggle?.setAttribute("aria-expanded", String(open));
    nav?.classList.toggle("menu-open", open);
  };
  toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle?.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  // This is a local illustration only: no text is transmitted or translated.
  const demo = document.querySelector(".fake-translate-button");
  const result = document.getElementById("sample-result");
  demo?.addEventListener("click", () => {
    if (!result) return;
    result.hidden = !result.hidden;
    demo.setAttribute("aria-expanded", String(!result.hidden));
  });
})();
