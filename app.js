import path from 'node:path';

import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import fastifyFormbody from '@fastify/formbody';
import { fastifyRequestContext } from '@fastify/request-context';
import fastifyStatic from '@fastify/static';
import fastifyView from '@fastify/view';
import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import pug from 'pug';

import openapiOptions from './lib/openapi.js';
import registerHooks from './middleware/index.js';
import attachRoutes from './routes/index.js';

/**
 * Render a Pug view from `public/views`. Our templates rely on data that our hooks store in the
 * request context (the logged in user and links to the API docs), so we pass that along with
 * any view-specific data.
 */
function render(req, res, view, data = {}) {
  const ctx = req.requestContext;
  return res.view(view, {
    user: ctx.get('user'),
    docsUrl: ctx.get('docsUrl'),
    jwt: ctx.get('jwt'),
    ...data,
  });
}

/**
 * Build the Hoot Fastify app. Nothing is started here: `index.js` connects to the database and
 * starts the server, and `bin/openapi/generate.js` uses this to build our OpenAPI definition.
 *
 * @param {object} opts
 * @param {object} [opts.project] ReadMe project metadata, as retrieved by `lib/readme.js`.
 * @param {boolean} [opts.openapi] Register `@fastify/swagger` so `app.swagger()` can generate an
 *    OpenAPI definition.
 * @param {boolean|object} [opts.logger] Fastify logger configuration.
 */
export default async function buildApp({ project = null, openapi = false, logger = false } = {}) {
  const app = Fastify({
    logger,
    // Trust x-forwarded-* headers
    trustProxy: true,
  });

  // Our API routes define their request and response schemas with Zod (see `lib/types.js`), so we
  // validate and serialize with Zod instead of Fastify's default of Ajv and fast-json-stringify.
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.decorate('project', project);

  // `@fastify/swagger` needs to be registered before any routes so it can pick up their schemas.
  // It's only used for generating our OpenAPI definition so we don't load it on the live server.
  if (openapi) {
    // This is a dev dependency so we only import it when we need it.
    const { default: fastifySwagger } = await import('@fastify/swagger');
    await app.register(fastifySwagger, openapiOptions);
  }

  // Fastify rejects requests without a body on routes that have a body schema. Treat a missing body
  // as an empty one instead, so optional bodies (like the one for liking a hoot) can be left off
  // and required fields are still enforced by the schema.
  app.addHook('preValidation', async req => {
    if (req.body === undefined && req.routeOptions.schema?.body) {
      req.body = {};
    }
  });

  // Receive form and JSON bodies (Fastify handles JSON out of the box)
  await app.register(fastifyFormbody);
  await app.register(fastifyCors);
  await app.register(fastifyCookie);

  // Request-scoped storage for data that our hooks look up and our routes and views need, like the
  // logged in user and their Custom Login link to the API docs.
  await app.register(fastifyRequestContext);

  // Serve everything in /public
  await app.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'public'),
  });

  await app.register(fastifyView, {
    engine: { pug },
    root: path.join(import.meta.dirname, 'public', 'views'),
    viewExt: 'pug',
  });

  // Everything registered within this plugin runs our authorization, Custom Login, and API Metrics
  // hooks. Static assets are served outside of it so they skip all of that work.
  await app.register(async instance => {
    registerHooks(instance);

    // Load API routes from the `/routes` directory
    instance.register(attachRoutes, { prefix: '/api' });

    // Load standard routes
    instance.get('/', (req, res) => res.redirect('/home'));

    instance.get('/login', (req, res) => {
      // If they're already logged in, don't show login page
      if (req.requestContext.get('user')) {
        // if this option is included, send them back to the ReadMe docs!
        if (req.query.readme) return res.redirect(req.requestContext.get('jwt'));
        return res.redirect('/home');
      }

      return render(req, res, 'login');
    });

    instance.get('/logout', (req, res) => {
      res.clearCookie('username');
      return res.redirect('/');
    });

    instance.get('/home', (req, res) => render(req, res, 'home'));

    instance.get('/hoot/:id', (req, res) => {
      return render(req, res, 'home', { hoot: req.params.id });
    });

    instance.get('/@:user', (req, res) => {
      return render(req, res, 'home', { username: req.params.user });
    });
  });

  return app;
}
