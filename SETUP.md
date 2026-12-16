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

## ReadMe Project Data Disclaimer

Be sure to create a **new** project on ReadMe — we **do not** recommend connecting Hoot to an exising ReadMe project that is already connected to a production API!

The Custom Login and API Metrics examples in this code are **simplified and for demonstrative purposes**.
