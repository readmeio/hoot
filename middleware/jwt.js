import jsonwebtoken from 'jsonwebtoken';

// This hook demonstrates how to use Hoot login credentials to log users
// into the Hoot ReadMe documentation using Custom Login and JWT (JSON Web Token)
// Read our docs to learn more: https://docs.readme.com/guides/docs/custom-login-with-readme

export default async function jwt(req, res) {
  // The ReadMe project data is obtained via API in `lib/readme.js`.
  const { project } = this;

  // If the user is not logged in, we give them a standard link to the API Docs (see public/views/template.pug)
  const docsUrl = `${project.baseUrl}/reference`;
  req.requestContext.set('docsUrl', docsUrl);

  const user = req.requestContext.get('user');
  if (user) {
    const email = req.requestContext.get('email');

    // The user is logged in, so we construct the JWT payload. This is sent to ReadMe to log them into the docs!
    // You can read more about JWT (JSON Web Token) here: https://jwt.io
    const payload = {
      name: user,
      email,
      // The 'user' and 'pass' fields are prefilled as Basic Authentication credentials in the API Reference
      // See the docs: https://docs.readme.com/main/docs/user-data-options
      user,
      pass: '',
    };

    const token = jsonwebtoken.sign(payload, project.jwtSecret);

    // Instead of giving the user the standard link to the API docs we stored in the request context,
    // we construct a "magic" link that contains the JWT. This link will automatically log the user into the docs!
    req.requestContext.set('jwt', `${docsUrl}?auth_token=${token}`);

    // If you're connecting to API Metrics via our Cloudflare worker,
    // you'll want to set response headers as shown below.
    // More info: https://docs.readme.com/metrics/docs/sending-logs-to-readme-with-cloudflare
    res.header('x-readme-id', user);
    res.header('x-readme-label', user);
    res.header('x-readme-email', email);
  }
}
