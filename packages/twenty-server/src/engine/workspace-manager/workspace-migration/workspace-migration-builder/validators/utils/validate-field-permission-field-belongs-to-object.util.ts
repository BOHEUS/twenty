import { msg, t } from '@lingui/core/macro';
import { isDefined } from 'twenty-shared/utils';

import { PermissionsExceptionCode } from 'src/engine/permissions/permissions.exception';
import { type UniversalFlatFieldMetadata } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-field-metadata.type';
import { type UniversalFlatFieldPermission } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-field-permission.type';
import { type FlatEntityValidationError } from 'src/engine/workspace-manager/workspace-migration/workspace-migration-builder/builders/types/failed-flat-entity-validation.type';

export const validateFieldPermissionFieldBelongsToObject = ({
  flatFieldPermission,
  flatFieldMetadata,
}: {
  flatFieldPermission: Pick<
    UniversalFlatFieldPermission,
    'objectMetadataUniversalIdentifier'
  >;
  flatFieldMetadata:
    | Pick<UniversalFlatFieldMetadata, 'objectMetadataUniversalIdentifier'>
    | undefined;
}): FlatEntityValidationError[] => {
  if (
    !isDefined(flatFieldMetadata) ||
    flatFieldMetadata.objectMetadataUniversalIdentifier ===
      flatFieldPermission.objectMetadataUniversalIdentifier
  ) {
    return [];
  }

  return [
    {
      code: PermissionsExceptionCode.INVALID_SETTING,
      message: t`Field must belong to the object of the field permission`,
      userFriendlyMessage: msg`The field must belong to the selected object`,
    },
  ];
};
