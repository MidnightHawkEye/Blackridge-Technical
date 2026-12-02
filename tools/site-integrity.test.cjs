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

test("each canonical language page declares the actual Open Graph image and one set of page metadata", () => {
  const image = fs.readFileSync(path.join(root, "assets/images/hero-setup-eisblau.webp"));
  assert.equal(image.toString("ascii", 0, 4), "RIFF");
  assert.equal(image.toString("ascii", 8, 16), "WEBPVP8 ");
  assert.deepEqual([...image.subarray(23, 26)], [0x9d, 0x01, 0x2a]);
  const width = image.readUInt16LE(26) & 0x3fff;
  const height = image.readUInt16LE(28) & 0x3fff;

  for (const [de, en] of pages) {
    for (const [route, locale, alternate] of [[de, "de_CH", "en_GB"], [en, "en_GB", "de_CH"]]) {
      const html = read(resolveFile(new URL(route, site)));
      const head = html.split("</head>")[0];
      assert.equal([...head.matchAll(/<link rel="canonical"/g)].length, domain === "BLACKRIDGE_DOMAIN" ? 0 : 1, route);
      assert.equal([...head.matchAll(/<title>[^<]+<\/title>/g)].length, 1, route);
      assert.equal([...head.matchAll(/<meta name="description" content="[^"]+">/g)].length, 1, route);
      assert.doesNotMatch(head, /dario-exe\.ch\/blackridge(?:\/|["'])/, route);
      const properties = [...head.matchAll(/<meta property="(og:[^"]+)" content="([^"]+)">/g)].map(([, key, value]) => [key, value]);
      const og = new Map(properties);
      assert.equal(og.size, properties.length, route);
      assert.equal(og.get("og:locale"), locale);
      assert.equal(og.get("og:locale:alternate"), alternate);
      assert.equal(og.get("og:title"), head.match(/<title>([^<]+)<\/title>/)[1]);
      assert.equal(og.get("og:description"), head.match(/<meta name="description" content="([^"]+)">/)[1]);
      assert.equal(og.get("og:type"), "website");
      assert.equal(og.get("og:site_name"), "Blackridge Technical");
      if (domain === "BLACKRIDGE_DOMAIN") continue;
      assert.equal(og.get("og:url"), new URL(route, site).href);
      assert.equal(og.get("og:image"), new URL("/assets/images/hero-setup-eisblau.webp", site).href);
      assert.equal(og.get("og:image:type"), "image/webp");
      assert.equal(Number(og.get("og:image:width")), width);
      assert.equal(Number(og.get("og:image:height")), height);
      assert.match(og.get("og:image:alt"), locale === "de_CH" ? /drei Monitoren/ : /three monitors/);
      assert.equal([...head.matchAll(/<meta name="twitter:card" content="summary_large_image">/g)].length, 1, route);
    }
  }
});

test("favicon and Apple Touch Icon links declare the actual PNG dimensions on every page", () => {
  const expected = [["icon", 16], ["icon", 32], ["icon", 64], ["apple-touch-icon", 180]];
  for (const file of files) {
    if (!file.endsWith(".html")) continue;
    const head = read(file).split("</head>")[0];
    const icons = [...head.matchAll(/<link rel="(icon|apple-touch-icon)" href="([^"]+)"[^>]*sizes="(\d+)x\3">/g)];
    assert.deepEqual(icons.map(([, rel, , size]) => [rel, Number(size)]), expected, file);
    for (const [, , url, declaredSize] of icons) {
      const image = fs.readFileSync(path.join(root, resolveFile(new URL(url, site))));
      assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
      assert.equal(image.toString("ascii", 12, 16), "IHDR");
      assert.equal(image.readUInt32BE(16), Number(declaredSize), url);
      assert.equal(image.readUInt32BE(20), Number(declaredSize), url);
    }
  }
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

