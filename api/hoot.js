const Filter = require('bad-words');
const Hoot = require('../lib/hoot.model');
const { httpError } = require('../lib/utils');

const filter = new Filter({
  placeHolder: 'X',
});

const hootIdParams = {
  type: 'object',
  required: ['id'],
  properties: {
    id: {
      type: 'string',
      description: 'The id of the hoot you want',
      example: '5c3e39af342143680d31775c',
    },
  },
};

/**
 * Look up a hoot by its id. Malformed ids are treated the same as ids that don't exist.
 */
async function findHoot(id, { populate = false } = {}) {
  let hoot;
  try {
    const query = Hoot.findOne({ _id: id });
    hoot = await (populate ? query.populate('replyto') : query);
  } catch {
    // An id that isn't a valid `ObjectId` throws a `CastError`, which we report as a 404.
  }

  if (!hoot) throw httpError(404, 'Unable to locate that specified hoot id!');
  return hoot;
}

module.exports = async function hootRoutes(fastify) {
  fastify.post(
    '/',
    {
      schema: {
        summary: 'Create a hoot',
        description: 'Post a new hoot to the site',
        tags: ['Hoots'],
        body: { $ref: 'NewHoot#' },
        response: {
          201: { description: 'successfully created hoot', $ref: 'BigHoot#' },
          400: { description: 'invalid hoot data received', $ref: 'Error#' },
          500: { description: 'server error', $ref: 'Error#' },
        },
      },
    },
    async (req, res) => {
      const hoot = new Hoot({
        post: filter.clean(req.body.post),
        replyto: req.body.replyto || undefined,
        username: req.user,
      });

      try {
        await hoot.save();
      } catch (err) {
        const errors = Object.values(err.errors || {}).map(e => e.message);
        throw httpError(500, errors[0] || err.message);
      }

      await hoot.populate('replyto');
      return res.code(201).send(hoot);
    },
  );

  fastify.get(
    '/:id',
    {
      schema: {
        summary: 'Get a hoot',
        description: 'Get a specific hoot',
        tags: ['Hoots'],
        params: hootIdParams,
        response: {
          200: { description: 'successfully retrieved hoot', $ref: 'BigHoot#' },
          404: { description: 'hoot not found', $ref: 'Error#' },
        },
      },
    },
    async req => findHoot(req.params.id, { populate: true }),
  );

  fastify.post(
    '/:id/like',
    {
      schema: {
        summary: 'Like a hoot',
        description: 'Add a like to a hoot',
        tags: ['Hoots'],
        params: hootIdParams,
        body: {
          type: 'object',
          properties: {
            liked: {
              type: 'boolean',
              description: "Boolean based on if you're adding/removing a like (defaults to toggle)",
            },
          },
        },
        response: {
          200: { description: 'successfully liked (or unliked) hoot', $ref: 'SmolHoot#' },
          404: { description: 'hoot not found', $ref: 'Error#' },
          500: { description: 'server error', $ref: 'Error#' },
        },
      },
    },
    async req => {
      const hoot = await findHoot(req.params.id);

      const previouslyLiked = hoot.likes.includes(req.user);
      hoot.likes = hoot.likes.filter(like => like !== req.user);

      const liked = req.body?.liked;
      if (liked || (liked === undefined && !previouslyLiked)) {
        hoot.likes.push(req.user);
      }

      try {
        return await hoot.save();
      } catch (err) {
        throw httpError(500, err.message);
      }
    },
  );
};
