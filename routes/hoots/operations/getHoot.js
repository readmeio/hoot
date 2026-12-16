const { httpError } = require('../../../lib/utils');
const { BigHoot, ErrorResponse, HootPathParams } = require('../../../lib/types');
const { loadHootIntoContext } = require('../context');

function getHoot(fastify, path) {
  fastify.get(path, {
    schema: {
      summary: 'Get a hoot',
      description: 'Get a specific hoot',
      tags: ['Hoots'],
      params: HootPathParams,
      response: {
        200: BigHoot.describe('successfully retrieved hoot'),
        404: ErrorResponse.describe('hoot not found'),
      },
    },
    preHandler: [loadHootIntoContext],
    handler: async function getHootHandler(req) {
      const hoot = req.requestContext.get('resource');
      if (!hoot) {
        throw httpError(404, 'Unable to locate that specified hoot id!');
      }

      await hoot.populate('replyto');
      return hoot.toJSON();
    },
  });
}

module.exports = { getHoot };
