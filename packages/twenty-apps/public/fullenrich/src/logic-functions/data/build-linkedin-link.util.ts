import { isNonEmptyString } from '@sniptt/guards';

import { type FullEnrichSocialProfiles } from 'src/logic-functions/types/fullenrich.types';
import { type TwentyLinks } from 'src/logic-functions/types/twenty.types';

export const buildLinkedinLink = (
  professionalNetwork: FullEnrichSocialProfiles['professional_network'],
): TwentyLinks | undefined =>
  isNonEmptyString(professionalNetwork?.url)
    ? {
        primaryLinkLabel: professionalNetwork?.handle ?? '',
        primaryLinkUrl: professionalNetwork.url,
      }
    : undefined;
