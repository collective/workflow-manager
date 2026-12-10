import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from '../action';
import { workflowFixture } from '../fixtures';
import CreateTransition from './CreateTransition';
import { stubWorkflowManager } from './storyFetch';

stubWorkflowManager({
  addTransition: {},
  updateState: {},
});

const meta = {
  title: 'Transitions/CreateTransition',
  component: CreateTransition,
  parameters: {
    layout: 'padded',
  },
  args: {
    workflowId: workflowFixture.id,
    workflow: workflowFixture,
    isOpen: true,
    onClose: action('close'),
    onCreated: action('created'),
  },
} satisfies Meta<typeof CreateTransition>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opened from the toolbar: the user picks the destination. */
export const Default: Story = {};

/** Opened from the graph, by connecting two states: both ends are set. */
export const FromGraph: Story = {
  args: {
    initialSourceStateId: 'draft',
    initialDestinationStateId: 'published',
  },
};
