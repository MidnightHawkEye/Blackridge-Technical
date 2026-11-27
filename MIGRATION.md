# Blackridge Technical – Migrationsbericht

Stand 27. November 2026. Phase 1 ist lokal abgeschlossen. Die Domain steht bis zur Bestätigung als `BLACKRIDGE_DOMAIN` in `site.config.json`. Der Ordner ist als separates Repository vorbereitet. Git, GitHub Pages, DNS und Formspree-Kontoeinstellungen wurden in dieser Phase nicht konfiguriert.

## Eigenständige Kopie

```text
Blackridge-Technical/
├── index.html, 404.html
├── leistungen/, preise/, ueber-mich/, kontakt/
├── impressum/, datenschutz/
├── impressum.html, datenschutz.html
├── en/                   Englische Startseite und sechs Unterseiten
├── assets/, css/, js/
├── tools/                Übersetzungen, Generator und bestehende Tests
├── site.config.json, .nojekyll, robots.txt, sitemap.xml
└── README.md, MIGRATION.md
```

86 Dateien aus dem Blackridge-Ordner wurden übernommen. Dazu gehören 17 HTML-Dateien, 43 Bild- und SVG-Dateien, fünf Stylesheets, 13 Browser-Skripte und Module sowie acht weitere Dateien für Werkzeuge, Übersetzungen, Sitemap und README. Vier Dateien kamen hinzu. Die Kopie enthält insgesamt 90 Dateien. Die Ausgangsdateien im DARIO.exe-Projekt wurden über Dateihashes abgeglichen.

Die bestehenden relativen Pfade für Seiten, Sprachwechsel, Bilder, Skripte und FAQ-Ziele funktionieren im Stammverzeichnis. Die 404-Seite löst ihre Links und Assets von `/` aus auf. Das zugehörige Skript erkennt englische Fehlerpfade anhand von `/en/`. Die ausschliesslich für die Einbettung in DARIO.exe benötigte 404-Ladelogik entfällt in der Kopie. Links zu DARIO.exe in der Design- und Entwicklungsangabe bleiben als bewusste externe Verweise erhalten.

Der vorhandene Sprachgenerator verwendet den zentralen Hostnamen für Canonical, hreflang, Open Graph, Sitemap und den Sitemap-Verweis in `robots.txt`. Solange der Hostname aussteht, enthält die Vorschau `noindex` und keine absoluten Canonical-, hreflang- oder Open-Graph-Ziele. Die Sitemap mit Platzhalter wird in dieser Phase nicht über `robots.txt` angekündigt. In der späteren Ausgabe enthält sie zehn indexierbare Seiten. Impressum, Datenschutz und 404 behalten ihr bisheriges `noindex`. Die Website enthält keine vorhandenen strukturierten JSON-LD-Daten.

## Lokale Tests

- 28 Seitenaufrufe für alle 14 regulären Seiten auf Desktop und Smartphone plus vier Aufrufe fehlender URLs. Der lokale Vorschau-Server lieferte die eigene Fehlerseite mit HTTP 404 auch unter verschachtelten URLs. Beide alten Rechtstextadressen leiteten auf die jeweiligen Seiten weiter.
- 72 lokale URLs und ihre vorhandenen Sprungziele, Bilder und Pfade geprüft. Im Browserlauf gab es keine JavaScript-Fehler, fehlenden Assets oder unbeabsichtigten externen Anfragen.
- Sprachwechselziele, mobile Navigation, FAQ-Vorschläge und Antworten, Preis-Akkordeons, Galerie und Lightbox, Scroll-Reveal und Flux geprüft. Circuit Challenge liess sich über das Easter Egg starten. Hinweise und Drehungszähler reagierten. Die 20 bestehenden automatisierten Tests für FAQ, Schaltungen und Bewertung bestanden. Sie decken alle drei Circuit-Levels und die Ergebnisberechnung ab.
- Formularvalidierung, Datenschutz-Checkbox und Datenschutzlinks sowie die deutschen und englischen Erfolgsmeldungen geprüft. Vier POST-Anfragen wurden im Browser abgefangen und mit einer lokalen Scheinantwort beantwortet. Die Formspree-Konfiguration blieb bytegenau erhalten. WhatsApp-Ziele in Kontakt und Impressum wurden auf korrektes Linkformat und Tab-Verhalten geprüft. Es wurde keine Nachricht versendet.
- Ein separater Testlauf mit einer reservierten Testdomain bestätigte die SEO-Ausgabe. Der Generator ist reproduzierbar und der Veröffentlichungsaufruf mit `--require-domain` meldet einen Fehler, solange der Platzhalter gesetzt ist.

## Phase 2 nach Freigabe

