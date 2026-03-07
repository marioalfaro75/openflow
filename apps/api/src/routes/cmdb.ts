import type { FastifyInstance } from 'fastify';
import { authMiddleware, requirePermission } from '@openflow/auth';
import { CMDBService } from '@openflow/cmdb-service';

export async function cmdbRoutes(app: FastifyInstance) {
  const db = (app as any).db;
  const service = new CMDBService(db);

  app.addHook('preHandler', authMiddleware);

  // GET /cmdb
  app.get('/', {
    preHandler: [requirePermission('read', 'configuration_items')],
  }, async (request) => {
    const q = request.query as Record<string, string>;
    const user = (request as any).user;
    return service.list({
      tenantId: user.tenantId,
      page: q.page ? parseInt(q.page) : undefined,
      pageSize: q.pageSize ? parseInt(q.pageSize) : undefined,
      search: q.search,
      className: q.className,
      status: q.status,
    });
  });

  // GET /cmdb/:id
  app.get('/:id', {
    preHandler: [requirePermission('read', 'configuration_items')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const ci = await service.getById(id, (request as any).user.tenantId);
    if (!ci) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'CI not found' });
    return ci;
  });

  // POST /cmdb
  app.post('/', {
    preHandler: [requirePermission('create', 'configuration_items')],
  }, async (request) => {
    const user = (request as any).user;
    return service.create(user.tenantId, user.userId, request.body as any);
  });

  // PATCH /cmdb/:id
  app.patch('/:id', {
    preHandler: [requirePermission('update', 'configuration_items')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const ci = await service.update(id, user.tenantId, user.userId, request.body as any);
    if (!ci) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'CI not found' });
    return ci;
  });

  // DELETE /cmdb/:id
  app.delete('/:id', {
    preHandler: [requirePermission('delete', 'configuration_items')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = await service.delete(id, (request as any).user.tenantId);
    if (!deleted) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'CI not found' });
    return { success: true };
  });

  // GET /cmdb/:id/relationships
  app.get('/:id/relationships', {
    preHandler: [requirePermission('read', 'configuration_items')],
  }, async (request) => {
    const { id } = request.params as { id: string };
    return service.getRelationships(id, (request as any).user.tenantId);
  });

  // POST /cmdb/:id/relationships
  app.post('/:id/relationships', {
    preHandler: [requirePermission('update', 'configuration_items')],
  }, async (request) => {
    const { id } = request.params as { id: string };
    const { targetId, type } = request.body as { targetId: string; type: string };
    return service.addRelationship((request as any).user.tenantId, id, targetId, type);
  });
}
