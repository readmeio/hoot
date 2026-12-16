#!/bin/bash
if [[ -z "${API_KEY}" ]]; then
  echo "Oops! Unable to locate your API key! Is your .env file populated? See SETUP.md for more info."
else
  node ./bin/openapi/generate.js
  echo "Loading rdme..."
  npx rdme openapi upload openapi.json --key $API_KEY
fi
