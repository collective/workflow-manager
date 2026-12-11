import { login } from './login';
import { expect, test } from './test';
import { api, createWorkflow, openWorkflowManager } from './workflow';

test.describe('Sanity check', () => {
  let workflowId: string;

  test.beforeEach(async ({ request }) => {
    workflowId = await createWorkflow(request);
  });

  test('A valid workflow passes', async ({ page }) => {
    await login(page);
    await openWorkflowManager(page, workflowId);
    await page
      .getByRole('button', { name: 'Sanity Check', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'View Validation Results', exact: true })
      .click();
    // Aurora opens the results in a dialog; Volto uses an alertdialog.
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Validation Results')).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  });

  test('An unreachable state is reported', async ({ page, request }) => {
    const response = await api(request, 'post', `/@states/${workflowId}`, {
      title: 'Island',
    });
    expect(response.status()).toBe(201);
    await login(page);
    await openWorkflowManager(page, workflowId);
    await page
      .getByRole('button', { name: 'Sanity Check', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'View Validation Errors', exact: true })
      .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Island')).toBeVisible();
    await expect(
      dialog.getByText('State is not reachable by any transition.'),
    ).toBeVisible();
  });
});
