import { isContactEnrichmentEnabled } from 'src/logic-functions/utils/is-contact-enrichment-enabled';
import { isIdentifyByEmailEnabled } from 'src/logic-functions/utils/is-identify-by-email-enabled';
import { toText } from 'src/logic-functions/utils/to-text';
import { type BulkEnrichInput } from 'src/types/bulk-enrich-input';
import { type PersonEnrichParams } from 'src/types/person-enrich-params';
import { type PersonNode } from 'src/types/person-node';
import { isDefined } from 'src/utils/is-defined';

// Person enrich only matches on a profile URL. Without one, an email can be
// resolved to a profile through identify, which Crustdata enables per account,
// or else sent to contact enrichment for emails and phone numbers only.
export const extractPersonMatchParams = ({
  node,
  input,
}: {
  node: PersonNode;
  input: BulkEnrichInput;
}): PersonEnrichParams | undefined => {
  const enrichContactData =
    input.enrichContactData ?? isContactEnrichmentEnabled();
  const profileUrl = toText(node.linkedinLink?.primaryLinkUrl);

  if (isDefined(profileUrl)) {
    return { matchOn: 'profileUrl', profileUrl, enrichContactData };
  }

  const email = toText(node.emails?.primaryEmail);

  if (!isDefined(email)) {
    return undefined;
  }

  if (isIdentifyByEmailEnabled()) {
    return { matchOn: 'email', email, enrichContactData };
  }

  return enrichContactData
    ? { matchOn: 'businessEmail', businessEmail: email }
    : undefined;
};
