import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { COMPANY_REVENUE_RANGE_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_REVENUE_RANGE_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  name: 'fullEnrichRevenueRange',
  type: FieldType.TEXT,
  label: 'Revenue Range',
  description:
    "Estimated annual revenue range, such as $10M-$50M. Twenty's annual revenue field holds one amount, so the range is kept as text.",
  icon: 'IconCash',
  isNullable: true,
  isUIEditable: false,
});
