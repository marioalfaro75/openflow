import type { FastifyInstance } from 'fastify';
import { authMiddleware } from '@openflow/auth';
import { NotificationService } from '@openflow/notification-service';

export async function notificationRoutes(app: FastifyInstance) {
  const db = (app as any).db;
  const service = new NotificationService(db);

  app.addHook('preHandler', authMiddleware);

  // GET /notifications
  app.get('/', async (request) => {
    const user = (request as any).user;
    const q = request.query as Record<string, string>;
    return service.list(user.userId, user.tenantId, {
      unreadOnly: q.unreadOnly === 'true',
      page: q.page ? parseInt(q.page) : undefined,
      pageSize: q.pageSize ? parseInt(q.pageSize) : undefined,
    });
  });

  // GET /notifications/unread-count
  app.get('/unread-count', async (request) => {
    const user = (request as any).user;
    const count = await service.getUnreadCount(user.userId, user.tenantId);
    return { count };
  });

  // POST /notifications/:id/read
  app.post('/:id/read', async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const notif = await service.markAsRead(id, user.userId);
    if (!notif)
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Notification not found',
      });
    return notif;
  });

  // POST /notifications/read-all
  app.post('/read-all', async (request) => {
    const user = (request as any).user;
    await service.markAllAsRead(user.userId, user.tenantId);
    return { success: true };
  });
}
