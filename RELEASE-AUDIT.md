# Blackridge Technical v1.0 – Release-Audit

**Empfehlung: NOT READY FOR RELEASE.** Der lokale Release-Kandidat besteht die technischen Funktionstests und erreicht die Lighthouse-Ziele. Dario hat die Formspree-Zustellung ins richtige Postfach auf der Live-Domain bestätigt. Offen sind die Freigabe des Hosting-Einsatzes und die Abnahme des Release-Kandidaten nach seiner Veröffentlichung.

Audit vom 28. November 2026. Ausgangspunkt war der saubere Zweig `main` bei `3220289ed5718417f493a6dfc8eba97ecaafee52` im eigenständigen Repository `MidnightHawkEye/Blackridge-Technical`. Die Vorher- und Nachher-Prüfungen liefen aus getrennten lokalen Kopien. Der bestehende Commit ist der lokale Sicherungspunkt und enthält sämtliche entfernten Originaldateien.

### Architektur und Inventar

| Bereich | Aufbau |
| --- | --- |
| Seiten | 14 statische Seiten, sieben pro Sprache. Dazu zwei Rechtstext-Aliasse und eine zweisprachige Fehlerseite. |
| Darstellung | Fünf Stylesheets, Systemschriften, WebP-Bilder, PNG-Markenzeichen und SVG-Symbole. |
| JavaScript | Mobile Navigation und Scroll-Reveal, Flux auf der Startseite, Lightbox und Circuit Challenge auf der Über-mich-Seite, lokale FAQ-Suche und Formspree-Client. |
| Werkzeuge | Der Node-Generator pflegt die englischen Seiten, Sprachlinks, Metadaten und aus Preis- und Leistungsseiten abgeleitete FAQ-Fakten. |
| Hosting | GitHub Pages aus `main` im Stammverzeichnis mit `.nojekyll`, `CNAME`, `robots.txt` und `sitemap.xml`. Die kanonische Domain steht in `site.config.json`. |

## 1. Gefundene Probleme

| Priorität | Befund | Ergebnis |
| --- | --- | --- |
| Wichtig | Der mobile Inhalt sprang nach dem Laden des Navigationsskripts. Lighthouse mass einen Layout-Shift von 0,119. | Vorbereitete mobile Menüposition im CSS. Im Nachtest lag CLS bei 0. |
| Wichtig | `Dario-profile.webp` enthielt tatsächlich ein 1,23-MB-PNG. Drei häufig geladene Kartenbilder liessen sich zusätzlich verkleinern. | Vier Bilder im bestehenden Ausschnitt und in ihren ursprünglichen Abmessungen neu als WebP codiert. |
| Wichtig | Der veröffentlichte Stand liefert eine HTTPS-Website, setzt aber keine Content Security Policy. | Der Kandidat setzt eine frühe Meta-CSP auf allen HTML-Seiten. Die produktive Bestätigung steht nach Freigabe des Kandidaten an. |
| Wichtig | Die Datenschutzhinweise beschrieben Browser-Speicher, aber die lokale Verarbeitung durch FAQ und Spiel nicht ausdrücklich. | Die beobachtete Datenverarbeitung ist in beiden Sprachfassungen ergänzt. |
| Wichtig, Zustellung bestätigt | Dario hat eine Anfrage über das veröffentlichte Kontaktformular abgeschickt und den Eingang im vorgesehenen Postfach bestätigt. | Lokal wurden Erfolg, Ablehnung, Wiederholung und Schutz vor Doppelversand geprüft. Die Formspree-Kontoeinstellungen wurden im Audit nicht eingesehen. |
| Geringfügig | Die Leistungs-FAQ enthielt ungültig verschachtelte Absatz-Tags. | Die zusätzlichen Tags sind entfernt. Inhalte, Anker und Datenextraktion wurden geprüft. |
| Geringfügig | Frühere Bildvarianten, alte CSS-Selektoren und zwei ungenutzte Reveal-Stufen lagen noch im Projekt. | Bereinigung gemäss Abschnitt 3. |

Die Prüfungen ergaben keinen reproduzierbaren kritischen Anwendungsfehler im lokalen Kandidaten. Offen bleiben der vorgesehene geschäftliche Einsatz und die Abnahme des bereinigten Stands auf der Live-Domain.

## 2. Durchgeführte Korrekturen

