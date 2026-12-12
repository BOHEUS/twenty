const TRUTHY_VALUES = new Set(['true', '1', 'yes', 'on']);

export const isIdentifyByEmailEnabled = (): boolean =>
  TRUTHY_VALUES.has(
    (process.env.CRUSTDATA_IDENTIFY_BY_EMAIL_ENABLED ?? '')
      .trim()
      .toLowerCase(),
  );
