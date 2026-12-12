import {
  defineCommandMenuItem,
  isSelectAll,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  ENRICH_COMPANIES_COMMAND_MENU_ITEM_UNIVERSAL_IDENTIFIER,
  ENRICH_COMPANIES_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineCommandMenuItem({
  universalIdentifier: ENRICH_COMPANIES_COMMAND_MENU_ITEM_UNIVERSAL_IDENTIFIER,
  label: 'Enrich with FullEnrich',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  frontComponentUniversalIdentifier:
    ENRICH_COMPANIES_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression: !isSelectAll,
});
