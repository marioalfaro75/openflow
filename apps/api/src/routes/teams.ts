import type { FastifyInstance } from 'fastify';
import { teams, teamMembers } from '@openflow/db';
import { authMiddleware, requirePermission } from '@openflow/auth';
import { RecordService } from '@openflow/record-service';
import { eq, and } from 'drizzle-orm';

export async function teamRoutes(app: FastifyInstance) {
  const db = (app as any).db;
  const teamService = new RecordService(db, teams, {
    tenantScoped: true,
    searchColumns: ['name'],
  });

  app.addHook('preHandler', authMiddleware);

  // GET /teams
  app.get('/', {
    preHandler: [requirePermission('read', 'teams')],
  }, async (request) => {
    const query = request.query as Record<string, string>;
    const user = (request as any).user;
    return teamService.list({
      tenantId: user.tenantId,
      page: query.page ? parseInt(query.page) : undefined,
      pageSize: query.pageSize ? parseInt(query.pageSize) : undefined,
      search: query.search,
    });
  });

  // GET /teams/:id
  app.get('/:id', {
    preHandler: [requirePermission('read', 'teams')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const record = await teamService.getById(id, user.tenantId);
    if (!record) {
      return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Team not found' });
    }
    return record;
  });

  // POST /teams
  app.post('/', {
    preHandler: [requirePermission('create', 'teams')],
  }, async (request) => {
    const user = (request as any).user;
    const body = request.body as Record<string, unknown>;
    return teamService.create({
      ...body,
      tenantId: user.tenantId,
    } as any);
  });

  // PATCH /teams/:id
  app.patch('/:id', {
    preHandler: [requirePermission('update', 'teams')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const body = request.body as Record<string, unknown>;
    delete body.id;
    delete body.tenantId;

    const record = await teamService.update(id, body as any, user.tenantId);
    if (!record) {
      return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Team not found' });
    }
    return record;
  });

  // DELETE /teams/:id
  app.delete('/:id', {
    preHandler: [requirePermission('delete', 'teams')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const deleted = await teamService.delete(id, user.tenantId);
    if (!deleted) {
      return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Team not found' });
    }
    return { success: true };
  });
}
