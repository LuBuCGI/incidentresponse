/* Incident Response Simulator – Broadcasting / Media
 * Drei fiktive Szenarien. Als Ersatz für js/scenarios.js vorgesehen.
 * Gleicher Export wie die Vorlage: window/self.SCENARIOS bzw. module.exports.
 * Je Szenario 7 Schritte, 13 Knoten, je Knoten 4 Optionen:
 * best (100), ok (50), bad (0), bad (0).
 * bad führt zur eskalierten Variante des nächsten Schritts.
 * Timeout-Verhalten und Zeit-/Punkteberechnung übernimmt unverändert die Spielengine.
 * Eskalation gilt jeweils für den Folgeschritt; gute Entscheidungen führen zurück
 * in den normalen Pfad. Frühere Schäden werden dadurch nicht rückwirkend behoben.
 * Recht/Datenschutz prüfen fallbezogene Pflichten; keine pauschale regulatorische
 * Einstufung der fiktiven Sender und keine fest verdrahteten gesetzlichen Fristen.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SCENARIOS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return [
  {
    "id": "ransomware-rheinblick",
    "title": "Ransomware vor der Live-Sendung",
    "short": "TV-Sendebetrieb",
    "sector": "Fernsehen · Produktion und Ausspielung",
    "role": "Sie leiten die IT des fiktiven Senders Rheinblick TV.",
    "briefing": "Freitag, 17:20 Uhr: In 40 Minuten beginnt das regionale Abendmagazin. Schnittplätze zeigen Erpresserschreiben, das zentrale Medienarchiv ist nicht erreichbar. Eine technisch getrennte Notausspielung mit geprüftem Ersatzprogramm steht bereit.",
    "takeaway": "Sendefähigkeit braucht Trennung, klare Führung und geübte Ersatzwege. Ein laufendes Bild allein bedeutet noch keinen sicheren Betrieb.",
    "start": "n1",
    "nodes": {
      "n1": {
        "time": "Freitag · 17:20",
        "situation": "Drei Schnittplätze melden verschlüsselte Dateien. Weitere Zugriffe auf den zentralen Medienspeicher schlagen fehl. Die Senderegie fragt nach einer schnellen Lösung.",
        "question": "Was veranlassen Sie zuerst?",
        "options": [
          {
            "grade": "best",
            "text": "Betroffene Systeme und Speicherzugriffe isolieren, Spuren sichern und das Incident-Response-Team alarmieren.",
            "why": "Gut, weil die Eindämmung Vorrang hat. Wo sicher möglich, bleiben isolierte Systeme für die Untersuchung eingeschaltet.",
            "consequence": "Die bekannten betroffenen Systeme sind getrennt. Das Team prüft weitere Zugriffe.",
            "next": "n2"
          },
          {
            "grade": "ok",
            "text": "Die betroffenen Schnittplätze herunterfahren und ihre Netzwerkanschlüsse sperren, danach das Sicherheitsteam informieren.",
            "why": "Okay, weil Sie die bekannten Geräte stoppen. Gleichzeitig gehen flüchtige Spuren verloren und der zentrale Speicher braucht eine eigene Prüfung.",
            "consequence": "Die Schnittplätze sind offline; das Team muss den Speicher zusätzlich eingrenzen.",
            "next": "n2"
          },
          {
            "grade": "bad",
            "text": "Den Medienspeicher sofort aus dem Backup wiederherstellen und die Schnittplätze erneut verbinden.",
            "why": "Riskant, weil der Angriffsweg noch offen sein kann. Eine Wiederherstellung im kompromittierten Netz kann erneut betroffen sein.",
            "consequence": "Auch zurückgespielte Dateien werden verschlüsselt; weitere Beiträge fehlen.",
            "next": "n2e"
          },
          {
            "grade": "bad",
            "text": "Den Betrieb bis zum Sendestart unverändert lassen und die ungewöhnlichen Zugriffe zunächst beobachten.",
            "why": "Riskant, weil zusätzliche Minuten den Zugriff auf weitere Produktionssysteme ermöglichen.",
            "consequence": "Weitere Redaktionsarbeitsplätze melden verschlüsselte Dateien.",
            "next": "n2e"
          }
        ]
      },
      "n2": {
        "time": "Freitag · 17:28",
        "situation": "Der Umfang ist noch unklar. Redaktion, Senderegie und Technik setzen unterschiedliche Prioritäten. Die Nachrichtensendung beginnt um 18:00 Uhr.",
        "question": "Wie organisieren Sie die Entscheidungen?",
        "options": [
          {
            "grade": "best",
            "text": "Krisenleitung mit Senderleitung, Redaktion, Sendebetrieb, IT, Kommunikation und Recht aktivieren; einen sicheren Abstimmungskanal nutzen.",
            "why": "Gut, weil Sendungsentscheidungen und technische Eindämmung gemeinsam verantwortet werden müssen.",
            "consequence": "Eine Einsatzleitung legt Rollen, Prioritäten und den nächsten Lageabgleich fest.",
            "next": "n3"
          },
          {
            "grade": "ok",
            "text": "Senderleitung und Chef vom Dienst telefonisch informieren und die technischen Maßnahmen selbst koordinieren.",
            "why": "Okay, weil zentrale Verantwortliche Bescheid wissen. Gleichzeitig fehlen gemeinsame Entscheidungen mit Sendebetrieb und Kommunikation.",
            "consequence": "Die Führung ist informiert; Rückfragen binden weiterhin Ihr Technikteam.",
            "next": "n3"
          },
          {
            "grade": "bad",
            "text": "Die Redaktion erst nach einer technischen Diagnose informieren, damit sie sich auf die Sendung konzentrieren kann.",
            "why": "Riskant, weil die Redaktion ohne Lagebild mit nicht verfügbaren Beiträgen plant.",
            "consequence": "Der Ablauf enthält weiterhin mehrere nicht erreichbare Beiträge.",
            "next": "n3e"
          },
          {
            "grade": "bad",
            "text": "Den Speicherdienstleister bitten, alle Entscheidungen einschließlich der Programmauswahl zu übernehmen.",
            "why": "Riskant, weil ein Technikpartner die redaktionelle und unternehmerische Verantwortung nicht übernehmen kann.",
            "consequence": "Der Dienstleister arbeitet am Speicher; über die Sendung entscheidet niemand.",
            "next": "n3e"
          }
        ]
      },
      "n2e": {
        "time": "Freitag · 17:30",
        "situation": "Weitere Beiträge sind ausgefallen. In der Redaktion heißt es, die IT werde bis 18:00 Uhr alles reparieren. Eine belastbare Zusage gibt es nicht.",
        "question": "Wie schaffen Sie jetzt Führung?",
        "options": [
          {
            "grade": "best",
            "text": "Krisenleitung mit Redaktion und Sendebetrieb aktivieren, den Ausfall offen benennen und sofort einen Ersatzablauf beauftragen.",
            "why": "Gut, weil eine klare Lage und Zuständigkeit weitere Fehlplanung begrenzen.",
            "consequence": "Die Redaktion erstellt einen reduzierten Ablauf; die Technik konzentriert sich auf Eindämmung.",
            "next": "n3"
          },
          {
            "grade": "ok",
            "text": "Dem Chef vom Dienst den Ausfall melden und ihm die Programmplanung überlassen; technische Abstimmung läuft telefonisch.",
            "why": "Okay, weil die Redaktion reagieren kann. Gleichzeitig fehlt eine gemeinsame Entscheidung über sichere Produktionswege.",
            "consequence": "Ein Ersatzablauf entsteht, muss aber mehrfach technisch angepasst werden.",
            "next": "n3"
          },
          {
            "grade": "bad",
            "text": "Der Redaktion eine Wiederherstellung bis Sendestart versprechen, um Ruhe in den Betrieb zu bringen.",
            "why": "Riskant, weil eine unbelegte Zusage die Vorbereitung des Ersatzprogramms verhindert.",
            "consequence": "Um 17:50 Uhr fehlen weiterhin Beiträge und ein freigegebener Ersatzablauf.",
            "next": "n3e"
          },
          {
            "grade": "bad",
            "text": "Allen Teams erlauben, eigene Lösungen mit privaten Geräten und Speicherdiensten zu organisieren.",
            "why": "Riskant, weil unkoordinierte Wege neue Zugriffe und ungeprüfte Inhalte in den Ablauf bringen.",
            "consequence": "Niemand hat mehr einen vollständigen Überblick über die verwendeten Systeme.",
            "next": "n3e"
          }
        ],
        "escalated": true
      },
      "n3": {
        "time": "Freitag · 17:40",
        "situation": "Die reguläre Produktion ist eingeschränkt. Die getrennte Notausspielung enthält geprüftes Ersatzprogramm; das Live-Studio lässt sich über einen geprüften direkten Signalweg nutzen.",
        "question": "Wie sichern Sie die 18-Uhr-Sendung?",
        "options": [
          {
            "grade": "best",
            "text": "Mit Redaktion und Sendebetrieb auf den geprüften Ersatzweg wechseln und nur nachweislich sichere Live-Quellen nutzen.",
            "why": "Gut, weil Sie mit begrenztem Umfang senden können, ohne die kompromittierte Produktion anzubinden.",
            "consequence": "Eine kürzere Live-Sendung mit Ersatzbeiträgen wird vorbereitet.",
            "next": "n4"
          },
          {
            "grade": "ok",
            "text": "Das Live-Magazin absagen und ausschließlich das geprüfte Ersatzprogramm aus der Notausspielung senden.",
            "why": "Okay, weil das einen kontrollierten Sendebetrieb ermöglicht. Gleichzeitig verzichten Sie auf den verfügbaren sicheren Live-Anteil.",
            "consequence": "Der Kanal bleibt auf Sendung, regionale Live-Informationen entfallen.",
            "next": "n4"
          },
          {
            "grade": "bad",
            "text": "Die Notausspielung an den zentralen Medienspeicher anschließen, um den geplanten Ablauf zu retten.",
            "why": "Riskant, weil Sie die Trennung des Ersatzwegs zum betroffenen Netz aufheben.",
            "consequence": "Verdächtige Zugriffe erreichen nun auch die Notausspielung.",
            "next": "n4e"
          },
          {
            "grade": "bad",
            "text": "Die reguläre Ausspielung neu starten und danach ohne weitere Prüfung den geplanten Ablauf senden.",
            "why": "Riskant, weil ein Neustart weder Manipulationen noch den Angriffsweg beseitigt.",
            "consequence": "Die Ausspielung bricht während der Vorbereitung erneut ab.",
            "next": "n4e"
          }
        ]
      },
      "n3e": {
        "time": "Freitag · 17:48",
        "situation": "Der Ersatzablauf ist verspätet. Die reguläre Produktion ist unzuverlässig; der isolierte Ersatzweg ist noch nutzbar. Es bleiben zwölf Minuten.",
        "question": "Welche Sendungsentscheidung treffen Sie?",
        "options": [
          {
            "grade": "best",
            "text": "Jetzt auf die isolierte Notausspielung wechseln, einen kurzen geprüften Live-Block freigeben und die Einschränkungen erklären.",
            "why": "Gut, weil ein freigegebener Minimalablauf unter Zeitdruck verlässlicher ist als ungeprüfte Reparaturen.",
            "consequence": "Um 18:00 Uhr startet ein reduziertes, technisch geprüftes Programm.",
            "next": "n4"
          },
          {
            "grade": "ok",
            "text": "Den Live-Teil streichen und das bereits geprüfte Ersatzprogramm starten.",
            "why": "Okay, weil Sie einen sicheren Ablauf wählen. Gleichzeitig bleibt die aktuelle regionale Berichterstattung aus.",
            "consequence": "Das Ersatzprogramm startet; die Redaktion bereitet spätere Updates vor.",
            "next": "n4"
          },
          {
            "grade": "bad",
            "text": "Die letzten Minuten für einen weiteren Wiederherstellungsversuch nutzen und erst um 18:00 Uhr entscheiden.",
            "why": "Riskant, weil auch das Umschalten und Prüfen des Ersatzwegs Zeit benötigt.",
            "consequence": "Zum Sendestart fehlt ein stabiler Ablauf; es entsteht eine Sendelücke.",
            "next": "n4e"
          },
          {
            "grade": "bad",
            "text": "Beiträge direkt von beliebigen Redaktionsrechnern in die Regie übernehmen, Hauptsache der Ablauf steht.",
            "why": "Riskant, weil diese Rechner zum betroffenen Umfeld gehören und die Inhalte ungeprüft bleiben.",
            "consequence": "Ein weiterer Rechner fällt aus; der Ablauf muss erneut geändert werden.",
            "next": "n4e"
          }
        ],
        "escalated": true
      },
      "n4": {
        "time": "Freitag · 18:10",
        "situation": "Der normale Produktionsweg ist weiterhin gesperrt. Ein Hersteller bietet Fernwartung an; sein üblicher Zugang führt sowohl in die Produktion als auch zur Notausspielung.",
        "question": "Wie ermöglichen Sie Unterstützung?",
        "options": [
          {
            "grade": "best",
            "text": "Einen geprüften, befristeten und protokollierten Zugang nur zu den betroffenen Komponenten freigeben; die Notausspielung getrennt halten.",
            "why": "Gut, weil Hilfe gezielt möglich wird, ohne den verbleibenden Sendepfad unnötig zu öffnen.",
            "consequence": "Der Hersteller untersucht die Produktion unter Begleitung Ihres Teams.",
            "next": "n5"
          },
          {
            "grade": "ok",
            "text": "Den Fernzugriff gesperrt lassen und den Hersteller per Telefon durch eine lokale Analyse begleiten.",
            "why": "Okay, weil Sie keinen zusätzlichen Zugang öffnen. Gleichzeitig dauert die Diagnose mit Ihrem begrenzten Team länger.",
            "consequence": "Die Untersuchung läuft langsamer, der Ersatzweg bleibt getrennt.",
            "next": "n5"
          },
          {
            "grade": "bad",
            "text": "Den gewohnten Vollzugriff aktivieren, damit der Hersteller ohne Rückfragen arbeiten kann.",
            "why": "Riskant, weil die gemeinsame Fernwartung die Trennung zur Notausspielung unterlaufen kann.",
            "consequence": "Der Zugang ermöglicht wieder Verbindungen zwischen betroffenen und geschützten Bereichen.",
            "next": "n5e"
          },
          {
            "grade": "bad",
            "text": "Die Zugangsdaten eines Administrators im gemeinsamen Produktionschat teilen.",
            "why": "Riskant, weil Sie privilegierte Zugangsdaten unkontrolliert verteilen und die Nachvollziehbarkeit verlieren.",
            "consequence": "Mehrere Personen nutzen denselben Zugang; einzelne Eingriffe lassen sich nicht zuordnen.",
            "next": "n5e"
          }
        ]
      },
      "n4e": {
        "time": "Freitag · 18:15",
        "situation": "Nach einem ungeprüften Rettungsversuch ist auch die Notausspielung verdächtig. Ein separat gespeicherter, geprüfter Notfallclip lässt sich über einen unabhängigen Zuspieler ausgeben.",
        "question": "Wie begrenzen Sie den Schaden?",
        "options": [
          {
            "grade": "best",
            "text": "Den verdächtigen Pfad trennen, den unabhängigen Zuspieler prüfen und kontrolliert auf den Notfallclip schalten; parallel Hilfe eingrenzen.",
            "why": "Gut, weil Sie den letzten unabhängigen Ersatzweg schützen und die Sendung kontrolliert stabilisieren.",
            "consequence": "Ein begrenztes Ersatzprogramm läuft; die übrigen Pfade bleiben gesperrt.",
            "next": "n5"
          },
          {
            "grade": "ok",
            "text": "Die Ausstrahlung vorübergehend unterbrechen, bis der unabhängige Zuspieler vollständig geprüft und freigegeben ist.",
            "why": "Okay, weil Sie kein verdächtiges Signal senden. Gleichzeitig dauert die Unterbrechung länger als bei einer zügigen Prüfung des vorbereiteten Wegs.",
            "consequence": "Nach einer längeren Sendepause startet der geprüfte Notfallclip.",
            "next": "n5"
          },
          {
            "grade": "bad",
            "text": "Den verdächtigen Ersatzserver mehrfach neu starten und weiterverwenden, solange ein Bild erscheint.",
            "why": "Riskant, weil ein sichtbares Bild weder Systemintegrität noch verlässliche Ausspielung belegt.",
            "consequence": "Das Signal fällt erneut aus; die Ursache bleibt ungeklärt.",
            "next": "n5e"
          },
          {
            "grade": "bad",
            "text": "Den unabhängigen Zuspieler mit dem betroffenen Netz verbinden, um schnell weiteres Material zu kopieren.",
            "why": "Riskant, weil Sie damit auch den letzten unabhängigen Weg exponieren.",
            "consequence": "Auch dieser Zuspieler muss nun isoliert und untersucht werden.",
            "next": "n5e"
          }
        ],
        "escalated": true
      },
      "n5": {
        "time": "Freitag · 19:00",
        "situation": "Zuschauer und Werbekunden fragen nach. Ob Daten abgeflossen sind, ist offen. Der Sender hat einen separaten Statuskanal, der nicht am Produktionsnetz hängt.",
        "question": "Was kommunizieren Sie?",
        "options": [
          {
            "grade": "best",
            "text": "Bestätigte Einschränkungen, verfügbare Angebote und den nächsten Updatezeitpunkt nennen; offene Fragen kenntlich machen und Recht sowie Datenschutz einbinden.",
            "why": "Gut, weil überprüfbare Fakten Orientierung geben und die Prüfung von Melde- und Informationspflichten parallel laufen kann.",
            "consequence": "Ein abgestimmtes Update beantwortet die wichtigsten Fragen ohne unbelegte Zusagen.",
            "next": "n6"
          },
          {
            "grade": "ok",
            "text": "Eine kurze technische Störungsmeldung und einen Kontakt veröffentlichen; weitere Details nach der nächsten Lagebewertung ergänzen.",
            "why": "Okay, weil Sie informieren. Gleichzeitig fehlt ein fester Zeitpunkt für das nächste Update.",
            "consequence": "Rückfragen gehen weiter ein, bis das nächste Update erscheint.",
            "next": "n6"
          },
          {
            "grade": "bad",
            "text": "Öffentlich versichern, dass keine Daten betroffen sind, weil bisher nur Verschlüsselung bekannt ist.",
            "why": "Riskant, weil fehlende Belege für Datenabfluss keine Entwarnung rechtfertigen.",
            "consequence": "Spätere Hinweise auf kopierte Dateien widersprechen der ersten Aussage.",
            "next": "n6e"
          },
          {
            "grade": "bad",
            "text": "Angreifernachricht und technische Details unverändert veröffentlichen, damit alle den vollständigen Sachstand sehen.",
            "why": "Riskant, weil Sie ungeprüfte Täterbehauptungen und möglicherweise sensible Informationen verbreiten.",
            "consequence": "Die Täterbotschaft prägt die Berichterstattung; das Team muss Details richtigstellen.",
            "next": "n6e"
          }
        ]
      },
      "n5e": {
        "time": "Freitag · 19:10",
        "situation": "Die Ausstrahlung war mehrfach unterbrochen. In sozialen Medien kursiert die Behauptung, auch unveröffentlichte Beiträge seien gestohlen worden. Belegt ist das bislang nicht.",
        "question": "Wie reagieren Sie öffentlich?",
        "options": [
          {
            "grade": "best",
            "text": "Den bestätigten Ausfall erklären, die Behauptung als ungeprüft kennzeichnen und einen festen Update-Takt sowie Ansprechpartner benennen.",
            "why": "Gut, weil Sie Fakten und Unsicherheit auseinanderhalten und verlässlich erreichbar bleiben.",
            "consequence": "Redaktion und Pressestelle arbeiten mit einer gemeinsamen, überprüfbaren Aussage.",
            "next": "n6"
          },
          {
            "grade": "ok",
            "text": "Eine knappe Entschuldigung für den Ausfall veröffentlichen und auf eine spätere ausführliche Stellungnahme verweisen.",
            "why": "Okay, weil der Ausfall anerkannt wird. Gleichzeitig bleiben Gerüchte und der Zeitpunkt neuer Informationen offen.",
            "consequence": "Das Publikum fragt weiter nach Daten und Sendungsplanung.",
            "next": "n6"
          },
          {
            "grade": "bad",
            "text": "Die Diebstahlbehauptung kategorisch zurückweisen, solange die Forensik keinen Nachweis geliefert hat.",
            "why": "Riskant, weil eine laufende Untersuchung eine endgültige Entwarnung nicht trägt.",
            "consequence": "Neue Hinweise zwingen den Sender zu einer öffentlichen Korrektur.",
            "next": "n6e"
          },
          {
            "grade": "bad",
            "text": "Den mutmaßlichen Angriffsweg öffentlich beschreiben und einen verdächtigten Dienstleister verantwortlich machen.",
            "why": "Riskant, weil ungesicherte Schuldzuweisungen die Zusammenarbeit belasten und technische Details weitere Risiken schaffen.",
            "consequence": "Der Dienstleister widerspricht; die eigentliche Zuschauerinformation gerät in den Hintergrund.",
            "next": "n6e"
          }
        ],
        "escalated": true
      },
      "n6": {
        "time": "Samstag · 09:00",
        "situation": "Ein Backup ist verfügbar. Der Angriffsweg ist eingegrenzt, aber einige Administrationskonten könnten kompromittiert sein. Die Redaktion möchte sofort wieder normal produzieren.",
        "question": "Wie geben Sie den Wiederanlauf frei?",
        "options": [
          {
            "grade": "best",
            "text": "In bereinigter Umgebung wiederherstellen, relevante Zugänge erneuern, Inhalte und Sendekette testen und schrittweise gemeinsam freigeben.",
            "why": "Gut, weil eine Wiederherstellung erst mit geschlossenem Zugriffsweg und geprüfter Sendefunktion belastbar wird.",
            "consequence": "Die wichtigsten Produktionsfunktionen kehren unter Beobachtung zurück.",
            "next": "n7"
          },
          {
            "grade": "ok",
            "text": "Die Notausspielung weiter nutzen und den Regelbetrieb erst nach vollständiger Prüfung aller Produktionssysteme aufnehmen.",
            "why": "Okay, weil Sie vorsichtig vorgehen. Gleichzeitig verzögert der Verzicht auf gestufte Freigaben bereits mögliche Produktionsschritte.",
            "consequence": "Das Ersatzprogramm läuft länger, obwohl einzelne Funktionen wieder nutzbar wären.",
            "next": "n7"
          },
          {
            "grade": "bad",
            "text": "Das Backup in die bestehende Umgebung zurückspielen und die alten Konten aus Zeitgründen beibehalten.",
            "why": "Riskant, weil verbliebene Zugriffe die wiederhergestellte Umgebung erneut gefährden.",
            "consequence": "Verdächtige Anmeldungen treten im wiederhergestellten Netz auf.",
            "next": "n7e"
          },
          {
            "grade": "bad",
            "text": "Den Regelbetrieb freigeben, sobald der erste Beitrag fehlerfrei abgespielt wird.",
            "why": "Riskant, weil ein Einzeltest weder die gesamte Sendekette noch die Bereinigung der Umgebung nachweist.",
            "consequence": "Bei der nächsten Sendung scheitern weitere Funktionen.",
            "next": "n7e"
          }
        ]
      },
      "n6e": {
        "time": "Samstag · 10:00",
        "situation": "Widersprüchliche Aussagen haben Vertrauen gekostet. Zugleich liegt ein wiederherstellbares Backup vor. Der Werbevertrieb drängt auf die sofortige Rückkehr zum Regelprogramm.",
        "question": "Wie entscheiden Sie?",
        "options": [
          {
            "grade": "best",
            "text": "Einen gestuften Wiederanlauf mit technischen Prüfkriterien und gemeinsamer Freigabe durch IT und Sendebetrieb festlegen; belastbare Updates geben.",
            "why": "Gut, weil klare Freigaben Sendefähigkeit und Vertrauen auf überprüfbare Ergebnisse stützen.",
            "consequence": "Der erste freigegebene Programmblock läuft stabil; weitere folgen nach Prüfung.",
            "next": "n7"
          },
          {
            "grade": "ok",
            "text": "Den Regelbetrieb erst nach einer vollständigen externen Prüfung aller Systeme wieder aufnehmen.",
            "why": "Okay, weil zusätzliche Kontrolle hilft. Gleichzeitig bleiben sichere Teilschritte bis zum Gesamtabschluss ungenutzt.",
            "consequence": "Die Rückkehr dauert länger; der eingeschränkte Betrieb bleibt bestehen.",
            "next": "n7"
          },
          {
            "grade": "bad",
            "text": "Dem Vertrieb den Wiederanlauf zusagen und die technischen Prüfungen im laufenden Programm nachholen.",
            "why": "Riskant, weil wirtschaftlicher Druck keine technische Freigabe ersetzt.",
            "consequence": "Ein ungeprüfter Bestandteil stört die nächste Ausstrahlung.",
            "next": "n7e"
          },
          {
            "grade": "bad",
            "text": "Ein altes Systemabbild starten und dieselben Administrationskonten weiterverwenden, weil es vor dem Angriff erstellt wurde.",
            "why": "Riskant, weil ein älteres Abbild den Zeitpunkt der Kompromittierung und gestohlene Zugänge nicht klärt.",
            "consequence": "Der bekannte verdächtige Zugang ist weiterhin nutzbar.",
            "next": "n7e"
          }
        ],
        "escalated": true
      },
      "n7": {
        "time": "Vier Wochen später",
        "situation": "Die Produktion läuft wieder. Eine Auswertung zeigt gemeinsame Verwaltungszugänge zwischen Regel- und Notausspielung und selten geübte Ersatzabläufe.",
        "question": "Was priorisieren Sie für die nächste Saison?",
        "options": [
          {
            "grade": "best",
            "text": "Getrennte Zugänge und Wiederherstellung absichern, Rollen klären und den Sendefallback regelmäßig mit Redaktion und Dienstleistern üben.",
            "why": "Gut, weil technische Unabhängigkeit und eingeübte Entscheidungen zusammen den Ersatzbetrieb tragen.",
            "consequence": "Eine Übung deckt eine weitere Abhängigkeit rechtzeitig vor der nächsten Livesendung auf."
          },
          {
            "grade": "ok",
            "text": "Netztrennung und Backup-Schutz verbessern; die gemeinsame Sendungsübung später planen.",
            "why": "Okay, weil Sie technische Risiken verringern. Gleichzeitig bleibt offen, ob die Teams den Ersatzweg unter Zeitdruck beherrschen.",
            "consequence": "Die Technik ist vorbereitet; die Freigabewege bleiben ungeübt."
          },
          {
            "grade": "bad",
            "text": "Ein zusätzliches Backup im selben Netz bereitstellen und damit das Projekt abschließen.",
            "why": "Riskant, weil ein weiterer Speicher mit denselben Zugängen keinen unabhängigen Wiederanlauf bietet.",
            "consequence": "Beim Test lässt sich auch die zusätzliche Kopie über das Produktionskonto verändern."
          },
          {
            "grade": "bad",
            "text": "Den Vorfall nach Austausch der betroffenen Schnittplätze abschließen, damit sich die Redaktion wieder aufs Programm konzentriert.",
            "why": "Riskant, weil der Gerätetausch gemeinsame Zugänge und unklare Ersatzprozesse bestehen lässt.",
            "consequence": "Die nächste Störung trifft auf dieselben ungeklärten Zuständigkeiten."
          }
        ]
      },
      "n7e": {
        "time": "Sechs Wochen später",
        "situation": "Nach erneuten Störungen verlangt die Senderleitung einen verbindlichen Plan. Die Prüfung nennt fehlende Freigaben und gemeinsame Abhängigkeiten der Ersatzwege.",
        "question": "Womit beginnen Sie?",
        "options": [
          {
            "grade": "best",
            "text": "Verantwortliche, messbare Freigabekriterien und einen finanzierten Maßnahmenplan mit gemeinsamer Krisenübung festlegen.",
            "why": "Gut, weil der Plan erkannte Lücken in konkrete Verantwortung und überprüfbare Schritte übersetzt.",
            "consequence": "Die Senderleitung verfolgt Fortschritte; der nächste Umschalttest wird dokumentiert."
          },
          {
            "grade": "ok",
            "text": "Zunächst externe Überwachung einkaufen und die organisatorischen Entscheidungen in die nächste Planung verschieben.",
            "why": "Okay, weil Überwachung Hinweise liefern kann. Gleichzeitig bleiben die bereits erkannten Entscheidungsprobleme ungelöst.",
            "consequence": "Warnungen kommen früher; die Freigabe des Ersatzprogramms bleibt unklar."
          },
          {
            "grade": "bad",
            "text": "Eine weitere Notausspielung mit denselben Administrationskonten beschaffen.",
            "why": "Riskant, weil zusätzliche Geräte mit derselben Verwaltung dieselbe Angriffsabhängigkeit übernehmen.",
            "consequence": "Der Test zeigt: Ein kompromittiertes Konto erreicht weiterhin beide Ersatzwege."
          },
          {
            "grade": "bad",
            "text": "Die Verantwortung ausschließlich dem Speicherdienstleister übertragen und intern keine Abläufe verändern.",
            "why": "Riskant, weil der Sender seine Entscheidungen zu Programm und Zugriffen selbst organisieren muss.",
            "consequence": "Beim nächsten Test fehlen erneut interne Freigaben."
          }
        ],
        "escalated": true
      }
    }
  },
  {
    "id": "manipulation-klarblick",
    "title": "Manipulierter Beitrag vor den Nachrichten",
    "short": "Redaktionelle Integrität",
    "sector": "TV-Nachrichten · Inhalte und Quellenschutz",
    "role": "Sie koordinieren IT-Sicherheit und Redaktion beim fiktiven Nachrichtensender Klarblick.",
    "briefing": "Dienstag, 18:30 Uhr: Die Hauptnachrichten beginnen in 30 Minuten. Eine Cutterin entdeckt im freigegebenen Beitrag ein ausgetauschtes Zitat. Das Redaktionssystem zeigt eine Änderung über ein externes Produktionskonto.",
    "takeaway": "Glaubwürdigkeit braucht überprüfbare Inhalte, geschützte Quellen und kontrollierte Veröffentlichungswege – auch unter Sendungsdruck.",
    "start": "n1",
    "nodes": {
      "n1": {
        "time": "Dienstag · 18:30",
        "situation": "Ein Beitrag enthält ein Zitat, das im Originalinterview nicht vorkommt. Die geänderte Fassung ist bereits für die Ausspielung eingeplant.",
        "question": "Was veranlassen Sie zuerst?",
        "options": [
          {
            "grade": "best",
            "text": "Beitrag und Ableitungen sperren, Originale und Änderungsspuren sichern und Redaktion sowie Sicherheitsteam alarmieren.",
            "why": "Gut, weil Sie eine Ausstrahlung verhindern und gleichzeitig die Untersuchung ermöglichen.",
            "consequence": "Die fragliche Fassung ist aus dem Ablauf genommen; die Originalaufnahme bleibt erhalten.",
            "next": "n2"
          },
          {
            "grade": "ok",
            "text": "Den Beitrag durch einen bereits geprüften Ersatz ersetzen und die Untersuchung nach der Sendung beginnen.",
            "why": "Okay, weil die unmittelbare Ausstrahlung verhindert wird. Gleichzeitig bleibt ein möglicher aktiver Zugriff bis dahin ungeprüft.",
            "consequence": "Der Beitrag ist ersetzt; das verdächtige Konto bleibt zunächst aktiv.",
            "next": "n2"
          },
          {
            "grade": "bad",
            "text": "Den Beitrag senden, weil die Freigabe im System bereits vorliegt.",
            "why": "Riskant, weil der konkrete Manipulationshinweis eine erneute Prüfung verlangt.",
            "consequence": "Das falsche Zitat läuft in den Nachrichten.",
            "next": "n2e"
          },
          {
            "grade": "bad",
            "text": "Die manipulierte Datei und sämtliche Versionsstände löschen, damit niemand sie versehentlich sendet.",
            "why": "Riskant, weil Sie Beweise und Vergleichsmöglichkeiten verlieren; andere Kopien können bestehen bleiben.",
            "consequence": "Der zentrale Versionsverlauf fehlt bei der Untersuchung.",
            "next": "n2e"
          }
        ]
      },
      "n2": {
        "time": "Dienstag · 18:38",
        "situation": "Das verdächtige Produktionskonto wurde gleichzeitig von zwei ungewöhnlichen Standorten genutzt. Es darf Beiträge hochladen und deren Freigabestatus ändern.",
        "question": "Wie gehen Sie mit dem Zugang um?",
        "options": [
          {
            "grade": "best",
            "text": "Konto sperren, aktive Sitzungen und Tokens widerrufen, Protokolle sichern und weitere Veröffentlichungsrechte prüfen.",
            "why": "Gut, weil ein Passwortwechsel allein bestehende Sitzungen oder Anwendungstokens nicht zuverlässig beendet.",
            "consequence": "Die bekannten Zugriffe sind unterbrochen; das Team grenzt weitere Änderungen ein.",
            "next": "n3"
          },
          {
            "grade": "ok",
            "text": "Das Passwort ändern und den Produktionspartner über einen bekannten Kontakt zur Prüfung auffordern.",
            "why": "Okay, weil neue Anmeldungen erschwert werden. Gleichzeitig können bestehende Sitzungen oder Tokens weiter nutzbar sein.",
            "consequence": "Der Partner prüft den Zugang; einzelne Sitzungen müssen zusätzlich beendet werden.",
            "next": "n3"
          },
          {
            "grade": "bad",
            "text": "Den Partner über das verdächtige Konto anschreiben und seine Antwort abwarten.",
            "why": "Riskant, weil der Angreifer diesen Kommunikationsweg kontrollieren könnte.",
            "consequence": "Eine vermeintliche Entwarnung verzögert die Sperrung.",
            "next": "n3e"
          },
          {
            "grade": "bad",
            "text": "Den Zugang bis zum Ende der Nachrichten aktiv lassen, damit letzte Korrekturen möglich bleiben.",
            "why": "Riskant, weil das Konto weiterhin Inhalte verändern und freigeben kann.",
            "consequence": "Ein weiterer eingeplanter Beitrag wird verändert.",
            "next": "n3e"
          }
        ]
      },
      "n2e": {
        "time": "Dienstag · 18:40",
        "situation": "Durch Ausstrahlung oder verlorene Versionsstände ist die Lage schwieriger geworden. Neue Änderungen laufen weiterhin über das externe Produktionskonto ein.",
        "question": "Wie stoppen Sie weitere Eingriffe?",
        "options": [
          {
            "grade": "best",
            "text": "Konto samt Sitzungen und Tokens sperren, Veröffentlichungen einfrieren und verbliebene Protokolle sowie Kopien sichern.",
            "why": "Gut, weil Sie weitere Eingriffe begrenzen und die noch verfügbare Beweislage erhalten.",
            "consequence": "Neue Änderungen stoppen; die Redaktion prüft die bereits verteilten Fassungen.",
            "next": "n3"
          },
          {
            "grade": "ok",
            "text": "Den gesamten externen Upload vorübergehend abschalten und die gezielte Kontoanalyse später nachholen.",
            "why": "Okay, weil Sie diesen Zugangspfad blockieren. Gleichzeitig bleiben andere Sitzungen und bereits erfolgte Änderungen zunächst ungeklärt.",
            "consequence": "Neue Uploads bleiben aus; die Prüfung der bestehenden Inhalte dauert länger.",
            "next": "n3"
          },
          {
            "grade": "bad",
            "text": "Das Konto als Köder aktiv lassen und während der Sendung weiter beobachten.",
            "why": "Riskant, weil ein beschreibbarer Veröffentlichungsweg während des Sendebetriebs weiteren Schaden ermöglicht.",
            "consequence": "Eine zusätzliche Fassung gelangt in den Freigabeprozess.",
            "next": "n3e"
          },
          {
            "grade": "bad",
            "text": "Dem Produktionspartner einen neuen Vollzugang geben und nur das Passwort des alten Kontos ändern.",
            "why": "Riskant, weil ein ungeprüfter Partnerzugang und verbleibende Sitzungen die Ursache nicht eingrenzen.",
            "consequence": "Die Redaktion kann vertrauenswürdige und verdächtige Änderungen weiter nicht sicher trennen.",
            "next": "n3e"
          }
        ],
        "escalated": true
      },
      "n3": {
        "time": "Dienstag · 18:45",
        "situation": "Drei weitere Beiträge wurden mit demselben Konto bearbeitet. Ein Export liegt schon im Social-Team, ein anderer bei einem Partnersender.",
        "question": "Wie weit ziehen Sie die Prüfung?",
        "options": [
          {
            "grade": "best",
            "text": "Alle seit dem frühesten verdächtigen Zugriff bearbeiteten Fassungen und Verteilwege erfassen, Empfänger warnen und gegen Originale prüfen.",
            "why": "Gut, weil Manipulationen in exportierten Kopien weiterleben und nicht an der Grenze des Redaktionssystems enden.",
            "consequence": "Social-Team und Partnersender stoppen die betroffenen Veröffentlichungen.",
            "next": "n4"
          },
          {
            "grade": "ok",
            "text": "Alle intern auffindbaren Beiträge prüfen und nur die nachweislich manipulierten Fassungen an Partner melden.",
            "why": "Okay, weil Sie intern systematisch vorgehen. Gleichzeitig könnten Partner vor Abschluss der Prüfung verdächtige Kopien veröffentlichen.",
            "consequence": "Intern sind die Fassungen gesperrt; externe Kopien bleiben vorerst verfügbar.",
            "next": "n4"
          },
          {
            "grade": "bad",
            "text": "Nur den zuerst gemeldeten Beitrag prüfen, da für die anderen noch keine Beschwerde vorliegt.",
            "why": "Riskant, weil derselbe kompromittierte Zugang weitere Änderungen ermöglicht hat.",
            "consequence": "Eine ungeprüfte Zweitfassung bleibt im Ablauf.",
            "next": "n4e"
          },
          {
            "grade": "bad",
            "text": "Die betroffenen Beiträge neu exportieren und die neuen Dateien ohne Inhaltsvergleich verteilen.",
            "why": "Riskant, weil ein neuer Export den manipulierten Inhalt lediglich erneut verpackt.",
            "consequence": "Partner erhalten die falschen Aussagen in einer neuen Datei.",
            "next": "n4e"
          }
        ]
      },
      "n3e": {
        "time": "Dienstag · 18:48",
        "situation": "Weitere Änderungen sind eingegangen. Mehrere Exporte liegen bei Social-Team und Partnersender; niemand hat bisher alle Empfänger erfasst.",
        "question": "Wie begrenzen Sie die Verbreitung?",
        "options": [
          {
            "grade": "best",
            "text": "Zentrale Rückrufliste erstellen, betroffene Empfänger sofort warnen und Veröffentlichungen bis zum Abgleich mit Originalen stoppen.",
            "why": "Gut, weil Sie die Verbreitung auch außerhalb des eigenen Systems angehen.",
            "consequence": "Die bekannten Empfänger bestätigen die Sperrung; weitere Verteilwege werden geprüft.",
            "next": "n4"
          },
          {
            "grade": "ok",
            "text": "Alle Beiträge im eigenen System sperren und den Partnersender pauschal vor möglichen Problemen warnen.",
            "why": "Okay, weil Sie den internen Ablauf stoppen und extern warnen. Gleichzeitig fehlen genaue Fassungen und Rückmeldungen der Empfänger.",
            "consequence": "Der Partnersender sucht selbst nach möglicherweise betroffenen Kopien.",
            "next": "n4"
          },
          {
            "grade": "bad",
            "text": "Nur die letzte Version zurückziehen, weil ältere Freigaben vor dem Alarm lagen.",
            "why": "Riskant, weil der Beginn der Kompromittierung noch nicht sicher feststeht.",
            "consequence": "Eine ältere manipulierte Fassung bleibt zur Veröffentlichung bereit.",
            "next": "n4e"
          },
          {
            "grade": "bad",
            "text": "Erst nach einem vollständigen Forensikbericht externe Empfänger informieren.",
            "why": "Riskant, weil die Beiträge während der Untersuchung weiterverbreitet werden können.",
            "consequence": "Ein Social-Clip mit dem falschen Zitat wird veröffentlicht.",
            "next": "n4e"
          }
        ],
        "escalated": true
      },
      "n4": {
        "time": "Dienstag · 18:53",
        "situation": "Sieben Minuten bis zu den Nachrichten. Zum betroffenen Thema liegen Originalinterview und unabhängig bestätigte Fakten vor. Ein geprüfter Live-Schaltweg ist verfügbar.",
        "question": "Wie berichtet die Redaktion?",
        "options": [
          {
            "grade": "best",
            "text": "Chefredaktion entscheidet: nur erneut geprüfte Fakten und Quellen nutzen, den gesperrten Beitrag durch einen freigegebenen Live-Block ersetzen.",
            "why": "Gut, weil die Redaktion aktuell berichten kann und die inhaltliche Freigabe bei ihr bleibt.",
            "consequence": "Die Sendung behandelt das Thema mit klar begrenzten, überprüften Aussagen.",
            "next": "n5"
          },
          {
            "grade": "ok",
            "text": "Das Thema vollständig streichen und einen unbetroffenen, geprüften Ersatzbeitrag senden.",
            "why": "Okay, weil Sie keine zweifelhafte Fassung ausstrahlen. Gleichzeitig verzichten Sie auf die mögliche gesicherte Berichterstattung.",
            "consequence": "Die Sendung startet mit Ersatz; das aktuelle Thema fehlt zunächst.",
            "next": "n5"
          },
          {
            "grade": "bad",
            "text": "Die manipulierte Fassung mit dem Hinweis senden, sie sei möglicherweise verändert worden.",
            "why": "Riskant, weil ein Hinweis die Verbreitung eines ungeprüften falschen Zitats nicht rechtfertigt.",
            "consequence": "Das falsche Zitat wird trotz Warnhinweis weitergeteilt.",
            "next": "n5e"
          },
          {
            "grade": "bad",
            "text": "Das Sicherheitsteam entscheiden lassen, welche inhaltlichen Aussagen politisch plausibel wirken.",
            "why": "Riskant, weil technische Sicherheit keine journalistische Verifikation ersetzt.",
            "consequence": "Eine technisch unauffällige Aussage wird ohne Quellenprüfung übernommen.",
            "next": "n5e"
          }
        ]
      },
      "n4e": {
        "time": "Dienstag · 18:55",
        "situation": "Eine verdächtige Kopie ist noch bei einem Partner verfügbar. Für die eigene Sendung bleiben fünf Minuten. Es gibt einen geprüften Ersatzbeitrag und verifizierte Kernfakten.",
        "question": "Was geben Sie für die Sendung frei?",
        "options": [
          {
            "grade": "best",
            "text": "Nur unabhängig verifizierte Kernfakten in einem redaktionell freigegebenen Kurzblock; parallel den Rückruf beim Partner nachverfolgen.",
            "why": "Gut, weil Sendungsentscheidung und externe Eindämmung gleichzeitig nötig sind.",
            "consequence": "Der Kurzblock läuft; der Partner bestätigt anschließend die Sperrung.",
            "next": "n5"
          },
          {
            "grade": "ok",
            "text": "Das Thema durch einen unbetroffenen Beitrag ersetzen und die aktuelle Meldung später nachreichen.",
            "why": "Okay, weil der eigene Ablauf verlässlich bleibt. Gleichzeitig fehlt die mögliche aktuelle Einordnung.",
            "consequence": "Der Ersatzbeitrag läuft; die Redaktion arbeitet an einem geprüften Update.",
            "next": "n5"
          },
          {
            "grade": "bad",
            "text": "Die Partnerfassung übernehmen, weil sie außerhalb des betroffenen Systems gespeichert liegt.",
            "why": "Riskant, weil ein anderer Speicherort keine unabhängige Prüfung des Inhalts bedeutet.",
            "consequence": "Die bereits exportierte Manipulation erreicht die eigene Sendung.",
            "next": "n5e"
          },
          {
            "grade": "bad",
            "text": "Das falsche Zitat im Moderationstext sinngemäß wiedergeben, ohne den manipulierten Clip zu zeigen.",
            "why": "Riskant, weil die falsche Aussage auch als Moderation falsch bleibt.",
            "consequence": "Das Zitat verbreitet sich als vermeintlich bestätigte Nachricht.",
            "next": "n5e"
          }
        ],
        "escalated": true
      },
      "n5": {
        "time": "Dienstag · 19:20",
        "situation": "Die Protokolle zeigen auch Downloads vertraulicher Rechercheunterlagen. Darin stehen Kontaktdaten einer bislang anonymen Quelle. Ein Abfluss ist noch nicht abschließend bestätigt.",
        "question": "Wie schützen Sie die Quelle?",
        "options": [
          {
            "grade": "best",
            "text": "Zugriffe begrenzen, Chefredaktion, Recht und Datenschutz vertraulich einbinden und sichere Kontaktaufnahme sowie individuelle Schutzmaßnahmen prüfen.",
            "why": "Gut, weil möglicher Quellenschaden früh bewertet werden muss und die Identität nur einem engen Kreis bekannt sein sollte.",
            "consequence": "Die zuständigen Personen koordinieren Schutz und Prüfung über einen sicheren Kanal.",
            "next": "n6"
          },
          {
            "grade": "ok",
            "text": "Unterlagen sperren und nur die Chefredaktion informieren; weitere Schutzentscheidungen nach der nächsten Analyse treffen.",
            "why": "Okay, weil Sie den Zugriff begrenzen. Gleichzeitig können zeitkritische Schutz- und Datenschutzfragen liegen bleiben.",
            "consequence": "Die Unterlagen sind gesperrt; die Bewertung des persönlichen Risikos verzögert sich.",
            "next": "n6"
          },
          {
            "grade": "bad",
            "text": "Den Namen der Quelle im großen Krisenchat nennen, damit alle nach entsprechenden Dateien suchen.",
            "why": "Riskant, weil Sie die vertrauliche Identität zusätzlich verbreiten.",
            "consequence": "Die Quellendaten liegen nun in weiteren Chatverläufen.",
            "next": "n6e"
          },
          {
            "grade": "bad",
            "text": "Die Rechercheunterlagen löschen und nichts weiter unternehmen, solange kein Leak öffentlich ist.",
            "why": "Riskant, weil Löschen fremde Kopien nicht zurückholt und notwendige Schutzmaßnahmen sowie Beweise verhindert.",
            "consequence": "Das Team kann Umfang und mögliche Gefährdung schlechter nachvollziehen.",
            "next": "n6e"
          }
        ]
      },
      "n5e": {
        "time": "Dienstag · 19:25",
        "situation": "Das falsche Zitat ist ausgestrahlt oder online verbreitet worden. Zugleich weisen Downloads auf einen möglichen Abfluss vertraulicher Rechercheunterlagen hin.",
        "question": "Was hat jetzt Priorität?",
        "options": [
          {
            "grade": "best",
            "text": "Die Falschinformation sichtbar korrigieren, Empfänger informieren und parallel in engem Kreis Quellenschutz sowie Datenschutzfolgen bearbeiten.",
            "why": "Gut, weil öffentliche Richtigstellung und vertraulicher Schutz unterschiedliche, gleichzeitig nötige Maßnahmen sind.",
            "consequence": "Die Korrektur ist auffindbar; mögliche Betroffene werden geschützt angesprochen.",
            "next": "n6"
          },
          {
            "grade": "ok",
            "text": "Die Falschinformation korrigieren und alle vertraulichen Schutzfragen bis zum Forensikabschluss zurückstellen.",
            "why": "Okay, weil die öffentliche Falschinformation berichtigt wird. Gleichzeitig kann ein frühes Schutzfenster für die Quelle verloren gehen.",
            "consequence": "Die Korrektur steht; die Gefährdungsbewertung beginnt verspätet.",
            "next": "n6"
          },
          {
            "grade": "bad",
            "text": "Das Zitat kommentarlos aus den Online-Fassungen entfernen und auf eine öffentliche Korrektur verzichten.",
            "why": "Riskant, weil bereits erreichte Zuschauer und externe Kopien so keine Richtigstellung erhalten.",
            "consequence": "Screenshots verbreiten sich weiter; die stille Änderung wird selbst zum Vorwurf.",
            "next": "n6e"
          },
          {
            "grade": "bad",
            "text": "Zur Entlastung des Senders die Rohunterlagen samt Kontakten als Beleg veröffentlichen.",
            "why": "Riskant, weil Sie vertrauliche Quellen und personenbezogene Daten zusätzlich offenlegen.",
            "consequence": "Die betroffene Quelle verliert ihre bisherige Anonymität.",
            "next": "n6e"
          }
        ],
        "escalated": true
      },
      "n6": {
        "time": "Mittwoch · 09:00",
        "situation": "Das externe Konto ist gesperrt. Der Produktionspartner hat seinen Arbeitsplatz neu aufgesetzt und möchte sofort wieder hochladen und selbst freigeben.",
        "question": "Unter welchen Bedingungen öffnen Sie den Workflow?",
        "options": [
          {
            "grade": "best",
            "text": "Bereinigung und Zugänge prüfen, Sitzungen und Tokens erneuern, Upload und Freigabe trennen und zunächst im Vier-Augen-Prinzip arbeiten.",
            "why": "Gut, weil Partnerlieferung und interne Veröffentlichung getrennte Vertrauensschritte brauchen.",
            "consequence": "Der Partner liefert wieder; jede Veröffentlichung erhält eine unabhängige Freigabe.",
            "next": "n7"
          },
          {
            "grade": "ok",
            "text": "Uploads in einen getrennten Prüfbereich erlauben und jede Datei vorerst vollständig manuell kontrollieren.",
            "why": "Okay, weil keine direkte Veröffentlichung möglich ist. Gleichzeitig fehlen für den Dauerbetrieb noch geklärte Zugangs- und Rollenregeln.",
            "consequence": "Die Zusammenarbeit startet langsam mit hohem internem Prüfaufwand.",
            "next": "n7"
          },
          {
            "grade": "bad",
            "text": "Die alten Rechte wiederherstellen, weil der Arbeitsplatz jetzt neu installiert ist.",
            "why": "Riskant, weil Neuinstallation allein kompromittierte Konten, Tokens und zu weitgehende Rechte nicht klärt.",
            "consequence": "Ein Partnerkonto kann erneut ohne interne Kontrolle veröffentlichen.",
            "next": "n7e"
          },
          {
            "grade": "bad",
            "text": "Nur Dateinamen und Prüfsummen vergleichen und damit die redaktionelle Prüfung ersetzen.",
            "why": "Riskant, weil Prüfsummen Veränderungen zeigen können, aber ohne vertrauenswürdige Referenz keine inhaltliche Wahrheit belegen.",
            "consequence": "Eine bereits manipulierte Referenzdatei besteht die technische Kontrolle.",
            "next": "n7e"
          }
        ]
      },
      "n6e": {
        "time": "Mittwoch · 10:00",
        "situation": "Die öffentliche Korrektur und der mögliche Quellenschaden binden das Team. Der Partner drängt auf Normalbetrieb, eine gemeinsame Ursachenanalyse fehlt.",
        "question": "Wie starten Sie die Zusammenarbeit wieder?",
        "options": [
          {
            "grade": "best",
            "text": "Gemeinsame Bereinigung und Zugangsprüfung verlangen; Lieferungen isoliert annehmen und nur nach unabhängiger redaktioneller Freigabe veröffentlichen.",
            "why": "Gut, weil Sie handlungsfähig bleiben und ungeklärtes Vertrauen nicht mit Vollzugriff überbrücken.",
            "consequence": "Geprüfte Lieferungen sind möglich; die direkte Veröffentlichung bleibt gesperrt.",
            "next": "n7"
          },
          {
            "grade": "ok",
            "text": "Den Partner vollständig gesperrt lassen und zunächst ausschließlich intern produzieren.",
            "why": "Okay, weil Sie den ungeklärten Zugang nicht öffnen. Gleichzeitig bleibt verfügbare externe Produktionshilfe ungenutzt.",
            "consequence": "Das interne Team übernimmt zusätzliche Schichten.",
            "next": "n7"
          },
          {
            "grade": "bad",
            "text": "Die alte Freigabeberechtigung wieder aktivieren, damit das überlastete interne Team entlastet wird.",
            "why": "Riskant, weil Sie den kritischen Veröffentlichungsweg ohne geklärte Ursache erneut öffnen.",
            "consequence": "Unabhängige Kontrolle fehlt wieder an derselben Stelle.",
            "next": "n7e"
          },
          {
            "grade": "bad",
            "text": "Dem Partner ein gemeinsames Konto mit der Redaktion geben, damit beide flexibel korrigieren können.",
            "why": "Riskant, weil gemeinsame Konten Verantwortlichkeit und Eingrenzung erschweren.",
            "consequence": "Neue Änderungen lassen sich nicht mehr einzelnen Beteiligten zuordnen.",
            "next": "n7e"
          }
        ],
        "escalated": true
      },
      "n7": {
        "time": "Vier Wochen später",
        "situation": "Die Auswertung zeigt: Externe Lieferung und interne Freigabe liefen über dasselbe Konto. Exportierte Fassungen waren nur lückenhaft nachverfolgbar.",
        "question": "Welche Verbesserung setzen Sie um?",
        "options": [
          {
            "grade": "best",
            "text": "Rollen trennen, individuelle befristete Zugänge mit MFA nutzen, Versionen und Empfänger dokumentieren und Rückruf sowie Korrektur üben.",
            "why": "Gut, weil Sie technische Kontrolle mit redaktioneller Verantwortung über den gesamten Veröffentlichungsweg verbinden.",
            "consequence": "Eine Übung verfolgt einen Testbeitrag bis zu allen bekannten Empfängern zurück."
          },
          {
            "grade": "ok",
            "text": "MFA und bessere Änderungsprotokolle einführen; Rückrufprozesse später ergänzen.",
            "why": "Okay, weil Sie Zugänge und Nachvollziehbarkeit verbessern. Gleichzeitig bleiben exportierte Kopien im Ernstfall schwer erreichbar.",
            "consequence": "Interne Änderungen sind sichtbar; der Rückruf bei Partnern bleibt Handarbeit."
          },
          {
            "grade": "bad",
            "text": "Nur einen KI-Detektor einsetzen und Beiträge bei unauffälligem Ergebnis automatisch freigeben.",
            "why": "Riskant, weil ein Detektor weder jede Manipulation erkennt noch Quellenprüfung und Freigabe ersetzt.",
            "consequence": "Ein inhaltlich veränderter Beitrag wird vom Detektor nicht beanstandet."
          },
          {
            "grade": "bad",
            "text": "Allen externen Partnern eine Sicherheitserklärung abverlangen und die bestehenden Vollzugriffe beibehalten.",
            "why": "Riskant, weil eine Erklärung die technisch möglichen Eingriffe nicht begrenzt.",
            "consequence": "Das gleiche Konto kann weiterhin liefern und veröffentlichen."
          }
        ]
      },
      "n7e": {
        "time": "Sechs Wochen später",
        "situation": "Nach Vertrauensverlust und aufwendigen Korrekturen fordert die Chefredaktion einen gemeinsamen Maßnahmenplan. Technik und Redaktion haben den Vorfall bisher getrennt ausgewertet.",
        "question": "Wie gehen Sie vor?",
        "options": [
          {
            "grade": "best",
            "text": "Gemeinsame Auswertung mit klaren Verantwortlichen für Inhalt, Zugänge, Quellenschutz und Korrektur; Maßnahmen und Übungen terminieren.",
            "why": "Gut, weil die Lücken mehrere Teams und den gesamten Veröffentlichungsweg betreffen.",
            "consequence": "Ein gemeinsamer Test prüft erstmals Manipulationserkennung, Rückruf und Quellenschutz zusammen."
          },
          {
            "grade": "ok",
            "text": "Zunächst alle technischen Empfehlungen umsetzen und die redaktionellen Abläufe im nächsten Quartal besprechen.",
            "why": "Okay, weil Technik Risiken senkt. Gleichzeitig bleiben Freigabe und Korrektur als bekannte Prozesslücken offen.",
            "consequence": "Zugänge sind besser geschützt; im Test ist die Verantwortung für den Rückruf weiter unklar."
          },
          {
            "grade": "bad",
            "text": "Die Verantwortung allein dem Produktionspartner zuweisen und intern keine Rollen verändern.",
            "why": "Riskant, weil die eigenen Freigabe- und Verteilwege den Schaden mit ermöglicht haben.",
            "consequence": "Interne Kontrollen bleiben vom guten Zustand des Partners abhängig."
          },
          {
            "grade": "bad",
            "text": "Den Fall nach der öffentlichen Korrektur schließen und weitere Auswertung vermeiden.",
            "why": "Riskant, weil eine Richtigstellung die Ursache und unklare Schutzprozesse nicht beseitigt.",
            "consequence": "Die nächste verdächtige Änderung trifft auf dieselben offenen Fragen."
          }
        ],
        "escalated": true
      }
    }
  },
  {
    "id": "liveangriff-radio-westwelle",
    "title": "Cyberangriff während der Radio-Live-Reportage",
    "short": "Radio-Livebetrieb",
    "sector": "Radio · Außenreportage und Studio",
    "role": "Sie leiten die Sendetechnik des fiktiven Lokalradios Westwelle.",
    "briefing": "Samstag, 14:10 Uhr: Westwelle berichtet live von einem Stadtfest. Plötzlich läuft über den Rückkanal zur Außenreportage eine unbekannte Ansage. Im Studio zeigt das Fernwartungsportal einen nicht zugeordneten Zugriff. Ein unabhängiger Studiomikrofonweg und ein lokaler Notfallplayer stehen bereit.",
    "takeaway": "Live bleiben heißt die Kontrolle über Signal und Zugänge behalten: kompromittierte Wege trennen, Ersatzbetrieb prüfen und Informationen redaktionell verifizieren.",
    "start": "n1",
    "nodes": {
      "n1": {
        "time": "Samstag · 14:10",
        "situation": "Im Rückkanal hört der Reporter eine unbekannte Ansage. Noch ist sie nicht auf Sendung. Der zugehörige Zuspielweg ist am Studiomischpult angewählt.",
        "question": "Was tun Sie zuerst?",
        "options": [
          {
            "grade": "best",
            "text": "Den betroffenen Audioweg am sicheren Kontrollpunkt stummschalten und isolieren; auf das geprüfte Studiomikrofon wechseln und den Vorfall auslösen.",
            "why": "Gut, weil Sie den verdächtigen Weg stoppen, bevor er ins Programm gelangt, und einen kontrollierten Ersatz nutzen.",
            "consequence": "Die Moderation übernimmt aus dem Studio; der Außenweg bleibt getrennt.",
            "next": "n2"
          },
          {
            "grade": "ok",
            "text": "Die Außenreportage beenden und den lokalen Notfallplayer starten; die technische Untersuchung anschließend organisieren.",
            "why": "Okay, weil Sie den fraglichen Weg aus dem Programm nehmen. Gleichzeitig bleibt der verdächtige Fernzugriff zunächst ungeklärt.",
            "consequence": "Das Ersatzprogramm läuft; das Team beginnt verzögert mit der Zugriffssperre.",
            "next": "n2"
          },
          {
            "grade": "bad",
            "text": "Den Reporter bitten, die Ansage zu ignorieren und die Schalte wie geplant auf Sendung zu geben.",
            "why": "Riskant, weil die Herkunft des Signals ungeklärt ist und es in den Sendeton gelangen kann.",
            "consequence": "Die unbekannte Ansage läuft kurz im Programm.",
            "next": "n2e"
          },
          {
            "grade": "bad",
            "text": "Den betroffenen Audioweg neu verbinden und die Lautstärke erhöhen, um die fremde Ansage besser zu verstehen.",
            "why": "Riskant, weil Sie einen verdächtigen Signalweg weiter nutzen statt ihn einzugrenzen.",
            "consequence": "Die fremde Zuspielung überlagert die Rückmeldung des Reporters.",
            "next": "n2e"
          }
        ]
      },
      "n2": {
        "time": "Samstag · 14:15",
        "situation": "Im Fernwartungsportal ist eine unbekannte Sitzung aktiv. Das Dienstleisterkonto kann den Reportage-Codec und Teile der Audio-Routing-Steuerung verwalten.",
        "question": "Wie stoppen Sie den Zugriff?",
        "options": [
          {
            "grade": "best",
            "text": "Sitzung und Konto sperren, zugehörige Tokens widerrufen, Fernwartungsweg begrenzen und Protokolle sichern; den Partner über bekannte Nummer kontaktieren.",
            "why": "Gut, weil Sie den aktiven Zugang unterbrechen und die Prüfung über einen unabhängig verifizierten Kontakt beginnen.",
            "consequence": "Die Sitzung endet; das Team prüft die letzten Routing-Änderungen.",
            "next": "n3"
          },
          {
            "grade": "ok",
            "text": "Den Fernwartungszugang am Netz sperren und die detaillierte Kontenprüfung nach Stabilisierung des Programms durchführen.",
            "why": "Okay, weil Sie diesen Zugriffsweg blockieren. Gleichzeitig müssen weitere Sitzungen, Tokens und Änderungen noch geprüft werden.",
            "consequence": "Die Verbindung ist getrennt; der Zustand der Konfiguration bleibt vorerst offen.",
            "next": "n3"
          },
          {
            "grade": "bad",
            "text": "Nur das Passwort ändern und die bestehende Sitzung zur Diagnose offen lassen.",
            "why": "Riskant, weil eine aktive Sitzung trotz Passwortwechsel weiter nutzbar sein kann.",
            "consequence": "Im Portal erscheint eine weitere Routing-Änderung.",
            "next": "n3e"
          },
          {
            "grade": "bad",
            "text": "Die im verdächtigen Portal angezeigte Supportnummer anrufen und den dort verlangten neuen Vollzugriff einrichten.",
            "why": "Riskant, weil ein kompromittierter Kanal keine verlässliche Kontaktverifikation bietet.",
            "consequence": "Eine nicht verifizierte Person erhält zusätzliche Berechtigungen.",
            "next": "n3e"
          }
        ]
      },
      "n2e": {
        "time": "Samstag · 14:17",
        "situation": "Die fremde Ansage war hörbar oder der Reportagekanal bleibt gestört. Im Fernwartungsportal werden weitere Änderungen protokolliert.",
        "question": "Was veranlassen Sie jetzt?",
        "options": [
          {
            "grade": "best",
            "text": "Fernzugriff samt aktiven Sitzungen sperren, den Außenweg getrennt lassen und Konfiguration sowie Protokolle sichern.",
            "why": "Gut, weil der laufende Eingriff beendet und der verdächtige Signalweg kontrolliert aus dem Programm gehalten wird.",
            "consequence": "Die Änderungen stoppen; der unabhängige Studioweg wird geprüft.",
            "next": "n3"
          },
          {
            "grade": "ok",
            "text": "Die gesamte externe Verbindung abschalten und den genauen Konten- und Konfigurationsabgleich nachholen.",
            "why": "Okay, weil der externe Zugriff unterbrochen ist. Gleichzeitig bleibt offen, welche Änderungen bereits wirksam sind.",
            "consequence": "Weitere externe Eingriffe bleiben aus; die Konfiguration muss anschließend geprüft werden.",
            "next": "n3"
          },
          {
            "grade": "bad",
            "text": "Den Audiopegel begrenzen und den Angreifer weiter beobachten, um seine Absicht zu erkennen.",
            "why": "Riskant, weil eine leisere fremde Ansage weiterhin Programmkontrolle und Glaubwürdigkeit gefährdet.",
            "consequence": "Eine weitere unautorisierte Einspielung erreicht den ausgewählten Kanal.",
            "next": "n3e"
          },
          {
            "grade": "bad",
            "text": "Den Dienstleister um schnelle Hilfe über dasselbe verdächtige Konto bitten und alle Sperren aufheben.",
            "why": "Riskant, weil Hilfe über einen ungeklärten Zugang den Angriffsweg offen hält.",
            "consequence": "Weitere Konfigurationsänderungen sind nicht sicher dem Partner zuzuordnen.",
            "next": "n3e"
          }
        ],
        "escalated": true
      },
      "n3": {
        "time": "Samstag · 14:25",
        "situation": "Der Außenweg bleibt gesperrt. Ein unabhängiger Mikrofonweg und lokal gespeicherte, geprüfte Musik sind verfügbar. Die unbekannte Sitzung könnte auch das Routing verändert haben.",
        "question": "Wie führen Sie das Live-Programm fort?",
        "options": [
          {
            "grade": "best",
            "text": "Routing und Ersatzweg prüfen, über unabhängigen Mikrofonweg moderieren und den tatsächlichen Sendeton unabhängig abhören.",
            "why": "Gut, weil die Anzeige im Studio allein nicht belegt, was über UKW und Stream tatsächlich beim Publikum ankommt.",
            "consequence": "Ein kontrolliertes Studioprogramm läuft; der ausgestrahlte Ton wird fortlaufend gegengeprüft.",
            "next": "n4"
          },
          {
            "grade": "ok",
            "text": "Die Live-Moderation aussetzen und ausschließlich den geprüften lokalen Notfallplayer über den sicheren Ersatzweg senden.",
            "why": "Okay, weil Sie einen kontrollierten Ablauf nutzen. Gleichzeitig entfällt die verfügbare Live-Berichterstattung aus dem Studio.",
            "consequence": "Musik läuft stabil, aktuelle Einordnung fehlt zunächst.",
            "next": "n4"
          },
          {
            "grade": "bad",
            "text": "Die gespeicherte Routing-Konfiguration laden und ohne Abhörkontrolle zur Außenreportage zurückschalten.",
            "why": "Riskant, weil eine gespeicherte Konfiguration nicht automatisch vertrauenswürdig ist und der Außenweg ungeprüft bleibt.",
            "consequence": "Der Rückkanal landet erneut auf einem falschen Ausgang.",
            "next": "n4e"
          },
          {
            "grade": "bad",
            "text": "Den regulären Stream eines Partners als Ersatz übernehmen, ohne Inhalt und Rechte vorher abzustimmen.",
            "why": "Riskant, weil Sie Kontrolle und Verantwortung für fremdes Programm ungeprüft übernehmen.",
            "consequence": "Im eigenen Programm laufen unpassende Inhalte und fremde Werbung.",
            "next": "n4e"
          }
        ]
      },
      "n3e": {
        "time": "Samstag · 14:28",
        "situation": "Die Routing-Konfiguration ist nicht vertrauenswürdig. Hörer melden fremde Töne. Ein separater, vorbereiteter Mikrofon- und Notfallplayerweg umgeht die betroffene Steuerung.",
        "question": "Wie stabilisieren Sie das Programm?",
        "options": [
          {
            "grade": "best",
            "text": "Den separaten Weg technisch prüfen, dort kontrolliert senden und UKW sowie Stream unabhängig abhören.",
            "why": "Gut, weil Sie die betroffene Steuerung umgehen und das Ergebnis beim Publikum überprüfen.",
            "consequence": "Das reduzierte Studioprogramm ist auf beiden Verbreitungswegen sauber hörbar.",
            "next": "n4"
          },
          {
            "grade": "ok",
            "text": "Ausschließlich den unabhängigen Notfallplayer senden, bis die reguläre Steuerung vollständig geprüft ist.",
            "why": "Okay, weil Sie einen kontrollierten Ersatz nutzen. Gleichzeitig bleibt sichere Live-Moderation vorerst ungenutzt.",
            "consequence": "Das Ersatzprogramm läuft; die Live-Berichterstattung pausiert.",
            "next": "n4"
          },
          {
            "grade": "bad",
            "text": "Weitersenden, solange die Pegelanzeigen im Studio normal aussehen.",
            "why": "Riskant, weil Pegel weder die Herkunft noch den Inhalt des tatsächlich ausgestrahlten Signals belegen.",
            "consequence": "Die Hörer melden weiter unautorisierte Audioanteile.",
            "next": "n4e"
          },
          {
            "grade": "bad",
            "text": "Den separaten Ersatzweg wieder an die verdächtige zentrale Steuerung anbinden, damit die Bedienung einfacher wird.",
            "why": "Riskant, weil Sie die Unabhängigkeit des Ersatzwegs aufgeben.",
            "consequence": "Auch der Ersatzweg folgt nun ungeprüften Routing-Befehlen.",
            "next": "n4e"
          }
        ],
        "escalated": true
      },
      "n4": {
        "time": "Samstag · 14:35",
        "situation": "Im verdächtigen Rückkanal wurde eine angebliche Räumungsanweisung für das Stadtfest abgespielt. Polizei und Veranstaltungsleitung haben sie bislang nicht bestätigt.",
        "question": "Wie behandelt die Redaktion diese Information?",
        "options": [
          {
            "grade": "best",
            "text": "Über bekannte Kontakte bei Einsatzleitung und Veranstalter verifizieren; bis dahin keine Räumung behaupten und nur bestätigte Informationen senden.",
            "why": "Gut, weil ein kompromittierter Audiokanal keine verlässliche Quelle für sicherheitsrelevante Anweisungen ist.",
            "consequence": "Die Redaktion erhält eine belastbare Lageauskunft und richtet die Berichterstattung danach aus.",
            "next": "n5"
          },
          {
            "grade": "ok",
            "text": "Die unbestätigte Meldung zurückhalten und vorerst auf eigene Berichte vom Stadtfest verzichten.",
            "why": "Okay, weil Sie die Behauptung nicht verbreiten. Gleichzeitig bleibt mögliche verifizierte Berichterstattung aus.",
            "consequence": "Das Programm bleibt sachlich, liefert aber zunächst keine aktuellen Informationen vom Fest.",
            "next": "n5"
          },
          {
            "grade": "bad",
            "text": "Die Räumung vorsorglich als Tatsache melden, weil Sicherheit vor Schnelligkeitsbedenken geht.",
            "why": "Riskant, weil eine falsche Anweisung Menschen fehlleiten und Abläufe vor Ort stören kann.",
            "consequence": "Hörer fragen besorgt bei der Veranstaltungsleitung nach.",
            "next": "n5e"
          },
          {
            "grade": "bad",
            "text": "Die fremde Ansage mit einem kurzen Zweifelshinweis vollständig wiederholen.",
            "why": "Riskant, weil die konkrete Anweisung trotz Vorbehalt als echte Warnung verstanden werden kann.",
            "consequence": "Ein gekürzter Mitschnitt verbreitet sich ohne den Zweifelshinweis.",
            "next": "n5e"
          }
        ]
      },
      "n4e": {
        "time": "Samstag · 14:38",
        "situation": "Hörer melden eine angebliche Räumungsansage aus dem Programm. Ob und in welchem Umfang sie ausgestrahlt wurde, wird geprüft. Eine Bestätigung der Einsatzleitung fehlt.",
        "question": "Was senden Sie jetzt?",
        "options": [
          {
            "grade": "best",
            "text": "Klarstellen, dass die Ansage nicht redaktionell bestätigt ist, die Lage über bekannte Stellen verifizieren und zeitnah ein geprüftes Update senden.",
            "why": "Gut, weil Sie die Glaubwürdigkeit der fremden Ansage sofort einordnen, ohne selbst eine ungeprüfte Gegenbehauptung aufzustellen.",
            "consequence": "Die Redaktion veröffentlicht nach Rücksprache eine bestätigte Lageinformation.",
            "next": "n5"
          },
          {
            "grade": "ok",
            "text": "Nur auf offizielle Informationskanäle verweisen und bis zur Verifikation keine weitere Lagebewertung senden.",
            "why": "Okay, weil Sie keine neue ungeprüfte Behauptung verbreiten. Gleichzeitig bleibt die Rolle der eigenen Ansage zunächst unerklärt.",
            "consequence": "Hörer suchen offizielle Informationen; Rückfragen an den Sender bleiben.",
            "next": "n5"
          },
          {
            "grade": "bad",
            "text": "Behaupten, es gebe garantiert keine Gefahr, weil die Ansage vermutlich von Angreifern stammt.",
            "why": "Riskant, weil eine manipulierte Quelle keine Aussage über die tatsächliche Lage vor Ort erlaubt.",
            "consequence": "Die Redaktion muss ihre unbelegte Entwarnung zurücknehmen.",
            "next": "n5e"
          },
          {
            "grade": "bad",
            "text": "Die Ansage erneut senden und das Publikum abstimmen lassen, ob sie glaubwürdig klingt.",
            "why": "Riskant, weil eine Abstimmung keine Verifikation ersetzt und die fremde Anweisung zusätzlich verbreitet.",
            "consequence": "Weitere Mitschnitte zirkulieren als vermeintliche Nachricht.",
            "next": "n5e"
          }
        ],
        "escalated": true
      },
      "n5": {
        "time": "Samstag · 14:50",
        "situation": "Die Reporterin vor Ort braucht einen neuen Rückkanal. Ihr bisheriges Gerät hängt am betroffenen Codec. Ein geprüftes Ersatztelefon und eine bekannte Redaktionsnummer stehen bereit.",
        "question": "Wie setzen Sie die Zusammenarbeit fort?",
        "options": [
          {
            "grade": "best",
            "text": "Über die bekannte Nummer zurückrufen, Identität bestätigen und das geprüfte Ersatztelefon für redaktionelle Abstimmung nutzen; Schalten separat freigeben.",
            "why": "Gut, weil ein unabhängiger verifizierter Kontakt Abstimmung ermöglicht, ohne den kompromittierten Audioweg zu öffnen.",
            "consequence": "Die Reporterin liefert geprüfte Updates; jede Live-Schalte wird gezielt freigegeben.",
            "next": "n6"
          },
          {
            "grade": "ok",
            "text": "Die Reporterin ins Studio zurückholen und bis dahin nur aus dem Studio berichten.",
            "why": "Okay, weil Sie den fraglichen Außenweg vermeiden. Gleichzeitig verlieren Sie vorübergehend die Berichterstattung vom Ort.",
            "consequence": "Die Berichterstattung läuft eingeschränkt weiter, bis die Reporterin zurück ist.",
            "next": "n6"
          },
          {
            "grade": "bad",
            "text": "Den alten Codec wieder verbinden, nachdem der Dienstleister mündlich Entwarnung gegeben hat.",
            "why": "Riskant, weil eine Zusage die Prüfung von Konfiguration und Zugängen nicht ersetzt.",
            "consequence": "Eine ungeklärte Routing-Einstellung wirkt erneut auf den Signalweg.",
            "next": "n6e"
          },
          {
            "grade": "bad",
            "text": "Über den im verdächtigen Rückkanal genannten Messenger-Kontakt einen neuen Zugang vereinbaren.",
            "why": "Riskant, weil Sie Identität und Vertrauenswürdigkeit über denselben kompromittierten Kanal ableiten.",
            "consequence": "Redaktionelle Absprachen erreichen einen nicht verifizierten Kontakt.",
            "next": "n6e"
          }
        ]
      },
      "n5e": {
        "time": "Samstag · 14:55",
        "situation": "Die fragliche Ansage hat Rückfragen ausgelöst. Die Reporterin erhält im alten Rückkanal weitere angebliche Anweisungen aus dem Studio. Ein unabhängiges Ersatztelefon liegt bereit.",
        "question": "Wie stellen Sie verlässliche Abstimmung her?",
        "options": [
          {
            "grade": "best",
            "text": "Den alten Rückkanal verwerfen, die Reporterin über bekannte Nummer identifizieren und nur über den geprüften Ersatzweg koordinieren.",
            "why": "Gut, weil die weitere Abstimmung eine unabhängig bestätigte Gegenstelle braucht.",
            "consequence": "Die Reporterin ignoriert den alten Kanal und liefert über den verifizierten Kontakt.",
            "next": "n6"
          },
          {
            "grade": "ok",
            "text": "Die Reporterin zurückrufen und die Außenberichterstattung bis zu ihrer Rückkehr ins Studio beenden.",
            "why": "Okay, weil Sie die kompromittierte Abstimmung beenden. Gleichzeitig fehlt vorerst die eigene Beobachtung vor Ort.",
            "consequence": "Das Studio übernimmt; die Reporterin kehrt zurück.",
            "next": "n6"
          },
          {
            "grade": "bad",
            "text": "Die Reporterin bitten, im alten Rückkanal ein Codewort zu nennen und danach den Kanal weiter nutzen.",
            "why": "Riskant, weil ein mitlesender oder mithörender Angreifer den weiter kompromittierten Kanal dadurch nicht verliert.",
            "consequence": "Absprachen bleiben für die fremde Gegenstelle hörbar.",
            "next": "n6e"
          },
          {
            "grade": "bad",
            "text": "Die neuen Anweisungen befolgen, wenn die Stimme wie die bekannte Studioredaktion klingt.",
            "why": "Riskant, weil eine vertraut klingende Stimme über einen kompromittierten Kanal keine verifizierte Identität belegt.",
            "consequence": "Die Reporterin richtet sich nach einer nicht bestätigten Anweisung.",
            "next": "n6e"
          }
        ],
        "escalated": true
      },
      "n6": {
        "time": "Samstag · 16:00",
        "situation": "Der Dienstleister meldet den Codec als bereinigt. Im Portal wurde das gemeinsame Wartungskonto ersetzt. Ein vollständiger Abgleich des Routings steht noch aus.",
        "question": "Wann geben Sie die normale Außenübertragung frei?",
        "options": [
          {
            "grade": "best",
            "text": "Nach geprüftem Routing, erneuerten Zugängen und Sitzungen sowie einem beaufsichtigten Test außerhalb des Programms mit unabhängiger Abhörkontrolle.",
            "why": "Gut, weil technische Bereinigung und tatsächlicher Signalverlauf gemeinsam geprüft werden müssen.",
            "consequence": "Die Testschalte erreicht nur die vorgesehenen Ausgänge; die Freigabe wird dokumentiert.",
            "next": "n7"
          },
          {
            "grade": "ok",
            "text": "Den Ersatzbetrieb bis nach der Veranstaltung beibehalten und dann den gesamten Außenweg prüfen.",
            "why": "Okay, weil Sie unter Sendungsdruck keinen ungeprüften Weg öffnen. Gleichzeitig bleibt die mögliche geprüfte Rückkehr heute ungenutzt.",
            "consequence": "Der Tag endet im eingeschränkten Betrieb; die Prüfung folgt danach.",
            "next": "n7"
          },
          {
            "grade": "bad",
            "text": "Den Codec sofort zuschalten, weil der Hersteller die Bereinigung bestätigt hat.",
            "why": "Riskant, weil der Herstellerbericht den noch ungeprüften Signalweg im eigenen Studio nicht ersetzt.",
            "consequence": "Eine verbliebene Routing-Änderung stört die nächste Schalte.",
            "next": "n7e"
          },
          {
            "grade": "bad",
            "text": "Das neue Passwort testen und den ersten echten Live-Einsatz zugleich als Funktionstest nutzen.",
            "why": "Riskant, weil eine erfolgreiche Anmeldung keine sichere Ausspielung belegt.",
            "consequence": "Ein Fehler wird erst im ausgestrahlten Programm hörbar.",
            "next": "n7e"
          }
        ]
      },
      "n6e": {
        "time": "Samstag · 16:10",
        "situation": "Nach der unklaren Abstimmung bestehen widersprüchliche Konfigurationen. Der Dienstleister drängt auf eine Testschalte direkt im Programm. Der Ersatzbetrieb funktioniert.",
        "question": "Wie entscheiden Sie?",
        "options": [
          {
            "grade": "best",
            "text": "Im Ersatzbetrieb bleiben, eine bekannte saubere Konfiguration einspielen und den gesamten Außenweg zunächst außerhalb des Programms testen.",
            "why": "Gut, weil Sie funktionierenden Ersatz nutzen, bis der vollständige Signalweg geprüft ist.",
            "consequence": "Der Test entdeckt einen falschen Ausgang, bevor Hörer ihn mitbekommen.",
            "next": "n7"
          },
          {
            "grade": "ok",
            "text": "Alle Außenübertragungen bis zum nächsten Tag aussetzen und die Prüfung im Wartungsfenster durchführen.",
            "why": "Okay, weil Sie ungeprüfte Live-Tests vermeiden. Gleichzeitig kann der kontrollierte Wiederanlauf später beginnen als nötig.",
            "consequence": "Der Sender bleibt im Studiobetrieb; die Außenwege werden am Folgetag geprüft.",
            "next": "n7"
          },
          {
            "grade": "bad",
            "text": "Die Testschalte live senden und den Moderator bei Problemen spontan reagieren lassen.",
            "why": "Riskant, weil Sie eine ungeklärte Konfiguration am Publikum testen.",
            "consequence": "Ein falsches Signal unterbricht erneut die Moderation.",
            "next": "n7e"
          },
          {
            "grade": "bad",
            "text": "Die alte Gesamtsicherung ungeprüft übernehmen, weil sie vor der Veranstaltung erstellt wurde.",
            "why": "Riskant, weil ihr Zeitpunkt allein weder saubere Zugänge noch eine passende Konfiguration garantiert.",
            "consequence": "Die Sicherung bringt veraltete Zugriffsrechte wieder zurück.",
            "next": "n7e"
          }
        ],
        "escalated": true
      },
      "n7": {
        "time": "Drei Wochen später",
        "situation": "Der Sender ist im Regelbetrieb. Die Auswertung zeigt geteilte Wartungskonten, unklare Prüfungen nach Fernzugriffen und wenig geübte Ersatzkommunikation.",
        "question": "Was verändern Sie dauerhaft?",
        "options": [
          {
            "grade": "best",
            "text": "Individuelle befristete Wartungszugänge mit MFA und Protokollierung einführen; Ersatzwege, Abhörkontrolle und redaktionelle Verifikation gemeinsam üben.",
            "why": "Gut, weil Programmkontrolle Technik, Partner und Redaktion gleichzeitig betrifft.",
            "consequence": "Beim nächsten Test gelingt der Wechsel auf einen verifizierten Rückkanal ohne fremde Zuspielung."
          },
          {
            "grade": "ok",
            "text": "Die Fernwartung besser absichern und Konfigurationsänderungen protokollieren; gemeinsame Übungen später planen.",
            "why": "Okay, weil Sie Zugriffe nachvollziehbarer machen. Gleichzeitig bleiben Ersatzkommunikation und Entscheidungen ungeübt.",
            "consequence": "Die Zugriffe sind sichtbar; im Test dauern Rückruf und Freigabe weiterhin zu lange."
          },
          {
            "grade": "bad",
            "text": "Nur den Codec austauschen und dem neuen Gerät denselben dauerhaften Sammelzugang geben.",
            "why": "Riskant, weil Sie die Schwäche der Zugangssteuerung auf das neue Gerät übertragen.",
            "consequence": "Auch das neue Gerät lässt sich über ein gemeinsam genutztes Konto verwalten."
          },
          {
            "grade": "bad",
            "text": "Fremde Ansagen künftig allein durch aufmerksames Zuhören der Moderation abfangen lassen.",
            "why": "Riskant, weil Aufmerksamkeit keine Zugriffskontrolle und keinen unabhängigen Ersatzweg ersetzt.",
            "consequence": "Bei einem Schichtwechsel bleibt eine unautorisierte Änderung zunächst unbemerkt."
          }
        ]
      },
      "n7e": {
        "time": "Vier Wochen später",
        "situation": "Nach wiederholten Störungen fordert die Geschäftsführung Nachweise, dass der nächste Außeneinsatz sicherer wird. Ein neuer Codec ist bereits bestellt.",
        "question": "Welchen Plan legen Sie vor?",
        "options": [
          {
            "grade": "best",
            "text": "Verantwortliche für Zugänge, Signalfreigabe und verifizierte Meldungen festlegen; Maßnahmen vor der nächsten gemeinsamen Live-Übung nachweisen.",
            "why": "Gut, weil ein prüfbarer Plan die organisatorischen und technischen Ursachen zusammen bearbeitet.",
            "consequence": "Die Übung zeigt, welche Schritte funktionieren und wo noch nachgebessert werden muss."
          },
          {
            "grade": "ok",
            "text": "Zunächst neue Hardware und bessere Überwachung einführen; die Rollen nach der nächsten Veranstaltung klären.",
            "why": "Okay, weil Technik und Erkennung verbessert werden. Gleichzeitig bleibt für den nächsten Einsatz die Entscheidungsverantwortung offen.",
            "consequence": "Ein Alarm wird erkannt; die Freigabeentscheidung dauert weiterhin zu lange."
          },
          {
            "grade": "bad",
            "text": "Vom Dienstleister eine pauschale Sicherheitsgarantie verlangen und intern alles beim Alten lassen.",
            "why": "Riskant, weil eine Zusage die eigenen Zugänge, Signalwege und redaktionellen Entscheidungen nicht steuert.",
            "consequence": "Die nächste Probe zeigt dieselben Abhängigkeiten."
          },
          {
            "grade": "bad",
            "text": "Außenreportagen dauerhaft streichen und damit auf weitere Sicherheitsmaßnahmen verzichten.",
            "why": "Riskant, weil die kompromittierbaren Wartungszugänge und unklaren Abläufe auch im Studio bestehen bleiben.",
            "consequence": "Der Außenbetrieb entfällt, die grundlegenden Zugriffslücken bleiben offen."
          }
        ],
        "escalated": true
      }
    }
  }
];
});
