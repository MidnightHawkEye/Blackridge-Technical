const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { test } = require("node:test");
const { getFacts } = require("./faq-facts.cjs");

const conversationData = Promise.all([
  import("../js/faq-data.mjs"), import("../js/faq-conversation.mjs"),
]).then(([{ getFaqEntries, followUps }, { createConversation }]) => ({
  make: (language = "de", now) => createConversation(getFaqEntries(true), language, now),
  followUps,
}));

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

test("six troubleshooting answers quote the operator and preserve the source paragraphs", async () => {
  const { entries, facts } = await data;
  const mapping = { diagnostics: "diagnose", "diagnostics-price": "diagnosekosten", repair: "reparaturkosten",
    "repair-unavailable": "nicht-reparierbar", "device-data": "geraetedaten", "diagnostics-process": "diagnoseablauf" };
  for (const language of ["de", "en"]) {
    assert.equal(Object.keys(facts[language].troubleshooting).length, 6);
    for (const [intent, id] of Object.entries(mapping)) {
      const { question, answer } = entries.find(entry => entry.id === intent)[language];
      const source = facts[language].troubleshooting[id];
      const [opening, closing] = language === "de" ? ["«", "»"] : ["“", "”"];
      assert.equal(question, source.question);
      assert.match(answer, /^Dario Hasler /);
      assert.ok(answer.endsWith("\n\n" + opening + source.answer + closing));
    }
    const process = entries.find(entry => entry.id === "diagnostics-process");
    assert.ok(process.links.includes("contact#contact-channel"));
    assert.doesNotMatch(process[language].answer, /vorbeibringen|einschicken|drop off|ship your/i);
  }
});

test("repair, quote and purchase advice do not suggest unrelated services", async () => {
  const { match } = await data;
  for (const question of [
    "Reparieren Sie Smartphones?",
    "Was kostet die Reparatur meines Smartphones?",
    "What does it cost to repair my phone?",
    "Do you fix tablets?",
    "Can you repair my PC and my phone?",
    "Mein Handy startet nicht mehr.",
    "Can I get a quote for a garden fence?",
    "Was kostet eine Finanzberatung?",
    "How much does financial advice cost?",
    "Können Sie meinen Tisch zusammenbauen?",
    "Can you assemble a bookshelf?",
  ]) assert.deepEqual(match(question), [], question);
});

test("natural wording and independently recognised questions work in both languages", async () => {
  const { match } = await data;
  for (const [question, topics] of [
    ["Ich möchte einen Gaming-PC.", ["build"]],
    ["Mein PC ist sehr staubig.", ["cleaning"]],
    ["Können Sie meinen Computer warten?", ["cleaning"]],
    ["PC startet nich", ["diagnostics"]],
    ["My computer is extremely slow.", ["diagnostics"]],
    ["How does the diagnosis work?", ["diagnostics-process"]],
    ["Was kostet eine PC-Reinigung und eine Fehlerdiagnose?", ["cleaning", "diagnostics-price"]],
    ["What does a PC cleaning and a diagnosis cost?", ["cleaning", "diagnostics-price"]],
    ["Ich brauche Beratung und einen Zusammenbau.", ["advice", "build"]],
    ["I need buying advice and a custom build.", ["advice", "build"]],
  ]) assert.deepEqual(match(question).map(entry => entry.id).sort(), topics, question);
});

