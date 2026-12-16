import { getTimeline } from './operations/getTimeline.js';
import { getUserTimeline } from './operations/getUserTimeline.js';

export default async function routes(fastify) {
  fastify.register(
    async instance => {
      getTimeline(instance, '/');
      getUserTimeline(instance, '/:username');
    },
    { prefix: '/timeline' },
  );
}
