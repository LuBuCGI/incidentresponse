/* Incident Response Simulator – Spiel-Logik (UI-frei, in Browser und Node nutzbar) */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STEPS = 7;
  const POINTS = { best: 100, ok: 50, bad: 0 };
  const TIME_BONUS_MAX = 50;

  const BADGES = [
    { min: 850, key: 'krisenfest', label: 'Krisenfest', text: 'Sie treffen unter Druck die richtigen Entscheidungen – schnell und strukturiert.' },
    { min: 600, key: 'handlungsfaehig', label: 'Handlungsfähig', text: 'Sie halten den Betrieb am Laufen. An einigen Stellen kostet der Weg noch Zeit.' },
    { min: 350, key: 'unter-druck', label: 'Unter Druck', text: 'Die Richtung stimmt, aber im Ernstfall würde es eng. Ein geübter Notfallplan hilft.' },
    { min: 0, key: 'ausbaufaehig', label: 'Ausbaufähig', text: 'Gut, dass es nur eine Simulation war. Genau dafür gibt es Vorbereitung und Übung.' }
  ];

  function defaultSettings() {
    return { timerSec: 35 };
  }

  function scoreFor(grade, remainingMs, timerSec) {
    const base = POINTS[grade] ?? 0;
    let bonus = 0;
    if (grade === 'best' || grade === 'ok') {
      const frac = Math.max(0, Math.min(1, remainingMs / (timerSec * 1000)));
      bonus = Math.round(TIME_BONUS_MAX * frac);
    }
    return { base, bonus, total: base + bonus };
  }

  function maxScore() {
    return STEPS * (POINTS.best + TIME_BONUS_MAX);
  }

  function badgeFor(total) {
    return BADGES.find(b => total >= b.min) || BADGES[BADGES.length - 1];
  }

  function shuffle(arr, rng = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickScenario(scenarios, activeIds, rng = Math.random, lastId = null) {
    let pool = scenarios.filter(s => !activeIds || activeIds.length === 0 || activeIds.includes(s.id));
    if (pool.length === 0) pool = scenarios;
    if (pool.length > 1 && lastId) {
      const without = pool.filter(s => s.id !== lastId);
      if (without.length) pool = without;
    }
    return pool[Math.floor(rng() * pool.length)];
  }

  function createGame(scenario, settings = {}, rng = Math.random) {
    const s = Object.assign(defaultSettings(), settings);
    return {
      scenarioId: scenario.id,
      scenario,
      timerSec: s.timerSec,
      nodeId: scenario.start,
      step: 1,
      score: 0,
      baseTotal: 0,
      bonusTotal: 0,
      answers: [],
      startedAt: Date.now(),
      finishedAt: null,
      done: false,
      // Optionen einmal pro Knoten mischen (stabil während der Anzeige)
      order: shuffle(scenario.nodes[scenario.start].options.map((_, i) => i), rng),
      rng
    };
  }

  function currentNode(game) {
    return game.scenario.nodes[game.nodeId];
  }

  /** Optionen in Anzeige-Reihenfolge mit Original-Index */
  function currentOptions(game) {
    const node = currentNode(game);
    return game.order.map(i => Object.assign({ index: i }, node.options[i]));
  }

  /**
   * Antwort verarbeiten. optionIndex = Original-Index oder null bei Timeout.
   */
  function answer(game, optionIndex, elapsedMs) {
    if (game.done) throw new Error('game already finished');
    const node = currentNode(game);
    const timerMs = game.timerSec * 1000;
    const remaining = Math.max(0, timerMs - elapsedMs);
    const timedOut = optionIndex === null || optionIndex === undefined;

    let option;
    if (timedOut) {
      // Timeout gilt wie die schlechteste Option – Eskalation folgt.
      option = node.options.find(o => o.grade === 'bad') || node.options[node.options.length - 1];
    } else {
      option = node.options[optionIndex];
    }
    const grade = timedOut ? 'bad' : option.grade;
    const pts = timedOut ? { base: 0, bonus: 0, total: 0 } : scoreFor(grade, remaining, game.timerSec);

    game.score += pts.total;
    game.baseTotal += pts.base;
    game.bonusTotal += pts.bonus;
    game.answers.push({
      step: game.step,
      nodeId: game.nodeId,
      optionIndex: timedOut ? null : optionIndex,
      grade,
      timedOut,
      elapsedMs,
      points: pts.total
    });

    const result = {
      grade,
      timedOut,
      points: pts,
      why: timedOut ? (node.timeoutWhy || 'Keine Entscheidung ist im Ernstfall auch eine Entscheidung – meist die teuerste.') : option.why,
      consequence: option.consequence,
      bestText: node.options.find(o => o.grade === 'best')?.text
    };

    if (game.step >= STEPS || !option.next) {
      game.done = true;
      game.finishedAt = Date.now();
      return { result, done: true };
    }

    game.nodeId = option.next;
    game.step += 1;
    const nextNode = game.scenario.nodes[game.nodeId];
    if (!nextNode) throw new Error('missing node ' + game.nodeId);
    game.order = shuffle(nextNode.options.map((_, i) => i), game.rng);
    return { result, done: false };
  }

  function summary(game) {
    const correct = game.answers.filter(a => a.grade === 'best').length;
    const ok = game.answers.filter(a => a.grade === 'ok').length;
    const durationMs = (game.finishedAt || Date.now()) - game.startedAt;
    return {
      score: game.score,
      baseTotal: game.baseTotal,
      bonusTotal: game.bonusTotal,
      correct,
      ok,
      wrong: game.answers.length - correct - ok,
      durationMs,
      badge: badgeFor(game.score),
      maxScore: maxScore()
    };
  }

  /** Ranking-Vergleich: Punkte absteigend, dann kürzere Dauer, dann früher gespielt */
  function compareEntries(a, b) {
    if (b.score !== a.score) return b.score - a.score;
    if (a.durationMs !== b.durationMs) return a.durationMs - b.durationMs;
    return a.ts - b.ts;
  }

  /** Content-Validierung: liefert Liste von Fehlermeldungen (leer = ok) */
  function validateScenario(sc) {
    const errors = [];
    const req = ['id', 'title', 'sector', 'role', 'briefing', 'start', 'nodes', 'takeaway'];
    req.forEach(k => { if (!sc[k]) errors.push(`${sc.id || '?'}: Feld "${k}" fehlt`); });
    if (!sc.nodes) return errors;
    if (!sc.nodes[sc.start]) errors.push(`${sc.id}: Startknoten "${sc.start}" fehlt`);

    Object.entries(sc.nodes).forEach(([id, n]) => {
      ['time', 'situation', 'question'].forEach(k => { if (!n[k]) errors.push(`${sc.id}/${id}: "${k}" fehlt`); });
      if (!Array.isArray(n.options) || n.options.length !== 4)
        errors.push(`${sc.id}/${id}: genau 4 Optionen erwartet`);
      else {
        const best = n.options.filter(o => o.grade === 'best').length;
        const ok = n.options.filter(o => o.grade === 'ok').length;
        if (best !== 1) errors.push(`${sc.id}/${id}: genau eine "best"-Option erwartet (${best})`);
        if (ok > 1) errors.push(`${sc.id}/${id}: höchstens eine "ok"-Option erwartet (${ok})`);
        n.options.forEach((o, i) => {
          ['text', 'why', 'consequence'].forEach(k => { if (!o[k]) errors.push(`${sc.id}/${id}[${i}]: "${k}" fehlt`); });
          if (!['best', 'ok', 'bad'].includes(o.grade)) errors.push(`${sc.id}/${id}[${i}]: ungültiger grade`);
          if (o.next && !sc.nodes[o.next]) errors.push(`${sc.id}/${id}[${i}]: next "${o.next}" existiert nicht`);
        });
      }
    });

    // Jeder Pfad exakt STEPS Knoten lang
    const seen = new Set();
    (function walk(id, depth, path) {
      if (seen.has(id + '@' + depth)) return;
      seen.add(id + '@' + depth);
      const n = sc.nodes[id];
      if (!n) return;
      if (path.includes(id)) { errors.push(`${sc.id}: Zyklus über ${id}`); return; }
      const leaf = n.options.every(o => !o.next);
      const partial = n.options.some(o => !o.next) && !leaf;
      if (partial) errors.push(`${sc.id}/${id}: entweder alle oder keine Option mit "next"`);
      if (leaf && depth !== STEPS) errors.push(`${sc.id}/${id}: Pfad endet nach ${depth} statt ${STEPS} Schritten`);
      if (!leaf && depth >= STEPS) errors.push(`${sc.id}/${id}: Pfad länger als ${STEPS} Schritte`);
      n.options.forEach(o => { if (o.next) walk(o.next, depth + 1, path.concat(id)); });
    })(sc.start, 1, []);

    // Unerreichbare Knoten
    const reachable = new Set([...seen].map(k => k.split('@')[0]));
    Object.keys(sc.nodes).forEach(id => { if (!reachable.has(id)) errors.push(`${sc.id}/${id}: nicht erreichbar`); });

    return errors;
  }

  return {
    STEPS, POINTS, TIME_BONUS_MAX, BADGES,
    defaultSettings, scoreFor, maxScore, badgeFor, shuffle, pickScenario,
    createGame, currentNode, currentOptions, answer, summary, compareEntries, validateScenario
  };
});
