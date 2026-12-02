import { facts } from "./faq-facts.mjs";

export const routes = {
  de: { services: "leistungen/", pricing: "preise/", contact: "kontakt/", about: "ueber-mich/", privacy: "datenschutz/" },
  en: { services: "en/services/", pricing: "en/pricing/", contact: "en/contact/", about: "en/about/", privacy: "en/privacy/" },
};

export const suggestions = ["diagnostics", "cleaning", "build"];

const pcContext = ["pc", "pcs", "computer", "computers", "rechner", "workstation",
  "hardware", "diagnose", "fehlerdiagnose", "diagnosepreis", "diagnostics", "diagnosis", "diagnostic fee"];
export const otherDevices = ["handy", "handys", "smartphone", "smartphones", "telefon", "phone", "phones",
  "iphone", "ipad", "tablet", "tablets", "konsole", "konsolen", "console", "consoles"];

function operatorQuote(language, answer) {
  return language === "de"
    ? "Dario Hasler von Blackridge Technical erklärt:\n\n«" + answer + "»"
    : "Dario Hasler from Blackridge Technical explains:\n\n“" + answer + "”";
}

function troubleshootingEntry(id, anchor, terms, options = {}) {
  const localized = language => {
    const { question, answer } = facts[language].troubleshooting[anchor];
    return { question, answer: operatorQuote(language, answer), terms: terms[language] };
  };
  return {
    id, category: "services", specificity: 1,
    links: ["services#faq-" + anchor, "contact#contact-channel"],
    ...options,
    de: localized("de"),
    en: localized("en"),
  };
}

function repairPriceAnswer({ diagnosekosten, reparaturkosten }) {
  const startingPrice = diagnosekosten.answer.split("\n\n")[0];
  return startingPrice + "\n\n" + reparaturkosten.answer.replace(/^(?:Nein|No)\. /, "");
}

