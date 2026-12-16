import readmeio from 'readmeio';

// This is the hook for sending request and response data to Readme's API Metrics!
// See the docs: https://docs.readme.com/main/docs/sending-logs-to-readme-with-nodejs

export default async function metrics(req, res) {
  if (!req.user) return;

  // The ReadMe SDK works with Node's native `IncomingMessage` and `ServerResponse` objects, so we
  // hand it the raw objects that Fastify wraps. This hook runs as a `preHandler`, after Fastify has
  // parsed the request body, so we copy that parsed body onto the raw request for the SDK to log.
  req.raw.body = req.body;

  readmeio.log(process.env.API_KEY, req.raw, res.raw, {
    apiKey: req.user,
    label: req.user,
    email: req.email,
  });
}
