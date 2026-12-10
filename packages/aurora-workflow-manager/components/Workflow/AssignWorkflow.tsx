import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Checkbox,
  Dialog,
  Heading,
  Modal,
  Select,
} from '@plone/quanta';
import type { AssignWorkflowProps as BaseAssignWorkflowProps } from '@plone-collective/workflow-manager-core/types/workflow';
import { assignWorkflow, updateWorkflowSecurity } from '../../api';
import { notify } from '../../helpers/notify';

export interface AssignWorkflowProps extends BaseAssignWorkflowProps {
  /** Called once the workflow is assigned: the editor reads it again. */
  onAssigned?: () => void;
}

/**
 * The dialog that assigns the workflow to a content type. It can also update
 * the security of the content that already exists, after the assignment.
 */
export default function AssignWorkflow({
  workflow,
  isOpen,
  onClose,
  onAssigned,
}: AssignWorkflowProps) {
  const { t } = useTranslation();
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [updateSecurity, setUpdateSecurity] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSelectedTypeId(null);
      setUpdateSecurity(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleAssign = async () => {
    if (!selectedTypeId || !workflow?.id) return;

    setIsSubmitting(true);
    try {
      await assignWorkflow(workflow.id, selectedTypeId);
      if (updateSecurity) {
        // Role mappings of the content that already exists follow the workflow.
        await updateWorkflowSecurity(workflow.id);
      }
      notify(
        t('workflowManager.workflow.assign.success', {
          defaultValue:
            'Workflow Assigned. The workflow has been assigned successfully.',
        }),
        'success',
      );
      onAssigned?.();
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      notify(
        t('workflowManager.workflow.assign.failed', {
          message: message || 'An unknown error occurred.',
          defaultValue: 'Assignment failed: {{message}}',
        }),
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const assignableTypes = workflow?.context_data?.assignable_types || [];

  return (
    <Modal
      isOpen={isOpen && Boolean(workflow)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      isDismissable
    >
      <Dialog className="mx-auto w-full p-8">
        <div className="flex flex-col gap-5">
          <Heading slot="title" className="text-xl font-semibold">
            {t('workflowManager.workflow.assign.title', {
              defaultValue: 'Assign Workflow',
            })}
          </Heading>
          <Select
            label={t('workflowManager.workflow.assign.label', {
              defaultValue:
                'Select the content type you would like to assign this workflow to.',
            })}
            placeholder={t('workflowManager.workflow.assign.placeholder', {
              defaultValue: 'Select a content type...',
            })}
            selectedKey={selectedTypeId}
            onSelectionChange={(key) =>
              setSelectedTypeId(key === null ? null : String(key))
            }
            items={assignableTypes.map((type) => ({
              label: type.title,
              value: type.id,
            }))}
            isDisabled={isSubmitting || assignableTypes.length === 0}
          />
          <Checkbox
            isSelected={updateSecurity}
            onChange={setUpdateSecurity}
            isDisabled={isSubmitting}
          >
            {t('workflowManager.workflow.assign.updateSecurity', {
              defaultValue: 'Also update the security of the existing content',
            })}
          </Checkbox>
          <div className="flex justify-end gap-2">
            <Button onPress={onClose} isDisabled={isSubmitting}>
              {t('workflowManager.workflow.assign.cancel', {
                defaultValue: 'Cancel',
              })}
            </Button>
            <Button
              variant="primary"
              accent
              onPress={() => void handleAssign()}
              isDisabled={!selectedTypeId || isSubmitting}
              isPending={isSubmitting}
            >
              {isSubmitting
                ? t('workflowManager.workflow.assign.assigning', {
                    defaultValue: 'Assigning...',
                  })
                : t('workflowManager.workflow.assign.assign', {
                    defaultValue: 'Assign',
                  })}
            </Button>
          </div>
        </div>
      </Dialog>
    </Modal>
  );
}
