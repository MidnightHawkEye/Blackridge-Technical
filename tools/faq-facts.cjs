const priceIds = {
  build: "aufbau-preis", advice: "beratung-preis", cleaning: "reinigung-preis",
  diagnostics: "diagnose-preis",
  windows: "windows-preis", deepCleaning: "intensiv-preis", upgrade: "upgrade-preis",
};
const troubleshootingIds = [
  "diagnose", "diagnosekosten", "reparaturkosten", "nicht-reparierbar", "geraetedaten", "diagnoseablauf",
];

function plain(markup) {
  return markup.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

function required(source, pattern, label) {
  const match = source.match(pattern);
  if (!match) throw new Error("FAQ facts: could not find " + label);
  return match[1];
}

function getFacts(pricing, services) {
  const prices = Object.fromEntries(Object.entries(priceIds).map(([key, id]) => {
    const pattern = new RegExp('id="' + id + '"[^>]*>[^<]*</(?:h2|dt)>\\s*<(?:p|dd) class="price-(?:value|list-value)">([\\s\\S]*?)</(?:p|dd)>');
    return [key, plain(required(pricing, pattern, id))];
  }));
  const list = required(services, /<details[^>]*id="faq-service-list"[^>]*>[\s\S]*?<ul>([\s\S]*?)<\/ul>/, "service list");
  const serviceList = Array.from(list.matchAll(/<li>([\s\S]*?)<\/li>/g), ([, item]) => plain(item));
  if (!serviceList.length) throw new Error("FAQ facts: the service list is empty");
  const troubleshooting = Object.fromEntries(troubleshootingIds.map(id => {
    const markup = required(services, new RegExp('<details[^>]*id="faq-' + id + '"[^>]*>([\\s\\S]*?)</details>'), id);
    const question = plain(required(markup, /<summary>([\s\S]*?)<\/summary>/, id + " question"));
    const paragraphs = Array.from(markup.matchAll(/<p>([\s\S]*?)<\/p>/g), ([, paragraph]) => plain(paragraph));
    if (!paragraphs.length || paragraphs.some(paragraph => !paragraph)) throw new Error("FAQ facts: empty answer for " + id);
    return [id, { question, answer: paragraphs.join("\n\n") }];
  }));
  return { prices, services: serviceList, troubleshooting };
}

module.exports = { getFacts };
