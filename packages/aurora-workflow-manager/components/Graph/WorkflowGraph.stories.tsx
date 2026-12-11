import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from '../action';
import { workflowFixture } from '../fixtures';
import WorkflowGraph from './WorkflowGraph';

const meta = {
  title: 'Graph/WorkflowGraph',
  component: WorkflowGraph,
  decorators: [
    (Story) => (
      <div className="h-[480px] w-full">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    workflow: workflowFixture,
    onSelectItem: action('select'),
    onCreated: action('created'),
  },
} satisfies Meta<typeof WorkflowGraph>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two states and the transition between them. Click one to select it. */
export const Default: Story = {};
