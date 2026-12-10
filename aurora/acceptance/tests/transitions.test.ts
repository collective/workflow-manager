import { login } from './login';
import { expect, test } from './test';
import { createWorkflow, getWorkflow, openWorkflowManager } from './workflow';

test.describe('Transitions', () => {
  let workflowId: string;

  test.beforeEach(async ({ page, request }) => {
    workflowId = await createWorkflow(request);
    await login(page);
    await openWorkflowManager(page, workflowId);
  });

  test('As a manager I can add a transition', async ({ page, request }) => {
    await page
      .getByRole('button', { name: 'Add Transition', exact: true })
      .click();
    const dialog = page.getByRole('dialog', { name: 'Create new transition' });
    await expect(dialog).toBeVisible();
    // Aurora labels the destination select "Destination State".
    await dialog.getByRole('button', { name: /Destination State/ }).click();
    await page.getByRole('option', { name: 'Published', exact: true }).click();
    await dialog
      .getByRole('textbox', { name: 'Transition Name' })
      .fill('Fast track');
    await dialog
      .getByRole('textbox', { name: 'Description (optional)' })
      .fill('Publish without review');
    await dialog
      .getByRole('button', { name: 'Add Transition', exact: true })
      .click();
    await expect(dialog).toBeHidden();

    const { data } = await getWorkflow(request, workflowId);
    const transition = data.transitions.find(
      (t: { title: string }) => t.title === 'Fast track',
    );
    expect(transition).toMatchObject({
      new_state_id: 'published',
      description: 'Publish without review',
    });
  });
});
