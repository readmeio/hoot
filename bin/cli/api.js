/**
 * A small client for the Hoot API. Requests are authenticated the same way the API docs do it: Basic
 * Auth with the username and an empty password.
 */
export default class HootClient {
  constructor(baseUrl, username = null) {
    this.baseUrl = baseUrl;
    this.username = username;
  }

  async request(method, path, body) {
    const headers = { accept: 'application/json' };
    if (this.username) {
      headers.authorization = `Basic ${Buffer.from(`${this.username}:`).toString('base64')}`;
    }

    if (body) {
      headers['content-type'] = 'application/json';
    }

    let res;
    try {
      res = await fetch(`${this.baseUrl}/api${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (err) {
      const hint = this.baseUrl.includes('localhost') ? ' Is the server running? Start it with `npm start`.' : '';
      throw new Error(`Unable to reach ${this.baseUrl}.${hint}`, { cause: err });
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.message || `${method} ${path} failed with a ${res.status}.`);
    }

    return data;
  }

  timeline(username) {
    return this.request('GET', username ? `/timeline/${encodeURIComponent(username)}` : '/timeline');
  }

  getHoot(id) {
    return this.request('GET', `/hoot/${encodeURIComponent(id)}`);
  }

  createHoot(post, replyto) {
    return this.request('POST', '/hoot', { post, replyto });
  }
}
