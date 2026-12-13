import { defineConnectionProvider } from 'twenty-sdk/define';

import { OUTLOOK_CONTACTS_USER_PROVIDER_NAME } from 'src/constants/outlook-contacts.constant';
import { OUTLOOK_CONTACTS_OAUTH_CONFIG } from 'src/constants/outlook-contacts-oauth-config.constant';
import {
  OUTLOOK_CONTACTS_SYNC_CONNECTION_UNIVERSAL_IDENTIFIER,
  OUTLOOK_CONTACTS_USER_CONNECTION_PROVIDER_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineConnectionProvider({
  universalIdentifier:
    OUTLOOK_CONTACTS_USER_CONNECTION_PROVIDER_UNIVERSAL_IDENTIFIER,
  name: OUTLOOK_CONTACTS_USER_PROVIDER_NAME,
  displayName: 'Microsoft',
  type: 'oauth',
  scope: 'USER',
  oauth: OUTLOOK_CONTACTS_OAUTH_CONFIG,
  onConnectLogicFunctionUniversalIdentifier:
    OUTLOOK_CONTACTS_SYNC_CONNECTION_UNIVERSAL_IDENTIFIER,
});
