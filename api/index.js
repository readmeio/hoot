const metrics = require('../middleware/metrics');

const hootRoutes = require('./hoot');
const timelineRoutes = require('./timeline');

module.exports = async function api(fastify) {
  // Send API requests to ReadMe API Metrics. Because this hook is registered inside of the `/api`
  // plugin it only runs for API routes, not for page loads or static assets.
  fastify.addHook('preHandler', metrics);

  fastify.register(hootRoutes, { prefix: '/hoot' });
  fastify.register(timelineRoutes, { prefix: '/timeline' });
};
