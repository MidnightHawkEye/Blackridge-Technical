# Blackridge Technical · Technischer Audit und SEO

**02. Dezember 2026 · v1.0 · blackridge-technical.ch · DE-CH und EN**  
Arbeitszweig `main`, Ausgangscommit `d7c95c0`. Der Audit umfasst die vorhandenen uncommitteten Open-Graph- und Favicon-Ergänzungen. Die lokale Arbeitskopie und das veröffentlichte Deployment wurden getrennt geprüft.

## Bestandsaufnahme

85 Arbeitsdateien mit 17 HTML-Seiten, 5 CSS-, 9 JavaScript- und 4 MJS-Dateien, 27 WebP-Dateien, PNG-Favicons und SVG-Assets. Vierzehn reguläre Seiten werden von zwei Rechtstext-Aliassen und einer gemeinsamen zweisprachigen Fehlerseite ergänzt. Der Node-Generator pflegt die EN-Seiten, Metadaten und FAQ-Fakten. `site.config.json`, `CNAME` und `.nojekyll` bilden den bestehenden Publishing-Aufbau. Im geprüften Bestand gibt es kein npm-Paketmanifest, keinen Service Worker, kein Web-App-Manifest und keine versionierten GitHub-Actions-Workflows. Keine bytegleichen Dateien gefunden.

HTML, CSS und JavaScript wurden auf Referenzen, verwaiste Selektoren, DOM-Zustände und Ressourcen geprüft. Das FAQ-Modul setzt CSS-Klassen über einen Präfix zur Laufzeit. Lightbox-Vollbilder, SVG-Symbole, 404-Varianten und Spiel-UI sind bei statischer Suche leicht zu übersehen. Das eigenständige `assets/logo/blackridge.svg` hat keine gefundene Laufzeitreferenz. Es bleibt als Originalmarke und wegen möglicher externer Verlinkungen erhalten. Die auf den Seiten referenzierten PNG-/WebP-Bilder entsprechen dem tatsächlichen Format und dem deklarierten Seitenverhältnis.

## Technisches SEO

Alle 14 regulären Seiten und beide Aliasse lieferten live HTTP 200. `robots.txt` verweist auf die XML-Sitemap mit zehn beabsichtigt indexierbaren Seiten. Beide Sprachfassungen für Impressum und Datenschutz, die Aliasse und die 404-Datei sind mit `noindex` versehen und bleiben ausserhalb der Sitemap. Es gibt für die regulären Seiten selbstreferenzierende Canonicals und gegenseitige Sprachverweise mit `de-CH`, `en` und `x-default`. Deutsch ist der Standard. Die beiden Aliasse wechseln clientseitig zu ihren kanonischen Verzeichnissen. Bei `/en` und `/leistungen` wurde ein Redirect zum Slash-Pfad beobachtet. Falsch geschriebene Grossbuchstaben (`/EN/`) und die beiden absichtlich fehlenden Testpfade lieferten 404. HTTP leitete auf HTTPS.

| Pfad | Sprache | Live | Titel (vor dem Markenzusatz) | Canonical-Pfad | hreflang | Indexierungshinweis |
| --- | --- | ---: | --- | --- | --- | --- |
| `/` | de-CH | 200 | Blackridge Technical, Persönlicher PC-Service | `/` | de-CH, en, x-default | Sitemap |
| `/leistungen/` | de-CH | 200 | Dienstleistungen | `/leistungen/` | de-CH, en, x-default | Sitemap |
| `/preise/` | de-CH | 200 | Preise & Konditionen | `/preise/` | de-CH, en, x-default | Sitemap |
| `/ueber-mich/` | de-CH | 200 | Über Blackridge | `/ueber-mich/` | de-CH, en, x-default | Sitemap |
| `/kontakt/` | de-CH | 200 | Kontakt | `/kontakt/` | de-CH, en, x-default | Sitemap |
| `/impressum/` | de-CH | 200 | Impressum | `/impressum/` | de-CH, en, x-default | noindex |
| `/datenschutz/` | de-CH | 200 | Datenschutz | `/datenschutz/` | de-CH, en, x-default | noindex |
| `/en/` | en | 200 | Blackridge Technical, Personal PC Services | `/en/` | de-CH, en, x-default | Sitemap |
| `/en/services/` | en | 200 | Services | `/en/services/` | de-CH, en, x-default | Sitemap |
| `/en/pricing/` | en | 200 | Pricing & Terms | `/en/pricing/` | de-CH, en, x-default | Sitemap |
| `/en/about/` | en | 200 | About Blackridge | `/en/about/` | de-CH, en, x-default | Sitemap |
| `/en/contact/` | en | 200 | Contact | `/en/contact/` | de-CH, en, x-default | Sitemap |
| `/en/imprint/` | en | 200 | Imprint | `/en/imprint/` | de-CH, en, x-default | noindex |
| `/en/privacy/` | en | 200 | Privacy | `/en/privacy/` | de-CH, en, x-default | noindex |
| `/impressum.html` | de-CH | 200 | Impressum | — | — | noindex, Alias |
| `/datenschutz.html` | de-CH | 200 | Datenschutz | — | — | noindex, Alias |
| `/404.html` | de-CH, englischer Zustand | 200 bei Direktaufruf, 404 auf fehlender URL | 404 – Seite nicht gefunden | — | — | noindex |

