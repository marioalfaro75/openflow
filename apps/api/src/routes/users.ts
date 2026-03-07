import type { FastifyInstance } from 'fastify';
import { users, userRoles } from '@openflow/db';
import { authMiddleware, requirePermission, hashPassword } from '@openflow/auth';
import { RecordService } from '@openflow/record-service';

export async function userRoutes(app: FastifyInstance) {
  const db = (app as any).db;
  const userService = new RecordService(db, users, {
    tenantScoped: true,
    searchColumns: ['email', 'firstName', 'lastName', 'displayName'],
  });

  // All user routes require authentication
  app.addHook('preHandler', authMiddleware);

  // GET /users
  app.get('/', {
    preHandler: [requirePermission('read', 'users')],
  }, async (request) => {
    const query = request.query as Record<string, string>;
    const user = (request as any).user;
    const result = await userService.list({
      tenantId: user.tenantId,
      page: query.page ? parseInt(query.page) : undefined,
      pageSize: query.pageSize ? parseInt(query.pageSize) : undefined,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder as 'asc' | 'desc' | undefined,
      search: query.search,
    });
    return {
      ...result,
      data: result.data.map(({ passwordHash, ...safe }: any) => safe),
    };
  });

  // POST /users
  app.post('/', {
    preHandler: [requirePermission('create', 'users')],
  }, async (request, reply) => {
    const user = (request as any).user;
    const body = request.body as Record<string, unknown>;

    const email = body.email as string;
    const password = body.password as string;
    const firstName = body.firstName as string;
    const lastName = body.lastName as string;
    const displayName = (body.displayName as string) || `${firstName} ${lastName}`;
    const roleIds = body.roleIds as string[] | undefined;

    if (!email || !password || !firstName || !lastName) {
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message: 'email, password, firstName, and lastName are required',
      });
    }

    const passwordHash = await hashPassword(password);
    const record = await userService.create({
      tenantId: user.tenantId,
      email,
      passwordHash,
      firstName,
      lastName,
      displayName,
    } as any);

    // Assign roles if provided
    if (roleIds && roleIds.length > 0) {
      const db = (app as any).db;
      await db.insert(userRoles).values(
        roleIds.map((roleId: string) => ({ userId: record.id, roleId })),
      );
    }

    const { passwordHash: _, ...safe } = record;
    return reply.status(201).send(safe);
  });

  // GET /users/:id
  app.get('/:id', {
    preHandler: [requirePermission('read', 'users')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const record = await userService.getById(id, user.tenantId);
    if (!record) {
      return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'User not found' });
    }
    // Strip password hash from response
    const { passwordHash, ...safe } = record;
    return safe;
  });

  // PATCH /users/:id
  app.patch('/:id', {
    preHandler: [requirePermission('update', 'users')],
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;
    const body = request.body as Record<string, unknown>;

    // Don't allow updating password through this endpoint
    delete body.passwordHash;
    delete body.password;
    delete body.id;
    delete body.tenantId;

    const record = await userService.update(id, body as any, user.tenantId);
    if (!record) {
      return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'User not found' });
    }
    const { passwordHash, ...safe } = record;
    return safe;
  });
}
