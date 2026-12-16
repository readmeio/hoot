import metrics from '../middleware/metrics.js';

import hootRoutes from './hoots/routes.js';
import timelineRoutes from './timeline/routes.js';

/**
 * Attach every API route to Fastify. Each resource has a `routes.js` file that registers the
 * operations in its `operations/` directory, with one file per route. When adding a new resource,
 * register its `routes.js` here.
 */
export default async function attachRoutes(fastify) {
  // Send API requests to ReadMe API Metrics. Because this hook is registered inside of the `/api`
  // plugin it only runs for API routes, not for page loads or static assets.
  fastify.addHook('preHandler', metrics);

  fastify.register(hootRoutes);
  fastify.register(timelineRoutes);
}
