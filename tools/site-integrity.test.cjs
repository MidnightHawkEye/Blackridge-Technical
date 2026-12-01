const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { domain } = require("../site.config.json");

const root = path.resolve(__dirname, "..");
const site = new URL("https://" + domain);
const pages = [
  ["/", "/en/"], ["/leistungen/", "/en/services/"], ["/preise/", "/en/pricing/"],
  ["/ueber-mich/", "/en/about/"], ["/kontakt/", "/en/contact/"],
  ["/impressum/", "/en/imprint/"], ["/datenschutz/", "/en/privacy/"],
];
const files = new Set(fs.readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && !entry.parentPath.split(path.sep).includes(".git"))
  .map(entry => path.relative(root, path.join(entry.parentPath, entry.name)).replaceAll(path.sep, "/")));

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function resolveFile(url) {
  const file = decodeURIComponent(url.pathname).slice(1);
  return !file || file.endsWith("/") ? file + "index.html" : file;
}

function verifyReference(value, base, source, resource) {
  const url = new URL(value.replaceAll("&amp;", "&"), base);
  if (resource) assert.equal(url.origin, site.origin, source + " has a third-party resource");
  if (url.origin !== site.origin) return;
  const file = resolveFile(url);
  assert.ok(files.has(file), source + " has a missing or wrongly cased target: " + value);
  if (url.hash && /\.(?:html|svg)$/.test(file)) {
    const id = decodeURIComponent(url.hash.slice(1));
    assert.ok(read(file).includes('id="' + id + '"'), source + " has a missing fragment: " + value);
  }
}

test("all HTML links, responsive images, SVG references and CSS assets resolve at the domain root", () => {
  for (const file of files) {
    if (file.endsWith(".html")) {
      const html = read(file);
      const pagePath = file.replace(/(^|\/)index\.html$/, "$1");
      const location = new URL("/" + pagePath, site);
      const base = new URL(html.match(/<base href="([^"]+)"/)?.[1] ?? location, site);
      for (const match of html.matchAll(/<([a-z][\w-]*)\b([^<>]*)>/gi)) {
        const [, tag, attributes] = match;
        for (const [, key, value] of attributes.matchAll(/\b(href|src)="([^"]+)"/g)) {
          verifyReference(value, base, file, key === "src" || ["use", "link"].includes(tag));
        }
        const srcset = attributes.match(/\bsrcset="([^"]+)"/)?.[1];
        if (srcset) for (const item of srcset.split(",")) verifyReference(item.trim().split(/\s+/)[0], base, file, true);
      }
    } else if (file.endsWith(".css")) {
      for (const [, value] of read(file).matchAll(/\burl\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
        verifyReference(value.trim(), new URL("/" + file, site), file, true);
      }
    }
  }
});

test("both languages point to their matching translated route and canonical", () => {
  for (const pair of pages) {
    const [de, en] = pair;
    for (const [index, route] of pair.entries()) {
      const file = resolveFile(new URL(route, site));
      const html = read(file);
      assert.ok(html.includes('<html lang="' + (index ? "en" : "de-CH") + '">'), file);
      const switcher = html.match(/<nav class="language-switch"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
      assert.ok(switcher, file + " has no language switcher");
      const switchTargets = [...switcher.matchAll(/<a href="([^"]+)"/g)].map(([, href]) =>
        new URL(href, new URL(route, site)).pathname);
      assert.deepEqual(switchTargets, pair, file);
      if (domain !== "BLACKRIDGE_DOMAIN") {
        assert.ok(html.includes('<link rel="canonical" href="' + new URL(route, site).href + '">'), file);
        for (const [language, alternate] of [["de-CH",de],["en",en],["x-default",de]]) {
          assert.ok(html.includes('hreflang="' + language + '" href="' + new URL(alternate, site).href + '"'), file);
        }
      }
    }
  }
});

test("HTTPS metadata, sitemap membership and the legacy aliases match the release routes", () => {
  const expected = pages.slice(0,5).flat().map(route => "https://" + domain + route);
  const sitemap = read("sitemap.xml");
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url), expected);
  for (const route of pages.slice(5).flat()) {
    assert.ok(read(resolveFile(new URL(route,site))).includes('<meta name="robots" content="noindex">'), route);
  }
  if (domain !== "BLACKRIDGE_DOMAIN") {
    assert.ok(read("robots.txt").includes("Sitemap: https://" + domain + "/sitemap.xml"));
    assert.equal(read("CNAME").trim(), domain);
  }
  for (const [file,destination] of [["impressum.html","impressum/"],["datenschutz.html","datenschutz/"]]) {
    assert.ok(read(file).includes('content="0; url=' + destination + '"'), file);
  }
  assert.ok(read("404.html").includes('<base href="/">'));
});

test("browser pages enforce the same early CSP without inline scripts or styles", () => {
  const policies = new Set();
  for (const file of files) {
    if (!file.endsWith(".html")) continue;
    const html = read(file);
    const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert.ok(policy && policy.index < html.search(/<\/head>/), file);
    const firstAsset = html.search(/<(?:script|link)\b/i);
    assert.ok(firstAsset < 0 || policy.index < firstAsset, file + " loads an asset before setting CSP");
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>|<(?:style)\b|\bstyle="/i);
    policies.add(policy[1]);
  }
  assert.equal(policies.size, 1);
});

