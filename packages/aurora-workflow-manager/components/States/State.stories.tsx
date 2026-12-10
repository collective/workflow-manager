import type { ComponentType } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../fixtures';
import State from './State';
import { stubWorkflowManagerRoute, type StubResponse } from './storyStub';

const listStates = {
  workflow_id: workflowFixture.id,
  workflow_title: workflowFixture.title,
  initial_state: workflowFixture.initial_state,
  states: [
    {
      id: 'draft',
      title: 'Draft',
      description: 'Being written.',
      transitions: ['submit'],
      permission_roles: { View: ['Anonymous', 'Editor'] },
      group_roles: { AuthenticatedUsers: ['Editor'] },
    },
    {
      id: 'published',
      title: 'Published',
      description: 'Visible to everyone.',
      transitions: [],
      permission_roles: { View: ['Anonymous'] },
      group_roles: {},
    },
  ],
};

const listTransitions = {
  workflow_id: workflowFixture.id,
  transitions: [
    { id: 'submit', title: 'Submit for review', new_state_id: 'published' },
  ],
};

/** Installs the canned responses of the route for one story. */
const withStubs = (responses: Record<string, StubResponse>) =>
  function WithStubs(Story: ComponentType) {
    stubWorkflowManagerRoute(responses);
    return <Story />;
  };

const responses: Record<string, StubResponse> = {
  listStates: { body: listStates },
  listTransitions: { body: listTransitions },
  deleteState: { body: { status: 'ok', message: 'State deleted' } },
};

const meta = {
  title: 'Workflow Manager/States/State',
  component: State,
  args: {
    workflowId: workflowFixture.id,
    workflow: workflowFixture,
    onDataChange: () => {},
    isDisabled: false,
  },
  decorators: [withStubs(responses)],
} satisfies Meta<typeof State>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The states of the workflow, to choose one from. */
export const Default: Story = {};

/** The workflow is being saved: the states can't be chosen. */
export const Disabled: Story = {
  args: { isDisabled: true },
};

/** A workflow with no states to choose from. */
export const NoStates: Story = {
  decorators: [
    withStubs({
      ...responses,
      listStates: { body: { ...listStates, states: [] } },
    }),
  ],
};

/** The states can't be listed: the error is shown in place of the editor. */
export const LoadError: Story = {
  decorators: [
    withStubs({
      ...responses,
      listStates: {
        status: 500,
        body: { message: 'The catalog is not available.' },
      },
    }),
  ],
};
