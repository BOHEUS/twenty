import { normalizeDomain } from 'src/logic-functions/utils/normalize-domain';
import { toText } from 'src/logic-functions/utils/to-text';
import { type CompanyNode } from 'src/types/company-node';
import { type HunterCompanyMatchParams } from 'src/types/hunter-company-match-params';

export const extractCompanyMatchParams = ({
  node,
}: {
  node: CompanyNode;
}): HunterCompanyMatchParams | undefined => {
  const domain = normalizeDomain(node.domainName?.primaryLinkUrl);

  if (domain !== undefined) {
    return { domain };
  }

  const name = toText(node.name);

  return name === undefined ? undefined : { name };
};
