import { sortByRecordGqlOrderBy } from '@/apollo/optimistic-effect/utils/sortByRecordGqlOrderBy';
import { objectMetadataItemsSelector } from '@/object-metadata/states/objectMetadataItemsSelector';

import { RecordCalendarComponentInstanceContext } from '@/object-record/record-calendar/states/contexts/RecordCalendarComponentInstanceContext';
import { recordIndexCalendarFieldMetadataIdComponentState } from '@/object-record/record-index/states/recordIndexCalendarFieldMetadataIdComponentState';
import { getRecordCalendarOrderBy } from '@/object-record/record-calendar/utils/getRecordCalendarOrderBy';
import { recordIndexRecordIdsByGroupComponentFamilyState } from '@/object-record/record-index/states/recordIndexRecordIdsByGroupComponentFamilyState';
import { NO_RECORD_GROUP_FAMILY_KEY } from '@/object-record/record-index/states/selectors/recordIndexAllRecordIdsComponentSelector';
import { currentRecordSortsComponentState } from '@/object-record/record-sort/states/currentRecordSortsComponentState';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { createAtomComponentFamilySelector } from '@/ui/utilities/state/jotai/utils/createAtomComponentFamilySelector';
import { isNonEmptyString } from '@sniptt/guards';

import { Temporal } from 'temporal-polyfill';
import { isDefined, isPlainObject, isSamePlainDate } from 'twenty-shared/utils';
import { FieldMetadataType } from '~/generated-metadata/graphql';

export const calendarDayRecordIdsComponentFamilySelector =
  createAtomComponentFamilySelector<
    string[],
    { day: Temporal.PlainDate; timeZone: string }
  >({
    key: 'calendarDayRecordsComponentFamilySelector',
    componentInstanceContext: RecordCalendarComponentInstanceContext,
    get:
      ({ instanceId, familyKey: { day, timeZone } }) =>
      ({ get }) => {
        const calendarFieldMetadataId = get(
          recordIndexCalendarFieldMetadataIdComponentState,
          { instanceId },
        );

        const objectMetadataItems = get(objectMetadataItemsSelector);
        const objectMetadataItem = objectMetadataItems.find(
          (objectMetadataItem) =>
            objectMetadataItem.fields.some(
              (fieldMetadataItem) =>
                fieldMetadataItem.id === calendarFieldMetadataId,
            ),
        );

        if (!isDefined(objectMetadataItem)) {
          return [];
        }

        const fieldMetadataItem = objectMetadataItem.fields.find(
          (fieldMetadataItem) =>
            fieldMetadataItem.id === calendarFieldMetadataId,
        );

        if (!isDefined(fieldMetadataItem)) {
          return [];
        }

        const allRecordIds = get(
          recordIndexRecordIdsByGroupComponentFamilyState,
          { instanceId, familyKey: NO_RECORD_GROUP_FAMILY_KEY },
        );

        const recordIds = allRecordIds.filter((recordId) => {
          const record = get(recordStoreFamilyState, recordId);

          const recordDate = record?.[fieldMetadataItem.name];

          if (!isNonEmptyString(recordDate)) {
            return false;
          }

          try {
            const recordDay =
              fieldMetadataItem.type === FieldMetadataType.DATE
                ? Temporal.PlainDate.from(recordDate)
                : Temporal.Instant.from(recordDate)
                    .toZonedDateTimeISO(timeZone)
                    .toPlainDate();

            return isSamePlainDate(day, recordDay);
          } catch {
            return false;
          }
        });

        // The group-by cache does not keep its order through optimistic updates
        return sortByRecordGqlOrderBy({
          items: recordIds,
          orderBy: getRecordCalendarOrderBy({
            objectMetadataItem,
            objectMetadataItems,
            calendarFieldMetadataItem: fieldMetadataItem,
            recordSorts: get(currentRecordSortsComponentState, { instanceId }),
          }),
          readFieldValue: (recordId, fieldPath) =>
            fieldPath.reduce<unknown>(
              (value, fieldName) =>
                isPlainObject(value) ? value[fieldName] : undefined,
              get(recordStoreFamilyState, recordId),
            ),
          objectMetadataItem,
          objectMetadataItems,
        });
      },
  });
