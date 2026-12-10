import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  Heading,
  Modal,
  Select,
  Switch,
  TextAreaField,
  TextField,
} from '@plone/quanta';
import { BinIcon } from '@plone/icons';
import type { PropertiesTabProps } from '@plone-collective/workflow-manager-core/types/state';

/**
 * The properties of a state: title, description and whether it is the
 * initial state. It also deletes the state, after a confirmation. A state
 * that a transition leads to is deleted only with a replacement state.
 */
const PropertiesTab = ({
  data,
  onChange,
  handleDeleteState,
  selectedStateId,
  isDisabled,
  needsReplacement = false,
  replacementStates = [],
}: PropertiesTabProps) => {
  const { t } = useTranslation();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [replacementId, setReplacementId] = useState<string | null>(null);

  if (isDisabled || !selectedStateId) {
    return <p>{t('workflowManager.states.properties.select')}</p>;
  }

  const closeConfirm = () => {
    setIsConfirmOpen(false);
    setReplacementId(null);
  };
  // A state that a transition leads to can only go with a replacement.
  const canDelete = !needsReplacement || replacementId !== null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          aria-label={t('workflowManager.states.properties.delete')}
          onPress={() => setIsConfirmOpen(true)}
        >
          <BinIcon size="xs" />
        </Button>
      </div>

      <TextField
        label={t('workflowManager.states.properties.title')}
        value={data.title}
        onChange={(title) => onChange({ ...data, title })}
        isRequired
      />
      <TextAreaField
        label={t('workflowManager.states.properties.description')}
        value={data.description}
        onChange={(description) => onChange({ ...data, description })}
      />
      <div className="flex flex-col gap-1">
        <Switch
          isSelected={data.isInitialState}
          onChange={(isInitialState) => onChange({ ...data, isInitialState })}
        >
          {t('workflowManager.states.properties.initialState')}
        </Switch>
        <p className="text-sm text-quanta-pigeon">
          {t('workflowManager.states.properties.initialStateHelp')}
        </p>
      </div>

      <Modal
        isOpen={isConfirmOpen}
        onOpenChange={(open) =>
          open ? setIsConfirmOpen(true) : closeConfirm()
        }
        isDismissable
      >
        <Dialog className="mx-auto w-full p-8">
          <Heading slot="title" className="text-xl font-semibold">
            {t('workflowManager.states.properties.deleteTitle')}
          </Heading>
          <p>
            {t('workflowManager.states.properties.deleteMessage', {
              title: data.title,
            })}
          </p>
          {needsReplacement && (
            <Select
              label={t('workflowManager.states.properties.replacement')}
              description={t(
                'workflowManager.states.properties.replacementHelp',
              )}
              placeholder={t(
                'workflowManager.states.properties.replacementPlaceholder',
              )}
              selectedKey={replacementId}
              onSelectionChange={(key) =>
                setReplacementId(key ? String(key) : null)
              }
              items={replacementStates.map((state) => ({
                label: state.title,
                value: state.id,
              }))}
              className="mt-4"
            />
          )}
          <div className="mt-4 flex justify-end gap-2">
            <Button onPress={closeConfirm}>
              {t('workflowManager.states.properties.cancel')}
            </Button>
            <Button
              variant="primary"
              accent
              isDisabled={!canDelete}
              onPress={() => {
                closeConfirm();
                handleDeleteState(
                  selectedStateId,
                  needsReplacement ? (replacementId ?? undefined) : undefined,
                );
              }}
            >
              {t('workflowManager.states.properties.deleteConfirm')}
            </Button>
          </div>
        </Dialog>
      </Modal>
    </div>
  );
};

export default PropertiesTab;
