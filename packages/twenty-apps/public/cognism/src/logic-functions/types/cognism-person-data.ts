import { type CognismMatchInfo } from 'src/logic-functions/types/cognism-match-info';
import { type CognismPhoneNumber } from 'src/logic-functions/types/cognism-phone-number';

export type CognismPersonData = {
  match?: CognismMatchInfo | null;
  uuid?: string | null;
  redeemUuid?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
  title?: string | null;
  linkedin?: string | null;
  companyName?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  demographics?: {
    seniority?: string | null;
    department?: string[] | null;
    isCxo?: boolean | null;
  } | null;
  contacts?: {
    email?: { handle?: string | null; quality?: string | null } | null;
    directPhone?: CognismPhoneNumber | null;
    mobilePhone?: CognismPhoneNumber[] | null;
  } | null;
  skill?: string[] | null;
  education?: unknown[] | null;
  pastCompany?: unknown[] | null;
  jobJoinEvent?: { at?: string | null; jobTitle?: string | null } | null;
  jobLeaveEvent?: { at?: string | null; jobTitle?: string | null } | null;
  jobTransitionEvent?: unknown;
};
