(() => {
  "use strict";

  const loader = document.currentScript;
  const base = new URL("../", loader.src);
  const relativePath = location.pathname.startsWith(base.pathname)
    ? location.pathname.slice(base.pathname.length) : "";
  const english = relativePath === "en" || relativePath.startsWith("en/");

  function mountAssistant() {
    import(new URL("js/faq-assistant.mjs", base))
      .then(({ mountFaqAssistant }) => mountFaqAssistant())
      .catch(() => { /* Keep the error page usable if the widget cannot load. */ });
  }

  function localize(view) {
    view.querySelector('[data-signal-language="de"]').hidden = english;
    view.querySelector('[data-signal-language="en"]').hidden = !english;
    document.documentElement.lang = english ? "en" : "de-CH";
    document.querySelector("title").removeAttribute("data-i18n");
    document.title = english
      ? "404 – Page Not Found | Blackridge Technical"
      : "404 – Seite nicht gefunden | Blackridge Technical";
  }

  localize(document.querySelector(".signal-frame"));
  mountAssistant();
})();
