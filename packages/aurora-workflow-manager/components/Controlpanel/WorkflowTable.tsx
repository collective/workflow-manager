import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Cell,
  Column,
  Dialog,
  Heading,
  Menu,
  MenuItem,
  MenuTrigger,
  Modal,
  Row,
  Table,
  TableBody,
  TableHeader,
  TextField,
} from '@plone/quanta';
import { MoreoptionsIcon } from '@plone/icons';
import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';
import { deleteWorkflow, updateWorkflow } from '../../api';
import { notify } from '../../helpers/notify';

export interface WorkflowTableProps {
  workflows: Workflow[];
  /** Opens the workflow: the Edit action, and a click on its row. */
  handleWorkflowClick: (workflowId: string) => void;
  isClickable: boolean;
  /** Called after a rename or a delete, so the list is fetched again. */
  onChanged?: () => void;
}

const titleOf = (workflow: Workflow) => workflow.title || workflow.id;

/** The reason of a failed request, to add after the message of the screen. */
const reasonOf = (error: unknown) =>
  error instanceof Error && error.message ? ` ${error.message}` : '';

/**
 * The workflows of the control panel's list, with the Edit, Rename and
 * Delete actions of each row. Rename and Delete ask first, in a dialog.
 */
export default function WorkflowTable({
  workflows,
  handleWorkflowClick,
  isClickable,
  onChanged,
}: WorkflowTableProps) {
  const { t } = useTranslation();
  const [renaming, setRenaming] = useState<Workflow | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [deleting, setDeleting] = useState<Workflow | null>(null);

  const openRename = (workflow: Workflow) => {
    setRenaming(workflow);
    setNewTitle(workflow.title);
  };

  const onMenuAction = (key: string, workflow: Workflow) => {
    if (key === 'edit') handleWorkflowClick(workflow.id);
    if (key === 'rename') openRename(workflow);
    if (key === 'delete') setDeleting(workflow);
  };

  const confirmRename = async () => {
    if (!renaming) return;
    try {
      await updateWorkflow(renaming.id, { title: newTitle });
      notify(
        t('workflowManager.controlpanel.table.renameSuccess', {
          defaultValue: 'Workflow renamed successfully.',
        }),
        'success',
      );
      setRenaming(null);
      onChanged?.();
    } catch (error) {
      notify(
        `${t('workflowManager.controlpanel.table.renameError', {
          defaultValue: 'Failed to rename workflow.',
        })}${reasonOf(error)}`,
        'error',
      );
      setRenaming(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteWorkflow(deleting.id);
      notify(
        t('workflowManager.controlpanel.table.deleteSuccess', {
          defaultValue: 'Workflow deleted successfully.',
        }),
        'success',
      );
      setDeleting(null);
      onChanged?.();
    } catch (error) {
      notify(
        `${t('workflowManager.controlpanel.table.deleteError', {
          defaultValue: 'Failed to delete workflow.',
        })}${reasonOf(error)}`,
        'error',
      );
      setDeleting(null);
    }
  };

  return (
    <>
      <Table
        aria-label={t('workflowManager.controlpanel.table.label', {
          defaultValue: 'Workflow table',
        })}
        onRowAction={(key) => {
          if (isClickable) handleWorkflowClick(String(key));
        }}
      >
        <TableHeader>
          <Column id="title" isRowHeader>
            {t('workflowManager.controlpanel.table.title', {
              defaultValue: 'Title',
            })}
          </Column>
          <Column id="description">
            {t('workflowManager.controlpanel.table.description', {
              defaultValue: 'Description',
            })}
          </Column>
          <Column id="actions" width={56}>
            <span className="sr-only">
              {t('workflowManager.controlpanel.table.actions', {
                defaultValue: 'Actions',
              })}
            </span>
          </Column>
        </TableHeader>
        <TableBody items={workflows}>
          {(workflow) => (
            <Row id={workflow.id} textValue={titleOf(workflow)}>
              <Cell>{titleOf(workflow)}</Cell>
              <Cell>
                {workflow.description ||
                  t('workflowManager.controlpanel.table.noDescription', {
                    defaultValue: 'No description available',
                  })}
              </Cell>
              <Cell>
                <MenuTrigger>
                  <Button
                    variant="icon"
                    aria-label={t(
                      'workflowManager.controlpanel.table.actionsFor',
                      {
                        title: titleOf(workflow),
                        defaultValue: 'Actions for {{title}}',
                      },
                    )}
                  >
                    <MoreoptionsIcon size="sm" aria-hidden />
                  </Button>
                  <Menu onAction={(key) => onMenuAction(String(key), workflow)}>
                    <MenuItem id="edit">
                      {t('workflowManager.controlpanel.table.edit', {
                        defaultValue: 'Edit',
                      })}
                    </MenuItem>
                    <MenuItem id="rename">
                      {t('workflowManager.controlpanel.table.rename', {
                        defaultValue: 'Rename',
                      })}
                    </MenuItem>
                    <MenuItem id="delete">
                      {t('workflowManager.controlpanel.table.delete', {
                        defaultValue: 'Delete',
                      })}
                    </MenuItem>
                  </Menu>
                </MenuTrigger>
              </Cell>
            </Row>
          )}
        </TableBody>
      </Table>

      <Modal
        isOpen={renaming !== null}
        onOpenChange={(open) => {
          if (!open) setRenaming(null);
        }}
        isDismissable
      >
        <Dialog className="mx-auto w-full p-8">
          <Heading slot="title" className="text-xl font-semibold">
            {t('workflowManager.controlpanel.table.renameTitle', {
              defaultValue: 'Rename Workflow',
            })}
          </Heading>
          <p>
            {t('workflowManager.controlpanel.table.renameText', {
              title: renaming ? titleOf(renaming) : '',
              defaultValue: 'Enter a new name for workflow "{{title}}"',
            })}
          </p>
          <TextField
            label={t('workflowManager.controlpanel.table.newName', {
              defaultValue: 'New workflow name',
            })}
            value={newTitle}
            onChange={setNewTitle}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button onPress={() => setRenaming(null)}>
              {t('workflowManager.controlpanel.table.cancel', {
                defaultValue: 'Cancel',
              })}
            </Button>
            <Button
              variant="primary"
              accent
              onPress={() => void confirmRename()}
              isDisabled={!newTitle || newTitle === renaming?.title}
            >
              {t('workflowManager.controlpanel.table.rename', {
                defaultValue: 'Rename',
              })}
            </Button>
          </div>
        </Dialog>
      </Modal>

      <Modal
        isOpen={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        isDismissable
      >
        <Dialog className="mx-auto w-full p-8">
          <Heading slot="title" className="text-xl font-semibold">
            {t('workflowManager.controlpanel.table.deleteTitle', {
              defaultValue: 'Confirm Deletion',
            })}
          </Heading>
          <p>
            {t('workflowManager.controlpanel.table.deleteText', {
              title: deleting ? titleOf(deleting) : '',
              defaultValue:
                'Are you sure you want to delete the workflow "{{title}}"? This action cannot be undone.',
            })}
          </p>
          <div className="flex justify-end gap-2">
            <Button onPress={() => setDeleting(null)}>
              {t('workflowManager.controlpanel.table.cancel', {
                defaultValue: 'Cancel',
              })}
            </Button>
            <Button variant="destructive" onPress={() => void confirmDelete()}>
              {t('workflowManager.controlpanel.table.delete', {
                defaultValue: 'Delete',
              })}
            </Button>
          </div>
        </Dialog>
      </Modal>
    </>
  );
}
