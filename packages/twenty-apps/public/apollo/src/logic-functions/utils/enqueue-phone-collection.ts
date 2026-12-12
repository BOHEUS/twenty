import { enqueueJobs } from 'twenty-sdk/logic-function';

import { APOLLO_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIERS } from 'src/constants/universal-identifiers';

export const PHONE_COLLECTION_DELAY_MS = 60_000;
export const PHONE_COLLECTION_MAX_ATTEMPTS = 10;

export type PhoneCollectionPayload = {
  requestId: string;
  userWorkspaceId: string | null;
  attempt: number;
};

export const enqueuePhoneCollection = async ({
  requestId,
  userWorkspaceId,
  attempt = 1,
}: Omit<PhoneCollectionPayload, 'attempt'> & {
  attempt?: number;
}): Promise<void> => {
  await enqueueJobs({
    logicFunctionUniversalIdentifier:
      APOLLO_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIERS.collectPhoneNumbers,
    jobs: [
      {
        jobId: `apollo-phones-${requestId}-${attempt}`,
        payload: { requestId, userWorkspaceId, attempt },
      },
    ],
    delayMs: PHONE_COLLECTION_DELAY_MS,
    retryLimit: 2,
  });
};
