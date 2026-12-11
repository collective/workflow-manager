import type { APIRequestContext, Page } from '@playwright/test';
import { expect } from './test';

const SITE_OWNER: [string, string] = ['admin', 'secret'];

/** The workflow every test that needs one clones. */
export const SOURCE_WORKFLOW = 'simple_publication_workflow';

function apiURL(): string {
  const hostname = process.env.BACKEND_HOST || '127.0.0.1';
  const siteId = process.env.SITE_ID || 'plone';
  return process.env.API_PATH || `http://${hostname}:55001/${siteId}`;
}

function headers() {
  const [user, password] = SITE_OWNER;
  return {
    Accept: 'application/json',
    Authorization: `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`,
  };
}

/** Call the backend REST API as the site owner. */
export async function api(
  request: APIRequestContext,
  method: 'get' | 'post' | 'patch' | 'delete',
  path: string,
  data?: unknown,
) {
  const response = await request[method](`${apiURL()}/++api++${path}`, {
    headers: headers(),
    data,
  });
  return response;
}

/**
 * Clone the simple publication workflow through the REST API.
 *
 * @returns The id of the new workflow.
 */
export async function createWorkflow(
  request: APIRequestContext,
  title = 'Test Workflow',
): Promise<string> {
  const response = await api(request, 'post', '/@workflows', {
    'workflow-name': title,
    'clone-from-workflow': SOURCE_WORKFLOW,
  });
  expect(response.status()).toBe(201);
  return (await response.json()).workflow_id;
}

/** The workflow, as the REST API returns it. */
export async function getWorkflow(request: APIRequestContext, id: string) {
  const response = await api(request, 'get', `/@workflows/${id}`);
  return { status: response.status(), data: await response.json() };
}

/**
 * Open the control panel, on the list or on one workflow. Aurora serves the
 * panel at `@@controlpanel/workflowmanager`; Volto serves it at
 * `controlpanel/workflowmanager`.
 */
export async function openWorkflowManager(page: Page, workflowId?: string) {
  const query = workflowId ? `?workflow=${workflowId}` : '';
  await page.goto(`/@@controlpanel/workflowmanager${query}`);
  if (workflowId) {
    // The first render of the editor after a cold start of the frontend can
    // take longer than the default expect timeout.
    await expect(
      page.getByRole('button', { name: 'Add State', exact: true }),
    ).toBeVisible({ timeout: 30_000 });
  } else {
    await expect(
      page.getByRole('grid', { name: 'Workflow table' }),
    ).toBeVisible();
  }
}
