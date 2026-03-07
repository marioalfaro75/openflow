import type { FastifyInstance } from 'fastify';
import { authMiddleware, requirePermission } from '@openflow/auth';
import { WorkflowService } from '@openflow/workflow-service';

export async function workflowRoutes(app: FastifyInstance) {
  const db = (app as any).db;
  const service = new WorkflowService(db);

  app.addHook('preHandler', authMiddleware);

  // GET /workflows
  app.get('/', { preHandler: [requirePermission('read', 'workflows')] }, async (request) => {
    const user = (request as any).user;
    const q = request.query as Record<string, string>;
    return service.list(user.tenantId, {
      page: q.page ? parseInt(q.page) : undefined,
      isActive: q.isActive === 'true' ? true : q.isActive === 'false' ? false : undefined,
    });
  });

  // GET /workflows/:id
  app.get('/:id', { preHandler: [requirePermission('read', 'workflows')] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const wf = await service.getById(id, (request as any).user.tenantId);
    if (!wf) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Workflow not found' });
    return wf;
  });

  // POST /workflows
  app.post('/', { preHandler: [requirePermission('create', 'workflows')] }, async (request) => {
    const user = (request as any).user;
    return service.create(user.tenantId, user.userId, request.body as any);
  });

  // PATCH /workflows/:id
  app.patch('/:id', { preHandler: [requirePermission('update', 'workflows')] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const wf = await service.update(id, user.tenantId, user.userId, request.body as any);
    if (!wf) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Workflow not found' });
    return wf;
  });

  // DELETE /workflows/:id
  app.delete('/:id', { preHandler: [requirePermission('delete', 'workflows')] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = await service.delete(id, (request as any).user.tenantId);
    if (!deleted) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Workflow not found' });
    return { success: true };
  });

  // GET /workflows/:id/executions
  app.get('/:id/executions', { preHandler: [requirePermission('read', 'workflows')] }, async (request) => {
    const { id } = request.params as { id: string };
    return service.getExecutions(id, (request as any).user.tenantId);
  });
}
