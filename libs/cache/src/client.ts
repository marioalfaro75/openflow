import { Redis } from 'ioredis';

let client: Redis | null = null;

export function getCache(): Redis {
  if (!client) {
    client = new Redis(process.env.VALKEY_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });
  }
  return client;
}

export async function closeCache(): Promise<void> {
  if (client) {
    await client.quit();
    client = null;
  }
}
