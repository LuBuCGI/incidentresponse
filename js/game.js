/* Spiel-Controller (Touchscreen) */
(function () {
  'use strict';

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const esc = Board.esc;

  const RESULT_IDLE_MS = 90000;
  const FEEDBACK_IDLE_MS = 150000;

  let settings = Store.getSettings();
  let game = null;
  let nick = '';
  let lastScenarioId = null;
  let savedEntry = null;
  let pendingLead = null;
  let panelBoard = null;
  const params = new URLSearchParams(location.search);

  /* ---------- Screens ---------- */
  let currentScreen = 'attract';
  function show(name) {
    $$('.screen').forEach(s => s.classList.toggle('active', s.dataset.screen === name));
    currentScreen = name;
    document.body.classList.toggle('in-question', name === 'question');
    resetIdle();
  }

  /* ---------- Inaktivität → Hinweis mit Countdown → Attract ---------- */
  const WARN_MS = 15000;
  let idleTimer = null;
  let warnInterval = null;
  let warnVisible = false;
  let feedbackVisible = false;

  function idleDuration() {
    if (currentScreen === 'attract') return 0;
    if (currentScreen === 'question') return feedbackVisible ? FEEDBACK_IDLE_MS : 0; // Fragezeit regelt der Timer
    if (currentScreen === 'result') return RESULT_IDLE_MS;
    return settings.idleSec * 1000;
  }
  function clearIdle() {
    clearTimeout(idleTimer); idleTimer = null;
    clearInterval(warnInterval); warnInterval = null;
  }
  function hideWarn() {
    warnVisible = false;
    $('#idleWarn').classList.add('hidden');
  }
  function resetIdle() {
    clearIdle();
    hideWarn();
    const ms = idleDuration();
    if (!ms) return;
    idleTimer = setTimeout(showWarn, Math.max(0, ms - WARN_MS));
  }
  function showWarn() {
    warnVisible = true;
    let remaining = Math.round(WARN_MS / 1000);
    const paint = () => {
      $('#idleCount').textContent = String(remaining);
      $('#idleCountBtn').textContent = String(remaining);
      $('#idleBar').style.width = `${(remaining / (WARN_MS / 1000)) * 100}%`;
    };
    paint();
    $('#idleWarn').classList.remove('hidden');
    warnInterval = setInterval(() => {
      remaining -= 1;
      paint();
      if (remaining <= 0) abortToAttract();
    }, 1000);
  }
  const onActivity = () => {
    if (warnVisible) return; // nur die Buttons im Hinweis entscheiden
    if (currentScreen !== 'question' || feedbackVisible) resetIdle();
  };
  document.addEventListener('pointerdown', onActivity, { passive: true });
  document.addEventListener('keydown', onActivity);

  function abortToAttract() {
    clearIdle();
    hideWarn();
    stopTimer();
    hideFeedback();
    game = null;
    pendingLead = null;
    Store.setLive(null);
    $('#topbarRight').innerHTML = '';
    renderAttract();
    show('attract');
  }

  /* ---------- Attract ---------- */
  function renderAttract() {
    const top = Store.ranking({ limit: 3 });
    const st = Store.stats();
    const el = $('#attractTop');
    if (!top.length) {
      el.innerHTML = `<span class="eyebrow">Tagesranking</span><p class="lead" style="margin:.8rem 0 0">Noch keine Einträge heute. Seien Sie die erste Person im Ranking.</p>`;
      return;
    }
    el.innerHTML = `<span class="eyebrow">Tagesranking · ${st.players} Spiele</span>
      <ol class="board__list" style="margin-top:1.2rem">${top.map(r => `
        <li class="board__row rank-${r.rank}" style="grid-template-columns:3.6rem 1fr 8rem;padding:1rem 1.4rem">
          <span class="board__rank" style="font-size:1.8rem">${r.rank}</span>
          <span class="board__nick" style="font-size:2rem">${esc(r.nick)}</span>
          <span class="board__score" style="font-size:2rem">${r.score}</span>
        </li>`).join('')}</ol>`;
  }

  /* ---------- Eingabe: Bildschirmtastatur + echte Tastatur ---------- */
  const OSK_ROWS = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p', 'ü'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä'],
    ['y', 'x', 'c', 'v', 'b', 'n', 'm', '-', '.', '_', '@']
  ];
  let activeField = null;
  let shift = true;
  const fieldValues = {};

  function buildOSK(container) {
    container.innerHTML = '';
    OSK_ROWS.forEach((row, ri) => {
      const r = document.createElement('div');
      r.className = 'osk__row';
      if (ri === 3) r.appendChild(key('⇧', 'osk__key--wide osk__key--shift', () => { shift = !shift; updateShift(); }));
      row.forEach(ch => r.appendChild(key(ch, '', () => typeChar(ch, true))));
      if (ri === 0) r.appendChild(key('⌫', 'osk__key--wide', backspace)); // wie auf einer echten Tastatur oben rechts
      container.appendChild(r);
    });
    const last = document.createElement('div');
    last.className = 'osk__row';
    last.appendChild(key('Leerzeichen', 'osk__key--space', () => typeChar(' ', true)));
    last.appendChild(key('Weiter', 'osk__key--wide osk__key--accent osk__key--enter', onEnter));
    container.appendChild(last);
    updateShift();
  }
  function key(label, cls, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'osk__key ' + cls;
    b.textContent = label;
    b.addEventListener('pointerdown', e => { e.preventDefault(); fn(); }, { passive: false });
    return b;
  }
  function updateShift() {
    $$('.osk__key').forEach(k => {
      if (k.textContent.length === 1 && /[a-zäöü]/i.test(k.textContent)) k.textContent = shift ? k.textContent.toUpperCase() : k.textContent.toLowerCase();
    });
    $$('.osk__key--shift').forEach(k => k.classList.toggle('osk__key--on', shift));
  }
  /** fromOSK: Shift-Logik der Bildschirmtastatur anwenden; echte Tastatur liefert das Zeichen bereits fertig. */
  function typeChar(ch, fromOSK) {
    if (!activeField) return;
    const max = parseInt(activeField.dataset.max || '40', 10);
    let v = fieldValues[activeField.dataset.field] || '';
    if (v.length >= max) return;
    const isEmail = activeField.dataset.type === 'email';
    if (isEmail) { ch = ch.toLowerCase(); if (ch === ' ') return; }
    else if (fromOSK && shift) ch = ch.toUpperCase();
    v += ch;
    setField(activeField, v);
    if (fromOSK && !isEmail) { shift = ch === ' '; updateShift(); }
  }
  function backspace() {
    if (!activeField) return;
    const v = (fieldValues[activeField.dataset.field] || '').slice(0, -1);
    setField(activeField, v);
    if (!v.length && activeField.dataset.type !== 'email') { shift = true; updateShift(); }
  }
  function setField(el, v) {
    fieldValues[el.dataset.field] = v;
    el.textContent = v;
    el.classList.toggle('empty', !v);
    el.classList.remove('invalid');
    validateRegister();
  }
  function activateField(el) {
    if (!el) return;
    $$('.osk-field').forEach(f => f.classList.remove('active'));
    activeField = el;
    el.classList.add('active');
    shift = el.dataset.type === 'email' ? false : !(fieldValues[el.dataset.field] || '').length;
    updateShift();
  }
  function nextField() {
    const fields = $$('.screen.active .osk-field');
    const i = fields.indexOf(activeField);
    activateField(fields[(i + 1) % fields.length]);
  }
  $$('.osk-field').forEach(f => {
    f.classList.add('empty');
    f.addEventListener('pointerdown', e => { e.preventDefault(); activateField(f); });
  });
  $$('[data-osk]').forEach(buildOSK);

  // Echte Tastatur (Laptop-Tastatur oder externe Tastatur am Stand)
  document.addEventListener('keydown', e => {
    if (currentScreen !== 'register' || e.metaKey || e.ctrlKey) return;
    // Option/AltGr-Kombinationen (z. B. @ über Option+L auf dem Mac, AltGr+Q unter Windows) liefern das Zeichen in e.key
    if (e.altKey && e.key.length !== 1) return;
    if (e.key === 'Backspace') { e.preventDefault(); backspace(); }
    else if (e.key === 'Enter') { e.preventDefault(); onEnter(); }
    else if (e.key === 'Tab') { e.preventDefault(); nextField(); }
    else if (e.key.length === 1) { e.preventDefault(); typeChar(e.key, false); }
  });

  function onEnter() {
    if (currentScreen !== 'register') return;
    if (consent) {
      const fields = $$('.screen[data-screen="register"] .osk-field');
      const next = fields.find(f => !(fieldValues[f.dataset.field] || '').trim() && f.dataset.field !== 'company');
      if (next && next !== activeField) { activateField(next); return; }
    }
    if (!$('#regNext').disabled) startBriefing();
  }

  const BLOCKLIST = ['hitler', 'nazi', 'fuck', 'arsch', 'fick', 'hure', 'nutte', 'wichser', 'penis', 'vagina', 'scheiss', 'scheiß', 'schwuchtel', 'neger'];
  function nickOk(v) {
    const t = v.trim();
    if (t.length < 2) return false;
    const low = t.toLowerCase();
    return !BLOCKLIST.some(b => low.includes(b));
  }
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()); }

  let consent = false;
  $('#consent').addEventListener('pointerdown', e => { e.preventDefault(); consent = !consent; $('#consent').classList.toggle('checked', consent); validateRegister(); });

  function validateRegister() {
    const nickValid = nickOk(fieldValues.nick || '');
    const name = (fieldValues.name || '').trim();
    const email = (fieldValues.email || '').trim();
    const anyLead = name || email || (fieldValues.company || '').trim();
    let status = '';
    let ok = nickValid;
    if (!nickValid) status = (fieldValues.nick || '').trim().length ? 'Bitte einen anderen Nickname wählen.' : '';
    else if (consent) {
      if (name.length < 2) { ok = false; status = 'Für das Gewinnspiel fehlt noch Ihr Name.'; }
      else if (!emailOk(email)) { ok = false; status = 'Für das Gewinnspiel fehlt noch eine gültige E-Mail.'; }
      else status = 'Gewinnspiel: Sie sind dabei.';
    } else if (anyLead) status = 'Ohne Häkchen speichern wir Ihre Kontaktdaten nicht.';
    $('#regStatus').textContent = status;
    $('#regNext').disabled = !ok;
    $('#regNext').textContent = ok && consent ? 'Weiter zum Briefing' : 'Weiter';
  }

  /* ---------- Flow ---------- */
  function startRegister() {
    ['nick', 'name', 'company', 'email'].forEach(k => { fieldValues[k] = ''; });
    $$('.osk-field').forEach(f => { f.textContent = ''; f.classList.add('empty'); f.classList.remove('invalid'); });
    consent = false; $('#consent').classList.remove('checked');
    settings = Store.getSettings();
    $('#leadBox').classList.toggle('hidden', !settings.leadForm);
    document.querySelector('.register').classList.toggle('register--nolead', !settings.leadForm);
    validateRegister();
    show('register');
    activateField($('.osk-field[data-field="nick"]'));
  }

  function startBriefing() {
    nick = Store.uniqueNick(fieldValues.nick.trim().replace(/\s+/g, ' '));
    settings = Store.getSettings();
    pendingLead = null;
    if (settings.leadForm && consent) {
      pendingLead = Store.addLead({
        nick, name: fieldValues.name.trim(), company: (fieldValues.company || '').trim(), email: fieldValues.email.trim(),
        consent: true, consentText: $('#consent .consent__text').textContent.trim(), scoreId: null, score: null
      });
    }
    // Nur Vorschau: Szenario über ?demo=…&scenario=<id> gezielt auswählen.
    const demoScenario = params.get('demo') && SCENARIOS.find(s => s.id === params.get('scenario'));
    const scenario = demoScenario || Engine.pickScenario(SCENARIOS, settings.activeScenarios, Math.random, lastScenarioId);
    game = Engine.createGame(scenario, { timerSec: settings.timerSec });
    $('#briefSector').textContent = scenario.sector;
    $('#briefPlayer').textContent = nick;
    $('#briefTitle').textContent = scenario.title;
    $('#briefRole').textContent = scenario.role;
    $('#briefText').textContent = scenario.briefing;
    $('#ruleTimer').textContent = `${settings.timerSec} s`;
    ScenarioVisuals.render($('#briefScene'), scenario.id, { phase: 'briefing' });
    show('briefing');
    Store.setLive({ nick, step: 0, total: Engine.STEPS, scenario: scenario.short, startedAt: Date.now() });
  }

  function begin() {
    game.startedAt = Date.now();
    renderQuestion();
    show('question');
  }

  /* ---------- Question / Timer ---------- */
  const RING_LEN = 2 * Math.PI * 52;
  let raf = null;
  let qStart = 0;
  let locked = false;

  function renderQuestion() {
    const node = Engine.currentNode(game);
    const opts = Engine.currentOptions(game);
    $('#qTime').textContent = node.time;
    $('#qEscalated').classList.toggle('hidden', !node.escalated);
    $('#qSituation').textContent = node.situation;
    $('#qQuestion').textContent = node.question;
    const previousAnswer = game.answers[game.answers.length - 1];
    ScenarioVisuals.render($('#qScene'), game.scenarioId, {
      phase: 'question', escalated: !!node.escalated, grade: previousAnswer && previousAnswer.grade
    });
    const letters = ['A', 'B', 'C', 'D'];
    const box = $('#options');
    box.className = 'options' + (opts.length === 3 ? ' three' : '');
    box.innerHTML = opts.map((o, i) => `
      <button type="button" class="option" data-index="${o.index}" data-grade="${o.grade}">
        <span class="option__key">${letters[i]}</span>
        <span class="option__text">${esc(o.text)}</span>
      </button>`).join('');
    renderProgress();
    $('#topbarRight').innerHTML = `<span class="pill steppill">${esc(nick)} · ${esc(game.scenario.short)} · ${game.step}/${Engine.STEPS}</span>`;
    Store.setLive({ nick, step: game.step, total: Engine.STEPS, scenario: game.scenario.short, startedAt: game.startedAt });
    locked = false;
    startTimer();
  }

  function renderProgress() {
    const dots = [];
    for (let i = 1; i <= Engine.STEPS; i++) {
      const a = game.answers[i - 1];
      let cls = 'progress__dot';
      if (a) cls += ` done ${a.grade}`;
      else if (i === game.step) cls += ' current';
      dots.push(`<span class="${cls}"></span>`);
    }
    $('#progress').innerHTML = dots.join('');
  }

  function startTimer() {
    stopTimer();
    qStart = performance.now();
    const timerMs = game.timerSec * 1000;
    const ring = $('#timerRing');
    const timerEl = $('#timer');
    const secEl = $('#timerSec');
    const bonusEl = $('#timerBonus');
    const bar = $('#timebar');
    const barWrap = bar.parentElement;
    timerEl.classList.remove('warn', 'crit');
    barWrap.classList.remove('warn', 'crit');
    ring.style.strokeDashoffset = '0';
    bar.style.transform = 'scaleX(1)';
    secEl.textContent = String(game.timerSec);
    bonusEl.textContent = `+${Engine.TIME_BONUS_MAX}`;
    if (params.get('freeze')) return; // nur für Screenshots/Vorschau
    function tick() {
      const elapsed = performance.now() - qStart;
      const frac = Math.max(0, 1 - elapsed / timerMs);
      ring.style.strokeDashoffset = String(RING_LEN * (1 - frac));
      bar.style.transform = `scaleX(${frac})`;
      secEl.textContent = String(Math.ceil(Math.max(0, timerMs - elapsed) / 1000));
      bonusEl.textContent = `+${Math.round(Engine.TIME_BONUS_MAX * frac)}`;
      const warn = frac < .4 && frac >= .2, crit = frac < .2;
      timerEl.classList.toggle('warn', warn); timerEl.classList.toggle('crit', crit);
      barWrap.classList.toggle('warn', warn); barWrap.classList.toggle('crit', crit);
      if (elapsed >= timerMs) { choose(null); return; }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }
  function stopTimer() { if (raf) cancelAnimationFrame(raf); raf = null; }

  function choose(index) {
    if (locked || !game) return;
    locked = true;
    stopTimer();
    const elapsed = performance.now() - qStart;
    const { result, done } = Engine.answer(game, index, elapsed);

    const box = $('#options');
    box.classList.add('locked');
    box.querySelectorAll('.option').forEach(b => {
      const idx = parseInt(b.dataset.index, 10);
      if (index !== null && idx === index) b.classList.add('chosen', result.grade);
      if (b.dataset.grade === 'best' && result.grade !== 'best') b.classList.add('reveal-best');
    });
    renderProgress();
    setTimeout(() => showFeedback(result, done), 450);
  }

  $('#options').addEventListener('pointerdown', e => {
    const b = e.target.closest('.option');
    if (!b) return;
    e.preventDefault();
    choose(parseInt(b.dataset.index, 10));
  });

  /* ---------- Feedback (wartet auf „Weiter“) ---------- */
  let fbDone = false;
  function showFeedback(result, done) {
    fbDone = done;
    const card = $('#feedbackCard');
    card.className = `feedback card ${result.grade}`;
    const pill = $('#fbPill');
    const labels = { best: 'Gute Entscheidung', ok: 'Vertretbare Entscheidung', bad: result.timedOut ? 'Keine Entscheidung' : 'Riskante Entscheidung' };
    const pillCls = { best: 'pill--success', ok: 'pill--warning', bad: 'pill--error' };
    pill.className = `pill ${pillCls[result.grade]}`;
    pill.textContent = labels[result.grade];
    $('#fbWhy').textContent = result.why;
    // Bei Timeout wurde keine konkrete Option gewählt: keine erfundene Handlung behaupten.
    const consequence = result.timedOut
      ? (done ? 'Die letzte Entscheidung bleibt offen. Der Schritt zählt mit 0 Punkten.' :
          'Die Lage eskaliert: Im nächsten Schritt müssen Sie unter verschärften Bedingungen handeln.')
      : result.consequence;
    $('#fbConsequence').textContent = consequence;
    ScenarioVisuals.render($('#fbScene'), game.scenarioId, {
      phase: 'feedback', grade: result.grade, timedOut: result.timedOut
    });
    const showBest = result.grade !== 'best' && result.bestText;
    $('#fbBestWrap').classList.toggle('hidden', !showBest);
    if (showBest) $('#fbBest').textContent = result.bestText;
    $('#fbNext').textContent = done ? 'Zum Ergebnis' : 'Weiter';
    $('#feedback').classList.remove('hidden');
    feedbackVisible = true;
    animatePoints(result.points.total);
    resetIdle(); // Spieler weggegangen? → Hinweis nach FEEDBACK_IDLE_MS − 15 s
  }
  function animatePoints(total) {
    const el = $('#fbPoints');
    const start = performance.now();
    (function step() {
      const t = Math.max(0, Math.min(1, (performance.now() - start) / 600));
      el.textContent = `+${Math.round(total * (1 - Math.pow(1 - t, 3)))}`;
      if (t < 1) requestAnimationFrame(step);
    })();
  }
  function hideFeedback() {
    feedbackVisible = false;
    $('#feedback').classList.add('hidden');
    clearIdle();
    hideWarn();
  }
  function next() {
    if ($('#feedback').classList.contains('hidden')) return;
    hideFeedback();
    if (!game) return;
    if (fbDone) finishGame();
    else renderQuestion();
  }

  /* ---------- Result ---------- */
  function finishGame() {
    const sum = Engine.summary(game);
    const allTimedOut = game.answers.every(a => a.timedOut);
    savedEntry = null;
    if (!allTimedOut) {
      savedEntry = Store.addScore({
        nick, score: sum.score, scenarioId: game.scenarioId, durationMs: sum.durationMs,
        correct: sum.correct, ok: sum.ok, bonus: sum.bonusTotal,
        answers: game.answers.map(a => ({ n: a.nodeId, g: a.grade, ms: Math.round(a.elapsedMs) }))
      });
      if (pendingLead) Store.updateLead(pendingLead.id, { scoreId: savedEntry.id, score: sum.score, scenarioId: game.scenarioId });
    }
    Store.setLive(null);
    $('#topbarRight').innerHTML = '';
    const rank = savedEntry ? Store.rankOf(savedEntry.id) : { rank: null, total: 0 };
    $('#resScore').textContent = '0';
    countUp($('#resScore'), sum.score, 1200);
    const badge = $('#resBadge');
    badge.className = `badge ${sum.badge.key}`;
    $('#resBadgeLabel').textContent = sum.badge.label;
    $('#resBadgeText').textContent = sum.badge.text;
    $('#resRank').textContent = rank.rank ? `${rank.rank}.` : '–';
    $('#resCorrect').textContent = String(sum.correct);
    $('#resBonus').textContent = `+${sum.bonusTotal}`;
    $('#resTime').textContent = Board.fmtDuration(sum.durationMs);
    $('#resTakeaway').textContent = game.scenario.takeaway;
    const finalAnswer = game.answers[game.answers.length - 1];
    ScenarioVisuals.render($('#resScene'), game.scenarioId, {
      phase: 'result', grade: finalAnswer && finalAnswer.grade, timedOut: finalAnswer && finalAnswer.timedOut
    });
    $('#resLeadPill').classList.toggle('hidden', !(pendingLead && savedEntry));
    const gradeLabel = { best: 'gut', ok: 'vertretbar', bad: 'riskant' };
    $('#resPath').innerHTML = game.answers.map(a => {
      const node = game.scenario.nodes[a.nodeId];
      return `<li class="path__item ${a.grade}">
        <span class="path__step">${a.step}</span>
        <span class="path__pts">+${a.points}</span>
        <span class="path__grade">${a.timedOut ? 'keine Antwort' : gradeLabel[a.grade]}</span>
        <span class="path__time">${esc(node.time)}</span>
      </li>`;
    }).join('');
    $('#resEyebrow').textContent = `${nick} · ${game.scenario.title}`;
    lastScenarioId = game.scenarioId;
    if (panelBoard && savedEntry) panelBoard.highlight(savedEntry.id);
    show('result');
    if (allTimedOut) setTimeout(abortToAttract, 12000);
  }
  function countUp(el, target, ms) {
    const start = performance.now();
    (function step() {
      const t = Math.max(0, Math.min(1, (performance.now() - start) / ms));
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    })();
  }

  /* ---------- Actions ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-action]');
    if (!a) return;
    const act = a.dataset.action;
    if (act === 'start') startRegister();
    else if (act === 'cancel') abortToAttract();
    else if (act === 'register-next') startBriefing();
    else if (act === 'begin') begin();
    else if (act === 'next') next();
    else if (act === 'finish') abortToAttract();
    else if (act === 'idle-home') abortToAttract();
    else if (act === 'idle-continue') resetIdle();
  });

  // Tastatur-Shortcuts (A–D Antwort, Enter weiter, Esc Abbruch)
  document.addEventListener('keydown', e => {
    if (warnVisible) { if (e.key === 'Enter') resetIdle(); if (e.key === 'Escape') abortToAttract(); return; }
    if (currentScreen === 'register') { if (e.key === 'Escape') abortToAttract(); return; }
    if (currentScreen === 'question' && !locked) {
      const i = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
      if (i >= 0) { const b = $$('#options .option')[i]; if (b) choose(parseInt(b.dataset.index, 10)); }
    }
    if (e.key === 'Enter') {
      if (!$('#feedback').classList.contains('hidden')) next();
      else if (currentScreen === 'attract') startRegister();
      else if (currentScreen === 'briefing') begin();
      else if (currentScreen === 'result') abortToAttract();
    }
    if (e.key === 'Escape') abortToAttract();
  });

  // Admin: 5× Tipp aufs Logo innerhalb von 3 s
  let taps = [];
  $('#logo').addEventListener('pointerdown', () => {
    const now = Date.now();
    taps = taps.filter(t => now - t < 3000).concat(now);
    if (taps.length >= 5) { taps = []; location.href = 'admin.html'; }
  });

  // Kiosk: Kontextmenü, Pinch-Zoom unterdrücken
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (e.scale && e.scale !== 1) e.preventDefault(); }, { passive: false });

  /* ---------- Settings / Panel ---------- */
  function applySettings(s) {
    settings = s;
    document.body.classList.toggle('mode-integrated', s.boardMode === 'integrated');
    if (s.boardMode === 'integrated' && !panelBoard) panelBoard = Board.mount($('#panel'), { limit: 8, compact: true });
    renderAttract();
  }
  Store.on('settings', applySettings);
  Store.on('score:new', renderAttract);
  Store.on('board:reset', renderAttract);
  Store.on('scores:changed', renderAttract);

  /* ---------- Demo / Vorschau per URL (?demo=register|briefing|question|feedback|result&seed=1&board=integrated&freeze=1) ---------- */
  function runDemo() {
    if (params.get('seed')) {
      // Beispiel-Einträge fürs Tagesranking (nur Namen, die heute noch nicht vorkommen); im Admin wieder löschbar
      const present = new Set(Store.ranking({ scope: 'day' }).map(r => r.nick.toLowerCase()));
      [['Maria K.', 985, 141000], ['CISO_Nord', 910, 152000], ['Thomas', 860, 168000], ['Blue Team', 740, 175000],
       ['Lena', 690, 160000], ['Kai', 615, 190000], ['S. Berger', 540, 201000], ['Ute', 470, 180000], ['Firewall Fred', 380, 210000], ['Neuling', 260, 230000]]
        .filter(([n]) => !present.has(n.toLowerCase()))
        .forEach(([n, sc, d], i) => Store.addScore({ nick: n, score: sc, scenarioId: SCENARIOS[i % SCENARIOS.length].id, durationMs: d, correct: Math.round(sc / 150), ok: 0, bonus: sc % 100, ts: Date.now() - (10 - i) * 600000, demo: true }));
      renderAttract();
    }
    if (params.get('board')) applySettings(Object.assign({}, settings, { boardMode: params.get('board') }));
    const demo = params.get('demo');
    if (!demo) return;
    startRegister();
    if (demo === 'register') return;
    setField($('.osk-field[data-field="nick"]'), 'Demo');
    startBriefing();
    if (demo === 'briefing') return;
    begin();
    if (demo === 'question') {
      // Vorschau eines eskalierten Folgeschritts, ohne echte Ranking-Einträge.
      if (params.get('state') === 'escalated') {
        stopTimer();
        Engine.answer(game, Engine.currentNode(game).options.findIndex(o => o.grade === 'bad'), 5000);
        renderQuestion();
      }
      return;
    }
    if (demo === 'feedback') {
      stopTimer();
      const grade = ['best', 'ok', 'bad'].includes(params.get('grade')) ? params.get('grade') : 'ok';
      choose(params.get('grade') === 'timeout' ? null : Engine.currentNode(game).options.findIndex(o => o.grade === grade));
      return;
    }
    stopTimer();
    const grades = ['best', 'best', 'ok', 'best', 'bad', 'best', 'best'];
    while (!game.done) {
      const idx = Engine.currentNode(game).options.findIndex(o => o.grade === grades[game.step - 1]);
      Engine.answer(game, idx >= 0 ? idx : 0, 6000 + game.step * 1500);
    }
    hideFeedback();
    finishGame();
    if (demo === 'idle') { clearIdle(); showWarn(); }
  }

  /* ---------- Init ---------- */
  mountLogos();
  ScenarioVisuals.preload(document.documentElement);
  [['#attractSceneTv', 'ransomware-rheinblick'], ['#attractSceneNews', 'manipulation-klarblick'],
    ['#attractSceneRadio', 'liveangriff-radio-westwelle']].forEach(([selector, id]) => {
      ScenarioVisuals.render($(selector), id, { phase: 'briefing' });
    });
  applySettings(settings);
  renderAttract();
  show('attract');
  runDemo();
})();
