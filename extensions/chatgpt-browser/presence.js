export const STORAGE_KEY = 'soharaBrowserOffice';
export const IDLE_MS = 60_000;
export const emptyOffice = () => ({ nextNumber: 1, chats: [], tabs: {} });

export function isChatId(id) {
  return typeof id === 'string' && /^[a-zA-Z0-9-]{8,80}$/.test(id);
}

export function chatIdFromPath(pathname) {
  const id = /^\/(?:g\/[^/]+\/)?c\/([a-zA-Z0-9-]+)\/?$/.exec(pathname)?.[1];
  return isChatId(id) ? id : null;
}

export function updateOffice(previous, event, now) {
  if (event.kind === 'reset-presence') return { ...previous, tabs: {} };
  const tabs = { ...previous.tabs };
  const key = String(event.tab);
  if (event.kind === 'leave' || event.kind === 'close') {
    if (!tabs[key]) return previous;
    delete tabs[key];
    return { ...previous, tabs };
  }
  if (!isChatId(event.id)) return previous;
  const saved = previous.chats.find((chat) => chat.id === event.id);
  if (event.kind === 'delete') {
    if (!saved) return previous;
    for (const tab of Object.keys(tabs)) {
      if (tabs[tab].id === event.id) delete tabs[tab];
    }
    return { ...previous, tabs, chats: previous.chats.filter((chat) => chat.id !== event.id) };
  }
  if (event.kind !== 'open' && (event.kind !== 'activity' || !saved)) return previous;
  const chat = saved ?? { id: event.id, number: previous.nextNumber, firstSeen: now };
  tabs[key] = { id: event.id, lastActive: now };
  return {
    tabs,
    chats: saved ? previous.chats : [...previous.chats, chat],
    nextNumber: saved ? previous.nextNumber : previous.nextNumber + 1,
  };
}

export function isActiveChat(state, id, now) {
  return Object.values(state.tabs).some((tab) => tab.id === id && now - tab.lastActive < IDLE_MS);
}
