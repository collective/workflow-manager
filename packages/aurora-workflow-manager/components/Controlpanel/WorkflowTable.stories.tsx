import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../fixtures';
import WorkflowTable from './WorkflowTable';

const meta = {
  title: 'Workflow Manager/Control panel/Table',
  component: WorkflowTable,
  args: {
    workflows: [
      workflowFixture,
      { ...workflowFixture, id: 'draft_workflow', title: '', description: '' },
    ],
    handleWorkflowClick: () => undefined,
    isClickable: true,
    onChanged: () => undefined,
  },
} satisfies Meta<typeof WorkflowTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two workflows: one with a description, one with neither title nor description. */
export const Default: Story = {};

/** Rows that do not open the editor, only the actions menu does. */
export const NotClickable: Story = {
  args: { isClickable: false },
};
