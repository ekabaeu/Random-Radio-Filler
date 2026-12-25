const STORAGE_KEY = 'autoFillHosts';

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

async function updateBadgeForTab(tabId, url) {
  try {
    const hostname = getHostname(url);
    if (!hostname) {
      await chrome.action.setBadgeText({ tabId, text: '' });
      return;
    }

    const { [STORAGE_KEY]: autoFillHosts = [] } = await chrome.storage.local.get(STORAGE_KEY);
    const isEnabled = Array.isArray(autoFillHosts) && autoFillHosts.includes(hostname);

    await chrome.action.setBadgeText({ tabId, text: isEnabled ? 'ON' : '' });
    if (isEnabled) {
      await chrome.action.setBadgeBackgroundColor({ tabId, color: '#28a745' });
    }
  } catch {
    // Tab may have been closed before badge update completed.
  }
}

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    await updateBadgeForTab(tabId, tab.url);
  } catch {
    // Ignore tabs that are no longer available.
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' || changeInfo.url) {
    await updateBadgeForTab(tabId, changeInfo.url || tab.url);
  }
});

chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== 'local' || !changes[STORAGE_KEY]) return;

  try {
    const tabs = await chrome.tabs.query({});
    await Promise.all(tabs.map((tab) => updateBadgeForTab(tab.id, tab.url)));
  } catch {
    // Ignore errors while refreshing badges.
  }
});
