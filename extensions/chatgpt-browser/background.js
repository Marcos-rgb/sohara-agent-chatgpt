import { emptyOffice, isChatId, STORAGE_KEY, updateOffice } from './presence.js';

let writes = Promise.resolve();

function record(event) {
  const operation = writes.catch(() => {}).then(async () => {
    const stored = await chrome.storage.local.get(STORAGE_KEY);
    const previous = stored[STORAGE_KEY] ?? emptyOffice();
    const next = updateOffice(previous, event, Date.now());
    if (next !== previous) await chrome.storage.local.set({ [STORAGE_KEY]: next });
  });
  writes = operation;
  return operation;
}

chrome.runtime.onStartup.addListener(() => { void record({ kind: 'reset-presence' }); });
chrome.tabs.onRemoved.addListener((tab) => { void record({ kind: 'close', tab }); });
chrome.action.onClicked.addListener(() => { void chrome.tabs.create({ url: chrome.runtime.getURL('browser-office.html') }); });

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message !== 'object') return false;
  const fromChatGPT = sender.origin === 'https://chatgpt.com' && Number.isInteger(sender.tab?.id);
  const fromOffice = sender.url === chrome.runtime.getURL('browser-office.html');
  const kind = message.kind;
  if (fromOffice && kind === 'forget' && isChatId(message.id)) {
    record({ kind: 'delete', id: message.id }).then(() => sendResponse(true), () => sendResponse(false));
    return true;
  }
  if (!fromChatGPT || !['open', 'activity', 'leave', 'delete'].includes(kind) ||
      (kind !== 'leave' && !isChatId(message.id))) return false;
  record({ kind, id: message.id, tab: sender.tab.id }).then(() => sendResponse(true), () => sendResponse(false));
  return true;
});
