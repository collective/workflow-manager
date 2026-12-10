import { login } from './login';
import { expect, test } from './test';
import { createWorkflow, openWorkflowManager } from './workflow';

test.describe('Graph editor', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test.beforeEach(async ({ page, request }) => {
    const workflowId = await createWorkflow(request);
    await login(page);
    await openWorkflowManager(page, workflowId);
  });

  // The layout comes from the add-on's Tailwind classes: if Tailwind does not
  // scan the add-on, the graph has no height.
  test('The graph has room and the sidebar sits beside it', async ({
    page,
  }) => {
    const graph = page.locator('.react-flow');
    await expect(graph).toBeVisible();
    const graphBox = await graph.boundingBox();
    expect(graphBox?.height ?? 0).toBeGreaterThan(300);

    // The tabs render in Plone Aurora's sidebar, the column on the right.
    const sidebar = page.locator('#sidebar').getByRole('tablist');
    await expect(sidebar).toBeVisible();
    const sidebarBox = await sidebar.boundingBox();
    expect(sidebarBox!.x).toBeGreaterThanOrEqual(graphBox!.x + graphBox!.width);
  });
});
