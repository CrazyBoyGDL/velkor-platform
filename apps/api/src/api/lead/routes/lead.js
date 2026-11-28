'use strict';
const { createCoreRouter } = require('@strapi/strapi').factories;

// Leads are created by the web app (server-side) after its anti-spam checks.
// Set LEADS_REQUIRE_AUTH=true once the web service has STRAPI_WRITE_TOKEN (or
// STRAPI_API_TOKEN) with create permission on Lead, so nobody can bypass those
// checks by posting to Strapi directly.
const requireAuth = process.env.LEADS_REQUIRE_AUTH === 'true';

module.exports = createCoreRouter('api::lead.lead', {
  config: {
    create: requireAuth ? {} : { auth: false },
  },
});
