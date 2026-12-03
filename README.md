# Broadcasting / Media – Version mit dynamischen Szenariobildern

Das Spiel enthält jetzt neun KI-generierte, illustrative Bildmotive: TV-Regie,
Nachrichtenredaktion und Radiostudio, jeweils in drei Zuständen. Alle Bilder liegen
lokal bei; der Betrieb bleibt ohne Internet, Installation und Server möglich.

## Starten

1. Das ZIP vollständig entpacken; die Ordnerstruktur beibehalten.
2. `index.html` in Chrome öffnen. Auf macOS kann weiterhin `start.command` verwendet werden.
3. Ranking und Admin funktionieren wie bisher über `board.html` und `admin.html`.

## Wie die Bilder reagieren

| Anzeige | Bildzustand |
| --- | --- |
| Start und Briefing | Passendes Branchenmotiv zum aktiven Vorfall |
| Gute Entscheidung | Kontrollierte Reaktion, Team arbeitet koordiniert |
| Vertretbare Entscheidung | Vorfall bleibt aktiv; Lücken bleiben sichtbar |
| Riskante Entscheidung oder Zeitablauf | Eskalierte Lage |
| Nächste Frage | Eskalationsstatus des Knotens, sonst vorherige Entscheidung |
| Ergebnis | Bild zur letzten Entscheidung, unabhängig vom Tempo-Bonus |

Die Bilder illustrieren die Lage. Sie simulieren keine zusätzlichen Schäden und
heben vorherige Folgen nicht rückwirkend auf. Nicht jede Antwort hat ein eigenes
Foto: Pro Szenario gibt es drei Bildzustände. Die konkrete, antwortspezifische
Folge steht zusätzlich im Feedback. Bei Zeitablauf wird eine neutrale Folge
angezeigt, weil keine konkrete Antwort gewählt wurde.

## Layout

- Startseite mit Motiven aller drei Branchen.
- Briefing als Bild-/Textansicht.
- Fragebildschirm mit Bild und Lage links, vier Antwortkarten rechts.
- Feedback mit Bild, Begründung und Folge der Entscheidung.
- Abschlussbild mit eindeutiger Kennzeichnung des letzten Schritts.
- Angepasste Ansichten für schmalere Displays und integriertes Ranking.
  Unter 1000 Pixeln wird das integrierte Ranking ausgeblendet; `board.html`
  bleibt als separate Rankingansicht verfügbar.
- Kleine Displays dürfen scrollen, damit Texte und Buttons zugänglich bleiben.

## Gezielte Vorschau

Beispiele in der Adresszeile nach `index.html` anhängen:

- `?demo=briefing&scenario=ransomware-rheinblick&freeze=1`
- `?demo=question&scenario=manipulation-klarblick&freeze=1`
- `?demo=question&scenario=liveangriff-radio-westwelle&state=escalated&freeze=1`
- `?demo=feedback&scenario=liveangriff-radio-westwelle&grade=best&freeze=1`
- `?demo=feedback&scenario=liveangriff-radio-westwelle&grade=ok&freeze=1`
- `?demo=feedback&scenario=liveangriff-radio-westwelle&grade=bad&freeze=1`
- `?demo=feedback&scenario=liveangriff-radio-westwelle&grade=timeout&freeze=1`

Mit `&board=integrated` lässt sich zusätzlich das Ranking-Panel prüfen.
`freeze=1` hält ausschließlich in der Vorschau den Fragetimer an.
Frage-, Briefing- und Feedbackvorschauen erzeugen keine Ranking-Einträge;
`demo=result` und `seed=1` können wie im Original Testeinträge erzeugen.

## Geänderte / ergänzte Dateien

- `index.html`: Bildflächen und Folge der Entscheidung.
- `css/scenes.css`: zusätzliche Layout- und Responsive-Regeln.
- `js/visuals.js`: Bildzuordnung, Zustände und lokaler Bildatlas.
- `js/game.js`: Anbindung an Briefing, Frage, Feedback und Ergebnis sowie Vorschauparameter.
- `assets/scenes/broadcasting-atlas.png`: neun Bildmotive in einem lokalen Raster.
- `test/validate-visuals.js`: Offline-Prüfung der Bildlogik und Einbindung.

