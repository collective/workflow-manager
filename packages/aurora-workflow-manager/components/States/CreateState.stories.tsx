import type { ComponentType } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../fixtures';
import CreateState from './CreateState';
import { stubWorkflowManagerRoute, type StubResponse } from './storyStub';

/** Installs the canned responses of the route for one story. */
const withStubs = (responses: Record<string, StubResponse>) =>
  function WithStubs(Story: ComponentType) {
    stubWorkflowManagerRoute(responses);
    return <Story />;
  };

const responses: Record<string, StubResponse> = {
  getWorkflow: { body: workflowFixture },
  addState: {
    body: {
      status: 'ok',
      message: 'State added',
      state: {
        id: 'review',
        title: 'Review',
        description: '',
        transitions: [],
        permission_roles: {},
        group_roles: {},
      },
    },
  },
};

const meta = {
  title: 'Workflow Manager/States/CreateState',
  component: CreateState,
  args: {
    workflowId: workflowFixture.id,
    isOpen: true,
    onClose: () => {},
  },
  decorators: [withStubs(responses)],
} satisfies Meta<typeof CreateState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A blank state, named in the form. */
export const Default: Story = {};

/** The workflow can't be loaded, so no state can be added. */
export const LoadError: Story = {
  decorators: [
    withStubs({
      ...responses,
      getWorkflow: {
        status: 500,
        body: { message: 'The workflow is not available.' },
      },
    }),
  ],
};
