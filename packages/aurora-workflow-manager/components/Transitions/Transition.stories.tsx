import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from '../action';
import { workflowFixture } from '../fixtures';
import Transition from './Transition';
import { stubWorkflowManager } from './storyFetch';

stubWorkflowManager({
  listTransitions: {
    workflow_id: workflowFixture.id,
    workflow_title: workflowFixture.title,
    transitions: [
      {
        id: 'submit',
        title: 'Submit for review',
        description: 'Send the draft to the reviewers.',
        new_state_id: 'published',
        trigger_type: 1,
        guard: { roles: [], groups: [], permissions: [], expr: '' },
      },
    ],
  },
  listStates: {
    workflow_id: workflowFixture.id,
    workflow_title: workflowFixture.title,
    initial_state: 'draft',
    states: [
      {
        id: 'draft',
        title: 'Draft',
        description: 'Being written.',
        transitions: ['submit'],
        permission_roles: {},
        group_roles: {},
      },
      {
        id: 'published',
        title: 'Published',
        description: 'Visible to everyone.',
        transitions: [],
        permission_roles: {},
        group_roles: {},
      },
    ],
  },
});

const meta = {
  title: 'Transitions/Transition',
  component: Transition,
  parameters: {
    layout: 'padded',
  },
  args: {
    workflowId: workflowFixture.id,
    workflow: workflowFixture,
    isDisabled: false,
    onDataChange: action('dataChange'),
  },
} satisfies Meta<typeof Transition>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The picker lists the transitions of the workflow. Pick one to edit it. */
export const Default: Story = {};

/** Without a selection, the tabs say what to pick. */
export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
};
