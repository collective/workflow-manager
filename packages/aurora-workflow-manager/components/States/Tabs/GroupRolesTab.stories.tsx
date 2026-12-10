import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../../fixtures';
import GroupRolesTab from './GroupRolesTab';

/** Keeps the matrix, as the editor does, so the checkboxes can be toggled. */
function Harness(args: ComponentProps<typeof GroupRolesTab>) {
  const [data, setData] = useState(args.data);
  return (
    <GroupRolesTab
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
  title: 'Workflow Manager/States/Tabs/GroupRolesTab',
  component: GroupRolesTab,
  render: (args) => <Harness {...args} />,
  args: {
    data: { AuthenticatedUsers: ['Editor'] },
    groups: workflowFixture.context_data?.groups ?? [],
    availableRoles: workflowFixture.context_data?.available_roles ?? [],
    onChange: () => {},
    isDisabled: false,
  },
} satisfies Meta<typeof GroupRolesTab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The roles of the workflow, for each group. */
export const Default: Story = {};

/** No state is selected: the tab only says so. */
export const Disabled: Story = {
  args: { isDisabled: true },
};
