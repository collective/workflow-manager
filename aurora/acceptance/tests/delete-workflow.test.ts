import { login } from './login';
import { expect, test } from './test';
import { createWorkflow, getWorkflow, openWorkflowManager } from './workflow';

test.describe('Delete a workflow', () => {
  let workflowId: string;

  test.beforeEach(async ({ page, request }) => {
    workflowId = await createWorkflow(request);
    await login(page);
    await openWorkflowManager(page);
  });

  test('As a manager I can delete a workflow from the table', async ({
    page,
    request,
  }) => {
    const row = page.getByRole('row', { name: 'Test Workflow' });
    // Aurora names the row menu "Actions for <title>"; Volto "Workflow actions".
    await row
      .getByRole('button', { name: 'Actions for Test Workflow' })
      .click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    const dialog = page.getByRole('dialog', { name: 'Confirm Deletion' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Delete' }).click();

    await expect(row).toBeHidden();
    expect((await getWorkflow(request, workflowId)).status).toBe(404);
  });
});
