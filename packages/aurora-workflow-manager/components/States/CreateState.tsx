import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  Heading,
  Modal,
  Select,
  TextField,
} from '@plone/quanta';
import { addState, getWorkflow } from '../../api';
import { notify } from '../../helpers/notify';
import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';
import type { CreateStateProps } from '@plone-collective/workflow-manager-core/types/state';

/** How long the dialog stays open after a state is created, as in Volto. */
const CLOSE_DELAY_MS = 1500;

type TitleError = 'titleRequired' | 'titleTooShort' | 'titleExists' | null;

/**
 * The dialog that adds a state to a workflow, blank or cloned from another
 * state. The title must be new in the workflow.
 */
const CreateState = ({
  workflowId,
  isOpen,
  onClose,
  onCreated,
}: CreateStateProps) => {
  const { t } = useTranslation();
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [cloneFromStateId, setCloneFromStateId] = useState<string | null>(null);
  const [newStateTitle, setNewStateTitle] = useState('');
  const [newStateDescription, setNewStateDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load the workflow each time the dialog opens, and start fresh on close.
  useEffect(() => {
    if (!isOpen) {
      setCloneFromStateId(null);
      setNewStateTitle('');
      setNewStateDescription('');
      setIsSubmitting(false);
      setWorkflow(null);
      return;
    }
    let active = true;
    getWorkflow(workflowId)
      .then((loaded) => {
        if (active) setWorkflow(loaded as Workflow);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message =
          error instanceof Error && error.message
            ? error.message
            : t('workflowManager.states.create.unexpectedError');
        notify(
          t('workflowManager.states.create.createError', { message }),
          'error',
        );
      });
    return () => {
      active = false;
    };
  }, [isOpen, workflowId, t]);

  const validateTitle = (title: string): TitleError => {
    if (!title.trim()) {
      return 'titleRequired';
    }
    if (title.length < 2) {
      return 'titleTooShort';
    }
    const stateId = title.trim().replace(/\s+/g, '_').toLowerCase();
    const existing = (workflow?.states ?? []).find(
      (state) =>
        state.id === stateId ||
        state.title.toLowerCase() === title.toLowerCase(),
    );
    return existing ? 'titleExists' : null;
  };

  const titleError = newStateTitle ? validateTitle(newStateTitle) : null;
  const isFormValid =
    newStateTitle.trim() !== '' &&
    titleError === null &&
    workflow !== null &&
    !isSubmitting;

  const handleCreate = async () => {
    if (!newStateTitle || !workflow) return;

    const error = validateTitle(newStateTitle);
    if (error) {
      notify(t(`workflowManager.states.create.${error}`), 'error');
      return;
    }

    setIsSubmitting(true);
    const stateData: {
      title: string;
      description?: string;
      clone_from_id?: string;
    } = { title: newStateTitle.trim() };
    if (newStateDescription.trim()) {
      stateData.description = newStateDescription.trim();
    }
    if (cloneFromStateId) {
      stateData.clone_from_id = cloneFromStateId;
    }

    try {
      await addState(workflowId, stateData);
      setIsSubmitting(false);
      setNewStateTitle('');
      notify(t('workflowManager.states.create.created'), 'success');
      onCreated?.();
      try {
        setWorkflow((await getWorkflow(workflowId)) as Workflow);
      } catch {
        // The list is refreshed when the dialog closes; keep the new state.
      }
      window.setTimeout(onClose, CLOSE_DELAY_MS);
    } catch (caught) {
      setIsSubmitting(false);
      const message =
        caught instanceof Error && caught.message
          ? caught.message
          : t('workflowManager.states.create.unexpectedError');
      notify(
        t('workflowManager.states.create.createError', { message }),
        'error',
      );
    }
  };

  const states = workflow?.states ?? [];

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      isDismissable
    >
      <Dialog className="mx-auto w-full p-8">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <Heading slot="title" className="text-xl font-semibold">
              {t('workflowManager.states.create.title')}
            </Heading>
            <p className="text-sm text-quanta-pigeon">
              {t('workflowManager.states.create.description', {
                workflow: workflow?.title ?? '',
              })}
            </p>
          </div>

          <Select
            label={t('workflowManager.states.create.cloneLabel')}
            placeholder={t('workflowManager.states.create.clonePlaceholder')}
            selectedKey={cloneFromStateId}
            onSelectionChange={(key) =>
              setCloneFromStateId(key ? String(key) : null)
            }
            items={states.map((state) => ({
              label: state.title,
              value: state.id,
            }))}
            isDisabled={isSubmitting}
          />
          <p className="-mt-3 text-sm text-quanta-pigeon">
            {t('workflowManager.states.create.cloneHelp')}
          </p>

          <TextField
            label={t('workflowManager.states.create.nameLabel')}
            value={newStateTitle}
            onChange={setNewStateTitle}
            isRequired
            isInvalid={titleError !== null}
            errorMessage={
              titleError
                ? t(`workflowManager.states.create.${titleError}`)
                : undefined
            }
            description={t('workflowManager.states.create.nameHelp')}
            isDisabled={isSubmitting}
          />

          <TextField
            label={t('workflowManager.states.create.descriptionLabel')}
            value={newStateDescription}
            onChange={setNewStateDescription}
            description={t('workflowManager.states.create.descriptionHelp')}
            isDisabled={isSubmitting}
          />

          <div className="flex justify-end gap-2">
            <Button onPress={onClose} isDisabled={isSubmitting}>
              {t('workflowManager.states.create.cancel')}
            </Button>
            <Button
              variant="primary"
              accent
              onPress={() => void handleCreate()}
              isDisabled={!isFormValid}
              isPending={isSubmitting}
            >
              {isSubmitting
                ? t('workflowManager.states.create.submitting')
                : t('workflowManager.states.create.submit')}
            </Button>
          </div>
        </div>
      </Dialog>
    </Modal>
  );
};

export default CreateState;
