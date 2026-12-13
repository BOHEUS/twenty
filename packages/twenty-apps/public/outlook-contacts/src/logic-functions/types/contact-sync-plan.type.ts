import { type PersonFields } from 'src/logic-functions/types/person-fields.type';

export type PersonToCreate = {
  microsoftContactId: string;
  fields: PersonFields;
  companyName: string | null;
};

export type PersonToUpdate = {
  id: string;
  microsoftContactId: string;
  fields: Omit<PersonFields, 'emails'>;
  companyName: string | null;
};

export type ContactSyncPlan = {
  peopleToCreate: PersonToCreate[];
  peopleToUpdate: PersonToUpdate[];
  personIdsToUnlink: string[];
};
