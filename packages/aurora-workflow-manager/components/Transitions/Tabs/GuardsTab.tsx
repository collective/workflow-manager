import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Heading, ListBox, ListBoxItem } from '@plone/quanta';
import type { GuardsTabProps } from '@plone-collective/workflow-manager-core/types/transition';

interface GuardListProps {
  label: string;
  items: { id: string; label: string }[];
  selected: string[];
  onChange: (ids: string[]) => void;
}

/** A list of the guard values, where the user selects several. */
function GuardList({ label, items, selected, onChange }: GuardListProps) {
  return (
    <section className="flex min-w-48 flex-1 flex-col gap-2">
      <Heading level={4} className="text-sm font-semibold">
        {label}
      </Heading>
      <ListBox
        aria-label={label}
        selectionMode="multiple"
        selectedKeys={new Set(selected)}
        onSelectionChange={(keys) =>
          onChange(keys === 'all' ? [] : Array.from(keys).map(String))
        }
        className="h-48 rounded-md border border-quanta-silver p-1"
      >
        {items.map((item) => (
          <ListBoxItem key={item.id} id={item.id} textValue={item.label}>
            {item.label}
          </ListBoxItem>
        ))}
      </ListBox>
    </section>
  );
}

/**
 * The guards of a transition: the roles, groups and permissions that may run
 * it. Each list is multiple selection; an empty list means no restriction.
 */
const GuardsTab: FC<GuardsTabProps> = ({
  data,
  availableRoles,
  availableGroups,
  availablePermissions,
  onChange,
  isDisabled,
}) => {
  const { t } = useTranslation();

  if (isDisabled) {
    return (
      <p className="text-sm text-quanta-iron">
        {t('workflowManager.transitions.guards.empty', {
          defaultValue: 'Select a transition to configure its guards.',
        })}
      </p>
    );
  }

  const change =
    (property: 'roles' | 'groups' | 'permissions') => (ids: string[]) =>
      onChange({ ...data, [property]: ids });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-quanta-iron">
        {t('workflowManager.transitions.guards.intro', {
          defaultValue:
            'Guards restrict this transition to being run by only certain people or under certain conditions.',
        })}
      </p>
      <div className="flex flex-wrap gap-6">
        <GuardList
          label={t('workflowManager.transitions.guards.roles', {
            defaultValue: 'Roles',
          })}
          items={availableRoles.map((role) => ({ id: role, label: role }))}
          selected={data.roles}
          onChange={change('roles')}
        />
        <GuardList
          label={t('workflowManager.transitions.guards.groups', {
            defaultValue: 'Groups',
          })}
          items={availableGroups.map((group) => ({
            id: group.id,
            label: group.title,
          }))}
          selected={data.groups}
          onChange={change('groups')}
        />
        <GuardList
          label={t('workflowManager.transitions.guards.permissions', {
            defaultValue: 'Permissions',
          })}
          items={availablePermissions.map((permission) => ({
            id: permission.perm,
            label: permission.name,
          }))}
          selected={data.permissions}
          onChange={change('permissions')}
        />
      </div>
    </div>
  );
};

export default GuardsTab;
