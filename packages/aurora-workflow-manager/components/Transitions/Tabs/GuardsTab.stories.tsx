import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from '../../action';
import { workflowFixture } from '../../fixtures';
import GuardsTab from './GuardsTab';

const context = workflowFixture.context_data;

const meta = {
  title: 'Transitions/Tabs/GuardsTab',
  component: GuardsTab,
  parameters: {
    layout: 'padded',
  },
  args: {
    data: { roles: ['Reviewer'], groups: [], permissions: [], expr: '' },
    availableRoles: context?.available_roles ?? [],
    availableGroups: context?.groups ?? [],
    availablePermissions: context?.managed_permissions ?? [],
    onChange: action('change'),
    isDisabled: false,
  },
} satisfies Meta<typeof GuardsTab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Roles, groups and permissions, each a multiple selection. */
export const Default: Story = {};

/** No transition is selected: the tab says what to pick. */
export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
};