Die Szenariotexte, Engine, Punktelogik, Admin- und Rankingdateien wurden unverändert
übernommen. Die umfangreichen MHTML-Markenreferenzen im ursprünglichen Ordner
`branding/` sind für den Spielbetrieb nicht erforderlich und in diesem kompakten
Spielpaket nicht erneut enthalten. Logo und verwendete Markenstyles sind enthalten.

## Prüfstand

`node test/validate-visuals.js` besteht: alle 49.152 vollständigen Antwortpfade,
alle neun Motive, Eskalation, Erholung, Timeouts, Bilddatei und Renderer-Vertrag.
JavaScript-Syntax, lokale Dateiverweise und HTML-Verschachtelung wurden ebenfalls geprüft.

`node test/validate-scenarios.js` meldet wie bereits vor der Layoutänderung drei
Fehler im Check „beste Antwort nie die längste, Längen ausgeglichen“, einen je
Szenario. Die übrigen Struktur-, Textlängen- und Engine-Checks bestehen.
Die Antworttexte wurden bei dieser Layoutänderung nicht redaktionell verändert.

Ein visueller Browser-Test war in der Bearbeitungsumgebung nicht verfügbar.
Vor dem Messeeinsatz daher Vollbild, Touchbedienung und integriertes bzw. separates
Ranking einmal auf der tatsächlich genutzten Auflösung durchspielen.

---

## Ursprüngliche Betriebsanleitung

# Incident Response Simulator – CGI @ it-sa 2026 (Station 2)

Kurzes Simulationsspiel für den Messestand: Besucher übernehmen die IT-Leitung während eines Cyberangriffs,
treffen sieben Entscheidungen unter Zeitdruck und landen mit Nickname im Tagesranking. Die Besten gewinnen.

Kernaussage: **„Handlungsfähig. Auch wenn der Angriff erfolgreich war.“**

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | Das Spiel für den großen Touchscreen (16:9). Enthält optional ein Ranking-Panel rechts. Eingabe per Bildschirmtastatur oder angeschlossener Tastatur. |
| `board.html` | Ranking für den separaten Hochkant-Monitor (1080×1920). |
| `admin.html` | Standteam-Admin: Reset, Einträge ausblenden, CSV-Export, Einstellungen. PIN standardmäßig `2026`. |
| `start.command` | Doppelklick auf dem Mac: öffnet beide Fenster in Chrome und blockiert den Ruhezustand. |
| `js/scenarios.js` | Der gesamte Spielinhalt (Szenarien, Fragen, Antworten, Feedback). |
| `test/validate-scenarios.js` | Prüft Inhalte und Spiellogik: `node test/validate-scenarios.js` |

Keine Installation, kein Server, kein Internet nötig. Alles läuft als lokale Dateien im Browser (Chrome empfohlen).
Spiel und Ranking synchronisieren sich über den Browser (BroadcastChannel + localStorage), solange beide Fenster
im **selben Chrome-Profil** auf **demselben Rechner** laufen.

## Aufbau am Stand

1. Laptop an den Touchscreen anschließen (Bild per HDMI/USB-C, Touch per USB). Touchscreen als Hauptdisplay setzen.
2. Optional: zweiten Monitor hochkant anschließen (macOS: Systemeinstellungen → Displays → Rotation 90°).
3. `start.command` doppelklicken. Zwei Chrome-Fenster öffnen sich.
4. Spiel-Fenster auf den Touchscreen ziehen, Ranking-Fenster auf den Hochkant-Monitor, jeweils `⌃⌘F` (Vollbild).
5. Im Admin (5× auf das CGI-Logo im Startbildschirm tippen, PIN `2026`) den Ranking-Modus wählen:
   - **Separater Hochkant-Monitor** (Standard) – Hauptscreen komplett fürs Spiel.
   - **Panel im Spiel** – falls nur ein Display zur Verfügung steht.
6. Mac: Bildschirmschoner und automatische Sperre aus, Fokus-Modus „Nicht stören“ ein.

