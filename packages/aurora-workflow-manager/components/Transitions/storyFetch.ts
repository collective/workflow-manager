import { WORKFLOW_MANAGER_ROUTE } from '../../api';

/**
 * Answers the Workflow Manager calls of a story from the given responses, so a
 * story never reaches the backend. An operation without a response answers
 * 404. Other requests go to the network as usual.
 *
 * Stories only: the tests mock `../../api` with `vi.mock` instead.
 *
 * @param responses The JSON to answer, by operation name.
 */
export function stubWorkflowManager(responses: Record<string, unknown>): void {
  const originalFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (!url.startsWith(`${WORKFLOW_MANAGER_ROUTE}/`)) {
      return originalFetch(input, init);
    }
    const operation = url.slice(WORKFLOW_MANAGER_ROUTE.length + 1);
    const known = operation in responses;
    return new Response(
      JSON.stringify(
        known ? responses[operation] : { message: 'Not stubbed in the story' },
      ),
      {
        status: known ? 200 : 404,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  };
}
