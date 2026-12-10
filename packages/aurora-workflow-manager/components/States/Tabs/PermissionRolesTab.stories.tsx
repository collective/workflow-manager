import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../../fixtures';
import PermissionRolesTab from './PermissionRolesTab';

/** Keeps the matrix, as the editor does, so the checkboxes can be toggled. */
function Harness(args: ComponentProps<typeof PermissionRolesTab>) {
  const [data, setData] = useState(args.data);
  return (
    <PermissionRolesTab
      {...args}
      data={data}
      onChange={(next) => {
        setData(next);
        args.onChange(next);
      }}
    />
  );
}

const meta = {
  title: 'Workflow Manager/States/Tabs/PermissionRolesTab',
  component: PermissionRolesTab,
  render: (args) => <Harness {...args} />,
  args: {
    data: {
      View: ['Anonymous', 'Editor'],
      'Modify portal content': ['Editor'],
    },
    managedPermissions: workflowFixture.context_data?.managed_permissions ?? [],
    availableRoles: workflowFixture.context_data?.available_roles ?? [],
    onChange: () => {},
    isDisabled: false,
  },
} satisfies Meta<typeof PermissionRolesTab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The roles of the workflow, against the permissions it manages. */
export const Default: Story = {};

/** No state is selected: the tab only says so. */
export const Disabled: Story = {
  args: { isDisabled: true },
};
