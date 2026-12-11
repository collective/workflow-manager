import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, Heading, Select, TextField } from '@plone/quanta';
import type { CreateWorkflowProps } from '@plone-collective/workflow-manager-core/types/workflow';

/**
 * The dialog that adds a workflow: a name, and the workflow to clone it
 * from. It is opened in a Modal by the control panel.
 */
export default function CreateWorkflow({
  workflows,
  onCreate,
  onClose,
}: CreateWorkflowProps) {
  const { t } = useTranslation();
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const [workflowName, setWorkflowName] = useState('');

  const handleCreate = () => {
    if (workflowName && selectedWorkflow) {
      onCreate(selectedWorkflow, workflowName);
    }
  };

  return (
    <Dialog className="mx-auto w-full p-8">
      <div className="flex flex-col gap-5">
        <Heading slot="title" className="text-xl font-semibold">
          {t('workflowManager.controlpanel.create.title', {
            defaultValue: 'Create new workflow',
          })}
        </Heading>
        <Select
          label={t('workflowManager.controlpanel.create.cloneFrom', {
            defaultValue: 'Clone from',
          })}
          description={t('workflowManager.controlpanel.create.cloneFromHelp', {
            defaultValue:
              "Select the workflow you'd like to use as the basis for the new workflow you're creating.",
          })}
          selectedKey={selectedWorkflow}
          onSelectionChange={(key) =>
            setSelectedWorkflow(key === null ? null : String(key))
          }
          items={workflows.map((workflow) => ({
            label: workflow.title || workflow.id,
            value: workflow.id,
          }))}
        />
        <TextField
          label={t('workflowManager.controlpanel.create.name', {
            defaultValue: 'Workflow Name',
          })}
          description={t('workflowManager.controlpanel.create.nameHelp', {
            defaultValue: 'An id will be generated from this title.',
          })}
          value={workflowName}
          onChange={setWorkflowName}
          isRequired
        />
        <div className="flex justify-end gap-2">
          <Button onPress={onClose}>
            {t('workflowManager.controlpanel.create.cancel', {
              defaultValue: 'Cancel',
            })}
          </Button>
          <Button
            variant="primary"
            accent
            onPress={handleCreate}
            isDisabled={!workflowName || !selectedWorkflow}
          >
            {t('workflowManager.controlpanel.create.add', {
              defaultValue: 'Add',
            })}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