Das Terminal-Fenster von `start.command` offen lassen – es hält den Mac wach (`caffeinate`).

## Bedienung während der Messe

- **Spiel abbrechen / neu starten:** `Esc` oder Inaktivität. 15 Sekunden vor der automatischen Rückkehr erscheint ein Hinweis
  mit Countdown („Zurück zum Start“ / „Weiterspielen“). Zeiten: Registrierung und Briefing 60 s (Admin), Feedback-Karte 150 s, Ergebnis 90 s.
- **Unpassender Nickname im Ranking:** Admin → Ergebnisse → „Ausblenden“.
- **Tagesranking zurücksetzen** (z. B. morgens): Admin → „Tagesranking zurücksetzen“. Vorher exportieren.
- **Gewinner ermitteln:** Admin → Ergebnisse (sortiert nach Punkten, dann Dauer). Kontaktdaten stehen unter „Leads“.
- **Export:** Admin → „Ergebnisse als CSV“ / „Leads als CSV“ (Excel-kompatibel, Semikolon) oder „Backup (JSON)“.
  Empfehlung: jeden Abend exportieren.
- **Nach der Messe:** Leads exportieren, an Marketing/HubSpot übergeben, dann im Admin „Alle Leads löschen“.

Tastatur (Laptop oder externe Tastatur am Stand): Texteingabe funktioniert parallel zur Bildschirmtastatur, `Tab` wechselt das Feld.
Für Tests: `A`–`D` wählt eine Antwort, `Enter` weiter, `Esc` Abbruch.

## Vorschau-Links (für Tests)

- `index.html?demo=question&seed=1` – Fragebildschirm mit Beispiel-Ranking
- `index.html?demo=result&seed=1` – Ergebnisbildschirm
- `index.html?demo=register` – Registrierung (Nickname + Gewinnspiel)
- `index.html?demo=idle&seed=1` – Inaktivitäts-Hinweis mit Countdown
- `index.html?board=integrated` – Vorschau mit integriertem Ranking-Panel (nicht gespeichert)
- `seed=1` legt zehn Beispiel-Einträge im Tagesranking an (fehlende Namen werden ergänzt). Vor der Messe im Admin „Tagesranking zurücksetzen“.

## Spielregeln (Scoring)

- Pro Entscheidung: optimal **100**, vertretbar **50**, riskant **0** Punkte.
- Tempo-Bonus bis **+50** je Entscheidung, linear über die 35 Sekunden (nur bei optimal/vertretbar). Zeit im Admin änderbar.
- 7 Entscheidungen, maximal **1050** Punkte. Gleichstand: kürzere Gesamtdauer gewinnt.
- Eine riskante Entscheidung (oder Zeitablauf) eskaliert die Lage: Die nächste Frage kommt in einer verschärften Variante.
  Jeder Pfad hat trotzdem exakt 7 Fragen und dieselbe Maximalpunktzahl – das Ranking bleibt fair.
- Resilienz-Level: Krisenfest ≥ 850 · Handlungsfähig ≥ 600 · Unter Druck ≥ 350 · Ausbaufähig darunter.
- Spiele, bei denen alle sieben Fragen unbeantwortet ablaufen (Spieler weggegangen), werden nicht gespeichert.

## Inhalte pflegen

Alle Texte stehen in `js/scenarios.js`. Ein Szenario ist ein Graph aus Knoten (`n1`…`n7`, eskalierte Varianten `n2e`…`n7e`).
Jede Option hat `grade` (best/ok/bad), `why` (Begründung), `consequence` (Folge) und `next` (nächster Knoten).
Nach Änderungen prüfen:

```
node test/validate-scenarios.js
```

## Datenschutz

Auf dem Ranking erscheint nur der frei gewählte Nickname. Kontaktdaten werden vor dem Spiel im optionalen
Gewinnspiel-Block mit Einwilligung erfasst, getrennt gespeichert und nie angezeigt. Ohne Häkchen werden eingetippte
Kontaktdaten verworfen. Der Einwilligungstext in `index.html` (Abschnitt „Registrierung“) ist ein Entwurf und muss
vor der Messe von CGI Legal/Marketing freigegeben werden.
