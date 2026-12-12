import { type ApolloApiResult } from 'src/logic-functions/types/apollo-api-result.type';
import { type ApolloRecord } from 'src/logic-functions/types/apollo-record.type';
import { callApolloApi } from 'src/logic-functions/utils/call-apollo-api';
import { readPhoneRequestId } from 'src/logic-functions/utils/read-phone-request-id';
import { pruneUndefined } from '../data/prune-undefined';
import { toJsonObject } from '../data/to-json';

export type ApolloPersonMatchParams = {
  email?: string;
  firstName?: string;
  lastName?: string;
  domain?: string;
  linkedinUrl?: string;
};

// Mobile numbers only arrive asynchronously; poll_only lets the app fetch them
// with its own token instead of trusting an unsigned webhook
export const REVEAL_PHONE_NUMBERS_QUERY = {
  reveal_phone_number: true,
  poll_only: true,
};

export const toApolloPersonDetail = (
  params: ApolloPersonMatchParams,
): Record<string, unknown> =>
  pruneUndefined({
    email: params.email,
    first_name: params.firstName,
    last_name: params.lastName,
    domain: params.domain,
    linkedin_url: params.linkedinUrl,
  });

export const fetchApolloPerson = async ({
  params,
  accessToken,
  revealPersonalEmails,
  revealPhoneNumbers = false,
}: {
  params: ApolloPersonMatchParams;
  accessToken: string;
  revealPersonalEmails: boolean;
  revealPhoneNumbers?: boolean;
}): Promise<ApolloApiResult<ApolloRecord | undefined>> => {
  const result = await callApolloApi({
    path: '/people/match',
    method: 'POST',
    accessToken,
    query: revealPhoneNumbers ? REVEAL_PHONE_NUMBERS_QUERY : undefined,
    body: {
      ...toApolloPersonDetail(params),
      reveal_personal_emails: revealPersonalEmails,
    },
  });

  if (!result.success) {
    return result;
  }

  return {
    success: true,
    data: toJsonObject(result.data.person),
    phoneRequestId: readPhoneRequestId(result.data),
  };
};
