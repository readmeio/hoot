import { createHoot } from './operations/createHoot.js';
import { getHoot } from './operations/getHoot.js';
import { likeHoot } from './operations/likeHoot.js';

export default async function routes(fastify) {
  fastify.register(
    async instance => {
      createHoot(instance, '/');

      getHoot(instance, '/:id');
      likeHoot(instance, '/:id/like');
    },
    { prefix: '/hoot' },
  );
}
