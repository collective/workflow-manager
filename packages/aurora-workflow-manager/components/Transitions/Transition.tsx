import type { FC } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Accordion,
  AccordionItem,
  AccordionItemTrigger,
  AccordionPanel,
  Heading,
  Select,
  Spinner,
} from '@plone/quanta';
import type {
  ListTransitionsResponse,
  Transition as TransitionObject,
  TransitionData,
  PropertiesData,
  GuardsData,
  SourceStatesData,
  TransitionProps,
} from '@plone-collective/workflow-manager-core/types/transition';
import type {
  ListStatesResponse,
  StateObject,
} from '@plone-collective/workflow-manager-core/types/state';
import { deleteTransition, listStates, listTransitions } from '../../api';
import { notify } from '../../helpers/notify';
import PropertiesTab from './Tabs/PropertiesTab';
import GuardsTab from './Tabs/GuardsTab';
import SourceStatesTab from './Tabs/SourceStatesTab';
import { toTransitionPayload, transitionToData } from './transitionForm';

const NO_TRANSITIONS: TransitionObject[] = [];
const NO_STATES: StateObject[] = [];
const EMPTY_PROPERTIES: PropertiesData = {
  title: '',
  description: '',
  new_state_id: null,
  trigger_type: false,
};
const EMPTY_GUARDS: GuardsData = {
  roles: [],
  groups: [],
  permissions: [],
  expr: '',
};
const EMPTY_SOURCE_STATES: SourceStatesData = { selected: [] };

interface Lists {
  transitions: TransitionObject[];
  states: StateObject[];
}

/**
 * The editor of a transition: a picker of the transitions of the workflow,
 * and tabs for its properties, guards and source states.
 *
 * The edits are reported with `onDataChange` as the payload of
 * `updateTransition`, or `null` when nothing is changed. The parent saves it.
 * Deleting the transition happens here, and the workflow is refreshed by the
 * parent.
 */
