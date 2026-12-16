const Hoot = require('../../models/hoot');

/**
 * Load the hoot in the `:id` path parameter out of Mongo and into the request context as its
 * `resource`. The hoot is set regardless of whether we found one so routes can handle their own 404
 * states.
 */
async function loadHootIntoContext(req) {
  let hoot = null;
  try {
    hoot = await Hoot.findOne({ _id: req.params.id });
  } catch {
    // An id that isn't a valid `ObjectId` throws a `CastError`, which we treat the same as an id
    // that doesn't exist.
  }

  req.requestContext.set('resource', hoot);
}

module.exports = {
  loadHootIntoContext,
};
