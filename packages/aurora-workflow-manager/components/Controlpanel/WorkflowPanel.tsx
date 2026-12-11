import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button, Modal, Spinner } from '@plone/quanta';
import { AddIcon } from '@plone/icons';
import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';
import { addWorkflow, listWorkflows, WorkflowManagerError } from '../../api';
import { notify } from '../../helpers/notify';
import CreateWorkflow from '../Workflow/CreateWorkflow';
import WorkflowView from '../Workflow/WorkflowView';
import WorkflowTable from './WorkflowTable';

/** The workflows that come with Plone: the list hides them. */
const PLONE_SHIPPED_WORKFLOWS = [
  'folder_workflow',
  'intranet_folder_workflow',
  'intranet_workflow',
  'one_state_workflow',
  'plone_workflow',
  'simple_publication_workflow',
  'comment_review_workflow',
  'comment_one_state_workflow',
];

interface WorkflowsResponse {
  workflows: Workflow[];
}

/**
 * The Workflow Manager control panel. Without `?workflow=<id>` it lists the
 * site's workflows, with the button that adds one. With it, it shows the
 * editor of that workflow.
 */
export default function WorkflowPanel() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedWorkflow = searchParams.get('workflow');

  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<WorkflowManagerError | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [isCreating, setCreating] = useState(false);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  useEffect(() => {
    if (selectedWorkflow) return undefined;
    let active = true;
    setIsLoading(true);
    listWorkflows()
      .then((response) => {
        if (!active) return;
        setWorkflows((response as WorkflowsResponse).workflows);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const failure =
          error instanceof WorkflowManagerError
            ? error
            : new WorkflowManagerError('Network error', 0, undefined);
        setLoadError(failure);
        if (failure.status !== 401) {
          notify(
            t('workflowManager.controlpanel.loadError', {
              error: failure.message,
              defaultValue: 'Error loading workflows: {{error}}',
            }),
            'error',
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedWorkflow, reloadCount, t]);

  const handleCreate = (cloneFrom: string | null, name: string) => {
    if (!cloneFrom) return;
    setCreateOpen(false);
    setCreating(true);
    addWorkflow(cloneFrom, name)
      .then((response) => {
        setSearchParams({
          workflow: (response as { workflow_id: string }).workflow_id,
        });
      })
      .catch((error: unknown) => {
        const reason =
          error instanceof Error && error.message ? ` ${error.message}` : '';
        notify(
          `${t('workflowManager.controlpanel.createError', {
            defaultValue: 'Error creating workflow.',
          })}${reason}`,
          'error',
        );
      })
      .finally(() => setCreating(false));
  };

  if (selectedWorkflow) {
    return (
      <WorkflowView key={selectedWorkflow} workflowId={selectedWorkflow} />
    );
  }

  // The services answer 401 to users without the `Manage portal` permission.
  if (loadError?.status === 401) {
    return (
      <p role="alert" className="p-6">
        {t('workflowManager.controlpanel.unauthorized', {
          defaultValue:
            'You need the Manage portal permission to use the Workflow Manager.',
        })}
      </p>
    );
  }

  const showLoading = isLoading || isCreating;
  const loadingText = isCreating
    ? t('workflowManager.controlpanel.creatingWorkflow', {
        defaultValue: 'Creating Workflow...',
      })
    : t('workflowManager.controlpanel.loadingWorkflows', {
        defaultValue: 'Loading Workflows...',
      });

  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Link to="/controlpanel" className="text-sm underline">
            {t('workflowManager.controlpanel.back', {
              defaultValue: 'Back',
            })}
          </Link>
          <h1 className="text-2xl font-semibold">
            {t('workflowManager.controlpanel.title', {
              defaultValue: 'Workflow Manager',
            })}
          </h1>
        </div>
        <Button variant="primary" accent onPress={() => setCreateOpen(true)}>
          <AddIcon size="sm" aria-hidden />
          {t('workflowManager.controlpanel.addWorkflow', {
            defaultValue: 'Add workflow',
          })}
        </Button>
      </header>

      {showLoading ? (
        <Spinner label={loadingText} />
      ) : (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">
            {t('workflowManager.controlpanel.selectWorkflow', {
              defaultValue: 'Please select your workflow',
            })}
          </h2>
          <WorkflowTable
            workflows={workflows.filter(
              (workflow) => !PLONE_SHIPPED_WORKFLOWS.includes(workflow.id),
            )}
            handleWorkflowClick={(workflowId) =>
              setSearchParams({ workflow: workflowId })
            }
            isClickable
            onChanged={reload}
          />
        </section>
      )}

      <Modal isOpen={isCreateOpen} onOpenChange={setCreateOpen} isDismissable>
        <CreateWorkflow
          workflows={workflows}
          onCreate={handleCreate}
          onClose={() => setCreateOpen(false)}
        />
      </Modal>
    </div>
  );
}
