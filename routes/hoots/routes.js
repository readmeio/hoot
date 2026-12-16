const { createHoot } = require('./operations/createHoot');
const { getHoot } = require('./operations/getHoot');
const { likeHoot } = require('./operations/likeHoot');

module.exports = async function routes(fastify) {
  fastify.register(
    async instance => {
      createHoot(instance, '/');

      getHoot(instance, '/:id');
      likeHoot(instance, '/:id/like');
    },
    { prefix: '/hoot' },
  );
};
