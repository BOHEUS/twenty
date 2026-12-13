import { isNonEmptyString } from '@sniptt/guards';
import { MetadataApiClient } from 'twenty-client-sdk/metadata';

import {
  CONTACT_FOLDER_NAME_APP_VARIABLE_NAME,
  DEFAULT_CONTACT_FOLDER_NAME,
} from 'src/constants/outlook-contacts.constant';

export const getContactFolderName = async (
  userWorkspaceId: string | null,
): Promise<string> => {
  const { myUserApplicationVariables } = await new MetadataApiClient({
    runAs: 'application',
  }).query({
    myUserApplicationVariables: {
      userWorkspaceId: true,
      variables: { key: true, value: true },
    },
  });

  const folderName = myUserApplicationVariables
    .find((member) => member.userWorkspaceId === userWorkspaceId)
    ?.variables.find(({ key }) => key === CONTACT_FOLDER_NAME_APP_VARIABLE_NAME)
    ?.value?.trim();

  return isNonEmptyString(folderName)
    ? folderName
    : DEFAULT_CONTACT_FOLDER_NAME;
};
