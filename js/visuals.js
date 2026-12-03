/* Szenariobilder: rein visuelle Ergänzung, ohne Eingriff in Punkte oder Verzweigungen. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ScenarioVisuals = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Originaler Bildatlas: drei Branchen (Zeilen), drei Bildzustände (Spalten).
  // Die CSS-Ausschnitte benötigen weder Server noch nachgeladene Bibliotheken.
  const ATLAS = 'assets/scenes/broadcasting-atlas.png';
  const THEMES = {
    'ransomware-rheinblick': {
      row: 0, label: 'TV · Sendebetrieb', location: 'Senderegie Rheinblick TV',
      descriptions: {
        incident: 'Eine Sendetechnikerin prüft die Monitorwand in einer TV-Regie.',
        controlled: 'Zwei Sendetechniker koordinieren den kontrollierten Betrieb an einem Bildmischpult.',
        escalated: 'Ein angespanntes Regieteam arbeitet vor teilweise ausgefallenen Monitoren.'
      }
    },
    'manipulation-klarblick': {
      row: 1, label: 'TV · Nachrichten', location: 'Redaktion Klarblick',
      descriptions: {
        incident: 'Ein Nachrichteneditor prüft Interviewmaterial an einem Schnittplatz.',
        controlled: 'Zwei Redaktionsmitglieder vergleichen und verifizieren Interviewmaterial.',
        escalated: 'Ein Redaktionsteam untersucht unter Zeitdruck widersprüchliches Videomaterial.'
      }
    },
    'liveangriff-radio-westwelle': {
      row: 2, label: 'Radio · Live-Bericht', location: 'Live-Studio Westwelle',
      descriptions: {
        incident: 'Ein Radiomoderator arbeitet mit Kopfhörern und Studiomikrofon am Mischpult.',
        controlled: 'Radiomoderation und Technik führen den Betrieb über einen Ersatzweg fort.',
        escalated: 'Ein angespanntes Radioteam prüft Audioverbindungen und gestörte Studiotechnik.'
      }
    }
  };
  const STATES = {
    incident: { column: 0, label: 'Vorfall aktiv' },
    controlled: { column: 1, label: 'Kontrollierte Reaktion' },
    escalated: { column: 2, label: 'Lage eskaliert' }
  };

  function resolve(scenarioId, context) {
    const theme = THEMES[scenarioId];
    if (!theme) return null;
    const c = context || {};
    let state = 'incident';
    if (c.phase === 'feedback') {
      state = c.grade === 'bad' ? 'escalated' : c.grade === 'best' ? 'controlled' : 'incident';
    } else if (c.phase === 'result') {
      // Das Abschlussbild folgt der letzten Entscheidung, nicht dem Tempo-Bonus.
      state = c.grade === 'bad' ? 'escalated' : c.grade === 'best' ? 'controlled' : 'incident';
    } else if (c.phase === 'question') {
      state = c.escalated ? 'escalated' : c.grade === 'best' ? 'controlled' : 'incident';
    }
    let label = STATES[state].label;
    if (c.phase === 'briefing') label = 'Ihr Einsatz';
    if (c.phase === 'feedback') label = c.timedOut ? 'Zeit abgelaufen · Lage eskaliert' :
      c.grade === 'best' ? 'Gute Entscheidung' : c.grade === 'ok' ? 'Vertretbar · Lücken bleiben' : 'Riskante Entscheidung';
    if (c.phase === 'result') label = c.timedOut ? 'Letzter Schritt: keine Entscheidung' : c.grade === 'bad' ? 'Letzter Schritt: riskant' :
      c.grade === 'best' ? 'Letzter Schritt: gut gelöst' : 'Letzter Schritt: vertretbar';
    return {
      atlas: ATLAS, row: theme.row, column: STATES[state].column,
      state, label, title: theme.location, sector: theme.label,
      alt: theme.descriptions[state]
    };
  }

  function render(target, scenarioId, context) {
    if (!target) return;
    const visual = resolve(scenarioId, context);
    target.hidden = !visual;
    if (!visual) { target.replaceChildren(); return; }
    target.dataset.state = visual.state;
    target.dataset.scenario = scenarioId;
    // Keine dynamischen Inhalte als HTML: Titel, Status und Alternativtext per textContent.
    if (!target.querySelector('.scene__art')) {
      target.innerHTML = '<svg class="scene__art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img"><image width="4800" height="2700" preserveAspectRatio="none"></image></svg>' +
        '<div class="scene__shade" aria-hidden="true"></div>' +
        '<div class="scene__top"><span class="scene__sector"></span><span class="scene__state"></span></div>' +
        '<div class="scene__bottom"><span class="scene__title"></span><span class="scene__note">Illustrative Spielsituation</span></div>';
    }
    const art = target.querySelector('.scene__art');
    const picture = art.querySelector('image');
    picture.setAttribute('href', visual.atlas);
    picture.setAttribute('x', String(-visual.column * 1600));
    picture.setAttribute('y', String(-visual.row * 900));
    art.setAttribute('aria-label', visual.alt);
    target.querySelector('.scene__sector').textContent = visual.sector;
    target.querySelector('.scene__state').textContent = visual.label;
    target.querySelector('.scene__title').textContent = visual.title;
  }

  // Ein einziger lokaler Ladevorgang; das Spiel wartet beim Entscheiden nicht auf Bilder.
  // Bei fehlender Datei bleiben Farbflächen und Text als Fallback erhalten.
  function preload(documentRoot) {
    if (typeof Image === 'undefined') return;
    const image = new Image();
    image.onerror = function () { if (documentRoot) documentRoot.classList.add('scenes-unavailable'); };
    image.src = ATLAS;
  }

  return { ATLAS, THEMES, STATES, resolve, render, preload };
});
