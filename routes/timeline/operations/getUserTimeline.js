import { ErrorResponse, HootCollection, UserTimelinePathParams } from '../../../lib/types.js';
import { httpError } from '../../../lib/utils.js';
import Hoot from '../../../models/hoot.js';

export function getUserTimeline(fastify, path) {
  fastify.get(path, {
    schema: {
      summary: "List user's hoots",
      description: 'Get a list of all tweets from a user',
      tags: ['Timeline'],
      params: UserTimelinePathParams,
      response: {
        200: HootCollection.describe("successfully retrieved user's hoots"),
        500: ErrorResponse.describe('server error'),
      },
    },
    handler: async function getUserTimelineHandler(req) {
      try {
        const hoots = await Hoot.find({ username: req.params.username }).sort('-createdAt').populate('replyto');
        return hoots.map(hoot => hoot.toJSON());
      } catch (err) {
        throw httpError(500, err.message);
      }
    },
  });
}
