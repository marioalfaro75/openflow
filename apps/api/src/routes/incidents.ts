import type { FastifyInstance } from 'fastify';
import { authMiddleware, requirePermission } from '@openflow/auth';
import { IncidentService } from '@openflow/incident-service';
import type { WorkItemState } from '@openflow/constants';

export async function incidentRoutes(app: FastifyInstance) {
  const db = (app as any).db;
  const service = new IncidentService(db);

  app.addHook('preHandler', authMiddleware);

  // GET /incidents
  app.get('/', {
    preHandler: [requirePermission('read', 'work_items')],
  }, async (request) => {
    const query = request.query as Record<string, string>;
    const user = (request as any).user;
    return service.list({
      tenantId: user.tenantId,
      page: query.page ? parseInt(query.page) : undefined,
      pageSize: query.pageSize ? parseInt(query.pageSize) : undefined,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder as 'asc' | 'desc' | undefined,
      search: query.search,
      state: query.state,
      priority: query.priority,
      assigneeId: query.assigneeId,
    });
  });

  // GET /incidents/:id
  app.get('/:id', {
    preHandler: [requirePermission('read', 'work_items')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const incident = await service.getById(id, user.tenantId);
    if (!incident) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Incident not found' });
    return incident;
  });

  // POST /incidents
  app.post('/', {
    preHandler: [requirePermission('create', 'work_items')],
  }, async (request) => {
    const user = (request as any).user;
    const body = request.body as Record<string, unknown>;
    return service.create({
      tenantId: user.tenantId,
      reporterId: user.userId,
      title: body.title as string,
      description: body.description as string | undefined,
      urgency: body.urgency as any,
      impact: body.impact as any,
      categoryId: body.categoryId as string | undefined,
      assigneeId: body.assigneeId as string | undefined,
      assignmentGroupId: body.assignmentGroupId as string | undefined,
      configurationItemId: body.configurationItemId as string | undefined,
      majorIncident: body.majorIncident as boolean | undefined,
    });
  });

  // PATCH /incidents/:id
  app.patch('/:id', {
    preHandler: [requirePermission('update', 'work_items')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const body = request.body as Record<string, unknown>;
    const result = await service.update(id, user.tenantId, user.userId, body as any);
    if (!result) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Incident not found' });
    return result;
  });

  // POST /incidents/:id/transition
  app.post('/:id/transition', {
    preHandler: [requirePermission('update', 'work_items')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const { state, resolutionNotes } = request.body as { state: WorkItemState; resolutionNotes?: string };
    try {
      const result = await service.transition(id, user.tenantId, user.userId, state, resolutionNotes);
      if (!result) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Incident not found' });
      return result;
    } catch (err: any) {
      return reply.status(400).send({ statusCode: 400, error: 'Bad Request', message: err.message });
    }
  });

  // GET /incidents/:id/comments
  app.get('/:id/comments', {
    preHandler: [requirePermission('read', 'work_items')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const comments = await service.getComments(id, user.tenantId);
    if (!comments) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Incident not found' });
    return comments;
  });

  // POST /incidents/:id/comments
  app.post('/:id/comments', {
    preHandler: [requirePermission('update', 'work_items')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const { body: commentBody, isInternal } = request.body as { body: string; isInternal?: boolean };
    const comment = await service.addComment(id, user.tenantId, user.userId, commentBody, isInternal);
    if (!comment) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Incident not found' });
    return comment;
  });

  // GET /incidents/:id/audit
  app.get('/:id/audit', {
    preHandler: [requirePermission('read', 'work_items')],
  }, async (request) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    return service.getAuditLog(id, user.tenantId);
  });
}
