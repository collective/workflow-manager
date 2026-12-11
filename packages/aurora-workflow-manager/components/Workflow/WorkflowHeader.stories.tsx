import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../fixtures';
import WorkflowHeader from './WorkflowHeader';

const meta = {
  title: 'Workflow Manager/Control panel/Workflow header',
  component: WorkflowHeader,
  args: { workflow: workflowFixture },
} satisfies Meta<typeof WorkflowHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The name of the workflow being edited. */
export const Default: Story = {};

/** A workflow that is not loaded yet: the header says it is unknown. */
export const Unknown: Story = {
  args: { workflow: null },
};
