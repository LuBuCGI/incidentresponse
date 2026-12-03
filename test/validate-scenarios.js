#!/usr/bin/env node
/* Content-Validierung + Engine-Checks. Aufruf: node test/validate-scenarios.js */
const assert = require('node:assert/strict');
const path = require('node:path');
const Engine = require(path.join(__dirname, '..', 'js', 'engine.js'));
const SCENARIOS = require(path.join(__dirname, '..', 'js', 'scenarios.js'));

let failed = 0;
function check(name, fn) {
  try { fn(); console.log('  ✓', name); }
  catch (e) { failed++; console.log('  ✗', name, '\n    ', e.message); }
}

console.log('Szenarien');
assert.ok(SCENARIOS.length >= 1, 'mindestens ein Szenario');
const ids = new Set();
SCENARIOS.forEach(sc => {
  check(`${sc.id}: Struktur gültig`, () => {
    const errors = Engine.validateScenario(sc);
    assert.deepEqual(errors, []);
    assert.ok(!ids.has(sc.id), 'doppelte id'); ids.add(sc.id);
  });
  check(`${sc.id}: Knotenanzahl plausibel (${Object.keys(sc.nodes).length})`, () => {
    assert.ok(Object.keys(sc.nodes).length >= Engine.STEPS);
  });
  check(`${sc.id}: beste Antwort nie die längste, Längen ausgeglichen`, () => {
    Object.entries(sc.nodes).forEach(([id, n]) => {
      const L = n.options.map(o => o.text.length);
      const best = n.options.findIndex(o => o.grade === 'best');
      assert.ok(L[best] < Math.max(...L), `${id}: beste Option ist die längste (${L.join('/')})`);
      assert.ok(Math.max(...L) / Math.min(...L) <= 1.35, `${id}: Längen zu unterschiedlich (${L.join('/')})`);
    });
  });
  check(`${sc.id}: Textlängen für Antwortkarten`, () => {
    Object.entries(sc.nodes).forEach(([id, n]) => {
      n.options.forEach((o, i) => {
        assert.ok(o.text.length <= 190, `${id}[${i}] Optionstext zu lang (${o.text.length})`);
        assert.ok(o.why.length <= 260, `${id}[${i}] why zu lang (${o.why.length})`);
      });
      assert.ok(n.situation.length <= 340, `${id} situation zu lang (${n.situation.length})`);
    });
  });
});

console.log('Engine');
check('scoreFor: best mit voller Zeit = 150', () => assert.equal(Engine.scoreFor('best', 25000, 25).total, 150));
check('scoreFor: best mit 0 Restzeit = 100', () => assert.equal(Engine.scoreFor('best', 0, 25).total, 100));
check('scoreFor: ok mit halber Zeit = 75', () => assert.equal(Engine.scoreFor('ok', 12500, 25).total, 75));
check('scoreFor: bad = 0 ohne Bonus', () => assert.equal(Engine.scoreFor('bad', 25000, 25).total, 0));
check('maxScore = 1050', () => assert.equal(Engine.maxScore(), 1050));
check('Badges: Grenzen', () => {
  assert.equal(Engine.badgeFor(1050).key, 'krisenfest');
  assert.equal(Engine.badgeFor(850).key, 'krisenfest');
  assert.equal(Engine.badgeFor(849).key, 'handlungsfaehig');
  assert.equal(Engine.badgeFor(600).key, 'handlungsfaehig');
  assert.equal(Engine.badgeFor(350).key, 'unter-druck');
  assert.equal(Engine.badgeFor(0).key, 'ausbaufaehig');
});
check('compareEntries: Punkte, dann Dauer, dann Zeitpunkt', () => {
  const a = { score: 900, durationMs: 100000, ts: 2 };
  const b = { score: 900, durationMs: 90000, ts: 3 };
  const c = { score: 950, durationMs: 200000, ts: 1 };
  assert.deepEqual([a, b, c].sort(Engine.compareEntries), [c, b, a]);
});

SCENARIOS.forEach(sc => {
  check(`${sc.id}: Golden Path erreicht Maximalpunktzahl`, () => {
    const g = Engine.createGame(sc, { timerSec: 25 }, () => 0.5);
    let done = false;
    while (!done) {
      const node = Engine.currentNode(g);
      const idx = node.options.findIndex(o => o.grade === 'best');
      done = Engine.answer(g, idx, 0).done;
    }
    assert.equal(g.score, Engine.maxScore());
    assert.equal(g.answers.length, Engine.STEPS);
  });
  check(`${sc.id}: Nur Timeouts → 0 Punkte, 7 Schritte, Eskalationspfad`, () => {
    const g = Engine.createGame(sc, { timerSec: 25 });
    let done = false, escalated = 0;
    while (!done) {
      if (Engine.currentNode(g).escalated) escalated++;
      done = Engine.answer(g, null, 25000).done;
    }
    assert.equal(g.score, 0);
    assert.equal(g.answers.length, Engine.STEPS);
    assert.ok(escalated >= 1, 'Eskalationsknoten erwartet');
  });
});

console.log(failed ? `\n${failed} Fehler` : '\nAlles ok');
process.exit(failed ? 1 : 0);
