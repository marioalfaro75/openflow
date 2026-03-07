import { getCache } from './client.js';

const SESSION_PREFIX = 'session:';
const DEFAULT_TTL = 86400; // 24 hours

export interface SessionData {
  userId: string;
  tenantId: string;
  roles: string[];
  refreshToken?: string;
}

export async function setSession(sessionId: string, data: SessionData, ttl = DEFAULT_TTL): Promise<void> {
  const cache = getCache();
  await cache.set(`${SESSION_PREFIX}${sessionId}`, JSON.stringify(data), 'EX', ttl);
}

export async function getSession(sessionId: string): Promise<SessionData | null> {
  const cache = getCache();
  const raw = await cache.get(`${SESSION_PREFIX}${sessionId}`);
  return raw ? JSON.parse(raw) as SessionData : null;
}

export async function deleteSession(sessionId: string): Promise<void> {
  const cache = getCache();
  await cache.del(`${SESSION_PREFIX}${sessionId}`);
}

export async function rotateSession(oldId: string, newId: string, ttl = DEFAULT_TTL): Promise<SessionData | null> {
  const data = await getSession(oldId);
  if (!data) return null;
  await deleteSession(oldId);
  await setSession(newId, data, ttl);
  return data;
}
