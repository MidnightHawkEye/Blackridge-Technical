const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { test } = require("node:test");
const { getFacts } = require("./faq-facts.cjs");

const data = Promise.all([
  import("../js/faq-data.mjs"),
  import("../js/faq-match.mjs"),
  import("../js/faq-facts.mjs"),
]).then(([{ getFaqEntries, suggestions, routes }, { createMatcher, normalize }, { facts }]) => {
  const entries = getFaqEntries(false);
  return { entries, match: createMatcher(entries), normalize, facts, routes, suggestions, getFaqEntries };
});

test("German cleaning variants, typos and punctuation", async () => {
  const { match } = await data;
  for (const question of ["Was kostet eine PC-Reinigung?", "Wie teuer ist es, meinen Computer reinigen zu lassen?",
    "Reinigt ihr auch Gaming-PCs?", "Ich möchte meinen Rechner reinigen lassen.", "PC putzen Preis?",
    "Was kostet eine Innenreinigung?", "PC REINGUNG???", "Wann kann ich meinen Rechner säubern lassen?"]) {
    assert.deepEqual(match(question).map(item => item.id), ["cleaning"], question);
  }
});

test("English variants, personal parts and specific cleaning type", async () => {
  const { match } = await data;
  for (const [question, id] of [
    ["How much does PC cleaning cost?", "cleaning"], ["Can you clean my gaming PC?", "cleaning"],
    ["My computer needs a cleanig.", "cleaning"], ["Can you assemble a gaming PC?", "build"],
    ["I need a new computer.", "build"], ["Baut ihr PCs zusammen?", "build"], ["Ich brauche einen neuen Computer.", "build"],
    ["Can I bring my own PC components?", "parts"], ["Kann ich eigene Hardware mitbringen?", "parts"],
    ["Reinigung mit Wärmeleitpaste am PC?", "deep-cleaning"], ["Waermeleitpaste erneuern?", "deep-cleaning"],
    ["Do you install Windows?", "windows"], ["Can you replace my graphics card?", "upgrade"],
    ["Kann ich dazu eine Offerte anfragen?", "process"], ["How can I get in touch?", "contact"],
  ]) assert.deepEqual(match(question).map(item => item.id), [id], question);
});

test("ties show choices and unsupported questions do not select a topic", async () => {
  const { match, normalize } = await data;
  assert.equal(normalize("  GRÖSSE, Lüfter!  "), "grosse lufter");
  assert.deepEqual(match("Can you clean and build PCs?").map(item => item.id).sort(), ["build", "cleaning"]);
  for (const question of ["", "!!!", "Wie ist das Wetter?", "How much is my flight?", "Build a website", "Can you clean my car?",
    "Do you clean windows?", '<img src=x onerror="window.bad=true">']) {
    assert.deepEqual(match(question), [], question);
  }
});

test("diagnostics, repairs and repair conditions resolve separately in both languages", async () => {
  const { match } = await data;
  const queries = {
    diagnostics: [
      "Mein PC startet nicht.", "Mein Computer fährt nicht hoch.", "Mein Computer stürzt ab.", "Mein PC wird zu heiss.",
      "Habt ihr einen Troubleshooting-Service?", "Mein Computer zeigt einen Bluescreen.",
      "My PC won’t boot.", "The screen is black.", "The PC has a black screen.", "My computer keeps crashing.",
      "The PC overheats.", "PC ist langsam", "Windows-Probleme", "Hardwarefehler",
    ],
    "diagnostics-price": ["Was kostet eine Diagnose?", "What do diagnostics cost?", "Preis Fehlerdiagnose",
      "Was kostet Troubleshooting?", "Diagnosepauschale", "Erstdiagnose", "Kosten für PC-Prüfung"],
    repair: [
      "Könnt ihr meinen PC reparieren?", "Ist die Reparatur im Preis enthalten?",
      "Can you repair my PC?", "Are repairs included in the diagnostic fee?",
      "Muss ich zuerst einer Reparatur zustimmen?", "Do I need to approve the repair first?",
      "Muss ich die Ersatzteile selbst bezahlen?", "Are replacement parts included?",
    ],
    "repair-price": ["Was kostet die Fehlerbehebung?", "Was kostet es, meinen PC reparieren zu lassen?", "How much does a PC repair cost?"],
    "repair-unavailable": ["Was passiert, wenn mein PC nicht reparierbar ist?", "What if my PC can't be repaired?"],
    "device-data": ["Was passiert mit meinen persönlichen Daten?", "Should I back up my data?", "Dateien auf dem PC", "Datenverlust"],
    "diagnostics-process": ["Wie läuft die Diagnose ab?", "Muss ich den Computer vorbeibringen?", "Was wird untersucht?",
      "Was passiert nach der Diagnose?", "Do I have to bring my PC?", "What happens after diagnosis?"],
    "diagnostics-scope": ["Repariert ihr Unternehmensserver?", "Do you offer professional data recovery?", "Do you repair a server?"],
  };
  for (const [id, questions] of Object.entries(queries)) {
    for (const question of questions) {
      assert.deepEqual(match(question).map(item => item.id), [id], question);
    }
  }
  assert.deepEqual(match("Diagnose oder Reparatur?").map(item => item.id).sort(), ["diagnostics", "repair"]);
});

