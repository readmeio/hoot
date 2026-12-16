// Shared JSON Schema definitions for the Hoot API.
//
// Each schema is registered on the Fastify instance with `fastify.addSchema()` (see `app.js`), so
// routes can reference them with `{ $ref: 'BigHoot#' }`. These schemas are used to validate
// requests, serialize responses, and when generating our OpenAPI definition they're exported by
// `@fastify/swagger` into `components.schemas`.

const HOOT_ID_EXAMPLE = '5c3e39af342143680d31775c';

module.exports = [
  {
    $id: 'HootPost',
    type: 'object',
    required: ['post'],
    properties: {
      post: {
        type: 'string',
        description: 'The under-280-character content you want to hoot',
        example: 'just setting up my hoot',
        minLength: 1,
        maxLength: 280,
      },
    },
  },
  {
    $id: 'ReplyToString',
    type: 'object',
    properties: {
      replyto: {
        type: 'string',
        description: 'Optional id of the hoot being replied to',
        example: HOOT_ID_EXAMPLE,
      },
    },
  },
  {
    $id: 'NewHoot',
    type: 'object',
    description: 'The hoot you want to post',
    allOf: [{ $ref: 'HootPost#' }, { $ref: 'ReplyToString#' }],
  },
  {
    $id: 'AdditionalHootProperties',
    type: 'object',
    properties: {
      _id: {
        type: 'string',
        description: 'The unique, auto-generated ID for the hoot',
        example: HOOT_ID_EXAMPLE,
      },
      createdAt: {
        type: 'string',
        format: 'date-time',
      },
      likes: {
        type: 'array',
        description: 'An array containing usernames of the users that liked this hoot',
        items: {
          type: 'string',
          example: 'owlet',
        },
      },
      username: {
        type: 'string',
        example: 'owlbert',
        description: 'The username for the user that created this hoot',
      },
    },
  },
  {
    $id: 'SmolHoot',
    type: 'object',
    allOf: [{ $ref: 'AdditionalHootProperties#' }, { $ref: 'HootPost#' }, { $ref: 'ReplyToString#' }],
  },
  {
    $id: 'ReplyToObject',
    type: 'object',
    properties: {
      replyto: {
        description: "The hoot being replied to, or `null` if it's since been deleted",
        anyOf: [{ $ref: 'SmolHoot#' }, { type: 'null' }],
      },
    },
  },
  {
    $id: 'BigHoot',
    type: 'object',
    allOf: [{ $ref: 'AdditionalHootProperties#' }, { $ref: 'HootPost#' }, { $ref: 'ReplyToObject#' }],
  },
  {
    $id: 'Error',
    type: 'object',
    properties: {
      statusCode: {
        type: 'integer',
        example: 404,
      },
      code: {
        type: 'string',
        description: 'A machine-readable error code, if one is available',
        example: 'FST_ERR_VALIDATION',
      },
      error: {
        type: 'string',
        example: 'Not Found',
      },
      message: {
        type: 'string',
        example: 'Unable to locate that specified hoot id!',
      },
    },
  },
];
