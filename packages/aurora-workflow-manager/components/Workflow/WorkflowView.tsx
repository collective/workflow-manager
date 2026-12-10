import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Button, Spinner } from '@plone/quanta';
import type {
  Workflow,
  WorkflowViewProps,
} from '@plone-collective/workflow-manager-core/types/workflow';
import {
  getWorkflow,
  updateState,
  updateTransition,
  updateWorkflow,
} from '../../api';
import { notify } from '../../helpers/notify';
import WorkflowGraph, { type SelectedItem } from '../Graph/WorkflowGraph';
import ActionsToolbar from './ActionsToolbar';
import WorkflowHeader from './WorkflowHeader';
import WorkflowSidebar, { type DataKind } from './WorkflowSidebar';

/** The data a tab reports: the fields it edits, with the id of its state or transition. */
interface PendingChange {
  payload: Record<string, unknown>;
  kind: DataKind;
}

/**
 * The editor of one workflow: its header, the actions, the graph, and the
 * sidebar with the tabs. Save sends the change the sidebar reported, then
 * reads the workflow again. The control panel renders it with a `key` per
 * workflow, so the draft of one never reaches another.
 */
export default function WorkflowView({ workflowId }: WorkflowViewProps) {
  const { t } = useTranslation();
  const [, setSearchParams] = useSearchParams();
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [payloadToSave, setPayloadToSave] = useState<PendingChange | null>(
    null,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  useEffect(() => {
    let active = true;
    getWorkflow(workflowId)
      .then((response) => {
        if (!active) return;
        setWorkflow(response as Workflow);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : String(error));
      });
    return () => {
      active = false;
    };
  }, [workflowId, reloadCount]);

  const handleDataChange = useCallback(
    (payload: Record<string, unknown> | null, kind: DataKind) => {
      setPayloadToSave(payload ? { payload, kind } : null);
    },
    [],
  );

  const handleSave = async () => {
    if (!payloadToSave) return;
    const { payload, kind } = payloadToSave;
    setIsSaving(true);
    try {
      if (kind === 'workflow') {
        await updateWorkflow(
          workflowId,
          payload as { title?: string; description?: string },
        );
      } else if (kind === 'state') {
        await updateState(workflowId, String(payload.id), payload);
      } else {
        await updateTransition(workflowId, String(payload.id), payload);
      }
      notify(
        t('workflowManager.workflow.view.saved', {
          defaultValue: 'Changes saved.',
        }),
        'success',
      );
      reload();
    } catch (error) {
      const reason =
        error instanceof Error && error.message ? ` ${error.message}` : '';
      notify(
        `${t('workflowManager.workflow.view.saveError', {
          defaultValue: 'Failed to save changes.',
        })}${reason}`,
        'error',
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (loadError) {
    return (
      <p role="alert" className="p-6">
        {t('workflowManager.workflow.view.loadError', {
          error: loadError,
          defaultValue: 'Error loading workflow: {{error}}',
        })}
      </p>
    );
  }

  if (!workflow || workflow.id !== workflowId) {
    return (
      <div className="p-6">
        <Spinner
          label={t('workflowManager.workflow.view.loading', {
            defaultValue: 'Loading workflow...',
          })}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-md border border-quanta-smoke p-4">
        <WorkflowHeader workflow={workflow} />
        <div className="flex items-center gap-2">
          <Button onPress={() => setSearchParams({})}>
            {t('workflowManager.workflow.view.back', {
              defaultValue: 'Back',
            })}
          </Button>
          <Button
            variant="primary"
            accent
            onPress={() => void handleSave()}
            isDisabled={!payloadToSave || isSaving}
            isPending={isSaving}
          >
            {t('workflowManager.workflow.view.save', {
              defaultValue: 'Save changes',
            })}
          </Button>
        </div>
      </div>

      <ActionsToolbar
        workflowId={workflow.id}
        workflow={workflow}
        onChanged={reload}
      />

      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="h-[500px] min-w-0 flex-1">
          <WorkflowGraph
            workflow={workflow}
            onSelectItem={setSelectedItem}
            onCreated={reload}
          />
        </div>
        <WorkflowSidebar
          currentWorkflow={workflow}
          onDataChange={handleDataChange}
          isDisabled={isSaving}
          onChanged={reload}
          selectedStateId={
            selectedItem?.kind === 'state' ? selectedItem.id : null
          }
          selectedTransitionId={
            selectedItem?.kind === 'transition' ? selectedItem.id : null
          }
        />
      </div>
    </div>
  );
}
