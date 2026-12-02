import { compactAnswers, conversationTopics, followUps, otherDevices, symptomChoices } from "./faq-data.mjs";
import { containsMarkup, createFaqSearch, normalize, priceCue } from "./faq-match.mjs";

const contextLifetimeMs = 5 * 60_000;
const outsideDevices = new RegExp("\\b(?:" + otherDevices.join("|") + ")\\b");
const outsideServices = /\b(?:website (?:bauen|entwickeln|design)|webdesign|webentwicklung|softwareentwicklung|software entwickeln|build a website|develop (?:an app|software)|software development)\b/;
const generalHelp = /^(?:(?:ich brauche|ich benotige) hilfe mit meinem (?:pc|computer|rechner)|(?:i need|can you) help with my (?:pc|computer))$/;
const vagueProblem = /^(?:(?:mein pc|mein computer|mein rechner) (?:macht probleme|hat probleme|spinnt)|my (?:pc|computer) (?:has problems|is having problems|is acting up))$/;
const alternatives = /\b(?:oder|or|statt|instead)\b/;
const cleaning = /\b(?:reinig\w*|saubern|clean\w*)\b/;
const repairOrDiagnosis = /\b(?:repar\w*|repair\w*|diagnos\w*|fix\w*)\b/;
const availability = /\b(?:freie termine?|termin frei|termine? verfugbar|haben sie (?:heute |morgen |diese woche )?zeit|availability|available (?:today|tomorrow|this week|next week)|appointment slots?|free (?:today|tomorrow|this week))\b/;

function followUpIntent(query) {
  const question = query.replace(/^(?:und|and) /, "").replace(/ (?:ungefahr|etwa|roughly)$/, "");
  if (/^(?:was kostet (?:das|es|die dann)|wie teuer ist (?:das|es)|how much(?: (?:is it|is that|does it cost|does that cost))?|what does (?:it|that) cost)$/.test(question)) return "price";
  if (/^(?:wie (?:lauft|funktioniert) (?:das|es)(?: ab)?|how does (?:it|that) work|what happens next)$/.test(question)) return "process";
  if (/^(?:was ist (?:dabei|enthalten|inbegriffen)|was umfasst (?:das|es)|what(?: is| s) included|what does (?:it|that) include)$/.test(question)) return "scope";
  if (/^(?:ist die reparatur (?:dabei|enthalten|inbegriffen)|ist eine reparatur (?:dabei|enthalten)|muss ich (?:das |noch )?(?:freigeben|genehmigen)|(?:do i need to approve|is (?:the )?repair (?:included|covered)))(?: (?:dann|separat|it))?$/.test(question)) return "repair";
  return "";
}

export function createConversation(entries, language, now = () => Date.now()) {
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  const search = createFaqSearch(entries);
  const topicFor = new Map(Object.values(conversationTopics).flatMap(topic => topic.members.map(id => [id, topic])));
  let topic;
  let combinedTopics = [];
  let asked = false;
  let lastTurn = 0;

  function reset() {
    topic = undefined;
    combinedTopics = [];
    asked = false;
    lastTurn = 0;
  }

  function option(id, intent) {
    const match = intent && Object.values(followUps).find(reply => reply.id === id && reply.intent === intent);
    return { id, intent, label: match ? match[language] : byId.get(id)[language].question };
  }

  function answer(entry, intent = "", retainedTopic) {
    const { id } = entry;
    topic = retainedTopic ?? topicFor.get(id);
    combinedTopics = [];
    asked = false;
    const copy = entry[language].answer;
    let text = copy;
    if (id === "diagnostics") {
      text = compactAnswers.diagnostics[language] + "\n\n" + compactAnswers["diagnostics-price"][language];
    } else if (intent === "price" || id === "repair") {
      text = compactAnswers[id]?.[language] ?? copy;
    }
    const choices = (topic?.replies ?? []).map(key => followUps[key])
      .filter(reply => reply.id !== id || (reply.intent === "price" && intent !== "price"))
      .slice(0, 3).map(reply => ({ id: reply.id, label: reply[language], intent: reply.intent }));
    return { kind: "answer", text, ids: [id], links: entry.links, choices };
  }

  function fallback(kind = "fallback") {
    reset();
    return { kind };
  }

  function clarify(kind, choices) {
    topic = undefined;
    combinedTopics = [];
    if (asked) return fallback("contact");
    asked = true;
    return { kind, choices };
  }

  function reply(input) {
    if (now() - lastTurn > contextLifetimeMs) reset();
    lastTurn = now();
    const query = normalize(input);
    if (!query || containsMarkup(input)) return fallback();
    if (outsideDevices.test(query) || outsideServices.test(query)) return fallback("outside");

    const { matches, combined, partial, tooMany } = search(input);
    const scope = matches.find(entry => entry.id === "diagnostics-scope");
    if (scope) return answer(scope);
    if (availability.test(query)) return fallback("availability");
    if (alternatives.test(query) && cleaning.test(query) && repairOrDiagnosis.test(query)) {
      return clarify("care", [option("cleaning"), option("diagnostics")]);
    }
    if (tooMany || partial) return fallback("complex");
    if (matches.length > 1) {
      const ids = matches.map(entry => priceCue.test(query) && entry.id === "diagnostics" ? "diagnostics-price" : entry.id);
      if (combined && ids.every(id => compactAnswers[id])) {
        topic = undefined;
        asked = false;
        combinedTopics = [...new Set(ids.map(id => topicFor.get(id)).filter(Boolean))];
        return { kind: "combined", ids, text: ids.map(id => compactAnswers[id][language]).join("\n\n"),
          links: [...new Set(ids.map(id => byId.get(id).links[0]))] };
      }
      return clarify("clarify", matches.map(entry => option(entry.id)));
    }

    const [match] = matches;
    const intent = followUpIntent(query);
    const explicit = match && !(intent && ["pricing", "process"].includes(match.id));
    if (explicit) return answer(match, intent === "repair" ? intent : priceCue.test(query) ? "price" : "");
    if (intent && topic?.[intent]) return answer(byId.get(topic[intent]), intent, topic);
    if (intent && combinedTopics.length) {
      const options = [...new Set(combinedTopics.map(item => item[intent]).filter(Boolean))];
      if (options.length === 1) return answer(byId.get(options[0]), intent);
      if (options.length > 1) return clarify("clarify", options.map(id => option(id, intent)));
    }
    if (match) return answer(match);
    if (generalHelp.test(query)) return clarify("help", ["build", "cleaning", "diagnostics"].map(option));
    if (vagueProblem.test(query)) {
      return clarify("symptoms", symptomChoices.map(choice => ({ id: choice.id, label: choice[language] })));
    }
    return fallback(asked ? "contact" : "fallback");
  }

  function choose({ id, intent }) {
    const entry = byId.get(id);
    if (!entry) return fallback();
    lastTurn = now();
    return answer(entry, intent);
  }

  return { reply, choose, reset };
}

