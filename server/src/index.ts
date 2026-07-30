import Fastify from 'fastify';
import cors from '@fastify/cors';
import { applicationRoutes } from './routes/applications.js';

const app = Fastify({ logger: true });

// Open CORS for now — Phase 2 tightens this alongside auth.
await app.register(cors, { origin: true });

app.get('/api/health', async () => ({ status: 'ok' }));

await app.register(applicationRoutes);

const port = Number(process.env.PORT ?? 3001);
app.listen({ port, host: '0.0.0.0' }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
});
