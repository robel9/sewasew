import "server-only";
// Recent assistant conversations for review in admin. In-memory for staging;
// move to the database with the commerce engine.
export interface ChatLog { at: string; lang: string; source: string; question: string; answer: string }
const g = globalThis as unknown as { __chat?: ChatLog[] };
const logs = (g.__chat ??= []);
export function logChat(l: ChatLog) { logs.unshift(l); if (logs.length > 200) logs.length = 200; }
export const chatLogs = () => logs;