export function getFaqEntries(formAvailable) {
  const de = facts.de.prices, en = facts.en.prices;
  return [
    troubleshootingEntry("diagnostics", "diagnose", {
      de: ["fehlerdiagnose", "diagnose", "diagnostik", "troubleshooting", "startet nicht", "startet nicht mehr", "fährt nicht hoch",
        "fährt nicht mehr hoch", "geht nicht an", "bootet nicht", "startprobleme", "schwarzer bildschirm", "bildschirm bleibt schwarz",
        "stürzt ab", "stürzt häufig ab", "abstürze", "überhitzt", "überhitzung", "zu heiss", "wird heiss", "bluescreen",
        "bluescreens", "neustarts", "windows fehler", "windows probleme", "treiberprobleme", "hardwarefehler", "ist langsam",
        "langsamer pc", "leistungseinbussen", "startet nich", "pc kaputt",
        "computer kaputt", "rechner kaputt", "lüfter laut", "rechner geht ned", "pc hängt ständig", "computer friert ein", "pc friert ein"],
      en: ["diagnostics", "diagnosis", "troubleshooting", "troubleshoot", "won t start", "wont start", "won t turn on", "doesn t start",
        "does not start", "won t boot", "black screen", "screen is black", "keeps crashing", "computer crashes", "pc crashes",
        "overheating", "overheats", "too hot", "blue screen", "blue screens", "random restarts", "windows errors",
        "windows problems", "hardware fault", "hardware failure", "driver problems", "slow pc", "computer is slow", "pc is slow",
        "pc is dead", "won t strat", "blue scren", "computer keeps crashin", "loud fans"],
    }, { weak: ["defekt", "kaputt", "broken", "dead", "funktioniert nicht", "extrem langsam", "ungewöhnlich langsam",
      "extremely slow", "unusually slow", "will not turn on", "will not start", "not working"], context: pcContext, exclude: otherDevices,
      links: ["services#faq-diagnose", "services#fehlerdiagnose", "contact#contact-channel"] }),
    troubleshootingEntry("diagnostics-price", "diagnosekosten", {
      de: ["was kostet", "kosten", "preis", "wie teuer", "diagnosepauschale", "erstdiagnose"],
      en: ["cost", "costs", "price", "how much", "diagnostic fee", "initial diagnosis"],
    }, {
      requires: [["diagnose", "diagnostik", "fehlerdiagnose", "diagnosepauschale", "erstdiagnose", "troubleshooting", "pc prüfung",
        "diagnostics", "diagnosis", "diagnostic fee", "pc check", "pc inspection"]],
      exclude: otherDevices, overrides: ["diagnostics"],
      links: ["pricing#diagnose-preis", "services#faq-diagnosekosten"],
    }),
    troubleshootingEntry("repair", "reparaturkosten", {
      de: ["diagnosepreis enthalten", "reparatur im preis",
        "reparatur zustimmen", "reparatur genehmigen", "zustimmung zur reparatur", "zustimmung zu reparaturen",
        "reparatur freigeben", "ohne meine zustimmung", "ersatzteile", "ersatzteilkosten", "teile selbst bezahlen"],
      en: ["fix my pc", "fix my computer", "repair included", "repairs included",
        "approve a repair", "approve the repair", "approve repairs", "without my approval", "consent to a repair",
        "permission to repair", "spare parts", "replacement parts", "pay for parts", "parts included", "cost of parts"],
    }, {
      weak: ["reparieren", "reparatur", "reparaturen", "fehlerbehebung", "repair", "repairs"],
      context: pcContext, exclude: otherDevices,
      shortQueries: ["Reparatur", "Repair", "Ist die Reparatur im Preis enthalten?", "Are repairs included in the diagnostic fee?", "Is the repair included?"],
      links: ["services#faq-reparaturkosten", "services#fehlerbehebung", "contact#contact-channel"],
    }),
    {
      id: "repair-price", category: "pricing", specificity: 2,
      exclude: otherDevices, overrides: ["repair", "diagnostics", "diagnostics-price"],
      shortQueries: ["Was kostet die Fehlerbehebung?", "Was kostet eine Reparatur?", "Was kostet die Reparatur?",
        "How much does repair cost?", "How much does the repair cost?", "What does a repair cost?"],
      requires: [
        pcContext,
        ["reparieren", "reparatur", "reparaturkosten", "fehlerbehebung", "repair", "repairs", "fix my pc", "fix my computer"],
        ["kostet", "kosten", "wie teuer", "preis", "cost", "costs", "price", "how much"],
      ],
      links: ["pricing#diagnose-preis", "services#faq-reparaturkosten", "contact#contact-channel"],
      de: {
        question: "Was kostet eine PC-Reparatur?",
        answer: "Blackridge erstellt für die Reparatur eine individuelle Offerte.\n\n" +
          operatorQuote("de", repairPriceAnswer(facts.de.troubleshooting)),
        terms: ["kostet", "kosten", "wie teuer", "preis"],
      },
      en: {
        question: "How much does PC repair cost?",
        answer: "Blackridge provides an individual quote for the repair.\n\n" +
          operatorQuote("en", repairPriceAnswer(facts.en.troubleshooting)),
        terms: ["how much", "cost", "costs", "price"],
      },
    },
    troubleshootingEntry("repair-unavailable", "nicht-reparierbar", {
      de: ["nicht reparierbar", "irreparabel", "nicht repariert werden kann", "nicht reparieren könnt", "reparatur lohnt sich nicht",
        "nicht behoben werden kann", "reparatur nicht möglich", "jeden computerfehler", "jedes problem beheben"],
      en: ["cannot be repaired", "can t be repaired", "cannot be fixed", "can t fix", "beyond repair", "not worth repairing",
        "repair isn t possible", "unrepairable", "fix every computer problem"],
    }, { specificity: 3, exclude: otherDevices, overrides: ["repair"] }),
    troubleshootingEntry("device-data", "geraetedaten", {
      de: ["persönliche daten", "meinen daten", "datenverlust", "datensicherung", "backup", "dateien auf dem pc", "dateien löschen", "daten löschen"],
      en: ["personal data", "my data", "data loss", "backup", "back up", "files on my pc", "stored files", "delete files", "wipe my pc"],
    }, { specificity: 2, overrides: ["diagnostics"] }),
    troubleshootingEntry("diagnostics-process", "diagnoseablauf", {
      de: ["wie läuft die diagnose", "wie läuft eine diagnose", "diagnose ablauf", "ablauf der diagnose", "computer vorbeibringen",
        "pc vorbeibringen", "rechner vorbeibringen", "pc einschicken", "computer einschicken", "was wird untersucht",
        "was passiert nach der diagnose", "was passiert nach einer diagnose", "wie funktioniert die diagnose", "wie funktioniert eine diagnose"],
      en: ["diagnostic process", "how does diagnosis work", "how does the diagnosis work", "how does diagnostics work", "bring my computer", "bring my pc",
        "bring the computer", "send my computer", "mail my pc", "what do you check", "what happens after diagnosis", "what happens after the diagnosis"],
    }, { specificity: 3, exclude: otherDevices, overrides: ["diagnostics"] }),
    {
      id: "chat-privacy", category: "services", specificity: 3, links: ["privacy"], overrides: ["device-data"],
      requires: [["chat", "chatbot", "chatverlauf", "assistent", "assistant", "conversation", "chat history"],
        ["daten", "speichert", "speichern", "datenschutz", "verlauf", "übermittelt", "cookies", "data", "store", "save", "privacy", "history", "stored", "send"]],
      de: {
        question: "Wie werden meine Chat-Eingaben verarbeitet?",
        answer: "Der FAQ-Assistent verarbeitet Ihre Fragen lokal auf Ihrem Gerät. Der Chatverlauf bleibt im Arbeitsspeicher der geöffneten Seite. Der Assistent übermittelt Ihre Eingaben nicht und speichert sie nicht in Cookies oder dauerhaftem Browserspeicher. Wenn Sie die Seite neu laden, wird der Verlauf zurückgesetzt.",
        terms: ["chat", "chatbot", "chatverlauf", "assistent"],
      },
      en: {
        question: "How does the assistant handle my chat messages?",
        answer: "The FAQ assistant processes your questions on your device. The conversation stays in the memory of this open page. The assistant does not transmit your messages or save them in cookies or persistent browser storage. Reloading the page clears the conversation.",
        terms: ["chat", "chatbot", "assistant", "conversation"],
      },
    },
    {
      id: "diagnostics-scope", category: "services", specificity: 4, links: ["services#fehlerdiagnose"],
      overrides: ["diagnostics", "repair", "repair-price"],
      de: {
        question: "Welche Grenzen hat der Troubleshooting-Service?",
        answer: "Das Angebot konzentriert sich auf typische Hardware- und Softwareprobleme an privaten Windows-PCs. Professionelle Datenrettung, digitale Forensik, Penetrationstests, Unternehmensserver und komplexe Netzwerkinfrastruktur gehören nicht zum Angebot.",
        terms: ["datenrettung", "daten wiederherstellen", "digitale forensik", "penetrationstest", "penetration testing",
          "unternehmensserver", "server reparieren", "server reparatur", "serverhardware", "server hardware",
          "netzwerkinfrastruktur", "firmennetzwerk"],
      },
      en: {
        question: "What is the scope of PC troubleshooting?",
        answer: "Troubleshooting covers common hardware and software issues on personal Windows PCs. Professional data recovery, digital forensics, penetration testing, enterprise servers and complex network infrastructure are outside the service scope.",
        terms: ["data recovery", "recover files", "digital forensics", "penetration testing", "penetration test", "enterprise server",
          "server repair", "repair a server", "repair my server", "server hardware", "network infrastructure", "company network"],
      },
    },
    {
      id: "cleaning", category: "pricing", links: ["pricing#reinigung-preis", "services#reinigung"],
      weak: ["reinigung", "reinigen", "reinigt", "säubern", "putzen", "wartung", "warten", "entstauben", "cleaning", "clean", "cleaned", "maintenance"],
      context: [...pcContext, "pc s", "gehaeuse", "gehäuse", "lüfter", "fans", "gaming pc"],
      exclude: otherDevices,
      shortQueries: ["Reinigung", "PC-Reinigung", "Was kostet die Reinigung?", "Cleaning", "PC cleaning", "How much does cleaning cost?"],
      de: {
        question: "Was kostet eine PC-Reinigung?",
        answer: `PC-Innenreinigung: ${de.cleaning}\n\nSie umfasst das Gehäuseinnere und zugängliche Lüfter und Kühlkomponenten. Die Intensivreinigung ist separat aufgeführt (${de.deepCleaning}).`,
        terms: ["innenreinigung", "pc reinigung", "pc putzen", "rechner reinigen", "lüfter reinigen", "pc ist sehr staubig", "pc ist staubig", "staubiger pc"],
      },
      en: {
        question: "How much does PC cleaning cost?",
        answer: `PC interior cleaning: ${en.cleaning}\n\nIt covers the inside of the case and accessible fans and cooling components. Deep cleaning is listed separately (${en.deepCleaning}).`,
        terms: ["pc cleaning", "computer cleaning", "dust removal", "dusty pc", "interior cleaning", "pc is very dusty", "pc is dusty"],
      },
    },
    {
      id: "cleaning-process", category: "services", links: ["services#faq", "services#reinigung"], overrides: ["cleaning"],
      de: {
        question: "Wie läuft eine PC-Reinigung ab?",
        answer: "Blackridge bespricht zuerst den Zustand Ihres PCs und den gewünschten Umfang. Anschliessend werden das Gehäuseinnere und zugängliche Lüfter und Kühlkomponenten von Staub befreit. Eine Sichtprüfung und Temperaturkontrolle sind je nach Umfang möglich.",
        terms: ["ablauf der pc reinigung", "wie funktioniert eine pc reinigung", "wie läuft die pc reinigung"],
      },
      en: {
        question: "How does PC cleaning work?",
        answer: "Blackridge first discusses your PC’s condition and what you would like cleaned. Dust is then removed from inside the case and from accessible fans and cooling components. A visual inspection and temperature checks are possible depending on the agreed scope.",
        terms: ["how does a pc cleaning work", "how does computer cleaning work", "pc cleaning process"],
      },
    },
    {
      id: "deep-cleaning", category: "pricing", links: ["pricing#intensiv-preis"], specificity: 2, overrides: ["cleaning"],
      de: {
        question: "Was kostet die Intensivreinigung?",
        answer: `Intensivreinigung: ${de.deepCleaning}\n\nSie umfasst eine erweiterte Innenreinigung, den Wechsel der Wärmeleitpaste an den vereinbarten Komponenten und eine Temperaturkontrolle. Ob die Paste im Richtpreis enthalten ist, steht in der Offerte.`,
        terms: ["intensivreinigung", "intensiv reinigung", "wärmeleitpaste", "waermeleitpaste"],
      },
      en: {
        question: "How much does deep cleaning cost?",
        answer: `Deep cleaning: ${en.deepCleaning}\n\nIt includes extended interior cleaning, thermal paste replacement on agreed components and a temperature check. The quote states whether the paste is included in the indicative price.`,
        terms: ["deep cleaning", "deep clean", "thermal paste", "repaste"],
      },
    },
    {
      id: "build", category: "services", links: ["services#aufbau", "pricing#aufbau-preis"],
      weak: ["bauen", "baut", "aufbau", "zusammenstellen", "zusammenstellung", "zusammenbau", "zusammenbauen",
        "build", "builds", "assemble", "assembly"],
      context: ["pc", "pcs", "pc s", "computer", "computers", "rechner", "workstation", "workstations", "gaming"],
      shortQueries: ["PC-Aufbau", "Zusammenbau", "einen Zusammenbau", "Was kostet der Zusammenbau?", "Assembly", "PC build",
        "How much does assembly cost?"],
      de: {
        question: "Kann ich einen PC zusammenstellen lassen?",
        answer: `Blackridge stellt Gaming-PCs, Office-PCs und Workstations passend zu Ihrem Einsatzzweck und Budget zusammen. Der Aufbau umfasst eine grundlegende Funktionsprüfung.\n\nRichtpreis für Zusammenstellung und Aufbau: ${de.build}`,
        terms: ["neuen computer", "neuer computer", "neuen pc", "neuer pc", "individuelle pc builds", "möchte einen gaming pc", "gaming pc auf bestellung"],
      },
      en: {
        question: "Can you build a custom PC?",
        answer: `Blackridge builds gaming PCs, office PCs and workstations to suit your needs and budget. Assembly includes a basic function check.\n\nIndicative price for a custom build: ${en.build}`,
        terms: ["custom pc", "new computer", "new pc", "building a pc", "a custom build"],
      },
    },
    {
      id: "parts", category: "services", links: ["services#faq"],
      requires: [["komponenten", "teile", "hardware", "grafikkarte", "parts", "components", "graphics card"]],
      de: {
        question: "Kann ich eigene Komponenten mitbringen?",
        answer: "Eigene oder bereits vorhandene Teile können für einen PC-Aufbau oder ein Upgrade verwendet werden. Vor dem Einbau prüft Blackridge, ob die Teile zum System passen.",
        terms: ["eigene", "eigenen", "meine", "vorhandene", "vorhandenen", "mitbringen", "wiederverwenden"],
      },
      en: {
        question: "Can I provide my own components?",
        answer: "You can provide your own parts for a PC build or upgrade. Blackridge checks whether the parts are compatible with the system before installing them.",
        terms: ["own", "existing", "bring", "reuse", "my parts", "my hardware", "already have"],
      },
    },
    {
      id: "advice", category: "services", links: ["services#beratung", "pricing#beratung-preis"],
      weak: ["beratung", "advice", "consultation", "recommendations", "help choosing"], context: [...pcContext, "zusammenbau"],
      shortQueries: ["Beratung", "Kaufberatung", "Was kostet die Beratung?", "Advice", "How much does advice cost?"],
      de: {
        question: "Bietet Blackridge Kaufberatung an?",
        answer: `Blackridge berät Sie bei der PC- und Hardwareauswahl und bei Upgrades. Die Empfehlungen richten sich nach Ihren Anforderungen und Ihrem Budget. Richtpreis: ${de.advice}.`,
        terms: ["kaufberatung", "hardwareberatung", "kaufempfehlung", "teile auswählen", "welche hardware", "was kaufen", "hardwareauswahl",
          "welchen computer soll ich kaufen", "auswahl der komponenten", "auswahl von komponenten"],
      },
      en: {
        question: "Does Blackridge offer purchase advice?",
        answer: `Blackridge offers advice on choosing a PC, selecting parts and deciding which upgrades are worthwhile for your needs and budget. Indicative price: ${en.advice}.`,
        terms: ["buying advice", "which parts", "what hardware", "choosing components", "choose the parts", "pick the components"],
      },
    },
    {
      id: "windows", category: "pricing", links: ["pricing#windows-preis"],
      weak: ["windows"], context: ["installation", "install", "installieren", "einrichten", "setup", "pc", "preis", "kostet", "cost"],
      shortQueries: ["Windows"],
      de: {
        question: "Was kostet eine Windows-Installation?",
        answer: `Windows-Installation: ${de.windows}\n\nSie umfasst die grundlegende Einrichtung, Basistreiber und eine Funktionsprüfung. Windows-Lizenzen sind separat zu berücksichtigen.`,
        terms: ["betriebssystem installieren", "windows installation", "windows einrichten"],
      },
      en: {
        question: "How much does Windows installation cost?",
        answer: `Windows installation: ${en.windows}\n\nIt includes basic setup, essential drivers and a function check. Windows licences are separate.`,
        terms: ["install windows", "windows setup", "operating system installation"],
      },
    },
    {
      id: "upgrade", category: "pricing", links: ["pricing#upgrade-preis", "services#beratung"],
      weak: ["replace", "swap", "ersetzen", "austauschen", "austausch", "einbauen"],
      context: ["graphics card", "gpu", "grafikkarte", "ram", "arbeitsspeicher", "prozessor"],
      de: {
        question: "Was kostet ein Hardware-Upgrade?",
        answer: `Hardware-Upgrade: ${de.upgrade}\n\nEs umfasst die Kompatibilitätsprüfung, den Einbau oder Austausch und eine grundlegende Funktionsprüfung. Hardware und Ersatzteile werden separat verrechnet.`,
        terms: ["upgrade", "aufrüsten", "aufruesten", "aufrüstung", "aufruestung", "grafikkarte austauschen", "ram einbauen"],
      },
      en: {
        question: "How much does a hardware upgrade cost?",
        answer: `Hardware upgrade: ${en.upgrade}\n\nIt includes a compatibility check, fitting or replacing parts and a basic function check. Hardware and spare parts are charged separately.`,
        terms: ["upgrade", "upgrading", "replace graphics card", "install ram", "hardware replacement"],
      },
    },
    {
      id: "services", category: "services", general: true, links: ["services", "services#faq"],
      de: {
        question: "Welche Dienstleistungen bietet Blackridge an?",
        answer: `Das Angebot von Blackridge Technical:\n\n${facts.de.services.map(service => "• " + service).join("\n")}`,
        terms: ["dienstleistungen", "leistungen", "angebot", "was bietet blackridge", "was bietet ihr an"],
      },
      en: {
        question: "What services does Blackridge offer?",
        answer: `Blackridge Technical offers:\n\n${facts.en.services.map(service => "• " + service).join("\n")}`,
        terms: ["services", "what do you offer", "help with pcs", "what does blackridge offer"],
      },
    },
    {
      id: "pricing", category: "pricing", general: true, links: ["pricing"],
      shortQueries: ["Kosten", "Preise", "Preis", "Was kostet das?", "Was kostet es?", "Wie teuer ist das?", "Pricing", "Prices",
        "Cost", "How much does it cost?", "How much?", "How much do you charge?"],
      de: {
        question: "Wo finde ich die Preisübersicht?",
        answer: "Die Preisübersicht enthält unverbindliche Richtpreise in CHF. Hardware, Ersatzteile und zusätzliches Material werden separat berücksichtigt. Den konkreten Preis erfahren Sie in der Offerte.",
        terms: ["preisübersicht", "preisuebersicht", "preisliste", "richtpreise"],
      },
      en: {
        question: "Where can I find your prices?",
        answer: "The price list gives indicative prices in CHF. Hardware, spare parts and extra materials are separate. Your quote shows the price for your specific request.",
        terms: ["price list", "your pricing", "your prices", "indicative prices"],
      },
    },
    {
      id: "contact", category: "contact", general: true, links: ["contact#contact-channel"],
      de: {
        question: "Wie kann ich eine Anfrage stellen?",
        answer: formAvailable
          ? "Für Fragen zu den Dienstleistungen oder eine unverbindliche Offerte können Sie das Kontaktformular verwenden oder per E-Mail oder WhatsApp schreiben. Die Kontaktseite zeigt alle Wege."
          : "Für Fragen zu den Dienstleistungen oder eine unverbindliche Offerte erreichen Sie Blackridge per E-Mail oder WhatsApp. Der Versand über das Kontaktformular ist derzeit pausiert.",
        terms: ["kontakt", "kontaktformular", "anfrage", "anschreiben", "whatsapp", "e mail", "kontaktieren", "erreichen", "nachricht senden"],
      },
      en: {
        question: "How can I make an enquiry?",
        answer: formAvailable
          ? "For questions about services or a no-obligation quote, you can use the contact form or get in touch by email or WhatsApp. All options are on the contact page."
          : "For questions about services or a no-obligation quote, you can reach Blackridge by email or WhatsApp. Contact form submissions are currently paused.",
        terms: ["contact", "contact form", "enquiry", "inquiry", "get in touch", "whatsapp", "email", "message you"],
      },
    },
    {
      id: "process", category: "contact", links: ["services#ablauf", "contact#contact-channel"],
      weak: ["offerte", "angebot", "quote", "estimate"], context: pcContext,
      shortQueries: ["Ablauf", "Wie läuft das ab?", "Kann ich dazu eine Offerte anfragen?", "Kann ich eine Offerte anfragen?",
        "Können Sie mir eine Offerte machen?", "Can I get a quote?", "Can I request a quote?"],
      de: {
        question: "Wie läuft eine Anfrage ab?",
        answer: "Zuerst schildern Sie Ihr Anliegen. Danach besprechen wir die passende Lösung, die Kosten und das Vorgehen. Sie erhalten eine unverbindliche Offerte. Nach Ihrer Bestätigung folgen die vereinbarten Arbeiten und die Übergabe.",
        terms: ["wie läuft eine anfrage", "wie funktioniert die anfrage", "unverbindliches angebot", "auftrag erteilen"],
      },
      en: {
        question: "What is the enquiry process?",
        answer: "Start by telling Blackridge what you need. You’ll discuss the solution, costs and next steps and receive a no-obligation quote. Once you approve it, Blackridge carries out the agreed work and arranges the handover.",
        terms: ["enquiry process", "inquiry process", "how to place an order"],
      },
    },
  ];
}

