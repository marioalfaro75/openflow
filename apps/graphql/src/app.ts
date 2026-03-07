import Fastify from 'fastify';
import cors from '@fastify/cors';
import mercurius from 'mercurius';
import { createDb } from '@openflow/db';
import { schema } from './schema/index.js';
import { buildContext } from './context.js';

export async function buildApp() {
  const app = Fastify({ logger: false });

  await app.register(cors, { origin: true, credentials: true });

  const db = createDb();
  app.decorate('db', db);

  const { resolvers } = await import('./resolvers/index.js');

  await app.register(mercurius, {
    schema,
    resolvers: resolvers as any,
    context: (request) => buildContext(request, db),
    graphiql: true,
  });

  return app;
}
