import { verifyToken, type TokenPayload } from './jwt.js';
import { type AuthContext } from './rbac.js';

export interface AuthenticatedRequest {
  user: AuthContext;
  token: TokenPayload;
}

// Generic middleware function — to be registered as a Fastify preHandler
// The actual Fastify types will be provided by the API server
export async function authMiddleware(request: any, reply: any): Promise<void> {
  const authHeader = request.headers?.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Missing or invalid authorization header' });
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = await verifyToken(token);

    // Hydrate user context — permissions will be loaded from cache/DB by the API server
    request.user = {
      userId: payload.sub,
      tenantId: payload.tenantId,
      email: payload.email,
      roles: payload.roles,
      permissions: [], // Will be populated by a separate hook
    } satisfies AuthContext;
    request.token = payload;
  } catch {
    reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Invalid or expired token' });
  }
}

export function requirePermission(action: string, resource: string) {
  return async (request: any, reply: any): Promise<void> => {
    const user = request.user as AuthContext | undefined;
    if (!user) {
      reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Not authenticated' });
      return;
    }

    // Lazily load permissions from DB if not yet populated
    if (user.permissions.length === 0 && user.roles.length > 0 && request.server?.loadPermissions) {
      user.permissions = await request.server.loadPermissions(user.roles);
    }

    const { can } = await import('./rbac.js');
    if (!can(user, action, resource)) {
      reply.status(403).send({ statusCode: 403, error: 'Forbidden', message: `Missing permission: ${action} on ${resource}` });
    }
  };
}
