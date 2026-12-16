const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    username: { type: 'string', required: true },
    post: { type: 'string', required: true },
    replyto: { type: mongoose.Schema.ObjectId, ref: 'Hoot' },
    likes: ['string'],
    createdAt: { type: Date, default: Date.now },
  },
  {
    // Our API responses are serialized against the Zod schemas in `lib/types.js`, which expect plain
    // JSON values, so `hoot.toJSON()` flattens ObjectIds into strings and dates into ISO 8601 strings.
    toJSON: {
      flattenObjectIds: true,
      versionKey: false,
      transform(doc, ret) {
        if (!(ret.createdAt instanceof Date)) return ret;
        return { ...ret, createdAt: ret.createdAt.toISOString() };
      },
    },
  },
);

schema.path('post').validate(post => post.length <= 280, 'Post must be under 280 characters');

module.exports = mongoose.model('Hoot', schema);
