import { describe, expect, it } from 'vitest';
import { chatIdFromPath, emptyOffice, IDLE_MS, isActiveChat, updateOffice } from '../extensions/chatgpt-browser/presence.js';
import { confirmedRemoval } from '../extensions/chatgpt-browser/removal.js';

const chatA = '12345678-abcd';
const chatB = '87654321-abcd';

describe('ChatGPT browser office', () => {
  it('creates a single numbered house from a saved chat path and reuses it across tabs', () => {
    expect(chatIdFromPath('/')).toBeNull();
    expect(chatIdFromPath('/c/invalid')).toBeNull();
    expect(chatIdFromPath(`/c/${chatA}`)).toBe(chatA);
    expect(chatIdFromPath(`/g/project/c/${chatB}`)).toBe(chatB);
    let office = updateOffice(emptyOffice(), { kind: 'open', tab: 1, id: chatA }, 10);
    office = updateOffice(office, { kind: 'open', tab: 2, id: chatA }, 20);
    expect(office.chats).toEqual([{ id: chatA, number: 1, firstSeen: 10 }]);
    expect(isActiveChat(office, chatA, 20 + IDLE_MS - 1)).toBe(true);
    expect(isActiveChat(office, chatA, 20 + IDLE_MS)).toBe(false);
  });

  it('returns a character home on navigation, tab close or restart', () => {
    let office = updateOffice(emptyOffice(), { kind: 'open', tab: 1, id: chatA }, 10);
    office = updateOffice(office, { kind: 'open', tab: 1, id: chatB }, 20);
    expect(isActiveChat(office, chatA, 20)).toBe(false);
    office = updateOffice(office, { kind: 'close', tab: 1 }, 30);
    expect(isActiveChat(office, chatB, 30)).toBe(false);
    expect(office.chats).toHaveLength(2);
    office = updateOffice(office, { kind: 'open', tab: 1, id: chatA }, 40);
    office = updateOffice(office, { kind: 'reset-presence' }, 50);
    expect(office.chats).toHaveLength(2);
    expect(office.tabs).toEqual({});
  });

  it('removes a deleted house and ignores late activity from that tab', () => {
    let office = updateOffice(emptyOffice(), { kind: 'open', tab: 1, id: chatA }, 10);
    office = updateOffice(office, { kind: 'delete', id: chatA }, 20);
    expect(office.chats).toEqual([]);
    expect(office.tabs).toEqual({});
    expect(updateOffice(office, { kind: 'activity', tab: 1, id: chatA }, 25)).toBe(office);
    expect(updateOffice(office, { kind: 'open', tab: 2, id: chatB }, 30).chats[0].number).toBe(2);
  });

  it('requires the delete dialog to close and the tracked history link to disappear', () => {
    const result = { dialogOpen: false, sidebarPresent: true, hasLink: false, wasCurrent: true, currentId: null, targetId: chatA };
    expect(confirmedRemoval(result)).toBe(true);
    expect(confirmedRemoval({ ...result, currentId: chatA })).toBe(false);
    expect(confirmedRemoval({ ...result, dialogOpen: true })).toBe(false);
    expect(confirmedRemoval({ ...result, sidebarPresent: false })).toBe(false);
    expect(confirmedRemoval({ ...result, hasLink: true })).toBe(false);
    expect(confirmedRemoval({ ...result, wasCurrent: false, currentId: chatB })).toBe(true);
  });
});
