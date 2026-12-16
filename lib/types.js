// Zod schemas for the Hoot API.
//
// Routes use these for their request and response `schema` definitions. `fastify-type-provider-zod`
// validates requests and serializes responses with them, and turns them into JSON Schema when
// `@fastify/swagger` generates our OpenAPI definition (see `lib/openapi.js`).

const { z } = require('zod');

const HOOT_ID_EXAMPLE = '5c3e39af342143680d31775c';

const HootId = z.string().meta({ example: HOOT_ID_EXAMPLE });

const HootPost = z.object({
  post: z
    .string()
    .min(1)
    .max(280)
    .describe('The under-280-character content you want to hoot')
    .meta({ example: 'just setting up my hoot' }),
});

const SmolHoot = HootPost.extend({
  _id: HootId.describe('The unique, auto-generated ID for the hoot'),
  // This is a response-only property so we don't need `z.iso.datetime()` to validate it, and using it
  // would add Zod's large ISO 8601 regex to our API docs.
  createdAt: z.string().meta({ format: 'date-time' }),
  likes: z
    .array(z.string().meta({ example: 'owlet' }))
    .describe('An array containing usernames of the users that liked this hoot'),
  username: z.string().describe('The username for the user that created this hoot').meta({ example: 'owlbert' }),
  replyto: HootId.describe('The id of the hoot being replied to, if this hoot is a reply').optional(),
});

const BigHoot = SmolHoot.extend({
  replyto: SmolHoot.nullable().describe("The hoot being replied to, or `null` if it's since been deleted").optional(),
});

const HootCollection = z.array(BigHoot);

const HootPathParams = z.object({
  id: HootId.describe('The id of the hoot you want'),
});

const UserTimelinePathParams = z.object({
  username: z.string().describe('The username you want to see hoots for').meta({ example: 'owlbert' }),
});

const CreateHootRequest = HootPost.extend({
  replyto: HootId.describe('Optional id of the hoot being replied to').optional(),
}).describe('The hoot you want to post');

const LikeHootRequest = z.object({
  liked: z.boolean().describe("Boolean based on if you're adding/removing a like (defaults to toggle)").optional(),
});

const ErrorResponse = z.object({
  statusCode: z.int().meta({ example: 404 }),
  code: z
    .string()
    .describe('A machine-readable error code, if one is available')
    .meta({ example: 'FST_ERR_VALIDATION' })
    .optional(),
  error: z.string().meta({ example: 'Not Found' }),
  message: z.string().meta({ example: 'Unable to locate that specified hoot id!' }),
});

module.exports = {
  BigHoot,
  CreateHootRequest,
  ErrorResponse,
  HootCollection,
  HootPathParams,
  LikeHootRequest,
  SmolHoot,
  UserTimelinePathParams,
};
