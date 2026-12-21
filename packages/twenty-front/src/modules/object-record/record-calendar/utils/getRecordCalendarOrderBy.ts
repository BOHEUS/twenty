import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { turnSortsIntoOrderBy } from '@/object-record/object-sort-dropdown/utils/turnSortsIntoOrderBy';
import { type RecordSort } from '@/object-record/record-sort/types/RecordSort';
import { type RecordGqlOperationOrderBy } from 'twenty-shared/types';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';

export const getRecordCalendarOrderBy = ({
  objectMetadataItem,
  objectMetadataItems,
  calendarFieldMetadataItem,
  recordSorts,
}: {
  objectMetadataItem: EnrichedObjectMetadataItem;
  objectMetadataItems: EnrichedObjectMetadataItem[];
  calendarFieldMetadataItem: Pick<FieldMetadataItem, 'name'> | undefined;
  recordSorts: RecordSort[];
}): RecordGqlOperationOrderBy => {
  if (isNonEmptyArray(recordSorts) || !isDefined(calendarFieldMetadataItem)) {
    return turnSortsIntoOrderBy(
      objectMetadataItem,
      recordSorts,
      objectMetadataItems,
    );
  }

  return [
    { [calendarFieldMetadataItem.name]: 'AscNullsLast' },
    ...turnSortsIntoOrderBy(objectMetadataItem, [], objectMetadataItems),
  ];
};
