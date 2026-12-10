import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Tab, TabList, TabPanel, Tabs } from '@plone/quanta';
import {
  ArrowleftIcon,
  ArrowrightIcon,
  FullscreenIcon,
  WindowedIcon,
} from '@plone/icons';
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
 * The sidebar of the editor: the Workflow, States and Transitions tabs, each
 * one editing its part of the workflow. It can be collapsed, and widened.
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
  const [expanded, setExpanded] = useState(true);
  const [fullSize, setFullSize] = useState(false);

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

  const width = !expanded ? 'w-12' : fullSize ? 'w-full md:w-[48rem]' : 'w-96';

  return (
    <aside
      aria-label={t('workflowManager.workflow.sidebar.label', {
        defaultValue: 'Workflow Manager Sidebar',
      })}
      className={`flex shrink-0 flex-col gap-2 rounded-md border border-quanta-smoke p-2 ${width}`}
    >
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="icon"
          aria-label={
            expanded
              ? t('workflowManager.workflow.sidebar.shrink', {
                  defaultValue: 'Shrink sidebar',
                })
              : t('workflowManager.workflow.sidebar.expand', {
                  defaultValue: 'Expand sidebar',
                })
          }
          onPress={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <ArrowrightIcon size="sm" aria-hidden />
          ) : (
            <ArrowleftIcon size="sm" aria-hidden />
          )}
        </Button>
        {expanded && (
          <Button
            variant="icon"
            aria-label={
              fullSize
                ? t('workflowManager.workflow.sidebar.restoreSize', {
                    defaultValue: 'Restore sidebar size',
                  })
                : t('workflowManager.workflow.sidebar.fullSize', {
                    defaultValue: 'Full size sidebar',
                  })
            }
            onPress={() => setFullSize(!fullSize)}
          >
            {fullSize ? (
              <WindowedIcon size="sm" aria-hidden />
            ) : (
              <FullscreenIcon size="sm" aria-hidden />
            )}
          </Button>
        )}
      </div>

      {/* Hidden, not unmounted, when collapsed: the tabs keep their drafts. */}
      <div hidden={!expanded}>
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
      </div>
    </aside>
  );
}
