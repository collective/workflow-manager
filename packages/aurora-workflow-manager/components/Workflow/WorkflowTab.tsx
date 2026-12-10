import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TextAreaField, TextField } from '@plone/quanta';
import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';
import type { WorkflowTabProps as BaseWorkflowTabProps } from '@plone-collective/workflow-manager-core/types/workflow';

export interface WorkflowTabProps extends BaseWorkflowTabProps {
  /** The saved workflow: the form starts from it, and again after each save. */
  workflow: Workflow;
}

interface WorkflowForm {
  title: string;
  description: string;
}

const formOf = (workflow: Workflow): WorkflowForm => ({
  title: workflow.title || '',
  description: workflow.description || '',
});

/**
 * The Workflow tab of the sidebar: the title and the description of the
 * workflow. It reports the edited values to the editor, or null when they
 * are the saved ones.
 */
export default function WorkflowTab({
  workflow,
  onDataChange,
  isDisabled,
}: WorkflowTabProps) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<WorkflowForm>(() =>
    formOf(workflow),
  );

  useEffect(() => {
    setFormData(formOf(workflow));
  }, [workflow]);

  useEffect(() => {
    const saved = formOf(workflow);
    const changed =
      formData.title !== saved.title ||
      formData.description !== saved.description;
    onDataChange(changed ? formData : null);
  }, [formData, workflow, onDataChange]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <TextField
        label={t('workflowManager.workflow.tab.title', {
          defaultValue: 'Title',
        })}
        value={formData.title}
        onChange={(value) =>
          setFormData((previous) => ({ ...previous, title: value }))
        }
        isRequired
        isDisabled={isDisabled}
      />
      <TextAreaField
        label={t('workflowManager.workflow.tab.description', {
          defaultValue: 'Description',
        })}
        value={formData.description}
        onChange={(value) =>
          setFormData((previous) => ({ ...previous, description: value }))
        }
        isDisabled={isDisabled}
      />
    </div>
  );
}
