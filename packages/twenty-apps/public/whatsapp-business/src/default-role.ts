import { defineApplicationRole, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS, SystemPermissionFlag } from 'twenty-sdk/define';

import {
  APP_DISPLAY_NAME,
  DEFAULT_ROLE_UNIVERSAL_IDENTIFIER,
  WHATSAPP_AD_REFERRAL_UNIVERSAL_IDENTIFIER,
  WHATSAPP_CAMPAIGN_SKIP_UNIVERSAL_IDENTIFIER,
  WHATSAPP_CAMPAIGN_UNIVERSAL_IDENTIFIER,
  WHATSAPP_TEMPLATE_UNIVERSAL_IDENTIFIER,
  WHATSAPP_WEBHOOK_EVENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

const READ_AND_UPDATE_OBJECT_UNIVERSAL_IDENTIFIERS = [
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.message.universalIdentifier,
  WHATSAPP_TEMPLATE_UNIVERSAL_IDENTIFIER,
  WHATSAPP_CAMPAIGN_UNIVERSAL_IDENTIFIER,
  WHATSAPP_AD_REFERRAL_UNIVERSAL_IDENTIFIER,
  WHATSAPP_CAMPAIGN_SKIP_UNIVERSAL_IDENTIFIER,
  WHATSAPP_WEBHOOK_EVENT_UNIVERSAL_IDENTIFIER,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
];

export default defineApplicationRole({
  universalIdentifier: DEFAULT_ROLE_UNIVERSAL_IDENTIFIER,
  label: `${APP_DISPLAY_NAME} default function role`,
  description: `${APP_DISPLAY_NAME} default function role`,
  recordsPermissions: {
    canReadAllRecords: false,
    canCreateAllRecords: false,
    canUpdateAllRecords: false,
    canSoftDeleteAllRecords: false,
    canDestroyAllRecords: false,
    objects: [
      ...READ_AND_UPDATE_OBJECT_UNIVERSAL_IDENTIFIERS.map((objectUniversalIdentifier) => ({
        objectUniversalIdentifier,
        canReadAllRecords: true,
        canCreateAllRecords: true,
        canUpdateAllRecords: true,
        canSoftDeleteAllRecords: false,
        canDestroyAllRecords: false,
      })),
      {
        objectUniversalIdentifier:
          STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.messageChannelMessageAssociation.universalIdentifier,
        canReadAllRecords: true,
        canCreateAllRecords: false,
        canUpdateAllRecords: false,
        canSoftDeleteAllRecords: false,
        canDestroyAllRecords: false,
      },
    ],
  },
  canUpdateAllSettings: false,
  canBeAssignedToUsers: false,
  canBeAssignedToAgents: false,
  canBeAssignedToApiKeys: false,
  canAccessAllTools: false,
  permissionFlagUniversalIdentifiers: [
    // sendInboxMessage requires the AI permission
    SystemPermissionFlag.AI,
    SystemPermissionFlag.UPLOAD_FILE,
    // the settings tab saves the webhook secrets through updateOneApplicationVariable
    SystemPermissionFlag.WORKSPACE_APPS,
  ],
});
