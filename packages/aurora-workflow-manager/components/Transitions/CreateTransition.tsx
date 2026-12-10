import type { FC, FormEvent } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  Heading,
  Modal,
  Select,
  TextAreaField,
  TextField,
} from '@plone/quanta';
import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';
import { notify } from '../../helpers/notify';
import { createAndLinkTransition } from './createAndLinkTransition';
import {
  type TransitionTitleError,
  transitionIdFromTitle,
  validateTransitionTitle,
} from './transitionForm';

export interface CreateTransitionProps {
  workflowId: string;
  /** The workflow the transition is added to: its states and transitions. */
  workflow: Workflow;
  isOpen: boolean;
  onClose: () => void;
  /** Called after the transition is created, so the parent refreshes the workflow. */
  onCreated?: () => void;
  /** The state the transition starts from: it is listed among its transitions. */
  initialSourceStateId?: string | null;
  /** The destination of the transition. When set, it can't be changed. */
  initialDestinationStateId?: string | null;
}

type CreateTransitionFormProps = Omit<CreateTransitionProps, 'isOpen'>;

/**
 * The dialog that adds a transition to a workflow: a name, a destination state,
 * an optional description and an optional transition to clone.
 *
 * The form is mounted each time the dialog opens, so it starts from the
 * initial states the graph gives it.
 */
function CreateTransitionForm({
  workflowId,
  workflow,
  onClose,
  onCreated,
  initialSourceStateId,
  initialDestinationStateId,
}: CreateTransitionFormProps) {
  const { t } = useTranslation();
  const [cloneFromTransitionId, setCloneFromTransitionId] = useState<
    string | null
  >(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [destinationStateId, setDestinationStateId] = useState<string | null>(
    initialDestinationStateId || null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleError = title ? validateTransitionTitle(title, workflow) : null;
  const isFormValid =
    title.trim() !== '' && !!destinationStateId && !titleError && !isSubmitting;

  const titleErrorMessage = (code: TransitionTitleError) => {
    switch (code) {
      case 'required':
        return t('workflowManager.transitions.create.titleRequired', {
          defaultValue: 'Transition title is required',
        });
      case 'tooShort':
        return t('workflowManager.transitions.create.titleTooShort', {
          defaultValue: 'Transition title must be at least 2 characters',
        });
      case 'exists':
        return t('workflowManager.transitions.create.titleExists', {
          defaultValue: 'A transition with this title already exists',
        });
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFormValid || !destinationStateId) return;
    setIsSubmitting(true);
    try {
      await createAndLinkTransition(
        workflow,
        transitionIdFromTitle(title),
        {
          title: title.trim(),
          new_state_id: destinationStateId,
          description: description.trim() || undefined,
          clone_from_id: cloneFromTransitionId || undefined,
        },
        initialSourceStateId ?? null,
      );
      notify(
        t('workflowManager.transitions.create.created', {
          defaultValue: 'Transition Created',
        }),
      );
      onCreated?.();
      onClose();
    } catch (error) {
      notify(
        error instanceof Error && error.message
          ? error.message
          : t('workflowManager.transitions.create.unexpected', {
              defaultValue: 'An unexpected error occurred.',
            }),
        'error',
      );
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen isDismissable onOpenChange={(open) => !open && onClose()}>
      <Dialog className="mx-auto w-full p-8">
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <Heading slot="title" className="text-xl font-semibold">
              {t('workflowManager.transitions.create.title', {
                defaultValue: 'Create new transition',
              })}
            </Heading>
            <p className="text-sm text-quanta-pigeon">
              {t('workflowManager.transitions.create.description', {
                workflow: workflow.title,
                defaultValue:
                  'This will add a new transition to the workflow "{{workflow}}".',
              })}
            </p>
          </div>

          <Select
            label={t('workflowManager.transitions.create.clone', {
              defaultValue: 'Clone from existing transition (optional)',
            })}
            description={t('workflowManager.transitions.create.cloneHelp', {
              defaultValue:
                'Cloning will copy the destination, guards, and other properties from the selected transition.',
            })}
            placeholder={t(
              'workflowManager.transitions.create.clonePlaceholder',
              {
                defaultValue: 'Select a transition to clone from...',
              },
            )}
            selectedKey={cloneFromTransitionId}
            onSelectionChange={(key) =>
              setCloneFromTransitionId(key === null ? null : String(key))
            }
            items={(workflow.transitions || []).map((transition) => ({
              label: transition.title,
              value: transition.id,
            }))}
            isDisabled={isSubmitting}
          />

          <Select
            label={t('workflowManager.transitions.create.destination', {
              defaultValue: 'Destination State',
            })}
            placeholder={t(
              'workflowManager.transitions.create.destinationPlaceholder',
              { defaultValue: 'Select a destination state...' },
            )}
            selectedKey={destinationStateId}
            onSelectionChange={(key) =>
              setDestinationStateId(key === null ? null : String(key))
            }
            items={(workflow.states || []).map((state) => ({
              label: state.title,
              value: state.id,
            }))}
            isDisabled={isSubmitting || !!initialDestinationStateId}
            isRequired
          />

          <TextField
            label={t('workflowManager.transitions.create.name', {
              defaultValue: 'Transition Name',
            })}
            description={t('workflowManager.transitions.create.nameHelp', {
              defaultValue: 'Enter transition name...',
            })}
            value={title}
            onChange={setTitle}
            isRequired
            isInvalid={!!titleError}
            errorMessage={
              titleError ? titleErrorMessage(titleError) : undefined
            }
            isDisabled={isSubmitting}
          />

          <TextAreaField
            label={t('workflowManager.transitions.create.descriptionLabel', {
              defaultValue: 'Description (optional)',
            })}
            description={t(
              'workflowManager.transitions.create.descriptionHelp',
              {
                defaultValue: 'Enter a brief description of this transition...',
              },
            )}
            value={description}
            onChange={setDescription}
            isDisabled={isSubmitting}
          />

          <div className="flex justify-end gap-2">
            <Button onPress={onClose} isDisabled={isSubmitting}>
              {t('workflowManager.transitions.create.cancel', {
                defaultValue: 'Cancel',
              })}
            </Button>
            <Button
              type="submit"
              variant="primary"
              accent
              isDisabled={!isFormValid}
              isPending={isSubmitting}
            >
              {isSubmitting
                ? t('workflowManager.transitions.create.submitting', {
                    defaultValue: 'Creating...',
                  })
                : t('workflowManager.transitions.create.submit', {
                    defaultValue: 'Add Transition',
                  })}
            </Button>
          </div>
        </form>
      </Dialog>
    </Modal>
  );
}

/**
 * Adds a transition to a workflow. Nothing renders while the dialog is closed.
 */
const CreateTransition: FC<CreateTransitionProps> = ({ isOpen, ...props }) => {
  if (!isOpen) {
    return null;
  }
  return <CreateTransitionForm {...props} />;
};

export default CreateTransition;