// Conversation topics refer to existing FAQ IDs. Only an explicit topic can be
// carried into a later question. The compact answers are for definite combinations.
export const conversationTopics = {
  diagnostics: {
    members: ["diagnostics", "diagnostics-price", "diagnostics-process", "diagnostics-scope", "repair-unavailable"],
    price: "diagnostics-price", process: "diagnostics-process", scope: "diagnostics", repair: "repair",
    replies: ["diagnosisPrice", "repairIncluded", "contact"],
  },
  repair: {
    members: ["repair", "repair-price"],
    price: "repair-price", process: "diagnostics-process", scope: "repair", repair: "repair",
    replies: ["repairPrice", "diagnosisPrice", "contact"],
  },
  cleaning: {
    members: ["cleaning", "cleaning-process"],
    price: "cleaning", process: "cleaning-process", scope: "cleaning-process",
    replies: ["cleaningPrice", "cleaningScope", "contact"],
  },
  deepCleaning: {
    members: ["deep-cleaning"],
    price: "deep-cleaning", process: "cleaning-process", scope: "deep-cleaning",
    replies: ["cleaningScope", "contact"],
  },
  build: {
    members: ["build", "parts"],
    price: "build", process: "process", scope: "build",
    replies: ["buildPrice", "parts", "contact"],
  },
  advice: {
    members: ["advice"],
    price: "advice", process: "process", scope: "advice",
    replies: ["advicePrice", "contact"],
  },
  windows: { members: ["windows"], price: "windows", scope: "windows", replies: ["contact"] },
  upgrade: { members: ["upgrade"], price: "upgrade", scope: "upgrade", replies: ["parts", "contact"] },
};

