import React, { useCallback, useState } from 'react';
import {
  Button,
  ButtonGroup,
  Content,
  Dialog,
  DialogTrigger,
  Flex,
  Heading,
  Item,
  Picker,
  Text,
  View,
} from '@adobe/react-spectrum';
import { BlockDataForm } from '@plone/volto/components/manage/Form';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import deleteIcon from '@plone/volto/icons/delete.svg';

import type { PropertiesTabProps } from '../../../types/state';

const PropertiesTab: React.FC<PropertiesTabProps> = ({
  data,
  schema,
  onChange,
  handleDeleteState,
  selectedStateId,
  isDisabled,
  needsReplacement = false,
  replacementStates = [],
}) => {
  const [replacementId, setReplacementId] = useState<string | null>(null);
  const [isDeleteOpen, setDeleteOpen] = useState(false);

  const handleChangeField = useCallback(
    (id: string, value: any) => {
      onChange({
        ...data,
        [id]: value,
      });
    },
    [data, onChange],
  );

  if (isDisabled) {
    return <Text>Select a state to edit its properties.</Text>;
  }

  // A state that a transition leads to can only go with a replacement.
  const canDelete = !needsReplacement || replacementId !== null;

  return (
    <View>
      <Flex justifyContent="end" margin="size-100">
        <DialogTrigger isOpen={isDeleteOpen} onOpenChange={setDeleteOpen}>
          <Button variant="negative" isDisabled={isDisabled}>
            <Icon name={deleteIcon} size="20px" />
          </Button>
          <Dialog>
            <Heading>Delete State</Heading>
            <Content>
              <Text>
                Are you sure you want to delete '{data.title}' state? This
                action cannot be undone.
              </Text>
              {needsReplacement && (
                <Picker
                  label="Replacement state"
                  description="Transitions that lead to this state are moved to the replacement."
                  placeholder="Choose a replacement state..."
                  items={replacementStates}
                  selectedKey={replacementId}
                  onSelectionChange={(key) => setReplacementId(key as string)}
                  width="100%"
                  marginTop="size-200"
                >
                  {(item) => <Item key={item.id}>{item.title}</Item>}
                </Picker>
              )}
            </Content>
            <ButtonGroup>
              <Button variant="secondary" onPress={() => setDeleteOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="negative"
                isDisabled={!canDelete}
                onPress={() => {
                  handleDeleteState(
                    selectedStateId,
                    needsReplacement ? replacementId ?? undefined : undefined,
                  );
                  setDeleteOpen(false);
                }}
              >
                Delete
              </Button>
            </ButtonGroup>
          </Dialog>
        </DialogTrigger>
      </Flex>
      <BlockDataForm
        formData={data}
        schema={schema}
        onChangeField={handleChangeField}
      />
    </View>
  );
};

export default PropertiesTab;
