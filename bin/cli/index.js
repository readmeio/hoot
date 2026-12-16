#!/usr/bin/env node
// A command line client for Hoot. It's meant for local development and isn't published anywhere, so
// run it with `npm run hoot -- <command>` (or `./bin/cli/index.js <command>`).
import { Command, InvalidArgumentError, Option } from 'commander';

import HootClient from './api.js';
import { clearSession, getSession, setSession } from './config.js';
import { formatHoot } from './format.js';

const SERVERS = {
  local: 'http://localhost:4007',
  production: 'https://hoot.at',
};

// The same characters that the login form on the site allows (see `public/script.js`).
const USERNAME_REGEX = /^[a-zA-Z0-9_-]+$/;

const MAX_HOOT_LENGTH = 280;

function parseLimit(value) {
  const limit = Number.parseInt(value, 10);
  if (Number.isNaN(limit) || limit < 1) {
    throw new InvalidArgumentError('Must be a positive number.');
  }

  return limit;
}

function parseHoot(words) {
  const post = words.join(' ').trim();
  if (!post) {
    throw new Error("Your hoot can't be empty.");
  }

  if (post.length > MAX_HOOT_LENGTH) {
    throw new Error(`Hoots can be at most ${MAX_HOOT_LENGTH} characters, and yours is ${post.length}.`);
  }

  return post;
}

/**
 * Work out which Hoot server a command is talking to, and who we're logged into it as.
 */
function getContext(command) {
  const { env, url } = command.optsWithGlobals();
  const baseUrl = (url || SERVERS[env]).replace(/\/+$/, '');
  const session = getSession(baseUrl);

  return { baseUrl, session, client: new HootClient(baseUrl, session?.username) };
}

function requireLogin(command) {
  const ctx = getContext(command);
  if (!ctx.session) {
    throw new Error(`You're not logged into ${ctx.baseUrl}. Run \`hoot login <username>\` first.`);
  }

  return ctx;
}

const program = new Command('hoot')
  .description('Read and post hoots from the command line.')
  .addOption(new Option('-e, --env <env>', 'Hoot server to talk to').choices(Object.keys(SERVERS)).default('local'))
  .addOption(new Option('-u, --url <url>', 'URL of a Hoot server, overrides --env').env('HOOT_URL'))
  .showHelpAfterError();

program
  .command('login')
  .description('Log in as a user (Hoot has no passwords, so any username works)')
  .argument('<username>', 'username to log in as')
  .action((username, opts, command) => {
    if (!USERNAME_REGEX.test(username)) {
      throw new Error('Usernames can only contain letters, numbers, underscores, and dashes.');
    }

    const { baseUrl } = getContext(command);
    setSession(baseUrl, { username });
    console.log(`Logged into ${baseUrl} as @${username}.`);
  });

program
  .command('logout')
  .description('Log out of the current server')
  .action((opts, command) => {
    const { baseUrl } = getContext(command);
    if (clearSession(baseUrl)) {
      console.log(`Logged out of ${baseUrl}.`);
    } else {
      console.log(`You weren't logged into ${baseUrl}.`);
    }
  });

program
  .command('whoami')
  .description('Show who you are logged in as')
  .action((opts, command) => {
    const { baseUrl, session } = requireLogin(command);
    console.log(`@${session.username} on ${baseUrl}`);
  });

program
  .command('list')
  .alias('timeline')
  .description('List the latest hoots, or the hoots from a single user')
  .argument('[username]', 'only list hoots from this user')
  .option('-n, --limit <count>', 'number of hoots to show', parseLimit, 20)
  .option('--json', 'print the raw API response')
  .action(async (username, opts, command) => {
    const { client } = getContext(command);
    const hoots = (await client.timeline(username)).slice(0, opts.limit);

    if (opts.json) {
      console.log(JSON.stringify(hoots, null, 2));
      return;
    }

    if (!hoots.length) {
      console.log(username ? `@${username} hasn't hooted yet.` : 'No hoots yet.');
      return;
    }

    console.log(hoots.map(formatHoot).join('\n\n'));
  });

program
  .command('post')
  .description('Post a new hoot')
  .argument('<text...>', `what you want to hoot (up to ${MAX_HOOT_LENGTH} characters)`)
  .option('--json', 'print the raw API response')
  .action(async (words, opts, command) => {
    const post = parseHoot(words);
    const { client } = requireLogin(command);

    const hoot = await client.createHoot(post);
    console.log(opts.json ? JSON.stringify(hoot, null, 2) : formatHoot(hoot));
  });

program
  .command('reply')
  .description('Reply to a hoot')
  .argument('<id>', 'id of the hoot you are replying to')
  .argument('<text...>', `your reply (up to ${MAX_HOOT_LENGTH} characters)`)
  .option('--json', 'print the raw API response')
  .action(async (id, words, opts, command) => {
    const post = parseHoot(words);
    const { client } = requireLogin(command);

    // The API doesn't check that the hoot being replied to exists, so we do it here to give a nicer
    // error than the one Mongo would throw for a bad id.
    await client.getHoot(id);

    const hoot = await client.createHoot(post, id);
    console.log(opts.json ? JSON.stringify(hoot, null, 2) : formatHoot(hoot));
  });

program.parseAsync().catch(err => {
  console.error(`error: ${err.message}`);
  process.exitCode = 1;
});