export const followUps = {
  diagnosisPrice: { id: "diagnostics-price", intent: "price", de: "Was kostet die Diagnose?", en: "How much does diagnosis cost?" },
  repairIncluded: { id: "repair", intent: "repair", de: "Ist die Reparatur enthalten?", en: "Is the repair included?" },
  repairPrice: { id: "repair-price", intent: "price", de: "Was kostet eine Reparatur?", en: "How much does repair cost?" },
  buildPrice: { id: "build", intent: "price", de: "Was kostet der Zusammenbau?", en: "How much does assembly cost?" },
  parts: { id: "parts", intent: "scope", de: "Kann ich eigene Komponenten mitbringen?", en: "Can I bring my own components?" },
  cleaningPrice: { id: "cleaning", intent: "price", de: "Was kostet die Reinigung?", en: "How much does cleaning cost?" },
  cleaningScope: { id: "cleaning-process", intent: "scope", de: "Was wird gereinigt?", en: "What gets cleaned?" },
  advicePrice: { id: "advice", intent: "price", de: "Was kostet die Beratung?", en: "How much does the advice cost?" },
  contact: { id: "contact", intent: "contact", de: "Wie kann ich Kontakt aufnehmen?", en: "How can I get in touch?" },
};

export const symptomChoices = [
  { id: "diagnostics", de: "Mein PC startet nicht", en: "My PC won’t start" },
  { id: "diagnostics", de: "Mein PC stürzt ab", en: "My PC keeps crashing" },
  { id: "diagnostics", de: "Mein PC ist ungewöhnlich langsam", en: "My PC is unusually slow" },
];

