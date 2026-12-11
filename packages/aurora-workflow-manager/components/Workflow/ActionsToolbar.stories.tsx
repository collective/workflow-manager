import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../fixtures';
import ActionsToolbar from './ActionsToolbar';

// The sanity check and the assignment are sent through the browser API: they
// are answered here, so the story never reaches the backend.
const answers: Record<string, unknown> = {
  validateWorkflow: {
    errors: {
      state_errors: [],
      transition_errors: [],
      initial_state_error: false,
    },
  },
  assignWorkflow: {},
  updateWorkflowSecurity: {},
  getWorkflow: workflowFixture,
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
  title: 'Workflow Manager/Control panel/Actions toolbar',
  component: ActionsToolbar,
  args: {
    workflowId: workflowFixture.id,
    workflow: workflowFixture,
  },
} satisfies Meta<typeof ActionsToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Add a state or a transition, run the sanity check, or assign the workflow. */
export const Default: Story = {};
