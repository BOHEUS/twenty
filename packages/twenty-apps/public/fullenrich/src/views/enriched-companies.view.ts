import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewType,
} from 'twenty-sdk/define';

import {
  COMPANY_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_ENRICHED_AT_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_FULLENRICH_ID_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_HEADCOUNT_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_HEADCOUNT_RANGE_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_INDUSTRY_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_LINKEDIN_FOLLOWER_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_LOGO_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_OFFICE_LOCATIONS_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_REVENUE_RANGE_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_SPECIALTIES_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
  COMPANY_YEAR_FOUNDED_FIELD_UNIVERSAL_IDENTIFIER,
  ENRICHED_COMPANIES_VIEW_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineView({
  universalIdentifier: ENRICHED_COMPANIES_VIEW_UNIVERSAL_IDENTIFIER,
  name: 'Enriched (FullEnrich)',
  icon: 'IconSparkles',
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: ViewType.TABLE,
  fields: [
    {
      universalIdentifier: '17781e7c-fe5e-4beb-a138-d85263754bbf',
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.fields.name
          .universalIdentifier,
      position: 0,
      isVisible: true,
    },
    {
      universalIdentifier: '5d525c80-e41c-4979-a752-407f79e6fc82',
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.fields.domainName
          .universalIdentifier,
      position: 1,
      isVisible: true,
    },
    {
      universalIdentifier: '6d3525bf-5e04-4759-b266-347dbf5d3f13',
      fieldMetadataUniversalIdentifier:
        COMPANY_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
    },
    {
      universalIdentifier: '7ddf8655-0234-445a-b7d0-0aac3f806922',
      fieldMetadataUniversalIdentifier:
        COMPANY_INDUSTRY_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
    },
    {
      universalIdentifier: '86836e9a-7df8-45e7-ba16-f0c7f4836090',
      fieldMetadataUniversalIdentifier:
        COMPANY_HEADCOUNT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
    },
    {
      universalIdentifier: '90c9ce03-7282-4c61-bcdd-1729fd88d66a',
      fieldMetadataUniversalIdentifier:
        COMPANY_HEADCOUNT_RANGE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
    },
    {
      universalIdentifier: '7ba3a5d7-38d7-4105-a859-86968e005976',
      fieldMetadataUniversalIdentifier: COMPANY_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
    },
    {
      universalIdentifier: '868c712c-d5fc-427e-94a9-ffe7e6be4fed',
      fieldMetadataUniversalIdentifier:
        COMPANY_SPECIALTIES_FIELD_UNIVERSAL_IDENTIFIER,
      position: 7,
      isVisible: true,
    },
    {
      universalIdentifier: 'e71c8a28-740b-46f9-87e4-e5401d48cea6',
      fieldMetadataUniversalIdentifier:
        COMPANY_YEAR_FOUNDED_FIELD_UNIVERSAL_IDENTIFIER,
      position: 8,
      isVisible: true,
    },
    {
      universalIdentifier: 'd7430dcd-d7fa-4fda-86f8-5e90bf7a108d',
      fieldMetadataUniversalIdentifier: COMPANY_LOGO_FIELD_UNIVERSAL_IDENTIFIER,
      position: 9,
      isVisible: true,
    },
    {
      universalIdentifier: '5feccf30-21e9-44d9-a30d-d87af6de3904',
      fieldMetadataUniversalIdentifier:
        COMPANY_OFFICE_LOCATIONS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 10,
      isVisible: true,
    },
    {
      universalIdentifier: '668341aa-5f7d-433f-b132-837672c48d6a',
      fieldMetadataUniversalIdentifier:
        COMPANY_LINKEDIN_FOLLOWER_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 11,
      isVisible: true,
    },
    {
      universalIdentifier: 'e12f9e2f-12f5-4b62-8bd9-56d61e509fad',
      fieldMetadataUniversalIdentifier:
        COMPANY_ENRICHED_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 12,
      isVisible: true,
    },
    {
      universalIdentifier: '282f9569-5ca7-4d3e-bb39-a9935fb2dcdf',
      fieldMetadataUniversalIdentifier:
        COMPANY_FULLENRICH_ID_FIELD_UNIVERSAL_IDENTIFIER,
      position: 13,
      isVisible: true,
    },
    {
      universalIdentifier: 'a021298a-0eca-4147-9027-6045d55eeb18',
      fieldMetadataUniversalIdentifier:
        COMPANY_REVENUE_RANGE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 14,
      isVisible: true,
    },
  ],
});
