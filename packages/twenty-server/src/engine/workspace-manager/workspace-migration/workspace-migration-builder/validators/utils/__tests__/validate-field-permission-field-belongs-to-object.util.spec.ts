import { PermissionsExceptionCode } from 'src/engine/permissions/permissions.exception';
import { validateFieldPermissionFieldBelongsToObject } from 'src/engine/workspace-manager/workspace-migration/workspace-migration-builder/validators/utils/validate-field-permission-field-belongs-to-object.util';

describe('validateFieldPermissionFieldBelongsToObject', () => {
  it('should accept a field of the field permission object', () => {
    expect(
      validateFieldPermissionFieldBelongsToObject({
        flatFieldPermission: { objectMetadataUniversalIdentifier: 'company' },
        flatFieldMetadata: { objectMetadataUniversalIdentifier: 'company' },
      }),
    ).toEqual([]);
  });

  it('should reject a field of another object', () => {
    expect(
      validateFieldPermissionFieldBelongsToObject({
        flatFieldPermission: { objectMetadataUniversalIdentifier: 'person' },
        flatFieldMetadata: { objectMetadataUniversalIdentifier: 'company' },
      }),
    ).toEqual([
      expect.objectContaining({
        code: PermissionsExceptionCode.INVALID_SETTING,
      }),
    ]);
  });

  it('should leave a missing field to the field metadata existence check', () => {
    expect(
      validateFieldPermissionFieldBelongsToObject({
        flatFieldPermission: { objectMetadataUniversalIdentifier: 'person' },
        flatFieldMetadata: undefined,
      }),
    ).toEqual([]);
  });
});
