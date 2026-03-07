import type { FastifyInstance } from 'fastify';
import { authMiddleware, requirePermission } from '@openflow/auth';
import { KnowledgeService } from '@openflow/knowledge-service';

export async function knowledgeRoutes(app: FastifyInstance) {
  const db = (app as any).db;
  const service = new KnowledgeService(db);

  app.addHook('preHandler', authMiddleware);

  // GET /knowledge
  app.get('/', {
    preHandler: [requirePermission('read', 'knowledge_articles')],
  }, async (request) => {
    const q = request.query as Record<string, string>;
    const user = (request as any).user;
    return service.list({
      tenantId: user.tenantId,
      page: q.page ? parseInt(q.page) : undefined,
      pageSize: q.pageSize ? parseInt(q.pageSize) : undefined,
      search: q.search,
      status: q.status,
      categoryId: q.categoryId,
    });
  });

  // GET /knowledge/:id
  app.get('/:id', {
    preHandler: [requirePermission('read', 'knowledge_articles')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const article = await service.getById(id, (request as any).user.tenantId);
    if (!article) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Article not found' });
    return article;
  });

  // POST /knowledge
  app.post('/', {
    preHandler: [requirePermission('create', 'knowledge_articles')],
  }, async (request) => {
    const user = (request as any).user;
    return service.create(user.tenantId, user.userId, request.body as any);
  });

  // PATCH /knowledge/:id
  app.patch('/:id', {
    preHandler: [requirePermission('update', 'knowledge_articles')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const article = await service.update(id, user.tenantId, user.userId, request.body as any);
    if (!article) return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Article not found' });
    return article;
  });

  // POST /knowledge/:id/helpful
  app.post('/:id/helpful', {
    preHandler: [requirePermission('read', 'knowledge_articles')],
  }, async (request) => {
    const { id } = request.params as { id: string };
    await service.markHelpful(id, (request as any).user.tenantId);
    return { success: true };
  });
}
