import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useAtomValue } from 'jotai';
import { SettingsIcon } from '@plone/icons';
import { Plug } from '@plone/layout/components/Pluggable';
import Sidebar, {
  sidebarAtom,
  useToggleSidebar,
} from '@plone/cmsui/components/Sidebar/Sidebar';

/**
 * The page of the workflow editor: the editor in the main column, and Plone
 * Aurora's sidebar on the right, where `WorkflowSidebar` renders its tabs.
 *
 * It follows the content editor of `@plone/cmsui` (`ContentForm`): the grid
 * leaves the sidebar's width, 360px, or none when it is collapsed, and the
 * settings button of the toolbar opens and closes it. On phones the sidebar
 * is a panel over the bottom of the page, and the main column takes the width.
 */
export default function EditorLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const collapsed = useAtomValue(sidebarAtom);
  const toggleSidebar = useToggleSidebar();

  return (
    <div
      id="main"
      className={`
        grid grid-rows-[minmax(100vh,auto)] transition-[grid-template-columns] duration-200
        ease-linear
        max-md:grid-cols-[minmax(0,1fr)]
        ${collapsed ? 'grid-cols-[minmax(0,1fr)_0px]' : 'grid-cols-[minmax(0,1fr)_360px]'}
      `}
    >
      <main className="min-w-0">{children}</main>
      <Plug pluggable="toolbar-bottom" id="button-settings">
        <button
          type="button"
          aria-label={t('workflowManager.workflow.sidebar.toggle', {
            defaultValue: 'Show or hide the sidebar',
          })}
          onClick={toggleSidebar}
        >
          <SettingsIcon />
        </button>
      </Plug>
      <Sidebar />
    </div>
  );
}
