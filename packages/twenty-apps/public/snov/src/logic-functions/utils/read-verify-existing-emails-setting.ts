import { SNOV_VERIFY_EXISTING_EMAILS_VARIABLE_NAME } from 'src/constants/application-variable-names';

export const readVerifyExistingEmailsSetting = (): boolean =>
  process.env[SNOV_VERIFY_EXISTING_EMAILS_VARIABLE_NAME]?.trim() === 'true';
