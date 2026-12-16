const authorization = require('./authorization');
const jwt = require('./jwt');

module.exports = function registerHooks(fastify) {
  fastify.decorateRequest('user', null);
  fastify.decorateRequest('email', null);

  fastify.addHook('onRequest', authorization);
  fastify.addHook('onRequest', jwt);
};
