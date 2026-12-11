import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { workflowFixture } from '../fixtures';
import WorkflowView from './WorkflowView';

// The editor reads the workflow and sends its changes through the browser API:
// the operations are answered here, so the story never reaches the backend.
const answers: Record<string, unknown> = {
  getWorkflow: workflowFixture,
  updateWorkflow: {},
  validateWorkflow: {
    errors: {
      state_errors: [],
      transition_errors: [],
      initial_state_error: false,
    },
  },
};
const fetchWithoutBackend = globalThis.fetch;
globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  const prefix = '/@workflow-manager/';
  if (!url.startsWith(prefix)) return fetchWithoutBackend(input, init);
  const body = answers[url.slice(prefix.length)] ?? {};
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      headers: { 'Content-Type': 'application/json' },
    }),
  );
};

const meta = {
  title: 'Workflow Manager/Control panel/Workflow editor',
  component: WorkflowView,
  args: { workflowId: workflowFixture.id },
  decorators: [
    (Story) => (
      <MemoryRouter
        initialEntries={[
          '/controlpanel/workflowmanager?workflow=review_workflow',
        ]}
      >
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof WorkflowView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The editor of the fixture workflow: two states, one transition. */
export const Default: Story = {};
