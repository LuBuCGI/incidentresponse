#!/usr/bin/env node
/* Offline: node test/validate-visuals.js. Keine Installation erforderlich. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Engine = require('../js/engine.js');
const scenarios = require('../js/scenarios.js');
const Visuals = require('../js/visuals.js');
const root = path.join(__dirname, '..');
let paths = 0;

assert(fs.statSync(path.join(root, Visuals.ATLAS)).size > 1000, 'lokaler Bildatlas vorhanden');
const png = fs.readFileSync(path.join(root, Visuals.ATLAS));
assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'gültige PNG-Signatur');
const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
assert(Math.abs(width / height - 16 / 9) < .02, 'Bildraster im erwarteten Seitenverhältnis');
const visitedCells = new Set();
for (const s of scenarios) {
  assert.deepEqual(Engine.validateScenario(s), []);
  assert(Visuals.resolve(s.id, { phase: 'briefing' }));
  for (const [id, n] of Object.entries(s.nodes)) {
    const v = Visuals.resolve(s.id, { phase: 'question', escalated: n.escalated, grade: 'best' });
    assert.equal(v.state, n.escalated ? 'escalated' : 'controlled');
    assert(v.alt && v.title && v.label);
    for (const o of n.options) {
      const v = Visuals.resolve(s.id, { phase: 'feedback', grade: o.grade });
      assert.equal(v.state, { best: 'controlled', ok: 'incident', bad: 'escalated' }[o.grade]);
      assert(v.row >= 0 && v.row < 3 && v.column >= 0 && v.column < 3);
      visitedCells.add(`${v.row}/${v.column}`);
      if (o.next) {
        const next = s.nodes[o.next];
        const follow = Visuals.resolve(s.id, { phase: 'question', escalated: next.escalated, grade: o.grade });
        assert.equal(follow.state, o.grade === 'bad' ? 'escalated' : o.grade === 'best' ? 'controlled' : 'incident');
      }
    }
  }
  // Alle Antwortpfade durch die echte Engine: Bildzustand und Pfad bleiben synchron.
  function walk(game) {
    const n = Engine.currentNode(game);
    for (let index = 0; index < n.options.length; index++) {
      const copy = { ...game, answers: game.answers.slice(), order: game.order.slice() };
      const { result, done } = Engine.answer(copy, index, 0);
      const v = Visuals.resolve(s.id, { phase: done ? 'result' : 'feedback', grade: result.grade });
      assert.equal(v.state, result.grade === 'best' ? 'controlled' : result.grade === 'bad' ? 'escalated' : 'incident');
      if (done) { assert.equal(copy.answers.length, 7); assert(copy.score <= 1050); paths++; }
      else walk(copy);
    }
  }
  walk(Engine.createGame(s, {}, () => .5));
  const game = Engine.createGame(s);
  for (let step = 1; step <= 7; step++) {
    const { result, done } = Engine.answer(game, null, 35000);
    assert.equal(result.grade, 'bad');
    assert.equal(Visuals.resolve(s.id, { phase: 'feedback', grade: result.grade, timedOut: true }).state, 'escalated');
    if (!done) assert(Engine.currentNode(game).escalated);
  }
  assert.equal(game.score, 0);
  assert.match(Visuals.resolve(s.id, { phase: 'result', grade: 'bad', timedOut: true }).label, /keine Entscheidung/);
}
assert.equal(visitedCells.size, 9, 'alle neun Bildmotive erreichbar');
assert.equal(Visuals.resolve('unbekannt', {}), null, 'neue unbekannte Szenarien bleiben ohne falsches Bild spielbar');

// DOM-Vertrag für den Renderer: SVG-Ausschnitt, Klartext und erneutes Rendern.
function element() {
  return { textContent: '', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
}
const picture = element(), art = element();
art.querySelector = selector => { assert.equal(selector, 'image'); return picture; };
const parts = { '.scene__art': art, '.scene__sector': element(), '.scene__state': element(), '.scene__title': element() };
const target = { hidden: false, dataset: {}, ready: false,
  querySelector(selector) { return this.ready ? parts[selector] : null; },
  set innerHTML(value) { assert(value.includes('<svg')); this.ready = true; },
  replaceChildren() { this.ready = false; }
};
for (const s of scenarios) for (const grade of ['best', 'ok', 'bad']) {
  Visuals.render(target, s.id, { phase: 'feedback', grade });
  const expected = Visuals.resolve(s.id, { phase: 'feedback', grade });
  assert.equal(target.hidden, false);
  assert.equal(target.dataset.state, expected.state);
  assert.equal(picture.attrs.href, Visuals.ATLAS);
  assert.equal(picture.attrs.x, String(-expected.column * 1600));
  assert.equal(picture.attrs.y, String(-expected.row * 900));
  assert.equal(parts['.scene__title'].textContent, expected.title);
  assert.equal(art.attrs['aria-label'], expected.alt);
}
Visuals.render(target, 'unbekannt', {}); assert.equal(target.hidden, true);
Visuals.render(target, scenarios[0].id, {}); assert.equal(target.hidden, false);
Visuals.render(null, scenarios[0].id, {}); // optionales Element fehlt
const browser = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'js/visuals.js'), 'utf8'), browser);
assert.equal(browser.self.ScenarioVisuals.ATLAS, Visuals.ATLAS);

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const id of ['attractSceneTv','attractSceneNews','attractSceneRadio','briefScene','qScene','fbScene','resScene','fbConsequence']) {
  assert.equal((html.match(new RegExp(`id="${id}"`, 'g')) || []).length, 1, `${id} genau einmal im HTML`);
}
assert(html.indexOf('src="js/visuals.js"') < html.indexOf('src="js/game.js"'));
assert(html.includes('href="css/scenes.css"'));
console.log(`✓ ${paths.toLocaleString('de-DE')} vollständige Antwortpfade mit Bildzuständen`);
console.log('✓ Alle drei Szenarien, neun Motive, Eskalation, Erholung und Timeouts');
console.log('✓ Lokales PNG, Browser-Export, Renderer und HTML-Anbindung');
console.log('Hinweis: Diese Checks ersetzen keinen visuellen Browser-Test am Messedisplay.');
