const Filter = require('bad-words');

const Hoot = require('../../../models/hoot');
const { BigHoot, CreateHootRequest, ErrorResponse } = require('../../../lib/types');
const { httpError } = require('../../../lib/utils');

const filter = new Filter({
  placeHolder: 'X',
});

function createHoot(fastify, path) {
  fastify.post(path, {
    schema: {
      summary: 'Create a hoot',
      description: 'Post a new hoot to the site',
      tags: ['Hoots'],
      body: CreateHootRequest,
      response: {
        201: BigHoot.describe('successfully created hoot'),
        400: ErrorResponse.describe('invalid hoot data received'),
        500: ErrorResponse.describe('server error'),
      },
    },
    handler: async function createHootHandler(req, res) {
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
      return res.code(201).send(hoot.toJSON());
    },
  });
}

module.exports = { createHoot };
