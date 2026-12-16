import { ErrorResponse, HootPathParams, LikeHootRequest, SmolHoot } from '../../../lib/types.js';
import { httpError } from '../../../lib/utils.js';
import { loadHootIntoContext } from '../context.js';

export function likeHoot(fastify, path) {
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

      const user = req.requestContext.get('user');
      const previouslyLiked = hoot.likes.includes(user);
      hoot.likes = hoot.likes.filter(like => like !== user);

      const liked = req.body?.liked;
      if (liked || (liked === undefined && !previouslyLiked)) {
        hoot.likes.push(user);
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
