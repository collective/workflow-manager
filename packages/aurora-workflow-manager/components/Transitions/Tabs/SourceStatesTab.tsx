import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Checkbox } from '@plone/quanta';
import type { SourceStatesTabProps } from '@plone-collective/workflow-manager-core/types/transition';

/**
 * The states a transition can start from, as checkboxes. Ticking a state adds
 * the transition to it, unticking removes it, on save.
 */
const SourceStatesTab: FC<SourceStatesTabProps> = ({
  data,
  availableStates,
  onChange,
  isDisabled,
}) => {
  const { t } = useTranslation();

  if (isDisabled) {
    return (
      <p className="text-sm text-quanta-iron">
        {t('workflowManager.transitions.sourceStates.empty', {
          defaultValue: 'Select a transition to configure its source states.',
        })}
      </p>
    );
  }

  const selected = data.selected || [];
  const toggle = (stateId: string) => {
    const next = selected.includes(stateId)
      ? selected.filter((id) => id !== stateId)
      : [...selected, stateId];
    onChange({ selected: next });
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-quanta-iron">
        {t('workflowManager.transitions.sourceStates.intro', {
          defaultValue:
            'Select the states from which this transition can be triggered.',
        })}
      </p>
      <div className="flex flex-col gap-3">
        {availableStates.map((state) => (
          <Checkbox
            key={state.id}
            isSelected={selected.includes(state.id)}
            onChange={() => toggle(state.id)}
            isDisabled={isDisabled}
          >
            {state.title}
          </Checkbox>
        ))}
      </div>
    </div>
  );
};

export default SourceStatesTab;
