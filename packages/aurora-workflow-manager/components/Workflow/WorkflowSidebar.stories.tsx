import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../fixtures';
import WorkflowSidebar from './WorkflowSidebar';

const meta = {
  title: 'Workflow Manager/Control panel/Sidebar',
  component: WorkflowSidebar,
  args: {
    currentWorkflow: workflowFixture,
    onDataChange: () => undefined,
    isDisabled: false,
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof WorkflowSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Workflow tab, first. */
export const Default: Story = {};

/** While a save runs: the fields are read-only. */
export const Busy: Story = {
  args: { isDisabled: true },
};
