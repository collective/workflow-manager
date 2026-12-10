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

1.  Add `collective.workflowmanager` to the dependencies of your backend package, in its `pyproject.toml`.

    ```toml
    [project]
    dependencies = [
        "collective.workflowmanager",
    ]
    ```

2.  Load its configuration: add it to the `dependencies.zcml` of your backend package.

    ```xml
    <include package="collective.workflowmanager" />
    ```

3.  Install the dependencies of your project again.
    In a project created with Cookieplone, run the following command in the `backend` folder.

    ```shell
    make install
    ```

4.  Restart Plone, then install the add-on in your site, in **Site Setup › Add-ons**.
    To install it with your own profile instead, add `profile-collective.workflowmanager:default` to the dependencies in its `metadata.xml`.

The Volto add-on [`@plone-collective/volto-workflow-manager`](https://www.npmjs.com/package/@plone-collective/volto-workflow-manager) provides the user interface.

## Contribute

- [Documentation](https://collective.github.io/workflow-manager/)
- [Issue tracker](https://github.com/collective/workflow-manager/issues)
- [Source code](https://github.com/collective/workflow-manager/)

The repository's README explains how to set up a development environment.

## Credits

Workflow Manager was created by [Manas Kenge](https://github.com/Manas-Kenge).
It is maintained by the Plone Community, in the [collective](https://github.com/collective) organization.

## License

The project is licensed under the GNU General Public License, version 2.
