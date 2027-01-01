import { defineFrontComponent } from 'twenty-sdk/define';
import { Command, useSelectedRecordIds } from 'twenty-sdk/front-component';

import { callEnrichLogicFunction } from 'src/front-components/utils/call-enrich-logic-function.util';
import {
  ENRICH_PEOPLE_FUNCTION_PATH,
  ENRICH_PEOPLE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

const EnrichPeople = () => {
  const recordIds = useSelectedRecordIds();

  return (
    <Command
      execute={() =>
        callEnrichLogicFunction({
          path: ENRICH_PEOPLE_FUNCTION_PATH,
          recordIds,
        })
      }
    />
  );
};

export default defineFrontComponent({
  universalIdentifier: ENRICH_PEOPLE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'enrich-people-effect',
  description:
    'Sends the people selected in the command menu to the enrich logic function',
  component: EnrichPeople,
  isHeadless: true,
});
