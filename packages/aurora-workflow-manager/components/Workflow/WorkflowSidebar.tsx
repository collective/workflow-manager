import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Tab, TabList, TabPanel, Tabs } from '@plone/quanta';
import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';
import State from '../States/State';
import Transition from '../Transitions/Transition';
import WorkflowTab from './WorkflowTab';

export type DataKind = 'workflow' | 'state' | 'transition';

export interface WorkflowSidebarProps {
  currentWorkflow: Workflow;
  /** Reports the edited data of a tab, or null when it is the saved one. */
  onDataChange: (
    payload: Record<string, unknown> | null,
    kind: DataKind,
  ) => void;
  isDisabled: boolean;
  /** Called after a state or a transition is deleted: the editor reads the workflow again. */
  onChanged?: () => void;
  /** The transition clicked in the graph: the Transitions tab opens on it. */
  selectedTransitionId?: string | null;
  selectedStateId?: string | null;
}

/**
 * The id of Plone Aurora's sidebar, the column on the right of the CMSUI
 * (`@plone/cmsui/components/Sidebar/Sidebar`), which `EditorLayout` renders.
 */
export const SIDEBAR_ID = 'sidebar';

/**
 * The tabs of the editor: Workflow, States and Transitions, each one editing
 * its part of the workflow.
 *
 * They render in Plone Aurora's sidebar through a portal, as the block
 * settings of the content editor do. A portal, not a `Plug` into the
 * sidebar's `Pluggable`: a `Plug` registers a new component each time its
 * content changes, so the tabs would mount again and lose their drafts.
 * The portal also keeps them mounted while the sidebar is collapsed. Without
 * the sidebar in the page, as in the tests and stories, they render in place.
 */
export default function WorkflowSidebar({
  currentWorkflow,
  onDataChange,
  isDisabled,
  onChanged,
  selectedTransitionId,
  selectedStateId,
}: WorkflowSidebarProps) {
  const { t } = useTranslation();
  const [selectedTab, setSelectedTab] = useState<string>('workflow');
  // The sidebar mounts in the same commit as the editor: look it up after.
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setTarget(document.getElementById(SIDEBAR_ID));
  }, []);

  const handleWorkflowChange = useCallback(
    (payload: Record<string, unknown> | null) =>
      onDataChange(payload, 'workflow'),
    [onDataChange],
  );
  const handleStateChange = useCallback(
    (payload: Record<string, unknown> | null) => onDataChange(payload, 'state'),
    [onDataChange],
  );
  const handleTransitionChange = useCallback(
    (payload: Record<string, unknown> | null) =>
      onDataChange(payload, 'transition'),
    [onDataChange],
  );

  const tabs = (
    <Tabs
      selectedKey={selectedTab}
      onSelectionChange={(key) => setSelectedTab(String(key))}
    >
      <TabList
        aria-label={t('workflowManager.workflow.sidebar.label', {
          defaultValue: 'Workflow Manager Sidebar',
        })}
      >
        <Tab id="workflow">
          {t('workflowManager.workflow.sidebar.workflow', {
            defaultValue: 'Workflow',
          })}
        </Tab>
        <Tab id="states">
          {t('workflowManager.workflow.sidebar.states', {
            defaultValue: 'States',
          })}
        </Tab>
        <Tab id="transitions">
          {t('workflowManager.workflow.sidebar.transitions', {
            defaultValue: 'Transitions',
          })}
        </Tab>
      </TabList>
      <TabPanel id="workflow">
        <WorkflowTab
          workflow={currentWorkflow}
          workflowId={currentWorkflow.id}
          onDataChange={handleWorkflowChange}
          isDisabled={isDisabled}
        />
      </TabPanel>
      <TabPanel id="states">
        <State
          workflowId={currentWorkflow.id}
          workflow={currentWorkflow}
          onDataChange={handleStateChange}
          isDisabled={isDisabled}
          onChanged={onChanged}
          selectedStateId={selectedStateId}
        />
      </TabPanel>
      <TabPanel id="transitions">
        <Transition
          workflowId={currentWorkflow.id}
          workflow={currentWorkflow}
          onDataChange={handleTransitionChange}
          isDisabled={isDisabled}
          onChanged={onChanged}
          selectedTransitionId={selectedTransitionId}
        />
      </TabPanel>
    </Tabs>
  );

  return target ? createPortal(tabs, target) : tabs;
}
