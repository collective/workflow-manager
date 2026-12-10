import { useTranslation, Trans } from 'react-i18next';
import type { WorkflowHeaderProps } from '@plone-collective/workflow-manager-core/types/workflow';

/** The title of the editor, and the workflow it is working on. */
export default function WorkflowHeader({ workflow }: WorkflowHeaderProps) {
  const { t } = useTranslation();
  const title =
    workflow?.title ||
    t('workflowManager.workflow.header.unknown', { defaultValue: 'Unknown' });

  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-xl font-semibold">
        {t('workflowManager.workflow.header.title', {
          defaultValue: 'Workflow Manager',
        })}
      </h2>
      <p>
        <Trans
          i18nKey="workflowManager.workflow.header.current"
          values={{ title }}
          components={{ strong: <strong /> }}
          defaults='You are currently working on the "<strong>{{title}}</strong>" workflow.'
        />
      </p>
    </div>
  );
}
