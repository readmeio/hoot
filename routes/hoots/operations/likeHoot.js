const { httpError } = require('../../../lib/utils');
const { ErrorResponse, HootPathParams, LikeHootRequest, SmolHoot } = require('../../../lib/types');
const { loadHootIntoContext } = require('../context');

function likeHoot(fastify, path) {
  fastify.post(path, {
    schema: {
      summary: 'Like a hoot',
      description: 'Add a like to a hoot',
      tags: ['Hoots'],
      params: HootPathParams,
      body: LikeHootRequest,
      response: {
        200: SmolHoot.describe('successfully liked (or unliked) hoot'),
        404: ErrorResponse.describe('hoot not found'),
        500: ErrorResponse.describe('server error'),
      },
    },
    preHandler: [loadHootIntoContext],
    handler: async function likeHootHandler(req) {
      const hoot = req.requestContext.get('resource');
      if (!hoot) {
        throw httpError(404, 'Unable to locate that specified hoot id!');
      }

      const previouslyLiked = hoot.likes.includes(req.user);
      hoot.likes = hoot.likes.filter(like => like !== req.user);

      const liked = req.body?.liked;
      if (liked || (liked === undefined && !previouslyLiked)) {
        hoot.likes.push(req.user);
      }

      try {
        await hoot.save();
      } catch (err) {
        throw httpError(500, err.message);
      }

      return hoot.toJSON();
    },
  });
}

module.exports = { likeHoot };
