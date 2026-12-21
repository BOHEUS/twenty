import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { useRecordCalendarContextOrThrow } from '@/object-record/record-calendar/contexts/RecordCalendarContext';
import { getRecordCalendarOrderBy } from '@/object-record/record-calendar/utils/getRecordCalendarOrderBy';
import { recordIndexCalendarFieldMetadataIdComponentState } from '@/object-record/record-index/states/recordIndexCalendarFieldMetadataIdComponentState';
import { currentRecordSortsComponentState } from '@/object-record/record-sort/states/currentRecordSortsComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';

export const useRecordCalendarOrderBy = () => {
  const { objectMetadataItem } = useRecordCalendarContextOrThrow();
  const { objectMetadataItems } = useObjectMetadataItems();

  const recordIndexCalendarFieldMetadataId = useAtomComponentStateValue(
    recordIndexCalendarFieldMetadataIdComponentState,
  );

  const currentRecordSorts = useAtomComponentStateValue(
    currentRecordSortsComponentState,
  );

  return getRecordCalendarOrderBy({
    objectMetadataItem,
    objectMetadataItems,
    calendarFieldMetadataItem: objectMetadataItem.fields.find(
      (field) => field.id === recordIndexCalendarFieldMetadataId,
    ),
    recordSorts: currentRecordSorts,
  });
};
