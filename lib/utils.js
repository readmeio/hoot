module.exports = {
  /**
   * Create an error that Fastify's error handler will respond to with the given status code.
   */
  httpError(statusCode, message) {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
  },

  minutesAgo(diff) {
    return new Date(new Date().getTime() - diff * 60000);
  },

  getPort() {
    // Listen on specified port
    return process.env.PORT || 4007;
  },

  getBaseUrl() {
    // CUSTOM_DOMAIN should include protocol and omit trailing slash
    if (process.env.CUSTOM_DOMAIN) return process.env.CUSTOM_DOMAIN;

    return `http://localhost:${this.getPort()}`;
  },
};
