import type { FastifyInstance } from 'fastify';
import { eq, and } from 'drizzle-orm';
import { users, userRoles, roles, permissions } from '@openflow/db';
import { hashPassword, verifyPassword, signAccessToken, signRefreshToken, verifyToken, type TokenPayload } from '@openflow/auth';
import { setSession, getSession, deleteSession } from '@openflow/cache';
import { loginSchema } from '@openflow/utils';
import { randomUUID } from 'node:crypto';

export async function authRoutes(app: FastifyInstance) {
  const db = (app as any).db;

  // POST /auth/login
  app.post('/login', {
    schema: {
      body: {
        type: 'object',
        properties: {
          email: { type: 'string' },
          password: { type: 'string' },
        },
        required: ['email', 'password'],
      },
    },
  }, async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        statusCode: 400,
        error: 'Validation Error',
        message: 'Invalid input',
        details: parsed.error.flatten(),
      });
    }

    const { email, password } = parsed.data;

    // Find user
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) {
      return reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Invalid credentials' });
    }

    // Verify password
    const valid = await verifyPassword(user.passwordHash, password);
    if (!valid) {
      return reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return reply.status(403).send({ statusCode: 403, error: 'Forbidden', message: 'Account is disabled' });
    }

    // Load roles and permissions
    const userRoleRows = await db
      .select({ roleName: roles.name })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, user.id));

    const roleNames = userRoleRows.map((r: { roleName: string }) => r.roleName);

    // Create session
    const sessionId = randomUUID();
    await setSession(sessionId, {
      userId: user.id,
      tenantId: user.tenantId,
      roles: roleNames,
    });

    // Sign tokens
    const tokenPayload: TokenPayload = {
      sub: user.id,
      tenantId: user.tenantId,
      email: user.email,
      roles: roleNames,
      sessionId,
    };

    const accessToken = await signAccessToken(tokenPayload);
    const refreshToken = await signRefreshToken({ sub: user.id, sessionId });

    // Update last login
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 minutes
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        displayName: user.displayName,
        roles: roleNames,
      },
    };
  });

  // POST /auth/refresh
  app.post('/refresh', {
    schema: {
      body: {
        type: 'object',
        properties: {
          refreshToken: { type: 'string' },
        },
        required: ['refreshToken'],
      },
    },
  }, async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string };

    try {
      const payload = await verifyToken(refreshToken);
      const session = await getSession(payload.sessionId);
      if (!session) {
        return reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Session expired' });
      }

      // Get user data for new token
      const [user] = await db.select().from(users).where(eq(users.id, payload.sub)).limit(1);
      if (!user || !user.isActive) {
        return reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'User not found or disabled' });
      }

      const newSessionId = randomUUID();
      await deleteSession(payload.sessionId);
      await setSession(newSessionId, {
        userId: user.id,
        tenantId: user.tenantId,
        roles: session.roles,
      });

      const tokenPayload: TokenPayload = {
        sub: user.id,
        tenantId: user.tenantId,
        email: user.email,
        roles: session.roles,
        sessionId: newSessionId,
      };

      const newAccessToken = await signAccessToken(tokenPayload);
      const newRefreshToken = await signRefreshToken({ sub: user.id, sessionId: newSessionId });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresIn: 900,
      };
    } catch {
      return reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Invalid refresh token' });
    }
  });

  // POST /auth/logout
  app.post('/logout', async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const payload = await verifyToken(authHeader.slice(7));
        await deleteSession(payload.sessionId);
      } catch {
        // Token might be expired, that's OK
      }
    }
    return { success: true };
  });

  // GET /auth/me
  app.get('/me', async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Missing token' });
    }

    try {
      const payload = await verifyToken(authHeader.slice(7));
      const session = await getSession(payload.sessionId);
      if (!session) {
        return reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Session expired' });
      }

      const [user] = await db.select().from(users).where(eq(users.id, payload.sub)).limit(1);
      if (!user) {
        return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'User not found' });
      }

      return {
        id: user.id,
        tenantId: user.tenantId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        roles: session.roles,
        isActive: user.isActive,
      };
    } catch {
      return reply.status(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Invalid token' });
    }
  });
}
