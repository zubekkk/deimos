// API FETCH-Start
const SERVER_URL = 'https://f3.deadspace14.net';
const API_URL = `${SERVER_URL}/status`;
const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const statusUrl = isLocal
  ? '/api/status'
  : `https://proxy.cors.dev/${API_URL}`;
const REFRESH_INTERVAL = 5000;

// Элементы
const playersCount = document.getElementById('players-current');
const serverStatus = document.getElementById('server-status');
const serverRound = document.getElementById('server-round');
const serverMap = document.getElementById('server-map');
const serverPreset = document.getElementById('server-preset');

const roundStart = document.getElementById('server-round-start');
const moscowTime = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow',
  dateStyle: 'short',
  timeStyle: 'short'
});

function updateRoundStart(value) {
  const start = typeof value === 'string' ? new Date(value) : new Date(NaN);

  if (Number.isNaN(start.getTime())) {
    roundStart.textContent = '—';
    roundStart.removeAttribute('datetime');
    return;
  }

  roundStart.dateTime = start.toISOString();
  roundStart.textContent = moscowTime.format(start);
}

async function fetchServerStatus() {
  try {
    const response = await fetch(statusUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4500)
    });

    if (!response.ok)
      throw new Error(`HTTP ${response.status}`);

    const serverData = await response.json();

    // Обновляем интерфейс
    playersCount.textContent = `${serverData.players} из ${serverData.soft_max_players}` || '—';
    serverRound.textContent = serverData.round_id ?? '—';
    updateRoundStart(serverData.round_start_time);
    serverMap.textContent = serverData.map || '—';
    serverPreset.textContent = serverData.preset || '—';
    serverStatus.textContent = 'Онлайн';
    serverStatus.style.color = '#03da39';

  } catch (error) {
    console.error('Ошибка запроса:', error);
    updateOfflineState();
  }
}

function updateOfflineState() {
  playersCount.textContent = '—';
  serverRound.textContent = '—';
  updateRoundStart();
  serverMap.textContent = '—';
  serverPreset.textContent = '—';
  serverStatus.textContent = 'Недоступен';
  serverStatus.style.color = '#eb2e51';
}
// API FETCH-End

// FOOTER-Start
async function updateFooter() {
    const footer = document.querySelector('footer.footer');

    const files = [];

    // HTML
    files.push({ type: 'HTML', url: window.location.href });

    // CSS
    document.querySelectorAll('link[rel="stylesheet"][href]').forEach(link => {
        files.push({ type: 'CSS', url: link.href });
    });

    // JS
    document.querySelectorAll('script[src]').forEach(script => {
        files.push({ type: 'JS', url: script.src });
    });

    const results = {};

    for (const file of files) {
        try {
            const response = await fetch(file.url, { method: 'HEAD' });
            const lastModified = response.headers.get('Last-Modified');

            if (lastModified) {
                const date = new Date(lastModified);
                const formatted = date.toLocaleDateString('ru-RU'); // 18.01.2026
                results[file.type] = formatted;
            } else {
                results[file.type] = 'н/д';
            }
        } catch (err) {
            results[file.type] = 'ошибка';
        }
    }

    const htmlDate = results.HTML || 'н/д';
    const cssDate = results.CSS || 'н/д';
    const jsDate = results.JS || 'н/д';

    footer.textContent = `HTML: ${htmlDate} | CSS: ${cssDate} | JS: ${jsDate} © botcott`
}
// FOOTER-End

function startSite() {
  fetchServerStatus();
  updateFooter();
  setInterval(fetchServerStatus, REFRESH_INTERVAL);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startSite, { once: true });
} else {
  startSite();
}
