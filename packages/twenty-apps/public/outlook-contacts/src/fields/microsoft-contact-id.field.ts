import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { MICROSOFT_CONTACT_ID_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MICROSOFT_CONTACT_ID_FIELD_UNIVERSAL_IDENTIFIER,
  name: 'microsoftContactId',
  label: 'Outlook contact ID',
  description: 'Id of the Outlook contact this person is imported from.',
  type: FieldType.TEXT,
  isUnique: true,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
});
