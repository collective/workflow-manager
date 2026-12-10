import { requireAuthCookie } from '@plone/react-router';
import { Plug } from '@plone/layout/components/Pluggable';
import ToolbarBackButton from '@plone/layout/components/Toolbar/ToolbarBackButton/ToolbarBackButton';
import { Container } from '@plone/quanta';
import { useSearchParams, type LoaderFunctionArgs } from 'react-router';
import WorkflowPanel from '../components/Controlpanel/WorkflowPanel';
import EditorLayout from '../components/Workflow/EditorLayout';

/**
 * Only signed-in users see the Workflow Manager. The data itself comes from
 * the resource route `/@workflow-manager`, which uses the user's credentials.
 */
export async function loader({ request }: LoaderFunctionArgs) {
  await requireAuthCookie(request);
  return null;
}

/**
 * The Workflow Manager control panel, `/@@controlpanel/workflowmanager`: the
 * list of workflows, and the editor of the one chosen with `?workflow=<id>`.
 * The list sits in the page's container; the editor takes the width, with
 * Plone Aurora's sidebar on the right.
 */
export default function WorkflowManagerControlPanel() {
  const [searchParams] = useSearchParams();
  const editing = Boolean(searchParams.get('workflow'));

  return (
    <>
      <Plug pluggable="toolbar-top" id="button-back">
        <ToolbarBackButton href="/@@controlpanel" />
      </Plug>
      {editing ? (
        <EditorLayout>
          <WorkflowPanel />
        </EditorLayout>
      ) : (
        <main>
          <Container width="default" className="route-controlpanel py-6">
            <WorkflowPanel />
          </Container>
        </main>
      )}
    </>
  );
}
