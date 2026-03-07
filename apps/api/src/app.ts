import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import sensible from '@fastify/sensible';
import { createDb, roles, permissions } from '@openflow/db';
import { inArray } from 'drizzle-orm';
import { createLogger } from '@openflow/telemetry';
import { authRoutes } from './routes/auth.js';
import { userRoutes } from './routes/users.js';
import { teamRoutes } from './routes/teams.js';
import { incidentRoutes } from './routes/incidents.js';
import { healthRoutes } from './routes/health.js';
import { cmdbRoutes } from './routes/cmdb.js';
import { knowledgeRoutes } from './routes/knowledge.js';
import { notificationRoutes } from './routes/notifications.js';
import { workflowRoutes } from './routes/workflows.js';
import { reportRoutes } from './routes/reports.js';

export async function buildApp() {
  const logger = createLogger('api');

  const app = Fastify({
    logger: false, // We use our own pino logger
  });

  // Plugins
  await app.register(cors, { origin: true, credentials: true });
  await app.register(sensible);

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'OpenFlow API',
        description: 'Enterprise Service Management API',
        version: '0.1.0',
      },
      servers: [{ url: '/api/v1' }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/api/v1/docs',
  });

  // Database
  const db = createDb();

  // Decorate with db
  app.decorate('db', db);

  // Permission loader for auth middleware
  app.decorate('loadPermissions', async (roleNames: string[]) => {
    const roleRows = await db
      .select({ id: roles.id })
      .from(roles)
      .where(inArray(roles.name, roleNames));
    if (roleRows.length === 0) return [];
    const roleIds = roleRows.map((r: { id: string }) => r.id);
    return db
      .select({ resource: permissions.resource, action: permissions.action })
      .from(permissions)
      .where(inArray(permissions.roleId, roleIds));
  });

  // Routes
  await app.register(healthRoutes, { prefix: '/api/v1' });
  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(userRoutes, { prefix: '/api/v1/users' });
  await app.register(teamRoutes, { prefix: '/api/v1/teams' });
  await app.register(incidentRoutes, { prefix: '/api/v1/incidents' });
  await app.register(cmdbRoutes, { prefix: '/api/v1/cmdb' });
  await app.register(knowledgeRoutes, { prefix: '/api/v1/knowledge' });
  await app.register(notificationRoutes, { prefix: '/api/v1/notifications' });
  await app.register(workflowRoutes, { prefix: '/api/v1/workflows' });
  await app.register(reportRoutes, { prefix: '/api/v1/reports' });

  // Error handler
  app.setErrorHandler((error: Error & { statusCode?: number }, request, reply) => {
    logger.error(error, 'Request error');
    const statusCode = error.statusCode || 500;
    reply.status(statusCode).send({
      statusCode,
      error: error.name || 'Internal Server Error',
      message: error.message,
    });
  });

  return app;
}
