import type { FastifyRequest } from 'fastify';
import type { MercuriusContext } from 'mercurius';
import { verifyToken } from '@openflow/auth';

export interface GQLContext extends MercuriusContext {
  db: any;
  user: { id: string; email: string; tenantId: string; roles: string[] } | null;
}

export async function buildContext(request: FastifyRequest, db: any): Promise<{ db: any; user: GQLContext['user'] }> {
  const auth = request.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return { db, user: null };
  }

  try {
    const token = auth.slice(7);
    const payload = await verifyToken(token);
    return {
      db,
      user: {
        id: payload.sub as string,
        email: payload.email as string,
        tenantId: payload.tenantId as string,
        roles: (payload.roles as string[]) || [],
      },
    };
  } catch {
    return { db, user: null };
  }
}
