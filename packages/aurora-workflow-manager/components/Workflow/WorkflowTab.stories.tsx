import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../fixtures';
import WorkflowTab from './WorkflowTab';

const meta = {
  title: 'Workflow Manager/Control panel/Workflow tab',
  component: WorkflowTab,
  args: {
    workflow: workflowFixture,
    workflowId: workflowFixture.id,
    onDataChange: () => undefined,
    isDisabled: false,
  },
} satisfies Meta<typeof WorkflowTab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The title and the description of the saved workflow. */
export const Default: Story = {};

/** While a save runs: the fields are read-only. */
export const Busy: Story = {
  args: { isDisabled: true },
};
