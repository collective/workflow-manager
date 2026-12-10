# collective.workflowmanager

REST API services to create and edit Plone workflows.

`collective.workflowmanager` is the backend of Workflow Manager, a visual workflow editor for Plone.
Its Volto frontend is [`@plone-collective/volto-workflow-manager`](https://www.npmjs.com/package/@plone-collective/volto-workflow-manager).

## Features

- List, create, rename, and delete workflows, each new one copied from an existing workflow.
- Add, edit, and delete the states and transitions of a workflow, with their permissions, roles, and guards.
- Assign a workflow to a content type, and update the security settings of existing content.
- Check a workflow for problems, such as states that no transition reaches.
- Store the position of each node of the workflow graph.

Every service requires the `Manage portal` permission.

## Compatibility

Plone 6.1 and 6.2, on Python 3.11 to 3.14.

## Installation

Add `collective.workflowmanager` to the dependencies of your project.

```shell
uv add collective.workflowmanager
```

Then install the add-on in your site, in **Site Setup › Add-ons**.

## Contribute

- [Documentation](https://collective.github.io/workflow-manager/)
- [Issue tracker](https://github.com/collective/workflow-manager/issues)
- [Source code](https://github.com/collective/workflow-manager/)

The repository's README explains how to set up a development environment.

## License

The project is licensed under the GNU General Public License, version 2.
