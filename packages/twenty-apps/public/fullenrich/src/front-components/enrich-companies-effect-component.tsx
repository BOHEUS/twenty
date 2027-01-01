import { defineFrontComponent } from 'twenty-sdk/define';
import { Command, useSelectedRecordIds } from 'twenty-sdk/front-component';

import { callEnrichLogicFunction } from 'src/front-components/utils/call-enrich-logic-function.util';
import {
  ENRICH_COMPANIES_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  ENRICH_COMPANIES_FUNCTION_PATH,
} from 'src/constants/universal-identifiers';

const EnrichCompanies = () => {
  const recordIds = useSelectedRecordIds();

  return (
    <Command
      execute={() =>
        callEnrichLogicFunction({
          path: ENRICH_COMPANIES_FUNCTION_PATH,
          recordIds,
        })
      }
    />
  );
};

export default defineFrontComponent({
  universalIdentifier: ENRICH_COMPANIES_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'enrich-companies-effect',
  description:
    'Sends the companies selected in the command menu to the enrich-companies logic function',
  component: EnrichCompanies,
  isHeadless: true,
});
