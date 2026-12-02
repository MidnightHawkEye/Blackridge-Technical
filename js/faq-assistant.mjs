import { createConversation } from "./faq-conversation.mjs";
import { getFaqEntries, routes, suggestions } from "./faq-data.mjs";
import { formEnabled, formId } from "./contact-form-config.js";

const base = new URL("../", import.meta.url);
const limit = 280;
const title = "BLACKRIDGE ASSISTANT";
const replyLinks = {
  fallback: ["services#faq", "contact#contact-channel"],
  outside: ["services"], complex: ["contact#contact-channel"],
  contact: ["contact#contact-channel"], care: ["contact#contact-channel"], availability: ["contact#contact-channel"],
};
const strings = {
  de: {
    subtitle: "Digitaler FAQ-Assistent",
    greeting: "Willkommen bei Blackridge Technical! 👋\n\nIch bin der digitale FAQ-Assistent und helfe Ihnen bei Fragen zu unseren Dienstleistungen, Preisen und Abläufen.\n\nWie kann ich Ihnen helfen?",
    open: "FAQ-Assistent öffnen", close: "FAQ-Assistent schliessen", reset: "Chat zurücksetzen", log: "Chatverlauf",
    you: "Sie", assistant: "Assistent", input: "Ihre Frage", placeholder: "Frage eingeben …", send: "Senden",
    pick: "Welche dieser Fragen meinen Sie?",
    help: "Gerne helfe ich Ihnen weiter. Geht es um einen neuen PC, eine Reinigung oder ein technisches Problem?",
    symptoms: "Was funktioniert nicht wie erwartet? Startet Ihr PC nicht, stürzt er ab oder arbeitet er ungewöhnlich langsam?",
    care: "Eine Reinigung kann bei Staub sinnvoll sein. Bei technischen Problemen kann Blackridge die Ursache mit einer Diagnose eingrenzen. Ob eine Reparatur nötig ist, lässt sich erst nach einer Untersuchung beurteilen.",
    outside: "Blackridge Technical ist auf PC-Aufbau, Kaufberatung, Reinigung und Fehlerdiagnose für private Windows-PCs spezialisiert. Auf der Leistungsseite finden Sie das aktuelle Angebot.",
    complex: "Stellen Sie die Anliegen bitte einzeln, damit ich sie richtig zuordnen kann. Für eine individuelle Beurteilung können Sie Blackridge direkt kontaktieren.",
    availability: "Für konkrete Termine fragen Sie am besten direkt bei Blackridge nach.",
    contact: "Ich kann Ihr Anliegen noch nicht sicher zuordnen. Über die Kontaktseite können Sie Blackridge direkt fragen.",
    unknown: "Zu dieser Frage habe ich leider noch keine passende Antwort gefunden.",
    alternatives: formAvailable => formAvailable
      ? "Vielleicht helfen Ihnen unsere häufig gestellten Fragen weiter. Alternativ können Sie uns gerne über das Kontaktformular schreiben."
      : "Vielleicht helfen Ihnen unsere häufig gestellten Fragen weiter. Auf der Kontaktseite finden Sie E-Mail und WhatsApp.",
    links: { services: "Dienstleistungen", pricing: "Zur Preisübersicht", contact: "Kontakt aufnehmen",
      faq: "Häufig gestellte Fragen", cleaning: "Mehr zur Reinigung", process: "Zum Ablauf", about: "Über Blackridge",
      privacy: "Datenschutzerklärung" },
  },
  en: {
    subtitle: "Digital FAQ Assistant",
    greeting: "Welcome to Blackridge Technical! 👋\n\nI'm the digital FAQ assistant. I can help you with questions about our services, pricing and processes.\n\nHow can I help you?",
    open: "Open FAQ assistant", close: "Close FAQ assistant", reset: "Reset chat", log: "Conversation",
    you: "You", assistant: "Assistant", input: "Your question", placeholder: "Type your question …", send: "Send",
    pick: "Which of these questions did you mean?",
    help: "I’d be happy to help. Are you looking for a new PC, a clean-up or help with a technical problem?",
    symptoms: "What isn’t working as expected? Does your PC fail to start, crash or run unusually slowly?",
    care: "Cleaning can help if dust has built up. For a technical problem, Blackridge can run checks to narrow down the cause. Whether a repair is needed can only be assessed after an inspection.",
    outside: "Blackridge Technical specialises in PC builds, buying advice, cleaning and diagnostics for personal Windows PCs. See the services page for the current offering.",
    complex: "Please ask about each issue separately so I can match it to the right information. You can also contact Blackridge for an individual assessment.",
    availability: "For specific dates, please contact Blackridge directly.",
    contact: "I’m still unsure which service you need. You can ask Blackridge directly through the contact page.",
    unknown: "Unfortunately, I couldn't find a suitable answer to that question.",
    alternatives: formAvailable => formAvailable
      ? "You can browse our frequently asked questions or contact us using the contact form."
      : "You can browse our frequently asked questions or find our email and WhatsApp options on the contact page.",
    links: { services: "Services", pricing: "View pricing", contact: "Contact Blackridge",
      faq: "Frequently asked questions", cleaning: "About PC cleaning", process: "View the process", about: "About Blackridge",
      privacy: "Privacy notice" },
  },
};

