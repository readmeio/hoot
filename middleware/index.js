import authorization from './authorization.js';
import jwt from './jwt.js';

export default function registerHooks(fastify) {
  fastify.decorateRequest('user', null);
  fastify.decorateRequest('email', null);

  fastify.addHook('onRequest', authorization);
  fastify.addHook('onRequest', jwt);
}
