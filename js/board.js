/* Ranking-Rendering – genutzt in board.html (Hochkant-Monitor) und im Panel von index.html */
(function (root) {
  'use strict';

  const BADGE_CLASS = { krisenfest: 'success', handlungsfaehig: 'purple', 'unter-druck': 'warning', ausbaufaehig: 'error' };

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function fmtDuration(ms) {
    const s = Math.round(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  const ROTATION = [
    ctx => ctx.stats.best ? { label: 'Bestwert heute', value: `${ctx.stats.best.score}`, sub: esc(ctx.stats.best.nick) } : null,
    ctx => ctx.stats.players ? { label: 'Spieler heute', value: `${ctx.stats.players}`, sub: `Ø ${ctx.stats.avg} Punkte` } : null,
    () => ({ label: 'CGI Cybersecurity', value: 'Handlungsfähig.', sub: 'Auch wenn der Angriff erfolgreich war.', claim: true }),
    () => ({ label: 'Station 2 · Incident Response', value: 'Spielen Sie mit', sub: 'Sieben Entscheidungen, drei Minuten, ein Ranking.', claim: true })
  ];

  function mount(el, opts = {}) {
    const limit = opts.limit || 10;
    const compact = !!opts.compact;
    let highlightId = opts.highlightId || null;
    let rotIdx = 0;
    let rotTimer = null;

    el.classList.add('board', compact ? 'board--compact' : 'board--full');
    el.innerHTML = `
      <div class="board__head">
        <div class="board__title">
          <span class="eyebrow" data-scope-label>Tagesranking</span>
          ${compact ? '' : '<h1 class="board__h1">Incident Response<br>Simulator</h1>'}
        </div>
        <div class="board__live" data-live></div>
      </div>
      <ol class="board__list" data-list></ol>
      <div class="board__empty hidden" data-empty>
        <span class="eyebrow">Noch keine Einträge</span>
        <p>Seien Sie die erste Person im Ranking.</p>
      </div>
    `;
    const listEl = el.querySelector('[data-list]');
    const liveEl = el.querySelector('[data-live]');
    const emptyEl = el.querySelector('[data-empty]');
    const scopeLabel = el.querySelector('[data-scope-label]');

    function renderList() {
      const settings = Store.getSettings();
      scopeLabel.textContent = settings.rankingScope === 'all' ? 'Gesamtranking' : 'Tagesranking';
      const rows = Store.ranking({ limit });
      emptyEl.classList.toggle('hidden', rows.length > 0);
      listEl.innerHTML = rows.map(r => {
        const badge = root.Engine.badgeFor(r.score);
        return `<li class="board__row rank-${r.rank} ${r.id === highlightId ? 'is-new' : ''}" data-id="${r.id}">
          <span class="board__rank">${r.rank}</span>
          <span class="board__nick">${esc(r.nick)}</span>
          <span class="board__badge badge--${BADGE_CLASS[badge.key]}">${badge.label}</span>
          <span class="board__score">${r.score}</span>
        </li>`;
      }).join('');
    }

    const LIVE_MAX_AGE = 5 * 60 * 1000; // veralteter Zustand (z. B. nach Absturz des Spielfensters)
    function renderLive(live) {
      if (live && live.at && Date.now() - live.at > LIVE_MAX_AGE) live = null;
      if (live && live.nick) {
        const pct = Math.round(((live.step - 1) / (live.total || 7)) * 100);
        liveEl.innerHTML = `
          <div class="live">
            <span class="live__dot"></span>
            <div class="live__body">
              <span class="live__label">Jetzt spielt</span>
              <span class="live__nick">${esc(live.nick)}</span>
              <span class="live__step">${esc(live.scenario || '')} · Entscheidung ${live.step} von ${live.total || 7}</span>
              <div class="live__bar"><div style="width:${pct}%"></div></div>
            </div>
          </div>`;
        stopRotation();
      } else {
        startRotation();
      }
    }

    function renderRotation() {
      const ctx = { stats: Store.stats() };
      let tries = 0, item = null;
      while (!item && tries < ROTATION.length) {
        item = ROTATION[rotIdx % ROTATION.length](ctx);
        rotIdx++; tries++;
      }
      if (!item) return;
      liveEl.innerHTML = `
        <div class="rot ${item.claim ? 'rot--claim' : ''}">
          <span class="live__label">${item.label}</span>
          <span class="rot__value">${item.value}</span>
          <span class="rot__sub">${item.sub}</span>
        </div>`;
    }
    function startRotation() {
      if (rotTimer) return;
      renderRotation();
      rotTimer = setInterval(renderRotation, compact ? 7000 : 6000);
    }
    function stopRotation() {
      if (rotTimer) { clearInterval(rotTimer); rotTimer = null; }
    }

    function refresh() {
      renderList();
      renderLive(Store.getLive());
    }

    Store.on('score:new', entry => { highlightId = entry.id; renderList(); setTimeout(() => { highlightId = null; }, 8000); });
    Store.on('scores:changed', renderList);
    Store.on('board:reset', renderList);
    Store.on('settings', renderList);
    Store.on('live', renderLive);

    refresh();
    setInterval(() => renderLive(Store.getLive()), 30000);
    return { refresh, highlight(id) { highlightId = id; renderList(); } };
  }

  root.Board = { mount, fmtDuration, esc };
})(window);
