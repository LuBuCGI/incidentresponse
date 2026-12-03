/* Admin (Standteam): Reset, Ausblenden, Export, Einstellungen */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtTime = ts => new Date(ts).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const fmtDur = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  mountLogos();

  /* PIN */
  const unlocked = sessionStorage.getItem('irsim:admin') === '1';
  function unlock() {
    sessionStorage.setItem('irsim:admin', '1');
    $('#pinGate').classList.add('hidden');
    $('#adminMain').classList.remove('hidden');
    renderAll();
  }
  $('#pinForm').addEventListener('submit', e => {
    e.preventDefault();
    if ($('#pinInput').value === Store.getSettings().pin) unlock();
    else { $('#pinErr').classList.remove('hidden'); $('#pinInput').value = ''; }
  });
  if (unlocked || new URLSearchParams(location.search).get('pin') === Store.getSettings().pin) unlock();

  /* KPIs */
  function renderKpis() {
    const st = Store.stats();
    const leads = Store.getLeads().filter(l => l.day === Store.dayKey()).length;
    $('#kpis').innerHTML = `
      <div class="kpi"><strong>${st.players}</strong><span>Spiele heute</span></div>
      <div class="kpi"><strong>${st.best ? st.best.score : '–'}</strong><span>Bestwert${st.best ? ' · ' + esc(st.best.nick) : ''}</span></div>
      <div class="kpi"><strong>${st.avg || '–'}</strong><span>Ø Punkte</span></div>
      <div class="kpi"><strong>${leads}</strong><span>Leads heute</span></div>`;
  }

  /* Settings */
  function renderSettings() {
    const s = Store.getSettings();
    document.querySelectorAll('#settings [data-key]').forEach(el => {
      const k = el.dataset.key;
      if (el.type === 'checkbox') el.checked = !!s[k]; else el.value = s[k];
    });
    const fs = $('#scenarioList');
    fs.querySelectorAll('label').forEach(l => l.remove());
    SCENARIOS.forEach(sc => {
      const active = !s.activeScenarios.length || s.activeScenarios.includes(sc.id);
      const l = document.createElement('label'); l.className = 'check';
      l.innerHTML = `<input type="checkbox" data-scenario="${sc.id}" ${active ? 'checked' : ''}> ${esc(sc.title)} <span class="muted small">(${esc(sc.sector)})</span>`;
      fs.appendChild(l);
    });
  }
  $('#settings').addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.scenario !== undefined) {
      const ids = Array.from(document.querySelectorAll('[data-scenario]:checked')).map(x => x.dataset.scenario);
      if (!ids.length) { el.checked = true; alert('Mindestens ein Szenario muss aktiv bleiben.'); return; }
      Store.setSettings({ activeScenarios: ids.length === SCENARIOS.length ? [] : ids });
      return;
    }
    const k = el.dataset.key; if (!k) return;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (el.type === 'number') v = Math.max(+el.min, Math.min(+el.max, parseInt(v, 10) || +el.min));
    if (k === 'pin' && !/^\d{4,8}$/.test(v)) { alert('PIN: 4 bis 8 Ziffern.'); renderSettings(); return; }
    Store.setSettings({ [k]: v });
  });

  /* Scores */
  function renderScores() {
    const all = $('#showAllDays').checked;
    const day = Store.dayKey();
    let rows = Store.getScores().filter(s => all || s.day === day).slice().sort(Engine.compareEntries);
    $('#scoreCount').textContent = `(${rows.length})`;
    const sc = id => (SCENARIOS.find(s => s.id === id) || {}).short || id;
    $('#scoreTable').innerHTML = `<thead><tr><th>#</th><th>Zeit</th><th>Nickname</th><th>Punkte</th><th>Optimal</th><th>Verlauf</th><th>Dauer</th><th>Szenario</th><th></th></tr></thead><tbody>` +
      rows.map((r, i) => `<tr class="${r.hidden ? 'hiddenrow' : ''}">
        <td>${i + 1}</td><td>${fmtTime(r.ts)}</td><td>${esc(r.nick)}</td><td><strong>${r.score}</strong></td>
        <td>${r.correct}/7</td>
        <td><span class="answers">${(r.answers || []).map(a => `<i class="${a.g}"></i>`).join('')}</span></td>
        <td>${fmtDur(r.durationMs)}</td><td>${esc(sc(r.scenarioId))}</td>
        <td><button class="btn btn--sm btn--ghost" data-act="toggle" data-id="${r.id}">${r.hidden ? 'Einblenden' : 'Ausblenden'}</button></td>
      </tr>`).join('') + '</tbody>';
  }
  $('#showAllDays').addEventListener('change', renderScores);

  /* Leads */
  function renderLeads() {
    const rows = Store.getLeads().slice().reverse();
    $('#leadCount').textContent = `(${rows.length})`;
    $('#leadTable').innerHTML = `<thead><tr><th>Zeit</th><th>Name</th><th>Unternehmen</th><th>E-Mail</th><th>Nickname</th><th>Punkte</th><th></th></tr></thead><tbody>` +
      rows.map(l => `<tr><td>${fmtTime(l.ts)}</td><td>${esc(l.name)}</td><td>${esc(l.company)}</td><td>${esc(l.email)}</td><td>${esc(l.nick)}</td><td>${l.score ?? ''}</td>
        <td><button class="btn btn--sm btn--ghost" data-act="del-lead" data-id="${l.id}">Löschen</button></td></tr>`).join('') + '</tbody>';
  }

  /* Actions */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    if (act === 'toggle') {
      const s = Store.getScores().find(x => x.id === b.dataset.id);
      Store.setHidden(b.dataset.id, !s.hidden);
    } else if (act === 'reset-day') {
      if (confirm('Tagesranking von heute wirklich zurücksetzen? Die Einträge werden gelöscht. Vorher exportieren!')) Store.resetScores('day');
    } else if (act === 'reset-all') {
      if (confirm('ALLE Ergebnisse aller Tage löschen?') && confirm('Sicher? Das kann nicht rückgängig gemacht werden.')) Store.resetScores('all');
    } else if (act === 'clear-leads') {
      if (confirm('Alle Leads löschen? Vorher exportieren!')) Store.clearLeads();
    } else if (act === 'del-lead') {
      if (confirm('Diesen Lead löschen?')) Store.deleteLead(b.dataset.id);
    } else if (act === 'export-scores') {
      const rows = Store.getScores().slice().sort((a, b2) => a.ts - b2.ts);
      Store.download(`irsim-ergebnisse-${stamp}.csv`, Store.toCSV(rows, [
        { label: 'Zeit', get: r => new Date(r.ts).toLocaleString('de-DE') }, { label: 'Tag', key: 'day' }, { label: 'Nickname', key: 'nick' },
        { label: 'Punkte', key: 'score' }, { label: 'Optimal', key: 'correct' }, { label: 'Vertretbar', key: 'ok' }, { label: 'Tempo-Bonus', key: 'bonus' },
        { label: 'Dauer (s)', get: r => Math.round(r.durationMs / 1000) }, { label: 'Szenario', key: 'scenarioId' },
        { label: 'Verlauf', get: r => (r.answers || []).map(a => a.g).join(' ') }, { label: 'Ausgeblendet', get: r => r.hidden ? 'ja' : 'nein' }
      ]));
    } else if (act === 'export-leads') {
      Store.download(`irsim-leads-${stamp}.csv`, Store.toCSV(Store.getLeads(), [
        { label: 'Zeit', get: r => new Date(r.ts).toLocaleString('de-DE') }, { label: 'Name', key: 'name' }, { label: 'Unternehmen', key: 'company' },
        { label: 'E-Mail', key: 'email' }, { label: 'Nickname', key: 'nick' }, { label: 'Punkte', key: 'score' },
        { label: 'Einwilligung', get: r => r.consent ? 'ja' : 'nein' }, { label: 'Einwilligungstext', key: 'consentText' }
      ]));
    } else if (act === 'export-json') {
      Store.download(`irsim-backup-${stamp}.json`, JSON.stringify({ scores: Store.getScores(), leads: Store.getLeads(), settings: Store.getSettings(), exportedAt: new Date().toISOString() }, null, 2), 'application/json');
    }
    renderAll();
  });

  function renderAll() { renderKpis(); renderSettings(); renderScores(); renderLeads(); }
  ['score:new', 'scores:changed', 'board:reset', 'settings'].forEach(t => Store.on(t, renderAll));
})();
