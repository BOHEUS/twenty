import { useListenToMetadataOperationBrowserEvent } from '@/browser-event/hooks/useListenToMetadataOperationBrowserEvent';
import { useContextStoreObjectMetadataItemOrThrow } from '@/context-store/hooks/useContextStoreObjectMetadataItemOrThrow';
import { contextStoreCurrentViewIdComponentState } from '@/context-store/states/contextStoreCurrentViewIdComponentState';
import { useLoadRecordIndexStates } from '@/object-record/record-index/hooks/useLoadRecordIndexStates';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { viewFromViewIdFamilySelector } from '@/views/states/selectors/viewFromViewIdFamilySelector';
import { pendingViewFieldSaveFamilyState } from '@/views/states/pendingViewFieldSaveFamilyState';
import { useStore } from 'jotai';
import { isDefined } from 'twenty-shared/utils';
import { AllMetadataName } from '~/generated-metadata/graphql';

export const RecordIndexViewFieldsSSESyncEffect = () => {
  const store = useStore();

  const { syncRecordIndexViewFields } = useLoadRecordIndexStates();
  const { objectMetadataItem } = useContextStoreObjectMetadataItemOrThrow();

  const contextStoreCurrentViewId = useAtomComponentStateValue(
    contextStoreCurrentViewIdComponentState,
  );

  useListenToMetadataOperationBrowserEvent({
    metadataName: AllMetadataName.viewField,
    onMetadataOperationBrowserEvent: async () => {
      if (!isDefined(contextStoreCurrentViewId)) {
        return;
      }

      // Syncing mid-save would overwrite local changes the server has not confirmed yet
      const pendingViewFieldSaveAtom =
        pendingViewFieldSaveFamilyState.atomFamily({
          viewId: contextStoreCurrentViewId,
        });

      let pendingViewFieldSave = store.get(pendingViewFieldSaveAtom);

      while (isDefined(pendingViewFieldSave)) {
        await pendingViewFieldSave;
        pendingViewFieldSave = store.get(pendingViewFieldSaveAtom);
      }

      const currentView = store.get(
        viewFromViewIdFamilySelector.selectorFamily({
          viewId: contextStoreCurrentViewId,
        }),
      );

      if (!isDefined(currentView)) {
        return;
      }

      syncRecordIndexViewFields(currentView, objectMetadataItem);
    },
  });

  return null;
};
