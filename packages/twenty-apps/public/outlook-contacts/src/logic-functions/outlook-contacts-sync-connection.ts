import { isNonEmptyString } from '@sniptt/guards';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';
import {
  AppConnectionAuthFailedError,
  getConnection,
  kv,
  reportConnectionAuthFailure,
} from 'twenty-sdk/logic-function';
import { isDefined } from 'twenty-sdk/utils';

import { OUTLOOK_CONTACTS_SYNC_CONNECTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { type ContactSyncState } from 'src/logic-functions/types/contact-sync-state.type';
import { MicrosoftGraphRequestError } from 'src/logic-functions/types/microsoft-graph-request-error.type';
import { type ContactSyncCounts } from 'src/logic-functions/types/contact-sync-counts.type';
import { buildInitialContactDeltaUrl } from 'src/logic-functions/utils/build-initial-contact-delta-url.util';
import { findContactFolderId } from 'src/logic-functions/utils/find-contact-folder-id.util';
import { getContactFolderName } from 'src/logic-functions/utils/get-contact-folder-name.util';
import { syncContactDeltaPagesOrThrow } from 'src/logic-functions/utils/sync-contact-delta-pages-or-throw.util';

type OutlookContactsSyncConnectionResult =
  | ({ success: true; folderName: string } & ContactSyncCounts)
  | { success: true; skipped: string }
  | { success: false; error: string };

const buildSyncStateKey = (connectedAccountId: string) =>
  `sync-state:${connectedAccountId}`;

const isMicrosoftGraphStatus = (error: unknown, status: number) =>
  error instanceof MicrosoftGraphRequestError && error.status === status;

export const outlookContactsSyncConnectionHandler = async ({
  connectedAccountId,
}: {
  connectedAccountId?: string;
}): Promise<OutlookContactsSyncConnectionResult> => {
  if (!isNonEmptyString(connectedAccountId)) {
    return { success: false, error: 'connectedAccountId is required' };
  }

  try {
    const connection = await getConnection(connectedAccountId);

    if (!isNonEmptyString(connection.accessToken)) {
      return {
        success: false,
        error: `Connection ${connection.id} has no access token`,
      };
    }

    const accessToken = connection.accessToken;
    const syncStateKey = buildSyncStateKey(connectedAccountId);
    const folderName = await getContactFolderName(connection.userWorkspaceId);
    const folderId = await findContactFolderId({ accessToken, folderName });

    if (!isDefined(folderId)) {
      await kv.delete(syncStateKey);

      return {
        success: true,
        skipped: `No Outlook contact folder named "${folderName}"`,
      };
    }

    const syncState = await kv.get<ContactSyncState>(syncStateKey);
    const initialUrl = buildInitialContactDeltaUrl(folderId);
    const coreApiClient = new CoreApiClient({ runAs: 'application' });
    const syncFrom = (startUrl: string) =>
      syncContactDeltaPagesOrThrow({ coreApiClient, accessToken, startUrl });

    const result =
      syncState?.folderId === folderId
        ? await syncFrom(syncState.deltaLink).catch((error: unknown) => {
            // Graph expires delta links it has not seen used for a while.
            if (isMicrosoftGraphStatus(error, 410)) {
              return syncFrom(initialUrl);
            }

            throw error;
          })
        : await syncFrom(initialUrl);

    await kv.set<ContactSyncState>(syncStateKey, {
      folderId,
      deltaLink: result.deltaLink,
    });

    return { success: true, folderName, ...result.counts };
  } catch (error) {
    if (error instanceof AppConnectionAuthFailedError) {
      return { success: true, skipped: error.message };
    }

    if (isMicrosoftGraphStatus(error, 401)) {
      await reportConnectionAuthFailure({
        connectionId: connectedAccountId,
        reason: 'Microsoft rejected the access token',
      });

      return {
        success: false,
        error: 'Microsoft rejected the access token, the user must reconnect',
      };
    }

    throw error;
  }
};

export default defineLogicFunction({
  universalIdentifier: OUTLOOK_CONTACTS_SYNC_CONNECTION_UNIVERSAL_IDENTIFIER,
  name: 'outlook-contacts-sync-connection',
  description:
    'Imports the changed contacts of one Outlook contact folder into People, right after the account is connected and then on every sync.',
  timeoutSeconds: 900,
  handler: outlookContactsSyncConnectionHandler,
});
