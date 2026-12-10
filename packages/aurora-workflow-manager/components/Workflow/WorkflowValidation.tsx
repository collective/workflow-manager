import { useTranslation } from 'react-i18next';
import { Button, Dialog, DialogTrigger, Heading, Modal } from '@plone/quanta';
import type {
  ValidationError,
  ValidationErrors,
} from '@plone-collective/workflow-manager-core/types/workflow';

export interface WorkflowValidationProps {
  validationErrors: ValidationErrors | null;
}

function ErrorList({ errors }: { errors: ValidationError[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {errors.map((error, index) => (
        <li key={`${error.id ?? ''}-${index}`}>
          <strong>{error.title || error.id}</strong>: {error.error}
        </li>
      ))}
    </ul>
  );
}

/**
 * The button that shows the result of the last sanity check, in a dialog
 * that lists the errors, when there are some.
 */
export default function WorkflowValidation({
  validationErrors,
}: WorkflowValidationProps) {
  const { t } = useTranslation();

  if (!validationErrors) {
    return null;
  }

  const hasErrors = Boolean(
    validationErrors.initial_state_error ||
    validationErrors.state_errors.length > 0 ||
    validationErrors.transition_errors.length > 0,
  );

  return (
    <DialogTrigger>
      <Button variant={hasErrors ? 'destructive' : 'neutral'}>
        {hasErrors
          ? t('workflowManager.workflow.validation.viewErrors', {
              defaultValue: 'View Validation Errors',
            })
          : t('workflowManager.workflow.validation.viewResults', {
              defaultValue: 'View Validation Results',
            })}
      </Button>
      <Modal isDismissable>
        <Dialog className="mx-auto w-full p-8">
          {({ close }) => (
            <div className="flex flex-col gap-4">
              <Heading slot="title" className="text-xl font-semibold">
                {t('workflowManager.workflow.validation.title', {
                  defaultValue: 'Validation Results',
                })}
              </Heading>
              {hasErrors ? (
                <>
                  {validationErrors.initial_state_error && (
                    <p>
                      <strong>
                        {t('workflowManager.workflow.validation.initialState', {
                          defaultValue: 'Initial State Error:',
                        })}
                      </strong>{' '}
                      {t(
                        'workflowManager.workflow.validation.initialStateText',
                        {
                          defaultValue:
                            'The workflow must have a valid initial state.',
                        },
                      )}
                    </p>
                  )}
                  {validationErrors.state_errors.length > 0 && (
                    <section className="flex flex-col gap-2">
                      <Heading level={3}>
                        {t('workflowManager.workflow.validation.stateErrors', {
                          defaultValue: 'State Errors',
                        })}
                      </Heading>
                      <ErrorList errors={validationErrors.state_errors} />
                    </section>
                  )}
                  {validationErrors.transition_errors.length > 0 && (
                    <section className="flex flex-col gap-2">
                      <Heading level={3}>
                        {t(
                          'workflowManager.workflow.validation.transitionErrors',
                          { defaultValue: 'Transition Errors' },
                        )}
                      </Heading>
                      <ErrorList errors={validationErrors.transition_errors} />
                    </section>
                  )}
                </>
              ) : (
                <p>
                  {t('workflowManager.workflow.validation.none', {
                    defaultValue: 'No validation errors found.',
                  })}
                </p>
              )}
              <div className="flex justify-end">
                <Button variant="primary" accent onPress={close}>
                  {t('workflowManager.workflow.validation.close', {
                    defaultValue: 'Close',
                  })}
                </Button>
              </div>
            </div>
          )}
        </Dialog>
      </Modal>
    </DialogTrigger>
  );
}
