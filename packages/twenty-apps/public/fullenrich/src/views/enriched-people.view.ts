import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewType,
} from 'twenty-sdk/define';

import {
  ENRICHED_PEOPLE_VIEW_UNIVERSAL_IDENTIFIER,
  PERSON_ABOUT_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_CURRENT_ROLE_STARTED_AT_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_EDUCATIONS_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_EMPLOYMENT_HISTORY_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_ENRICHED_AT_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_FULLENRICH_ID_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_HEADLINE_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_JOB_FUNCTION_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_JOB_SUB_FUNCTION_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_LANGUAGES_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_LINKEDIN_CONNECTION_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_LOCATION_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_SENIORITY_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_SKILLS_FIELD_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineView({
  universalIdentifier: ENRICHED_PEOPLE_VIEW_UNIVERSAL_IDENTIFIER,
  name: 'Enriched (FullEnrich)',
  icon: 'IconSparkles',
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: ViewType.TABLE,
  fields: [
    {
      universalIdentifier: '2a103ee8-b42c-44c4-9ee0-e92ed2628f4b',
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.fields.name
          .universalIdentifier,
      position: 0,
      isVisible: true,
    },
    {
      universalIdentifier: '17c1ffec-a275-4374-8386-c0d1a150c5e1',
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.fields.jobTitle
          .universalIdentifier,
      position: 1,
      isVisible: true,
    },
    {
      universalIdentifier: 'ae954c34-840c-4915-ad53-6c389707502f',
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.fields.company
          .universalIdentifier,
      position: 2,
      isVisible: true,
    },
    {
      universalIdentifier: 'e9fdfc95-54ab-4ad4-be06-849d7c417430',
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.fields.emails
          .universalIdentifier,
      position: 3,
      isVisible: true,
    },
    {
      universalIdentifier: '58c291ce-7ac9-4bd0-a9be-e8207f0682c7',
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.fields.phones
          .universalIdentifier,
      position: 4,
      isVisible: true,
    },
    {
      universalIdentifier: 'c05dca77-4fea-4462-843c-fc3006984a7f',
      fieldMetadataUniversalIdentifier:
        PERSON_HEADLINE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
    },
    {
      universalIdentifier: '06805d93-9d06-4e1f-8bed-c3c7f197cec2',
      fieldMetadataUniversalIdentifier: PERSON_ABOUT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
    },
    {
      universalIdentifier: 'd6ce8972-4253-4f84-b08e-01fea09efdaa',
      fieldMetadataUniversalIdentifier:
        PERSON_LOCATION_FIELD_UNIVERSAL_IDENTIFIER,
      position: 7,
      isVisible: true,
    },
    {
      universalIdentifier: 'b6d39bfa-847c-4005-8ae9-be468f598962',
      fieldMetadataUniversalIdentifier:
        PERSON_SENIORITY_FIELD_UNIVERSAL_IDENTIFIER,
      position: 8,
      isVisible: true,
    },
    {
      universalIdentifier: 'bd50b01b-9bef-4d95-a971-3fe36b16a040',
      fieldMetadataUniversalIdentifier:
        PERSON_JOB_FUNCTION_FIELD_UNIVERSAL_IDENTIFIER,
      position: 9,
      isVisible: true,
    },
    {
      universalIdentifier: '5916f156-2e3d-4846-8d38-fb61195f8603',
      fieldMetadataUniversalIdentifier:
        PERSON_JOB_SUB_FUNCTION_FIELD_UNIVERSAL_IDENTIFIER,
      position: 10,
      isVisible: true,
    },
    {
      universalIdentifier: 'bc0de3ce-2867-4bee-989a-2d1c8b6d044c',
      fieldMetadataUniversalIdentifier:
        PERSON_CURRENT_ROLE_STARTED_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 11,
      isVisible: true,
    },
    {
      universalIdentifier: 'a1571cfa-d053-4b66-b87a-bc131c0e78d6',
      fieldMetadataUniversalIdentifier:
        PERSON_EMPLOYMENT_HISTORY_FIELD_UNIVERSAL_IDENTIFIER,
      position: 12,
      isVisible: true,
    },
    {
      universalIdentifier: 'f2f7208b-8c35-4412-9939-0b393bac40ad',
      fieldMetadataUniversalIdentifier:
        PERSON_EDUCATIONS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 13,
      isVisible: true,
    },
    {
      universalIdentifier: '07a785e3-5099-431b-995f-2c333966e8fc',
      fieldMetadataUniversalIdentifier:
        PERSON_SKILLS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 14,
      isVisible: true,
    },
    {
      universalIdentifier: '240f43f7-0216-4ffc-9762-a4e5403fb147',
      fieldMetadataUniversalIdentifier:
        PERSON_LANGUAGES_FIELD_UNIVERSAL_IDENTIFIER,
      position: 15,
      isVisible: true,
    },
    {
      universalIdentifier: '440d9d92-9620-4f32-9f7d-9de50edf87f5',
      fieldMetadataUniversalIdentifier:
        PERSON_LINKEDIN_CONNECTION_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 16,
      isVisible: true,
    },
    {
      universalIdentifier: '6ab9479b-665f-4af2-b6c4-b6f1f8e5f8a2',
      fieldMetadataUniversalIdentifier:
        PERSON_ENRICHED_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 17,
      isVisible: true,
    },
    {
      universalIdentifier: '71c75a9a-8596-4a76-967b-b1a59b2b72b1',
      fieldMetadataUniversalIdentifier:
        PERSON_FULLENRICH_ID_FIELD_UNIVERSAL_IDENTIFIER,
      position: 18,
      isVisible: true,
    },
  ],
});
