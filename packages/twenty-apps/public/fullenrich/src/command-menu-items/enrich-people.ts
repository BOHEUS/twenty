import {
  defineCommandMenuItem,
  isSelectAll,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import {
  ENRICH_PEOPLE_COMMAND_MENU_ITEM_UNIVERSAL_IDENTIFIER,
  ENRICH_PEOPLE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineCommandMenuItem({
  universalIdentifier: ENRICH_PEOPLE_COMMAND_MENU_ITEM_UNIVERSAL_IDENTIFIER,
  label: 'Enrich with FullEnrich',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  frontComponentUniversalIdentifier:
    ENRICH_PEOPLE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression: !isSelectAll,
});
