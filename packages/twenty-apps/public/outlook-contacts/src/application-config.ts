import { defineApplication, FieldType } from 'twenty-sdk/define';

import {
  CONTACT_FOLDER_NAME_APP_VARIABLE_NAME,
  DEFAULT_CONTACT_FOLDER_NAME,
  MICROSOFT_CLIENT_ID_SERVER_VARIABLE_NAME,
  MICROSOFT_CLIENT_SECRET_SERVER_VARIABLE_NAME,
  MICROSOFT_GRAPH_HOST,
} from 'src/constants/outlook-contacts.constant';
import {
  APP_DESCRIPTION,
  APP_DISPLAY_NAME,
  APPLICATION_UNIVERSAL_IDENTIFIER,
  CONTACT_FOLDER_NAME_APP_VARIABLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineApplication({
  universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
  displayName: APP_DISPLAY_NAME,
  description: APP_DESCRIPTION,
  logo: 'public/logo.svg',
  author: 'Twenty',
  category: 'Productivity',
  websiteUrl:
    'https://github.com/twentyhq/twenty/tree/main/packages/twenty-apps/public/outlook-contacts',
  termsUrl: 'https://www.twenty.com/terms',
  emailSupport: 'contact@twenty.com',
  issueReportUrl: 'https://github.com/twentyhq/twenty/issues',
  allowedOutboundHosts: [MICROSOFT_GRAPH_HOST],
  applicationVariables: {
    [CONTACT_FOLDER_NAME_APP_VARIABLE_NAME]: {
      universalIdentifier:
        CONTACT_FOLDER_NAME_APP_VARIABLE_UNIVERSAL_IDENTIFIER,
      label: 'Outlook contact folder',
      description:
        'Name of the Outlook contact folder to import. Contacts outside it stay private.',
      isSecret: false,
      type: FieldType.TEXT,
      scope: 'USER',
      value: DEFAULT_CONTACT_FOLDER_NAME,
    },
  },
  serverVariables: {
    [MICROSOFT_CLIENT_ID_SERVER_VARIABLE_NAME]: {
      description: 'Application (client) ID of the Microsoft Entra app.',
      isSecret: false,
      isRequired: true,
    },
    [MICROSOFT_CLIENT_SECRET_SERVER_VARIABLE_NAME]: {
      description: 'Client secret of the Microsoft Entra app.',
      isSecret: true,
      isRequired: true,
    },
  },
});
