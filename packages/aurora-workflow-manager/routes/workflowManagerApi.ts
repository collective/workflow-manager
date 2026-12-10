import { RouterContextProvider, type ActionFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { workflowManagerEndpoints } from '../client';
import type { WorkflowManagerOperation } from '../client';

const OPERATIONS = Object.keys(
  workflowManagerEndpoints,
) as Array<WorkflowManagerOperation>;

/**
 * `POST /@workflow-manager/<operation>` with `{"args": [...]}`: runs one of the
 * Workflow Manager operations of `collective.workflowmanager` with the Plone
 * client of the request, so it forwards the user's credentials, and answers
 * with the JSON of the backend. Errors keep the backend's status and body.
 */
export async function action({
  params,
  request,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  if (request.method !== 'POST') {
    return Response.json(
      { message: 'Method not allowed' },
      { status: 405, headers: { Allow: 'POST' } },
    );
  }
  const operation = params['*'] ?? '';
  if (!OPERATIONS.includes(operation as WorkflowManagerOperation)) {
    return Response.json(
      { message: `Unknown operation: ${operation}` },
      { status: 404 },
    );
  }
  const body = (await request.json().catch(() => null)) as {
    args?: unknown;
  } | null;
  const args = Array.isArray(body?.args) ? body.args : [];

  const cli = context.get(ploneClientContext) as unknown as Record<
    WorkflowManagerOperation,
    (...values: unknown[]) => Promise<unknown>
  >;
  try {
    const data = await cli[operation as WorkflowManagerOperation](...args);
    return Response.json(data ?? null);
  } catch (error) {
    const status =
      typeof (error as { status?: unknown })?.status === 'number'
        ? (error as { status: number }).status
        : 500;
    const data = (error as { data?: unknown })?.data;
    const message =
      (data as { message?: unknown } | undefined)?.message ??
      (error instanceof Error
        ? error.message
        : 'Workflow Manager request failed');
    return Response.json(
      { message: String(message), data: data ?? null },
      { status: status >= 400 && status < 600 ? status : 500 },
    );
  }
}
