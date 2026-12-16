const Hoot = require('../lib/hoot.model');
const { httpError } = require('../lib/utils');

const hootList = description => ({
  description,
  type: 'array',
  items: { $ref: 'BigHoot#' },
});

module.exports = async function timelineRoutes(fastify) {
  fastify.get(
    '/',
    {
      schema: {
        summary: 'List hoots',
        description: 'Get a list of all hoots in reverse chronological order',
        tags: ['Timeline'],
        response: {
          200: hootList('successfully retrieved all hoots'),
          500: { description: 'server error', $ref: 'Error#' },
        },
      },
    },
    async () => {
      try {
        return await Hoot.find({}).sort('-createdAt').limit(500).populate('replyto');
      } catch (err) {
        throw httpError(500, err.message);
      }
    },
  );

  fastify.get(
    '/:username',
    {
      schema: {
        summary: "List user's hoots",
        description: 'Get a list of all tweets from a user',
        tags: ['Timeline'],
        params: {
          type: 'object',
          required: ['username'],
          properties: {
            username: {
              type: 'string',
              description: 'The username you want to see hoots for',
              example: 'owlbert',
            },
          },
        },
        response: {
          200: hootList("successfully retrieved user's hoots"),
          500: { description: 'server error', $ref: 'Error#' },
        },
      },
    },
    async req => {
      try {
        return await Hoot.find({ username: req.params.username }).sort('-createdAt').populate('replyto');
      } catch (err) {
        throw httpError(500, err.message);
      }
    },
  );
};
