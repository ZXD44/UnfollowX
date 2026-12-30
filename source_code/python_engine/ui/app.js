'use strict';

const $ = id => document.getElementById(id);
const $$ = selector => document.querySelectorAll(selector);
const key = user => user.username.toLowerCase();
const number = n => Number(n || 0).toLocaleString('en-US');
const pageSize = 80;
const selected = new Set();
const manual = new Map();
let protectedUsers = new Map(), protectedIds = new Set(), queue = [], historyRows = [];
let currentUsers = new Map();
let snapshot, imported, revision = 0, visible = [], tab = 'non_followers', filter = 'all';
let state = {}, opening = false, sending = false, ready = false, protecting = false;
let api, timer, toastTimer, audio;
let language = localStorage.getItem('unfollowx_lang') === 'en' ? 'en' : 'th';
const t = id => I18N[id]?.[language === 'th' ? 0 : 1] ?? id;
const busy = () => sending || state.is_scanning || state.is_unfollowing;
const limit = () => Math.max(0, Math.min(+$('batch').value, (state.daily_max ?? 50) - (state.daily_count || 0)));
const protectedUser = u => protectedUsers.has(key(u)) || protectedIds.has(String(u.id));
const selectable = u => ['non_followers', 'queue', 'manual'].includes(tab) && !imported && ready &&
  state.can_review && !state.cooldown_remaining && !!u.id && !protectedUser(u) &&
  currentUsers.get(key(u))?.id === u.id;
const data = () => imported || snapshot;

function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').showPopover();
  toastTimer = setTimeout(() => $('toast').hidePopover(), 4500);
}

function chime(warning = false) {
  if (!$('sound').checked || !window.AudioContext) return;
  audio ??= new AudioContext();
  const tone = audio.createOscillator(), volume = audio.createGain(), now = audio.currentTime;
  tone.frequency.value = warning ? 320 : 750;
  volume.gain.setValueAtTime(.05, now);
  volume.gain.exponentialRampToValueAtTime(.001, now + .2);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(now + .21);
}

async function call(method, ...args) {
  if (!api) throw new Error(t('bridge'));
  const result = await api[method](...args);
  if (result?.success === false || ['error', 'invalid_export'].includes(result?.status)) {
    throw new Error(result.error || t(result.status || 'error'));
  }
  return result;
}

function action(id, fn) {
  $(id).onclick = async () => {
    try { await fn(); }
    catch (err) { toast(err.message || t('error')); }
  };
}

function ask(title, message, names = []) {
  const dialog = $('confirm');
  $('confirmTitle').textContent = title;
  dialog.querySelector('p').textContent = message;
  dialog.querySelector('.targets').textContent = names.map(n => '@' + n).join('\n');
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise(resolve => dialog.onclose = () => resolve(dialog.returnValue === 'yes'));
}

