import { createHmac } from 'node:crypto';
import type { Page } from '@playwright/test';

export type LoginOptions = {
  apiURL?: string;
  frontendURL?: string;
  username?: string;
  password?: string;
};

const DEFAULT_PLONE_AUTH: [string, string] = ['admin', 'secret'];

function getDefaults(options: LoginOptions) {
  const hostname = process.env.BACKEND_HOST || '127.0.0.1';
  const siteId = process.env.SITE_ID || 'plone';

  const apiURL =
    options.apiURL ||
    process.env.API_PATH ||
    `http://${hostname}:55001/${siteId}`;

  const username = options.username || DEFAULT_PLONE_AUTH[0];
  const password = options.password || DEFAULT_PLONE_AUTH[1];

  const frontendURL =
    options.frontendURL || process.env.FRONTEND_URL || 'http://localhost:3100';

  return { apiURL, username, password, frontendURL };
}

/**
 * The value of the signed `auth_seven` cookie that Aurora reads, as
 * `@plone/react-router` writes it: the token, JSON-encoded and base64'd, then
 * signed with HMAC-SHA256 under `COOKIE_SECRET` (or `default`, as the app
 * does when the variable is unset). Both sides must use the same secret.
 *
 * `@plone/react-router` is not a dependency of `aurora/`, so the signing is
 * repeated here instead of imported.
 */
function signAuthCookie(token: string): string {
  const secret = process.env.COOKIE_SECRET || 'default';
  const encoded = Buffer.from(JSON.stringify(token), 'utf8').toString('base64');
  const hash = createHmac('sha256', secret)
    .update(encoded)
    .digest('base64')
    .replace(/=+$/, '');
  return encodeURIComponent(`${encoded}.${hash}`);
}

/**
 * Logs in by POSTing to `${apiURL}/@login` and setting the signed
 * `auth_seven` cookie of Aurora in the current browser context.
 */
export async function login(page: Page, options: LoginOptions = {}) {
  const { apiURL, username, password, frontendURL } = getDefaults(options);

  const response = await page.request.post(`${apiURL}/@login`, {
    headers: { Accept: 'application/json' },
    data: { login: username, password },
  });

  if (!response.ok()) {
    throw new Error(
      `Login failed: POST ${apiURL}/@login returned ${response.status()} ${response.statusText()}`,
    );
  }

  const body = (await response.json()) as { token?: string };
  if (!body.token) {
    throw new Error('Login failed: response did not include body.token');
  }

  await page.context().addCookies([
    {
      name: 'auth_seven',
      value: signAuthCookie(body.token),
      url: frontendURL,
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);

  return { token: body.token };
}