Die Seiten haben sprachlich passende Titel und Beschreibungen. Die H1-Struktur ist eindeutig auf den regulären Seiten. Der statische Parser zählt auf der 404-Datei zwei H1-Tags, von denen zur Laufzeit abhängig vom Sprachpfad nur einer sichtbar ist. Die lokale Suite prüft auch direkte Linkziele, Fragmente, SVG, Styles und Bildvarianten. 761 Referenzen auf Dateien, URLs und Fragmente desselben Projekts wurden in der statischen Prüfung verarbeitet. Es wurden keine verwaisten regulären Seiten gefunden. Die Leistungsseite beschreibt PC-Zusammenbau, Beratung, Wartung und Fehlerdiagnose. Preise und die präzise Abgrenzung von Diagnose, Reparatur und Ersatzteilen sind in beiden Sprachen nachvollziehbar. Eine separate FAQ-Seite gibt es nicht. Technische Indexierbarkeit belegt keine Aufnahme in den Google-Index. Zugriff auf Search Console und CrUX-Felddaten stand nicht zur Verfügung.

Das einheitliche Open-Graph-Bild lieferte HTTP 200 und `image/webp`, 1448 × 1086 Pixel. Alt-Text, Bildmasse, X-Kartenangabe und zusätzliche Favicons für 16 und 32 Pixel sowie das Apple Touch Icon sind im lokalen Arbeitsstand eingebunden. Bei der Live-Stichprobe der Startseite fehlten diese neuen Meta-Angaben noch. Das Erscheinungsbild auf Social-Media-Plattformen wurde nicht getestet. JSON-LD wurde nicht gefunden. Korrekt belegte `WebSite`- oder Unternehmensdaten wären eine optionale Ergänzung. `LocalBusiness` kommt erst infrage, wenn Typ und dafür vorgesehene öffentliche Geschäftsdaten feststehen.

## Sicherheit, Zugänglichkeit und Funktion

- Die Meta-CSP steht früh im Head und ist auf den 17 lokalen Dokumenten konsistent. Auch die öffentliche Startseite enthält sie. Formspree ist für Fetch in `connect-src` erlaubt. Der native Formularversand bleibt durch `form-action 'none'` gesperrt. In der geprüften Live-Antwort kam die CSP aus dem HTML und nicht aus einem HTTP-Header.
- Das FAQ-Modul erzeugt DOM-Elemente und verwendet `textContent` für Texte. Geprüft wurden normalisierte Eingaben, Mehrdeutigkeiten, Fallbacks und Tastaturfokus. Kein externer KI-Dienst. Die Suche und die Circuit-Partie blieben im geprüften Ablauf im Seitenspeicher.
- Formspree wurde über Browser-Interception in beiden Sprachen geprüft. Pflichtfelder, Datenschutz-Checkbox, Erfolg, Ablehnung, Retry und Schutz vor Doppelversand funktionierten. Kein echter POST wurde zum Anbieter geschickt. Darios frühere Bestätigung der Zustellung ist im [Release-Audit](../RELEASE-AUDIT.md) festgehalten. Konto- und Zustellregeln wurden hier nicht geprüft.
- Circuit öffnete nur nach der vorgesehenen Folge. Beide vollständigen Spielrunden mit allen drei Schwierigkeitsstufen ergaben 10, 21 und 33 Drehungen sowie 4’340 Punkte. Hinweise, Abzüge und Neustart wurden geprüft. Bei Flux liefen die Spur und das Ausblenden bei Mausgebrauch, im Leerlauf endete der Loop. Auch Reduced Motion und Touch-Verhalten wurden simuliert.
- Die Stichprobe im Seitencode ergab keine Treffer für die geprüften gängigen Zugangsdatenformate. Die Formspree-Formular-ID dient der öffentlichen Client-Integration. Die Prüfung war eine lokale Codeanalyse und enthielt keine Intrusions- oder Exploit-Tests.

| Prüfung | Ergebnis |
| --- | --- |
| Node-Tests | 29 bestanden vor und nach dem Test-Build. Tests für FAQ, Circuit, Links, Canonicals, CSP, Bildmasse und Favicons. |
| Syntax / Build | Alle JS-, MJS- und CJS-Dateien in den Verzeichnissen `js` und `tools` bestanden `node --check`. Sprach-/Fakten-Build erfolgreich. Die neu erzeugten Dateien wichen nur in Leerzeilen bzw. Zeilenenden ab. Die Repository-Kopie wurde nicht neu generiert. |
| Lokaler Chrome | 84 Darstellungen der 14 regulären Seiten bei 360, 390, 768, 1024, 1440 und 1920 px. Zusätzlich zwölf verschachtelte 404-Aufrufe, zwei Aliasse und 79 lokale Ziel-URLs. Keine JavaScript-Fehler oder horizontalen Seitenüberläufe im Testlauf. |
| Barrierefreiheit | axe-core meldete in 22 Ansichten keine Verstösse in den geprüften WCAG-A-/AA-Regeln. Enthalten waren FAQ, Lightbox, Circuit und Fehlerseiten. Zusätzlich Fokus, Escape und Mobilnavigation per Tastatur geprüft. |
| Nicht verifiziert | Reale Formspree-Zustellung im aktuellen Audit, Servereinstellungen, echte Safari-/Android-Geräte, Screenreader, externe Social-Vorschauen, tatsächliche Google-Indexierung und Feldmessungen. |

