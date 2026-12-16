import restless from '@restlessai/sdk';

import authorization from './authorization.js';
import jwt from './jwt.js';

const sdk = restless(process.env.RESTLESS_KEY);

export default function registerHooks(fastify) {
  fastify.addHook('onRequest', authorization);
  fastify.addHook('onRequest', jwt);

  fastify.register(
    sdk.setup(req => {
      const auth = req.headers.authorization || '';
      const rawKey = auth.startsWith('Basic ') ? auth.slice(6) : undefined;
      const user = req.requestContext.get('user');
      return {
        apiKey: sdk.mask(rawKey),
        owner: user
          ? {
              id: user,
              enrich: async () => ({ label: user, email: req.requestContext.get('email') }),
            }
          : undefined,
      };
    }),
  );
}
