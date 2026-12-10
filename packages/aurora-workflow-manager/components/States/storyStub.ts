/**
 * For the stories of the states editor: answers the resource route with
 * canned responses, so a story never reaches a backend. It replaces
 * `window.fetch` while the story renders.
 */

export interface StubResponse {
  status?: number;
  body: unknown;
}

/**
 * Answers each operation of the resource route from `responses`, by the name
 * of the operation at the end of the URL. An operation without a response
 * is answered with a 404.
 *
 * @param responses The canned response of each operation.
 */
export function stubWorkflowManagerRoute(
  responses: Record<string, StubResponse>,
): void {
  window.fetch = async (input: RequestInfo | URL) => {
    const operation = String(input).split('/').pop() ?? '';
    const response = responses[operation] ?? {
      status: 404,
      body: { message: `No story response for ${operation}` },
    };
    return new Response(JSON.stringify(response.body), {
      status: response.status ?? 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };
}
