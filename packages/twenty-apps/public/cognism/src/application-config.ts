import { defineApplication } from 'twenty-sdk/define';

import { APPLICATION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineApplication({
  universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
  displayName: 'Cognism',
  description: 'Enrich People and Companies with Cognism data.',
  category: 'Enrichment',
  author: 'Twenty',
  logo: 'public/cognism-icon.png',
  websiteUrl: 'https://www.cognism.com',
  serverVariables: {
    COGNISM_CLIENT_ID: {
      description: 'Client ID of a Cognism M2M Connect application',
      isSecret: false,
      isRequired: true,
    },
    COGNISM_CLIENT_SECRET: {
      description: 'Client secret of the same Cognism M2M Connect application',
      isSecret: true,
      isRequired: true,
    },
  },
});
