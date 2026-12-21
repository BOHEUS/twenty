import { type Reference, type StoreObject } from '@apollo/client';
import { type FieldFunctionOptions } from '@apollo/client/cache';

import { type OrderByObjectMetadataItem } from '@/apollo/optimistic-effect/types/OrderByObjectMetadataItem';
import { sortByRecordGqlOrderBy } from '@/apollo/optimistic-effect/utils/sortByRecordGqlOrderBy';
import { type RecordGqlRefEdge } from '@/object-record/cache/types/RecordGqlRefEdge';
import { type RecordGqlOperationOrderBy } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

export const sortCachedObjectEdges = ({
  edges,
  orderBy,
  readCacheField,
  objectMetadataItem,
  objectMetadataItems,
}: {
  edges: RecordGqlRefEdge[];
  orderBy: RecordGqlOperationOrderBy;
  readCacheField: FieldFunctionOptions['readField'];
  objectMetadataItem: Pick<OrderByObjectMetadataItem, 'fields'>;
  objectMetadataItems: OrderByObjectMetadataItem[];
}) =>
  sortByRecordGqlOrderBy({
    items: edges,
    orderBy,
    readFieldValue: (edge, fieldPath) => {
      let value: unknown = edge.node;

      for (const fieldName of fieldPath) {
        if (!isDefined(value)) {
          return null;
        }

        value =
          readCacheField<unknown>(
            fieldName,
            value as Reference | StoreObject,
          ) ?? null;
      }

      return value;
    },
    objectMetadataItem,
    objectMetadataItems,
  });
