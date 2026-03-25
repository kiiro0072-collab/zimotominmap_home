// サービス状況チェック
async function checkUrl(url) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    await fetch(url, { method: 'HEAD', mode: 'no-cors', signal: controller.signal });
    clearTimeout(timer);
    return 'ok';
  } catch (e) {
    return e.name === 'AbortError' ? 'timeout' : 'error';
  }
}

function setBadge(id, state) {
  const badge = document.getElementById('badge-' + id);
  if (!badge) return;
  const labels = { ok: '正常稼働', error: 'アクセス不可', timeout: 'タイムアウト', checking: '確認中' };
  badge.className = 'status-badge ' + (state === 'ok' ? 'ok' : state === 'checking' ? 'checking' : 'error');
  badge.innerHTML = `<div class="status-dot"></div><span>${labels[state]}</span>`;
}

async function checkAll() {
  const btn = document.getElementById('btn-refresh');
  if (btn) { btn.classList.add('spinning'); btn.disabled = true; }

  const overall = document.getElementById('overall');
  if (overall) overall.className = 'overall-status checking';
  const titleEl = document.getElementById('overall-title');
  const subEl = document.getElementById('overall-sub');
  if (titleEl) titleEl.textContent = '確認中...';
  if (subEl) subEl.textContent = 'サービスの状態を確認しています';

  setBadge('main', 'checking');

  const result = await checkUrl('http://pro1.ssnetwork.io:53152/');
  setBadge('main', result);

  if (overall) overall.className = 'overall-status ' + (result === 'ok' ? '' : 'error');
  if (titleEl) titleEl.textContent = result === 'ok' ? '正常稼働中' : 'サービスに問題があります';
  if (subEl) subEl.textContent = result === 'ok'
    ? 'サービスは正常に動作しています'
    : 'アクセスできない状態です。しばらくお待ちください。';

  const now = new Date();
  const el = document.getElementById('last-checked');
  if (el) el.textContent = '最終確認: ' + now.toLocaleTimeString('ja-JP');

  if (btn) { btn.classList.remove('spinning'); btn.disabled = false; }
}

checkAll();