- In `css/style.css` bleibt die mobile Navigation vor Ausführung des verzögerten Skripts ausserhalb des Layoutflusses. Bei deaktiviertem JavaScript bleibt die statische Navigation sichtbar und bedienbar. Desktop-Navigation, bestehende Menülogik und Animationen bleiben erhalten.
- Der Sprachgenerator setzt auf regulären Seiten, der 404-Seite und beiden Rechtstext-Aliassen dieselbe CSP vor Styles und Skripten. Sie erlaubt lokale Skripte, Bilder und Stylesheets. Netzwerkabrufe per JavaScript sind für den eigenen Ursprung und Formspree zugelassen. Das Formular verwendet weiterhin den kontrollierten HTTPS-AJAX-Versand. Der Telefonnummern-Link im Impressum verwendet jetzt eine CSS-Klasse.
- Die deutsche Datenschutzseite und ihre Übersetzungsdaten beschreiben den Seiten-Arbeitsspeicher für FAQ und Spiel. Anbieterangaben, Kontaktdaten, vorhandene Datenschutzaussagen, Impressumsinhalt und Formular-ID wurden beibehalten.
- Der Dienstleistungsabschnitt `faq-service-list` enthält valide Absätze und dieselbe Liste. Beide Sprachversionen und die FAQ-Fakten wurden mit dem bestehenden Generator geprüft.
- Das Porträt und drei Kartenfotos erhalten echte WebP-Codierung unter ihren bisherigen Pfaden. Die Bildmotive, Ausschnitte, Abmessungen und Alternativtexte bleiben erhalten.
- Die README kennzeichnet den Stand als **Blackridge Technical v1.0 – Release Candidate** und dokumentiert lokale Entwicklung, Technologien, Ordnerstruktur und den bestehenden Veröffentlichungsweg. Im Ausgangsstand gab es kein Changelog.
- Vier Tests in `tools/site-integrity.test.cjs` sichern interne Links und Fragmente, SVG-Referenzen, `srcset`, CSS-Bildpfade, exakte Dateinamen, Sprachpaare, Canonical, Sitemap und die frühe CSP ab. Die Tests haben keine zusätzlichen Abhängigkeiten.

## 3. Entfernte Dateien und Funktionen

| Datei in `assets/images/` | Begründung |
| --- | --- |
| `hero-setup-768.webp` | Frühere Hero-Variante. Das aktuelle `srcset` nutzt nur die Varianten `hero-setup-eisblau*`. |
| `hero-setup-blau-864.webp` | Nicht referenzierte Variante des früheren blauen Heroes. |
| `hero-setup-blau-1200.webp` | Nicht referenzierte Variante des früheren blauen Heroes. |
| `hero-setup-blau.webp` | Nicht referenziertes früheres Hero-Original. |
| `hero-setup.webp` | Frühere Hero-Datei ohne Verweise. |
| `kontakt-alpenpanorama-960.webp` | CSS verwendet die Nachtfassung für den schmalen Viewport. |
| `kontakt-alpenpanorama.webp` | CSS verwendet die Nachtfassung für den breiten Viewport. |
| `pc-am-arbeitsplatz.webp` | Kein Verweis in Karten, Galerie, CSS oder SEO. |
| `pc-glasgehaeuse.webp` | Kein Verweis in Karten, Galerie, CSS oder SEO. |
| `toolbar-berge-links.webp` | Alte linke Header-Grafik ohne Verweis. |
| `toolbar-berge-rechts.webp` | Alte rechte Header-Grafik ohne Verweis. |

Die elf Dateien summierten sich auf **749’378 Byte**. Die Prüfung erfasste HTML, CSS, JavaScript, SVG, JSON, Generatoren und Sitemap sowie dynamische Pfadbildung und beide Sprachen. Das öffentlich adressierbare `assets/logo/blackridge.svg` bleibt als möglicher Cleanup-Kandidat erhalten. Eine entfernte Nutzung durch andere Websites lässt sich aus dem Blackridge-Repository allein nicht ausschliessen.

In `css/style.css` entfielen die nachweislich unreferenzierten Klassen `.pricing-notice`, `.price-notice-copy`, `.footer-copyright` und `.legal-note` sowie die Stufen 3 und 4 von `data-reveal-step`. Die bestehenden dynamisch gesetzten Klassen und benutzten Zustände wurden beibehalten. Es wurde keine Anwendungsfunktion aus JavaScript entfernt.

## 4. Performance

