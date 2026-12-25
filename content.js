(() => {
  if (globalThis.__randomRadioFillerLoaded) {
    return;
  }
  globalThis.__randomRadioFillerLoaded = true;

  const STORAGE_KEY = 'autoFillHosts';
  let observer = null;
  let debounceTimer = null;
  let autoFillActive = false;

  /**
   * Collect enabled radio buttons grouped by owning form and name.
   * Using nested Maps avoids prototype-key collisions and keeps separate forms isolated.
   */
  function getRadioGroups() {
    const scopeMap = new Map();
    const radios = document.querySelectorAll('input[type="radio"]:not(:disabled)');

    for (const radio of radios) {
      if (!radio.name) continue;
      const scope = radio.form || document;
      if (!scopeMap.has(scope)) {
        scopeMap.set(scope, new Map());
      }
      const groupsByName = scopeMap.get(scope);
      if (!groupsByName.has(radio.name)) {
        groupsByName.set(radio.name, []);
      }
      groupsByName.get(radio.name).push(radio);
    }

    const groups = [];
    for (const groupsByName of scopeMap.values()) {
      for (const group of groupsByName.values()) {
        groups.push(group);
      }
    }
    return groups;
  }

  function selectRadio(radio) {
    if (!radio.checked) {
      radio.click();
    } else {
      radio.dispatchEvent(new Event('input', { bubbles: true }));
      radio.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function fillRadioGroups({ onlyUnchecked = false } = {}) {
    const groups = getRadioGroups();
    let filledCount = 0;
    let skippedCount = 0;

    for (const group of groups) {
      if (group.length === 0) continue;
      if (onlyUnchecked && group.some((radio) => radio.checked)) {
        skippedCount++;
        continue;
      }

      const randomIndex = Math.floor(Math.random() * group.length);
      selectRadio(group[randomIndex]);
      filledCount++;
    }

    return {
      filledCount,
      skippedCount,
      totalGroups: groups.length
    };
  }

  function hasAddedRadioInputs(mutations) {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches?.('input[type="radio"]')) return true;
        if (node.querySelector?.('input[type="radio"]')) return true;
      }
    }
    return false;
  }

  function startObserver() {
    if (observer || !document.documentElement) return;

    observer = new MutationObserver((mutations) => {
      if (!autoFillActive) return;
      if (!hasAddedRadioInputs(mutations)) return;

      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (autoFillActive) {
          fillRadioGroups({ onlyUnchecked: true });
        }
      }, 300);
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function stopObserver() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  async function isAutoFillEnabledForHost() {
    if (!location.hostname) return false;
    try {
      const { [STORAGE_KEY]: autoFillHosts = [] } = await chrome.storage.local.get(STORAGE_KEY);
      return Array.isArray(autoFillHosts) && autoFillHosts.includes(location.hostname);
    } catch {
      return false;
    }
  }

  async function syncAutoFillState({ runNow = false } = {}) {
    autoFillActive = await isAutoFillEnabledForHost();
    if (autoFillActive) {
      startObserver();
      if (runNow) {
        fillRadioGroups({ onlyUnchecked: true });
      }
    } else {
      stopObserver();
    }
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'RRF_FILL_NOW') {
      const result = fillRadioGroups({ onlyUnchecked: false });
      sendResponse({ ok: true, ...result });
      return false;
    }
    return false;
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes[STORAGE_KEY]) {
      syncAutoFillState({ runNow: true });
    }
  });

  syncAutoFillState({ runNow: true });
})();
