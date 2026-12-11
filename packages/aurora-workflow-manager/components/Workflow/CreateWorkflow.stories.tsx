import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../fixtures';
import CreateWorkflow from './CreateWorkflow';

const meta = {
  title: 'Workflow Manager/Control panel/Create workflow',
  component: CreateWorkflow,
  args: {
    workflows: [workflowFixture],
    onCreate: () => undefined,
    onClose: () => undefined,
  },
} satisfies Meta<typeof CreateWorkflow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Name the new workflow and choose the one to clone it from. */
export const Default: Story = {};