Lighthouse **13.4.1**, Headless Chrome **158**, Windows. Je ein Labordurchlauf pro Profil und Stand an der lokalen deutschen Startseite. Mobile Simulation und Desktop-Preset mit den Lighthouse-Standardeinstellungen. Die Werte sind keine Feldmessung.

| Profil | Performance vorher → nachher | Accessibility | Best Practices | SEO | LCP | CLS | Transfer |
| --- | --- | ---: | ---: | ---: | --- | --- | --- |
| Smartphone | 90 → **94** | 100 → 100 | 100 → 100 | 100 → 100 | 3,08 → 3,00 s | 0,119 → 0,000 | 644 → 616 kB |
| Desktop | 100 → **100** | 100 → 100 | 100 → 100 | 100 → 100 | 0,76 → 0,74 s | 0,000 → 0,000 | 716 → 689 kB |

Total Blocking Time war in allen vier Aufrufen 0 ms. Das Porträt sank von **1’226’545 auf 70’842 Byte**. Die drei Kartenbilder zusammen sanken von **364’124 auf 336’734 Byte**. Übernommene Website-Dateien ohne Auditbericht sanken von 4,65 MB auf rund 2,73 MB.

Die Startgrafik hat responsive Quellen und `fetchpriority="high"`. Galerie und Bilder unterhalb des Einstiegs verwenden Lazy Loading. Das zentrale CSS blockiert die erste Darstellung erwartungsgemäss. Der mobile LCP von 3,00 s bleibt ein Messpunkt für reale Verbindungen. Aus Lighthouse-Hinweisen zu ungenutztem CSS während des Erstaufrufs wurden keine Rückschlüsse auf die dynamischen Funktionen gezogen. Der veröffentlichte Stand liefert `Cache-Control: max-age=600`. Cache und Sicherheitsheader sind beim bestehenden GitHub-Pages-Hosting hostseitig vorgegeben.

## 5. Funktionstests

| Test | Ergebnis |
| --- | --- |
| Automatisierte Tests | **24 bestanden.** Die bestehenden Tests decken FAQ, Pfadfindung, vorgeschriebene Prüfpunkte, Mindestdrehungen, Hinweise, Score und Ränge ab. Vier neue Tests prüfen die statische Website-Integrität. |
| Routen und responsive Darstellung | **84 reguläre Chromium-Aufrufe**, 14 Seiten bei 360, 390, 768, 1024, 1440 und 1920 CSS-Pixeln. Zusätzlich zwölf echte lokale 404-Antworten, zwei Rechtstext-Aliasse und 72 lokale URLs. Kein horizontaler Seitenüberlauf, keine fehlenden eingebundenen Dateien und keine JavaScript-Fehler im Testlauf. |
| Zoom und Browser | Edge 158 bei 100, 125 und 200 Prozent entsprechenden Viewport- und Pixeldichte-Einstellungen. Vier repräsentative Seiten pro Einstellung ohne horizontales Überlaufen oder abgeschnittene geprüfte Überschriften und Labels. |
| Flux und Reveal | Canvas-Pixel wurden bei Mausbewegung gezeichnet. Die Spur lief nach dem Verlassen des Bereichs aus. Nach dem Fade waren keine weiteren Animationsframes aktiv. Bei reduzierter Bewegung war der Flux-Canvas entfernt. Scroll-Reveal wurde durch Scrollen ausgelöst. |
| Circuit Challenge | Falscher Einstieg blieb geschlossen. Die richtige Folge öffnete das Spiel. Alle drei Level wurden in Deutsch per simuliertem Smartphone-Touch und in Englisch per Desktop-Maus gelöst. Die durchgespielte Route hatte 10, 21 und 33 Drehungen. Summe **4’340 Punkte**, Rang **BLACKRIDGE MASTER**. Geprüft wurden feste Elemente, Hinweisabzug, Wiederholen und das Rücksetzen der Wertung. |
| FAQ, Galerie und Menüs | Mobile Navigation, passende Sprachziele, FAQ- und Preis-Akkordeons, Lightbox-Wechsel und Escape. FAQ-Tastaturfokus und Rückgabe an den Öffner geprüft. Mehrdeutige Fragen lieferten Auswahlmöglichkeiten. Eingegebener Markup-Text blieb im Chat reiner Text. Browser-Testläufe hatten keine unerwarteten externen Anfragen oder persistenten FAQ- bzw. Spielstände. |
| Formular und WhatsApp | Pflichtfelder, E-Mail, Betreff, Datenschutz-Checkbox, simulierte Ablehnung, Wiederholung, Erfolg und gesperrter Doppelversand auf Deutsch und Englisch geprüft. Die Checkbox war im abgefangenen Request nicht enthalten. WhatsApp-Linkziele im Kontakt und Impressum wurden geprüft. Die automatisierten Tests fingen alle POST-Anfragen ab. Dario bestätigte separat die Live-Zustellung ins richtige Postfach. |
| Barrierefreiheit | axe-core **4.13.0** meldete in 22 geprüften Ansichten mit den Regeln WCAG 2 A/AA und 2.1 A/AA keine Verstösse. Menüs, Fokus, Tastaturbedienung, Dialoge und reduzierte Bewegung wurden zusätzlich funktional geprüft. Bei deaktiviertem JavaScript blieb das mobile Menü bedienbar. |
| Live-Stand und externe Ziele | Der veröffentlichte Stand lieferte alle 14 HTTPS-Seiten, zentrale Assets und zwei echte 404-Antworten. HTTP und `www` leiteten zur HTTPS-Hauptdomain weiter. 17 öffentliche HTTPS-Links wurden per HTTP-Anfrage geprüft. Drei Formspree-Seiten beantworteten HEAD mit 500 und einen normalen GET mit 200. |
| Sicherheitsprüfung | Der Browser-Kandidat lief mit aktiver CSP. FAQ-Darstellung verwendet `textContent`, der Versand nutzt HTTPS und verzichtet auf Anbieter-Cookies. Es wurden keine erkennbaren Zugangsdaten gefunden. Die Formspree-Formular-ID ist Teil der öffentlichen Client-Integration. Die Sicherheitsprüfung enthielt keine offensiven Scans und versandte keine Live-Testnachricht. |

