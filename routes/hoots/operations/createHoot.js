import { Filter } from 'bad-words';

import { BigHoot, CreateHootRequest, ErrorResponse } from '../../../lib/types.js';
import { httpError } from '../../../lib/utils.js';
import Hoot from '../../../models/hoot.js';

const filter = new Filter({
  placeHolder: 'X',
});

export function createHoot(fastify, path) {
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
        username: req.requestContext.get('user'),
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
