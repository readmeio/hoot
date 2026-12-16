const Hoot = require('../../../models/hoot');
const { httpError } = require('../../../lib/utils');
const { ErrorResponse, HootCollection } = require('../../../lib/types');

function getTimeline(fastify, path) {
  fastify.get(path, {
    schema: {
      summary: 'List hoots',
      description: 'Get a list of all hoots in reverse chronological order',
      tags: ['Timeline'],
      response: {
        200: HootCollection.describe('successfully retrieved all hoots'),
        500: ErrorResponse.describe('server error'),
      },
    },
    handler: async function getTimelineHandler() {
      try {
        const hoots = await Hoot.find({}).sort('-createdAt').limit(500).populate('replyto');
        return hoots.map(hoot => hoot.toJSON());
      } catch (err) {
        throw httpError(500, err.message);
      }
    },
  });
}

module.exports = { getTimeline };
