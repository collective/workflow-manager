import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  DialogTrigger,
  Heading,
  Modal,
  Select,
  Switch,
  TextAreaField,
  TextField,
} from '@plone/quanta';
import { BinIcon } from '@plone/icons';
import type {
  PropertiesData,
  PropertiesTabProps,
} from '@plone-collective/workflow-manager-core/types/transition';

/**
 * The properties of a transition: title, description, destination state and
 * automatic trigger. Deleting the transition is confirmed in a dialog.
 *
 * The destination choices come from `schema.properties.new_state_id.choices`,
 * a list of `[stateId, title]` pairs, as the Volto add-on builds them.
 */
const PropertiesTab: FC<PropertiesTabProps> = ({
  data,
  schema,
  onChange,
  isDisabled,
  handleDeleteTransition,
  selectedTransitionId,
}) => {
  const { t } = useTranslation();

  if (isDisabled) {
    return (
      <p className="text-sm text-quanta-iron">
        {t('workflowManager.transitions.fields.empty', {
          defaultValue: 'Select a transition to edit its properties.',
        })}
      </p>
    );
  }

  const choices: [string, string][] =
    schema?.properties?.new_state_id?.choices ?? [];
  const changeField = <K extends keyof PropertiesData>(
    field: K,
    value: PropertiesData[K],
  ) => onChange({ ...data, [field]: value });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <DialogTrigger>
          <Button
            variant="destructive"
            aria-label={t('workflowManager.transitions.fields.delete', {
              defaultValue: 'Delete transition',
            })}
          >
            <BinIcon aria-hidden="true" />
          </Button>
          <Modal isDismissable>
            <Dialog role="alertdialog">
              {({ close }) => (
                <>
                  <Heading slot="title" className="text-lg font-semibold">
                    {t('workflowManager.transitions.fields.deleteTitle', {
                      defaultValue: 'Delete transition',
                    })}
                  </Heading>
                  <p className="text-sm">
                    {t('workflowManager.transitions.fields.deleteConfirm', {
                      title: data.title,
                      defaultValue:
                        "Are you sure you want to delete '{{title}}' transition? This action cannot be undone.",
                    })}
                  </p>
                  <div className="flex justify-end gap-2">
                    <Button onPress={close}>
                      {t('workflowManager.transitions.fields.cancel', {
                        defaultValue: 'Cancel',
                      })}
                    </Button>
                    <Button
                      variant="destructive"
                      onPress={() => {
                        close();
                        handleDeleteTransition(selectedTransitionId);
                      }}
                    >
                      {t('workflowManager.transitions.fields.deleteAction', {
                        defaultValue: 'Delete',
                      })}
                    </Button>
                  </div>
                </>
              )}
            </Dialog>
          </Modal>
        </DialogTrigger>
      </div>

      <TextField
        label={t('workflowManager.transitions.fields.title', {
          defaultValue: 'Title',
        })}
        value={data.title}
        onChange={(value) => changeField('title', value)}
        isRequired
      />
      <TextAreaField
        label={t('workflowManager.transitions.fields.description', {
          defaultValue: 'Description',
        })}
        value={data.description}
        onChange={(value) => changeField('description', value)}
      />
      <Select
        label={t('workflowManager.transitions.fields.destination', {
          defaultValue: 'Destination State',
        })}
        selectedKey={data.new_state_id}
        onSelectionChange={(key) =>
          changeField('new_state_id', key ? String(key) : null)
        }
        items={choices.map(([value, label]) => ({ label, value }))}
        isRequired
      />
      <Switch
        isSelected={data.trigger_type}
        onChange={(value) => changeField('trigger_type', value)}
      >
        {t('workflowManager.transitions.fields.autoTrigger', {
          defaultValue: 'Auto Trigger',
        })}
      </Switch>
    </div>
  );
};

export default PropertiesTab;
