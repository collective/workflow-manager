import { login } from './login';
import { expect, test } from './test';
import { createWorkflow, getWorkflow, openWorkflowManager } from './workflow';

test.describe('Assign a workflow', () => {
  let workflowId: string;

  test.beforeEach(async ({ page, request }) => {
    workflowId = await createWorkflow(request);
    await login(page);
    await openWorkflowManager(page, workflowId);
  });

  test('As a manager I can assign the workflow to a content type', async ({
    page,
    request,
  }) => {
    await page.getByRole('button', { name: 'Assign', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Assign Workflow' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: /Select a content type/ }).click();
    await page.getByRole('option', { name: 'Page', exact: true }).click();
    await dialog.getByRole('button', { name: 'Assign', exact: true }).click();
    await expect(dialog).toBeHidden();

    await expect
      .poll(
        async () =>
          (await getWorkflow(request, workflowId)).data.assigned_types,
      )
      .toEqual(['Document']);
  });
});
