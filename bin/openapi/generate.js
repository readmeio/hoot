// Generates our OpenAPI definition, `openapi.json`, from the JSON Schema that our API routes are
// documented with. See `lib/openapi.js` for the `@fastify/swagger` configuration.
const fs = require('node:fs');
const path = require('node:path');

const buildApp = require('../../app');

async function generate() {
  const app = await buildApp({ openapi: true });
  await app.ready();

  const definition = app.swagger();
  await app.close();

  const output = path.join(__dirname, '..', '..', 'openapi.json');
  fs.writeFileSync(output, `${JSON.stringify(definition, null, 2)}\n`);

  // eslint-disable-next-line no-console
  console.log(`Generated ${path.relative(process.cwd(), output)}!`);
}

generate().catch(err => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
