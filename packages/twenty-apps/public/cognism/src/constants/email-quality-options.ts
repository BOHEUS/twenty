import { type SelectOptionMeta } from 'src/logic-functions/types/select-option-meta';

export const EMAIL_QUALITY_OPTIONS: readonly SelectOptionMeta[] = [
  { key: 'high', value: 'HIGH', label: 'High', color: 'green', position: 0 },
  {
    key: 'medium',
    value: 'MEDIUM',
    label: 'Medium',
    color: 'amber',
    position: 1,
  },
];
