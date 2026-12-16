require('dotenv').config();

if (!process.env.API_KEY) {
  throw new Error('Oops! The ReadMe API key is missing. Check your .env file!');
}

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

const buildApp = require('./app');
const fixtures = require('./lib/fixtures');
const Hoot = require('./lib/hoot.model');
const getProject = require('./lib/readme');
const utils = require('./lib/utils');

async function start() {
  // Get project settings via ReadMe API
  const project = await getProject();

  const mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  // Create some test hoots on startup so there's always some data
  await Hoot.create(fixtures);

  const app = await buildApp({ project });

  // Listen on all interfaces so hosting providers like Render can route traffic to us.
  await app.listen({ port: utils.getPort(), host: '0.0.0.0' });

  // eslint-disable-next-line no-console
  console.log(`Hoot app started at ${utils.getBaseUrl()}`);
  // eslint-disable-next-line no-console
  console.log(`Listening on port ${utils.getPort()}`);
}

start().catch(err => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