Nicht durchgeführt wurden ein physischer iOS- oder Android-Gerätetest, Safari/Firefox, ein manueller Screenreader-Test und Feldmessungen. Die Live-Zustellung ist durch Darios Rückmeldung dokumentiert. Ein separater Abgleich mit dem Formspree-Dashboard ist nicht dokumentiert. Die Browsertests simulierten Touch und unterschiedliche Bildschirmbreiten. Der Produktivtest bestätigt das bisherige Deployment. Er kann die noch unveröffentlichten Änderungen am Kandidaten nicht abnehmen.

## 6. Offene Punkte vor der Freigabe

1. **Formspree-Kontoeinstellungen abgleichen.** Der Eingang im richtigen Postfach ist für den aktuellen Live-Stand bestätigt. Die Domaineinschränkung, serverseitige Validierung und die Benachrichtigungsregeln wurden im Dashboard nicht separat geprüft. [Formspree zur Domaineinschränkung](https://help.formspree.io/articles/form-and-project-settings/restrict-to-domain/)
2. **Hosting-Einsatz klären.** Blackridge zeigt Preise und nimmt Offertanfragen entgegen. GitHub Pages schränkt das Hosting von Online-Geschäften und Websites mit primär kommerziellen Transaktionen ein. Vor der offiziellen geschäftlichen Freigabe die Eignung für den konkreten Betrieb klären. [GitHub-Pages-Nutzungsgrenzen](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
3. **Anbieter- und Datenschutzangaben bestätigen.** Die technische Datenverarbeitung wurde mit den vorhandenen Hinweisen abgeglichen. Auftragsbearbeitung, Empfängerpostfach, tatsächliche Weiterleitungen, Löschpraxis und grenzüberschreitende Verarbeitung bedürfen einer Prüfung anhand der aktiven Kontoeinstellungen. [EDÖB zur Informationspflicht](https://www.edoeb.admin.ch/de/informationspflicht)
4. **Kandidaten nach Freigabe auf der Domain abnehmen.** Zusätzlich zu den bereits bestätigten HTTPS-Routen die neue CSP, die aktualisierten Datenschutzseiten und die produktive Kontaktstrecke prüfen. Eine Meta-CSP kann keine Einbettung über `frame-ancestors` verhindern. Diese Einschränkung des aktuellen statischen Hostings ist dokumentiert.

## 7. Release-Empfehlung

**NOT READY FOR RELEASE.** Für den lokalen Kandidaten sind die wesentlichen Seitentests erfolgreich und die gemessenen Lighthouse-Werte erreichen die Ziele. Die produktive Kontaktzustellung des bestehenden Stands ist bestätigt. Offen bleiben der vorgesehene Hosting-Einsatz und die Abnahme des freigegebenen Release-Kandidaten auf der produktiven Domain.
