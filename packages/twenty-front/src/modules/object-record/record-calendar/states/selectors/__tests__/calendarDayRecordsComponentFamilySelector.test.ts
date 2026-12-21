import { calendarDayRecordIdsComponentFamilySelector } from '@/object-record/record-calendar/states/selectors/calendarDayRecordsComponentFamilySelector';
import { recordIndexCalendarFieldMetadataIdComponentState } from '@/object-record/record-index/states/recordIndexCalendarFieldMetadataIdComponentState';
import { recordIndexRecordIdsByGroupComponentFamilyState } from '@/object-record/record-index/states/recordIndexRecordIdsByGroupComponentFamilyState';
import { NO_RECORD_GROUP_FAMILY_KEY } from '@/object-record/record-index/states/selectors/recordIndexAllRecordIdsComponentSelector';
import { currentRecordSortsComponentState } from '@/object-record/record-sort/states/currentRecordSortsComponentState';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { createStore } from 'jotai';
import { Temporal } from 'temporal-polyfill';
import {
  FieldMetadataType,
  ViewSortDirection,
} from '~/generated-metadata/graphql';
import { getTestEnrichedObjectMetadataItemsMock } from '~/testing/utils/getTestEnrichedObjectMetadataItemsMock';
import { setTestObjectMetadataItemsInMetadataStore } from '~/testing/utils/setTestObjectMetadataItemsInMetadataStore';

const instanceId = 'calendar-test';

const companyObjectMetadataItem = getTestEnrichedObjectMetadataItemsMock().find(
  (object) => object.nameSingular === 'company',
)!;

const getCompanyField = (fieldName: string) =>
  companyObjectMetadataItem.fields.find((field) => field.name === fieldName)!;

const createCalendarStore = (fieldType: FieldMetadataType) => {
  const store = createStore();
  const objectMetadataItem = companyObjectMetadataItem;
  const calendarField = {
    ...getCompanyField('createdAt'),
    type: fieldType,
  };
  setTestObjectMetadataItemsInMetadataStore(store, [
    {
      ...objectMetadataItem,
      fields: objectMetadataItem.fields.map((field) =>
        field.id === calendarField.id ? calendarField : field,
      ),
    },
  ]);
  store.set(
    recordIndexCalendarFieldMetadataIdComponentState.atomFamily({ instanceId }),
    calendarField.id,
  );
  return store;
};

const setRecords = (
  store: ReturnType<typeof createStore>,
  records: { id: string; [fieldName: string]: unknown }[],
) => {
  for (const record of records) {
    store.set(recordStoreFamilyState.atomFamily(record.id), {
      ...record,
      __typename: 'Company',
    });
  }
  store.set(
    recordIndexRecordIdsByGroupComponentFamilyState.atomFamily({
      instanceId,
      familyKey: NO_RECORD_GROUP_FAMILY_KEY,
    }),
    records.map((record) => record.id),
  );
};

const getRecordIds = (store: ReturnType<typeof createStore>, day: string) =>
  store.get(
    calendarDayRecordIdsComponentFamilySelector.selectorFamily({
      instanceId,
      familyKey: {
        day: Temporal.PlainDate.from(day),
        timeZone: 'America/Los_Angeles',
      },
    }),
  );

describe('calendarDayRecordIdsComponentFamilySelector', () => {
  it('shows a Date record only on its selected date, ignoring other date fields', () => {
    const store = createCalendarStore(FieldMetadataType.DATE);
    store.set(recordStoreFamilyState.atomFamily('record-id'), {
      id: 'record-id',
      __typename: 'Company',
      createdAt: '2026-07-15',
      endAt: '2026-07-18',
    });
    store.set(
      recordIndexRecordIdsByGroupComponentFamilyState.atomFamily({
        instanceId,
        familyKey: NO_RECORD_GROUP_FAMILY_KEY,
      }),
      ['record-id'],
    );

    expect(getRecordIds(store, '2026-07-15')).toEqual(['record-id']);
    expect(getRecordIds(store, '2026-07-16')).toEqual([]);
  });

  it('groups DateTime records by the user day, not UTC or hour', () => {
    const store = createCalendarStore(FieldMetadataType.DATE_TIME);
    const records = [
      { id: 'early', createdAt: '2026-07-15T08:00:00Z', position: 2 },
      { id: 'late', createdAt: '2026-07-16T06:30:00Z', position: 1 },
      { id: 'next-day', createdAt: '2026-07-16T08:00:00Z', position: 3 },
      { id: 'invalid', createdAt: 'not-a-date', position: 4 },
    ];
    for (const record of records) {
      store.set(recordStoreFamilyState.atomFamily(record.id), {
        ...record,
        __typename: 'Company',
      });
    }
    store.set(
      recordIndexRecordIdsByGroupComponentFamilyState.atomFamily({
        instanceId,
        familyKey: NO_RECORD_GROUP_FAMILY_KEY,
      }),
      records.map((record) => record.id),
    );

    expect(getRecordIds(store, '2026-07-15')).toEqual(['early', 'late']);
    expect(getRecordIds(store, '2026-07-16')).toEqual(['next-day']);
  });

  it('orders a day by time, then position, when the view has no sort', () => {
    const store = createCalendarStore(FieldMetadataType.DATE_TIME);
    setRecords(store, [
      { id: 'afternoon', createdAt: '2026-07-15T22:00:00Z', position: 1 },
      { id: 'morning-second', createdAt: '2026-07-15T17:00:00Z', position: 3 },
      { id: 'morning-first', createdAt: '2026-07-15T17:00:00Z', position: 2 },
    ]);

    expect(getRecordIds(store, '2026-07-15')).toEqual([
      'morning-first',
      'morning-second',
      'afternoon',
    ]);
  });

  it('orders a day by the view sort when there is one', () => {
    const store = createCalendarStore(FieldMetadataType.DATE_TIME);
    setRecords(store, [
      { id: 'morning', createdAt: '2026-07-15T17:00:00Z', employees: 10 },
      { id: 'afternoon', createdAt: '2026-07-15T22:00:00Z', employees: 50 },
    ]);
    store.set(currentRecordSortsComponentState.atomFamily({ instanceId }), [
      {
        id: 'sort-id',
        fieldMetadataId: getCompanyField('employees').id,
        direction: ViewSortDirection.DESC,
      },
    ]);

    expect(getRecordIds(store, '2026-07-15')).toEqual(['afternoon', 'morning']);
  });
});
