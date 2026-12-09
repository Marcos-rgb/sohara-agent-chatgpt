export interface ChatHouse {
  id: string;
  number: number;
  firstSeen: number;
}

export interface BrowserOfficeState {
  nextNumber: number;
  chats: ChatHouse[];
  tabs: Record<string, { id: string; lastActive: number }>;
}

export const STORAGE_KEY: string;
export const IDLE_MS: number;
export function emptyOffice(): BrowserOfficeState;
export function isChatId(id: unknown): id is string;
export function chatIdFromPath(pathname: string): string | null;
export function isActiveChat(state: BrowserOfficeState, id: string, now: number): boolean;
export function updateOffice(state: BrowserOfficeState, event: { kind: string; tab?: number; id?: string }, now: number): BrowserOfficeState;
