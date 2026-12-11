import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Spinner } from '@plone/quanta';
import { AddIcon, CheckboxIcon } from '@plone/icons';
import type {
  ValidationErrors,
  Workflow,
} from '@plone-collective/workflow-manager-core/types/workflow';
import { validateWorkflow } from '../../api';
import { notify } from '../../helpers/notify';
import CreateState from '../States/CreateState';
import CreateTransition from '../Transitions/CreateTransition';
import AssignWorkflow from './AssignWorkflow';
import WorkflowValidation from './WorkflowValidation';

export interface ActionsToolbarProps {
  workflowId: string;
  workflow: Workflow;
  /** Called after the workflow is assigned or a transition is added: the editor reads it again. */
  onChanged?: () => void;
}

interface ValidationState {
  loading: boolean;
  errors: ValidationErrors | null;
}

const IDLE: ValidationState = { loading: false, errors: null };

const hasErrors = (errors: ValidationErrors) =>
  Boolean(
    errors.initial_state_error ||
    errors.state_errors.length > 0 ||
    errors.transition_errors.length > 0,
  );

/**
 * The buttons over the graph: add a state or a transition, run the sanity
 * check, and assign the workflow. The result of the check is kept here, and
 * shown in the validation dialog.
 */
export default function ActionsToolbar({
  workflowId,
  workflow,
  onChanged,
}: ActionsToolbarProps) {
  const { t } = useTranslation();
  const [isCreateStateOpen, setCreateStateOpen] = useState(false);
  const [isCreateTransitionOpen, setCreateTransitionOpen] = useState(false);
  const [isAssignDialogOpen, setAssignDialogOpen] = useState(false);
  const [validation, setValidation] = useState<ValidationState>(IDLE);

  useEffect(() => {
    setValidation(IDLE);
  }, [workflowId]);

  const runSanityCheck = async () => {
    setValidation({ loading: true, errors: null });
    try {
      const result = (await validateWorkflow(workflowId)) as {
        errors: ValidationErrors;
      };
      setValidation({ loading: false, errors: result.errors });
      if (hasErrors(result.errors)) {
        notify(
          t('workflowManager.workflow.toolbar.validationErrors', {
            defaultValue:
              'Errors were found. Click "View Results" for details.',
          }),
          'error',
        );
      } else {
        notify(
          t('workflowManager.workflow.toolbar.validationOk', {
            defaultValue: 'No errors found in the workflow.',
          }),
          'success',
        );
      }
    } catch (error) {
      setValidation(IDLE);
      const message = error instanceof Error ? error.message : '';
      notify(
        t('workflowManager.workflow.toolbar.validationFailed', {
          message: message || 'An unknown error occurred.',
          defaultValue: 'Validation failed: {{message}}',
        }),
        'error',
      );
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          accent
          onPress={() => setCreateStateOpen(true)}
        >
          <AddIcon size="sm" aria-hidden />
          {t('workflowManager.workflow.toolbar.addState', {
            defaultValue: 'Add State',
          })}
        </Button>
        <Button onPress={() => setCreateTransitionOpen(true)}>
          {t('workflowManager.workflow.toolbar.addTransition', {
            defaultValue: 'Add Transition',
          })}
        </Button>
        <Button
          onPress={() => void runSanityCheck()}
          isDisabled={validation.loading}
        >
          {validation.loading ? (
            <Spinner
              size="xs"
              label={t('workflowManager.workflow.toolbar.running', {
                defaultValue: 'Running sanity check...',
              })}
            />
          ) : (
            <CheckboxIcon size="sm" aria-hidden />
          )}
          {validation.loading
            ? t('workflowManager.workflow.toolbar.checking', {
                defaultValue: 'Checking...',
              })
            : t('workflowManager.workflow.toolbar.sanityCheck', {
                defaultValue: 'Sanity Check',
              })}
        </Button>
        <Button onPress={() => setAssignDialogOpen(true)}>
          {t('workflowManager.workflow.toolbar.assign', {
            defaultValue: 'Assign',
          })}
        </Button>
        <WorkflowValidation validationErrors={validation.errors} />
      </div>

      <CreateState
        workflowId={workflowId}
        isOpen={isCreateStateOpen}
        onClose={() => setCreateStateOpen(false)}
        onCreated={onChanged}
      />
      <CreateTransition
        workflowId={workflowId}
        workflow={workflow}
        isOpen={isCreateTransitionOpen}
        onClose={() => setCreateTransitionOpen(false)}
        onCreated={onChanged}
      />
      <AssignWorkflow
        workflow={workflow}
        isOpen={isAssignDialogOpen}
        onClose={() => setAssignDialogOpen(false)}
        onAssigned={onChanged}
      />
    </>
  );
}
