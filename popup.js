const STORAGE_KEY = 'autoFillHosts';

const fillButton = document.getElementById('fillButton');
const autoFillToggle = document.getElementById('autoFillToggle');
const hostLabel = document.getElementById('hostLabel');
const loading = document.getElementById('loading');
const statusBox = document.getElementById('status');

let currentTab = null;
let currentHostname = null;

function getHostname(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.hostname;
  } catch {
    return null;
  }
}

function showStatus(message, type = 'success') {
  statusBox.textContent = message;
  statusBox.className = `status ${type}`;
  statusBox.style.display = 'block';
}

function hideStatus() {
  statusBox.style.display = 'none';
}

function setLoading(isLoading) {
  loading.style.display = isLoading ? 'block' : 'none';
  fillButton.disabled = isLoading;
}

async function getAutoFillHosts() {
  const { [STORAGE_KEY]: autoFillHosts = [] } = await chrome.storage.local.get(STORAGE_KEY);
  return Array.isArray(autoFillHosts) ? autoFillHosts : [];
}

async function initializePopup() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTab = tab || null;
    currentHostname = getHostname(currentTab?.url);

    if (!currentTab || !currentHostname) {
      hostLabel.textContent = 'Tidak didukung di halaman ini';
      autoFillToggle.disabled = true;
      autoFillToggle.checked = false;
      fillButton.disabled = !currentTab;
      return;
    }

    const autoFillHosts = await getAutoFillHosts();
    autoFillToggle.checked = autoFillHosts.includes(currentHostname);
    autoFillToggle.disabled = false;
    hostLabel.textContent = currentHostname;
  } catch {
    hostLabel.textContent = 'Gagal membaca tab aktif';
    autoFillToggle.disabled = true;
    fillButton.disabled = true;
    showStatus('Gagal mengakses tab aktif.', 'error');
  }
}

async function sendFillMessage(tabId) {
  try {
    return await chrome.tabs.sendMessage(tabId, { type: 'RRF_FILL_NOW' });
  } catch {
    // Content script may not be loaded yet if the tab existed before install/reload.
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    });
    return await chrome.tabs.sendMessage(tabId, { type: 'RRF_FILL_NOW' });
  }
}

fillButton.addEventListener('click', async () => {
  hideStatus();

  if (!currentTab?.id) {
    showStatus('Tab aktif tidak ditemukan.', 'error');
    return;
  }

  if (!currentHostname) {
    showStatus('Ekstensi tidak bisa dijalankan di halaman sistem browser.', 'error');
    return;
  }

  setLoading(true);
  try {
    const response = await sendFillMessage(currentTab.id);
    if (!response?.ok) {
      showStatus('Gagal mengisi radio button.', 'error');
      return;
    }

    if (response.filledCount > 0) {
      showStatus(
        `Berhasil mengisi ${response.filledCount} grup radio button secara acak!`,
        'success'
      );
    } else {
      showStatus('Tidak ditemukan grup radio button aktif di halaman ini.', 'info');
    }
  } catch {
    showStatus('Halaman ini tidak mengizinkan skrip ekstensi.', 'error');
  } finally {
    setLoading(false);
  }
});

autoFillToggle.addEventListener('change', async () => {
  if (!currentHostname) return;

  hideStatus();
  autoFillToggle.disabled = true;
  try {
    const hosts = await getAutoFillHosts();
    const hostSet = new Set(hosts);

    if (autoFillToggle.checked) {
      hostSet.add(currentHostname);
    } else {
      hostSet.delete(currentHostname);
    }

    await chrome.storage.local.set({ [STORAGE_KEY]: Array.from(hostSet) });

    if (autoFillToggle.checked) {
      showStatus(`Auto-isi aktif untuk ${currentHostname}.`, 'success');
    } else {
      showStatus(`Auto-isi dimatikan untuk ${currentHostname}.`, 'info');
    }
  } catch {
    autoFillToggle.checked = !autoFillToggle.checked;
    showStatus('Gagal menyimpan pengaturan auto-isi.', 'error');
  } finally {
    autoFillToggle.disabled = false;
  }
});

initializePopup();