test("the diagnostics price is distinct from a repair quote", async () => {
  const { entries, facts } = await data;
  assert.equal(facts.de.prices.diagnostics, "Ab CHF 50.–");
  assert.equal(facts.en.prices.diagnostics, "From CHF 50.–");
  for (const language of ["de", "en"]) {
    const diagnostic = entries.find(entry => entry.id === "diagnostics-price")[language].answer;
    const repair = entries.find(entry => entry.id === "repair-price")[language].answer;
    const price = facts[language].prices.diagnostics.match(/CHF \d+/)[0];
    assert.ok(diagnostic.includes(price));
    assert.ok(repair.includes(price));
    assert.match(repair, /zwei separate Leistungen|separate services/);
    assert.match(repair, /damit verbundenen Kosten|costs involved/);
    assert.match(repair, /Zustimmung|approval/);
  }
});

test("six troubleshooting answers are shared with the page and preserve paragraph boundaries", async () => {
  const { entries, facts } = await data;
  const mapping = { diagnostics: "diagnose", "diagnostics-price": "diagnosekosten", repair: "reparaturkosten",
    "repair-unavailable": "nicht-reparierbar", "device-data": "geraetedaten", "diagnostics-process": "diagnoseablauf" };
  for (const language of ["de", "en"]) {
    assert.equal(Object.keys(facts[language].troubleshooting).length, 6);
    for (const [intent, id] of Object.entries(mapping)) {
      const { question, answer } = entries.find(entry => entry.id === intent)[language];
      assert.deepEqual({ question, answer }, facts[language].troubleshooting[id]);
      assert(answer.includes("\n\n"));
      assert.match(answer, language === "de" ? /\bich\b/i : /\bI\b/u);
    }
    const process = entries.find(entry => entry.id === "diagnostics-process");
    assert.ok(process.links.includes("contact#contact-channel"));
    assert.doesNotMatch(process[language].answer, /vorbeibringen|einschicken|drop off|ship your/i);
  }
});

test("all suggestions resolve, both languages point to existing routes and anchors", async () => {
  const { entries, match, routes, suggestions } = await data;
  const site = path.join(__dirname, "..");
  for (const language of ["de", "en"]) {
    for (const id of suggestions) {
      const item = entries.find(entry => entry.id === id);
      assert.equal(match(item[language].question)[0]?.id, id);
    }
    for (const entry of entries) {
      assert.ok(entry[language].answer.length > 0);
      for (const destination of entry.links) {
        const [section, id] = destination.split("#");
        const html = await fs.readFile(path.join(site, routes[language][section], "index.html"), "utf8");
        if (id) assert.ok(html.includes('id="' + id + '"'), destination);
      }
    }
  }
});

test("prices and services match the rendered pages, and contact copy follows the form status", async () => {
  const { facts, getFaqEntries, routes } = await data;
  for (const language of ["de", "en"]) {
    const read = name => fs.readFile(path.join(__dirname, "..", routes[language][name], "index.html"), "utf8");
    assert.deepEqual(facts[language], getFacts(await read("pricing"), await read("services")));
  }
  const contact = enabled => getFaqEntries(enabled).find(entry => entry.id === "contact");
  assert.match(contact(false).de.answer, /derzeit pausiert/);
  assert.match(contact(false).en.answer, /currently paused/);
  assert.match(contact(true).de.answer, /Kontaktformular verwenden/);
  assert.match(contact(true).en.answer, /use the contact form/);
});
