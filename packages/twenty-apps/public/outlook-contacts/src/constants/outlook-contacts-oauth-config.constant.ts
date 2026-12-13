import { type defineConnectionProvider } from 'twenty-sdk/define';

import {
  MICROSOFT_CLIENT_ID_SERVER_VARIABLE_NAME,
  MICROSOFT_CLIENT_SECRET_SERVER_VARIABLE_NAME,
  MICROSOFT_GRAPH_CONTACTS_READ_SCOPE,
} from 'src/constants/outlook-contacts.constant';

type OAuthConnectionProviderConfig = Extract<
  Parameters<typeof defineConnectionProvider>[0],
  { type: 'oauth' }
>['oauth'];

// "common" accepts both work or school accounts and personal Outlook.com accounts.
export const OUTLOOK_CONTACTS_OAUTH_CONFIG: OAuthConnectionProviderConfig = {
  authorizationEndpoint:
    'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
  tokenEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
  scopes: [
    'openid',
    'profile',
    'email',
    'offline_access',
    MICROSOFT_GRAPH_CONTACTS_READ_SCOPE,
  ],
  clientIdVariable: MICROSOFT_CLIENT_ID_SERVER_VARIABLE_NAME,
  clientSecretVariable: MICROSOFT_CLIENT_SECRET_SERVER_VARIABLE_NAME,
  authorizationParams: { prompt: 'select_account' },
  tokenRequestContentType: 'form-urlencoded',
  usePkce: true,
};
