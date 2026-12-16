const { STATUS_CODES } = require('node:http');

const { jsonSchemaTransform } = require('fastify-type-provider-zod');

const utils = require('./utils');

/**
 * Options for `@fastify/swagger`, which builds our OpenAPI definition out of the Zod schemas that
 * every API route is documented with (see `lib/types.js`).
 *
 * @see {@link https://github.com/fastify/fastify-swagger}
 */
module.exports = {
  openapi: {
    openapi: '3.1.0',
    // The CORS proxy should be disabled if Hoot is running on localhost!
    // Docs: https://docs.readme.com/main/docs/openapi-extensions#cors-proxy-enabled
    'x-readme': {
      'proxy-enabled': !utils.getBaseUrl().includes('localhost'),
    },
    info: {
      version: '1.0',
      title: 'Hoot',
      license: {
        name: 'ISC',
        identifier: 'ISC',
      },
    },
    tags: [
      {
        name: 'Hoots',
        description: 'This endpoint is for individual Hoots.',
      },
      {
        name: 'Timeline',
        description: 'This endpoint is for Hoot timelines.',
      },
    ],
    servers: [
      {
        url: 'https://{customDomain}/api',
        variables: {
          customDomain: {
            default: 'hoot.at',
          },
        },
      },
      {
        url: 'http://localhost:4007/api',
      },
    ],
    security: [{ basicAuth: [] }],
    components: {
      securitySchemes: {
        basicAuth: {
          type: 'http',
          scheme: 'basic',
        },
      },
    },
  },

  // Only document the API. Page routes like `/home` and `/login` aren't part of it.
  transform(data) {
    if (!data.url.startsWith('/api/')) {
      return { schema: { ...data.schema, hide: true }, url: data.url };
    }

    // Convert our Zod schemas into JSON Schema.
    const { schema, url } = jsonSchemaTransform(data);

    // Our `servers` already include the `/api` prefix.
    return { schema, url: url.replace(/^\/api/, '') };
  },

  transformObject({ openapiObject }) {
    const paths = {};

    for (const [url, operations] of Object.entries(openapiObject.paths)) {
      for (const operation of Object.values(operations)) {
        // `@fastify/swagger` always marks request bodies as required. Hoot treats a missing body
        // as an empty one (see `app.js`), so a body is only required if its schema has required
        // properties.
        const bodySchema = operation.requestBody?.content?.['application/json']?.schema;
        if (bodySchema && !bodySchema.required?.length) {
          operation.requestBody.required = false;
        }

        for (const [status, response] of Object.entries(operation.responses || {})) {
          // Routes without a response `description` get a generic "Default Response" so we
          // replace it with something more meaningful.
          if (response.description === 'Default Response') {
            response.description = STATUS_CODES[status] || response.description;
          }
        }
      }

      // Routes like `POST /hoot` are registered as `/hoot/` within their plugin prefix.
      paths[url.length > 1 ? url.replace(/\/$/, '') : url] = operations;
    }

    return { ...openapiObject, paths };
  },
};
