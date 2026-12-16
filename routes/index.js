const metrics = require('../middleware/metrics');

const hootRoutes = require('./hoots/routes');
const timelineRoutes = require('./timeline/routes');

/**
 * Attach every API route to Fastify. Each resource has a `routes.js` file that registers the
 * operations in its `operations/` directory, with one file per route. When adding a new resource,
 * register its `routes.js` here.
 */
module.exports = async function attachRoutes(fastify) {
  // Send API requests to ReadMe API Metrics. Because this hook is registered inside of the `/api`
  // plugin it only runs for API routes, not for page loads or static assets.
  fastify.addHook('preHandler', metrics);

  fastify.register(hootRoutes);
  fastify.register(timelineRoutes);
};
