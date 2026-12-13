import { MICROSOFT_GRAPH_BASE_URL } from 'src/constants/outlook-contacts.constant';

const CONTACT_FIELDS = [
  'givenName',
  'surname',
  'displayName',
  'emailAddresses',
  'mobilePhone',
  'businessPhones',
  'jobTitle',
  'companyName',
];

export const buildInitialContactDeltaUrl = (folderId: string): string => {
  const url = new URL(
    `${MICROSOFT_GRAPH_BASE_URL}/me/contactFolders/${encodeURIComponent(folderId)}/contacts/delta`,
  );

  url.searchParams.set('$select', CONTACT_FIELDS.join(','));

  return url.toString();
};