const { de, en } = facts;
export const compactAnswers = {
  build: {
    de: `PC-Zusammenstellung und Aufbau: ${de.prices.build}\nBlackridge stimmt die Komponenten auf Ihren Bedarf und Ihr Budget ab und prüft die Grundfunktion. Hardware, Lizenzen und Zusatzleistungen werden separat verrechnet.`,
    en: `Custom PC planning and assembly: ${en.prices.build}\nBlackridge selects parts for your needs and budget and checks the basic operation. Hardware, licences and extra services are charged separately.`,
  },
  advice: {
    de: `PC-Kaufberatung: ${de.prices.advice}\nBlackridge hilft bei der Auswahl von Komponenten, Komplettsystemen und passenden Upgrades.`,
    en: `PC buying advice: ${en.prices.advice}\nBlackridge helps you choose parts, complete systems and suitable upgrades.`,
  },
  cleaning: {
    de: `PC-Innenreinigung: ${de.prices.cleaning}\nSie umfasst zugängliche Bereiche im Gehäuse, Lüfter und Kühlkomponenten.`,
    en: `PC interior cleaning: ${en.prices.cleaning}\nIt covers accessible areas inside the case, fans and cooling components.`,
  },
  "deep-cleaning": {
    de: `Intensivreinigung: ${de.prices.deepCleaning}\nSie umfasst erweiterte Innenreinigung, Wärmeleitpastenwechsel und Temperaturkontrolle. Ob die Paste im Preis enthalten ist, steht in der Offerte.`,
    en: `Deep cleaning: ${en.prices.deepCleaning}\nIt includes extended cleaning, thermal paste replacement and a temperature check. The quote states whether thermal paste is included in the price.`,
  },
  diagnostics: {
    de: "Blackridge untersucht typische PC-Probleme wie Startfehler, Abstürze, Überhitzung oder eine ungewöhnlich langsame Leistung. Gezielte Prüfungen helfen, die Ursache einzugrenzen.",
    en: "Blackridge investigates common PC problems such as startup failures, crashes, overheating or unusually slow performance. Targeted checks help narrow down the cause.",
  },
  "diagnostics-price": {
    de: `Erstdiagnose: ${de.prices.diagnostics}\nBlackridge führt grundlegende Prüfungen durch und bespricht die Ergebnisse mit Ihnen. Bei umfangreicheren Prüfungen erfahren Sie Aufwand und Kosten vorab.`,
    en: `Initial diagnosis: ${en.prices.diagnostics}\nBlackridge runs basic checks and discusses the results with you. You’ll be told about the work and costs before any more extensive checks.`,
  },
  repair: {
    de: "Diagnose und Reparatur sind getrennte Leistungen. Blackridge offeriert die Reparatur individuell, verrechnet Ersatzteile separat und erledigt kostenpflichtige Zusatzarbeiten erst nach Ihrer Zustimmung.",
    en: "Diagnostics and repairs are separate services. Blackridge quotes repairs individually, charges separately for parts and only carries out additional paid work after your approval.",
  },
};
