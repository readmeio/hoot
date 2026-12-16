const { getTimeline } = require('./operations/getTimeline');
const { getUserTimeline } = require('./operations/getUserTimeline');

module.exports = async function routes(fastify) {
  fastify.register(
    async instance => {
      getTimeline(instance, '/');
      getUserTimeline(instance, '/:username');
    },
    { prefix: '/timeline' },
  );
};
