import { login } from './login';
import { expect, test } from './test';
import { getWorkflow, openWorkflowManager } from './workflow';

test.describe('Create a workflow', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await openWorkflowManager(page);
  });

  test('As a manager I can create a workflow by cloning another', async ({
    page,
    request,
  }) => {
    await page.getByRole('button', { name: 'Add workflow' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    // Aurora labels the name field "Workflow Name"; Volto uses "New workflow name".
    await dialog
      .getByRole('textbox', { name: 'Workflow Name' })
      .fill('Editorial Workflow');
    await dialog.getByRole('button', { name: /Clone from/ }).click();
    await page
      .getByRole('option', { name: 'Simple Publication Workflow' })
      .click();
    await dialog.getByRole('button', { name: 'Add', exact: true }).click();

    // The new workflow opens.
    await expect(page).toHaveURL(/workflow=editorial_workflow/);
    await expect(
      page.getByRole('main').getByText('Editorial Workflow'),
    ).toBeVisible();
    const { status, data } = await getWorkflow(request, 'editorial_workflow');
    expect(status).toBe(200);
    expect(data.title).toBe('Editorial Workflow');
  });

  test('Cancelling the dialog creates nothing', async ({ page }) => {
    await page.getByRole('button', { name: 'Add workflow' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL((url) => !url.search.includes('workflow='));
  });
});