test("chat privacy is distinct from data on the PC and cleaning process is distinct from price", async () => {
  const { match } = await data;
  for (const [question, topic] of [
    ["Wie lange speichert der Chat meine Daten?", "chat-privacy"],
    ["Does this chat store my personal data?", "chat-privacy"],
    ["Soll ich vor einer Diagnose ein Backup erstellen?", "device-data"],
    ["Wie läuft eine PC-Reinigung ab?", "cleaning-process"],
    ["How does PC cleaning work?", "cleaning-process"],
  ]) assert.deepEqual(match(question).map(entry => entry.id), [topic], question);
  assert.deepEqual(match("Does this chat store my personal data?")[0].links, ["privacy"]);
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

test("follow-up phrases resolve price, scope, process and repair in the current topic", async () => {
  const { make } = await conversationData;
  const de = make();
  assert.match(de.reply("Mein PC startet nicht mehr.").text, /CHF 50/);
  const repair = de.reply("Ist die Reparatur dabei?");
  assert.deepEqual(repair.ids, ["repair"]);
  assert.match(repair.text, /getrennte Leistungen/);
  assert.match(repair.text, /Zustimmung/);
  assert.deepEqual(de.reply("Bieten Sie PC-Reinigung an?").ids, ["cleaning"]);
  assert.match(de.reply("Was kostet das?").text, /CHF 70/);
  assert.deepEqual(de.reply("Was ist enthalten?").ids, ["cleaning-process"]);
  assert.deepEqual(de.reply("Wie läuft das ab?").ids, ["cleaning-process"]);
  assert.deepEqual(de.reply("Was kostet PC-Zusammenbau?").ids, ["build"]);
  assert.match(de.reply("Was kostet das?").text, /CHF 120/);
  assert.deepEqual(de.reply("Wo kann ich Kontakt aufnehmen?").ids, ["contact"]);
  assert.deepEqual(de.reply("Wie lange speichert der Chat meine Daten?").ids, ["chat-privacy"]);
  const en = make("en");
  assert.deepEqual(en.reply("Do you offer PC cleaning?").ids, ["cleaning"]);
  assert.match(en.reply("How much is it?").text, /PC interior cleaning: From CHF 70/);
  assert.deepEqual(en.reply("What’s included?").ids, ["cleaning-process"]);
  assert.deepEqual(en.reply("How does it work?").ids, ["cleaning-process"]);
});

test("context expires and can be cleared with reset or an unrelated question", async () => {
  const { make } = await conversationData;
  let time = 1000;
  const bot = make("de", () => time);
  bot.reply("PC-Reinigung");
  assert.deepEqual(bot.reply("Was kostet das?").ids, ["cleaning"]);
  time += 5 * 60_000 + 1;
  assert.deepEqual(bot.reply("Was kostet das?").ids, ["pricing"]);
  bot.reply("PC-Reinigung");
  bot.reset();
  assert.deepEqual(bot.reply("Was kostet das?").ids, ["pricing"]);
  bot.reply("PC-Reinigung");
  assert.equal(bot.reply("Wie ist das Wetter?").kind, "fallback");
  assert.deepEqual(bot.reply("Was kostet das?").ids, ["pricing"]);
  assert.deepEqual(make("en").reply("How much?").ids, ["pricing"]);
});

test("outside services, missing availability and markup take priority over the previous topic", async () => {
  const { make } = await conversationData;
  for (const [query, kind] of [
    ["Reparieren Sie auch Smartphones?", "outside"],
    ["Can you repair a tablet and clean my PC?", "outside"],
    ["Can you develop an app and repair my PC?", "outside"],
    ["Do you have any availability for PC cleaning?", "availability"],
    ["<b>Was kostet die Diagnose?</b>", "fallback"],
    ["<> & % !", "fallback"],
  ]) {
    const bot = make();
    bot.reply("Fehlerdiagnose");
    const result = bot.reply(query);
    assert.equal(result.kind, kind, query);
    assert.equal(result.ids, undefined, query);
    assert.deepEqual(bot.reply("Was kostet das?").ids, ["pricing"]);
  }
  for (const query of ["Bieten Sie Datenrettung an?", "Do you offer penetration testing?",
    "Können Sie meinen Unternehmensserver verwalten?"]) {
    const bot = make();
    bot.reply("Fehlerdiagnose");
    assert.deepEqual(bot.reply(query).ids, ["diagnostics-scope"]);
  }
});

test("uncertain questions get one targeted prompt and then a contact route", async () => {
  const { make } = await conversationData;
  const bot = make();
  const help = bot.reply("Ich brauche Hilfe mit meinem Computer.");
  assert.equal(help.kind, "help");
  assert.deepEqual(help.choices.map(choice => choice.id), ["build", "cleaning", "diagnostics"]);
  assert.equal(bot.reply("Ich bin mir nicht sicher.").kind, "contact");
  const symptoms = bot.reply("Mein Computer macht Probleme.");
  assert.equal(symptoms.kind, "symptoms");
  assert.equal(new Set(symptoms.choices.map(choice => choice.label)).size, 3);
  assert.deepEqual(bot.choose(symptoms.choices[0]).ids, ["diagnostics"]);
  assert.equal(bot.reply("Diagnose oder Reparatur?").kind, "clarify");
  assert.equal(bot.reply("Diagnose oder Reparatur?").kind, "contact");
});

test("follow-up choices in both languages point to supported FAQ answers", async () => {
  const { make, followUps } = await conversationData;
  for (const language of ["de", "en"]) {
    for (const [name, choice] of Object.entries(followUps)) {
      const bot = make(language);
      assert.ok(choice[language], name);
      assert.deepEqual(bot.choose(choice).ids, [choice.id]);
    }
    const diagnostic = make(language).reply("Fehlerdiagnose");
    assert.deepEqual(diagnostic.choices.map(choice => choice.id), ["diagnostics-price", "repair", "contact"]);
    assert.equal(diagnostic.choices[0].label, followUps.diagnosisPrice[language]);
  }
});

test("locally recognised typos and colloquial wording preserve conservative matches", async () => {
  const { make } = await conversationData;
  for (const query of ["PC startet nich", "Computer kaputt", "Rechner geht ned", "bluscreen", "PC ZU HEISS?!",
    "LÜFTER LAUT", "PC hängt ständig", "Computer friert ein", "pc wont start", "blue scren",
    "computer keeps crashin", "pc too hot", "computer not working"]) {
    assert.deepEqual(make().reply(query).ids, ["diagnostics"], query);
  }
  assert.deepEqual(make("en").reply("how much diagnostik").ids, ["diagnostics-price"]);
  for (const query of ["p", "go", "ware", "How much is my flight?"]) {
    assert.equal(make("en").reply(query).kind, "fallback", query);
  }
});

test("clear combinations use shared prices, alternatives remain open and mixed topics stay cautious", async () => {
  const { make } = await conversationData;
  for (const [language, question] of [
    ["de", "Was kostet eine PC-Reinigung und eine Fehlerdiagnose?"],
    ["en", "How much does a PC cleaning and a diagnosis cost?"],
  ]) {
    const bot = make(language);
    const answer = bot.reply(question);
    assert.equal(answer.kind, "combined");
    assert.deepEqual(answer.ids, ["cleaning", "diagnostics-price"]);
    assert.deepEqual([...answer.text.matchAll(/CHF (\d+)/g)].map(match => match[1]), ["70", "50"]);
    const followUp = bot.reply(language === "de" ? "Was kostet das?" : "How much is it?");
    assert.equal(followUp.kind, "clarify");
    assert.equal(followUp.choices.length, 2);
  }
  const build = make().reply("Können Sie einen PC zusammenbauen und mir vorher bei der Auswahl der Komponenten helfen?");
  assert.equal(build.kind, "combined");
  assert.deepEqual(build.ids, ["build", "advice"]);
  const three = make().reply("Was kostet eine PC-Reinigung und eine Fehlerdiagnose und ein neuer PC?");
  assert.equal(three.kind, "combined");
  assert.equal(three.ids.length, 3);
  const care = make().reply("Mein PC ist laut und wird sehr heiss. Kann man ihn reinigen oder muss er repariert werden?");
  assert.equal(care.kind, "care");
  assert.deepEqual(care.choices.map(choice => choice.id), ["cleaning", "diagnostics"]);
  assert.equal(make("en").reply("Can you clean my PC and teach me to play chess?").kind, "complex");
  assert.equal(make("en").reply("Can you clean my PC and do a diagnosis and teach me to play chess?").kind, "complex");
});
