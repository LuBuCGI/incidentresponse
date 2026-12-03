/* Persistenz + Fenster-Synchronisation (localStorage + BroadcastChannel) */
(function (root) {
  'use strict';

  const PREFIX = 'irsim:';
  const KEYS = { scores: PREFIX + 'scores', leads: PREFIX + 'leads', settings: PREFIX + 'settings', live: PREFIX + 'live' };
  const CHANNEL = 'ir-sim';

  const DEFAULT_SETTINGS = {
    timerSec: 35,
    boardMode: 'separate',      // 'separate' | 'integrated'
    rankingScope: 'day',        // 'day' | 'all'
    activeScenarios: [],        // leer = alle
    sound: false,
    leadForm: true,
    idleSec: 60,
    pin: '2026',
    eventDays: ['2026-10-27', '2026-10-28', '2026-10-29']
  };

  const channel = ('BroadcastChannel' in root) ? new BroadcastChannel(CHANNEL) : null;
  const listeners = new Map();

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn('storage write failed', e); }
  }
  function emit(type, payload) {
    const msg = { type, payload, ts: Date.now() };
    if (channel) channel.postMessage(msg);
    dispatch(msg);
  }
  function dispatch(msg) {
    (listeners.get(msg.type) || []).forEach(fn => { try { fn(msg.payload); } catch (e) { console.error(e); } });
    (listeners.get('*') || []).forEach(fn => { try { fn(msg); } catch (e) { console.error(e); } });
  }
  if (channel) channel.onmessage = ev => dispatch(ev.data);
  // Fallback: storage-Event (feuert nur in anderen Fenstern)
  root.addEventListener?.('storage', ev => {
    if (!ev.key || !ev.key.startsWith(PREFIX)) return;
    if (channel) return; // BroadcastChannel übernimmt
    if (ev.key === KEYS.scores) dispatch({ type: 'scores:changed' });
    if (ev.key === KEYS.live) dispatch({ type: 'live', payload: read(KEYS.live, null) });
    if (ev.key === KEYS.settings) dispatch({ type: 'settings', payload: getSettings() });
  });

  function on(type, fn) {
    if (!listeners.has(type)) listeners.set(type, []);
    listeners.get(type).push(fn);
    return () => listeners.set(type, listeners.get(type).filter(f => f !== fn));
  }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function dayKey(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

  /* ---------- Settings ---------- */
  function getSettings() { return Object.assign({}, DEFAULT_SETTINGS, read(KEYS.settings, {})); }
  function setSettings(patch) {
    const next = Object.assign(getSettings(), patch);
    write(KEYS.settings, next);
    emit('settings', next);
    return next;
  }

  /* ---------- Scores ---------- */
  function getScores() { return read(KEYS.scores, []); }
  function saveScores(list) { write(KEYS.scores, list); }

  function uniqueNick(nick, day = dayKey()) {
    const taken = new Set(getScores().filter(s => s.day === day).map(s => s.nick.toLowerCase()));
    if (!taken.has(nick.toLowerCase())) return nick;
    let i = 2;
    while (taken.has(`${nick} ${i}`.toLowerCase())) i++;
    return `${nick} ${i}`;
  }

  function addScore(entry) {
    const list = getScores();
    const full = Object.assign({
      id: uid(), ts: Date.now(), day: dayKey(), hidden: false
    }, entry);
    list.push(full);
    saveScores(list);
    emit('score:new', full);
    return full;
  }
  function setHidden(id, hidden) {
    const list = getScores().map(s => s.id === id ? Object.assign({}, s, { hidden }) : s);
    saveScores(list);
    emit('scores:changed', { id, hidden });
  }
  function resetScores(scope = 'day', day = dayKey()) {
    const list = scope === 'all' ? [] : getScores().filter(s => s.day !== day);
    saveScores(list);
    emit('board:reset', { scope, day });
  }

  function ranking({ scope, day, limit } = {}) {
    const st = getSettings();
    scope = scope || st.rankingScope;
    day = day || dayKey();
    let list = getScores().filter(s => !s.hidden);
    if (scope === 'day') list = list.filter(s => s.day === day);
    list.sort(root.Engine ? root.Engine.compareEntries : (a, b) => b.score - a.score);
    list.forEach((s, i) => { s.rank = i + 1; });
    return limit ? list.slice(0, limit) : list;
  }
  function rankOf(id, opts) {
    const list = ranking(Object.assign({ limit: 0 }, opts));
    const idx = list.findIndex(s => s.id === id);
    return { rank: idx >= 0 ? idx + 1 : null, total: list.length };
  }
  function stats(day = dayKey()) {
    const list = getScores().filter(s => !s.hidden && s.day === day);
    const best = list.reduce((m, s) => (!m || s.score > m.score) ? s : m, null);
    const avg = list.length ? Math.round(list.reduce((a, s) => a + s.score, 0) / list.length) : 0;
    return { players: list.length, best, avg };
  }

  /* ---------- Leads (getrennt, nie ans Board) ---------- */
  function getLeads() { return read(KEYS.leads, []); }
  function addLead(lead) {
    const list = getLeads();
    const full = Object.assign({ id: uid(), ts: Date.now(), day: dayKey() }, lead);
    list.push(full);
    write(KEYS.leads, list);
    return full;
  }
  function updateLead(id, patch) {
    write(KEYS.leads, getLeads().map(l => l.id === id ? Object.assign({}, l, patch) : l));
  }
  function deleteLead(id) {
    write(KEYS.leads, getLeads().filter(l => l.id !== id));
  }
  function clearLeads() { write(KEYS.leads, []); }

  /* ---------- Live-Status („Jetzt spielt …“) ---------- */
  function setLive(state) {
    const v = state ? Object.assign({}, state, { at: Date.now() }) : null;
    write(KEYS.live, v);
    emit('live', v);
  }
  function getLive() { return read(KEYS.live, null); }

  /* ---------- Export ---------- */
  function toCSV(rows, columns) {
    const esc = v => {
      if (v === null || v === undefined) return '';
      const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
      return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const head = columns.map(c => esc(c.label)).join(';');
    const body = rows.map(r => columns.map(c => esc(typeof c.get === 'function' ? c.get(r) : r[c.key])).join(';'));
    return '﻿' + [head].concat(body).join('\r\n');
  }
  function download(filename, text, mime = 'text/csv;charset=utf-8') {
    const blob = new Blob([text], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  root.Store = {
    KEYS, DEFAULT_SETTINGS, on, emit, dayKey,
    getSettings, setSettings,
    getScores, addScore, setHidden, resetScores, ranking, rankOf, stats, uniqueNick,
    getLeads, addLead, updateLead, deleteLead, clearLeads,
    setLive, getLive,
    toCSV, download
  };
})(window);
