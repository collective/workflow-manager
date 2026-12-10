import { requireAuthCookie } from '@plone/react-router';
import { Plug } from '@plone/layout/components/Pluggable';
import ToolbarBackButton from '@plone/layout/components/Toolbar/ToolbarBackButton/ToolbarBackButton';
import { Container } from '@plone/quanta';
import type { LoaderFunctionArgs } from 'react-router';
import WorkflowPanel from '../components/Controlpanel/WorkflowPanel';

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
 */
export default function WorkflowManagerControlPanel() {
  return (
    <main>
      <Plug pluggable="toolbar-top" id="button-back">
        <ToolbarBackButton href="/@@controlpanel" />
      </Plug>
      <Container width="default" className="route-controlpanel py-6">
        <WorkflowPanel />
      </Container>
    </main>
  );
}
