import { MICROSOFT_GRAPH_BASE_URL } from 'src/constants/outlook-contacts.constant';
import { fetchMicrosoftGraphJsonOrThrow } from 'src/logic-functions/utils/fetch-microsoft-graph-json-or-throw.util';

const escapeODataString = (value: string): string => value.replace(/'/g, "''");

export const findContactFolderId = async ({
  accessToken,
  folderName,
}: {
  accessToken: string;
  folderName: string;
}): Promise<string | null> => {
  const url = new URL(`${MICROSOFT_GRAPH_BASE_URL}/me/contactFolders`);

  url.searchParams.set(
    '$filter',
    `displayName eq '${escapeODataString(folderName)}'`,
  );
  url.searchParams.set('$select', 'id');

  const { value } = await fetchMicrosoftGraphJsonOrThrow<{
    value: { id: string }[];
  }>({
    url: url.toString(),
    accessToken,
  });

  return value[0]?.id ?? null;
};
