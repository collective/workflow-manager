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
import type { GroupRolesTabProps } from '@plone-collective/workflow-manager-core/types/state';
import { toggleRole } from './toggleRole';

/**
 * The matrix of the state's group roles: one row per role of the workflow,
 * one column per group.
 */
const GroupRolesTab = ({
  data,
  groups,
  availableRoles,
  onChange,
  isDisabled,
}: GroupRolesTabProps) => {
  const { t } = useTranslation();

  if (isDisabled) {
    return <p>{t('workflowManager.states.groupRoles.select')}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <p>{t('workflowManager.states.groupRoles.help')}</p>
      <Table
        aria-label={t('workflowManager.states.groupRoles.matrix')}
        className="max-h-none"
      >
        <TableHeader>
          <Column id="role" isRowHeader>
            {t('workflowManager.states.groupRoles.role')}
          </Column>
          {groups.map((group) => (
            <Column key={group.id} id={group.id}>
              {group.title}
            </Column>
          ))}
        </TableHeader>
        <TableBody items={availableRoles.map((role) => ({ id: role }))}>
          {(row) => (
            <Row id={row.id}>
              <Cell>{row.id}</Cell>
              {groups.map((group) => (
                <Cell key={group.id}>
                  <Checkbox
                    aria-label={t('workflowManager.states.groupRoles.cell', {
                      group: group.id,
                      role: row.id,
                    })}
                    isSelected={data[group.id]?.includes(row.id) || false}
                    onChange={() =>
                      onChange(toggleRole(data, group.id, row.id))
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

export default GroupRolesTab;
