export type PersonFields = {
  name: { firstName: string; lastName: string };
  emails?: { primaryEmail: string; additionalEmails: string[] };
  phones?: { primaryPhoneNumber: string };
  jobTitle?: string;
};
