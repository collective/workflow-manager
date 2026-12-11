import { useTranslation } from 'react-i18next';
import { Checkbox } from '@plone/quanta';
import type { TransitionsTabProps } from '@plone-collective/workflow-manager-core/types/state';

/**
 * The transitions that can be triggered from the state: one checkbox per
 * transition of the workflow.
 */
const TransitionsTab = ({
  data,
  availableTransitions,
  onChange,
  isDisabled,
}: TransitionsTabProps) => {
  const { t } = useTranslation();

  if (isDisabled) {
    return <p>{t('workflowManager.states.transitions.select')}</p>;
  }

  const selected = data.selected || [];

  const toggle = (transitionId: string) => {
    onChange({
      selected: selected.includes(transitionId)
        ? selected.filter((id) => id !== transitionId)
        : [...selected, transitionId],
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <p>{t('workflowManager.states.transitions.help')}</p>
      <div className="flex flex-col gap-3">
        {availableTransitions.map((transition) => (
          <Checkbox
            key={transition.id}
            isSelected={selected.includes(transition.id)}
            onChange={() => toggle(transition.id)}
          >
            {transition.title}
          </Checkbox>
        ))}
      </div>
    </div>
  );
};

export default TransitionsTab;
