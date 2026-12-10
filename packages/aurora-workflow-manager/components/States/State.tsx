import { useEffect, useMemo, useRef, useState } from 'react';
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
import { deleteState, listStates, listTransitions } from '../../api';
import { notify } from '../../helpers/notify';
import PropertiesTab from './Tabs/PropertiesTab';
import TransitionsTab from './Tabs/TransitionsTab';
import PermissionRolesTab from './Tabs/PermissionRolesTab';
import GroupRolesTab from './Tabs/GroupRolesTab';
import {
  isDestinationOf,
  replacementChoices,
} from '@plone-collective/workflow-manager-core/helpers/state';
import type {
  ListStatesResponse,
  StateData,
  StateProps,
} from '@plone-collective/workflow-manager-core/types/state';
import type {
  ListTransitionsResponse,
  Transition,
} from '@plone-collective/workflow-manager-core/types/transition';

/** The payload the parent saves with `updateState`, as the Volto editor sent it. */
export interface StatePayload {
  id: string;
  title: string;
  description: string;
  is_initial_state: boolean;
  transitions: string[];
  permission_roles: StateData['permissions'];
  group_roles: StateData['groupRoles'];
}

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

/**
 * Edits one state of the workflow: its properties, transitions, permission
 * roles and group roles. The changes are reported with `onDataChange`, and
 * the parent saves them; the state can be deleted from here.
 */
