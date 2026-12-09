import { chatIdFromPath } from './presence.js';
import { confirmedRemoval } from './removal.js';

const CONFIRM_DELETE = /^(delete|excluir|apagar|eliminar)(?: (?:chat|conversation|conversa))?$/i;
const DELETE_DIALOG = /(?:delete (?:chat|conversation)|(?:excluir|apagar|eliminar) (?:a )?(?:conversa|chat))/i;
const OPTIONS = /(?:conversation options|chat options|more options|opções (?:da conversa|do chat)|mais opções)/i;
const SEND_INTERVAL = 5000;
let observedChat = null;
let menuTarget = null;
let pendingDeletion = null;
let lastActivity = 0;

function send(kind, id) {
  void chrome.runtime.sendMessage({ kind, id }).catch(() => {});
}

function currentChat() {
  return chatIdFromPath(window.location.pathname);
}

function idForLink(link) {
  if (!link) return null;
  try {
    const url = new URL(link.getAttribute('href'), window.location.origin);
    return url.origin === window.location.origin ? chatIdFromPath(url.pathname) : null;
  } catch {
    return null;
  }
}

function sidebarLink(id) {
  for (const link of document.querySelectorAll('nav a[href], aside a[href]')) {
    if (idForLink(link) === id) return link;
  }
  return null;
}

function chatForOptions(button) {
  for (let node = button.parentElement, depth = 0; node && depth < 5; node = node.parentElement, depth++) {
    if (node.matches('nav,aside,main,body')) break;
    const ids = new Set([...node.querySelectorAll('a[href]')].map(idForLink).filter(Boolean));
    if (ids.size === 1) return [...ids][0];
    if (ids.size > 1) break;
  }
  return null;
}

function onControls(event) {
  const button = event.target instanceof Element ? event.target.closest('button,[role="menuitem"]') : null;
  if (!event.isTrusted || !button) return;
  const testId = button.getAttribute('data-testid') ?? '';
  if (testId === 'conversation-header-menu-trigger' || (testId.startsWith('history-item-') && testId.endsWith('-options')) ||
      OPTIONS.test(button.getAttribute('aria-label') ?? '')) {
    const headerMenu = testId === 'conversation-header-menu-trigger';
    menuTarget = { id: chatForOptions(button) ?? (headerMenu ? currentChat() : null), at: Date.now() };
    return;
  }
  const dialog = button.closest('[role="dialog"],[role="alertdialog"],dialog');
  if (!dialog || !CONFIRM_DELETE.test((button.textContent ?? '').trim())) return;
  const heading = dialog.querySelector('[role="heading"],h1,h2,h3');
  if (!DELETE_DIALOG.test(heading?.textContent ?? dialog.getAttribute('aria-label') ?? '')) return;
  const target = menuTarget && Date.now() - menuTarget.at < 30_000 ? menuTarget.id : null;
  menuTarget = null;
  if (!target) return;
  const link = sidebarLink(target);
  pendingDeletion = { id: target, wasCurrent: currentChat() === target, list: link?.closest('nav,aside'), dialog, at: Date.now() };
}

function sync() {
  const id = currentChat();
  const pending = pendingDeletion;
  if (pending && Date.now() - pending.at > 12_000) pendingDeletion = null;
  else if (pending && confirmedRemoval({
    dialogOpen: pending.dialog.isConnected,
    sidebarPresent: Boolean(pending.list?.isConnected),
    hasLink: Boolean(sidebarLink(pending.id)),
    currentId: id,
    wasCurrent: pending.wasCurrent,
    targetId: pending.id,
  })) {
    send('delete', pending.id);
    pendingDeletion = null;
  }
  if (id === observedChat) return;
  observedChat = id;
  lastActivity = Date.now();
  send(id ? 'open' : 'leave', id);
}

function activity(event) {
  if (!event.isTrusted || document.visibilityState !== 'visible' || !currentChat()) return;
  sync();
  if (Date.now() - lastActivity < SEND_INTERVAL) return;
  lastActivity = Date.now();
  send('activity', observedChat);
}

document.addEventListener('click', onControls, true);
document.addEventListener('pointerdown', activity, true);
document.addEventListener('keydown', activity, true);
window.addEventListener('focus', activity);
window.addEventListener('popstate', sync);
window.addEventListener('pagehide', () => {
  if (observedChat) send('leave', null);
  observedChat = null;
});
window.addEventListener('pageshow', sync);
setInterval(sync, 700);
sync();
