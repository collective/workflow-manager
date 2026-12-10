import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { workflowFixture } from '../fixtures';
import WorkflowPanel from './WorkflowPanel';

// The panel reads the workflows through the browser API: its operations are
// answered here, so the story never reaches the backend.
const answers: Record<string, unknown> = {
  listWorkflows: { workflows: [workflowFixture] },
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
  title: 'Workflow Manager/Control panel/Panel',
  component: WorkflowPanel,
  decorators: [
    (Story, context) => (
      <MemoryRouter
        initialEntries={[
          (context.parameters.route as string | undefined) ??
            '/controlpanel/workflowmanager',
        ]}
      >
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof WorkflowPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The list of the site's workflows, with the button that adds one. */
export const Default: Story = {};

/** The editor of a workflow, opened from the list with `?workflow=<id>`. */
export const Editing: Story = {
  parameters: {
    route: '/controlpanel/workflowmanager?workflow=review_workflow',
  },
};
