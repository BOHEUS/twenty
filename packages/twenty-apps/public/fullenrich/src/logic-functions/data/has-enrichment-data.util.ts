import { isDefined } from 'twenty-sdk/utils';

import { buildTwentyEmails } from 'src/logic-functions/data/build-twenty-emails.util';
import { buildTwentyPhones } from 'src/logic-functions/data/build-twenty-phones.util';
import { type FullEnrichContactData } from 'src/logic-functions/types/fullenrich.types';

// FullEnrich also returns contacts it found nothing for, skipped as invalid or
// never processed because the batch was canceled or ran out of credits
export const hasEnrichmentData = ({
  profile,
  contact_info: contactInfo,
}: Pick<FullEnrichContactData, 'profile' | 'contact_info'>): boolean =>
  Object.values(profile ?? {}).some(isDefined) ||
  (isDefined(contactInfo) &&
    (isDefined(buildTwentyEmails(contactInfo)) ||
      isDefined(buildTwentyPhones(contactInfo))));
