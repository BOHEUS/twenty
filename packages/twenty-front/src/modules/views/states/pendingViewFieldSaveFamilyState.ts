import { createAtomFamilyState } from '@/ui/utilities/state/jotai/utils/createAtomFamilyState';

export const pendingViewFieldSaveFamilyState = createAtomFamilyState<
  Promise<void> | null,
  { viewId: string }
>({
  key: 'pendingViewFieldSaveFamilyState',
  defaultValue: null,
});
