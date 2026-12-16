# Setup

To get started, all you need to do is:

1. Create a new project (see **ReadMe Project Data Disclaimer** below) on [ReadMe](https://readme.com) and populate your [ReadMe API Key](https://docs.readme.com/developers/docs/authentication) in your `.env` with the following format:

```
API_KEY=<Your ReadMe API Key Here>
```

- **Note**: make sure there are no spaces around the equal sign or after your API key!

2. In your terminal, run the following command (and answer the subsequent prompts) to generate your OpenAPI definition and upload it to your ReadMe project:

```
npm run upload
```

3. Feel free to poke around in the code — when you're ready, run `npm start` and open http://localhost:4007 to interact with your very own Hoot platform!

## Command Line Client

There's also a small CLI in `bin/cli` for reading and posting hoots from your terminal. It talks to your local server by default; pass `--env production` to use https://hoot.at, or `--url` (or `HOOT_URL`) for any other Hoot server.

```
npm run hoot -- login owlbert
npm run hoot -- list
npm run hoot -- post "just setting up my hoot"
npm run hoot -- reply <hoot id> "hoot hoot"
npm run hoot -- logout
```

Since Hoot has no passwords, logging in only saves your username to `~/.config/hoot/config.json`. You're logged into each server separately, so you can be logged into local and production at the same time. Run `npm run hoot -- --help` to see every command.

## ReadMe Project Data Disclaimer

Be sure to create a **new** project on ReadMe — we **do not** recommend connecting Hoot to an exising ReadMe project that is already connected to a production API!

The Custom Login and API Metrics examples in this code are **simplified and for demonstrative purposes**.