function localize() {
  document.documentElement.lang = language;
  document.querySelector('#language b').textContent = language.toUpperCase();
  for (const el of $$('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of $$('[data-tip]')) {
    el.title = t(el.dataset.tip);
    el.setAttribute('aria-label', el.title);
  }
  for (const el of $$('[data-placeholder]')) {
    el.placeholder = t(el.dataset.placeholder);
    el.setAttribute('aria-label', el.placeholder);
  }
  $('quota').setAttribute('aria-label', t('quota'));
  $('results').setAttribute('aria-label', t('search'));
  $('version').textContent = state.version ? 'v' + state.version : 'UnfollowX PRO';
  updateStatus();
  render();
}

function updateStatus() {
  const s = state;
  const connecting = opening && !s.browser_ready;
  const status = s.is_scanning ? 'scanning' : s.logged_in ? 'ready' : s.browser_ready ? 'login' : connecting ? 'opening' : 'offline';
  if ($('status').textContent !== t(status)) $('status').textContent = t(status);
  $('status').classList.toggle('live', !!s.logged_in);
  $('status').classList.toggle('working', connecting || !!s.is_scanning);
  const hint = imported ? 'imported' : snapshot && !s.can_review ? 'cached' : s.can_review ? 'reviewHint' :
    s.logged_in ? 'readyHint' : s.browser_ready ? 'loginHint' : 'intro';
  $('description').textContent = t(hint);
  const label = s.logged_in ? (snapshot ? 'rescan' : 'scan') : s.browser_ready ? 'open' : 'connect';
  document.querySelector('#connect span').textContent = t(label);
  const slot = document.querySelector('#connect i');
  const name = s.logged_in ? 'scan' : 'instagram';
  if (slot.dataset.icon !== name) {
    slot.dataset.icon = name;
    slot.innerHTML = icon(name);
  }
  $('connect').disabled = !!(busy() || connecting);
  $('browser').disabled = !!busy();
  $('import').disabled = !!busy();
  document.querySelector('#import span').textContent = t(imported && snapshot ? 'restore' : 'import');
  $('import').title = t(imported && snapshot ? 'restore' : 'importHelp');
  $('import').setAttribute('aria-label', document.querySelector('#import span').textContent);
  $('daily').textContent = (s.daily_count || 0) + ' / ' + (s.daily_max ?? 50);
  $('quota').max = s.daily_max ?? 50;
  $('quota').value = s.daily_count || 0;
  $('progress').hidden = !(s.is_scanning || s.is_unfollowing || s.cooldown_remaining);
  $('stop').hidden = !s.is_unfollowing;
  if (!$('progress').hidden) {
    const info = s.unfollow_progress;
    const percent = s.is_scanning ? s.scan_percent || 0 : info?.total ? Math.round(100 * info.index / info.total) : 0;
    const title = s.is_scanning ? t('scanning') : s.is_unfollowing ? t('unfollow') : t('in_cooldown');
    const detail = s.is_scanning && s.scan_total ? number(s.scan_current) + ' / ' + number(s.scan_total) :
      s.is_unfollowing && info ? '@' + info.username + ' · ' + info.index + ' / ' + info.total : '';
    document.querySelector('#progress strong').textContent = title + ' ' + detail;
    document.querySelector('#progress span').textContent = busy() ? percent + '%' : Math.ceil(s.cooldown_remaining / 60) + ' min';
    const bar = document.querySelector('#progress progress');
    bar.hidden = !busy();
    bar.value = percent;
    bar.setAttribute('aria-label', title);
  }
}

function lists() {
  return {
    non_followers: data()?.non_followers || [],
    lost: data()?.lost_followers || [],
    protected: [...protectedUsers.values()],
    manual: [...manual.values()].map(u => currentUsers.get(key(u)) || u),
    queue
  };
}

function render() {
  const groups = lists();
  document.querySelector('main').classList.toggle('has-data', !!(data() || manual.size || queue.length || tab === 'protected'));
  if (!groups[tab].length && ['manual', 'queue'].includes(tab)) tab = 'non_followers';
  for (const k of ['following', 'followers', 'mutual']) $(k).textContent = number(data()?.[k + '_count']);
  $('non_followers').textContent = number(groups.non_followers.length);
  for (const btn of $$('[data-tab]')) {
    const id = btn.dataset.tab;
    btn.setAttribute('aria-pressed', id === tab);
    btn.hidden = !groups[id].length && ['manual', 'queue'].includes(id);
    btn.querySelector('small').textContent = number(groups[id].length);
  }
  for (const btn of $$('[data-filter]')) btn.setAttribute('aria-pressed', btn.dataset.filter === filter);
  $('filter').setAttribute('aria-pressed', filter !== 'all');
  const query = $('search').value.trim().toLowerCase().replace(/^@/, '');
  visible = groups[tab].filter(u => {
    if (filter === 'unprotected' && protectedUser(u)) return false;
    if (filter === 'private' && !u.is_private) return false;
    if (filter === 'verified' && !u.is_verified) return false;
    return !query || key(u).includes(query) || (u.full_name || '').toLowerCase().includes(query);
  });
  if (selected.size) {
    const valid = new Set(visible.filter(selectable).map(key));
    for (const name of selected) if (!valid.has(name) || selected.size > limit()) selected.delete(name);
  }
  $('export').disabled = !visible.length;
  $('empty').hidden = !!visible.length;
  $('results').hidden = !visible.length;
  const rendered = $('list').childElementCount;
  const scrollTop = $('results').scrollTop;
  $('list').replaceChildren();
  if (!visible.length) {
    const initial = !data() && tab === 'non_followers';
    let title = 'caughtUp', text = '', action = '';
    if (query || filter !== 'all') [title, action] = ['noResults', 'reset'];
    else if (initial) [title, text, action] = ['empty', state.logged_in ? 'startScan' : 'start', 'add'];
    else if (tab === 'protected') [title, text] = ['noProtected', 'protectedHelp'];
    else if (tab === 'lost') [title, text] = ['noLost', 'lostHelp'];
    document.querySelector('#empty h2').textContent = t(title);
    document.querySelector('#empty p').textContent = t(text);
    $('emptyAction').hidden = !action;
    $('emptyAction').innerHTML = (action === 'add' ? icon('plus') : '') + t(action);
    $('emptyAction').onclick = () => action === 'add' ? $('add').click() : reset(tab);
  } else {
    appendRows(Math.max(pageSize, rendered));
    $('results').scrollTop = scrollTop;
  }
  updateSelection();
}

function reset(next) {
  tab = next;
  filter = 'all';
  $('search').value = '';
  $('results').scrollTop = 0;
  $('list').replaceChildren();
  selected.clear();
  render();
  document.querySelector('[data-tab="' + tab + '"]').scrollIntoView({block:'nearest', inline:'nearest'});
}

function rowButton(row, name, label, event, style = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.action = event;
  button.title = t(label);
  button.setAttribute('aria-label', t(label) + ' @' + visible[row.dataset.index].username);
  button.className = style;
  button.innerHTML = icon(name);
  button.disabled = !!busy();
  row.append(button);
}

function appendRows(count) {
  const from = $('list').childElementCount;
  const fragment = document.createDocumentFragment();
  for (let i = from; i < Math.min(visible.length, from + count); i++) {
    const u = visible[i], row = document.createElement('div');
    row.className = 'row';
    row.dataset.index = i;
    if (selectable(u)) {
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.setAttribute('aria-label', '@' + u.username);
      row.append(check);
    }
    row.insertAdjacentHTML('beforeend', '<div class="avatar"><b></b></div><div class="person"><b><span></span></b><span class="info"></span></div>');
    row.querySelector('.avatar b').textContent = u.username.slice(0, 1).toUpperCase();
    const picture = u.profile_pic_url || u.avatar_url;
    if (state.logged_in && !imported && /^https:\/\//i.test(picture || '')) {
      const img = new Image();
      img.alt = '';
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => img.remove();
      img.src = picture;
      row.querySelector('.avatar').append(img);
    }
    const user = row.querySelector('.person b');
    user.firstChild.textContent = '@' + u.username;
    user.title = '@' + u.username;
    if (u.is_verified) user.insertAdjacentHTML('beforeend', icon('verified'));
    if (u.is_private) user.insertAdjacentHTML('beforeend', icon('lock'));
    row.querySelector('.info').textContent = [u.full_name, u.status && t(u.status)].filter(Boolean).join(' · ');
    const saved = protectedUser(u);
    rowButton(row, 'shield', saved ? 'unprotect' : 'protect', 'protect', saved ? 'saved' : '');
    rowButton(row, 'external', 'profile', 'profile');
    if (tab === 'manual') rowButton(row, 'close', 'clear', 'remove');
    if (selectable(u) && limit()) rowButton(row, 'userMinus', 'unfollow', 'unfollow', 'error');
    fragment.append(row);
  }
  $('list').append(fragment);
  $('more').hidden = $('list').childElementCount >= visible.length;
}

function updateSelection() {
  const max = limit(), count = selected.size;
  $('bulk').hidden = !visible.some(selectable) || !!busy();
  for (const check of $$('#list input')) {
    check.checked = selected.has(key(visible[check.parentNode.dataset.index]));
    check.disabled = !!busy() || (!check.checked && count >= max);
  }
  $('select').disabled = !max;
  $('select').checked = count > 0;
  $('selectText').textContent = t('selected') + ' ' + count + ' / ' + max;
  $('clear').textContent = t('clear');
  $('clear').disabled = !count;
  $('unfollow').textContent = t('unfollow') + ' (' + count + ')';
  $('unfollow').disabled = !count || protecting;
}

$('select').onchange = event => {
  selected.clear();
  if (event.target.checked) {
    for (const u of visible) {
      if (selected.size >= limit()) break;
      if (selectable(u)) selected.add(key(u));
    }
  }
  updateSelection();
};
$('clear').onclick = () => { selected.clear(); updateSelection(); };
$('list').onchange = event => {
  const check = event.target, name = key(visible[check.parentNode.dataset.index]);
  if (check.checked && selected.size < limit()) selected.add(name);
  else selected.delete(name);
  updateSelection();
};
$('more').onclick = () => { appendRows(pageSize); updateSelection(); };
$('tabs').onclick = event => {
  const btn = event.target.closest('[data-tab]');
  if (btn && btn.dataset.tab !== tab) reset(btn.dataset.tab);
};
let searchFrame;
$('search').oninput = () => {
  selected.clear();
  $('results').scrollTop = 0;
  cancelAnimationFrame(searchFrame);
  searchFrame = requestAnimationFrame(() => { $('list').replaceChildren(); render(); });
};
for (const btn of $$('[data-filter]')) btn.onclick = () => {
  filter = btn.dataset.filter;
  $('filters').hidePopover();
  $('results').scrollTop = 0;
  selected.clear();
  render();
};

function setProtected(rows) {
  protectedUsers = new Map(rows.map(u => [key(u), u]));
  protectedIds = new Set(rows.map(u => String(u.id)));
}

async function protect(u) {
  if (protecting || busy()) return;
  const focusIndex = visible.indexOf(u);
  protecting = true;
  selected.delete(key(u));
  updateSelection();
  try {
    if (protectedUser(u)) await call('remove_from_whitelist', u.id || key(u), u.username);
    else await call('add_to_whitelist', u.id || key(u), u.username, u.full_name || '', u.profile_pic_url || u.avatar_url || '');
    setProtected(await call('get_whitelist'));
    queue = await call('get_queue_list');
    render();
    if (visible[focusIndex] && !document.querySelector('dialog[open]')) {
      $('list').children[focusIndex]?.querySelector('[data-action=protect]')?.focus({preventScroll: true});
    }
  } finally {
    protecting = false;
    updateSelection();
  }
}

$('list').onclick = async event => {
  const button = event.target.closest('button');
  if (!button || busy()) return;
  const u = visible[button.parentNode.dataset.index];
  try {
    switch (button.dataset.action) {
      case 'profile': await call('open_profile_in_browser', u.username); break;
      case 'protect': await protect(u); break;
      case 'unfollow': await unfollow([u]); break;
      case 'remove': manual.delete(key(u)); render(); break;
    }
  } catch (err) { toast(err.message); }
};

action('add', () => {
  $('inputError').textContent = '';
  $('manualDialog').showModal();
});
function readNames() {
  const names = [...new Set($('names').value.toLowerCase().split(/[\s,]+/).filter(Boolean).map(n => n.replace(/^@/, '')))];
  if (!names.length || names.some(n => !/^(?!\.)(?!.*\.\.)[a-z0-9._]{1,30}$/.test(n) || n.endsWith('.'))) {
    $('inputError').textContent = t('invalid');
    $('names').focus();
    return [];
  }
  return names;
}
action('submit', () => {
  const names = readNames();
  if (!names.length) return;
  for (const username of names) manual.set(username, {username});
  $('names').value = '';
  $('manualDialog').close();
  reset('manual');
});
action('openFirst', async () => {
  const names = readNames();
  if (names.length > 1) $('inputError').textContent = t('one');
  if (names.length === 1) await call('open_profile_in_browser', names[0]);
});

action('import', async () => {
  if (imported && snapshot) imported = null;
  else {
    const result = await call('import_export');
    if (result.status === 'cancelled') return;
    imported = result.data;
  }
  reset('non_followers');
  updateStatus();
});

async function save(rows, format, type) {
  const result = await call('export_data', rows, format, type);
  toast(result.filepath);
}
for (const btn of $$('[data-format]')) btn.onclick = () => {
  $('formats').hidePopover();
  save(visible, btn.dataset.format, tab).catch(err => toast(err.message));
};

function showHistory() {
  const query = $('historySearch').value.toLowerCase().trim().replace(/^@/, '');
  const rows = historyRows.filter(u => key(u).includes(query));
  $('historyList').replaceChildren();
  $('saveHistory').disabled = $('erase').disabled = !historyRows.length;
  if (!rows.length) $('historyList').textContent = t(query ? 'noResults' : 'noHistory');
  for (const u of rows) {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = '<div class="person"><b></b><small></small></div><span></span>';
    row.querySelector('b').textContent = '@' + u.username;
    row.querySelector('small').textContent = u.timestamp;
    row.lastChild.textContent = t(u.status);
    if (u.status === 'failed') row.lastChild.className = 'error';
    $('historyList').append(row);
  }
}
action('history', async () => {
  historyRows = await call('get_history');
  $('historySearch').value = '';
  showHistory();
  $('historyDialog').showModal();
});
$('historySearch').oninput = showHistory;
action('saveHistory', () => save(historyRows, 'csv', 'history'));
action('erase', async () => {
  if (busy()) return toast(t('busy'));
  if (await ask(t('erase'), t('eraseHint'))) {
    await call('clear_history');
    historyRows = [];
    showHistory();
    refresh();
  }
});
action('language', () => {
  language = language === 'th' ? 'en' : 'th';
  localStorage.setItem('unfollowx_lang', language);
  localize();
});
action('settings', () => $('preferences').showModal());
action('logs', () => call('open_log_folder'));
$('pin').onchange = async () => {
  $('pin').disabled = true;
  try { $('pin').checked = (await call('toggle_always_on_top')).on_top; }
  catch (err) { $('pin').checked = !$('pin').checked; toast(err.message); }
  finally { $('pin').disabled = false; }
};
$('sound').checked = localStorage.getItem('zx_sound_enabled') !== 'false';
$('sound').onchange = () => { localStorage.setItem('zx_sound_enabled', $('sound').checked); chime(); };
$('batch').onchange = () => { selected.clear(); updateSelection(); };
for (const btn of $$('[data-close]')) btn.onclick = () => btn.closest('dialog').close();

async function openBrowser() {
  if (opening || busy()) return;
  opening = true;
  updateStatus();
  try {
    await call('open_browser_window');
    refresh();
  } catch (e) {
    opening = false;
    updateStatus();
    throw e;
  }
}
action('browser', async () => { $('preferences').close(); await openBrowser(); });
action('connect', async () => {
  if (!state.logged_in) return openBrowser();
  if (busy()) return;
  sending = true;
  updateStatus();
  try {
    const res = await call('request_scan');
    if (res.status !== 'scanning_started') throw new Error(t(res.status));
    state.is_scanning = true;
    state.scan_percent = 0;
    $('notice').hidden = true;
    selected.clear();
    render();
  } finally {
    sending = false;
    updateStatus();
    refresh();
  }
});

async function unfollow(users) {
  if (protecting || busy() || !users.length || users.length > limit() || !users.every(selectable)) return;
  const before = revision;
  const ok = await ask(t('unfollow') + ' (' + users.length + ')', t('review'), users.map(u => u.username));
  if (!ok) return;
  if (busy() || before !== revision || !users.every(selectable)) return toast(t('scan_required'));
  sending = true;
  updateStatus();
  try {
    const targets = users.map(({id, username}) => ({id, username}));
    const result = await call('request_unfollow_batch', targets, $('speed').value);
    if (result.status !== 'unfollow_started') throw new Error(t(result.status));
    if (result.skipped) toast(t('skipped') + ' ' + result.skipped);
    state.is_unfollowing = true;
    $('stop').disabled = false;
    $('stop').textContent = t('stop');
    selected.clear();
  } finally {
    sending = false;
    updateStatus();
    render();
    refresh();
  }
}
action('unfollow', () => unfollow(visible.filter(u => selected.has(key(u)))));
action('stop', async () => {
  await call('stop_unfollow');
  $('stop').disabled = true;
  $('stop').textContent = t('stopping');
});

let polling = false, pendingRefresh = false, lastError = '', disconnected = false;
function refresh() {
  if (!api) return;
  if (polling) pendingRefresh = true;
  else { clearTimeout(timer); poll(); }
}
function warn(message) {
  $('notice').hidden = false;
  document.querySelector('#notice span').textContent = message;
  chime(true);
}
document.querySelector('#notice button').onclick = () => { $('notice').hidden = true; };

async function poll() {
  polling = true;
  try {
    const s = await call('get_app_state');
    if (pendingRefresh || sending) return;
    const old = state;
    state = s;
    if (s.browser_ready || s.error) opening = false;
    if (s.version !== old.version) $('version').textContent = 'v' + s.version;
    const initializing = !ready;
    if (initializing) {
      let legacy;
      try { legacy = JSON.parse(localStorage.getItem('zx_protected_users') || '[]'); }
      catch { legacy = []; }
      if (Array.isArray(legacy) && legacy.length) {
        await call('sync_whitelist', legacy.filter(n => typeof n === 'string' && n).map(username => ({id: username, username})));
        localStorage.removeItem('zx_protected_users');
      }
      setProtected(await call('get_whitelist'));
      queue = await call('get_queue_list');
      ready = true;
    }
    const changed = s.scan_has_data && revision !== s.scan_revision && !s.is_scanning && !s.is_unfollowing;
    if (changed) {
      snapshot = await call('get_scan_results');
      currentUsers = new Map(snapshot.non_followers.map(u => [key(u), u]));
      revision = s.scan_revision;
      if (!snapshot.is_cached && !s.unfollow_finished) {
        imported = null;
        if (tab !== 'manual' && tab !== 'queue') {
          tab = 'non_followers';
          filter = 'all';
          $('search').value = '';
          selected.clear();
        }
        chime();
      }
    }
    if (s.unfollow_finished) {
      const result = s.unfollow_finished;
      await call('ack_unfollow_finished');
      queue = await call('get_queue_list');
      toast((result.aborted ? t('stopped') + ' · ' : '') + t('success') + ' ' + result.success + ' · ' + t('failed') + ' ' + result.failed);
      chime(!!result.failed);
    }
    const message = s.error || s.scan_error || '';
    if ((!message && lastError) || disconnected) $('notice').hidden = true;
    if (message && (message !== lastError || disconnected)) warn(language === 'th' ? message : t(s.scan_error ? 'scanError' : 'error'));
    disconnected = false;
    lastError = message;
    updateStatus();
    if (initializing || changed || s.unfollow_finished || ['logged_in','can_review','is_scanning','is_unfollowing','daily_count','daily_max'].some(k => s[k] !== old[k]) ||
        !!old.cooldown_remaining !== !!s.cooldown_remaining) render();
  } catch (err) {
    if (!disconnected) warn(err.message || t('error'));
    disconnected = true;
    ready = false;
    opening = false;
    updateStatus();
    render();
  } finally {
    polling = false;
    const delay = pendingRefresh ? 0 : busy() || opening ? 450 : document.hidden ? 5000 : state.browser_ready ? 1500 : 5000;
    pendingRefresh = false;
    timer = setTimeout(poll, delay);
  }
}

function init() {
  if (api || !window.pywebview?.api) return;
  api = window.pywebview.api;
  refresh();
}
localize();
window.addEventListener('pywebviewready', init);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
init();
