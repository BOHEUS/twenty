import { upsertPermissionFlags } from 'test/integration/metadata/suites/role-permission-flag/utils/upsert-permission-flags.util';
import { createRoleWithPermissionFlags } from 'test/integration/metadata/suites/role/utils/create-role-with-permission-flags.util';
import { deleteOneRole } from 'test/integration/metadata/suites/role/utils/delete-one-role.util';
import { findOneRoleByLabel } from 'test/integration/metadata/suites/role/utils/find-one-role-by-label.util';
import { updateWorkspaceMemberRole } from 'test/integration/metadata/suites/role/utils/update-workspace-member-role.util';
import { PermissionFlagType } from 'twenty-shared/constants';

import { PermissionsExceptionCode } from 'src/engine/permissions/permissions.exception';
import { WORKSPACE_MEMBER_DATA_SEED_IDS } from 'src/engine/workspace-manager/dev-seeder/data/constants/workspace-member-data-seeds.constant';

describe('Permission flag upsert on the acting user role', () => {
  let roleManagerRoleId: string;
  let originalMemberRoleId: string;

  beforeAll(async () => {
    const memberRole = await findOneRoleByLabel({ label: 'Member' });

    originalMemberRoleId = memberRole.id;
    roleManagerRoleId = await createRoleWithPermissionFlags({
      permissionFlagKeys: [PermissionFlagType.ROLES],
    });

    await updateWorkspaceMemberRole({
      input: {
        roleId: roleManagerRoleId,
        workspaceMemberId: WORKSPACE_MEMBER_DATA_SEED_IDS.JONY,
      },
      expectToFail: false,
    });
  });

  afterAll(async () => {
    await updateWorkspaceMemberRole({
      input: {
        roleId: originalMemberRoleId,
        workspaceMemberId: WORKSPACE_MEMBER_DATA_SEED_IDS.JONY,
      },
      expectToFail: false,
    });

    await deleteOneRole({
      input: { idToDelete: roleManagerRoleId },
      expectToFail: false,
    });
  });

  it('should fail when the actor removes the ROLES flag from their own role', async () => {
    const { data, errors } = await upsertPermissionFlags({
      input: { roleId: roleManagerRoleId, permissionFlagKeys: [] },
      token: APPLE_JONY_MEMBER_ACCESS_TOKEN,
      expectToFail: true,
    });

    expect(data).toBeNull();
    expect(errors?.[0]?.extensions?.subCode).toBe(
      PermissionsExceptionCode.CANNOT_REVOKE_OWN_SETTINGS_ACCESS,
    );
  });

  it('should succeed when the actor keeps the ROLES flag on their own role', async () => {
    const { data } = await upsertPermissionFlags({
      input: {
        roleId: roleManagerRoleId,
        permissionFlagKeys: [
          PermissionFlagType.ROLES,
          PermissionFlagType.DATA_MODEL,
        ],
      },
      token: APPLE_JONY_MEMBER_ACCESS_TOKEN,
      expectToFail: false,
    });

    expect(data?.upsertPermissionFlags).toHaveLength(2);
  });
});
