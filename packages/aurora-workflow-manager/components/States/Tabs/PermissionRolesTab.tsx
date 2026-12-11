import { useTranslation } from 'react-i18next';
import {
  Cell,
  Checkbox,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
} from '@plone/quanta';
import type { PermissionRolesTabProps } from '@plone-collective/workflow-manager-core/types/state';
import { toggleRole } from './toggleRole';

/**
 * The matrix of the state's permission roles: one row per role of the
 * workflow, one column per permission the workflow manages.
 */
const PermissionRolesTab = ({
  data,
  managedPermissions,
  availableRoles,
  onChange,
  isDisabled,
}: PermissionRolesTabProps) => {
  const { t } = useTranslation();

  if (isDisabled) {
    return <p>{t('workflowManager.states.permissionRoles.select')}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <p>{t('workflowManager.states.permissionRoles.help')}</p>
      <Table
        aria-label={t('workflowManager.states.permissionRoles.matrix')}
        className="max-h-none"
      >
        <TableHeader>
          <Column id="role" isRowHeader>
            {t('workflowManager.states.permissionRoles.role')}
          </Column>
          {managedPermissions.map((permission) => (
            <Column key={permission.perm} id={permission.perm}>
              {permission.name}
            </Column>
          ))}
        </TableHeader>
        <TableBody items={availableRoles.map((role) => ({ id: role }))}>
          {(row) => (
            <Row id={row.id}>
              <Cell>{row.id}</Cell>
              {managedPermissions.map((permission) => (
                <Cell key={permission.perm}>
                  <Checkbox
                    aria-label={t(
                      'workflowManager.states.permissionRoles.cell',
                      {
                        role: row.id,
                        permission: permission.name,
                      },
                    )}
                    isSelected={
                      data[permission.perm]?.includes(row.id) || false
                    }
                    onChange={() =>
                      onChange(toggleRole(data, permission.perm, row.id))
                    }
                  />
                </Cell>
              ))}
            </Row>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default PermissionRolesTab;
