import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../fixtures';
import AssignWorkflow from './AssignWorkflow';

// Assigning is sent through the browser API: it is answered here, so the
// story never reaches the backend.
const answers: Record<string, unknown> = {
  assignWorkflow: {},
  updateWorkflowSecurity: {},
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
  title: 'Workflow Manager/Control panel/Assign workflow',
  component: AssignWorkflow,
  args: {
    workflow: workflowFixture,
    isOpen: true,
    onClose: () => undefined,
    onAssigned: () => undefined,
  },
} satisfies Meta<typeof AssignWorkflow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Choose a content type, and optionally update the security of its content. */
export const Default: Story = {};

/** Closed: the dialog is not shown. */
export const Closed: Story = {
  args: { isOpen: false },
};
