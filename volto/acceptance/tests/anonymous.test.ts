import { expect, test } from '@playwright/test';

// No backend fixture: an anonymous visitor changes nothing.
test.describe('Anonymous visitors', () => {
  test('the server redirects the control panel to the login form', async ({
    request,
  }) => {
    const response = await request.get('/controlpanel/workflowmanager', {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(302);
    expect(response.headers()['location']).toContain(
      '/controlpanel/workflowmanager/login?return_url=',
    );
  });

  test('the browser lands on the login form, set to come back', async ({
    page,
  }) => {
    await page.goto('/controlpanel/workflowmanager');
    await expect(page).toHaveURL(
      /\/controlpanel\/workflowmanager\/login\?return_url=%2Fcontrolpanel%2Fworkflowmanager/,
    );
    await expect(page.locator('#login')).toBeVisible();
  });
});
