export type GraphContact = {
  id: string;
  givenName?: string | null;
  surname?: string | null;
  displayName?: string | null;
  emailAddresses?: { address?: string | null }[] | null;
  mobilePhone?: string | null;
  businessPhones?: string[] | null;
  jobTitle?: string | null;
  companyName?: string | null;
  '@removed'?: { reason?: string };
};