## Performance

Lighthouse 13.4.1, Chrome 158 headless unter Windows, 02.12.2026. Pro Profil ein Lauf der **deutschen Startseite** in lokaler Vorschau mit Lighthouse-Standardprofil für Mobile oder Desktop. Da in diesem Audit kein Seitencode geändert wurde, war kein zweiter Messlauf nach der Dokumentation nötig. Beide Profile meldeten Accessibility, Best Practices und SEO jeweils mit 100.

| Profil | Performance | FCP | LCP | CLS | TBT | Übertragen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 99 | 0,4 s | 0,8 s | 0,000 | 0 ms | 782 KiB |
| Mobile | 94 | 1,4 s | 3,1 s | 0,000 | 0 ms | 711 KiB |

Das responsive Hero-Bild ist priorisiert, die Galerie lädt verzögert. Lighthouse nennt die Bildübertragung als grössten Einsparbereich. Die geschätzte Einsparung ist ein Laborhinweis. Öffentliche Startseite und lokale Vorschau haben unterschiedliche Cache-Bedingungen. Die Live-Antwort enthielt `Cache-Control: max-age=600`. INP und Core Web Vitals aus realen Besuchen wurden nicht gemessen.

Der Release-Audit vom 28. November meldete für den damaligen Kandidaten 3,00 s LCP Mobile, 0 CLS und 0 ms TBT. Im aktuellen Einzeltest blieb die gemessene Layoutstabilität gleich. Unterschiede bei Transfer und LCP sind wegen des geänderten Inhalts und der einzelnen Läufe kein belastbarer Regressionsnachweis. Der aktuelle Lauf bildet einen neuen Vergleichspunkt.

## Bereinigung und Empfehlungen

Keine neuen CSS-, JS-, HTML- oder Asset-Änderungen im Blackridge-Repository. Der sichere Umfang dieses Audits ist die Dokumentation. Kein weiteres Element war eindeutig überflüssig. Preise, Texte, Funktion und Gestaltung blieben unverändert. Die in Bearbeitung befindlichen SEO-Dateien sind weiterhin vollständig erhalten.

| Priorität | Befund / Potenzial | Massnahme und Nutzen | Aufwand / Risiko | Zeitpunkt |
| --- | --- | --- | --- | --- |
| P2 | Erweiterte Metadaten und Icons sind lokal vorhanden, auf der Live-Startseite fehlen die neuen Meta-Angaben. | Bei der nächsten Freigabe veröffentlichen und die Bild- und Icon-URLs in beiden Sprachen abnehmen. Sorgt für vollständige Social-Metadaten und konsistente Browser-Icons. | Klein; Plattform-Caches können den Wechsel verzögern. | Nächste freigegebene Veröffentlichung |
| P2 | Mobiler LCP von 3,1 s und grosser Bildanteil. | Priorisiertes Hero-Bild und Varianten mehrfach messen. Erst bei reproduzierbarem Nutzen responsives Sizing oder Kodierung nachjustieren. | Mittel; Bilddetails und Zuschnitt kontrollieren. | Nächste Performance-Runde |
| P2 | Lokale Formularlogik ist geprüft, Zustellung hängt vom Anbieter ab. | Bei der Freigabe eine kontrollierte echte Anfrage durch den Betreiber und Prüfung der Formspree-Domaineinstellungen vorsehen. | Klein; setzt Zugang und Freigabe voraus. | Vor einer geschäftlichen Freigabe |
| P3 | 4:3-Vorschaubild kann auf breiten Social-Karten beschnitten werden. | Nach Freigabe auf den genutzten Plattformen prüfen und bei Bedarf einen breiteren Ausschnitt aus demselben Motiv erstellen. | Klein; Bildausschnitt vorher prüfen. | Bei Bedarf |
| P3 | Wiederkehrende Anfragen könnten eine gezieltere FAQ oder bessere Orientierung vor dem Absenden rechtfertigen. | Nach tatsächlichem Bedarf einzelne FAQ-Antworten verbessern und den Übergang von Service zu Kontakt klar halten. Lokalen Assistenten beibehalten. | Klein; Preis- und Leistungsangaben weiterhin aus derselben Quelle pflegen. | Bei wiederkehrenden Rückfragen |

Kein P1-Befund im geprüften Umfang. Der bisherige [Release-Audit](../RELEASE-AUDIT.md) und der [Migrationsbericht](../MIGRATION.md) bleiben bestehen. Es wurde weder veröffentlicht noch ein Release erstellt.