const Transition: FC<TransitionProps> = ({
  workflowId,
  workflow,
  onDataChange,
  isDisabled,
  onChanged,
  selectedTransitionId: initialTransitionId,
}) => {
  const { t } = useTranslation();
  const [lists, setLists] = useState<Lists | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedTransitionId, setSelectedTransitionId] = useState<
    string | null
  >(initialTransitionId ?? null);
  useEffect(() => {
    if (initialTransitionId !== undefined) {
      setSelectedTransitionId(initialTransitionId ?? null);
    }
  }, [initialTransitionId]);
  const [edits, setEdits] = useState<{
    transitionId: string;
    data: TransitionData;
  } | null>(null);

  const transitionCount = workflow?.transitions?.length;

  const loadLists = useCallback(async () => {
    try {
      const [transitionsData, statesData] = await Promise.all([
        listTransitions(workflowId) as Promise<ListTransitionsResponse>,
        listStates(workflowId) as Promise<ListStatesResponse>,
      ]);
      setLists({
        transitions: transitionsData.transitions,
        states: statesData.states,
      });
      setLoadError(null);
      setEdits(null);
    } catch (error) {
      setLoadError(
        error instanceof Error && error.message
          ? error.message
          : t('workflowManager.transitions.loadError', {
              defaultValue: 'The transitions could not be loaded.',
            }),
      );
    }
  }, [workflowId, t]);

  // Reload when the workflow changes, as the Volto editor does.
  useEffect(() => {
    if (workflowId) {
      void loadLists();
    }
  }, [loadLists, workflowId, transitionCount]);

  const transitions = lists?.transitions ?? NO_TRANSITIONS;
  const states = lists?.states ?? NO_STATES;
  const currentTransition = transitions.find(
    (transition) => transition.id === selectedTransitionId,
  );
  const initialData = useMemo(
    () =>
      currentTransition ? transitionToData(currentTransition, states) : null,
    [currentTransition, states],
  );
  const localData =
    edits && edits.transitionId === selectedTransitionId
      ? edits.data
      : initialData;

  useEffect(() => {
    const isChanged =
      localData !== null &&
      JSON.stringify(localData) !== JSON.stringify(initialData);
    if (isChanged && localData && selectedTransitionId) {
      onDataChange(toTransitionPayload(selectedTransitionId, localData));
    } else {
      onDataChange(null);
    }
  }, [localData, initialData, selectedTransitionId, onDataChange]);

  const handleTransitionChange = (newState: Partial<TransitionData>) => {
    if (!localData || !selectedTransitionId) return;
    setEdits({
      transitionId: selectedTransitionId,
      data: { ...localData, ...newState },
    });
  };

  const handleSelectionChange = (key: string | number | null) => {
    setSelectedTransitionId(key === null ? null : String(key));
    setEdits(null);
  };

  const handleDeleteTransition = async (transitionId: string | null) => {
    if (!transitionId) return;
    try {
      await deleteTransition(workflowId, transitionId);
    } catch (error) {
      notify(
        error instanceof Error && error.message
          ? error.message
          : t('workflowManager.transitions.loadError', {
              defaultValue: 'The transitions could not be loaded.',
            }),
        'error',
      );
      return;
    }
    notify(
      t('workflowManager.transitions.deleted', {
        defaultValue: 'Transition deleted.',
      }),
    );
    setSelectedTransitionId(null);
    setEdits(null);
    onDataChange(null);
    onChanged?.();
    void loadLists();
  };

  const propertiesSchema = useMemo(
    () => ({
      title: 'Transition Properties',
      properties: {
        new_state_id: {
          title: t('workflowManager.transitions.fields.destination', {
            defaultValue: 'Destination State',
          }),
          choices: states.map((state) => [state.id, state.title]),
        },
      },
      required: ['title', 'new_state_id'],
    }),
    [states, t],
  );

  if (!lists && !loadError) {
    return (
      <Spinner
        label={t('workflowManager.transitions.loading', {
          defaultValue: 'Loading transitions...',
        })}
      />
    );
  }

  const isPickerDisabled = isDisabled || !lists;
  const isTabDisabled = isDisabled || !localData;
  const context = workflow?.context_data;

  return (
    <div className="flex flex-col gap-4 p-4">
      <Heading level={3} className="text-lg font-semibold">
        {t('workflowManager.transitions.heading', {
          defaultValue: 'Configure a Transition',
        })}
      </Heading>
      {loadError && (
        <p role="alert" className="text-sm text-quanta-candy">
          {loadError}
        </p>
      )}
      <Select
        label={t('workflowManager.transitions.choose', {
          defaultValue: 'Choose transition',
        })}
        placeholder={t('workflowManager.transitions.choosePlaceholder', {
          defaultValue: 'Choose a transition...',
        })}
        items={transitions.map((transition) => ({
          label: transition.title,
          value: transition.id,
        }))}
        selectedKey={selectedTransitionId}
        onSelectionChange={handleSelectionChange}
        isDisabled={isPickerDisabled}
      />

      {selectedTransitionId && (
        <Accordion
          key={selectedTransitionId}
          defaultExpandedKeys={['properties']}
          aria-label={t('workflowManager.transitions.configuration', {
            defaultValue: 'Transition Configuration',
          })}
        >
          <AccordionItem id="properties">
            <AccordionItemTrigger>
              {t('workflowManager.transitions.tabs.properties', {
                defaultValue: 'Properties',
              })}
            </AccordionItemTrigger>
            <AccordionPanel>
              <PropertiesTab
                key={`properties-${selectedTransitionId}`}
                data={localData?.properties ?? EMPTY_PROPERTIES}
                schema={propertiesSchema}
                handleDeleteTransition={handleDeleteTransition}
                selectedTransitionId={selectedTransitionId}
                onChange={(properties) =>
                  handleTransitionChange({ properties })
                }
                isDisabled={isTabDisabled}
              />
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem id="guards">
            <AccordionItemTrigger>
              {t('workflowManager.transitions.tabs.guards', {
                defaultValue: 'Guard Configuration',
              })}
            </AccordionItemTrigger>
            <AccordionPanel>
              <GuardsTab
                key={`guards-${selectedTransitionId}`}
                data={localData?.guards ?? EMPTY_GUARDS}
                availableRoles={context?.available_roles || []}
                availableGroups={context?.groups || []}
                availablePermissions={context?.managed_permissions || []}
                onChange={(guards) => handleTransitionChange({ guards })}
                isDisabled={isTabDisabled}
              />
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem id="source-states">
            <AccordionItemTrigger>
              {t('workflowManager.transitions.tabs.sourceStates', {
                defaultValue: 'Source States',
              })}
            </AccordionItemTrigger>
            <AccordionPanel>
              <SourceStatesTab
                key={`source-states-${selectedTransitionId}`}
                data={localData?.sourceStates ?? EMPTY_SOURCE_STATES}
                availableStates={states}
                onChange={(sourceStates) =>
                  handleTransitionChange({ sourceStates })
                }
                isDisabled={isTabDisabled}
              />
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
};

export default Transition;
