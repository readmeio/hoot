[![](https://raw.githubusercontent.com/readmeio/.github/main/oss-header.png)](https://readme.com)

# Hoot

[Hoot](https://hoot.at) is a simple social app that lets you hoot statuses. More importantly, it has a simple REST API written in Node and Fastify which you can connect to [ReadMe](https://readme.com)!

### This project features all of the following ReadMe-powered tools:

- [ReadMe API Metrics](https://readme.com/metrics), which allows users to see their API logs within the API documentation and project administrators to view insights based on API usage
  - See this example in `/middleware/metrics.js`
- [ReadMe Custom Login](https://docs.readme.com/guides/docs/custom-login-with-readme) to log users into the API documentation, which allows them to interact with the Hoot API using their Hoot login credentials
  - See this example in `/middleware/jwt.js`
- [`@fastify/swagger`](https://github.com/fastify/fastify-swagger) and [`fastify-type-provider-zod`](https://github.com/turkerdev/fastify-type-provider-zod) to generate a full OpenAPI document from the [Zod](https://zod.dev) schemas that each route in the `/routes` directory is documented and validated with
  - Schemas live in `/lib/types.js`, the `@fastify/swagger` configuration is in `/lib/openapi.js`, and `npm run openapi` writes the document to `openapi.json` (see `/bin/openapi/generate.js`)
- [`rdme`](https://github.com/readmeio/rdme) to upload the OpenAPI document to ReadMe's interactive [API Explorer](https://github.com/readmeio/api-explorer)
  - See the `rdme` usage in `/bin/openapi/upload.sh`
- [`@readme/oxlint-config`](https://github.com/readmeio/standards), which ensures that this codebase conforms to ReadMe's core coding standards
  - Run `npm test` to lint the codebase, or `npm run format` to fix lint and formatting issues

### Other common tools used:

- On the frontend, we use [Pug templates](https://pugjs.org/) to render our HTML and [jQuery](https://jquery.com/) for our front-end scripts.
- On the backend, we use [Node.js](https://nodejs.org/en/) and [Fastify](https://fastify.dev/) to run our web server and handle all of our API routing.
- For our database, we use [MongoDB](https://www.mongodb.com/) and create an in-memory instance with [MongoDB Memory Server](https://github.com/nodkz/mongodb-memory-server). We use [Mongoose](https://mongoosejs.com/) to interact with our database.

**For setup instructions, see SETUP.md.**
