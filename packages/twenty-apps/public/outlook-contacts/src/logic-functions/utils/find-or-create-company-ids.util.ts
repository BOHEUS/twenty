import { isNonEmptyString } from '@sniptt/guards';
import { type CoreApiClient } from 'twenty-client-sdk/core';

import { TWENTY_QUERY_MAX_RECORDS } from 'src/constants/outlook-contacts.constant';

type CompanyNode = { id: string; name?: string | null };

export const findOrCreateCompanyIds = async ({
  coreApiClient,
  companyNames,
}: {
  coreApiClient: CoreApiClient;
  companyNames: string[];
}): Promise<Map<string, string>> => {
  const uniqueCompanyNames = [...new Set(companyNames)];
  const companyIdByName = new Map<string, string>();

  if (uniqueCompanyNames.length === 0) {
    return companyIdByName;
  }

  const result = (await coreApiClient.query({
    companies: {
      __args: {
        filter: { name: { in: uniqueCompanyNames } },
        orderBy: [{ createdAt: 'AscNullsLast' }],
        first: TWENTY_QUERY_MAX_RECORDS,
      },
      edges: { node: { id: true, name: true } },
    },
  })) as { companies?: { edges?: { node: CompanyNode }[] } };

  for (const { node } of result.companies?.edges ?? []) {
    if (isNonEmptyString(node.name) && !companyIdByName.has(node.name)) {
      companyIdByName.set(node.name, node.id);
    }
  }

  const missingCompanyNames = uniqueCompanyNames.filter(
    (companyName) => !companyIdByName.has(companyName),
  );

  if (missingCompanyNames.length > 0) {
    const { createCompanies } = (await coreApiClient.mutation({
      createCompanies: {
        __args: { data: missingCompanyNames.map((name) => ({ name })) },
        id: true,
        name: true,
      },
    })) as { createCompanies: CompanyNode[] };

    for (const company of createCompanies) {
      if (isNonEmptyString(company.name)) {
        companyIdByName.set(company.name, company.id);
      }
    }
  }

  return companyIdByName;
};