function element(tag, className, attributes = {}, content) {
  const node = document.createElement(tag);
  if (className) node.className = "faq-assistant__" + className;
  for (const [attribute, value] of Object.entries(attributes)) node.setAttribute(attribute, value);
  if (content !== undefined) node.textContent = content;
  return node;
}

function icon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", new URL("assets/icons/icons.svg#" + name, base).href);
  svg.append(use);
  return svg;
}

export function mountFaqAssistant() {
  if (document.querySelector(".faq-assistant")) return;
  const language = document.documentElement.lang.startsWith("en") ? "en" : "de";
  const copy = strings[language];
  const formAvailable = formEnabled && typeof formId === "string" && /^[a-z0-9_-]+$/i.test(formId.trim());
  const entries = getFaqEntries(formAvailable);
  const conversation = createConversation(entries, language);
  let currentChoices = [];
  let choiceRow;

  const root = element("div", "", { class: "faq-assistant", hidden: "" });
  const style = element("link", "", { rel: "stylesheet", href: new URL("css/faq-assistant.css", base).href });
  style.addEventListener("load", () => { root.hidden = false; }, { once: true });
  document.head.append(style);

  const launcher = element("button", "launcher", {
    type: "button", "aria-label": copy.open, "aria-expanded": "false", "aria-controls": "faq-assistant-panel",
  });
  const launcherChat = icon("messages");
  const launcherClose = icon("x");
  launcherClose.classList.add("faq-assistant__launcher-close");
  launcher.append(launcherChat, launcherClose);

  const panel = element("section", "panel", {
    id: "faq-assistant-panel", role: "dialog", "aria-labelledby": "faq-assistant-title",
    "aria-describedby": "faq-assistant-subtitle", hidden: "",
  });
  const header = element("header", "header");
  const brand = element("span", "brand");
  brand.append(icon("messages"));
  const identity = element("div", "identity");
  const heading = element("h2", "title", { id: "faq-assistant-title", lang: "en" }, title);
  identity.append(heading, element("p", "subtitle", { id: "faq-assistant-subtitle" }, copy.subtitle));
  const close = element("button", "close", { type: "button", "aria-label": copy.close });
  close.append(icon("x"));
  const reset = element("button", "reset", { type: "button", "aria-label": copy.reset, title: copy.reset });
  reset.append(element("span", "reset-symbol", { "aria-hidden": "true" }, "↺"));
  const controls = element("div", "controls");
  controls.append(reset, close);
  header.append(brand, identity, controls);

  const log = element("div", "log", { role: "log", "aria-label": copy.log, tabindex: "0" });
  const form = element("form", "form");
  const label = element("label", "", { class: "sr-only", for: "faq-assistant-input" }, copy.input);
  const input = element("input", "input", {
    id: "faq-assistant-input", type: "text", maxlength: String(limit), autocomplete: "off",
    enterkeyhint: "send", placeholder: copy.placeholder,
  });
  const send = element("button", "send", { type: "submit" }, copy.send);
  form.append(label, input, send);
  panel.append(header, log, form);
  root.append(launcher, panel);
  document.body.append(root);

  function closePanel(restoreFocus = true) {
    panel.hidden = true;
    updateViewport();
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-label", copy.open);
    if (restoreFocus) launcher.focus({ preventScroll: true });
  }

  function addMessage(text, visitor = false) {
    const bubble = element("div", "message");
    if (visitor) bubble.classList.add("faq-assistant__message--visitor");
    bubble.append(element("span", "", { class: "sr-only" }, (visitor ? copy.you : copy.assistant) + ": "),
      element("p", "message-text", {}, text));
    log.append(bubble);
    return bubble;
  }

  function addLinks(bubble, links) {
    const row = element("div", "links");
    for (const destination of links) {
      const [section, anchor] = destination.split("#");
      const url = new URL(routes[language][section], base);
      if (anchor) url.hash = anchor;
      const label = { faq: "faq", reinigung: "cleaning", ablauf: "process" }[anchor] ?? section;
      const link = element("a", "link", { href: url.href }, copy.links[label]);
      row.append(link);
    }
    bubble.append(row);
  }

  function addChoices(bubble, choices) {
    if (!choices?.length) return;
    currentChoices = choices;
    choiceRow = element("div", "choices");
    choices.forEach((choice, index) => {
      choiceRow.append(element("button", "choice", { type: "button", "data-faq-choice": index }, choice.label));
    });
    bubble.append(choiceRow);
  }

  function respond(inputText, result) {
    choiceRow?.remove();
    currentChoices = [];
    addMessage(inputText, true);
    const { kind, text, links, choices } = result;
    const message = text ?? (kind === "clarify" ? copy.pick : copy[kind]) ??
      (copy.unknown + "\n\n" + copy.alternatives(formAvailable));
    const bubble = addMessage(message);
    const destinations = links ?? replyLinks[kind];
    if (destinations?.length) addLinks(bubble, destinations);
    addChoices(bubble, choices);
    log.scrollTop = log.scrollHeight;
  }

  function startChat() {
    conversation.reset();
    log.replaceChildren();
    input.value = "";
    addChoices(addMessage(copy.greeting), suggestions.map(id => ({
      id, label: entries.find(entry => entry.id === id)[language].question,
    })));
    log.scrollTop = 0;
  }

  startChat();

  function updateViewport() {
    const viewport = window.visualViewport;
    if (panel.hidden) {
      root.style.removeProperty("--faq-visible-height");
      root.style.removeProperty("--faq-keyboard-inset");
      root.classList.remove("faq-assistant--keyboard");
      return;
    }
    if (!viewport) return;
    const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
    root.style.setProperty("--faq-visible-height", viewport.height + "px");
    root.style.setProperty("--faq-keyboard-inset", inset + "px");
    root.classList.toggle("faq-assistant--keyboard", window.innerHeight - viewport.height > 80 && viewport.scale === 1);
  }

  launcher.addEventListener("click", () => {
    if (!panel.hidden) {
      closePanel();
      return;
    }
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    launcher.setAttribute("aria-label", copy.close);
    updateViewport();
    const focusTarget = matchMedia("(pointer: coarse)").matches ? close : input;
    focusTarget.focus({ preventScroll: true });
  });
  close.addEventListener("click", () => closePanel());
  reset.addEventListener("click", () => startChat());
  log.addEventListener("click", event => {
    // The first click can replace a choice with a link at the same coordinates.
    if (event.detail > 1) {
      event.preventDefault();
      return;
    }
    const button = event.target.closest("[data-faq-choice]");
    const choice = button && currentChoices[Number(button.dataset.faqChoice)];
    if (choice) {
      respond(choice.label, conversation.choose(choice));
      if (event.detail === 0) input.focus({ preventScroll: true });
    } else if (event.target.closest("a")) {
      closePanel(false);
    }
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const question = input.value.trim().slice(0, limit);
    if (!question) return;
    input.value = "";
    respond(question, conversation.reply(question));
    input.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented || panel.hidden || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    closePanel();
  });

  const menu = document.querySelector("[data-menu-toggle]");
  if (menu) {
    new MutationObserver(() => {
      if (!panel.hidden && menu.getAttribute("aria-expanded") === "true") closePanel(false);
    }).observe(menu, { attributes: true, attributeFilter: ["aria-expanded"] });
  }
  window.visualViewport?.addEventListener("resize", updateViewport);
  window.visualViewport?.addEventListener("scroll", updateViewport);
  window.addEventListener("pageshow", event => {
    if (event.persisted) startChat();
  });
}
