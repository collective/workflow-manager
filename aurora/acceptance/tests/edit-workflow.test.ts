import { login } from './login';
import { expect, test } from './test';
import { createWorkflow, getWorkflow, openWorkflowManager } from './workflow';

test.describe('Edit a workflow', () => {
  let workflowId: string;

  test.beforeEach(async ({ page, request }) => {
    workflowId = await createWorkflow(request);
    await login(page);
    await openWorkflowManager(page);
  });

  test('As a manager I can rename a workflow from the table', async ({
    page,
    request,
  }) => {
    const row = page.getByRole('row', { name: 'Test Workflow' });
    await row
      .getByRole('button', { name: 'Actions for Test Workflow' })
      .click();
    await page.getByRole('menuitem', { name: 'Rename' }).click();
    const dialog = page.getByRole('dialog', { name: 'Rename Workflow' });
    await expect(dialog).toBeVisible();
    await dialog
      .getByRole('textbox', { name: 'New workflow name' })
      .fill('Renamed Workflow');
    await dialog.getByRole('button', { name: 'Rename' }).click();

    await expect(
      page.getByRole('row', { name: 'Renamed Workflow' }),
    ).toBeVisible();
    expect((await getWorkflow(request, workflowId)).data.title).toBe(
      'Renamed Workflow',
    );
  });
});
