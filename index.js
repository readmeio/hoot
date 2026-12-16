import 'dotenv/config';

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

import buildApp from './app.js';
import fixtures from './lib/fixtures.js';
import getProject from './lib/readme.js';
import { getBaseUrl, getPort } from './lib/utils.js';
import Hoot from './models/hoot.js';

if (!process.env.API_KEY) {
  throw new Error('Oops! The ReadMe API key, `API_KEY`, is missing. Check your .env file!');
} else if (!process.env.RESTLESS_KEY) {
  throw new Error('Oops! The Restless API key, `RESTLESS_KEY`, is missing. Check your .env file!');
}

async function start() {
  // Get project settings via ReadMe API
  const project = await getProject();

  const mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  // Create some test hoots on startup so there's always some data
  await Hoot.create(fixtures);

  const app = await buildApp({ project });

  // Listen on all interfaces so hosting providers like Render can route traffic to us.
  await app.listen({ port: getPort(), host: '0.0.0.0' });

  // eslint-disable-next-line no-console
  console.log(`Hoot app started at ${getBaseUrl()}`);
  // eslint-disable-next-line no-console
  console.log(`Listening on port ${getPort()}`);
}

start().catch(err => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