1. **Domain bestätigen.** Entscheide, ob die registrierte Hauptdomain oder `www` die öffentliche Hauptadresse sein soll. Trage den bestätigten Hostnamen ohne Protokoll und Pfad in `site.config.json` ein. Führe im neuen Projekt `node tools/build-languages.cjs --require-domain` aus. Prüfe, ob die erzeugten Seiten und die Sitemap auf genau diesen Host zeigen.
2. **Repository erstellen.** In GitHub über **New repository** unter `MidnightHawkEye` das Repository `Blackridge-Technical` anlegen. Die Initialisierung mit README, Lizenz und .gitignore leer lassen, da der lokale Ordner bereits Dateien enthält. Sichtbarkeit passend zum Tarif wählen. GitHub Pages ist bei GitHub Free in öffentlichen Repositories verfügbar. Prüfe vor der Freigabe die GitHub-Pages-Nutzungsbedingungen für den geplanten geschäftlichen Einsatz. [Publishing Source und Verfügbarkeit](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [GitHub-Pages-Nutzungsgrenzen](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
3. **Domain im GitHub-Konto verifizieren.** In den persönlichen GitHub-Einstellungen **Pages → Add a domain** öffnen. Den von GitHub angezeigten TXT-Eintrag beim DNS-Anbieter setzen, dann **Verify** wählen. [GitHub-Anleitung zur Domainverifizierung](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
4. **Ersten Stand veröffentlichen.** Den Inhalt dieses Projektordners nach Freigabe auf den Branch `main` des neuen Repositories pushen. Im neuen Repository unter **Settings → Pages → Build and deployment** **Deploy from a branch**, **main**, **/(root)** wählen. `.nojekyll` ermöglicht die direkte Auslieferung der statischen Dateien. Unter **Custom domain** den bestätigten primären Host speichern. Bei Branch-Veröffentlichung legt GitHub die neue `CNAME` im Stammverzeichnis an. Den GitHub-Commit anschliessend lokal übernehmen. [GitHub-Anleitung für die Veröffentlichungsquelle](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [GitHub-Anleitung für die eigene Domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
5. **Erst danach DNS auf GitHub Pages zeigen lassen.** Ändere nur Einträge der neuen Blackridge-Domain. Bestehende MX-, Mail-TXT- und Verifizierungs-Einträge bleiben für ihre jeweiligen Dienste bestehen. [GitHub-DNS-Vorgaben](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

| Variante | Name | Typ | Ziel |
| --- | --- | --- | --- |
| Hauptdomain | `@` | `A` | Vier Einträge `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| Hauptdomain alternativ | `@` | `ALIAS` oder `ANAME` | `midnighthawkeye.github.io`, falls der DNS-Anbieter diesen Typ unterstützt |
| Hauptdomain, optionales IPv6 zusätzlich zu IPv4 | `@` | `AAAA` | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
| www-Subdomain | `www` | `CNAME` | `midnighthawkeye.github.io` ohne Repository-Pfad |

GitHub kann bei korrekt gesetzten Einträgen die jeweils andere Variante auf den gewählten Haupt-Host weiterleiten. Wildcard-DNS-Einträge vermeiden. Unter Windows die Einträge mit `Resolve-DnsName` für `A`, `AAAA` und `CNAME` prüfen. Sobald das Zertifikat ausgestellt ist, **Enforce HTTPS** aktivieren. [GitHub-Domainkonfiguration](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [GitHub-Anleitung zu HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)

6. **Produktiv prüfen.** Hauptdomain und `www`, HTTPS, deutsche und englische Pfade, einen fehlenden Pfad mit HTTP 404 sowie Canonical, Sitemap und robots.txt auf der echten Domain testen. Im bestehenden Formspree-Projekt prüfen, ob **Restrict to Domain** aktiv ist und welche Auswirkung die Umstellung auf das Formular der bisherigen Website hat. Nach Freigabe einen Test aus der neuen Domain durchführen und Formularbestätigung, Dashboard sowie Postfach prüfen. [Formspree-Domaineinschränkung](https://help.formspree.io/articles/form-and-project-settings/restrict-to-domain/)

## Alte Links und Weiterleitungen

| DARIO.exe-Datei | Spätere Anpassung |
| --- | --- |
| `index.html`, generiertes `de/index.html` | Ziel der Blackridge-Projektkarte auf die bestätigte Domain setzen. Die deutsche Version mit `node scripts/build-localized-pages.cjs` neu erzeugen. |
| `links/projects.json`, generiertes `links/index.html` | Projektziel aktualisieren und mit `node links/build.cjs` neu erzeugen. Das Hub-Logo lokal im Hub ablegen, bevor die alte Blackridge-Kopie entfernt wird. |
| `404.html` von DARIO.exe | Den Sonderfall für fehlende URLs unter dem bisherigen Blackridge-Pfad erst bei der späteren Umstellung berücksichtigen. Die reguläre DARIO.exe-404 bleibt für andere Pfade zuständig. |

Für die spätere Umstellung jede alte URL ihrer gleichwertigen neuen Route zuordnen. Beispielsweise geht `/blackridge/leistungen/` auf `/leistungen/` und `/blackridge/en/contact/` auf `/en/contact/` der neuen Domain. Die alten Rechtstextdateien gehen auf die entsprechenden Verzeichnisse. Ein echtes **HTTP 301** erfordert eine Antwort des Servers oder einer zusätzlichen Weiterleitungsinfrastruktur. Auf GitHub Pages ohne diese Infrastruktur können statische HTML-Seiten mit sofortigem **Meta-Refresh** und einem sichtbaren Ersatzlink weiterleiten. Dabei lädt der Browser zunächst die HTML-Seite. Das ist eine clientseitige Weiterleitung mit anderem HTTP-Status. Über Löschen oder Weiterleiten erst entscheiden, wenn das neue Angebot produktiv getestet ist. [Google Search Central zu Weiterleitungen](https://developers.google.com/search/docs/crawling-indexing/301-redirects)

## Beide Projekte mit Codex bearbeiten

In Codex für jede Website einen eigenen Chat im jeweiligen Projektordner öffnen. Für das Portfolio den Ordner `Website Dario` verwenden. Für Blackridge den separaten Ordner `Blackridge-Technical` wählen. Nach der GitHub-Freigabe verweist jeder Ordner auf sein eigenes Remote. Beim Start eines grösseren Auftrags lässt sich die Zuordnung mit `git rev-parse --show-toplevel` und `git remote -v` prüfen.
