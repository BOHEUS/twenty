export const OUTLOOK_CONTACTS_USER_PROVIDER_NAME = 'outlook-contacts-user';

export const MICROSOFT_CLIENT_ID_SERVER_VARIABLE_NAME = 'MICROSOFT_CLIENT_ID';
export const MICROSOFT_CLIENT_SECRET_SERVER_VARIABLE_NAME =
  'MICROSOFT_CLIENT_SECRET';

export const CONTACT_FOLDER_NAME_APP_VARIABLE_NAME = 'CONTACT_FOLDER_NAME';
export const DEFAULT_CONTACT_FOLDER_NAME = 'CRM';

export const MICROSOFT_GRAPH_BASE_URL = 'https://graph.microsoft.com/v1.0';
export const MICROSOFT_GRAPH_HOST = 'graph.microsoft.com';
export const MICROSOFT_GRAPH_CONTACTS_READ_SCOPE =
  'https://graph.microsoft.com/Contacts.Read';

export const TWENTY_QUERY_MAX_RECORDS = 200;

// Each page is matched against People in one query capped at TWENTY_QUERY_MAX_RECORDS.
export const MICROSOFT_GRAPH_PAGE_SIZE = 50;

export const SYNC_JOB_BATCH_SIZE = 100;
export const SYNC_SPREAD_MILLISECONDS = 10 * 60 * 1000;