const State = ({
  workflowId,
  workflow,
  onDataChange,
  isDisabled,
  onChanged,
  selectedStateId: initialStateId,
}: StateProps) => {
  const { t } = useTranslation();
  const [statesData, setStatesData] = useState<ListStatesResponse | null>(null);
  const [transitions, setTransitions] = useState<Transition[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedStateId, setSelectedStateId] = useState<string | null>(
    initialStateId ?? null,
  );
  useEffect(() => {
    if (initialStateId !== undefined) {
      setSelectedStateId(initialStateId ?? null);
    }
  }, [initialStateId]);
  // The edits of the selected state. They belong to the server data they were
  // made on: when that data is reloaded, the edits are dropped.
  const [draft, setDraft] = useState<{
    base: StateData;
    data: StateData;
  } | null>(null);

  useEffect(() => {
    if (!workflowId) return;
    let active = true;
    setIsLoading(true);
    setLoadError(null);
    Promise.all([listStates(workflowId), listTransitions(workflowId)])
      .then(([states, transitionList]) => {
        if (!active) return;
        setStatesData(states as ListStatesResponse);
        setTransitions((transitionList as ListTransitionsResponse).transitions);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            t('workflowManager.states.state.loadError', {
              message: errorMessage(error, ''),
            }),
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [workflowId, workflow, t]);

  const serverData = useMemo<StateData | null>(() => {
    const current = statesData?.states.find((s) => s.id === selectedStateId);
    if (!current || !workflow) return null;
    return {
      properties: {
        title: current.title || '',
        description: current.description || '',
        isInitialState: workflow.initial_state === current.id,
      },
      transitions: { selected: current.transitions || [] },
      permissions: current.permission_roles || {},
      groupRoles: current.group_roles || {},
    };
  }, [statesData, selectedStateId, workflow]);

  const localData =
    draft && serverData && draft.base === serverData ? draft.data : serverData;

  const payload = useMemo<StatePayload | null>(() => {
    if (!localData || !selectedStateId || !serverData) return null;
    if (JSON.stringify(localData) === JSON.stringify(serverData)) return null;
    return {
      id: selectedStateId,
      title: localData.properties.title,
      description: localData.properties.description,
      is_initial_state: localData.properties.isInitialState,
      transitions: localData.transitions.selected,
      permission_roles: localData.permissions,
      group_roles: localData.groupRoles,
    };
  }, [localData, selectedStateId, serverData]);

  // The parent may pass a new callback on each render: report through a ref,
  // so a changed callback alone does not send the payload again.
  const onDataChangeRef = useRef(onDataChange);
  useEffect(() => {
    onDataChangeRef.current = onDataChange;
  });
  useEffect(() => {
    onDataChangeRef.current(payload);
  }, [payload]);

  const handleStateChange = (changes: Partial<StateData>) => {
    if (!localData || !serverData) return;
    setDraft({ base: serverData, data: { ...localData, ...changes } });
  };

  const handleDeleteState = async (
    stateId: string,
    replacementStateId?: string,
  ) => {
    try {
      await deleteState(
        workflowId,
        stateId,
        replacementStateId ? { replacement_state_id: replacementStateId } : {},
      );
      notify(t('workflowManager.states.state.deleted'), 'success');
      onChanged?.();
      setSelectedStateId(null);
      setStatesData((previous) =>
        previous
          ? {
              ...previous,
              states: previous.states.filter((s) => s.id !== stateId),
            }
          : previous,
      );
    } catch (error: unknown) {
      notify(
        t('workflowManager.states.state.deleteError', {
          message: errorMessage(
            error,
            t('workflowManager.states.create.unexpectedError'),
          ),
        }),
        'error',
      );
    }
  };

  if (isLoading && !statesData) {
    return <Spinner aria-label={t('workflowManager.states.state.loading')} />;
  }

  if (loadError) {
    return <p role="alert">{loadError}</p>;
  }

  const areTabsDisabled = isDisabled || !localData;
  const states = statesData?.states ?? [];

  return (
    <div className="flex flex-col gap-4">
      <Heading level={3} className="text-lg font-semibold">
        {t('workflowManager.states.state.heading')}
      </Heading>
      <Select
        aria-label={t('workflowManager.states.state.chooseLabel')}
        placeholder={t('workflowManager.states.state.choose')}
        selectedKey={selectedStateId}
        onSelectionChange={(key) =>
          setSelectedStateId(key ? String(key) : null)
        }
        items={states.map((state) => ({ label: state.title, value: state.id }))}
        isDisabled={isDisabled}
      />

      {selectedStateId && localData && (
        <Accordion
          key={selectedStateId}
          defaultExpandedKeys={['properties']}
          aria-label={t('workflowManager.states.state.heading')}
        >
          <AccordionItem id="properties">
            <AccordionItemTrigger>
              {t('workflowManager.states.state.tabs.properties')}
            </AccordionItemTrigger>
            <AccordionPanel>
              <PropertiesTab
                data={localData.properties}
                onChange={(properties) => handleStateChange({ properties })}
                handleDeleteState={handleDeleteState}
                selectedStateId={selectedStateId}
                needsReplacement={isDestinationOf(
                  transitions,
                  selectedStateId ?? '',
                )}
                replacementStates={replacementChoices(
                  states,
                  selectedStateId ?? '',
                )}
                isDisabled={areTabsDisabled}
              />
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem id="transitions">
            <AccordionItemTrigger>
              {t('workflowManager.states.state.tabs.transitions')}
            </AccordionItemTrigger>
            <AccordionPanel>
              <TransitionsTab
                data={localData.transitions}
                availableTransitions={transitions}
                onChange={(next) => handleStateChange({ transitions: next })}
                isDisabled={areTabsDisabled}
              />
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem id="permissions">
            <AccordionItemTrigger>
              {t('workflowManager.states.state.tabs.permissionRoles')}
            </AccordionItemTrigger>
            <AccordionPanel>
              <PermissionRolesTab
                data={localData.permissions}
                managedPermissions={
                  workflow?.context_data?.managed_permissions || []
                }
                availableRoles={workflow?.context_data?.available_roles || []}
                onChange={(permissions) => handleStateChange({ permissions })}
                isDisabled={areTabsDisabled}
              />
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem id="group-roles">
            <AccordionItemTrigger>
              {t('workflowManager.states.state.tabs.groupRoles')}
            </AccordionItemTrigger>
            <AccordionPanel>
              <GroupRolesTab
                data={localData.groupRoles}
                groups={workflow?.context_data?.groups || []}
                availableRoles={workflow?.context_data?.available_roles || []}
                onChange={(groupRoles) => handleStateChange({ groupRoles })}
                isDisabled={areTabsDisabled}
              />
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
};

export default State;
