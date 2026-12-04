import { PermissionsExceptionCode } from 'src/engine/permissions/permissions.exception';
import { validateRoleRequiredPropertiesAreDefined } from 'src/engine/workspace-manager/workspace-migration/workspace-migration-builder/validators/utils/validate-role-required-properties-are-defined.util';

const buildFlatRole = (label: string) => ({
  label,
  canUpdateAllSettings: false,
  canAccessAllTools: false,
  canAccessAllAgentChatChannels: false,
  canReadAllObjectRecords: true,
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
});

describe('validateRoleRequiredPropertiesAreDefined', () => {
  it('accepts a role with a label', () => {
    expect(
      validateRoleRequiredPropertiesAreDefined({
        flatRole: buildFlatRole('Sales'),
      }),
    ).toEqual([]);
  });

  it.each(['', '   '])('rejects the blank label %p', (label) => {
    expect(
      validateRoleRequiredPropertiesAreDefined({
        flatRole: buildFlatRole(label),
      }),
    ).toEqual([
      expect.objectContaining({ code: PermissionsExceptionCode.INVALID_ARG }),
    ]);
  });

  it('accepts false boolean permissions', () => {
    expect(
      validateRoleRequiredPropertiesAreDefined({
        flatRole: {
          ...buildFlatRole('Viewer'),
          canReadAllObjectRecords: false,
        },
      }),
    ).toEqual([]);
  });
});
